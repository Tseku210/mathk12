import { G, bar, box, cross, dot, each, grid, hop, line, nline, say, shape, slash } from '../draw';
import { F, X } from '../helpers';
import { M, S, pic, strip } from '../walk';
import type { Stop } from '../types';

// The digits of a number. Each one says how much is over or short in groups of 11. The digits at `over`, `over` + 2 and so on are over.
const overShort = (ds: string[], over: number) => ds.map((n, i) => { const x = 160 + 78 * (i - (ds.length - 1) / 2), up = i % 2 === over; return box(x - 27, 44, 54, 60, up ? 'k1' : 'k2', 'rx="10"') + say(x, 85, n, 'huge') + say(x, 132, up ? 'over' : 'short', up ? 't1' : 't2'); }).join('');

// Order of operations: the four turns, with the one that is on now lit up.
const TURNS = [['( )', 'parentheses'], ['x²', 'exponents'], ['× ÷', 'multiply,', 'divide'], ['+ −', 'add,', 'subtract']];
const turns = (now?: number) => strip(86, TURNS.map(([sign, ...name], i) => box(1 + 81 * i, 1, 75, 44, i === now ? 'k1' : 'k0', 'rx="9"') + say(12 + 81 * i, 17, `<tspan class="tiny">${i + 1}</tspan>`, i === now ? 't1' : 'mute') + say(41 + 81 * i, 31, sign, i === now ? 't1 big2' : 'mute big2')
  + name.map((s, k) => say(38.5 + 81 * i, 63 + 16 * k, `<tspan class="tiny">${s}</tspan>`, i === now ? 't1' : 'mute')).join('')).join(''));

// Squares ending in 5: a 65 by 65 square whose parts are 60 and 5 long. The 5 is drawn longer than it is.
const A = 130, B = 34, X0 = 52, Y0 = 34;

// The metric ladder: seven stairs.
const UNITS = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'], stair = (i: number) => ({ x: 4 + 44.5 * i, y: 46 + 19 * i });
const stairs = (units: string[], lit = 3) => units.map((s, i) => { const { x, y } = stair(i); return box(x, y, 44.5, 206 - y, i === lit ? 'k2' : 'k0') + say(x + 22, y + 20, s, 'sm'); }).join('');
const onStair = (i: number, n: string, a = '') => say(stair(i).x + 5, stair(i).y - 9, n, 't1 big2 st', a);

// Finding a percent: a bar with numbers on top and percents below.
const both = (part: string, whole: string, percent: string, w = 210) => bar(50, 1, 0, { h: 44 }) + box(20, 50, w, 44, 'k1') + say(20, 38, '0', 'st mute') + say(300, 38, whole, 'end') + say(20, 120, '0%', 'st mute') + say(300, 120, '100%', 'end') + say(20 + w, 38, part, 't1') + say(20 + w, 120, percent, 't1');

/** 100 squares with the first n filled, one column after another. */
const hundred = (n: number, x = 75, y = 6, u = 17) => box(x, y, 10 * u, 10 * u, 'k0') + box(x, y, Math.floor(n / 10) * u, 10 * u, 'k1 hi') + (n % 10 ? box(x + Math.floor(n / 10) * u, y, u, n % 10 * u, 'k1 hi') : '') + grid(x, y, 10, 10, u, 'none');

// An arrow that curves under two things. (hop curves over them.)
const arrow = (from: number, to: number, y: number) => G(`transform="translate(0 ${2 * y}) scale(1 -1)"`, hop(from, to, y, 14));

// A chip with a number on it.
const chip = (x: number, y: number, n: number | string, k = 'k0', a = '') => G(a, box(x, y, 46, 46, k, 'rx="9"') + say(x + 23, y + 30, n));

// A road with a car on it. It moves 50 miles at each of the steps after the first.
const road = (first: number) => pic(150, (({ at, draw }) => draw + each(3, i => hop(at(50 * i) + 3, at(50 * i + 50) - 3, 66, 17, 'w1', S(first + 1 + i)) + say(at(50 * i + 25), 34, '1 hour', 'sm t1', S(first + 1 + i)))
  + G(M(Object.fromEntries([0, 1, 2, 3].map(i => [first + i, `translateX(${at(50 * i) - at(0)}px)`]))), line(`M${at(0) - 20} 104v-12h8l7 -11h14l7 11h6v12Z`, 'k2') + dot(at(0) - 10, 105, 'ink', 5.5) + dot(at(0) + 12, 105, 'ink', 5.5)))(nline(0, 150, 112, { every: 50, x: 34, w: 248 })));

const L = (s: string) => `<tspan class="v">${s}</tspan>`;

// One side of the box, unfolded. Its area shows from one step on.
type Face = [x: number, y: number, w: number, h: number, name: string, area: number, step: number];
const face = (...[x, y, w, h, name, area, step]: Face) => box(x, y, w, h, 'k0') + say(x + w / 2, y + h / 2 + 5, `<tspan class="tiny">${name}</tspan>`, '', S(2, step - 1)) + G(S(step), box(x, y, w, h, 'k1') + say(x + w / 2, y + h / 2 + 7, area, 't1'));

