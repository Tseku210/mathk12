// The ways to answer a problem: type it, pick it, tap the mistake, put it on a line, or pick all that fit.
import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent, ReactNode, SubmitEvent } from 'react';
import { flushSync } from 'react-dom';
import { F, parse } from '../cards/helpers';
import type { AllProblem, ChoiceProblem, Html, MistakeProblem, NumberProblem, PlaceProblem } from '../cards/types';
import { same } from '../practice/answer';
import type { Result } from '../practice/recall';
import { html, useKeys, useMountEffect } from './hooks';
import { reveal } from './player';
import type { Tone } from './player';

export interface Said { text: Html; tone?: Tone }

interface Props<P> {
  problem: P;
  over?: Result;
  /** Said after a wrong answer that is not a mistake the problem knows. */
  hint: Html;
  /** The first try was wrong, and there is one more. */
  onSlip?: () => void;
  onEnd: (result: Result, why?: Html) => void;
  say: (said: Said) => void;
}

/** Counts the tries. The first wrong one gets a hint, and the second one is the last. */
function useTries({ hint, onSlip, onEnd, say }: Omit<Props<unknown>, 'problem'>) {
  const [slipped, setSlipped] = useState(false);
  return (right: boolean, why?: Html) => {
    if (right) return onEnd(slipped ? 'second' : 'first');
    if (slipped) return onEnd('missed', why);
    setSlipped(true);
    onSlip?.();
    say({ tone: 'bad', text: `<b class="bad">Not quite.</b> ${why ?? hint} ${why ? 'Try once more.' : ''}` });
  };
}

function Form({ onSubmit, className, children }: { onSubmit: () => void; className?: string; children: ReactNode }) {
  return <form id="form" className={className} onSubmit={(e: SubmitEvent) => { e.preventDefault(); onSubmit(); }}>{children}</form>;
}
const press = () => { const form = document.getElementById('form'); if (form instanceof HTMLFormElement) form.requestSubmit(); };

export function Typed({ problem, ...rest }: Props<NumberProblem>) {
  const { over, say } = rest, end = useTries(rest), input = useRef<HTMLInputElement>(null), [tried, setTried] = useState<number>(), [wrong, setWrong] = useState(false);
  useMountEffect(() => { scrollTo(0, 0); input.current?.focus(); });
  const submit = () => {
    const box = input.current;
    if (over || !box) return;
    const x = parse(box.value, problem.unit);
    if (Number.isNaN(x)) return say({ text: problem.frac ? 'Type a number or a fraction, such as 3/4.' : 'Type a number.' });
    // The same answer again is a second press, not a second try.
    if (x === tried) return box.select();
    // Only a decimal may be rounded. A fraction has to be exact.
    const rounded = { frac: box.value.includes('/') ? undefined : problem.frac }, right = same(x, problem.a, rounded);
    flushSync(() => { setTried(x); setWrong(!right); end(right, problem.miss?.find(([answer]) => same(x, answer, rounded))?.[1]); });
    if (right) return;
    box.select();
    reveal(box);
  };
  return (
    <Form onSubmit={submit} className="typed">
      {problem.pre && <span>{problem.pre}</span>}
      <input id="ans" ref={input} className={wrong ? 'no' : over && over !== 'missed' ? 'yes' : undefined} readOnly={!!over} onChange={() => setWrong(false)} aria-label="Your answer" aria-describedby="q" autoComplete="off" spellCheck={false} inputMode="text" enterKeyHint="go" />
      {problem.unit && <span>{problem.unit}</span>}
    </Form>
  );
}

export function Choices({ problem: { a, choices, no }, over, onEnd }: Props<ChoiceProblem>) {
  const [picked, setPicked] = useState<number>();
  const choose = (k: number) => { if (over) return; setPicked(k); if (choices[k] === a) onEnd('first'); else onEnd('missed', no?.[choices[k]]); };
  useKeys(over ? {} : Object.fromEntries(choices.map((_, k) => [k + 1, () => choose(k)])));
  return (
    <div className="choices">{choices.map((x, k) => {
      const [top, bottom] = x.split('/');
      return <button key={k} className={!over ? undefined : x === a ? 'yes' : k === picked ? 'no' : undefined} disabled={!!over} onClick={() => choose(k)}><span {...html(/^\d+\/\d+$/.test(x) ? F(top, bottom) : x)} /></button>;
    })}</div>
  );
}

