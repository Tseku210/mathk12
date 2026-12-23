import { F, c, pick, rnd, shuffle, slips } from '../helpers';
import type { Make } from '../types';

export const GRADE3: Record<string, Make[]> = {
  from1000: [
    () => { const d = [rnd(1, 8), rnd(0, 9), rnd(1, 9)], n = +d.join(''); return { q: `1,000 − ${n} = ?`, a: 1000 - n, miss: [[999 - n, 'You took the last digit from 9. Take it from 10.']], tip: 'Take the first two digits from 9, and the last one from 10.', how: `9 − ${d[0]} = ${9 - d[0]}, 9 − ${d[1]} = ${9 - d[1]} and 10 − ${d[2]} = ${10 - d[2]}. So the answer is ${1000 - n}.` }; },
  ],
  x01: [
    () => { const k = rnd(2, 99), z = pick([0, 1]); return { q: `${k} × ${z} = ?`, a: k * z, miss: z ? [[1, `1 group of ${k} is ${k}, not 1.`], [k + 1, 'That is adding 1. Here you multiply.']] : [[k, `That is ${k} × 1. Here you have 0 groups.`]], how: z ? `Swap: ${k} × 1 = 1 × ${k}. One group of ${k} is ${k}.` : `Swap: ${k} × 0 = 0 × ${k}. Zero groups of ${k} is 0.` }; },
  ],
  x4: [
    () => { const k = rnd(3, 15); return { q: `4 × ${k} = ?`, a: 4 * k, miss: [[2 * k, 'That is doubled one time. Double it again.'], [2 * k + 4, 'You doubled, and then you added 4. Double it again instead.']], tip: `First double ${k}: ${k} + ${k}.`, how: `Double ${k}: ${k} + ${k} = ${2 * k}. Double it again: ${2 * k} + ${2 * k} = ${4 * k}.` }; },
  ],
  nine: [
    () => { const k = rnd(2, 9); return { q: `9 × ${k} = ?`, a: 9 * k, tip: `The tens digit is one less than ${k}. Then find the ones: the two digits make 9.`, how: `The tens digit is ${k} − 1 = ${k - 1}. The ones digit is 9 − ${k - 1} = ${10 - k}. That is ${9 * k}.` }; },
  ],
  arect: [
    () => { const p = rnd(3, 10), q = rnd(2, 9); return { q: `A rectangle is ${p} by ${q}. What is its area?`, a: p * q, miss: [...2 * (p + q) === p * q ? [] : [[2 * (p + q), 'That is the way around it. Area is the squares inside.'] as [number, string]], [p + q, 'Do not add the two sides. Multiply them.']], tip: `One row has ${p} squares. How many are in ${q} rows?`, how: `${q} rows of ${p} squares: ${p} × ${q} = ${p * q}.` }; },
  ],
  perim: [
    () => { const p = rnd(3, 15), q = rnd(2, 9); return { q: `A rectangle is ${p} by ${q}. What is its perimeter?`, a: 2 * (p + q), miss: slips(2 * (p + q), [[p + q, 'That is only half of the way around. Double it.'], [p * q, 'That is the area. Add the sides instead.']]), tip: `Add ${p} and ${q}. Then double that.`, how: `${p} + ${q} = ${p + q}. Double it: ${p + q} + ${p + q} = ${2 * (p + q)}.` }; },
  ],
  unitf: [
    () => { const t = rnd(1, 3), p = rnd(t + 1, 6), q = p + rnd(1, 4); const o = shuffle([p, q]); return { q: `Which is bigger, ${F(t, o[0])} or ${F(t, o[1])}?`, a: `${t}/${p}`, choices: o.map(z => `${t}/${z}`), how: `Cutting into ${p} makes bigger pieces than cutting into ${q}.` }; },
  ],
  round: [
    () => { let k; do k = rnd(111, 989); while (k % 10 === 0 || k % 100 === 0); const p = pick([10, 100]), place = p === 10 ? 'tens' : 'hundreds', u = Math.floor(10 * k / p) % 10, to = Math.floor(k / p + .5) * p; return { q: `Round ${k} to the nearest ${p === 10 ? 'ten' : 'hundred'}.`, a: to, miss: [u > 4 ? [to - p, `${u} is 5 or more, so go up.`] : [to + p, `${u} is 4 or less, so it stays.`]], tip: `Look at the digit to the right of the ${place}. It is ${u}.`, how: `The digit to the right of the ${place} is ${u}. That is ${u > 4 ? '5 or more, so go up' : '4 or less, so it stays'}: ${c(to)}.` }; },
  ],
  hour: [
    () => { const k = rnd(2, 5); return pick([{ q: `How many minutes are in ${k} hours?`, a: 60 * k, miss: [[100 * k, 'An hour has 60 minutes, not 100.']], tip: `Every hour has 60 minutes. 60 is 6 tens. What is ${k} × 6 tens?`, how: `Every hour has 60 minutes. 60 is 6 tens. ${k} × 6 tens is ${6 * k} tens. That is ${60 * k}.` }, { q: `How many seconds are in ${k} minutes?`, a: 60 * k, miss: [[100 * k, 'A minute has 60 seconds, not 100.']], tip: `Every minute has 60 seconds. 60 is 6 tens. What is ${k} × 6 tens?`, how: `Every minute has 60 seconds. 60 is 6 tens. ${k} × 6 tens is ${6 * k} tens. That is ${60 * k}.` }, { q: `How many hours are in ${k} days?`, a: 24 * k, miss: [[12 * k, 'The hour hand goes around twice in a day. That is 24 hours.']], tip: `Every day has 24 hours. 24 is 20 and 4. Do ${k} × 20 and ${k} × 4, then add.`, how: `Every day has 24 hours. 24 is 20 and 4. ${k} × 20 = ${20 * k} and ${k} × 4 = ${4 * k}. Add them: ${20 * k} + ${4 * k} = ${24 * k}.` }]); },
  ],
};
