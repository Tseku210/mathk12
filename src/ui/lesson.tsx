// A lesson takes small steps through a picture, and the rule comes last. Most lessons ask something at each step.
import { useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, PointerEvent, RefObject } from 'react';
import { flushSync } from 'react-dom';
import type { Beat, Card, Html, Lesson, Values } from '../cards/types';
import { parse } from '../cards/helpers';
import { decimals, same } from '../practice/answer';
import { Title } from './bits';
import { html, isMain, mainKeys, useKeys, useMountEffect } from './hooks';
import { Again, Back } from './icons';
import { Dock, Steps, Top, reveal } from './player';
import type { Exit } from './player';
import { draw } from './stage';

/** One step, as the student left it. There is one for each beat, and the last one is the rule. */
interface Step {
  solved: boolean;
  v: Values;
  /** What was said about the last try. */
  said: Html;
  misses: number;
  /** How often something was said about a try. */
  nth: number;
  /** The wrong choices tried. */
  tried: number[];
}

/** steps: every step the student has reached. They can go back to each of them. */
interface Walk { at: number; steps: Step[] }

/** The lessons that were left before the end, so that the Back button of the browser loses nothing. */
const left = new Map<string, Walk>();

/** A drag that started at (x, y). It moves one slider or more. Moving by (dx, dy) in the picture takes a slider from min to max. */
interface Drag { x: number; y: number; scale: number; moves: { key: string; min: number; max: number; from: number; dx: number; dy: number }[] }

/** A step that is solved by moving a slider. */
type SlideBeat = Extract<Beat, { slide: unknown[]; ok: unknown }>;

const asks = (beat?: Beat) => !!(beat?.pick || beat?.slide || beat?.tap || beat?.type !== undefined);
const change = (v: Values, ...to: (Partial<Values> | undefined)[]): Values => Object.assign({ ...v }, ...to);

/** The step as it is before the student did anything. before: the steps that lead to it. */
function fresh(v: Values, beats: Beat[], before: Step[]): Step {
  const k = before.length, start = k ? change(before[k - 1].v, beats[k - 1].goal) : v;
  return { solved: !asks(beats[k]), v: change(start, beats[k]?.start), said: '', misses: 0, nth: 0, tried: [] };
}

/** Three short choices fit next to each other on a phone. */
const short = (choice: Html) => choice.replace(/<[^>]*>/g, '').length <= 10;
/** Keeps a piece of math like 4(x − 2) on one line. A long equation can break after its =, to fit on a phone. */
const text = (s: Html) => {
  const kept = s.replace(/ ([×÷+−=]) /g, '\u00a0$1\u00a0'), long = kept.replace(/<[^>]*>/g, '').split(' ').some(piece => piece.length > 22);
  return html(long ? kept.replaceAll('=\u00a0', '= ') : kept);
};
/** In ms. GLIDE: how long a piece takes to get to its place when the student asks to see it. SETTLE: the last bit, when it is close enough. */
const GLIDE = 800, SETTLE = 160;
const easeInOut = (t: number) => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, easeOut = (t: number) => 1 - (1 - t) ** 4;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/** What is moving right now. It is 0 when nothing does. */
type Moving = RefObject<number>;
const stop = (moving: Moving) => { cancelAnimationFrame(moving.current); moving.current = 0; };
/** Calls step with how far it is, up to 1, in each frame. It ends early when step returns true. */
function tween(moving: Moving, ms: number, ease: (t: number) => number, step: (t: number) => boolean | void) {
  const start = performance.now(), next = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / ms));
    moving.current = 0;
    if (!step(ease(t)) && t < 1) moving.current = requestAnimationFrame(next);
  };
  stop(moving);
  moving.current = requestAnimationFrame(next);
}
/** The values on the way from one place to another. A slider with whole steps stays on them. */
const between = (sliders: NonNullable<Beat['slide']>, from: Values, to: Values, t: number) => change(from, Object.fromEntries(sliders.map(([key, , min, , step]) => {
  const at = Number(from[key]) + (Number(to[key]) - Number(from[key])) * t;
  return [key, step < 1 ? at : min + step * Math.round((at - min) / step)];
})));
const EMPTY = 'Type a number in the box.';
/** A decimal that has to be rounded somewhere, such as 0.3333 for 1/3. */
const ENDLESS = /\.\d{5}/;
const notQuite = (hint: Html) => `<b class="bad">Not quite.</b> ${hint}`;

