// A walk shows a worked example one small step at a time. Near the end the student may do one of the calculations.
import { mv, on } from './draw';
import { parse, whole } from './helpers';
import type { Beat, Html, Lesson, Stop } from './types';

// What every walk keeps to:
// - One step does one thing, and the picture shows it happening.
// - A new word or sign is explained where it first appears.
// - Short sentences and easy words.
// The steps of a missed problem in the problems folder are written the same way.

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

/** Is this line too wide for the big letters next to a picture? A fraction is narrower than its letters say. */
const long = (line: Html) => !line.includes('class="fr"') && line.replace(/<[^>]+>|&nbsp;/g, '').length > 27;

/** The number that a line makes. A fraction counts as one. */
function made(line: Html = '') {
  const [first = '', ...others] = [...line.matchAll(/<b>(.*?)<\/b>/g)].map(m => m[1]), n = parse(first.replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/, ' $1/$2').replace(/<[^>]*>/g, ''));
  if (others.length || Number.isNaN(n)) throw Error(`A step that asks needs one number in <b>: ${line}`);
  return n;
}
/** Where the student types it. */
const SLOT = '<input class="slot" aria-label="Your answer" autocomplete="off" spellcheck="false" enterkeyhint="go">';

/** end: what is said under the rule. */
export function walk(stops: Stop[], end: Html): Lesson {
  // Each layer is there until the next one starts.
  const layers = (all: { step: number; inside: Html }[]) => all.map(({ step, inside }, i) => `<div ${S(step, i + 1 < all.length ? all[i + 1].step - 1 : undefined)}>${inside}</div>`).join('');
  const pics = stops.flatMap(({ pic }, i) => pic ? [{ step: i + 1, inside: pic }] : []), examples: { step: number; lines: [step: number, line: Html, asks: boolean][] }[] = [{ step: 1, lines: [] }];
  stops.forEach(({ line, clear, ask }, i) => {
    if (clear && ask) throw Error(`An example starts with its numbers, not with a question: ${line}`);
    if (clear) examples.push({ step: i + 1, lines: [] });
    if (line) examples[examples.length - 1].lines.push([i + 1, line, !!ask]);
  });
  const math = examples.map(({ step, lines }) => { const aligned = align(lines.map(l => l[1])); return { step, inside: lines.map(([at, line, asks], k) => `<div class="ln${long(line) ? ' long' : ''}" ${asks ? `${on(2 * at - 2)} data-ask="${2 * at - 2}"` : S(at)}>${asks ? aligned[k].replace('<b>', `${SLOT}<b>`) : aligned[k]}</div>`).join('') }; });
  const picture = `<div class="walk${pics.length ? '' : ' flat'}">${pics.length ? `<div class="layers">${layers(pics)}</div>` : ''}${stops.some(s => s.line) ? `<div class="layers math">${layers(math)}</div>` : ''}</div>`;
  // Does something happen at this step that can be watched again?
  // Does the math move? It does when a part of the line above was worked on, when something is added to that line, and in 5 × 5 = 25.
  const plain = (line: string) => line.replace(/<b>.*?<\/b>/g, '').replace(/<[^>]+>|\s|^=/g, '');
  const moves = (i: number) => {
    const line = stops[i].line ?? '', above = stops[i].clear ? '' : stops.slice(0, i).findLast(s => s.line)?.line ?? '';
    return line.includes('<b>') && (above.includes('<u>') || /\d[^=]*= ?(<[^b][^>]*>)*<b>/.test(line) || !!above && plain(line) === above.replace(/<[^>]+>|\s|^=/g, ''));
  };
  const plays = (i: number) => i > 0 && (moves(i) || !!pics.findLast(p => p.step <= i)?.inside.includes(`"${2 * i + 1}":`));
  const beats = stops.map(({ say, line, ask, miss }, i): Beat => ask ? { q: whole(ask), yes: whole(say), type: made(line), miss: miss?.map(([n, why]) => [n, whole(why)]), plays: true } : { q: whole(say), plays: plays(i) });
  const more = stops.findIndex(s => s.clear === 'more');
  return { v: {}, draw: () => picture, beats, more: more < 0 ? undefined : more, end };
}
