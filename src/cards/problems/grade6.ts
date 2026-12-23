import { halfLine, trapezoid } from '../figures';
import { F, X, c, gcd, i, neg, pick, rnd, shuffle, slips } from '../helpers';
import { metric } from './metric';
import type { Make, Stop } from '../types';
import { PARTS, digits, divQ } from './parts';

const x = i('x');

const trapSlips = (a: number, b: number, h: number): [number, string][] => [[(a + b) * h, 'That is the area of two trapezoids. Take half for one.'], [a * b * h / 2, 'Add the top and the bottom. Do not multiply them.'], [a * h, `Use both the top and the bottom. Add ${a} and ${b} first.`], [b * h, `Use both the top and the bottom. Add ${a} and ${b} first.`]];
const trapSteps = (a: number, b: number, h: number): Stop[] => [
  { say: 'Put the three numbers into the rule. The parentheses come first.', line: `½ × <u>(${a} + ${b})</u> × ${h}` },
  { say: `The top and the bottom together are ${a + b}.`, line: `= <u>½ × <b>${a + b}</b></u> × ${h}` },
  { say: `Half of ${a + b} is ${(a + b) / 2}. A rectangle this long has the same area.`, line: `= <u><b>${(a + b) / 2}</b> × ${h}</u>` },
  { say: `Times the height, it is ${(a + b) / 2 * h}.`, line: `= <b>${(a + b) / 2 * h}</b>` },
];

const SIGNS = ['&lt;', '&gt;', '≤', '≥'];
/** The picture of an inequality: a circle at n, and an arrow to one side. */
const ray = (n: number, open: boolean, right?: boolean) => halfLine(n - 5, n + 5, n, open, right);

