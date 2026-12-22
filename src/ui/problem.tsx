import { useEffectEvent, useRef, useState } from 'react';
import type { SubmitEvent } from 'react';
import { F } from '../cards/helpers';
import type { ChoiceProblem, Html, NumberProblem } from '../cards/types';
import { parse, same, shown } from '../practice/answer';
import type { ProblemScreen } from '../practice/practice';
import { Rule, Title } from './bits';
import { html, mainKeys, useKeys, useMountEffect } from './hooks';

/** onAnswer: the problem is over, right or wrong. secondTry: the first answer was wrong. */
export function ProblemView({ screen, onAnswer, onNext }: { screen: ProblemScreen; onAnswer: (right: boolean, secondTry: boolean) => void; onNext: () => void }) {
  const { card, problem, guided, cold } = screen;
  const [over, setOver] = useState<'right' | 'wrong'>(), [said, setSaid] = useState<Html>('');
  const end = (right: boolean, secondTry = false) => {
    setOver(right ? 'right' : 'wrong');
    setSaid(right ? '<b class="ok">Right.</b>' : `<b class="ok">The answer is ${shown(problem)}.</b> ${problem.how}${cold ? `<div class="rule">${card.rule}</div>` : ''}`);
    onAnswer(right, secondTry);
  };
  return (
    <>
      {guided && <div className="guide"><Rule card={card} /></div>}
      {problem.choices ? <Choices problem={problem} over={!!over} onEnd={end} /> : <Typed problem={problem} over={!!over} onEnd={end} say={setSaid} />}
      <div id="fb" role="status" {...html(said)} />
      <div className="acts" id="end">{over === 'wrong' && <button id="nx" className="main" onClick={onNext}>Next</button>}</div>
      {over && <Onward onNext={onNext} soon={over === 'right'} />}
    </>
  );
}

/** Moves on with a key, or by itself soon after a right answer. */
function Onward({ onNext, soon }: { onNext: () => void; soon: boolean }) {
  const next = useEffectEvent(onNext);
  useKeys(mainKeys(onNext));
  useMountEffect(() => {
    if (!soon) return;
    const timer = setTimeout(() => next(), 650);
    return () => clearTimeout(timer);
  });
  return null;
}

function Choices({ problem, over, onEnd }: { problem: ChoiceProblem; over: boolean; onEnd: (right: boolean) => void }) {
  const [picked, setPicked] = useState<number>(), { a, choices } = problem;
  const choose = (k: number) => { if (over) return; setPicked(k); onEnd(choices[k] === a); };
  useKeys(over ? {} : Object.fromEntries(choices.map((_, k) => [k + 1, () => choose(k)])));
  return (
    <>
      <Title text={problem.q} />
      <div className="choices">{choices.map((x, k) => {
        const [top, bottom] = x.split('/');
        return <button key={k} className={!over ? undefined : x === a ? 'yes' : k === picked ? 'no' : undefined} disabled={over} onClick={() => choose(k)} {...html(bottom === undefined ? x : F(top, bottom))} />;
      })}</div>
    </>
  );
}

function Typed({ problem, over, onEnd, say }: { problem: NumberProblem; over: boolean; onEnd: (right: boolean, secondTry: boolean) => void; say: (s: Html) => void }) {
  const input = useRef<HTMLInputElement>(null), [tries, setTries] = useState(0), [wrong, setWrong] = useState(false);
  useMountEffect(() => { scrollTo(0, 0); input.current?.focus(); });
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const box = input.current;
    if (over || !box) return;
    const x = parse(box.value);
    if (Number.isNaN(x)) return say(problem.frac ? 'Type a number or a fraction, such as 3/4.' : 'Type a number.');
    if (same(x, problem)) return onEnd(true, tries > 0);
    setWrong(true);
    if (tries) { box.blur(); return onEnd(false, true); }
    setTries(1);
    say('<b class="bad">Not quite.</b> Try once more.');
    box.select();
  };
  return (
    <>
      <h1 {...html(problem.q)} />
      <form id="form" onSubmit={submit}>
        {problem.pre && <span>{problem.pre}</span>}
        <input id="ans" ref={input} className={wrong ? 'no' : undefined} readOnly={over} onChange={() => { setWrong(false); say(''); }} aria-label="Your answer" autoComplete="off" spellCheck={false} inputMode="text" />
        {problem.unit && <span>{problem.unit}</span>}
      </form>
    </>
  );
}
