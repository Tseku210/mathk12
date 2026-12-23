// Draws a picture that has a time, and moves the math in it. walk.ts, lessons.ts and draw.ts make such pictures.
import type { Html } from '../cards/types';
import { play } from './morph';

/** Shows each part of a picture at its time. draw.ts sets data-on and data-mv, and walk.ts sets data-ask. */
function setTime(pic: HTMLElement, time: number) {
  pic.querySelectorAll<SVGElement>('[data-on]').forEach(e => { const [from, to] = (e.dataset.on ?? '').split(',').map(Number); e.classList.toggle('off', time < from || time > to); });
  pic.querySelectorAll<SVGElement>('[data-mv]').forEach(e => { const moves: Record<string, string> = JSON.parse(e.dataset.mv ?? '{}'), last = Object.keys(moves).filter(t => Number(t) <= time).pop(); e.style.transform = last ? moves[last] : ''; });
  pic.querySelectorAll<HTMLElement>('[data-ask]').forEach(e => e.classList.toggle('asks', time === Number(e.dataset.ask)));
}

/** Where each line of math is. */
const tops = (pic: HTMLElement) => [...pic.querySelectorAll<HTMLElement>('.ln')].map(line => ({ line, top: line.offsetTop }));

/** Draws a picture as it is at this time. was: the time it showed before. The new picture starts there, so that only the change of time animates. */
export function draw(el: HTMLElement, inside: Html, time: number, was = time) {
  el.innerHTML = inside;
  if (was !== time) { setTime(el, was); el.getBoundingClientRect(); }
  const before = tops(el);
  setTime(el, time);
  if (time <= was || time > was + 2 || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  // One step forward: the math of this step happens. On a short phone the lines above it move up to make room.
  for (const { line, top } of before) {
    const slid = top - line.offsetTop, next = line.nextElementSibling, from = Number(line.dataset.on?.split(',')[0]);
    if (slid && line.offsetParent && !line.classList.contains('off') && next) line.animate([{ transform: `translateY(${slid}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.645,.045,.355,1)' });
    if ((from > was || from === was && line.dataset.ask) && from <= time && !line.classList.contains('asks')) play(line, before.reduce((sum, b) => b.line === line.previousElementSibling ? b.top - b.line.offsetTop : sum, 0));
  }
}