export const GRADE6: Record<string, Make[]> = {
  div8: [
    () => divQ(8, n => { const t = n % 1000; return `The last three digits make ${t}. ${t} ÷ 8 = ${Math.floor(t / 8)}, with ${t % 8 ? `${t % 8} left over` : 'nothing left over'}.`; }, n => n > 1000 && n % 1000 > 99 && n % 4 === 0),
  ],
  div11: [
    () => divQ(11, n => { const d = digits(n), [p, q] = [0, 1].map(odd => d.filter((_, k) => k % 2 === odd)), [P, Q] = [p, q].map(z => z.reduce((s, x) => s + x, 0)), r = Math.abs(P - Q); return `${p.join(' + ')} = ${P}${q.length > 1 ? `, and ${q.join(' + ')} = ${Q}` : `, and the other digit is ${Q}`}. Then ${Math.max(P, Q)} − ${Math.min(P, Q)} = ${r}, ${r % 11 ? 'and that is not 0 or a multiple of 11' : r ? 'and that is a multiple of 11' : 'so nothing is left over'}.`; }),
  ],
  pemdas: [
    () => {
      const b = rnd(2, 5), k = rnd(2, 6), e = rnd(3, 5), p = rnd(2, 9), s = e * e, sum = p + k * s;
      return {
        q: `${p} + ${b * k} ÷ ${b} × ${X(e, 2)} = ?`, a: sum,
        miss: [[(p + b * k) / b * s, 'Adding comes last, after ÷ and ×.'], [p + k * 2 * e, `${X(e, 2)} is ${e} × ${e}, not ${e} × 2.`], [p + k / s, 'Do ÷ and × from left to right. Here ÷ comes first.'], [p + (k * e) ** 2, `Only the ${e} is squared. Do that before you multiply.`]],
        tip: `First do the exponent: ${X(e, 2)}. Then ÷ and ×, and + last.`,
        how: `${X(e, 2)} = ${s}. Then ${b * k} ÷ ${b} = ${k}, and ${k} × ${s} = ${k * s}. Last, add ${p} to get ${sum}.`,
        steps: [
          { say: 'There are no parentheses, so the exponent comes first.', line: `${p} + ${b * k} ÷ ${b} × <u>${X(e, 2)}</u>` },
          { say: `${X(e, 2)} is ${e} × ${e}. It turns into ${s}.`, line: `= ${p} + <u>${b * k} ÷ ${b}</u> × <b>${s}</b>` },
          { say: `Now ÷ and ×, from left to right. The ÷ comes first here. ${b * k} ÷ ${b} is ${k}.`, line: `= ${p} + <u><b>${k}</b> × ${s}</u>` },
          { say: `${k} × ${s} is ${k * s}.`, line: `= <u>${p} + <b>${k * s}</b></u>` },
          { say: `The + comes last. ${p} + ${k * s} is ${sum}.`, line: `= <b>${sum}</b>` },
        ],
      };
    },
    () => {
      const x = rnd(2, 7), y = rnd(1, 7), a = rnd(3, 6), b = rnd(2, 9), t = a * (x + y);
      return {
        q: `${b + t} − ${a} × (${x} + ${y}) = ?`, a: b,
        miss: [[(b + t - a) * (x + y), '× comes before −. Subtract last.'], [b + t - a * x + y, `The parentheses come first. Add ${x} and ${y} before you multiply.`]],
        tip: `Start in the parentheses: ${x} + ${y}.`,
        how: `${x} + ${y} = ${x + y}. Then ${a} × ${x + y} = ${t}, and ${b + t} − ${t} = ${b}.`,
        steps: [
          { say: 'The parentheses come first.', line: `${b + t} − ${a} × <u>(${x} + ${y})</u>` },
          { say: `${x} + ${y} is ${x + y}.`, line: `= ${b + t} − <u>${a} × <b>${x + y}</b></u>` },
          { say: `× comes before −. ${a} × ${x + y} is ${t}.`, line: `= <u>${b + t} − <b>${t}</b></u>` },
          { say: `Subtract last. ${b + t} − ${t} is ${b}.`, line: `= <b>${b}</b>` },
        ],
      };
    },
    () => {
      const b = rnd(2, 4), c = rnd(2, 4), k = rnd(2, 5), p = rnd(2, 9), n = b * c * k, first = pick([true, false]);
      // Either the ÷ and the × are done in the wrong order, or the + comes too early.
      const [lines, a, why] = first
        ? [[`${p} + ${n} ÷ ${b} × ${c}`, `= ${p} + ${n} ÷ ${b * c}`, `= ${p} + ${k}`, `= ${p + k}`], 1, `÷ and × go from left to right. ${n} ÷ ${b} comes first, and that is ${c * k}.`] as const
        : [[`${p} + ${n} ÷ ${b} × ${c}`, `= ${p} + ${c * k} × ${c}`, `= ${p + c * k} × ${c}`, `= ${(p + c * k) * c}`], 2, `× comes before +. ${c * k} × ${c} is ${c * k * c}, and the ${p} is added last.`] as const;
      return {
        kind: 'mistake', q: 'Which line has the mistake?', lines: [...lines], a, why,
        how: `${n} ÷ ${b} = ${c * k}, then ${c * k} × ${c} = ${c * k * c}, and ${p} + ${c * k * c} = ${p + c * k * c}.`,
        steps: [
          { say: '÷ and × come before +. Go from left to right.', line: `${p} + <u>${n} ÷ ${b}</u> × ${c}` },
          { say: `${n} ÷ ${b} is ${c * k}.`, line: `= ${p} + <u><b>${c * k}</b> × ${c}</u>` },
          { say: `${c * k} × ${c} is ${c * k * c}.`, line: `= <u>${p} + <b>${c * k * c}</b></u>` },
          { say: 'The + comes last.', line: `= <b>${p + c * k * c}</b>` },
        ],
      };
    },
    () => {
      const a = rnd(2, 9), b = rnd(2, 5), d = rnd(2, 6), e = rnd(1, 5), c = b * (d + e), inside = pick([true, false]), one = `${a} + ${c}`, two = `${c} ÷ ${inside ? `(${d} + ${e})` : b}`, three = `${d} + ${e}`;
      return inside ? {
        q: `What do you work out first in ${a} + ${two}?`, a: three, choices: shuffle([one, `${c} ÷ ${d}`, three]), no: { [one]: 'Adding comes last here. Look for the parentheses.', [`${c} ÷ ${d}`]: `The ${d} is inside the parentheses. Finish those first.` },
        how: `Parentheses come first, so start with ${three} = ${d + e}.`,
        steps: [{ say: 'Look for parentheses first. They come before everything else.', line: `${a} + ${c} ÷ <u>(${three})</u>` }, { say: `So ${three} is first. It is ${d + e}.`, line: `= ${a} + ${c} ÷ <b>${d + e}</b>` }],
      } : {
        q: `What do you work out first in ${a} + ${two} − ${e}?`, a: two, choices: shuffle([one, two, `${b} − ${e}`]), no: { [one]: '÷ comes before +, even when the + is on the left.', [`${b} − ${e}`]: '÷ comes before −.' },
        how: `÷ comes before + and −, so start with ${two} = ${c / b}.`,
        steps: [{ say: 'There are no parentheses and no exponents. So look for × and ÷.', line: `${a} + <u>${two}</u> − ${e}` }, { say: `So ${two} is first. It is ${c / b}.`, line: `= ${a} + <b>${c / b}</b> − ${e}` }],
      };
    },
  ],
  gcflcm: [
    () => { const [x, y] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]), g = rnd(2, Math.floor(20 / y)); return { q: `Two numbers are ${g * x} and ${g * y}. Their GCF is ${g}. What is their LCM?`, a: g * x * y, miss: [[g * x * g * y, 'That is the two numbers multiplied. Now divide it by the GCF.'], [g, `That is the GCF. Multiply ${g * x} and ${g * y}, then divide by it.`]], tip: `First multiply ${g * x} × ${g * y}. That is the same as GCF × LCM.`, how: `${g * x} × ${g * y} = ${c(g * x * g * y)}, and ${c(g * x * g * y)} ÷ ${g} = ${g * x * y}.` }; },
  ],
  sq5: [
    () => { const a = rnd(1, 9), n = 10 * a + 5; return { q: `${X(n, 2)} = ?`, a: n * n, miss: [[100 * a * a + 25, `Multiply ${a} by the next number up, not by itself.`], [2 * n, `${X(n, 2)} is ${n} × ${n}, not ${n} × 2.`]], how: `${a} × ${a + 1} = ${a * (a + 1)}. Write 25 after it: ${c(n * n)}.` }; },
  ],
  swap: [
    () => { const b = pick([25, 50, 10]), a = b === 25 ? 4 * rnd(2, 22) : b === 50 ? 2 * pick([rnd(4, 24), rnd(26, 44)]) : 10 * pick([2, 3, 4, 6, 7, 8, 9]) + pick([0, 0, 4, 6, 8]), [part, by] = b === 25 ? ['a quarter', 4] : b === 50 ? ['half', 2] : ['a tenth', 10]; return { q: `${a}% of ${b} = ?`, a: a * b / 100, miss: [[a * b, `That is ${a} × ${b}. A percent is out of 100, so divide by 100.`], [a * b / 10, 'Divide by 100, not by 10.']], tip: `Swap it to ${b}% of ${a}. ${b}% is ${part}.`, how: `Swap it: ${b}% of ${a}. ${b}% is ${part}, and ${a} ÷ ${by} = ${a * b / 100}.` }; },
  ],
  fdiv: [
    () => { const whole = pick([true, false]), [p, q] = pick(PARTS), [a, b] = whole ? [rnd(2, 7), 1] : pick(PARTS.filter(z => z[0] * q !== z[1] * p)), first = whole ? `${a}` : F(a, b), g = gcd(a * q, b * p), show = b * p === g ? `${a * q / g}` : F(a * q / g, b * p / g), stays = 'The first number stays as it is. Flip only the second one.'; return { q: `${first} ÷ ${F(p, q)} = ?`, a: a * q / (b * p), show, frac: 1, miss: [[a * p / (b * q), 'You multiplied, but you did not flip. Flip the second fraction first.'], [b * p / (a * q), stays], [b * q / (a * p), stays]], tip: `Keep the first number. Flip ${F(p, q)}, then multiply.`, how: `Flip ${F(p, q)} to get ${F(q, p)}${p === 1 ? `, which is ${q}` : ''}. Then multiply: ${first} × ${p === 1 ? q : F(q, p)} = ${b * p === 1 ? a * q : F(a * q, b * p)}.${b * p === 1 || g === 1 ? '' : b * p === g ? ` That is ${a * q} ÷ ${b * p} = ${show}.` : ` Divide top and bottom by ${g}: ${show}.`}` }; },
  ],
  eighth: [
    () => { const n = pick([1, 3, 5, 7]); return { q: `${F(n, 8)} as a percent is ?`, a: n * 12.5, unit: '%', miss: [[n / 8, 'That is the decimal. Multiply it by 100 to get the percent.'], [n * 1.25, 'Move the point one more place to the right.'], [n * 12, `${F(1, 8)} is 12.5%, not 12%.`]], tip: n > 1 ? `${F(1, 8)} is 12.5%. Take ${n} of them.` : `${F(1, 8)} is half of a quarter, and a quarter is 25%.`, how: `A quarter is 25%, and ${F(1, 8)} is half of that: 12.5%.${n > 1 ? ` ${n} × 12.5% = ${n * 12.5}%.` : ''}` }; },
  ],
  third: [
    () => { const n = 3 * rnd(4, 33), two = pick([0, 1]); return { q: `${two ? '66⅔' : '33⅓'}% of ${n} = ?`, a: n / 3 * (1 + two), miss: [two ? [n / 3, 'That is one third. This one asks for two thirds.'] : [n / 3 * 2, 'That is two thirds. This one asks for one third.']], how: `${two ? '66⅔% is two thirds' : '33⅓% is one third'}: ${n} ÷ 3${two ? ' × 2' : ''} = ${n / 3 * (1 + two)}.` }; },
  ],
  dist: [
    () => { const a = rnd(2, 9), s = pick(['+', '−']); let b; do b = rnd(2, 9); while (b === a); return { q: `${a}(<i>x</i> ${s} ${b}) = ${a}<i>x</i> ${s} ?`, a: a * b, miss: [[b, `The ${a} multiplies the ${b} too.`], [a + b, `Multiply ${a} and ${b}. Do not add them.`]], tip: `The ${a} multiplies the <i>x</i> and the ${b}. What is ${a} × ${b}?`, how: `The ${a} multiplies both parts: ${a} × <i>x</i> = ${a}<i>x</i>, and ${a} × ${b} = ${a * b}. So ${a}(<i>x</i> ${s} ${b}) = ${a}<i>x</i> ${s} ${a * b}.` }; },
  ],
  drt: [
    () => { const r = 10 * rnd(2, 7), t = rnd(2, 6); return pick([{ q: `A car goes ${r} miles an hour for ${t} hours. How far does it go?`, a: r * t, unit: 'miles', miss: [[r / t, `Every hour adds ${r} more miles, so multiply.`], [r + t, `Every hour adds ${r} more miles, so multiply.`]], tip: `Every hour adds ${r} miles. How many miles are ${t} hours?`, how: `Every hour adds ${r} miles. ${t} hours are ${r} × ${t} = ${r * t} miles.` }, { q: `A trip of ${r * t} miles is driven at ${r} miles an hour. How long does it take?`, a: t, unit: 'hours', miss: [[r * t * r, `Every hour covers ${r} miles. How many times does ${r} fit in ${r * t}?`], [r * t - r, `Every hour covers ${r} miles. How many times does ${r} fit in ${r * t}?`]], tip: `Every hour covers ${r} miles. How many ${r}s are in ${r * t}?`, how: `Every hour covers ${r} miles. Count the ${r}s in ${r * t}: ${r * t} ÷ ${r} = ${t} hours.` }]); },
  ],
  atri: [
    () => { const b = 2 * rnd(2, 10), h = rnd(3, 12); return { q: `A triangle has base ${b} and height ${h}. What is its area?`, a: b * h / 2, miss: slips(b * h / 2, [[b * h, 'That is the whole box. The triangle is half of it.'], [b + h, 'Multiply the base and the height. Do not add them.']]), tip: `First find the box with the same base and height: ${b} × ${h}. Then take half.`, how: `The box is ${b} × ${h} = ${b * h}. The triangle is half of that: ${b * h / 2}.` }; },
  ],
  apar: [
    () => { const b = rnd(5, 14), h = rnd(3, 9), s = h + rnd(1, 3); return { q: `A parallelogram has base ${b}, slanted side ${s} and height ${h}. What is its area?`, a: b * h, miss: [[b * s, 'That uses the slanted side. Use the height, which goes straight up.'], [2 * (b + s), 'That is the distance around. The area is the space inside.'], [b * h / 2, 'Halving is for triangles.']], tip: 'You need only two of the three numbers: the base and the height.', how: `${b} × ${h} = ${b * h}. The slanted side is not needed.` }; },
  ],
  atrap: [
    () => {
      const a = rnd(3, 10), b = a + 2 * rnd(1, 5), h = rnd(3, 9), both = a + b, area = both / 2 * h;
      return {
        q: `A trapezoid is ${a} long at the top and ${b} at the bottom. Its height is ${h}. What is its area?`, pic: trapezoid(a, b, h), a: area,
        miss: trapSlips(a, b, h), tip: `First add the top and the bottom: ${a} + ${b}.`,
        how: `${a} + ${b} = ${both}. Half of that is ${both / 2}, and ${both / 2} × ${h} = ${area}.`, steps: trapSteps(a, b, h),
      };
    },
    () => {
      const b = rnd(3, 10), a = b + 2 * rnd(1, 5), h = rnd(3, 9), area = (a + b) / 2 * h;
      return { q: 'What is the area?', pic: trapezoid(a, b, h), a: area, miss: trapSlips(a, b, h), tip: 'Add the two sides that run the same way. Then take half.', how: `${a} + ${b} = ${a + b}. Half of that is ${(a + b) / 2}, and ${(a + b) / 2} × ${h} = ${area}.`, steps: trapSteps(a, b, h) };
    },
    () => {
      const a = rnd(3, 9), b = a + 2 * rnd(1, 4), h = rnd(3, 9), half = (a + b) / 2, area = half * h;
      return {
        q: `The area of this trapezoid is ${area}. What is its height?`, pic: trapezoid(a, b, [h, '?']), a: h,
        miss: [[area / (a + b), 'That is half of the height. Take half of the top and bottom together first.'], [area - a - b, 'The height was multiplied, so divide to undo it.']],
        tip: `Half of ${a} + ${b}, times the height, is ${area}.`,
        how: `Half of ${a} + ${b} is ${half}. So ${half} × height = ${area}, and ${area} ÷ ${half} = ${h}.`,
        steps: [
          { say: 'Put what you know into the rule. The height is missing.', line: `½ × <u>(${a} + ${b})</u> × ? = ${area}` },
          { say: `${a} + ${b} is ${a + b}.`, line: `<u>½ × <b>${a + b}</b></u> × ? = ${area}` },
          { say: `Half of ${a + b} is ${half}.`, line: `<b>${half}</b> × ? = ${area}` },
          { say: `Which number times ${half} makes ${area}? Divide to find it.`, line: `? = <u>${area} ÷ ${half}</u>` },
          { say: `The height is ${h}.`, line: `? = <b>${h}</b>` },
        ],
      };
    },
    () => {
      const a = rnd(3, 9), b = a + 2 * rnd(1, 4), h = rnd(3, 9), both = a + b, times = pick([true, false]);
      const [lines, wrong, why]: [string[], number, string] = times
        ? [[`½ × (${a} + ${b}) × ${h}`, `= ½ × ${a * b} × ${h}`, `= ${a * b / 2} × ${h}`, `= ${a * b / 2 * h}`], 1, `The top and the bottom are added: ${a} + ${b} = ${both}.`]
        : [[`½ × (${a} + ${b}) × ${h}`, `= ½ × ${both} × ${h}`, `= ${both} × ${h}`, `= ${both * h}`], 2, `The ½ got lost. Half of ${both} is ${both / 2}. Without it you get two trapezoids.`];
      return { kind: 'mistake', q: 'Someone found the area of this trapezoid. Which line has the mistake?', pic: trapezoid(a, b, h), lines, a: wrong, why, how: `Half of ${both} is ${both / 2}, and ${both / 2} × ${h} = ${both / 2 * h}.`, steps: trapSteps(a, b, h) };
    },
  ],
  sabox: [
    () => { let a, b, h, s; do { a = rnd(2, 6); b = rnd(2, 6); h = rnd(2, 8); s = 2 * (a * b + a * h + b * h); } while (a * b * h === s || 2 * a * b * h === s); return { q: `What is the surface area of a ${a} by ${b} by ${h} box?`, a: s, miss: [[a * b * h, 'That is the volume. The surface area is the six faces.'], [s / 2, 'That is only three faces. A box has six, so double it.']], tip: 'First find three faces: the top, the front and one side.', how: `The top is ${a} × ${b} = ${a * b}, the front is ${a} × ${h} = ${a * h}, and one side is ${b} × ${h} = ${b * h}. Add them: ${a * b} + ${a * h} + ${b * h} = ${s / 2}. Each face has a twin, so double it: ${s}.` }; },
  ],
  mean: [
    () => {
      const m = rnd(5, 20), a = rnd(1, 4), b = rnd(1, 4), xs = shuffle([m - a, m + a + b, m - b, m]);
      return {
        q: `What is the mean of ${xs.join(', ')}?`, a: m, miss: [[4 * m, 'That is the total. Now divide it by how many numbers there are.']], tip: 'First add all 4 numbers.',
        how: `${xs.join(' + ')} = ${4 * m}. There are 4 numbers, so ${4 * m} ÷ 4 = ${m}.`,
        steps: [
          { say: 'Put everything together first. Add all the numbers.', line: `<u>${xs.join(' + ')}</u>` },
          { say: `The total is ${4 * m}.`, line: `= <b>${4 * m}</b>` },
          { say: 'Now share it equally. There are 4 numbers, so divide by 4.', line: `${4 * m} ÷ 4 = <b>${m}</b>` },
        ],
      };
    },
    () => {
      const m = rnd(6, 20), d = shuffle([-rnd(1, 4), rnd(1, 5), rnd(-3, 3)]), xs = d.map(k => m + k), known = 3 * m + d[0] + d[1] + d[2], last = 4 * m - known;
      return {
        q: `Four numbers have mean ${m}. Three of them are ${xs.join(', ')}. What is the fourth?`, a: last,
        miss: [[4 * m, 'That is the total of all four. Take away the three you know.'], [m, 'That is the mean. Find the total of all four numbers first.']], tip: `First find the total of all four numbers: 4 × ${m}.`,
        how: `The total is 4 × ${m} = ${4 * m}. The three you know: ${xs.join(' + ')} = ${known}. Then ${4 * m} − ${known} = ${last}.`,
        steps: [
          { say: `The mean is what each one gets when they share equally. So the total of all 4 is 4 × ${m}.`, line: `4 × ${m} = <b>${4 * m}</b>` },
          { say: 'Add the three numbers you know.', line: `${xs.join(' + ')} = <b>${known}</b>` },
          { say: 'What is left of the total is the fourth number.', line: `${4 * m} − ${known} = <b>${last}</b>` },
        ],
      };
    },
    () => {
      const n = rnd(3, 5), m = rnd(4, 12), more = rnd(1, 4), x = m + more * (n + 1);
      return {
        q: `${n} numbers have mean ${m}. Then the number ${x} is added to them. What is the mean now?`, a: m + more,
        miss: [[(m + x) / 2, `The old mean stands for ${n} numbers, so it counts ${n} times.`], [(n * m + x) / n, `Now there are ${n + 1} numbers, not ${n}.`]], tip: `Find the total first. It is ${n} × ${m}, and then ${x} more.`,
        how: `The old total is ${n} × ${m} = ${n * m}. With ${x} it is ${n * m + x}. Now there are ${n + 1} numbers: ${n * m + x} ÷ ${n + 1} = ${m + more}.`,
        steps: [
          { say: `Go back to the total. ${n} numbers with mean ${m} add up to ${n} × ${m}.`, line: `${n} × ${m} = <b>${n * m}</b>` },
          { say: 'Add the new number to the total.', line: `${n * m} + ${x} = <b>${n * m + x}</b>` },
          { say: `Now there are ${n + 1} numbers. Share the total between them.`, line: `${n * m + x} ÷ ${n + 1} = <b>${m + more}</b>` },
        ],
      };
    },
    () => {
      const m = rnd(4, 9), a = rnd(1, 3), xs = [m - a, m + a, m + 1, m - 1], forgot = pick([true, false]), total = 4 * m, off = total + pick([-2, 2, 4]);
      return {
        kind: 'mistake', q: `Someone wants the mean of ${xs.slice(0, 3).join(', ')} and ${xs[3]}. Which line has the mistake?`,
        lines: forgot ? [`Add them: ${xs.join(' + ')}`, `The total is ${total}.`, 'There are 4 numbers.', `The mean is ${total} ÷ 2 = ${total / 2}.`] : [`Add them: ${xs.join(' + ')}`, `The total is ${off}.`, 'There are 4 numbers.', `The mean is ${off} ÷ 4 = ${off / 4}.`],
        a: forgot ? 3 : 1, why: forgot ? 'There are 4 numbers, so the total is divided by 4, not by 2.' : `${xs.join(' + ')} is ${total}, not ${off}.`,
        how: `The total is ${total}, and ${total} ÷ 4 = ${m}.`,
        steps: [{ say: 'Add all the numbers.', line: `<u>${xs.join(' + ')}</u>` }, { say: `The total is ${total}.`, line: `= <b>${total}</b>` }, { say: 'There are 4 numbers, so divide by 4.', line: `${total} ÷ 4 = <b>${m}</b>` }],
      };
    },
  ],
  median: [
    () => { for (;;) { const s = new Set<number>(), n = pick([5, 6]); while (s.size < n) s.add(rnd(1, 30)); const sh = [...s], o = [...s].sort((a, b) => a - b), mid = (xs: number[]) => n === 5 ? xs[2] : (xs[2] + xs[3]) / 2, m = mid(o), miss: [number, string][] = [[mid(sh), 'That is the middle of the list as it is. Put the numbers in order first.'], [o.reduce((a, b) => a + b) / n, `That is the mean: add them all, then divide by ${n}. The median is the number in the middle.`], ...(n === 6 ? [o[2], o[3]] : []).map((z): [number, string] => [z, 'Two numbers are in the middle. Go halfway between them.'])]; if (new Set([m, ...miss.map(z => z[0])]).size > miss.length) return { q: `What is the median of ${sh.join(', ')}?`, a: m, miss, how: `In order: ${o.join(', ')}. ${n === 5 ? `The middle is ${m}.` : `Go halfway between ${o[2]} and ${o[3]}: ${o[2]} + ${o[3]} = ${2 * m}, and ${2 * m} ÷ 2 = ${m}.`}` }; } },
  ],
  abs: [
    () => {
      const p = rnd(2, 20);
      return { q: `|−${p}| = ?`, a: p, miss: [[-p, 'A distance is never negative.'], [0, `How far is −${p} from 0?`]], tip: `The bars ask how far −${p} is from 0.`, how: `−${p} is ${p} away from 0.`,
        steps: [{ say: `The bars ask one thing: how far is −${p} from 0?`, line: `<u>|−${p}|</u>` }, { say: `From −${p} to 0 it is ${p} steps. A distance has no minus sign.`, line: `= <b>${p}</b>` }] };
    },
    () => {
      const p = rnd(2, 20), q = rnd(1, 9), minus = p > q && pick([true, false]), a = minus ? p - q : p + q, s = minus ? '−' : '+';
      return { q: `|−${p}| ${s} |${q}| = ?`, a, miss: slips(a, [[minus ? -p - q : q - p, `|−${p}| is ${p}, not −${p}.`]]), tip: 'Work out each pair of bars first. How far is each number from 0?', how: `|−${p}| = ${p} and |${q}| = ${q}. Then ${p} ${s} ${q} = ${a}.`,
        steps: [{ say: `Do the bars first. −${p} is ${p} steps from 0.`, line: `<u>|−${p}|</u> ${s} |${q}|` }, { say: `${q} is ${q} ${q === 1 ? 'step' : 'steps'} from 0.`, line: `= <b>${p}</b> ${s} <u>|${q}|</u>` }, { say: 'Both bars are gone. Now it is a plain sum.', line: `= <u>${p} ${s} <b>${q}</b></u>` }, { say: `That makes ${a}.`, line: `= <b>${a}</b>` }] };
    },
    () => {
      const n = rnd(2, 9);
      return { kind: 'place', q: `${x} is negative, and |${x}| = ${n}. Where is ${x}?`, from: -10, to: 10, snap: 1, marks: [[-10, '−10'], [0, '0'], [10, '10']], every: 1, a: -n, show: `−${n}`, miss: [[n, `${n} is ${n} steps from 0 too, but ${x} is negative. Which side is that?`]], tip: `|${x}| = ${n} means that ${x} is ${n} steps from 0.`, how: `It is ${n} steps from 0. Negative numbers are on the left, so it is −${n}.`,
        steps: [{ say: `The bars tell how far ${x} is from 0. It is ${n} steps.`, line: `|${x}| = ${n}` }, { say: `Two numbers are ${n} steps from 0. One is on each side.`, line: `−${n} and ${n}` }, { say: 'Negative numbers are on the left of 0.', line: `${x} = <b>−${n}</b>` }] };
    },
    () => {
      const n = rnd(3, 9), near = n - rnd(1, 2), far = n + rnd(1, 4), all = shuffle([-far, far, -near, near, 0].slice(0, 4 + rnd(0, 1)));
      return { kind: 'all', q: `Which numbers are more than ${n} away from 0?`, all: all.map(k => ({ x: neg(k), fits: Math.abs(k) > n, why: `${neg(k)} is ${Math.abs(k)} away from 0${Math.abs(k) > n ? '' : `, and that is not more than ${n}`}.` })), how: `−${far} and ${far} are both ${far} away from 0. The side does not matter.`,
        steps: [{ say: 'Only the distance counts, not the side. Take the minus signs away.', line: `|−${far}| = <b>${far}</b>` }, { say: `${far} is more than ${n}. So both −${far} and ${far} fit.`, line: `${far} &gt; ${n}` }, { say: `${near} is less than ${n}. So −${near} and ${near} are too close.`, line: `${near} &lt; ${n}` }] };
    },
  ],
  unitrate: [
    () => { const k = rnd(3, 9), u = rnd(2, 12); return { q: `${k} notebooks cost $${k * u}. How much is one?`, a: u, pre: '$', miss: [[k * k * u, 'One costs less than all of them. Divide.'], [k * u - k, `Share the $${k * u} equally. That is dividing.`]], how: `${k * u} ÷ ${k} = ${u}.` }; },
  ],
  inverse: [
    () => { const k = rnd(3, 12), z = rnd(2, 15); return pick([{ q: `${x} + ${k} = ${z + k}. What is ${x}?`, a: z, miss: [[z + 2 * k, `${k} was added to ${x}. Subtracting ${k} undoes that.`]], tip: `${k} was added to ${x}. Do the opposite to both sides.`, how: `Subtract ${k} from both sides: ${x} = ${z + k} − ${k} = ${z}.` }, { q: `${k}${x} = ${k * z}. What is ${x}?`, a: z, miss: [[k * z - k, `${k}${x} means ${k} times ${x}. Dividing undoes that.`], [k * z * k, `${k}${x} means ${k} times ${x}. Dividing undoes that.`]], tip: `${x} was multiplied by ${k}. Do the opposite to both sides.`, how: `${k}${x} means ${k} × ${x}. Divide both sides by ${k}: ${x} = ${k * z} ÷ ${k} = ${z}.` }, { q: `${x} − ${k} = ${z}. What is ${x}?`, a: z + k, miss: [[z - k, `${k} was taken away. Adding ${k} undoes that.`]], tip: `${k} was taken away from ${x}. Do the opposite to both sides.`, how: `Add ${k} to both sides: ${x} = ${z} + ${k} = ${z + k}.` }, { q: `${x} ÷ ${k} = ${z}. What is ${x}?`, a: z * k, miss: [[z / k, `${x} was divided by ${k}. Multiplying by ${k} undoes that.`], [z + k, `${x} was divided by ${k}. Multiplying by ${k} undoes that.`]], tip: `${x} was divided by ${k}. Do the opposite to both sides.`, how: `Multiply both sides by ${k}: ${x} = ${z} × ${k} = ${z * k}.` }]); },
  ],
  pctprop: [
    () => { const p = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 65, 70, 75, 80, 85, 90]), w = 20 * rnd(1, 4), a = p * w / 100, k = rnd(0, 2);
    return k === 0 ? { q: `${a} is what percent of ${w}?`, a: p, unit: '%', miss: [[p / 100, 'That is the decimal. Multiply it by 100 to get the percent.'], [100 * w / a, `Put the part, ${a}, over the whole, ${w}.`]], tip: 'Divide the part by the whole. Then multiply by 100.', how: `${F('?', 100)} = ${F(a, w)}. ${a} ÷ ${w} = ${p / 100}, and ${p / 100} × 100 = ${p}. So it is ${p}%.` }
      : k === 1 ? { q: `${a} is ${p}% of what number?`, a: w, miss: [[w / 100, 'That is 1%. The whole is 100%.'], ...p === 10 ? [] : [[a * p / 100, `That is ${p}% of ${a}. Here ${a} is the part, so the whole is bigger.`] as [number, string]]], tip: `First find 1%. ${a} is ${p}%, so divide it by ${p}.`, how: `${a} is ${p}%, so 1% is ${a} ÷ ${p} = ${w / 100}. The whole is 100%: ${w / 100} × 100 = ${w}.` }
        : { q: `What is ${p}% of ${w}?`, a, miss: [[w / 100, `That is 1%. Take ${p} of those.`], [w * p, `That is ${w} × ${p}. A percent is out of 100, so divide by 100.`], ...p === 10 ? [] : [[100 * w / p, `Here ${w} is the whole, so the part is smaller.`] as [number, string]]], tip: `First find 1%. ${w} is 100%, so divide it by 100.`, how: `${w} is 100%, so 1% is ${w} ÷ 100 = ${w / 100}. ${p}% is ${p} of those: ${w / 100} × ${p} = ${a}.` }; },
  ],
  fdp: [
    () => { const b = pick([4, 5, 10, 20, 25, 50]), n = rnd(1, b - 1), p = 100 * n / b, k = rnd(0, 2);
    return k === 0 ? { q: `Write ${F(n, b)} as a percent.`, a: p, unit: '%', miss: [[p / 100, 'That is the decimal. Multiply it by 100 to get the percent.'], [100 * b / n, 'Divide the top by the bottom, not the other way.'], [n, `A percent is out of 100. This fraction is out of ${b}.`]], how: `${n} ÷ ${b} = ${p / 100}, and ${p / 100} × 100 = ${p}.` }
      : k === 1 ? { q: `Write ${p}% as a decimal.`, a: p / 100, miss: [[p / 10, 'Divide by 100, not by 10.'], [p, 'A percent is out of 100, so divide by 100.']], how: `Go backward: ${p} ÷ 100 = ${p / 100}.` }
        : { q: `Write ${p / 100} as a percent.`, a: p, unit: '%', miss: [[p / 10, 'Multiply by 100, not by 10.'], [p / 100, 'That is the decimal. Percent means “out of 100”, so multiply by 100.']], how: `${p / 100} × 100 = ${p}.` }; },
  ],
  ladder: [
    () => { const g = pick([4, 4, 5, 5, 6, 6, 8, 9, 10]); let m, n; do { m = rnd(2, 7); n = rnd(2, 7); } while (gcd(m, n) > 1 || g * Math.max(m, n) > 30 || g === m * n); const l = rnd(0, 1), side: number[] = []; for (let left = g, z = 2; left > 1;) if (left % z) z++; else { side.push(z); left /= z; }
    let [s, t] = [g * m, g * n]; const down = side.map((z, k) => `${k ? 'Then by' : 'Divide both by'} ${z}: ${s /= z} and ${t /= z}.`).join(' '), gcf = side.length > 1 ? `${side.join(' × ')} = ${g}` : `${g}`;
    return { q: `What is the ${l ? 'LCM' : 'GCF'} of ${g * m} and ${g * n}?`, a: l ? g * m * n : g, miss: l ? [[g, 'That is the GCF. The LCM needs the bottom of the ladder too.'], [g * m * g * n, 'That is the two numbers multiplied. It counts the shared part twice.'], [m * n, 'That is only the bottom of the ladder. The LCM needs the side too.']]
      : [[g * m * n, 'That is the LCM. The GCF is only the side of the ladder.'], ...[1, 2, 3, 4, 5, 6].filter(z => z < g && g % z === 0).map((z): [number, string] => [z, `${z} goes into both, but there is a bigger one.`])], tip: 'Divide both numbers by 2, 3 or 5, as long as it works.', how: `${down} ${l ? `The side makes ${gcf}. Times the bottom: ${g} × ${m} = ${g * m}, and ${g * m} × ${n} = ${c(g * m * n)}.` : side.length > 1 ? `Multiply the side: ${gcf}.` : `Only ${g} is on the side, so the GCF is ${g}.`}` }; },
  ],
  metric: [
    metric,
  ],
  graphineq: [
    () => {
      const n = rnd(-9, 9), k = rnd(0, 3), A = ['Open, arrow left', 'Open, arrow right', 'Closed, arrow left', 'Closed, arrow right'], sign = SIGNS[k], open = k < 2, right = k % 2 === 1;
      return { q: `How do you draw ${x} ${sign} ${neg(n)}?`, a: A[k], choices: A,
        no: Object.fromEntries(A.map((s, j) => [s, j % 2 !== k % 2 ? `${x} is ${right ? 'bigger' : 'smaller'} than ${neg(n)}. On which side are those numbers?` : `Look at the sign again. Can ${x} be ${neg(n)} itself?`])),
        how: `Can ${x} be ${neg(n)} itself? ${open ? 'No, so the circle is open' : 'Yes, so the circle is closed'}. ${x} is ${right ? 'bigger, so the arrow goes right' : 'smaller, so the arrow goes left'}.`,
        steps: [{ say: `Ask first: can ${x} be ${neg(n)} itself? ${open ? 'The sign has no line under it, so no. The circle stays open.' : 'The sign has a line under it. It means “or equal”, so yes. Fill the circle.'}`, line: `${x} ${sign} ${neg(n)}`, pic: ray(n, open) }, { say: `Then ask: are the numbers bigger or smaller? ${x} is ${right ? 'bigger. Bigger numbers are on the right' : 'smaller. Smaller numbers are on the left'}.`, pic: ray(n, open, right) }] };
    },
    () => {
      const n = rnd(-9, 9), k = rnd(0, 3), open = k < 2, right = k % 2 === 1, all = SIGNS.map(sign => `${x} ${sign} ${neg(n)}`);
      return { q: 'Which inequality is this?', pic: ray(n, open, right), a: all[k], choices: all,
        no: Object.fromEntries(all.map((s, j) => [s, j % 2 !== k % 2 ? `The arrow points to the ${right ? 'right, at bigger' : 'left, at smaller'} numbers.` : `The circle is ${open ? 'open, so' : 'filled, so'} ${neg(n)} itself ${open ? 'does not count' : 'counts too'}.`])),
        how: `The circle is ${open ? 'open, so it has no “or equal”' : 'filled, so it has “or equal”'}. The arrow goes ${right ? 'right, to bigger' : 'left, to smaller'} numbers. So it is ${all[k]}.`,
        steps: [{ say: `Follow the arrow. It goes to the ${right ? 'right, where the numbers get bigger' : 'left, where the numbers get smaller'}.`, line: `${x} <u>is ${right ? 'bigger' : 'smaller'} than</u> ${neg(n)}` }, { say: `Now the circle. It is ${open ? `open, so ${neg(n)} does not count` : `filled, so ${neg(n)} counts too`}.`, line: `${x} <b>${SIGNS[k]}</b> ${neg(n)}` }] };
    },
    () => {
      const n = rnd(-6, 6), k = rnd(0, 3), open = k < 2, right = k % 2 === 1, d = right ? 1 : -1, all = shuffle([n - 2 * d, n - d * rnd(3, 5), n, n + d, n + d * rnd(2, 5)]);
      return { kind: 'all', q: `Which numbers fit ${x} ${SIGNS[k]} ${neg(n)}?`, all: all.map(m => { const fits = m === n ? !open : (m - n) * d > 0; return { x: neg(m), fits, why: m === n ? `${neg(n)} itself ${open ? 'does not fit, because the sign has no “or equal”' : 'fits, because the sign says “or equal”'}.` : `${neg(m)} is ${m > n ? 'bigger' : 'smaller'} than ${neg(n)}${fits ? '' : `, and ${x} has to be ${right ? 'bigger' : 'smaller'}`}.` }; }), how: `Everything on the ${right ? 'right' : 'left'} of ${neg(n)} fits, and ${neg(n)} itself ${open ? 'does not' : 'does too'}.`,
        steps: [{ say: `Draw it. The numbers that fit are ${right ? 'bigger, so they are on the right' : 'smaller, so they are on the left'}.`, line: `${x} ${SIGNS[k]} ${neg(n)}`, pic: ray(n, open, right) }, { say: `The circle is ${open ? `open, so ${neg(n)} does not fit` : `filled, so ${neg(n)} fits too`}.` }] };
    },
  ],
};