/** Someone's work, line by line. The first line is the problem, so there is nothing wrong with it. */
export function Mistake({ problem: { lines, a, why }, over, onEnd }: Props<MistakeProblem>) {
  const [picked, setPicked] = useState<number>();
  const choose = (k: number) => {
    if (over) return;
    setPicked(k);
    if (k === a) onEnd('first'); else onEnd('missed', `${k < a ? 'That line is right. The mistake comes later.' : 'That line follows from the one above it. The mistake came earlier.'} ${why}`);
  };
  useKeys(over ? {} : Object.fromEntries(lines.slice(1).map((_, k) => [k + 2, () => choose(k + 1)])));
  return (
    <ol className="work">{lines.map((line, k) => (
      <li key={k}>{k ? <button className={!over ? undefined : k === a ? 'wrong' : k === picked ? 'no' : undefined} disabled={!!over} onClick={() => choose(k)}><span {...html(line)} /></button> : <span><span {...html(line)} /></span>}</li>
    ))}</ol>
  );
}

/** A number line with a mark to move. The slider in it is for the keyboard and for screen readers. */
export function Place({ problem, ...rest }: Props<PlaceProblem>) {
  const { from, to, snap, marks, every, a, near = 0, show, miss } = problem, { over, say } = rest, end = useTries(rest);
  const [at, setAt] = useState<number>(), [tried, setTried] = useState<number>(), slider = useRef<HTMLInputElement>(null), line = useRef<HTMLDivElement>(null);
  const percent = (n: number) => `${100 * (n - from) / (to - from)}%`, close = (n: number, m: number) => Math.abs(n - m) <= Math.max(near, snap / 4);
  useMountEffect(() => { scrollTo(0, 0); slider.current?.focus({ preventScroll: true }); });
  const move = (n: number) => { if (!over) setAt(Math.min(to, Math.max(from, from + snap * Math.round((n - from) / snap)))); };
  const point = (e: PointerEvent) => { const box = line.current?.getBoundingClientRect(); if (box) move(from + (to - from) * (e.clientX - box.left) / box.width); };
  const submit = () => {
    if (over) return;
    if (at === undefined) return say({ text: 'Move the mark first.' });
    if (at === tried) return;
    setTried(at);
    end(close(at, a), miss?.find(([n]) => close(at, n))?.[1]);
  };
  const ticks = every ? Array.from({ length: Math.round((to - from) / every) + 1 }, (_, k) => from + k * every) : [];
  return (
    <Form onSubmit={submit}>
      <div className="place" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); point(e); slider.current?.focus({ preventScroll: true }); e.preventDefault(); }} onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e); }}>
        <div className="line" ref={line}>
          {ticks.map(n => <i key={n} style={{ left: percent(n) }} />)}
          {marks.map(([n, label]) => <b key={n} style={{ left: percent(n) }}><span {...html(label)} /></b>)}
          {over && over !== 'first' && over !== 'second' && <span className="pin right" style={{ left: percent(a) }}><span {...html(show)} /></span>}
          {(!over || at !== undefined) && <span className={`pin${over && over !== 'missed' ? ' right' : over || at !== undefined && at === tried ? ' wrong' : ''}`} style={{ left: percent(at ?? from) }} />}
        </div>
        <input ref={slider} type="range" min={from} max={to} step={snap} value={at ?? from} disabled={!!over} aria-label="Place on the number line" aria-describedby="q" onChange={e => move(e.target.valueAsNumber)}
          onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); press(); } }} />
      </div>
    </Form>
  );
}

export function All({ problem: { all }, ...rest }: Props<AllProblem>) {
  const { over, say } = rest, end = useTries(rest), [on, setOn] = useState<number[]>([]), [tried, setTried] = useState(''), checked = tried === String(on);
  const flip = (k: number) => { if (!over) setOn(on.includes(k) ? on.filter(j => j !== k) : [...on, k].sort((a, b) => a - b)); };
  const submit = () => {
    if (over || checked) return;
    if (!on.length) return say({ text: 'Pick everything that fits.' });
    const extra = on.find(k => !all[k].fits), missing = all.findIndex((o, k) => o.fits && !on.includes(k));
    setTried(String(on));
    end(extra === undefined && missing < 0, extra !== undefined ? all[extra].why : tried ? all[missing]?.why : 'What you picked fits, but it is not all.');
  };
  useKeys(over ? {} : { ...Object.fromEntries(all.map((_, k) => [k + 1, () => flip(k)])), Enter: press });
  const look = (k: number) => over === 'missed' ? all[k].fits ? 'yes' : on.includes(k) ? 'no' : undefined : over ? on.includes(k) ? 'yes' : undefined : checked && on.includes(k) && !all[k].fits ? 'no' : undefined;
  return (
    <Form onSubmit={submit}>
      <div className="choices all" role="group" aria-label="Pick everything that fits">{all.map((o, k) => <button key={k} type="button" className={look(k)} aria-pressed={on.includes(k)} disabled={!!over} onClick={() => flip(k)}><span {...html(o.x)} /></button>)}</div>
    </Form>
  );
}
