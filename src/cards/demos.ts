import { demo } from './types';
import type { Demo, Html } from './types';
// Step-by-step examples a student clicks through, then changes. types.ts says what a demo is made of.
/** The number of steps in every demo. */
export const LAST = 3;
const big = (n: number) => n.toLocaleString('en-US');
const dg = (x: number, i: number, lo?: boolean | 0 | 1) => `<button type="button" class="dg" data-d="${i}" data-lo="${lo ? 1 : 0}" aria-label="Digit ${x}, tap to change">${x}</button>`;
const U = (s: Html | number, k = '') => `<span class="under ${k}">${s}</span>`;

// Only the last k digits matter, because 10^k is a multiple of n.
const tail = (n: number, k: number, num: number) => {
  const unit = 10 ** k, one = ['', 'ten', 'hundred', 'thousand'][k];
  const parts = (d: number[]) => { const N = +d.join(''), h = Math.floor(N / unit); return { N, t: N % unit, front: `${big(h)} ${one}${h > 1 ? 's' : ''}` }; };
  return demo({
    start: { d: [...'' + num].map(Number) },
    steps: v => { const { N, t, front } = parts(v.d); return [
      `Does ${n} go into ${big(N)} with nothing left over? Cut the number in two: ${front} and ${t}.`,
      `${n === unit ? `${n} goes into every ten once, with nothing left over` : `Every ${big(unit)} splits into ${n} equal groups of ${unit / n}, with nothing left over`}. So the ${front} are always fine. Ignore them.`,
      `Now check just the ${t}. ${t % n ? `It leaves ${t % n} over, so no, ${big(N)} is not divisible by ${n}.` : `${t ? `It is ${n} × ${t / n}${k > 1 ? `, a <b>multiple</b> of ${n}. So` : ', so'}` : 'Nothing is left over, so'} yes, ${big(N)} is divisible by ${n}.${n === 5 && t ? ' A 0 at the end works too, because then nothing is left over.' : ''}`}`]; },
    draw: v => { const { t, front } = parts(v.d), c0 = v.d.length - k;
      const D = (from: number, to?: number) => v.d.slice(from, to).map((x, j) => dg(x, from + j, from + j === 0) + (from + j === 0 && k !== 3 ? '<span>,</span>' : '')).join('');
      return `<div class="num"><span class="grp head dim2"><span>${D(0, c0)}</span>${U(front, 'in1')}</span><span class="grp hot1"><span>${D(c0)}</span>${U(t % n ? `${t} ÷ ${n} leaves ${t % n}` : t ? `${t} = ${n} × ${t / n}` : 'nothing left over', 'in3 ' + (t % n ? 'bad' : 'ok'))}</span></div>`; },
    tip: 'Tap any digit to change it. Which ones never change the answer?',
  });
};
const tiles = (k: number, cls: (j: number) => string = () => '') => [...Array(k)].map((_, j) => `<span class="tl ${cls(j)}"><i>x</i></span>`).join('');
const pw = (e: number | string, k = '') => `<span class="${k}"><i>x</i><sup>${e}</sup></span>`;

export const DEMOS: Record<string, Demo> = {
  div10: tail(10, 1, 3470), div5: tail(5, 1, 1735), div2: tail(2, 1, 9758), div4: tail(4, 2, 5316), div8: tail(8, 3, 7120),
  eprod: demo({
    start: { a: 2, b: 3 }, sliders: [['a', 'First exponent', 1, 6], ['b', 'Second exponent', 1, 6]],
    steps: v => [`An exponent counts how many <i>x</i>’s are multiplied. Here are ${v.a}, and here are ${v.b}.`, 'It is all multiplying, so push them together.', `Now count: ${v.a} + ${v.b} = ${v.a + v.b}. That is why you add.`],
    draw: v => `<div class="pows join"><span class="grp"><span>${pw(v.a)}</span><span class="in1 l">${tiles(v.a)}</span></span><span class="dot">·</span><span class="grp"><span>${pw(v.b)}</span><span class="in1 r">${tiles(v.b)}</span></span></div><div class="line in3">= ${pw(v.a + v.b, 'ok')}</div>`,
    tip: 'Change the exponents and count the tiles.',
  }),
  equot: demo({
    start: { a: 5, b: 2 }, sliders: [['a', 'Top exponent', 2, 9], ['b', 'Bottom exponent', 1, 8]], fix: (v, k) => { if (v.a <= v.b) k === 'a' ? v.b = v.a - 1 : v.a = v.b + 1; },
    steps: v => [`Write it all out: ${v.a} on top and ${v.b} on the bottom.`, 'Any <i>x</i> over an <i>x</i> is 1, so each pair cancels.', `${v.a} − ${v.b} = ${v.a - v.b} left on top. That is why you subtract.`],
    draw: v => `<div class="frac"><span>${pw(v.a)}</span><span class="in1">${tiles(v.a, j => j < v.b ? 'cut2' : 'keep3')}</span><hr><span>${pw(v.b)}</span><span class="in1">${tiles(v.b, () => 'cut2')}</span></div><div class="line in3">= ${pw(v.a - v.b, 'ok')}</div>`,
    tip: 'Change the exponents and watch what is left.',
  }),
  epow: demo({
    start: { a: 2, b: 3 }, sliders: [['a', 'Inside exponent', 1, 4], ['b', 'Outside exponent', 2, 3]],
    steps: v => [`In (<i>x</i><sup>${v.a}</sup>)<sup>${v.b}</sup>, the outside ${v.b} means ${v.b} copies of <i>x</i><sup>${v.a}</sup>.`, `Each copy has ${v.a} <i>x</i>${v.a > 1 ? '’s' : ''} in it.`, `${v.b} groups of ${v.a} is ${v.a * v.b}. That is why you multiply.`],
    draw: v => `<div class="pows join">${[...Array(v.b)].map(() => `<span class="grp in1"><span>${pw(v.a)}</span><span class="in2">${tiles(v.a)}</span></span>`).join('<span class="dot in1">·</span>')}</div><div class="line in3">= ${pw(v.a * v.b, 'ok')}</div>`,
    tip: 'Change the exponents and count the tiles.',
  }),
};
