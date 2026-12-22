// Small things every card file uses: random picks, numbers as text, and bits of HTML.
import type { Html } from './types';

export const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = <T,>(xs: readonly T[]): T => xs[rnd(0, xs.length - 1)];
export const shuffle = <T,>(from: readonly T[]): T[] => { const xs = [...from]; for (let i = xs.length - 1; i > 0; i--) { const j = rnd(0, i); [xs[i], xs[j]] = [xs[j], xs[i]]; } return xs; };
export const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : Math.abs(a);
export const F = (a: Html | number, b: Html | number): Html => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
export const X = (b: Html | number, e: Html | number): Html => `${b}<sup>${e}</sup>`;
/** A formula in words, with its letters below. */
export const named = (words: Html, letters: Html): Html => `${words}<small>${letters}</small>`;
export const c = (n: number) => n.toLocaleString('en-US');
export const neg = (n: number) => n < 0 ? '−' + -n : '' + n;
export const par = (n: number) => n < 0 ? `(${neg(n)})` : '' + n;
export const i = (s: Html): Html => `<i>${s}</i>`;
// A label in a picture.
export const T = (x: number, y: number, s: Html | number): Html => `<text x="${x}" y="${y}">${s}</text>`;
