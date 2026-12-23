import { F, X, c, gcd, i, neg, par, pick, rnd, shuffle, slips } from '../helpers';
import type { Make } from '../types';

const x = i('x'), y = i('y');

export const GRADE7: Record<string, Make[]> = {
  negneg: [
    () => { const [a, b] = pick([[-1, -1], [-1, 1], [1, -1]]), x = a * rnd(3, 12), y = b * rnd(3, 12), times = rnd(0, 2) > 0, [u, w, z] = times ? [x, y, x * y] : [x * y, x, y], [p, q] = [Math.abs(u), Math.abs(w)], sign = times ? '×' : '÷', slip = `The number is right, but the sign is not. ${z > 0 ? 'Same signs give a positive' : 'Different signs give a negative'}.`; return { q: `${par(u)} ${sign} ${par(w)} = ?`, a: z, miss: times ? [[-z, slip], [x + y, 'That is adding. This one is ×.']] : [[-z, slip]], tip: `First do ${p} ${sign} ${q}. Then choose the sign.`, how: `${p} ${sign} ${q} = ${Math.abs(z)}. The signs are ${z > 0 ? 'the same, so the answer is positive' : 'different, so the answer is negative'}: ${neg(z)}.` }; },
  ],
  sum1n: [
    () => { const n = pick([12, 15, 20, 24, 30, 40, 50, 100]), all = n * (n + 1); return { q: `1 + 2 + 3 + … + ${n} = ?`, a: all / 2, miss: [[all, 'That counts every number twice. Take half of it.'], [n * n / 2, `Multiply ${n} by the next number, ${n + 1}. Do not multiply it by itself.`], [n * (n - 1) / 2, `Multiply ${n} by the next number, ${n + 1}. You used ${n - 1}.`]], tip: `The last number is ${n}, and the next one is ${n + 1}. Multiply them, then take half.`, how: `${n} × ${n + 1} = ${c(all)}, and half of that is ${c(all / 2)}.` }; },
  ],
  sumodd: [
    () => { const n = rnd(5, 12); return { q: `1 + 3 + 5 + … + ${2 * n - 1} = ?<small>That is the first ${n} odd numbers.</small>`, a: n * n, miss: [[(2 * n - 1) ** 2, 'That is the last number squared. Square how many numbers there are.'], [2 * n, `Multiply ${n} by itself, not by 2.`], [n * (n + 1) / 2, 'That is for 1 + 2 + 3 and so on, with the even numbers too.']], tip: `${n} odd numbers make a square with ${n} on each side.`, how: `There are ${n} odd numbers, so the sum is ${X(n, 2)}. That is ${n} × ${n} = ${n * n}.` }; },
  ],
  cross: [
    () => { const p = rnd(2, 7), q = p + rnd(1, 4), k = rnd(2, 8), top = `${p} × ${q * k}`; return { q: `${F(p, q)} = ${F('<i>x</i>', q * k)}. What is <i>x</i>?`, a: p * k, miss: [[p + q * k - q, `Adding the same number to the top and the bottom changes the fraction. Multiply across the X: ${q} × <i>x</i> = ${top}.`], [k, `That is how many times bigger the bottom is. Multiply the top, ${p}, by it.`], [p * q * k, `That is ${top}, and it is the same as ${q} × <i>x</i>. Now divide by ${q}.`]], tip: `Multiply across the X: ${q} × <i>x</i> = ${top}. Then divide by ${q}.`, how: `Multiply across the X: ${q} × <i>x</i> = ${top} = ${p * q * k}. Then <i>x</i> = ${p * q * k} ÷ ${q} = ${p * k}.` }; },
  ],
  pchange: [
    () => { const o = pick([20, 40, 60, 80, 200, 50]), p = pick([10, 20, 25, 50, 30].filter(p => o * p % 100 === 0)), up = pick([1, -1]), d = up * o * p / 100, n = o + d, part = neg(up * p / 100); return { q: `A price goes from $${o} to $${n}. What is the percent ${up > 0 ? 'increase' : 'decrease'}?`, a: p, unit: '%', miss: [[Math.abs(d), `That is the change in dollars. Divide it by the old price, $${o}.`], [100 * Math.abs(d) / n, `You divided by the new price. Divide by the old price, $${o}.`], [p / 100, 'Now multiply by 100% to get a percent.'], [-p, up > 0 ? 'The number is right, but the price went up. Do new minus old.' : 'The number is right. “Decrease” already says down, so leave out the minus.']], tip: `Start with new minus old: ${n} − ${o}. Then divide by the old price.`, how: `${n} − ${o} = ${neg(d)}. ${neg(d)} ÷ ${o} = ${part}, and ${part} × 100% = ${neg(up * p)}%.${up > 0 ? '' : ` That is a ${p}% decrease.`}` }; },
  ],
  pmult: [
    () => { const o = pick([60, 80, 120, 140, 160, 180, 200]), p = pick([10, 20, 30, 40, 5, 15]), up = pick([1, -1]), all = 100 + up * p; return { q: `What is $${o} after a ${p}% ${up > 0 ? 'increase' : 'discount'}?`, a: o * all / 100, pre: '$', miss: [[o * p / 100, `That is only the ${p}%. Now ${up > 0 ? 'add it to' : 'take it away from'} the $${o}.`], [o * (100 - up * p) / 100, up > 0 ? 'An increase makes the price bigger.' : 'A discount makes the price smaller.'], [o + up * p, `${p}% is not $${p}. Find ${p}% of $${o} first.`]], tip: `The whole price is 100%. ${up > 0 ? 'Add' : 'Take away'} ${p}%, write that as a decimal, and multiply.`, how: `100% ${up > 0 ? '+' : '−'} ${p}% = ${all}%, and ${all}% is ${all / 100}. So ${all / 100} × ${o} = $${o * all / 100}.` }; },
  ],
  interest: [
    () => { const P = 100 * rnd(1, 9), r = rnd(2, 8), t = rnd(2, 5), year = P * r / 100; return { q: `How much simple interest does $${P} earn at ${r}% a year for ${t} years?`, a: year * t, pre: '$', miss: [[P * r * t, `${r}% is ${r / 100}, not ${r}.`], [year, `That is for one year. Multiply it by ${t}, for ${t} years.`], [P + year * t, 'That is all the money at the end. This one asks only for the interest.']], tip: `First find ${r}% of $${P}. That is the interest for one year.`, how: `One year: ${P} × ${r / 100} = $${year}. Then ${t} years: ${year} × ${t} = $${year * t}.` }; },
  ],
  circ: [
    () => { const r = pick([3, rnd(5, 9), rnd(10, 15)]), d = pick([0, 1]); return { q: `A circle has ${d ? 'diameter ' + 2 * r : 'radius ' + r}. Its circumference is ? π`, a: 2 * r, unit: 'π', miss: d ? [[4 * r, 'That doubles the diameter. It is already the whole way across.'], [r, 'That is the radius. Use the whole diameter.'], [r * r, 'That is for the area. The circumference is the distance around.']] : [[r, 'The diameter is twice the radius. Use the whole way across.'], [r * r, 'That is for the area. The circumference is the distance around.']], tip: d ? 'The circumference is π × the diameter.' : 'First find the diameter. It is 2 × the radius.', how: d ? `The circumference is π × the diameter, so it is ${2 * r}π.` : `The diameter is 2 × ${r} = ${2 * r}, so the circumference is ${2 * r}π.` }; },
  ],
  acirc: [
    () => { const r = rnd(2, 12), d = pick([0, 1]); return { q: `A circle has ${d ? 'diameter ' + 2 * r : 'radius ' + r}. Its area is ? π`, a: r * r, unit: 'π', miss: slips(r * r, [[2 * r, 'That is for the distance around. For the area, multiply the radius by itself.'], [4 * r * r, 'That uses the diameter. Use the radius, which is half of it.']]), tip: d ? `First find the radius. It is half of ${2 * r}.` : `${X(r, 2)} means ${r} × ${r}.`, how: `${d ? `The radius is half of ${2 * r}, so it is ${r}. ` : ''}${X(r, 2)} = ${r} × ${r} = ${r * r}, so the area is ${r * r}π.` }; },
  ],
  scale: [
    () => { const k = rnd(2, 6); let A; do A = rnd(2, 12); while (A === k || 2 * A === k); const n = A * k * k, one: [number, string] = [A * k, `The shape grows in two directions, so multiply by ${k} twice.`], old: [number, string] = [k * k, `The new area is ${k * k} times as big as the old one. The old one is ${A}.`]; return { q: `A shape has area ${A}. Every side is made ${k} times as long. What is the new area?`, a: n, miss: k > 2 ? [one, [A * 2 * k, `The shape grows in two directions. Multiply by ${k}, then by ${k} again.`], old] : [one, old], tip: `The shape grows ${k} times in two directions. Multiply the area by ${k} twice.`, how: `The area is ${X(k, 2)} = ${k} × ${k} = ${k * k} times as big. ${A} × ${k * k} = ${n}.` }; },
  ],
  suppl: [
    () => { const a = rnd(25, 155); return { q: `Two angles sit on a straight line. One is ${a}°. What is the other?`, a: 180 - a, unit: '°', miss: [[360 - a, 'That is for a full turn. A straight line is half of it.'], [90 - a, 'That is for a square corner. A straight line is 180°.'], [a, 'The two angles share the line. Together they make 180°.']], how: `180 − ${a} = ${180 - a}.` }; },
  ],
  vert: [
    () => { const a = pick([rnd(20, 44), rnd(46, 85)]), s = pick([0, 1]); return { q: `Two lines cross and one angle is ${a}°. What is the angle ${s ? 'directly across from' : 'right next to'} it?`, a: s ? a : 180 - a, unit: '°', miss: s ? [[180 - a, 'That is the angle next to it. This one is across from it.'], [90 - a, 'That is for a square corner. An angle across is the same size.']] : [[a, 'That is the angle across from it. This one is next to it.'], [90 - a, 'Two angles next to each other make a straight line, not a square corner.']], how: s ? `Angles across from each other are equal, so it is ${a}° too.` : `Neighbors make a straight line: 180 − ${a} = ${180 - a}.` }; },
  ],
  prob: [
    () => { let r, b, g; do { r = rnd(2, 8); b = rnd(2, 8); g = rnd(2, 5); } while (2 * r === b + g); const n = r + b + g, k = gcd(r, n); return { q: `A bag has ${r} red, ${b} blue and ${g} green marbles. What is the chance of picking red?`, a: r / n, show: F(r / k, n / k), frac: 1, miss: [[r / (b + g), 'The bottom counts all the marbles, the red ones too.'], [r, 'That is how many are red. Put it over all the marbles.'], [1 / 3, 'There are three colors, but not the same number of each.']], tip: 'Count the red marbles for the top. Count all the marbles for the bottom.', how: `There are ${r} + ${b} + ${g} = ${n} marbles, and ${r} are red. That is ${F(r, n)}.${k > 1 ? ` Divide top and bottom by ${k}: ${F(r / k, n / k)}.` : ''}` }; },
  ],
  comp: [
    () => { let p; do p = 5 * rnd(1, 19); while (p === 50); return { q: `The chance of rain is ${p}%. What is the chance of no rain?`, a: 100 - p, unit: '%', miss: [[p, 'That is the chance of rain. This one asks for no rain.']], tip: 'Rain and no rain make 100% together.', how: `Rain and no rain make 100% together, and 100% − ${p}% = ${100 - p}%.` }; },
  ],
  indep: [
    () => { const half = F(1, 2), sixth = F(1, 6), [q, n, each, sum, added, bottoms] = pick<[string, number, string, string, number, number]>([ ['Flip a coin and roll a die. What is the chance of heads and a 6?', 12, `Heads is ${half}, and a 6 is ${sixth}.`, `${half} × ${sixth}`, 2 / 3, 8], ['Flip a coin three times. What is the chance of heads every time?', 8, `Each flip is heads with a chance of ${half}.`, `${half} × ${half} × ${half}`, 3 / 2, 6], ['Roll two dice. What is the chance that both show a 4?', 36, `On each die, a 4 is ${sixth}.`, `${sixth} × ${sixth}`, 1 / 3, 12], ['Flip a coin. Then pick one of 10 cards, numbered 1 to 10. What is the chance of tails and a 7?', 20, `Tails is ${half}, and a 7 is ${F(1, 10)}.`, `${half} × ${F(1, 10)}`, 3 / 5, 12]]); return { q, a: 1 / n, show: F(1, n), frac: 1, miss: [[added, 'That adds the chances. You need a part of a part, so multiply.'], [1 / bottoms, 'Multiply the bottom numbers. Do not add them.']], tip: 'Write the chance of each event as a fraction. Then multiply them.', how: `${each} ${sum} = ${F(1, n)}.` }; },
  ],
  subneg: [
    () => { const q = rnd(2, 12); let p; do p = rnd(-9, 9); while (!p || p === -q); return { q: `${neg(p)} − (−${q}) = ?`, a: p + q, miss: [[p - q, 'Taking away a negative number is the same as adding.'], [-p - q, 'The number is right. Check the sign.']], tip: `Write + ${q} in place of − (−${q}).`, how: `− (−${q}) becomes + ${q}, so it is ${neg(p)} + ${q} = ${neg(p + q)}.` }; },
  ],
  addneg: [
    () => { const p = rnd(2, 15); let q; do q = rnd(2, 15); while (p === q); return { q: `−${p} + ${q} = ?`, a: q - p, miss: [[-p - q, 'One is positive and one is negative, so they cancel out. Subtract. Do not add.'], [p + q, 'One is positive and one is negative, so they cancel out. Subtract. Do not add.'], [p - q, `The number is right. Check the sign: ${p > q ? '−' + p : q} is farther from 0.`]], tip: `First subtract ${Math.max(p, q)} − ${Math.min(p, q)}. Then choose the sign.`, how: `${Math.max(p, q)} − ${Math.min(p, q)} = ${Math.abs(q - p)}, and ${p > q ? '−' + p : q} is farther from 0. So the answer is ${p > q ? 'negative' : 'positive'}: ${neg(q - p)}.` }; },
  ],
  ykx: [
    () => { const k = rnd(2, 9), p = rnd(2, 6), q = p + rnd(1, 5); return { q: `${y} is proportional to ${x}. When ${x} = ${p}, ${y} = ${k * p}. What is ${y} when ${x} = ${q}?`, a: k * q, miss: [[k, `That is ${i('k')}. Now multiply it by the new ${x}.`], [k * p + q - p, `Which number times ${p} makes ${k * p}? Multiply the new ${x} by it.`]], tip: `First find ${i('k')}. Divide ${k * p} by ${p}.`, how: `${i('k')} = ${k * p} ÷ ${p} = ${k}. Then ${y} = ${k} × ${q} = ${k * q}.` }; },
  ],
  ineq: [
    () => { const k = pick([-5, -4, -3, -2, 2, 3, 4]), z = rnd(2, 8), s = pick(['<', '>']), f = s === '<' ? '>' : '<', w = (o: string, m: number) => `x ${o === '<' ? 'is less than' : 'is greater than'} ${neg(m)}`, right = k < 0 ? f : s, turn = k < 0 ? `${neg(k)} is negative, so the sign flips` : `${k} is positive, so the sign stays the same`, sum = `${neg(k * z)} ÷ ${par(k)} = ${z}`; return { q: `Solve ${neg(k)}${x} ${s === '<' ? '&lt;' : '&gt;'} ${neg(k * z)}.`, a: w(right, z), choices: shuffle([w('<', z), w('>', z), w('<', -z), w('>', -z)]), no: { [w(right === '<' ? '>' : '<', z)]: `The number is right. But ${turn}.`, [w('<', -z)]: `Check the number: ${sum}.`, [w('>', -z)]: `Check the number: ${sum}.` }, how: `Divide both sides by ${neg(k)}: ${sum}. ${turn}: ${w(right, z)}.` }; },
  ],
  compl: [
    () => { const x = rnd(8, 82); return { q: `Two angles are complementary. One is ${x}°. What is the other?`, a: 90 - x, unit: '°', miss: [[180 - x, 'That is for supplementary angles. Complementary angles make a square corner.'], [x, 'The two angles share a square corner. Together they make 90°.']], how: `90 − ${x} = ${90 - x}.` }; },
  ],
  similar: [
    () => { const k = rnd(2, 6), a = rnd(2, 9); let b; do b = rnd(3, 12); while (b === a);
    return rnd(0, 1) ? { q: `Two rectangles are similar. The small one is ${a} by ${b}. The side of ${a} becomes ${a * k}. What does the side of ${b} become?`, a: b * k, miss: [[b + a * k - a, 'The same number was added to both sides. Similar sides are multiplied.'], [k, `That is the scale factor. Now multiply ${b} by it.`]], how: `The scale factor is ${a * k} ÷ ${a} = ${k}, and ${b} × ${k} = ${b * k}.` }
      : { q: `Two triangles are similar. A side of ${a} matches a side of ${a * k}. What is the scale factor from small to big?`, a: k, miss: [[a * k - a, 'That is how much longer the big side is. How many times as long is it?'], [1 / k, 'That is from big to small. This one goes from small to big.']], how: `${a * k} ÷ ${a} = ${k}.` }; },
  ],
};
