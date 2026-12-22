import { neg as minus } from './helpers';
import { demo } from './types';
import type { Demo, Html } from './types';
// Step-by-step examples a student clicks through, then changes. types.ts says what a demo is made of.
/** The number of steps in every demo. */
export const LAST = 3;
const big = (n: number) => n.toLocaleString('en-US');
const dg = (x: number, i: number, lo?: boolean | 0 | 1) => `<button type="button" class="dg" data-d="${i}" data-lo="${lo ? 1 : 0}" aria-label="Digit ${x}, click to change">${x}</button>`;
const U = (s: Html | number, k = '') => `<span class="under ${k}">${s}</span>`;

// Only the last k digits matter, because 10^k is a multiple of n.
const tail = (n: number, k: number, num: number) => {
  const unit = 10 ** k, words = ['', 'digit', 'two digits', 'three digits'][k];
  return demo({
    start: { d: [...'' + num].map(Number) },
    steps: v => { const N = +v.d.join(''), t = N % unit, ok = t % n === 0; return [
      `Is ${big(N)} divisible by ${n}? Cut it in two. Keep the last ${words} apart.`,
      `Every ${big(unit)} splits into ${n} equal groups of ${unit / n}, with nothing left over. So the ${big(N - t)} is always fine. Ignore it.`,
      `Now check just the ${t}. ${ok ? `It is ${n} × ${t / n}, so yes, ${big(N)} is divisible by ${n}.` : `It leaves ${t % n} over, so no, ${big(N)} is not divisible by ${n}.`}`]; },
    draw: v => { const N = +v.d.join(''), t = N % unit, h = Math.floor(N / unit), c0 = v.d.length - k;
      const D = (from: number, to?: number) => v.d.slice(from, to).map((x, j) => dg(x, from + j, from + j === 0) + (from + j === 0 && k !== 3 ? '<span>,</span>' : '')).join('');
      return `<div class="num"><span class="grp head dim2"><span>${D(0, c0)}</span>${U(big(h * unit), 'in1')}</span><span class="grp hot1"><span>${D(c0)}</span>${U(t % n ? `${t} ÷ ${n} leaves ${t % n}` : `${t} = ${n} × ${t / n}`, 'in3 ' + (t % n ? 'bad' : 'ok'))}</span></div>`; },
    tip: `Click any digit to change it. Which ones never change the answer?`,
  });
};
// Digits add up, because 10 and 100 are one more than a multiple of 9.
const adds = (n: number, num: number) => demo({
  start: { d: [...'' + num].map(Number) },
  steps: v => { const N = +v.d.join(''), s = v.d.reduce((a, b) => a + b); return [
    `Is ${N} divisible by ${n}? 100 is 99 + 1 and 10 is 9 + 1. So each digit splits into nines and itself.`,
    `The nines always split evenly by ${n}. Ignore them, and add what is left.`,
    s % n ? `${s} leaves ${s % n} over, so no, ${N} is not divisible by ${n}.` : `${s} is ${n} × ${s / n}, so yes, ${N} is divisible by ${n}.`]; },
  draw: v => { const s = v.d.reduce((a, b) => a + b); return `<div class="num sum">${v.d.map((x, j) => `<span class="grp"><span>${dg(x, j, j === 0)}</span>${U(['99', '9', ''][j] ? `<span class="dim2">${x} × ${['99', '9'][j]}</span> + <b>${x}</b>` : `<b>${x}</b>`, 'in1')}</span>`).join('')}</div><div class="line in2">${v.d.join(' + ')} = <b class="in3 ${s % n ? 'bad' : 'ok'}">${s}</b></div>`; },
  tip: 'Click any digit to change it. Can you swap digits around without changing the answer?',
});
const tiles = (k: number, cls: (j: number) => string = () => '') => [...Array(k)].map((_, j) => `<span class="tl ${cls(j)}"><i>x</i></span>`).join('');
const pw = (e: number | string, k = '') => `<span class="${k}"><i>x</i><sup>${e}</sup></span>`;
const svg = (w: number, h: number, s: Html) => `<svg class="dem" viewBox="0 0 ${w} ${h}" style="width:${w}px" aria-hidden="true">${s}</svg>`;
const grid = (() => { let s = ''; for (let k = 0; k <= 12; k++) s += `M${k * 19} 0V228M0 ${k * 19}H228`; return `<path class="gr" d="${s}"/><path class="ax" d="M114 0V228M0 114H228"/>`; })();
const gx = (x: number) => 114 + 19 * x, gy = (y: number) => 114 - 19 * y;

