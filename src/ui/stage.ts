// Draws a picture that has a time, and moves the math in it. walk.ts, lessons.ts and draw.ts make such pictures.
import type { Html } from '../cards/types';
import { play, settle } from './morph';

/** Shows each part of a picture at its time. draw.ts sets data-on and data-mv, and walk.ts sets data-ask. */
function setTime(pic: HTMLElement, time: number) {
  pic.querySelectorAll<SVGElement>('[data-on]').forEach(e => { const [from, to] = (e.dataset.on ?? '').split(',').map(Number); e.classList.toggle('off', time < from || time > to); });
  pic.querySelectorAll<SVGElement>('[data-mv]').forEach(e => { const moves: Record<string, string> = JSON.parse(e.dataset.mv ?? '{}'), last = Object.keys(moves).filter(t => Number(t) <= time).pop(); e.style.transform = last ? moves[last] : ''; });
  pic.querySelectorAll<HTMLElement>('[data-ask]').forEach(e => e.classList.toggle('asks', time === Number(e.dataset.ask)));
}

/** Draws a picture as it is at this time. was: the time it showed before. The new picture starts there, so that only the change of time animates. */
export function draw(el: HTMLElement, inside: Html, time: number, was = time) {
  el.innerHTML = inside;
  if (was !== time) { setTime(el, was); el.getBoundingClientRect(); }
  // One step forward: the math of this step happens, in a new line or in the one where the student just typed.
  const step = time > was && time <= was + 2, show = () => setTime(el, time), from = (l: HTMLElement) => Number(l.dataset.on?.split(',')[0]);
  const line = step && [...el.querySelectorAll<HTMLElement>('.ln')].findLast(l => from(l) <= time && (from(l) > was || from(l) === was && !!l.dataset.ask));
  if (!line) show(); else if (from(line) > was) play(line, show); else settle(line, show);
}
