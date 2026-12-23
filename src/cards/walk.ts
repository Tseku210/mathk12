// A walk shows a worked example one small step at a time. There is nothing to answer.
import { mv, on } from './draw';
import type { Html, Lesson } from './types';

// What every walk keeps to:
// - One step does one thing, and the picture shows it happening.
// - A new word or sign is explained where it first appears.
// - Short sentences and easy words.

/** One step. `pic` stays until a later step brings its own. `line` is one line of math, and lines pile up until a step
    that starts a new example clears them. In a line, <b> is what this step made, and <u> is what the next step works on.
    ui/morph.ts plays how the one becomes the other, so apart from them two such lines have to be the same. */
export interface Stop { say: Html; pic?: Html; line?: Html; clear?: true }

/** What a picture shows from one step to another. The first step is 1. With no `to` it stays. */
export const S = (from: number, to?: number) => on(2 * from - 1, to && 2 * to);
/** Where a piece of the picture is from each step on. */
export const M = (at: Record<number, string>) => mv(Object.fromEntries(Object.entries(at).map(([step, to]) => [2 * Number(step) - 1, to])));
/** A picture 320 wide. The words of the step say what is in it. */
export const pic = (h: number, s: Html) => `<svg class="les wk" viewBox="0 0 320 ${h}" aria-hidden="true">${s}</svg>`;

/** A picture that is just a strip above the math. Then the math is what to look at, so it is big. */
export const strip = (h: number, s: Html) => pic(h, s).replace('wk"', 'wk flat"');

/** Puts the = signs of an example under each other. What is not there to read is hidden. */
function align(lines: Html[]) {
  if (!lines.some(l => l.startsWith('= '))) return lines;
  const [left, right] = lines[0].split(' = '), lead = right ? `${left} ` : '';
  return lines.map(l => l.startsWith('= ') ? lead && `<span class="hid">${lead}</span>${l}` || l : l.includes(' = ') ? l : `<span class="hid">= </span>${l}`);
}

/** end: what is said under the rule. */
export function walk(stops: Stop[], end: Html): Lesson {
  // Each layer is there until the next one starts.
  const layers = (all: { step: number; inside: Html }[]) => all.map(({ step, inside }, i) => `<div ${S(step, i + 1 < all.length ? all[i + 1].step - 1 : undefined)}>${inside}</div>`).join('');
  const pics = stops.flatMap(({ pic }, i) => pic ? [{ step: i + 1, inside: pic }] : []), examples: { step: number; lines: [step: number, line: Html][] }[] = [{ step: 1, lines: [] }];
  stops.forEach(({ line, clear }, i) => {
    if (clear) examples.push({ step: i + 1, lines: [] });
    if (line) examples[examples.length - 1].lines.push([i + 1, line]);
  });
  const math = examples.map(({ step, lines }) => { const aligned = align(lines.map(l => l[1])); return { step, inside: lines.map(([at], k) => `<div class="ln" ${S(at)}>${aligned[k]}</div>`).join('') }; });
  const picture = `<div class="walk"><div class="layers">${layers(pics)}</div>${stops.some(s => s.line) ? `<div class="layers math">${layers(math)}</div>` : ''}</div>`;
  // Does something happen at this step that can be watched again?
  // Does the math move? It does when a part of the line above was worked on, when something is added to that line, and in 5 × 5 = 25.
  const plain = (line: string) => line.replace(/<b>.*?<\/b>/g, '').replace(/<[^>]+>|\s|^=/g, '');
  const moves = (i: number) => {
    const line = stops[i].line ?? '', above = stops[i].clear ? '' : stops.slice(0, i).findLast(s => s.line)?.line ?? '';
    return line.includes('<b>') && (above.includes('<u>') || /\d[^=]*= ?(<[^b][^>]*>)*<b>/.test(line) || !!above && plain(line) === above.replace(/<[^>]+>|\s|^=/g, ''));
  };
  const plays = (i: number) => i > 0 && (moves(i) || !!pics.findLast(p => p.step <= i)?.inside.includes(`"${2 * i + 1}":`));
  // "2 × 6" stays on one line.
  const whole = (s: Html) => s.replace(/(?<=[\d)]) ([×÷+−]) (?=[\d(])/g, '\u00a0$1\u00a0');
  return { v: {}, draw: () => picture, beats: stops.map(({ say }, i) => ({ q: whole(say), plays: plays(i) })), end };
}