export const DEMOS: Record<string, Demo> = {
  div10: tail(10, 1, 3470), div5: tail(5, 1, 1735), div2: tail(2, 1, 9758), div4: tail(4, 2, 5316), div8: tail(8, 3, 7120),
  div3: adds(3, 741), div9: adds(9, 486),
  x11: demo({
    start: { d: [4, 3] },
    steps: v => { const [a, b] = v.d, s = a + b; return [
      `11 is 10 + 1. So take ${a}${b} ten times, and once more.`,
      `The two overlap in the middle: ${b} + ${a} = ${s}.`,
      s > 9 ? `${s} is too big for one spot, so write ${s - 10} and carry the 1. The answer is ${big(11 * (10 * a + b))}.` : `So ${s} goes between the ${a} and the ${b}: ${11 * (10 * a + b)}.`]; },
    draw: v => { const [a, b] = v.d, r = ('' + 11 * (10 * a + b)).padStart(4, ' '), row = (xs: (Html | number)[], k: string, l: Html) => `<span class="lab ${k}">${l}</span>` + xs.map((x, j) => `<span class="${k} ${j === 2 ? 'mid' : ''}">${x}</span>`).join('');
      return `<div class="num two"><span>11 × ${dg(a, 0, 1)}${dg(b, 1)}</span></div><div class="cols">${row(['', a, b, 0], 'in1', '× 10')}${row(['', '', a, b], 'in1', '× 1')}<span class="bar in3"></span>${row([...r].map(x => x.trim()), 'in3 ok', '')}</div>`; },
    tip: 'Click a digit to change it. Try 7 and 8 to see a carry.',
  }),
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
  slope: demo({
    side: 1,
    start: { run: 2, rise: 4 }, sliders: [['rise', 'Rise', -5, 5], ['run', 'Run', 1, 5]],
    steps: v => [`Start at one point and go right ${v.run}. That is the run.`, v.rise ? `Then go ${v.rise > 0 ? 'up' : 'down'} ${Math.abs(v.rise)} to reach the line again. That is the rise.` : 'You are already back on the line, so the rise is 0.', `Slope is rise ÷ run: ${minus(v.rise)} ÷ ${v.run} = ${minus(+(v.rise / v.run).toFixed(2))}. ${v.rise ? `Each step right takes you ${v.rise > 0 ? 'up' : 'down'} that much.` : 'A flat line has slope 0.'}`],
    draw: v => { const m = v.rise / v.run, x0 = -Math.ceil(v.run / 2), y0 = -Math.ceil(v.rise / 2) || 0, x1 = x0 + v.run, y1 = y0 + v.rise, Y = (x: number) => gy(y0 + m * (x - x0));
      return svg(228, 228, `${grid}<path class="ln" d="M${gx(-7)} ${Y(-7)}L${gx(7)} ${Y(7)}"/><path class="go in1" d="M${gx(x0)} ${gy(y0)}H${gx(x1)}"/><path class="go in2" d="M${gx(x1)} ${gy(y0)}V${gy(y1)}"/><circle class="f" cx="${gx(x0)}" cy="${gy(y0)}" r="6"/><circle class="f" cx="${gx(x1)}" cy="${gy(y1)}" r="6"/><text class="in1" x="${gx((x0 + x1) / 2)}" y="${gy(y0) + (v.rise >= 0 ? 20 : -9)}">${v.run}</text>${v.rise ? `<text class="in2" x="${gx(x1) + 15}" y="${gy((y0 + y1) / 2) + 6}">${minus(v.rise)}</text>` : ''}`); },
    tip: 'Change the rise and the run. How do you get a line that goes downhill?',
  }),
};
