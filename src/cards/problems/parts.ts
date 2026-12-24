// What several problem files use.
import { F, c, gcd, neg, rnd, shuffle } from '../helpers';
import type { AllProblem, ChoiceProblem, Html, NumberProblem } from '../types';

// "Which of these is divisible by n?" with exactly one right choice. test: the test for n on one of the numbers. near: which numbers are worth offering.
export function divQ(n: number, test: (x: number) => string, near: (x: number) => boolean = () => true): ChoiceProblem {
  let good: number; do good = rnd(110, 9900); while (good % n || !near(good));
  const bad = new Set<number>();
  let tries = 0;
  while (bad.size < 3) { const b = rnd(110, 9900); if (b % n && (tries++ > 400 || near(b))) bad.add(b); }
  return { q: `Which number is divisible by ${n}?`, a: c(good), choices: shuffle([good, ...bad].map(c)), how: test(good), no: Object.fromEntries([...bad].map(b => [c(b), test(b)])) };
}
// "588, and that is a multiple of 4."
export const mult = (x: number, n: number) => `${neg(x)}, and that is ${x % n ? 'not ' : ''}a multiple of ${n}.`;
// "The last two digits make 68. That is 40 + 28, and 4 goes into both."
export function by4(n: number) {
  const end = n % 100, tens = end > 80 ? 80 : 40;
  if (!end) return `${c(n)} is ${c(n / 100)} hundreds, and nothing is left over.`;
  if (end % 4) return `The last two digits make ${end}. ${end} ÷ 4 has ${end % 4} left over.`;
  return `The last two digits make ${end}. That is ${end > 40 && end !== 80 ? `${tens} + ${end - tens}, and 4 goes into both` : `4 × ${end / 4}`}.`;
}
/** Makes things until one is all right. */
export function find<T>(make: () => T, ok: (t: T) => boolean): T { for (;;) { const t = make(); if (ok(t)) return t; } }
/** As many different things as asked for. */
export const some = <T>(n: number, make: () => T): T[] => { const all = new Set<T>(); while (all.size < n) all.add(make()); return [...all]; };
/** Of 4 or 5 things, how many fit and how many do not. */
export const mix = (): [fits: number, not: number] => { const fits = rnd(1, 3); return [fits, rnd(4, 5) - fits]; };
export const digits = (n: number) => [...'' + n].map(Number);
export const dsum = (n: number) => digits(n).reduce((a, b) => a + b, 0);
export const isPrime = (n: number) => { if (n < 2) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
export const FRACTIONS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8]];
export const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];

/** A choice from the right answer and the wrong ones. */
export const one = (a: string | number, others: Iterable<string | number>): Pick<ChoiceProblem, 'a' | 'choices'> => ({ a: '' + a, choices: shuffle([a, ...others].map(String)) });
/** The answer n/d in lowest terms. */
export const fr = (n: number, d: number): Pick<NumberProblem, 'a' | 'show' | 'frac'> => { const k = gcd(n, d); if (d < 0) { n = -n; d = -d; } n /= k; d /= k; return d === 1 ? { a: n } : { a: n / d, show: (n < 0 ? '−' : '') + F(Math.abs(n), d), frac: 1 }; };
export const sg = (n: number) => (n < 0 ? '− ' : '+ ') + Math.abs(n);
export const fact = (k: number): number => k < 2 ? 1 : k * fact(k - 1);

export const WHICH = 'Which line has the mistake?';
/** Someone's work: its lines, the index of the wrong one, and what went wrong. */
export type Work = [lines: Html[], a: number, why: Html];

/** Something to pick or to leave: what it says, why it fits or does not, and the math that shows it. */
export type Option = [x: Html, why: Html, line: Html];
/** 4 or 5 of these, and 1 to 3 of them fit. The solution goes through them one by one. */
export function sift(fit: Option[], not: Option[]): Pick<AllProblem, 'all' | 'steps'> {
  const n = Math.min(rnd(4, 5), not.length + 1), k = rnd(1, Math.min(3, fit.length)), take = (from: Option[], many: number, fits: boolean) => shuffle(from).slice(0, many).map(([x, why, line]) => ({ x, why, line, fits }));
  const picked = shuffle([...take(fit, k, true), ...take(not, n - k, false)]);
  return { all: picked.map(({ x, why, fits }) => ({ x, fits, why })), steps: picked.map(({ why, line }) => ({ say: why, line })) };
}

/** "2 + 8, 5 + 5 and 9 + 1" */
export const list = (all: (Html | number)[]) => all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : `${all[0]}`;
/** "a 7", "an 8" */
export const aNumber = (n: number) => `${/^(8|11$|18$)/.test(`${n}`) ? 'an' : 'a'} ${n}`;
export const point = (x: number | Html, y: number | Html) => `(${typeof x === 'number' ? neg(x) : x},\u00a0${typeof y === 'number' ? neg(y) : y})`;
/** Wraps a drawing 320 wide. words: what a screen reader says. */
export const drawing = (h: number, words: string, inside: Html) => `<svg class="les wk" viewBox="0 0 320 ${h}" role="img" aria-label="${words}">${inside}</svg>`;
