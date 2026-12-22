// A lesson asks small questions about one picture, and the rule comes last.
import { useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import type { Card, Html, Lesson, Values } from '../cards/types';
import { Title } from './bits';
import { html, isMain, mainKeys, useKeys, useMountEffect } from './hooks';

interface Now {
  /** The beat being asked. After the last one comes the rule. */
  k: number;
  solved: boolean;
  v: Values;
  /** What was said about the last try. */
  said: Html;
  misses: number;
  /** The wrong choices tried. */
  tried: number[];
}

/** A drag that started at (x, y), with the slider at from. Moving by (dx, dy) in the picture takes the slider from min to max. */
interface Drag { key: string; min: number; max: number; from: number; x: number; y: number; dx: number; dy: number; scale: number }

/** Shows each part of a picture at its time. lessons.ts sets data-on and data-mv. */
function setTime(pic: HTMLElement, time: number) {
  pic.querySelectorAll<SVGElement>('[data-on]').forEach(e => { const [from, to] = (e.dataset.on ?? '').split(',').map(Number); e.classList.toggle('off', time < from || time > to); });
  pic.querySelectorAll<SVGElement>('[data-mv]').forEach(e => { const moves: Record<string, string> = JSON.parse(e.dataset.mv ?? '{}'), last = Object.keys(moves).filter(t => Number(t) <= time).pop(); e.style.transform = last ? moves[last] : ''; });
}

const change = (v: Values, ...to: (Partial<Values> | undefined)[]): Values => Object.assign({ ...v }, ...to);
const ask = (lesson: Lesson, k: number, v: Values): Now => ({ k, solved: false, v: change(v, lesson.beats[k].start), said: '', misses: 0, tried: [] });
/** Three short choices fit next to each other on a phone. */
const short = (choice: Html) => choice.replace(/<[^>]*>/g, '').length <= 10;
/** Keeps a piece of math like 4(x − 2) on one line. */
const text = (s: Html) => html(s.replace(/ ([×÷+−=]) /g, '\u00a0$1\u00a0'));
const notQuite = (hint: Html) => `<b class="bad">Not quite.</b> ${hint}`;

export function LessonScreen({ card, lesson, done, onDone }: { card: Card; lesson: Lesson; done: string; onDone: () => void }) {
  const { beats } = lesson, [now, setNow] = useState(() => ask(lesson, 0, lesson.v)), { k, solved, v } = now;
  const say = useRef<HTMLDivElement>(null), go = useRef<HTMLButtonElement>(null), fb = useRef<HTMLDivElement>(null), pic = useRef<HTMLDivElement>(null), drag = useRef<Drag>(null), drawn = useRef<{ v: Values; time: number }>(null);
  const atRule = k === beats.length, beat = atRule ? undefined : beats[k];
  const time = 2 * k + (solved && !atRule ? 1 : 0);
  const live = !solved && !!(beat?.tap || beat?.slide);

  // The question gets the focus when it is asked, and the button once it is solved. On a small screen each one is scrolled into view.
  const move = (to: Now) => {
    flushSync(() => setNow(to));
    if (to.k !== k) scrollTo({ top: 0, behavior: 'instant' });
    (to.solved ? go : say).current?.focus({ preventScroll: true });
    if (to.solved) go.current?.scrollIntoView({ block: 'nearest' });
  };
  useMountEffect(() => say.current?.focus({ preventScroll: true }));

  const rule = () => move({ ...now, k: beats.length, solved: true, v: change(v, ...beats.flatMap(b => [b.start, b.goal])), said: lesson.end });
  const onward = atRule ? onDone : k + 1 < beats.length ? () => move(ask(lesson, k + 1, v)) : rule;
  const solve = (from: Values, praise = '') => { if (beat) move({ ...now, solved: true, v: change(from, beat.goal), said: praise + beat.yes }); };
  const miss = (hint: Html, also: Partial<Now>) => { flushSync(() => setNow({ ...now, said: notQuite(hint), misses: now.misses + 1, ...also })); fb.current?.scrollIntoView({ block: 'nearest' }); };

  const choose = (j: number) => {
    if (!beat?.pick || solved || now.tried.includes(j)) return;
    if (j === beat.a) solve(v, '<b class="ok">Right.</b> ');
    else miss(beat.no[j], { tried: [...now.tried, j] });
  };
  const slide = (key: string, x: number) => {
    if (!beat?.slide || solved) return;
    const to = { ...v, [key]: x };
    if (!beat.exact && beat.ok(to)) solve(to); else setNow({ ...now, v: to });
  };
  // React has no event for letting go of a slider, so the page listens for the browser's own change event below.
  const letGo = () => { if (beat?.slide && !solved && beat.ok(v)) solve(v); };
  const tap = (e: MouseEvent | KeyboardEvent) => {
    const what = (e.target as Element).closest<SVGElement>('[data-tap]')?.dataset.tap;
    if (what === undefined || !beat?.tap || solved) return;
    const to = structuredClone(v), hint = beat.tap(to, what);
    if (!hint && beat.ok(to)) return solve(to);
    if (hint) miss(hint, { v: to }); else flushSync(() => setNow({ ...now, v: to, said: '' }));
    // The picture was drawn again, so the piece pressed with the keyboard needs its focus back.
    if (e.type === 'keydown') pic.current?.querySelector<SVGElement>(`[data-tap="${what}"]`)?.focus();
  };

  // Dragging a piece of the picture moves the slider it belongs to.
  const grab = (e: PointerEvent<HTMLDivElement>) => {
    const piece = (e.target as Element).closest<SVGElement>('[data-drag]'), svg = e.currentTarget.querySelector('svg');
    if (!piece?.dataset.drag || !svg || solved) return;
    const [key, dx, dy] = piece.dataset.drag.split(','), slider = beat?.slide?.find(s => s[0] === key), scale = svg.getScreenCTM()?.inverse().a;
    if (!slider || !scale) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { key, min: slider[2], max: slider[3], from: Number(v[key]), x: e.clientX, y: e.clientY, dx: Number(dx), dy: Number(dy), scale };
  };
  const pull = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const along = d.scale * ((e.clientX - d.x) * d.dx + (e.clientY - d.y) * d.dy) / (d.dx ** 2 + d.dy ** 2);
    slide(d.key, Math.min(d.max, Math.max(d.min, d.from + (d.max - d.min) * along)));
  };
  const drop = () => { drag.current = null; };

  // Draws the picture when its values or its time changed. A new picture starts at the old time, so that only the change of time animates.
  const paint = (el: HTMLDivElement) => {
    const was = drawn.current;
    if (was?.v === v && was.time === time) return;
    el.innerHTML = lesson.draw(v);
    if (was && was.time !== time) { setTime(el, was.time); el.getBoundingClientRect(); }
    setTime(el, time);
    const tappable = !solved && !!beat?.tap;
    el.querySelectorAll('[data-tap]').forEach(piece => { piece.setAttribute('tabindex', tappable ? '0' : '-1'); piece.setAttribute('aria-disabled', String(!tappable)); });
    drawn.current = { v, time };
  };

  useKeys(solved ? mainKeys(onward) : Object.fromEntries((beat?.pick ?? []).map((_, j) => [j + 1, () => choose(j)])));
  return (
    <>
      <Title small text={card.name} />
      <div id="say" tabIndex={-1} ref={say} {...text(beat ? beat.q : `<div class="rule">${lesson.rule || card.rule}</div>`)} />
      <div id="pic" ref={el => { pic.current = el; if (el) paint(el); }} className={live ? 'live' : undefined}
        onClick={tap} onPointerDown={grab} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop}
        onKeyDown={e => { if (isMain(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) tap(e); } }} />
      <div id="reply">
        {beat?.pick && <div className={beat.pick.every(short) ? 'picks short' : 'picks'} key={k}>{beat.pick.map((x, j) => (
          <button key={j} className={solved && j === beat.a ? 'yes' : now.tried.includes(j) ? 'no' : undefined} disabled={solved || now.tried.includes(j)} onClick={() => choose(j)} {...text(x)} />
        ))}</div>}
        {beat?.slide && <div className="play" key={k} ref={el => { el?.addEventListener('change', letGo); return () => el?.removeEventListener('change', letGo); }}>{beat.slide.map(([key, label, min, max, step]) => (
          <label key={key}><span>{label}</span><input type="range" min={min} max={max} step={step} value={Number(v[key])} disabled={solved} onChange={e => slide(key, e.target.valueAsNumber)} /><output>{step < 1 ? '' : Number(v[key])}</output></label>
        ))}</div>}
      </div>
      <div id="fb" role="status" ref={fb} {...text(now.said)} />
      <div className="acts">
        <button id="go" className="main" ref={go} hidden={!solved} onClick={onward}>{atRule ? done : 'Continue'}</button>
        <button id="hint" hidden={solved || !(beat?.slide || (beat?.tap && now.misses > 1))} onClick={() => solve(v)}>Show me</button>
        <button className="link" id="skip" hidden={atRule} onClick={rule}>Skip to the rule</button>
      </div>
    </>
  );
}
