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
/** What to say about common mistakes, without one that happens to give the right answer. */
export const slips = (right: number, all: [answer: number, why: Html][]) => all.filter(([answer]) => answer !== right);
export const i = (s: Html): Html => `<i>${s}</i>`;
/** The number in "3/4", "1 1/2", "−2", "1,200" or "$5". unit: may be typed behind it. NaN when there is none. */
export function parse(text: string, unit = '') {
  const typed = text.trim(), bare = unit && typed.toLowerCase().endsWith(unit.toLowerCase()) ? typed.slice(0, -unit.length) : typed;
  const s = bare.replace(/[−–—‐‑－]/g, '-').replace(/[,$%°π\s]*$/, '').replace(/^\$/, '').replace(/^([-+])\s+/, '$1').replace(/^\+/, '').replace(/(?<=[1-9]\d{0,2}(?:,\d{3})*),(?=\d{3}(?!\d))/g, '');
  const k = s.match(/^(-?)(?:(\d+)\s+)?(\d+)\s*\/\s*(-?\d+)$/);
  if (k) return +k[4] ? (k[1] ? -1 : 1) * ((+k[2] || 0) + +k[3] / +k[4]) : NaN;
  return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN;
}

const TERM = String.raw`(?:</?(?:i|sup|sub)>|(?<=<i>)\w|[\d.,()²³$%°√πθ])+`, SUM = new RegExp(`(?<![\\wθ])${TERM}(?: [×÷+−·] ${TERM})+`, 'g');
/** Keeps a fraction and the comma or period behind it on one line. */
export const nb = (s: Html): Html => `<span class="nb">${s}</span>`;
/** Keeps a short sum such as "2 × 6", "sin θ", a number with its unit, and a fraction with the comma or period behind it on one line. */
export const whole = (s: Html): Html => s.replace(/\b(sin|cos|tan|log|ln)(²|<sub>\w+<\/sub>)? (?=(<i>)?[\wθ])/g, '$1$2\u00a0')
  .replace(/(\d) (?=(?:k|h|da|d|c|m)?[mgL]\b)/g, '$1\u00a0')
  .replace(SUM, sum => sum.replace(/<[^>]+>/g, '').length > 16 ? sum : sum.replaceAll(' ', '\u00a0'))
  .replace(/(<span class="fr"><span>[^<]*<\/span><span>[^<]*<\/span><\/span>)([,.;:?])/g, '<span class="nb">$1$2</span>');
// A label in a picture.
export const T = (x: number, y: number, s: Html | number): Html => `<text x="${x}" y="${y}">${s}</text>`;