interface Props {
  card: Card;
  lesson: Lesson;
  exit: Exit;
  done: string;
  onDone: () => void;
  /** Shows only the example that comes when the first one was not enough. */
  more?: boolean;
  onMore: () => void;
}

export function LessonScreen({ card, lesson, exit, done, onDone, more, onMore }: Props) {
  // The steps shown here are a part of the lesson. The times in its picture count all of them.
  const total = lesson.beats.length, from = more && lesson.more || 0, to = more ? total : lesson.more ?? total, beats = lesson.beats.slice(from, to), saved = `${card.id} ${from}`;
  const [{ at: k, steps }, show] = useState((): Walk => left.get(saved) ?? { at: 0, steps: [fresh(lesson.v, beats, [])] }), now = steps[k], { solved, v } = now;
  const say = useRef<HTMLDivElement>(null), go = useRef<HTMLButtonElement>(null), pic = useRef<HTMLDivElement>(null), reply = useRef<HTMLDivElement>(null), drag = useRef<Drag>(null), drawn = useRef<{ v: Values; time: number }>(null), solvedAt = useRef(0), moving = useRef(0), settling = useRef(0), close = useRef<Values>(null);
  const atRule = k === beats.length, beat = atRule ? undefined : beats[k];
  const time = !atRule ? 2 * (from + k) + (solved ? 1 : 0) : to < total ? 2 * to - 1 : 2 * total;
  // Has the student nothing left to move? The sliders that come with a choice stay free, to check the answer with.
  const still = solved && !(beat?.pick && beat.slide), live = !still && !!(beat?.tap || beat?.slide);

  // Whatever the student does ends a glide.
  const setWalk = (to: Walk) => { stop(moving); left.set(saved, to); show(to); };
  const update = (to: Partial<Step>) => setWalk({ at: k, steps: steps.with(k, { ...now, ...to }) });
  /** The empty place in the math where the student types. */
  const slot = () => pic.current?.querySelector<HTMLInputElement>('.asks .slot');
  // A new question gets the focus, so that a screen reader starts there.
  const open = (to: number) => {
    const all = [...steps];
    while (all.length <= to) all.push(fresh(lesson.v, beats, all));
    // First, because the new line of math looks where the lines are on the screen.
    scrollTo({ top: 0, behavior: 'instant' });
    flushSync(() => setWalk({ at: to, steps: all }));
    // On a phone the focus would bring up the keyboard, and that hides the picture.
    const box = matchMedia('(pointer:fine)').matches && slot();
    (box || say.current)?.focus({ preventScroll: true });
  };
  const restart = () => { flushSync(() => update(fresh(lesson.v, beats, steps.slice(0, k)))); say.current?.focus({ preventScroll: true }); };
  useMountEffect(() => { say.current?.focus({ preventScroll: true }); return () => { stop(moving); stop(settling); }; });

  const canGoOn = solved || k + 1 < steps.length;
  const onward = () => {
    // The second tap of a double tap on Check would skip what the step says.
    if (performance.now() - solvedAt.current < 350) return;
    if (atRule) { left.delete(`${card.id} 0`); left.delete(saved); onDone(); } else if (canGoOn) open(k + 1);
  };
  const solve = (from: Values, praise = '') => {
    if (!beat?.yes) return;
    const said = praise + beat.yes;
    solvedAt.current = performance.now();
    // The step is solved at once. Only the picture still has a bit to go.
    if (beat.slide && !beat.pick && !calm()) close.current = from;
    flushSync(() => update({ solved: true, v: change(from, beat.goal), said }));
    go.current?.focus({ preventScroll: true });
    reveal(pic.current);
  };
  const miss = (hint: Html, also: Partial<Step>) => { flushSync(() => update({ said: notQuite(hint), misses: now.misses + 1, nth: now.nth + 1, ...also })); reveal(reply.current); };

  const choose = (j: number) => {
    if (!beat?.pick || solved || now.tried.includes(j)) return;
    if (j === beat.a) solve(v, '<b class="ok">Right.</b> ');
    else miss(beat.no[j], { tried: [...now.tried, j] });
  };
  const slide = (moved: Partial<Values>) => {
    if (!beat?.slide || still) return;
    const to = change(v, moved);
    if (!beat.pick && beat.ok(to)) solve(to); else update({ v: to });
  };
  const tap = (e: MouseEvent | KeyboardEvent) => {
    const what = (e.target as Element).closest<SVGElement>('[data-tap]')?.dataset.tap;
    if (what === undefined || !beat?.tap || solved) return;
    const to = structuredClone(v), hint = beat.tap(to, what);
    if (!hint && beat.ok(to)) return solve(to);
    if (hint) miss(hint, { v: to }); else flushSync(() => update({ v: to, said: '' }));
    // The picture was drawn again, so the piece pressed with the keyboard needs its focus back.
    if (e.type === 'keydown') pic.current?.querySelector<SVGElement>(`[data-tap="${what}"]`)?.focus();
  };

  const submit = () => {
    const box = slot(), n = parse(box?.value ?? '');
    if (!box || beat?.type === undefined || solved) return;
    if (Number.isNaN(n)) flushSync(() => update({ said: EMPTY, nth: now.nth + 1 }));
    else if (same(n, beat.type, ENDLESS.test(`${beat.type}`) ? decimals(box.value) : 0)) return solve(v, '<b class="ok">Right.</b> ');
    else miss(beat.miss?.find(([answer]) => same(n, answer))?.[1] ?? 'Work out the part with the color behind it once more.', {});
    box.select();
  };

  // Dragging a piece of the picture moves the sliders it belongs to.
  const grab = (e: PointerEvent<HTMLDivElement>) => {
    const piece = (e.target as Element).closest<SVGElement>('[data-drag]'), scale = e.currentTarget.querySelector('svg')?.getScreenCTM()?.inverse().a;
    if (!piece?.dataset.drag || !scale || still) return;
    const moves = piece.dataset.drag.split(';').flatMap(part => {
      const [key, dx, dy] = part.split(','), slider = beat?.slide?.find(s => s[0] === key);
      return slider ? [{ key, min: slider[2], max: slider[3], from: Number(v[key]), dx: Number(dx), dy: Number(dy) }] : [];
    });
    if (!moves.length) return;
    stop(moving);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, scale, moves };
  };
  const pull = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    slide(Object.fromEntries(d.moves.map(({ key, min, max, from, dx, dy }) => {
      const along = d.scale * ((e.clientX - d.x) * dx + (e.clientY - d.y) * dy) / (dx ** 2 + dy ** 2);
      return [key, Math.min(max, Math.max(min, from + (max - min) * along))];
    })));
  };
  const drop = () => { drag.current = null; };

  const paint = (el: HTMLDivElement) => {
    const was = drawn.current;
    if (was?.v === v && was.time === time) return;
    drawn.current = { v, time };
    const from = close.current, sliders = beat?.slide;
    close.current = null;
    stop(settling);
    const show = () => {
      draw(el, lesson.draw(v), time, was?.time);
      const tappable = !solved && !!beat?.tap;
      el.querySelectorAll('[data-tap]').forEach(piece => { piece.setAttribute('tabindex', tappable ? '0' : '-1'); piece.setAttribute('aria-disabled', String(!tappable)); });
    };
    if (!from || !was || !sliders) return show();
    tween(settling, SETTLE, easeOut, t => { if (t < 1) draw(el, lesson.draw(between(sliders, from, v, t)), was.time); else show(); });
  };

  /** The next drawing plays this step from its start. */
  const rewind = () => { drawn.current = { v, time: 2 * (from + k) - 1 }; };
  const again = () => { rewind(); if (pic.current) paint(pic.current); };
  /** Moves the sliders to where they belong, and the picture with them, until the step is solved. */
  const glide = ({ slide, ok, goal }: SlideBeat) => tween(moving, GLIDE, easeInOut, t => {
    const to = between(slide, v, change(v, goal), t);
    if (t === 1 || ok(to)) { solve(to); return true; }
    update({ v: to });
  });
  const showMe = () => {
    if (moving.current) return;
    if (beat?.slide && !beat.pick && !calm()) return glide(beat);
    if (beat?.type !== undefined) rewind();
    solve(v);
  };

  useKeys({
    ...(solved ? mainKeys(onward) : beat?.type !== undefined ? { Enter: submit } : Object.fromEntries((beat?.pick ?? []).map((_, j) => [j + 1, () => choose(j)]))),
    ArrowLeft: () => { if (k) open(k - 1); },
    ArrowRight: () => { if (k + 1 < steps.length) open(k + 1); },
  });
  return (
    <>
      <Top exit={exit}><Steps names={[...beats.map((_, j) => `Step ${j + 1}`), 'The rule']} at={k} reached={steps.length - 1} onOpen={open} /></Top>
      <main className="play-area">
        <Title small text={card.name} />
        <div id="say" tabIndex={-1} ref={say} {...text(beat ? beat.q : `<div class="rule">${lesson.rule || card.rule}</div>`)} />
        <div id="pic" ref={el => { pic.current = el; if (el) paint(el); }} className={live ? 'live' : undefined}
          onClick={tap} onPointerDown={grab} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop}
          onKeyDown={e => { if (beat?.tap && isMain(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) tap(e); } }} />
        {atRule && !more && <p id="end" {...text(lesson.end)} />}
        <div id="reply" ref={reply}>
          {beat?.slide && <div className="play" key={`slide ${k}`}>{beat.slide.map(([key, label, min, max, step]) => (
            <label key={key}><span>{label}</span><input type="range" min={min} max={max} step={step} value={Number(v[key])} disabled={still} onPointerDown={() => stop(moving)} onChange={e => slide({ [key]: e.target.valueAsNumber })} /><output>{step < 1 ? '' : Number(v[key])}</output></label>
          ))}</div>}
          {beat?.pick && <div className={beat.pick.every(short) ? 'picks short' : 'picks'} key={`pick ${k}`}>{beat.pick.map((x, j) => (
            <button key={j} className={solved && j === beat.a ? 'yes' : now.tried.includes(j) ? 'no' : undefined} disabled={solved || now.tried.includes(j)} onClick={() => choose(j)} {...text(x)} />
          ))}</div>}
        </div>
      </main>
      <Dock tone={now.said && now.said !== EMPTY ? solved ? 'good' : 'bad' : undefined} said={now.said} nth={now.nth}>
        {k > 0 && <button id="prev" className="icon" aria-label="Back one step" onClick={() => open(k - 1)}><Back /></button>}
        {beat?.plays && solved && <button className="link" id="again" onClick={again}><Again /><span>Watch again</span></button>}
        {!atRule && !(solved && asks(beat)) && <button className="link" id="skip" onClick={() => open(beats.length)}>Skip to the rule</button>}
        {solved && asks(beat) && <button className="link" id="redo" onClick={restart}><Again />Do it again</button>}
        <span className="gap" />
        {!solved && (beat?.slide && !beat.pick || (beat?.tap || beat?.type !== undefined) && now.misses > 1) && <button id="hint" onClick={showMe}>Show me</button>}
        {atRule && to < total && <button id="more" onClick={onMore}>One more example</button>}
        {beat?.type !== undefined && !solved ? <button id="check" className="main" onClick={submit}>Check</button> : <button id="go" className="main" ref={go} disabled={!canGoOn} onClick={onward}>{atRule ? done : 'Continue'}</button>}
      </Dock>
    </>
  );
}
