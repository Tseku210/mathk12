import { F, c, gcd, pick, rnd } from '../helpers';
import type { Make } from '../types';
import { by4, digits, divQ, dsum, fr, mult } from './parts';

export const GRADE45: Record<string, Make[]> = {
  div10: [
    () => divQ(10, n => `${c(n)} ends in ${n % 10}${n % 10 ? ', not in 0' : ''}.`, n => n % 5 === 0 || n % 2 === 0),
  ],
  div5: [
    () => divQ(5, n => `${c(n)} ends in ${n % 10}${n % 5 ? ', not in 0 or 5' : ''}.`),
  ],
  div2: [
    () => divQ(2, n => `${c(n)} ends in ${n % 10}, which is ${n % 2 ? 'odd' : 'even'}.`),
  ],
  div3: [
    () => divQ(3, n => `${digits(n).join(' + ')} = ${mult(dsum(n), 3)}`),
  ],
  div9: [
    () => divQ(9, n => `${digits(n).join(' + ')} = ${mult(dsum(n), 9)}`, n => n % 3 === 0),
  ],
  div4: [
    () => divQ(4, by4, n => n % 2 === 0),
  ],
  div6: [
    () => divQ(6, n => `${c(n)} ends in ${n % 10}, so 2 ${n % 2 ? 'does not go' : 'goes'} into it. ${digits(n).join(' + ')} = ${mult(dsum(n), 3)}`, n => n % 2 === 0 || n % 3 === 0),
  ],
  x11: [
    () => { const a = rnd(2, 9), b = rnd(1, 9), n = 10 * a + b, s = a + b, big = s > 9; return { q: `11 × ${n} = ?`, a: 11 * n, how: big ? `${a} + ${b} = ${s}. Keep the ${s - 10} in the middle and carry the 1: ${a} + 1 = ${a + 1}. So it is ${c(11 * n)}.` : `${a} + ${b} = ${s}. Put the ${s} between the ${a} and the ${b}: ${c(11 * n)}.`, tip: `First add the two digits: ${a} + ${b}.`, ...big && { miss: [[+`${a}${s}${b}`, `${s} does not fit in one place. Keep the ${s - 10} in the middle, and add the 1 to the ${a}.`], [+`${a}${s - 10}${b}`, `The ${s - 10} is right. Now add the 1 of the ${s} to the ${a} in front.`]] as [number, string][] } }; },
  ],
  x5: [
    () => { const n = rnd(24, 98), odd = n % 2, m = n - odd, ten = 5 * m; return { q: `5 × ${n} = ?`, a: 5 * n, miss: [...odd ? [[ten, `That is 5 × ${m}. Add one more 5.`], [ten + 1, `The 1 that is left counts 5 times. So add 5, not 1.`]] as [number, string][] : [], [m / 2, `That is half of ${m}. Now multiply it by 10.`], [10 * n, `That is 10 × ${n}. First find half of ${m}.`]], tip: odd ? `${n} is odd, so use ${m}. First find half of ${m}.` : `First find half of ${n}. Then multiply it by 10.`, how: `${odd ? `${n} is odd, so use ${m}. ` : ''}Half of ${m} is ${m / 2}. ${m / 2} × 10 = ${ten}.${odd ? ` Add one more 5: ${ten} + 5 = ${5 * n}.` : ''}` }; },
  ],
  x9: [
    () => { const n = rnd(13, 89); return { q: `9 × ${n} = ?`, a: 9 * n, miss: [[10 * n, `That is 10 × ${n}, so one ${n} too many. Subtract it.`], [11 * n, `That is 11 × ${n}. Subtract ${n} from ${10 * n}, don’t add it.`]], tip: `First multiply ${n} by 10. Then subtract ${n} once.`, how: `10 × ${n} = ${10 * n}. Then ${10 * n} − ${n} = ${9 * n}.` }; },
  ],
  x25: [
    () => { const n = 4 * rnd(3, 24); return { q: `25 × ${n} = ?`, a: 25 * n, how: `${n} ÷ 4 = ${n / 4}. Times 100 is ${c(25 * n)}.` }; },
  ],
  x99: [
    () => { const n = rnd(12, 95); return { q: `99 × ${n} = ?`, a: 99 * n, how: `${c(100 * n)} − ${n} = ${c(99 * n)}.` }; },
  ],
  fadd: [
    () => { const [b, d] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]]), top = (k: number) => { let t; do t = rnd(1, k - 1); while (gcd(t, k) > 1); return t; }, a = top(b), e = top(d), n = a * d + e * b, D = b * d; return { q: `${F(a, b)} + ${F(e, d)} = ?`, a: n / D, show: F(n, D), frac: 1, how: `${F(a, b)} = ${F(a * d, D)} and ${F(e, d)} = ${F(e * b, D)}. Add the tops: ${F(a * d, D)} + ${F(e * b, D)} = ${F(n, D)}.`, tip: `${b} × ${d} = ${D}, so give both fractions the bottom ${D}.`, miss: [[(a + e) / (b + d), `The pieces have different sizes, so you can’t add them yet. Give both fractions the bottom ${D} first.`]] }; },
  ],
  fcomp: [
    () => { let a, b, p, q; do { b = rnd(4, 12); q = rnd(4, 12); a = rnd(2, b - 1); p = rnd(2, q - 1); } while (b === q || a * q === p * b || Math.abs(a / b - p / q) > .12); const s = a * q > p * b; const L = `${a}/${b}`, M = `${p}/${q}`; return { q: `Which is bigger, ${F(a, b)} or ${F(p, q)}?`, a: s ? L : M, choices: [L, M], how: `${a} × ${q} = ${a * q} goes above ${F(a, b)}, and ${p} × ${b} = ${p * b} goes above ${F(p, q)}. ${Math.max(a * q, p * b)} is bigger, so ${s ? F(a, b) : F(p, q)} is bigger.` }; },
  ],
  vprism: [
    () => { const a = rnd(2, 8), b = rnd(2, 8), h = rnd(3, 10); return pick([{ q: `A box is ${a} by ${b} by ${h}. What is its volume?`, a: a * b * h, how: `One layer holds ${a} × ${b} = ${a * b} cubes. There are ${h} layers: ${a * b} × ${h} = ${a * b * h}.`, tip: `First find the area of the base: ${a} × ${b}.` }, { q: `A prism has base area ${a * b} and height ${h}. What is its volume?`, a: a * b * h, how: `Multiply the area of the base by the height: ${a * b} × ${h} = ${a * b * h}.`, tip: `One layer holds ${a * b} cubes. How many layers are there?` }]); },
  ],
  eqfrac: [
    () => { const q = rnd(2, 8), p = rnd(1, q - 1), k = rnd(2, 6); return { q: `${F(p, q)} = ${F('?', q * k)}`, a: p * k, how: `${q} × ${k} = ${q * k}, so ${p} × ${k} = ${p * k}.`, tip: `Look at the bottoms first. ${q} times what is ${q * k}?`, miss: [[p + q * k - q, `Don’t add. ${q} × ${k} = ${q * k}, so multiply the top by ${k} too.`]] }; },
  ],
  mixed: [
    () => { const w = rnd(1, 6), q = rnd(2, 8), p = rnd(1, q - 1); return { q: `${w}${F(p, q)} = ${F('?', q)}`, a: w * q + p, tip: `Every whole has ${q} parts. So first multiply ${w} × ${q}.`, how: `${w} × ${q} = ${w * q}. Then ${w * q} + ${p} = ${w * q + p}. So it is ${F(w * q + p, q)}.` }; },
  ],
  fsame: [
    () => { const q = pick([5, 7, 9, 11]), p = rnd(1, q - 2), s = rnd(1, q - 1 - p); return { q: `${F(p, q)} + ${F(s, q)} = ${F('?', q)}`, a: p + s, how: `${p} + ${s} = ${p + s}.` }; },
  ],
  xwhole: [
    () => { const q = rnd(3, 8), p = rnd(2, q - 1), k = rnd(2, 9); return { q: `What is ${F(p, q)} of ${q * k}?`, a: p * k, how: `${q * k} ÷ ${q} = ${k}, and ${k} × ${p} = ${p * k}.` }; },
  ],
  right90: [
    () => { const k = rnd(12, 78); return pick([{ q: `A right angle is split in two. One part is ${k}°. What is the other?`, a: 90 - k, unit: '°', how: `90 − ${k} = ${90 - k}.` }, { q: 'How many right angles make a full turn?', a: 4, how: 'A right angle is 90° and a full turn is 360°. 4 × 90 = 360, so it is 4.' }]); },
  ],
  kilo: [
    () => { const k = rnd(2, 12), [p, q] = pick([['kilometers', 'meters'], ['kilograms', 'grams']]); return { q: `How many ${q} are in ${k} ${p}?`, a: 1000 * k, how: `${k} × 1,000 = ${c(1000 * k)}.`, tip: `1 ${p.slice(0, -1)} is 1,000 ${q}. You have ${k} of them.` }; },
  ],
  pounds: [
    () => { const k = rnd(2, 5); return pick([{ q: `How many ounces are in ${k} pounds?`, a: 16 * k, how: `${k} × 16 = ${16 * k}.`, tip: `1 pound is 16 ounces. You have ${k} of them.` }, { q: `How many cups are in ${k} quarts?`, a: 4 * k, how: `${k} × 4 = ${4 * k}.`, tip: `1 quart is 4 cups. You have ${k} of them.` }]); },
  ],
  fmul: [
    () => { let p, q, s, t; do { q = rnd(3, 7); s = rnd(3, 7); p = rnd(2, q - 1); t = rnd(2, s - 1); } while (gcd(p * t, q * s) > 1); return { q: `${F(p, q)} × ${F(t, s)} = ?`, ...fr(p * t, q * s), how: `Tops: ${p} × ${t} = ${p * t}. Bottoms: ${q} × ${s} = ${q * s}. So it is ${F(p * t, q * s)}.`, tip: `Multiply the tops first: ${p} × ${t}.` }; },
  ],
  fisdiv: [
    () => { const s = rnd(3, 9); let p; do p = rnd(2, 9); while (gcd(p, s) > 1); return { q: `${p} sandwiches are shared equally by ${s} people. How much does each get?`, ...fr(p, s), how: `You share ${p}, so ${p} goes on top. ${s} people share, so ${s} goes on the bottom: ${p} ÷ ${s} = ${F(p, s)}.`, tip: `Write it as a division first: ${p} ÷ ${s}.`, miss: [[s / p, `You share the ${p} sandwiches, so ${p} goes on top.`]] }; },
  ],
  pow10: [
    () => { const z = rnd(1, 3), p = 10 ** z, k = rnd(12, 98) / 10, m = pick([0, 1]); return { q: `${k} ${m ? '×' : '÷'} ${c(p)} = ?`, a: +(m ? k * p : k / p).toFixed(6), how: `${c(p)} has ${z} zero${z > 1 ? 's' : ''}, so move the point ${z} place${z > 1 ? 's' : ''} ${m ? 'right' : 'left'}: ${m ? c(+(k * p).toFixed(6)) : +(k / p).toFixed(6)}.`, tip: `Count the zeros in ${c(p)}. Then move the point ${m ? 'right, because × makes the number bigger' : 'left, because ÷ makes the number smaller'}.` }; },
  ],
  decmul: [
    () => { let p, q; do { p = rnd(2, 9); q = rnd(2, 9); } while (p * q % 10 === 0); const i1 = 1, i2 = rnd(1, 2), A = +(p / 10 ** i1).toFixed(3), B = +(q / 10 ** i2).toFixed(3); return { q: `${A} × ${B} = ?`, a: +(p * q / 10 ** (i1 + i2)).toFixed(6), how: `${p} × ${q} = ${p * q}. ${A} has 1 decimal place and ${B} has ${i2}, so the answer has ${i1 + i2}: ${+(p * q / 10 ** (i1 + i2)).toFixed(6)}.`, tip: `First multiply ${p} × ${q}. Then count the decimal places in both numbers.` }; },
  ],
  xy: [
    () => { const p = rnd(1, 9); let q; do q = rnd(1, 9); while (q === p); const s = pick([0, 1]); return { q: `Start at (0, 0). Go ${p} right and ${q} up. What is the <i>${s ? 'x' : 'y'}</i>-coordinate?`, a: s ? p : q, how: `The point is (${p}, ${q}).` }; },
  ],
};