// Steps on a number line from −7 to 7: first those of −7, then those of 7 or of 2.
const steps = (first: number) => pic(116, (({ at, draw }) => draw + dot(at(-7), 74) + G(first === 1 ? S(2, 4) : '', each(7, i => hop(at(i - 7), at(i - 6), 62, 8) + say(at(i - 6.5), 42, i + 1, 'sm t1')))
  + (first === 1 ? G(S(3), dot(at(7), 74, 'dot2') + each(7, i => hop(at(7 - i), at(6 - i), 62, 8, 'w2') + say(at(6.5 - i), 42, i + 1, 'sm t2'))) : dot(at(2), 74, 'dot2') + each(2, i => hop(at(2 - i), at(1 - i), 62, 8, 'w2') + say(at(1.5 - i), 42, i + 1, 'sm t2'))))(nline(-7, 7, 74, { x: 20, w: 280, show: n => !n || Math.abs(n) === 7 || (first > 1 && n === 2) })));

// A step of the ladder: the line under the two numbers, and then the number on the side.
const rung = (r: number, n: string, step: number, then: number) => line(`M110 ${22 + 51 * r}v36h160`, 'w0', S(step)) + say(76, 45 + 50 * r, n, 'big t1', S(then));

export const GRADE6: Record<string, Stop[]> = {
  pemdas: [
    { say: 'A problem can have many signs. Everyone works in the same order, from 1 to 4.', line: '2 + 12 ÷ <u>(5 − 2)</u> × 2²', pic: turns() },
    { say: '<b>Parentheses</b> come first. 5 − 2 is 3, so (5 − 2) turns into 3.', line: '= 2 + 12 ÷ <b>3</b> × <u>2²</u>', pic: turns(0) },
    { say: 'Next is the <b>exponent</b>. 2² means 2 × 2, so it turns into 4.', line: '= 2 + <u>12 ÷ 3</u> × <b>4</b>', pic: turns(1) },
    { say: 'Now <b>× and ÷</b>, from left to right. Here the ÷ comes first. 12 ÷ 3 turns into 4.', line: '= 2 + <u><b>4</b> × 4</u>', pic: turns(2) },
    { ask: 'The × is still left. What does 4 × 4 turn into?', say: '4 × 4 turns into 16.', line: '= <u>2 + <b>16</b></u>', miss: [[8, '× means 4 groups of 4, not 4 + 4.'], [6, 'Leave the 2 alone for now. × comes before +.'], [24, 'Leave the 2 alone for now. × comes before +.']] },
    { say: 'Last, <b>+ and −</b>. 2 + 16 is 18. That is the answer.', line: '= <b>18</b>', pic: turns(3) },
    { say: 'Now you do the work. The <b>parentheses</b> come first.', line: '20 − 2 × <u>(1 + 3)</u>', pic: turns(0), clear: 'more' },
    { ask: 'What does (1 + 3) turn into?', say: '1 + 3 is 4.', line: '= 20 − <u>2 × <b>4</b></u>' },
    { ask: 'There is a − and a ×. The × comes first. What is 2 × 4?', say: '2 × 4 is 8.', line: '= <u>20 − <b>8</b></u>', pic: turns(2), miss: [[72, 'That is 18 × 4. × comes before −, so leave the 20 alone.']] },
    { ask: 'Only the − is left. What comes out?', say: '20 − 8 is 12. That is the answer.', line: '= <b>12</b>', pic: turns(3) },
  ],
  sq5: [
    { say: `${X(65, 2)} means 65 × 65. Think of a square that is 65 long and 65 tall.`, line: `${X(65, 2)} = 65 × 65`,
      pic: pic(208, G(S(1, 1), say(X0 + 82, 24, '65') + say(X0 - 20, Y0 + 88, '65'))
        + box(X0, Y0, A, A, 'k0') + box(X0 + A, Y0, B, A, 'k0')
        + G(`transform="translate(${X0 + A / 2} ${Y0 + A + B / 2})"`, G(M({ 1: 'none', 4: `translate(${A / 2 + B * 1.5}px,${-A / 2 - B / 2}px) rotate(90deg)` }), box(-A / 2, -B / 2, A, B, 'k0') + box(-A / 2, -B / 2, A, B, 'k1 hi', S(3))))
        + box(X0 + A, Y0 + A, B, B, 'k0') + box(X0 + A, Y0 + A, B, B, 'k2', S(7))
        + G(S(1, 1), box(X0, Y0, A + B, A + B, 'k1'))
        + G(S(2, 4), say(X0 + A / 2, 24, '60') + say(X0 + A + B / 2, 24, '5') + say(X0 - 20, Y0 + A / 2 + 6, '60')) + G(S(2, 3), say(X0 - 16, Y0 + A + B / 2 + 6, '5'))
        + G(S(5), box(X0, Y0, A + 2 * B, A, 'k1') + say(X0 + A / 2 + B, 24, '60 + 5 + 5 = 70') + say(X0 - 20, Y0 + A / 2 + 6, '60')) + say(X0 + A / 2 + B, Y0 + A / 2 + 8, '4,200', 'big t1', S(6))
        + say(X0 + A + B / 2, Y0 + A + B / 2 + 7, '25', 't2', S(7))) },
    { say: 'Split 65 into 60 and 5 on both sides. Now the square has four parts.' },
    { say: 'Look at the blue strip at the bottom. It is 60 long and 5 tall.' },
    { say: 'Turn the strip and move it to the right side. It fits, because that side is 60 tall.' },
    { say: 'Now the big part is one rectangle. It is 60 tall and 70 long.' },
    { say: '6 × 7 = 42, and there are two zeros. So the rectangle is 4,200.', line: '60 × 70 = <b>4,200</b>' },
    { say: 'One small square is left in the corner. It is 5 by 5, so it is 25.', line: '5 × 5 = <b>25</b>' },
    { say: 'Put the two parts together.', line: `4,200 + 25 = <b>4,225</b>` },
    { say: 'So here is the trick. Take the 6 and the next number, 7. Multiply them, then write 25 after it.',
      pic: pic(208, say(160, 44, '6 5²', 'huge') + line('M138 60L112 92M176 60L206 92', 'w0') + box(52, 98, 112, 52, 'k1', 'rx="10"') + say(108, 131, '6 × 7 = 42', 't1') + box(172, 98, 88, 52, 'k2', 'rx="10"') + say(216, 131, '25', 't2') + say(160, 194, '<tspan class="t1">42</tspan><tspan class="t2">25</tspan>', 'huge')) },
  ],
  metric: [
    { say: 'This is 1 meter. A guitar is about 1 meter long.',
      pic: pic(208, say(160, 24, '1 meter') + box(20, 34, 280, 32, 'k1', S(1, 1)) + G(S(2), bar(34, 10, 1, { h: 32 })) + say(20, 92, '1 decimeter', 'st t1', S(2, 2))
        + G(S(3), line('M20 66V96M48 66L300 96', 'thin2') + say(174, 90, '1 decimeter', 'halo') + bar(96, 10, 1, { h: 32 })) + say(20, 154, '1 centimeter', 'st t1', S(3, 3))
        + G(S(4), line('M20 128V158M48 128L300 158', 'thin2') + say(174, 152, '1 centimeter', 'halo') + bar(158, 10, 1, { h: 24 }) + say(20, 204, '1 millimeter', 'st t1'))) },
    { say: 'Cut it into 10 equal parts. One part is a <b>decimeter</b>. It is about as wide as your hand.' },
    { say: 'Zoom in and cut a decimeter into 10. One part is a <b>centimeter</b>, about as wide as a finger.' },
    { say: 'Now cut a centimeter into 10. One part is a <b>millimeter</b>, about as thick as a bank card.' },
    { say: 'Big units work the same way. Each one is 10 of the one before.',
      pic: pic(208, [['1 dekameter', '10 meters'], ['1 hectometer', '10 dekameters'], ['1 kilometer', '10 hectometers']].map(([a, b], i) => box(20, 12 + 64 * i, 280, 44, 'k0', 'rx="9"') + say(34, 40 + 64 * i, a, 'st t1') + say(286, 40 + 64 * i, `= ${b}`, 'end')).join('')) },
    { say: 'Put them in order, like stairs. hm is hectometer, dam is dekameter and dm is decimeter.', pic: pic(208, stairs(UNITS)) },
    { say: '“King Henry Died By Drinking Chocolate Milk” gives the order. B is the base: meter, gram or liter.',
      pic: pic(208, stairs(['kilo', 'hecto', 'deka', 'base', 'deci', 'centi', 'milli'].map(s => `<tspan class="tiny">${s}</tspan>`)) + ['K', 'H', 'D', 'B', 'D', 'C', 'M'].map((s, i) => say(stair(i).x + 22, stair(i).y - 7, s, i === 3 ? 't2 big2' : 't1 big2')).join('')) },
    { say: 'Let’s change 3.5 km to meters. Start on the km stair with 3.5.', line: '3.5 km',
      pic: pic(208, stairs(UNITS) + ['3.5', '35', '350', '3,500'].map((n, i) => onStair(i, n, i < 3 ? S(8 + i, 8 + i) : S(11))).join('') + each(3, i => line(`M${stair(i).x + 22} ${stair(i).y - 30}q34 -8 42 10m-9 -5l9 5l4 -10`, 'w2', S(9 + i, 9 + i)))) },
    { say: 'Go down one stair. The unit is 10 times smaller, so you need 10 times as many.', line: '3.5 × 10 = <b>35</b> hm' },
    { say: 'Go down one more. Times 10 again.', line: '35 × 10 = <b>350</b> dam' },
    { say: 'One more, and you are at meters. 3.5 km is 3,500 m.', line: '350 × 10 = <b>3,500</b> m' },
    { say: 'Now go up. Let’s change 5,400 g to kilograms. Start on the g stair.', line: '5,400 g', clear: true,
      pic: pic(208, stairs(['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg']) + ['5.4', '54', '540', '5,400'].map((n, i) => onStair(i, n, i ? S(15 - i, 15 - i) : S(15))).join('') + each(3, i => line(`M${stair(3 - i).x + 26} ${stair(3 - i).y - 30}q-4 -26 -30 -24m9 -6l-9 6l8 7`, 'w2', S(13 + i, 13 + i)))) },
    { say: 'Go up one stair. The unit is 10 times bigger, so you need fewer. Divide by 10.', line: '5,400 ÷ 10 = <b>540</b> dag' },
    { say: 'Go up one more. Divide by 10 again.', line: '540 ÷ 10 = <b>54</b> hg' },
    { say: 'One more, and you are at kilograms. 5,400 g is 5.4 kg.', line: '54 ÷ 10 = <b>5.4</b> kg' },
  ],
  div11: [
    { say: 'Can you share 583 into groups of 11 with nothing left over? Take it apart first.', line: '583 = 500 + 80 + 3',
      pic: pic(186, say(160, 40, '583', 'huge') + line('M130 54L76 86M160 54V86M190 54L244 86', 'w0') + [['500', 'hundreds'], ['80', 'tens'], ['3', 'ones']].map(([n, w], i) => box(24 + 96 * i, 92, 80, 48, 'k1', 'rx="9"') + say(64 + 96 * i, 124, n, 'big2') + say(64 + 96 * i, 162, w, 'sm mute')).join('')) },
    { say: 'Start with one hundred. 99 is 9 × 11, so 99 fits. That leaves 1 over.',
      pic: pic(186, box(20, 60, 240, 44, 'k0') + box(260, 60, 40, 44, 'k1 hi') + say(140, 88, '99') + say(280, 88, '1') + say(160, 44, '100') + say(280, 130, '1 over', 't1')) },
    { say: 'Every hundred leaves 1 over. 583 has 5 hundreds, so that is 5 over.', line: 'over: 5', clear: true,
      pic: pic(186, each(5, i => box(20, 10 + 34 * i, 220, 24, 'k0') + box(240, 10 + 34 * i, 24, 24, 'k1 hi') + say(130, 28 + 34 * i, '99', 'sm')) + say(292, 98, '5', 'big t1')) },
    { say: 'Now one ten. 11 is 1 more than 10. So a ten is 1 short.',
      pic: pic(186, each(10, i => box(28 + 24 * i, 60, 24, 44, 'k0')) + box(268, 60, 24, 44, 'gone') + say(148, 44, '10') + say(280, 130, '1 short', 't2')) },
    { say: 'Every ten is 1 short. 583 has 8 tens, so that is 8 short.', line: 'short: 8',
      pic: pic(186, each(8, r => each(10, i => box(20 + 21 * i, 6 + 22 * r, 21, 16, 'k0')) + box(230, 6 + 22 * r, 21, 16, 'gone')) + say(290, 98, '8', 'big t2')) },
    { say: 'The 3 ones are over too. 5 and 3 make 8 over.', line: '5 + 3 = <b>8</b> over', clear: true, pic: pic(186, overShort(['5', '8', '3'], 0)) },
    { say: 'The 8 over fill the 8 short. Nothing is left, so 583 is divisible by 11.', line: '8 − 8 = <b>0</b>' },
    { say: 'Now 2,728. First one thousand. 1,001 is 91 × 11. So a thousand is 1 short.', clear: true,
      pic: pic(186, box(28, 60, 240, 44, 'k0') + box(268, 60, 24, 44, 'gone') + say(148, 88, '1,000') + say(160, 44, '1,001 = 91 × 11') + say(280, 130, '1 short', 't2')) },
    { say: 'So it switches from digit to digit: short, over, short, over.', pic: pic(186, overShort(['2', '7', '2', '8'], 1)) },
    { say: 'Add every other digit. 7 + 8 is 15 over.', line: '7 + 8 = <b>15</b> over' },
    { say: 'Add the rest. 2 + 2 is 4 short.', line: '2 + 2 = <b>4</b> short' },
    { say: '4 of the 15 fill what is short. 11 are left. That is one more group of 11, so yes.', line: '15 − 4 = <b>11</b>' },
  ],
  swap: [
    { say: 'What is 8% of 50? Percent means “out of 100”. So 8% is 8 out of 100.', line: '<u>8% of 50</u>', pic: pic(182, hundred(8, 40) + say(262, 96, '8%', 'big t1')) },
    { say: 'The big square is 50. It is cut into 100 equal parts, so one part is 50 ÷ 100.' },
    { say: '8% is 8 of those parts. So it is 8 × 50 ÷ 100.', line: '= <b><u>8 × 50</u> ÷ 100</b>' },
    { say: 'You can multiply first and divide after. The answer is the same.' },
    { say: 'So start with 8 × 50. That is 8 rows of 50 squares.',
      pic: pic(182, G('transform="translate(160 94)"', G(M({ 5: 'none', 6: 'rotate(90deg)' }), box(-75, -12, 150, 24, 'k1') + grid(-75, -12, 50, 8, 3, 'none')))
        + G(S(5, 5), say(160, 70, '50') + say(68, 100, '8')) + G(S(6), say(124, 100, '50') + say(160, 14, '8', 'sm'))) },
    { say: 'Turn it, and it is 50 rows of 8. So the numbers can trade places.', line: '= <u><b>50 × 8</b> ÷ 100</u>' },
    { say: '8% of 50 was 8 × 50 ÷ 100. In the same way, 50 × 8 ÷ 100 is 50% of 8.', line: '= <u><b>50% of 8</b></u>', pic: pic(182, hundred(50, 40) + say(262, 96, '50%', 'big t1')) },
    { say: '50% is half, and half of 8 is 4. That was much easier.', line: '= <b>4</b>' },
    { say: 'Try 16% of 25. Swap it, and it is 25% of 16.', line: '16% of 25 = <b>25% of 16</b>', clear: true, pic: pic(182, bar(64, 4, 1, { h: 54 }) + say(160, 48, '16') + each(4, i => say(55 + 70 * i, 98, '4', '', S(10))) + say(55, 146, '25%', 't1')) },
    { say: '25% is a quarter, so divide by 4. 16 ÷ 4 is 4.', line: '16 ÷ 4 = <b>4</b>' },
  ],
  eighth: [
    { say: 'This bar is one whole. It is 100%.', line: '1 = 100%',
      pic: pic(140, G(S(1, 1), bar(40, 1, 1, { h: 54 }) + say(160, 74, '100%')) + G(S(2, 2), bar(40, 2, 1, { h: 54 }) + say(90, 74, '50%') + say(230, 74, '50%')) + G(S(3, 3), bar(40, 4, 1, { h: 54 }) + each(4, i => say(55 + 70 * i, 74, '25%')))
        + G(S(4, 4), bar(40, 8, 1, { h: 54 }) + say(20, 118, '12.5%', 'st t1')) + G(S(5, 5), bar(40, 8, 3, { h: 54 }) + say(72, 118, '37.5%', 't1')) + G(S(6), bar(40, 8, 1, { h: 54 }) + say(20, 118, '12.5%', 'st t1'))) },
    { say: 'Cut it in half. Half of 100 is 50.', line: `${F(1, 2)} = <b>50%</b>` },
    { say: 'Cut each half in half. Half of 50 is 25.', line: `${F(1, 4)} = <b>25%</b>` },
    { say: 'Cut each quarter in half. Half of 25 is 12.5. Now there are 8 parts, so one part is an eighth.', line: `${F(1, 8)} = <b>12.5%</b>` },
    { say: 'Three eighths is three of these parts. 3 × 12.5 is 37.5.', line: `${F(3, 8)} = <b>37.5%</b>` },
    { say: 'Now one eighth as a decimal. Percent means “out of 100”, so divide by 100.', line: `${F(1, 8)} = 12.5% = <b>12.5 ÷ 100</b>`, clear: true },
    { say: 'Dividing by 100 moves the point 2 places to the left.', line: '12.5 ÷ 100 = <b>0.125</b>' },
  ],
  third: [
    { say: 'Share 100% equally between 3 parts. How much is each part?', line: '100 ÷ 3',
      pic: pic(172, say(160, 28, '100%', '', S(1, 3)) + bar(40, 3, 0, { h: 52, a: S(1, 3) }) + G(S(2, 3), each(3, i => say(66.7 + 93.3 * i, 73, '33'))) + G(S(2, 2), box(144, 112, 32, 32, 'k2') + say(160, 135, '1') + say(190, 135, 'left over', 'st t2'))
        + G(S(3, 3), each(3, i => box(100 + 40 * i, 112, 40, 40, 'k2') + say(120 + 40 * i, 139, '⅓')))
        + G(S(4, 4), bar(40, 3, 1, { h: 52 })) + G(S(5), bar(40, 3, 2, { h: 52 })) + G(S(4), each(3, i => say(66.7 + 93.3 * i, 73, '33⅓%'))) + say(66.7, 124, 'one third', 't1', S(4, 4)) + say(113, 124, 'two thirds: 66⅔%', 't1', S(5))) },
    { say: 'Give each part 33. That uses 99, so 1 is left over.', line: '33 + 33 + 33 = <b>99</b>' },
    { say: 'Cut that 1 into 3 equal pieces too. Each piece is ⅓.' },
    { say: 'Give each part one piece. So one third is 33⅓%.', line: `${F(1, 3)} = <b>33⅓%</b>` },
    { say: 'Two thirds is two of those parts. 33 and 33 is 66, and ⅓ and ⅓ is ⅔.', line: `${F(2, 3)} = <b>66⅔%</b>` },
    { say: 'Now use it. 33⅓% of 60 is one third of 60. Split 60 into 3 equal parts.', line: '60 ÷ 3 = <b>20</b>', clear: true,
      pic: pic(172, say(160, 28, '60') + G(S(6, 6), bar(40, 3, 1, { h: 52 })) + G(S(7), bar(40, 3, 2, { h: 52 })) + each(3, i => say(66.7 + 93.3 * i, 73, '20')) + say(66.7, 124, '33⅓%', 't1', S(6, 6)) + say(113, 124, '66⅔%', 't1', S(7))) },
    { say: '66⅔% of 60 is two of those parts.', line: '20 + 20 = <b>40</b>' },
  ],
  drt: [
    { say: 'A car goes 50 miles an hour. That means it goes 50 miles every hour. This is its <b>rate</b>.', line: '50 miles each hour', pic: road(1) },
    { say: 'After 1 hour, it has gone 50 miles.', line: '1 hour: 50 miles' },
    { say: 'One more hour adds 50 more miles. That is 100.', line: '2 hours: 100 miles' },
    { say: 'One more hour, and 50 more miles. That is 150.', line: '3 hours: 150 miles' },
    { say: 'The distance is 50, three times. So multiply the rate by the time.', line: '50 × 3 = <b>150</b> miles' },
    { say: 'It works backward too. How long does 150 miles take? Count the 50s in 150. There are 3, so 3 hours.', line: '150 ÷ 50 = <b>3</b> hours', clear: true },
  ],
  sabox: [
    { say: 'A box has length 4, width 2 and height 3. How much paper covers it? That is the <b>surface area</b>.',
      pic: pic(204, box(56, 66, 144, 108, 'k0') + shape([[56, 66], [108, 28], [252, 28], [200, 66]], 'k0') + shape([[200, 66], [252, 28], [252, 136], [200, 174]], 'k0') + say(128, 198, `${L('l')} = 4`) + say(28, 126, `${L('h')} = 3`) + say(256, 172, `${L('w')} = 2`)) },
    { say: 'Cut the box open and lay it flat. You can see all 6 <b>faces</b>.',
      pic: pic(204, [[120, 6, 80, 57, 'back', 12, 4], [120, 63, 80, 38, 'top', 8, 3], [120, 101, 80, 57, 'front', 12, 4], [120, 158, 80, 38, 'bottom', 8, 3], [82, 101, 38, 57, 'side', 6, 5], [200, 101, 38, 57, 'side', 6, 5]].map(f => face(...f as Face)).join('')) },
    { say: 'The top is length × width. That is 8 squares. The bottom is the same.', line: '<i>l</i> × <i>w</i> = 4 × 2 = <b>8</b>' },
    { say: 'The front is length × height. That is 12 squares. The back is the same.', line: '<i>l</i> × <i>h</i> = 4 × 3 = <b>12</b>' },
    { say: 'One side is width × height. That is 6 squares. The other side is the same.', line: '<i>w</i> × <i>h</i> = 2 × 3 = <b>6</b>' },
    { say: 'Add one of each face.', line: '8 + 12 + 6 = <b>26</b>' },
    { say: 'Every face has a twin, so double it.', line: '2 × 26 = <b>52</b>' },
    { say: 'Now with letters. Top and bottom are 2 × <i>l</i> × <i>w</i>. We write 2<i>lw</i>. The others work the same way.', line: '<u>2<i>lw</i> + 2<i>lh</i> + 2<i>wh</i></u>', clear: true },
    { say: 'Put the numbers in. 2 × 8 is 16, 2 × 12 is 24 and 2 × 6 is 12.', line: '= <u><b>16 + 24 + 12</b></u>' },
    { say: 'Add them. It is 52 again.', line: '= <b>52</b>' },
  ],
  median: [
    { say: 'The <b>median</b> is the number in the middle. But these numbers are not in order yet.',
      pic: pic(120, [[1, 2], [3, 0], [4, 4], [7, 3], [9, 1]].map(([n, from], i) => G(M({ 1: `translateX(${56 * (from - i)}px)`, 2: 'none' }), chip(25 + 56 * i, 30, n) + (n === 4 ? chip(25 + 56 * i, 30, n, 'k1 hi', S(4)) : ''))).join('')
        + each(2, i => slash(48 + 224 * i, 53, 17, S(3)) + slash(104 + 112 * i, 53, 17, S(4))) + say(160, 106, 'the middle', 't1', S(4))) },
    { say: 'Put them in order first, from small to big.', line: '1, 3, 4, 7, 9' },
    { say: 'Cross off one number at each end.' },
    { say: 'Do it again. Only 4 is left, so 4 is the median.', line: 'median = <b>4</b>' },
    { say: 'What if there are 4 numbers? Cross off one at each end. Now two are left: 4 and 8.', line: '2, 4, 8, 11', clear: true,
      pic: pic(120, [2, 4, 8, 11].map((n, i) => chip(53 + 56 * i, 30, n, i % 3 ? 'k1' : 'k0')).join('') + slash(76, 53) + slash(244, 53)) },
    { say: 'Go halfway between 4 and 8. Add them and divide by 2.', line: '<u>(4 + 8)</u> ÷ 2',
      pic: pic(120, (({ at, draw }) => draw + dot(at(4), 76) + dot(at(8), 76) + hop(at(4), at(6) - 3, 66, 16) + hop(at(8), at(6) + 3, 66, 16) + dot(at(6), 76, 'dot2', 9, S(8)))(nline(3, 9, 76))) },
    { say: '(4 + 8) turns into 12.', line: '= <u><b>12</b> ÷ 2</u>' },
    { say: 'Half of 12 is 6. So the median is 6.', line: '= <b>6</b>' },
  ],
  abs: [
    { say: 'The two bars ask one thing: how far is this number from 0?', line: '|−7|', pic: steps(1) },
    { say: 'Walk from −7 to 0 and count the steps. It is 7 steps.', line: '|−7| = <b>7</b>' },
    { say: 'Now 7. It is on the other side, and it is 7 steps from 0 too.', line: '|7| = <b>7</b>' },
    { say: 'You can’t walk “minus 7” steps. So the answer is never negative.' },
    { say: 'Try |−7| + |2|. The bars come first. Start with −7.', line: '<u>|−7|</u> + |2|', clear: 'more', pic: steps(5) },
    { ask: 'How far is −7 from 0?', say: '−7 is 7 steps away.', line: '= <b>7</b> + <u>|2|</u>', miss: [[-7, 'A distance has no minus sign. Count the steps.']] },
    { say: '2 is 2 steps away.', line: '= <u>7 + <b>2</b></u>' },
    { ask: 'Both bars are gone. What comes out?', say: '7 + 2 is 9.', line: '= <b>9</b>', miss: [[-5, 'The bars turned −7 into 7.'], [5, 'Add the two distances.']] },
  ],
  unitrate: [
    { say: '4 pounds of apples cost $12. How much is just 1 pound?', line: '$12 for 4 pounds',
      pic: pic(186, say(14, 72, 'pounds', 'st mute') + say(14, 126, 'cost', 'st mute') + line('M92 40V144M14 92H306', 'thin2') + say(128, 73, '4', 'big2') + say(128, 127, '$12', 'big2') + say(204, 73, '1', 'big2') + say(204, 127, '?', 'big2 t2', S(1, 2)) + say(204, 127, '$3', 'big2 t1', S(3))
        + G(S(2), hop(134, 198, 46, 14) + say(166, 20, '÷ 4', 't1') + arrow(134, 198, 140) + say(166, 180, '÷ 4', 't1')) + G(S(4), say(280, 73, '10', 'big2') + say(280, 127, '$30', 'big2 t1') + hop(210, 274, 46, 14) + say(242, 20, '× 10', 't1') + arrow(210, 274, 140) + say(242, 180, '× 10', 't1'))) },
    { say: 'To get from 4 pounds to 1 pound, divide by 4. Do the same to the money.' },
    { say: '$12 ÷ 4 turns into $3. The price for one is called the <b>unit rate</b>.', line: '$12 ÷ 4 = <b>$3</b>' },
    { say: 'Now you can find any price. 10 pounds is 10 times as much, so multiply $3 by 10.', line: '$3 × 10 = <b>$30</b>' },
  ],
  pctprop: [
    { say: '24 is what percent of 32? 32 is all of it, the <b>whole</b>. So 32 is 100%.',
      pic: pic(136, bar(50, 1, 0, { h: 44 }) + say(20, 38, '0', 'st mute') + say(300, 38, '32', 'end') + say(20, 120, '0%', 'st mute') + say(300, 120, '100%', 'end')) },
    { say: 'The <b>part</b> is 24. Which number out of 100 is the same share as 24 out of 32?', line: `${F('?', 100)} = ${F(24, 32)}`, pic: pic(136, both('24', '32', '?')) },
    { say: 'A fraction is a division. So divide the part by the whole.', line: '24 ÷ 32 = <b>0.75</b>' },
    { say: 'We need the same share of 100. And 0.75 of 100 is 0.75 × 100.', line: '0.75 × 100 = <b>75</b>' },
    { say: 'Put 75 where the ? was. 24 is 75% of 32.', line: `${F('<span class="t1">75</span>', 100)} = ${F(24, 32)}`, pic: pic(136, both('24', '32', '75%')) },
    { say: 'Now find a part. What is 75% of 32?', line: `${F(75, 100)} = ${F('?', 32)}`, clear: true, pic: pic(136, both('?', '32', '75%')) },
    { say: 'First find 1%. The whole is 100%, so divide 32 by 100.', line: '32 ÷ 100 = <b>0.32</b>' },
    { say: '75% is 75 of those. So the part is 24.', line: '0.32 × 75 = <b>24</b>' },
    { say: 'Put 24 where the ? was. 24 out of 32 is the same share as 75 out of 100.', line: `${F(75, 100)} = ${F('<span class="t1">24</span>', 32)}`, pic: pic(136, both('24', '32', '75%')) },
    { say: 'Now find the whole. 24 is 75% of what?', line: `${F(75, 100)} = ${F(24, '?')}`, clear: true, pic: pic(136, both('24', '?', '75%')) },
    { say: 'Find 1% again. 24 is 75%, so divide 24 by 75.', line: '24 ÷ 75 = <b>0.32</b>' },
    { say: 'The whole is 100%, so take 100 of those. The whole is 32.', line: '0.32 × 100 = <b>32</b>' },
    { say: 'Put 32 where the ? was. The three problems use the same equation. Only the ? moves.', line: `${F(75, 100)} = ${F(24, '<span class="t1">32</span>')}`, pic: pic(136, both('24', '32', '75%')) },
  ],
  fdp: [
    { say: `${F(3, 4)} is 3 out of 4 equal parts. Let’s write it as a decimal.`, line: `<u>${F(3, 4)}</u>`, pic: pic(184, bar(60, 4, 3, { h: 60 })) },
    { say: `The line in a fraction means “divide”. So ${F(3, 4)} turns into 3 ÷ 4.`, line: '= <u><b>3 ÷ 4</b></u>' },
    { say: 'Divide, and it turns into 0.75. It is like $3 for 4 friends: 75 cents each.', line: '= <b>0.75</b>' },
    { say: 'Now the percent. Percent means “out of 100”. So how many of these 100 squares is 0.75?', line: '0.75 of 100', clear: true, pic: pic(184, hundred(0, 40, 8) + G(S(5), hundred(75, 40, 8) + say(262, 98, '75%', 'big t1'))) },
    { say: '0.75 of 100 is 0.75 × 100. That is 75 squares, so it is 75%.', line: '0.75 × 100 = <b>75</b>' },
    { say: 'To go back, divide by 100.', line: '75% = 75 ÷ 100 = <b>0.75</b>' },
  ],
  ladder: [
    { say: 'Write 12 and 18 next to each other. Which number divides both of them?', pic: pic(184, rung(0, '2', 1, 2) + rung(1, '3', 3, 3) + say(152, 44, '12', 'big') + say(236, 44, '18', 'big')
        + G(S(5), box(56, 18, 40, 86, 'none ring1', 'rx="12"')) + G(S(6, 6), box(131, 116, 42, 42, 'none ring2', 'rx="12"')) + G(S(7, 7), box(215, 116, 42, 42, 'none ring2', 'rx="12"')) + G(S(8), box(128, 116, 134, 42, 'none ring2', 'rx="12"')) + G(S(2), say(152, 94, '6', 'big') + say(236, 94, '9', 'big')) + G(S(3), say(152, 146, '2', 'big') + say(236, 146, '3', 'big'))) },
    { say: '2 does. Write it on the side. Then divide: 12 ÷ 2 = 6 and 18 ÷ 2 = 9. Write those below.' },
    { say: 'Look at 6 and 9. 3 divides both. Write 3 on the side, and 2 and 3 below.' },
    { say: 'Look at 2 and 3. Only 1 divides both of them. So you are done.' },
    { say: 'The side holds all they share. Multiply it for the <b>GCF</b>, the biggest number that divides both.', line: 'GCF: 2 × 3 = <b>6</b>' },
    { say: 'Now see what 12 is made of. It is the side, times the 2 left below it.', line: '12 = 2 × 3 × 2', clear: true },
    { say: '18 is made of the same side, times the 3 left below it.', line: '18 = 2 × 3 × 3' },
    { say: 'The <b>LCM</b> is the smallest number both go into. It needs the parts of both, but the side only once.', line: 'LCM: 2 × 3 × 2 × 3 = <b>36</b>' },
    { say: 'Check it. 12 goes into 36 three times, and 18 goes into 36 two times.', line: '12 × 3 = <b>36</b>, 18 × 2 = <b>36</b>' },
  ],
  graphineq: [
    { say: '<i>x</i> &lt; 4 means “<i>x</i> is less than 4”. Let’s test some numbers.', line: '<i>x</i> &lt; 4',
      pic: pic(120, (({ at, draw }) => draw + G(S(4), line(`M${at(4)} 64H14m12 -9l-12 9l12 9`, 'w1 w9')) + dot(at(2), 64, 'good', 8, S(2)) + say(at(2), 40, 'yes', 'good', S(2)) + cross(at(5), 64, 9, S(3)) + say(at(5), 40, 'no', 'wrong', S(3)) + dot(at(4), 64, 'open', 9, S(5)))(nline(0, 8, 64, { x: 34, w: 252 }))) },
    { say: 'Is 2 less than 4? Yes. So 2 works.' },
    { say: 'Is 5 less than 4? No. So 5 does not work.' },
    { say: 'Every number to the left of 4 works. Draw a thick line. The arrow says that it keeps going.' },
    { say: 'What about 4 itself? 4 is not less than 4. So the circle at 4 stays empty. It is an <b>open</b> circle.', line: '4 &lt; 4? No. <b>Open.</b>' },
    { say: 'Now <i>x</i> ≥ −3. The line under the sign means “or equal to”.', line: '<i>x</i> ≥ −3', clear: true,
      pic: pic(120, (({ at, draw }) => draw + G(S(8), line(`M${at(-3)} 64H306m-12 -9l12 9l-12 9`, 'w1 w9')) + dot(at(-3), 64, 'dot1', 9.5, S(7)))(nline(-6, 2, 64, { x: 34, w: 252 }))) },
    { say: 'Does −3 work? Yes, because −3 is equal to −3. So fill the circle in. It is a <b>closed</b> circle.', line: '−3 ≥ −3? Yes. <b>Closed.</b>' },
    { say: 'Bigger numbers work too. So the thick line goes to the right.' },
  ],
};
