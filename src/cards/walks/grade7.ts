import { G, arc, bar, box, dot, dots, each, grid, line, nline, over, polar, px, range, say, shape, slash } from '../draw';
import type { Point } from '../draw';
import { F, X } from '../helpers';
import { M, S, pic } from '../walk';
import type { Stop } from '../types';

const x = '<i>x</i>', y = '<i>y</i>', k = '<i>k</i>', ix = '<tspan class="v">x</tspan>';
const big = (cx: number, cy: number, s: string) => `<g transform="translate(${cx} ${cy}) scale(1.5)">${s}</g>`;

// Where two lines cross, or two angles meet.
const O: Point = [160, 100], ray = (d: number, r = 130, cls = 'w0', a = '') => line(`M${O.join(' ')}L${polar(...O, r, d).join(' ')}`, cls, a);
const angle = (from: number, to: number, cls: string, label: string, a = '', r = 44, far = 30) => { const [lx, ly] = polar(...O, r + far, (from + to) / 2); return G(a, arc(...O, r, from, to, cls, '', true) + say(lx, ly + 7, label)); };

/** The numbers on one side of `end`. They show from step `at` on, and a number to check one step later. */
const side = (end: number, right: boolean, at: number, check?: number) => pic(130, (n => {
  const to = n.at(end);
  return n.draw + G(S(at), line(right ? `M${to} 72H310m-12 -9l12 9l-12 9` : `M${to} 72H10m12 -9l-12 9l12 9`, 'w1 w9'))
    + (check === undefined ? '' : G(S(at + 1), dot(n.at(check), 72, 'good', 8) + say(n.at(check), 46, 'yes', 'good'))) + dot(to, 72, 'open', 9, S(at));
})(nline(-7, 7, 72, { x: 30, w: 260, show: n => !n || n === end || n === check || Math.abs(n) === 5 })));

// Two fractions with an X between them.
const across = (...[a, b, c, d]: (string | number)[]) => { const t = (s: string | number, k: string) => `<tspan class="${k}">${s}</tspan>`; return pic(166, line('M110 58L214 112', 'w1') + line('M214 58L110 112', 'w2') + big(86, 80, over(0, 0, t(a, 't1'), t(b, 't2'))) + big(236, 80, over(0, 0, t(c, 't2'), t(d, 't1')))); };

// A bar of money, in parts. The first `on` are blue.
const parts = (y0: number, total: number, on: number, label: string, w = 46, a = '') => G(a, each(total, i => box(20 + w * i, y0, w, 44, i < on ? 'k1' : 'k0') + say(20 + w * i + w / 2, y0 + 29, label)));

/** A triangle whose sides are 2, 3 and 4, u long each. (x0, y0) is its left corner. */
const tri = (x0: number, y0: number, u: number, cls: string, names: string[], a = '') => { const top: Point = [x0 + 1.375 * u, y0 - 1.452 * u]; return G(a, shape([[x0, y0], [x0 + 4 * u, y0], top], cls) + say(x0 + .5 * u - 13, y0 - .8 * u, names[0]) + say(x0 + 2.75 * u + 13, y0 - .85 * u, names[1]) + say(x0 + 2 * u, y0 + 24, names[2])); };

/** The table of a proportional relationship. cols: x, y, y ÷ x and the step that shows it. The last pair shows at step `last`, and until then y is a ? when `asked`. */
const table = (cols: [number, number, number, number][], names: number, last: number, asked = false) => ['x', 'y', 'y ÷ x'].map((s, r) => say(44, 44 + 48 * r, s.replace(/[xy]/g, '<tspan class="v">$&</tspan>'), r === 2 ? 't1' : '', r === 2 ? S(names) : '')).join('') + line('M84 14V158M12 60H308', 'thin2') + line('M12 108H308', 'thin2', S(names))
  + cols.map(([a, b, n, step], i) => {
    const cx = 112 + 56 * i, end = i === cols.length - 1, k = end ? 't2' : '';
    return G(end && !asked ? S(last) : '', say(cx, 44, a, k) + say(cx, 92, b, k, end ? S(last) : '')) + (end && asked ? say(cx, 92, '?', k, S(1, last - 1)) : '') + say(cx, 140, n, 't1', S(step));
  }).join('');

/** A right angle in slices. Each one: where it starts and ends, its color, what is on it, and when it shows. */
const corner = (slices: [from: number, to: number, cls: string, label: string, at: string][], a = '') => {
  const c: Point = [100, 162];
  return line('M100 14V162H250', 'w0 w9') + slices.map(([from, to, cls, label, at]) => { const [lx, ly] = polar(...c, 86, (from + to) / 2); return G(at, arc(...c, 62, from, to, cls, '', true) + say(lx, ly + 7, label)); }).join('')
    + [...new Set(slices.map(([from]) => from))].filter(d => d).map(d => line(`M${c.join(' ')}L${polar(...c, 150, d).join(' ')}`, 'w0', a)).join('');
};

export const GRADE7: Record<string, Stop[]> = {
  sum1n: [
    { say: 'Add 1 + 2 + 3 + 4 + 5. Draw it as rows of dots: 1, then 2, up to 5.', line: '1 + 2 + 3 + 4 + 5',
    pic: pic(176, each(5, r => dots(r + 1, 6, 40, 24 + 30 * r, 'dot1', 30, 11)) + G(S(2), G(M({ 2: 'translateX(76px)', 3: 'none' }), each(5, r => dots(5 - r, 6, 40 + 30 * (r + 1), 24 + 30 * r, 'dot2', 30, 11))))
    + G(S(4, 4), box(24, 128, 182, 32, 'none ring1', 'rx="16"') + say(222, 150, '5 + 1', 'st')) + G(S(5, 5), say(210, 92, '5 rows', 'st') + say(115, 174, '6 in each row')) + G(S(6), line('M57 7V37H87V67H117V97H147V127H177V157', 'w0 w9'))) },
    { say: 'Make a copy of the dots and turn it upside down.' },
    { say: 'Push the two together. They fit, and make a full block.' },
    { say: 'The last row has 5 blue dots and 1 more. That is 6, the number after 5. Every row is just as long.', line: '5 + 1 = <b>6</b>' },
    { ask: 'The block has 5 rows, and 6 dots in each row. How many dots is that?', say: '5 rows of 6 make 30 dots.', line: '5 × 6 = <b>30</b>', miss: [[11, 'That adds 5 and 6. There are 5 rows with 6 in each, so multiply.'], [25, 'That is 5 × 5. Each row has 6 dots.']] },
    { ask: 'But we only want the blue dots. They are half of the block. How many are blue?', say: 'Half of 30 is 15. So 1 + 2 + 3 + 4 + 5 makes 15.', line: '30 ÷ 2 = <b>15</b>', miss: [[60, 'That is two times 30. Half is less, so divide by 2.']] },
    { say: 'It works for any last number. Add 1 to 100. The last number is 100, and the next one is 101.', line: '100 × 101 = <b>10,100</b>', clear: true,
    pic: pic(176, box(70, 12, 136, 130, 'k2') + line(`M70 12${each(20, r => `H${px(70 + 136 * (r + 1) / 21)}V${px(12 + 6.5 * (r + 1))}`)}H70Z`, 'k1') + G(S(7, 8), say(216, 82, '100 rows', 'st') + say(138, 167, '101 in each row')) + G(S(9), say(216, 82, '<tspan class="v">n</tspan> rows', 'st') + say(138, 167, '<tspan class="v">n</tspan> + 1 in each row'))) },
    { say: 'We only want the blue half. So divide by 2.', line: '10,100 ÷ 2 = <b>5,050</b>' },
    { say: 'Call the last number <i>n</i>. Then the next one is <i>n</i> + 1. Multiply them, then halve.', line: `${F('<i>n</i> × (<i>n</i> + 1)', 2)}` },
    { say: 'Now you do the work. Add all the numbers from 1 to 8. They are the blue stairs.', line: '1 + 2 + 3 + … + 8', clear: 'more',
    pic: pic(176, box(82, 10, 153, 136, 'k2') + line(`M82 10${each(8, r => `H${82 + 17 * (r + 1)}V${10 + 17 * (r + 1)}`)}H82Z`, 'k1') + line(each(8, c => `M${99 + 17 * c} 10v136`) + each(7, r => `M82 ${27 + 17 * r}h153`), 'thin') + say(44, 84, '8 rows') + say(158, 168, '9 in each row', '', S(11))) },
    { ask: 'Each row of the block has 1 more than the last number, 8. How many are in a row?', say: '8 and 1 more is 9.', line: '8 + 1 = <b>9</b>' },
    { ask: 'The block has 8 rows of 9. How many is that?', say: '8 × 9 is 72.', line: '8 × 9 = <b>72</b>', miss: [[17, 'That adds 8 and 9. There are 8 rows with 9 in each, so multiply.'], [64, 'That is 8 × 8. Each row has 9.']] },
    { ask: 'Only the blue half counts. What do the numbers from 1 to 8 make?', say: 'Half of 72 is 36.', line: '72 ÷ 2 = <b>36</b>', miss: [[144, 'That is two times 72. Half is less, so divide by 2.']] },
  ],
  sumodd: [
    { say: 'Odd numbers are 1, 3, 5, 7 and so on. Start with 1 dot.', line: '1',
    pic: pic(170, each(4, r => each(4, c => dot(94 + 36 * c, 26 + 36 * r, Math.max(r, c) % 2 ? 'dot2' : 'dot1', 13, S(Math.max(r, c) + 1))))
    + G(S(5, 5), dot(94, 134, 'none ring1', 17) + dot(202, 26, 'none ring1', 17)) + G(S(6), say(60, 87, '4', 'big') + say(148, 168, '4', 'big'))) },
    { say: 'Wrap 3 more dots around it. Now it is a square, 2 by 2.', line: '1 + 3 = <b>4</b>' },
    { say: 'Wrap 5 more around it. Now it is 3 by 3.', line: '1 + 3 + 5 = <b>9</b>' },
    { ask: 'There are 9 now. Wrap 7 more around it. How many does that make?', say: '9 and 7 more make 16. Now it is 4 by 4.', line: '1 + 3 + 5 + 7 = <b>16</b>' },
    { say: 'Each wrap is 2 dots longer, 1 at each end. Odd numbers grow by 2 too. So they always fit.' },
    { say: 'We added 4 odd numbers and got a square with 4 on each side. So 4 × 4 gives the same.', line: '4 × 4 = <b>16</b>' },
    { say: 'The first 10 odd numbers make a square with 10 on each side. So they add up to 100.', line: '10 × 10 = <b>100</b>', clear: true,
    pic: pic(170, each(10, r => each(10, c => dot(82 + 14 * c, 14 + 14 * r, Math.max(r, c) % 2 ? 'dot2' : 'dot1', 5.5))) + ['10', '<tspan class="v">n</tspan>'].map((s, i) => G(i ? S(8) : S(7, 7), say(54, 86, s, 'big') + say(145, 168, s, 'big'))).join('')) },
    { say: 'Say there are <i>n</i> odd numbers. Then the square has <i>n</i> on each side.', line: `<i>n</i> × <i>n</i> = ${X('<i>n</i>', 2)}` },
    { say: 'Now you do the work. Add all the odd numbers from 1 to 13.', line: '1 + 3 + 5 + … + 13', clear: 'more',
    pic: pic(170, each(7, j => box(91, 6, 140 - 20 * j, 140 - 20 * j, j % 2 ? 'k2' : 'k1')) + each(6, j => line(`M${111 + 20 * j} 6v140M91 ${26 + 20 * j}h140`, 'thin2')) + G(S(10), say(66, 83, '7', 'big') + say(161, 168, '7', 'big'))) },
    { ask: 'The next number is 14. Half of the numbers up to 14 are odd. How many odd numbers is that?', say: 'Half of 14 is 7. So there are 7 odd numbers: 1, 3, 5, 7, 9, 11 and 13.', line: '14 ÷ 2 = <b>7</b>', miss: [[28, 'That is two times 14. Half is less, so divide by 2.']] },
    { ask: '7 odd numbers make a square with 7 on each side. What do they add up to?', say: '7 × 7 is 49.', line: '7 × 7 = <b>49</b>', miss: [[14, 'That is 7 + 7. The square has 7 rows with 7 in each.'], [169, 'That is 13 × 13. There are only 7 numbers, so the side is 7.']] },
  ],
  cross: [
    { say: 'These two fractions are equal. How many of the 6 parts do we need to fill? That is x.', line: `${F(x, 6)} = ${F(2, 3)}`,
    pic: pic(166, bar(16, 3, 2, { x: 80, w: 220, h: 44 }) + bar(92, 6, 0, { x: 80, w: 220, h: 44 }) + over(44, 38, 2, 3) + over(44, 114, ix, 6) + say(190, 122, '?', 'big t2 halo')) },
    { say: 'The 6 under the x is in the way. Multiply both sides by 6.', line: `<u>${F(x, 6)} <b>× 6</b></u> = ${F(2, 3)} <b>× 6</b>` },
    { say: 'On the left, “divide by 6” and “times 6” undo each other. Only x is left.', line: `<b>${x}</b> = <u>${F(2, 3)} × 6</u>` },
    { say: 'On the right, 6 times 2 thirds is 12 thirds. Write it as 6 × 2 over 3.', line: `${x} = <b>${F('6 × 2', 3)}</b>` },
    { say: 'You could divide now. But clear the last fraction first, to see a pattern. Multiply both sides by 3.', line: `${x} <b>× 3</b> = <u>${F('6 × 2', 3)} <b>× 3</b></u>` },
    { say: 'On the right, “divide by 3” and “times 3” undo each other.', line: `${x} × 3 = <b>6 × 2</b>` },
    { say: 'See where the numbers went. Each bottom number moved across to the other top, like an X.', line: `<span class="c1">${x} × 3</span> = <u><span class="c2">6 × 2</span></u>`, clear: true, pic: across(ix, 6, 2, 3) },
    { ask: 'What does 6 × 2 turn into?', say: '6 × 2 turns into 12.', miss: [[8, 'That is 6 + 2. These two are multiplied.']], line: `<u>${x} × 3</u> = <u><b>12</b></u>` },
    { say: 'To get x alone, divide both sides by 3.', line: `<b>${x}</b> = <u><b>12 ÷ 3</b></u>` },
    { ask: `What is ${x}?`, say: `12 ÷ 3 turns into 4. So ${x} is 4.`, line: `${x} = <b>4</b>`, miss: [[36, 'That is 12 × 3. Here 12 is divided by 3.'], [9, 'That is 12 − 3. Here 12 is divided by 3.']] },
    { say: 'Check it. Fill 4 of the 6 parts. The two bars match.', line: `${F(4, 6)} = ${F(2, 3)}`, clear: true,
    pic: pic(166, bar(16, 3, 2, { x: 80, w: 220, h: 44 }) + bar(92, 6, 4, { x: 80, w: 220, h: 44 }) + over(44, 38, 2, 3) + over(44, 114, 4, 6) + line('M226.7 8V146', 'w2 dash')) },
    { say: 'This works for any two equal fractions. Put <i>a</i> for x, <i>b</i> for 6, <i>c</i> for 2 and <i>d</i> for 3.', line: '<span class="c1"><i>a</i> × <i>d</i></span> = <span class="c2"><i>b</i> × <i>c</i></span>', clear: true,
    pic: across(...['a', 'b', 'c', 'd'].map(s => `<tspan class="v">${s}</tspan>`)) },
    { say: 'Now you do the work. The two fractions are equal, so multiply across, like an X.', line: `<u>${F(x, 10)} = ${F(6, 4)}</u>`, clear: 'more', pic: across(ix, 10, 6, 4) },
    { say: `Each top goes with the other bottom. ${x} goes with 4, and 10 goes with 6.`, line: `<b>${x} × 4 = <u>10 × 6</u></b>` },
    { ask: 'What does 10 × 6 turn into?', say: '10 × 6 is 60.', line: `<u>${x} × 4</u> = <u><b>60</b></u>`, miss: [[16, 'That is 10 + 6. These two are multiplied.']] },
    { say: `To get ${x} alone, divide both sides by 4.`, line: `<b>${x}</b> = <u><b>60 ÷ 4</b></u>` },
    { ask: `What is ${x}?`, say: `60 ÷ 4 is 15. So ${x} is 15.`, line: `${x} = <b>15</b>`, miss: [[240, 'That is 60 × 4. Here 60 is divided by 4.'], [56, 'That is 60 − 4. Here 60 is divided by 4.']] },
  ],
  pchange: [
    { say: 'A price goes from $40 to $50. What percent did it go up?', line: '$40 → $50',
    pic: pic(170, say(20, 22, 'old price: $40', 'st sm') + parts(30, 4, 4, '$10') + say(20, 104, 'new price: $50', 'st sm') + parts(112, 5, 4, '$10') + G(S(2), box(204, 112, 46, 44, 'k2') + say(227, 141, '$10') + say(290, 141, '+ $10', 't2'))) },
    { say: 'First find the <b>change</b>. It is new minus old. The price went up by $10.', line: '50 − 40 = <b>10</b>' },
    { say: 'Compare the change with the <b>old</b> price, where it started. It is one 10 out of four 10s. So divide.', line: '10 ÷ 40 = <b>0.25</b>' },
    { ask: 'Multiply by 100% to write it as a percent. By how many percent did the price go up?', say: '0.25 is 25 out of 100. So the price went up 25%.', line: '0.25 × 100% = <b>25%</b>', miss: [[.25, 'That is still the decimal. Multiply it by 100%.'], [2.5, 'That is 10 times 0.25. Multiply by 100%.'], [10, 'That is the change in dollars. Write 0.25 as a percent.']] },
    { say: 'Now it goes back from $50 to $40. New minus old is −10. The minus means it went down.', line: '40 − 50 = <b>−10</b>', clear: true,
    pic: pic(170, say(20, 22, 'old price: $50', 'st sm') + parts(30, 5, 5, '$10') + say(20, 104, 'new price: $40', 'st sm') + parts(112, 4, 4, '$10') + box(204, 112, 46, 44, 'gone') + say(290, 141, '− $10', 't2')) },
    { ask: 'Divide by the old price again. Now that is $50. What is −10 ÷ 50?', say: 'The change is one 10 out of five 10s, and it goes down. That is −0.2.', line: '−10 ÷ 50 = <b>−0.2</b>', miss: [[.2, 'The number is right. But the change is −10, so this is negative too.'], [-.25, 'That is −10 ÷ 40. The old price is $50 now.'], [-5, 'That is 50 ÷ 10, turned around. The change goes first.']] },
    { say: 'So the price went down 20%. We call that a 20% decrease. “Decrease” already says down.', line: '−0.2 × 100% = <b>−20%</b>' },
    { say: 'Now you do the work. A price goes from $80 to $60.', line: '$80 → $60', clear: 'more',
    pic: pic(170, say(20, 22, 'old price: $80', 'st sm') + parts(30, 4, 4, '$20', 60) + say(20, 104, 'new price: $60', 'st sm') + parts(112, 3, 3, '$20', 60) + G(S(9), box(200, 112, 60, 44, 'gone') + say(230, 141, '− $20', 't2'))) },
    { ask: 'First find the change. What is new minus old?', say: 'The price went down by $20, so the change is −20.', line: '60 − 80 = <b>−20</b>', miss: [[20, 'That is old minus new. The price went down, so the change is negative.']] },
    { ask: 'Divide the change by the old price. What is −20 ÷ 80?', say: 'It is one 20 out of four 20s, and it goes down. That is −0.25.', line: '−20 ÷ 80 = <b>−0.25</b>', miss: [[.25, 'The number is right. But the change is −20, so this is negative too.'], [-4, 'That is 80 ÷ 20, turned around. The change goes first.']] },
    { ask: 'Multiply by 100% to write it as a percent.', say: 'The change is −25%. So the price went down 25%.', line: '−0.25 × 100% = <b>−25%</b>', miss: [[25, 'The number is right. But the price went down, so the change is negative.'], [-2.5, 'That is 10 times −0.25. Multiply by 100%.']] },
  ],
  pmult: [
    { say: 'A shirt costs $45. The whole price is 100%. Cut it into 5 equal parts. Each part is 20%, or $9.', line: '100% of the price: $45',
    pic: pic(140, parts(44, 5, 5, '$9', 46, S(1, 4)) + say(135, 32, '100%', '', S(1, 1)) + G(S(2, 4), box(204, 44, 46, 44, 'gone') + say(112, 32, '80%', 't1') + say(227, 32, '20%', 't2') + slash(227, 66, 22)) + say(112, 116, '$36', 'big t1', S(4, 4))
    + G(S(5), parts(44, 5, 5, '$9') + box(250, 44, 46, 44, 'k2') + say(273, 73, '$9') + say(135, 32, '100%', 't1') + say(273, 32, '20%', 't2')) + say(158, 120, '$54', 'big t1', S(7))) },
    { say: 'It is 20% off. Take one part away. You pay the other 80%.', line: '100% − 20% = <b>80%</b>' },
    { say: '80% means 80 out of 100. As a decimal that is 0.8.', line: '80% = <b>0.8</b>' },
    { ask: 'So multiply the price by 0.8. What do you pay?', say: 'You pay $36. That is the same as 4 parts of $9.', line: '0.8 × 45 = <b>$36</b>', miss: [[9, 'That is the part you do not pay. Take the other 4 parts.'], [360, 'Check the decimal. 0.8 is less than 1, so you pay less than $45.'], [3.6, 'Check the decimal. 0.8 is almost 1, so you pay a bit less than $45.']] },
    { say: 'What if the price goes up 20%? Add one part. Now it is 120%.', line: '100% + 20% = <b>120%</b>', clear: true },
    { say: '120% means 120 out of 100. As a decimal that is 1.2.', line: '120% = <b>1.2</b>' },
    { ask: 'Multiply the price by 1.2. What is the new price?', say: 'It is $54. That is the same as 6 parts of $9.', line: '1.2 × 45 = <b>$54</b>', miss: [[36, 'That is for 20% off. Here the price goes up.'], [9, 'That is only the extra part. The new price is all 6 parts.'], [46.2, 'That is 45 + 1.2. Multiply by 1.2.']] },
    { say: 'See how 1.2 is made. The whole price, 100%, is 1. The extra 20% is 20 out of 100.', line: `1 + ${F(20, 100)} = <b>1.2</b>`, clear: true,
    pic: pic(140, box(20, 16, 230, 44, 'k1') + say(135, 45, '100% = 1') + box(250, 16, 46, 44, 'k2') + G(S(9), box(20, 82, 184, 44, 'k1') + box(204, 82, 46, 44, 'gone')) + say(112, 111, '80%', '', S(9, 9))
    + ['20%', '<tspan class="v">p</tspan>%'].map((s, i) => say(273, 45, s, '', i ? S(10) : S(8, 9)) + say(227, 111, s, '', i ? S(10) : S(9, 9))).join('')) },
    { say: 'For 20% off, take the 20 out of 100 away from 1.', line: `1 − ${F(20, 100)} = <b>0.8</b>` },
    { say: 'For any other percent, put that number in place of the 20. We call it <i>p</i>.', line: `1 + ${F('<i>p</i>', 100)} &nbsp;or&nbsp; 1 − ${F('<i>p</i>', 100)}` },
    { say: 'Now you do the work. A jacket costs $60. It is 30% off. Each part here is 10%.', line: 'price: $60', clear: 'more',
    pic: pic(140, say(20, 32, '100%: $60', 'st sm', S(11, 11)) + each(10, i => box(20 + 28 * i, 44, 28, 46, i < 7 ? 'k1' : 'k0')) + G(S(11, 11), box(216, 44, 84, 46, 'k1') + line('M244 44v46M272 44v46', 'thin')) + G(S(12), box(216, 44, 84, 46, 'gone') + say(258, 32, '30%', 't2') + say(118, 32, '70%', 't1') + slash(258, 67, 22)) + say(118, 120, '$42', 'big t1', S(14))) },
    { ask: 'Take 30% away from the whole price. What percent do you still pay?', say: 'You pay the other 70%.', line: '100% − 30% = <b>70%</b>', miss: [[30, 'That is the part you do not pay.']] },
    { ask: '70% means 70 out of 100. What is that as a decimal?', say: '70 out of 100 is 0.7.', line: '70% = <b>0.7</b>', miss: [[.07, 'That is 7%. Divide 70 by 100.'], [7, 'That is 70 ÷ 10. Divide 70 by 100.'], [.3, 'That is for the part you do not pay.']] },
    { ask: 'Multiply the price by 0.7. What do you pay?', say: 'You pay $42.', line: '0.7 × 60 = <b>$42</b>', miss: [[18, 'That is the part you do not pay. You pay the rest.'], [420, 'Check the decimal. 0.7 is less than 1, so you pay less than $60.'], [4.2, 'Check the decimal. 0.7 is more than half, so you pay more than $30.']] },
  ],
  interest: [
    { say: 'You put $200 in a bank. This money is called the <b>principal</b>.', line: 'principal = $200',
    pic: pic(170, each(2, i => box(60 + 106 * i, 20, 94, 50, 'k1', 'rx="8"') + say(107 + 106 * i, 52, '$100', 'big2') + say(107 + 106 * i, 96, '+ $5', 't2', S(3, 3)))
    + each(3, i => G(S(4 + i), box(20 + 98 * i, 100, 84, 60, 'k2', 'rx="8"') + say(62 + 98 * i, 124, `year ${i + 1}`, 'sm') + say(62 + 98 * i, 150, '$10', 'big2 t2')))) },
    { say: 'Each year the bank pays you 5% of it. This is called the <b>yearly rate</b>.', line: 'yearly rate = 5%' },
    { say: '5% is 0.05. It means $5 for every $100. You have two hundreds, so you get $10.', line: '200 × 0.05 = <b>$10</b> a year' },
    { say: 'After 1 year you have earned $10. This extra money is called <b>interest</b>.' },
    { say: 'Simple interest always uses the $200 from the start. So year 2 pays $10 again. That makes $20.' },
    { ask: 'The third year pays $10 too. How much interest is that in 3 years?', say: '3 years with $10 each make $30.', line: '10 × 3 = <b>$30</b>', miss: [[13, 'That is 10 + 3. Every year pays $10, so multiply.'], [230, 'That is all the money. The interest is only the extra money.'], [10, 'That is one year. There are 3 years.']] },
    { say: 'Put it on one line: principal × yearly rate × years.', line: '200 × 0.05 × 3 = <b>$30</b>', clear: true },
    { say: '<i>I</i> is the interest and <i>P</i> is the principal. <i>r</i> is the yearly rate, and <i>t</i> is the time in years.', line: '<i>I</i> = <i>P</i> × <i>r</i> × <i>t</i> = <i>Prt</i>' },
    { say: 'Now you do the work. You put $400 in a bank for 5 years. The yearly rate is 3%.', line: '$400 at 3% for 5 years', clear: 'more',
    pic: pic(170, each(4, i => box(20 + 72 * i, 20, 64, 46, 'k1', 'rx="8"') + say(52 + 72 * i, 50, '$100') + say(52 + 72 * i, 90, '+ $3', 't2 sm', S(11, 11))) + G(S(12), each(5, i => box(20 + 57 * i, 100, 51, 60, 'k2', 'rx="8"') + say(45.5 + 57 * i, 124, `year ${i + 1}`, 'sm') + say(45.5 + 57 * i, 150, '$12', 't2')))) },
    { ask: 'Write the yearly rate as a decimal. What is 3%?', say: '3% is 3 out of 100. That is 0.03.', line: '3% = <b>0.03</b>', miss: [[.3, 'That is 30%. Divide 3 by 100.'], [3, 'Write it as a decimal. Divide 3 by 100.']] },
    { ask: 'Multiply the principal by it. How much interest is that in one year?', say: 'The bank pays $3 for every $100. That is $12 a year.', line: '400 × 0.03 = <b>$12</b>', miss: [[3, 'That is for $100. You have four of those.'], [120, 'Check the decimal. 1% of $400 is $4, so 3% is much less than $120.'], [1.2, 'Check the decimal. 1% of $400 is already $4.']] },
    { ask: 'Every year pays the same. How much interest is that in 5 years?', say: '5 years with $12 each make $60.', line: '12 × 5 = <b>$60</b>', miss: [[17, 'That is 12 + 5. Every year pays $12, so multiply.'], [460, 'That is all the money. The interest is only the extra money.']] },
  ],
  scale: [
    { say: 'This rectangle is 2 long and 1 tall. It covers 2 squares, so its area is 2.', line: 'area = 2',
      pic: pic(170, G(S(2, 3), box(76, 20, 228, 114, 'gone')) + G(S(3), each(3, c => box(76 + 76 * c, 96, 76, 38, 'k1'))) + G(S(4), each(2, r => each(3, c => box(76 + 76 * c, 20 + 38 * r, 76, 38, 'k1')))) + grid(76, 96, 2, 1, 38, 'k1 hi')
        + G(S(1, 1), say(114, 158, '2') + say(60, 122, '1')) + G(S(2), say(190, 158, '2 × 3 = 6') + say(70, 84, '1 × 3 = 3', 'end sm'))) },
    { say: `Multiply every side by 3. This number is called ${k}.`, line: `${k} = 3` },
    { say: 'How many of the small rectangles fit now? 3 fit next to each other.' },
    { ask: '3 rows of them fit on top of each other. How many copies is that?', say: '3 rows of 3 make 9 copies.', line: '3 × 3 = <b>9</b> copies', miss: [[6, 'That is 3 + 3. There are 3 rows with 3 in each.'], [3, 'That is one row. There are 3 rows.']] },
    { ask: 'Each copy has an area of 2. What is the big area?', say: '9 copies of 2 make 18.', line: '2 × 9 = <b>18</b>', miss: [[6, 'That is 2 × 3. There are 9 copies, not 3.'], [11, 'That is 2 + 9. Each of the 9 copies has 2.']] },
    { say: `The shape grew in two directions, so the area is multiplied by ${k} two times. That is ${X(k, 2)}.`, line: `2 × ${X(3, 2)} = <b>18</b>` },
    { say: `Now you do the work. A shape has an area of 5. Multiply every side by 4. So ${k} is 4.`, line: `area = 5, ${k} = 4`, clear: 'more',
      pic: pic(170, box(30, 14, 260, 140, 'gone') + each(4, r => each(4, c => r === 3 && !c ? '' : box(30 + 65 * c, 14 + 35 * r, 65, 35, 'k1', S(8)) + say(62.5 + 65 * c, 38 + 35 * r, 5, '', S(8)))) + box(30, 119, 65, 35, 'k1 hi') + say(62.5, 143, 5)) },
    { ask: '4 copies fit next to each other, and 4 rows fit on top of each other. How many copies is that?', say: '4 rows of 4 make 16 copies.', line: '4 × 4 = <b>16</b> copies', miss: [[8, 'That is 4 + 4. There are 4 rows with 4 in each.'], [4, 'That is one row. There are 4 rows.']] },
    { ask: 'Each copy has an area of 5. What is the big area?', say: '16 copies of 5 make 80.', line: '5 × 16 = <b>80</b>', miss: [[20, 'That is 5 × 4. There are 16 copies, not 4.'], [21, 'That is 5 + 16. Each of the 16 copies has 5.']] },
  ],
  suppl: [
    { say: 'Turn all the way around. That is a full turn, 360°.', line: 'full turn = 360°',
      pic: pic(200, G(S(1, 1), arc(...O, 62, 0, 180, 'k1') + arc(...O, 62, 180, 359.9, 'k1') + dot(...O, 'ink', 4) + say(160, 88, '360°', 'big')) + G(S(2), line('M20 100H300', 'w0')) + G(S(2, 2), arc(...O, 62, 0, 180, 'k1', '', true) + say(160, 82, '180°', 'big'))
        + G(S(3), angle(70, 180, 'k1', '110°', '', 48, 24) + ray(70, 96) + dot(...O, 'ink', 4)) + G(S(3, 3), angle(0, 70, 'k2', '?', '', 48, 20)) + G(S(4), angle(0, 70, 'k2', '70°', '', 48, 24))) },
    { say: 'Turn only half way. Now you face the other way, and it makes a straight line. Half of 360 is 180.', line: '360 ÷ 2 = <b>180</b>' },
    { say: 'Draw a line up from the middle. It cuts the 180° into two angles. One is 110°.' },
    { ask: 'The two angles still make 180° together. How big is the other one?', say: 'Take 110 away from 180. That leaves 70°.', line: '180 − 110 = <b>70°</b>', miss: [[110, 'That is the one you know. Take it away from 180°.'], [290, 'That is 180 + 110. The two make 180° together, so subtract.'], [250, 'That is 360 − 110. A straight line is only half a turn, 180°.']] },
    { say: 'Two angles that add up to 180° are called <b>supplementary</b>.', line: '110 + 70 = <b>180</b>' },
    { say: 'Now you do the work. Three angles make a straight line. Two of them are 35° and 90°.', line: '35° + 90° + ? = 180°', clear: 'more',
      pic: pic(200, line('M20 100H300', 'w0') + angle(0, 35, 'k1', '35°', '', 48, 24) + angle(35, 125, 'k0', '90°', '', 48, 22) + angle(125, 180, 'k2', '?', S(6, 7), 48, 20) + angle(125, 180, 'k2', '55°', S(8), 48, 24) + ray(35, 96) + ray(125, 96) + dot(...O, 'ink', 4)) },
    { ask: 'How big are the two together?', say: '35 and 90 make 125.', line: '35 + 90 = <b>125°</b>' },
    { ask: 'All three make 180°. How big is the third angle?', say: 'Take 125 away from 180. That leaves 55°.', line: '180 − 125 = <b>55°</b>', miss: [[145, 'That takes away only the 35°. Take away the 90° too.'], [90, 'That takes away only the 90°. Take away the 35° too.'], [235, 'That is 360 − 125. A straight line is only half a turn, 180°.']] },
  ],
  vert: [
    { say: 'Two lines cross. They make four angles. One of them is 40°.',
      pic: pic(200, G(S(1, 1), angle(-20, 20, 'k1', '40°')) + G(S(2, 2), angle(20, 160, 'k2', '140°', '', 44, 24) + angle(-20, 20, 'k1', '40°')) + G(S(3, 3), angle(20, 160, 'k2', '140°', '', 44, 24) + angle(160, 200, 'k1', '40°'))
        + G(S(4), angle(-20, 20, 'k1', '40°') + angle(160, 200, 'k1', '40°')) + G(S(5), angle(20, 160, 'k2', '140°', '', 44, 24) + angle(200, 340, 'k2', '140°', '', 44, 24)) + [20, 160, 200, 340].map(d => ray(d, 146)).join('') + G(S(2, 2), ray(-20, 146, 'w1 w9') + ray(160, 146, 'w1 w9')) + G(S(3, 3), ray(20, 146, 'w1 w9') + ray(200, 146, 'w1 w9'))) },
    { ask: 'The 40° angle and the one next to it make a straight line, 180°. How big is the one next to it?', say: 'The two are on the blue line. Take 40 away from 180. That leaves 140°.', line: '180 − 40 = <b>140°</b>', miss: [[40, 'These two are next to each other. Together they make 180°.'], [50, 'That is 90 − 40. A straight line is 180°.']] },
    { ask: 'Now look at the other line. The 140° angle and the next one make a straight line too. How big is the next one?', say: 'Take 140 away from 180. That leaves 40°.', line: '180 − 140 = <b>40°</b>', miss: [[140, 'These two are next to each other. Together they make 180°.']] },
    { say: 'So the two angles across from each other are equal. They are called <b>vertical angles</b>.', line: '40° = 40°' },
    { say: 'The other two are across from each other too. They are both 140°.', line: '140° = 140°' },
    { say: 'Now you do the work. Two other lines cross. One angle is 75°.', line: 'one angle: 75°', clear: 'more',
      pic: pic(200, angle(-37.5, 37.5, 'k1', '75°') + angle(142.5, 217.5, 'k0', '?', S(6, 6)) + angle(142.5, 217.5, 'k1', '75°', S(7)) + angle(37.5, 142.5, 'k0', '?', S(6, 7), 44, 24) + angle(37.5, 142.5, 'k2', '105°', S(8), 44, 24) + [37.5, 142.5, 217.5, 322.5].map(d => ray(d, 125)).join('')) },
    { ask: 'How big is the angle straight across from it, on the left?', say: 'Angles across from each other are equal. So it is 75° too.', line: 'across: <b>75°</b>', miss: [[105, 'That is the angle next to it. The one across is equal.']] },
    { ask: 'How big is the angle at the top, next to it?', say: 'The two make a straight line. 180 − 75 is 105.', line: '180 − 75 = <b>105°</b>', miss: [[75, 'That is the angle across. These two are next to each other, and they make 180°.'], [15, 'That is 90 − 75. A straight line is 180°.']] },
  ],
  prob: [
    { say: 'Roll a die. It can land on 6 numbers. Each one is an <b>outcome</b>, and all are just as likely.', line: '6 outcomes',
    pic: pic(140, each(6, i => box(12 + 51 * i, 41, 41, 41, 'k0', 'rx="9"') + box(12 + 51 * i, 41, 41, 41, 'k1 hi', `rx="9" ${S(i > 3 ? 2 : 99)}`) + say(32.5 + 51 * i, 69, i + 1)) + say(262, 114, 'more than 4', 'sm t1', S(2)) + G(S(5), each(3, i => box(10 + 102 * i, 36, 96, 51, 'none ring2', 'rx="13"')))) },
    { say: 'You want more than 4. Only 5 and 6 are more than 4. That is 2 outcomes.', line: '2 outcomes you want' },
    { say: 'Make a fraction. Put the outcomes you want on top, and all the outcomes on the bottom.', line: `${F(2, 6)}`, clear: true },
    { say: 'This is the <b>probability</b>, or the chance, of more than 4. Expect it in about 2 of every 6 rolls.', line: `<b>chance =</b> <u>${F(2, 6)}</u>` },
    { ask: 'Put the 6 numbers in pairs. There are 3 pairs, and 1 of them is what you want. What is the fraction now?', say: '1 pair out of 3. So 2 out of 6 is the same as 1 out of 3.', line: `chance = <b>${F(1, 3)}</b>`, miss: [[.5, 'That is 1 pair to 2 other pairs. Put all 3 pairs on the bottom.'], [3, 'That is upside down. What you want goes on top.']] },
    { say: 'Now you do the work. There are 3 red, 5 blue and 4 green cards. You pick one without looking. You want red.', line: '3 red, 5 blue, 4 green', clear: 'more',
    pic: pic(140, each(12, i => { const cx = 22 + 47 * (i % 6), cy = 12 + 62 * Math.floor(i / 6); return box(cx, cy, 41, 54, 'k0', 'rx="7"') + (i < 3 ? box(cx, cy, 41, 54, 'k2', `rx="7" ${S(8)}`) : '') + say(cx + 20.5, cy + 32, i < 3 ? 'red' : i < 8 ? 'blue' : 'green', 'sm'); })) },
    { ask: 'How many cards are there?', say: 'Every card can come up, so count them all. That is 12.', line: '3 + 5 + 4 = <b>12</b>', miss: [[9, 'Those are the blue and the green ones. The red ones can come up too.'], [3, 'Count every card, not only the red ones and not the colors.']] },
    { say: 'Put the red cards on top, and all the cards on the bottom.', line: `<b>chance =</b> <u>${F(3, 12)}</u>`, clear: true },
    { ask: 'Divide the top and the bottom by 3. What is the fraction now?', say: '3 out of 12 is the same as 1 out of 4.', line: `chance = <b>${F(1, 4)}</b>`, miss: [[4, 'That is upside down. The red ones go on top.'], [1 / 3, 'Divide the bottom by 3 too. 12 ÷ 3 is 4.']] },
  ],
  comp: [
    { say: 'The chance of rain is 30%. Think of 10 days like this one. Expect rain on 3 of them.', line: 'rain: 30%', pic: pic(160, each(10, i => { const dx = 20 + 58 * (i % 5), dy = 14 + 74 * Math.floor(i / 5); return i < 3 ? box(dx, dy, 48, 58, 'k1 hi', 'rx="9"') + say(dx + 24, dy + 35, 'rain', 'sm') : box(dx, dy, 48, 58, 'k0', 'rx="9"') + G(S(2), box(dx, dy, 48, 58, 'k2', 'rx="9"') + say(dx + 24, dy + 35, 'dry', 'sm')); })) },
    { say: 'On all the other days it stays dry. That is 7 days out of 10.', line: 'dry: 70%' },
    { say: 'It rains or it doesn’t. There is nothing else. So the two chances always make 100% together.', line: '100% − 30% = <b>70%</b>' },
    { ask: 'You can write chances as decimals too. Then 30% is 0.3, and 100% is 1. What is the chance that it stays dry?', say: '1 − 0.3 is 0.7. That is the same as 70%.', line: '1 − 0.3 = <b>0.7</b>', miss: [[.3, 'That is the chance of rain. Take it away from 1.'], [70, 'That is the percent. Write it as a decimal here.'], [99.7, 'That is 100 − 0.3. With decimals, all of it is 1.']] },
    { say: 'Call the chance that it happens <i>P</i>. Here <i>P</i> is 0.3. Take it away from 1.', line: '1 − <i>P</i>' },
    { say: 'Now you do the work. The chance that a bus is late is 15%.', line: 'late: 15%', clear: 'more',
    pic: pic(160, box(20, 56, 42, 56, 'k1') + box(62, 56, 238, 56, 'k2') + say(41, 42, 'late', 'sm') + say(181, 42, 'not late', 'sm') + say(41, 90, '15%', 'sm') + say(181, 91, '?', 'big', S(6, 6)) + say(181, 91, '85%', 'big', S(7)) + say(160, 142, '100% together', 'sm')) },
    { ask: 'It is late, or it is not. What is the chance that it is not late?', say: 'Take 15 away from 100. That leaves 85%.', line: '100% − 15% = <b>85%</b>', miss: [[15, 'That is the chance that it is late. Take it away from 100%.'], [95, 'Check it: 15 and 95 make 110, not 100.']] },
    { ask: '15% is 0.15 as a decimal. What is 1 − 0.15?', say: 'It is 0.85. That is the same as 85%.', line: '1 − 0.15 = <b>0.85</b>', miss: [[.95, 'Check it: 0.15 and 0.95 make 1.1, not 1.'], [85, 'That is the percent. Write it as a decimal here.']] },
  ],
  indep: [
    { say: 'Flip two coins. Each flip is an <b>event</b>. One does not change the other, so they are <b>independent</b>.',
    pic: pic(190, each(2, i => dot(100 + 120 * i, 96, i ? 'k2' : 'k1', 42) + say(100 + 120 * i, 104, i ? '2nd' : '1st'))) },
    { say: 'What is the chance of heads on both? The first coin is heads half of the time.', line: `1st is heads: ${F(1, 2)}`,
    pic: pic(190, box(100, 34, 144, 144, 'k0') + box(100, 34, 72, 144, 'k1') + G(S(3), box(100, 34, 72, 72, 'k1 hi') + box(172, 34, 72, 72, 'k2') + say(78, 77, 'heads', 'sm t2', 'style="text-anchor:end;transform:translateX(12px)"') + say(90, 149, 'tails', 'sm end')) + say(136, 24, 'heads', 'sm t1') + say(208, 24, 'tails', 'sm')
    + G(S(4), say(136, 77, '1 of 4') + box(100, 34, 72, 72, 'none ring1')) + line('M172 34V178', 'w0') + line('M100 106H244', 'w0', S(3))) },
    { say: 'In half of those times, the second coin is heads too. So cut the box in half again.', line: `2nd is heads: ${F(1, 2)}` },
    { ask: 'Both are heads only in the dark box. It is half of a half, so multiply. What is the chance?', say: 'It is 1 box out of 4.', miss: [[1, 'That is a half plus a half. Take half of a half.'], [.5, 'That is for one coin. Both have to be heads.']], line: `${F(1, 2)} × ${F(1, 2)} = <b>${F(1, 4)}</b>` },
    { say: 'Flip a third coin too. After two heads, it is heads half of the time. So multiply by a half again.', line: `${F(1, 2)} × ${F(1, 2)} × ${F(1, 2)} = <b>${F(1, 8)}</b>`, clear: true,
    pic: pic(190, each(8, i => box(36 + 62 * (i % 4), 20 + 54 * Math.floor(i / 4), 62, 54, i ? 'k0' : 'k1 hi') + say(67 + 62 * (i % 4), 53 + 54 * Math.floor(i / 4), [4, 2, 1].map(b => i & b ? 'T' : 'H').join(''))) + say(160, 154, 'H is heads, T is tails', 'sm') + say(160, 180, '1 box out of 8', 't1')) },
    { say: 'Now you do the work. Flip a coin and roll a die. You want heads and a 6.', line: 'heads and a 6', clear: 'more',
    pic: pic(190, each(12, i => box(70 + 38 * (i % 6), 50 + 48 * Math.floor(i / 6), 38, 48, 'k0')) + box(70, 50, 228, 48, 'k1', S(7)) + line(each(5, i => `M${108 + 38 * i} 50v96`) + 'M70 98h228', 'thin') + box(260, 50, 38, 48, 'k1 hi', S(9)) + each(6, i => say(89 + 38 * i, 40, i + 1, 'sm')) + say(62, 79, 'heads', 'sm end') + say(62, 127, 'tails', 'sm end') + say(184, 176, '1 box out of 12', 't1', S(9))) },
    { ask: 'What is the chance of heads? Write it as a fraction.', say: 'A coin has 2 sides, and 1 of them is heads.', line: `heads: <b>${F(1, 2)}</b>` },
    { ask: 'What is the chance of a 6 on the die?', say: 'A die has 6 numbers, and 1 of them is a 6.', line: `a 6: <b>${F(1, 6)}</b>`, miss: [[1, 'A chance of 1 means that it always happens. Only 1 of the 6 numbers is a 6.'], [6, 'That is how many numbers there are. Only 1 of them is a 6.']] },
    { ask: 'The coin does not change the die. So multiply. What is the chance of both?', say: 'It is 1 box out of 12.', line: `${F(1, 2)} × ${F(1, 6)} = <b>${F(1, 12)}</b>`, miss: [[2 / 3, 'That adds the two. Take a part of a part, so multiply.'], [1 / 8, 'That adds the bottom numbers. Multiply them.']] },
  ],
  ykx: [
    { say: `${x} notebooks cost ${y} dollars. 2 cost $6, 4 cost $12 and 5 cost $15.`, pic: pic(170, table([[2, 6, 3, 2], [4, 12, 3, 3], [5, 15, 3, 3], [7, 21, 3, 7]], 2, 7)) },
    { say: `Take the first pair. Divide ${y} by ${x}.`, line: '6 ÷ 2 = <b>3</b>' },
    { say: 'Do the same with the other pairs. It is 3 every time.', line: '12 ÷ 4 = <b>3</b>, 15 ÷ 5 = <b>3</b>' },
    { say: `When this number is the same for every pair, ${x} and ${y} are <b>proportional</b>.` },
    { say: `The number is called ${k}. You find it when you divide ${y} by ${x}.`, line: `${k} = ${F(y, x)} = 3` },
    { say: `So ${y} is always ${k} times ${x}. Here that is 3 times ${x}. We write 3${x}.`, line: `${y} = 3${x}` },
    { ask: `Now you can find any pair. ${y} is always 3 times ${x}. What is ${y} when ${x} is 7?`, say: '3 × 7 is 21. So 7 notebooks cost $21.', miss: [[10, `That is 3 + 7. ${y} is 3 times ${x}, so multiply.`]], line: `${y} = 3 × 7 = <b>21</b>` },
    { say: `Now you do the work. ${y} is proportional to ${x}. When ${x} is 4, ${y} is 20. What is ${y} when ${x} is 7?`, line: `${x} = 4, ${y} = 20`, clear: 'more', pic: pic(170, table([[4, 20, 5, 9], [7, 35, 5, 10]], 9, 10, true)) },
    { ask: `First find ${k}. Divide ${y} by ${x}.`, say: `20 ÷ 4 is 5. So ${y} is always 5 times ${x}.`, line: '20 ÷ 4 = <b>5</b>', miss: [[.2, `That is ${x} ÷ ${y}. Divide ${y} by ${x}.`], [16, 'That is 20 − 4. Divide.']] },
    { ask: `${y} is always 5 times ${x}. What is ${y} when ${x} is 7?`, say: '5 × 7 is 35.', line: `${y} = 5 × 7 = <b>35</b>`, miss: [[23, `That adds 3, because ${x} grew by 3. But ${y} is 5 times ${x}.`], [12, `That is 5 + 7. ${y} is 5 times ${x}, so multiply.`]] },
  ],
  ineq: [
    { say: '2 is less than 3. On the number line, 2 is to the left of 3.', line: '<u>2 &lt; 3</u>',
      pic: pic(130, (({ at, draw }) => draw + dot(at(2), 82) + dot(at(3), 82, 'dot2') + G(S(2), line(`M${at(2)} 70Q${at(0)} 26 ${at(-2)} 70`, 'w1') + line(`M${at(3)} 70Q${at(0)} -14 ${at(-3)} 70`, 'w2') + dot(at(-2), 82) + dot(at(-3), 82, 'dot2')))(nline(-4, 4, 82))) },
    { say: 'Multiply both numbers by −1. They jump to the other side of 0.' },
    { say: 'Now −2 is to the right of −3. So −2 is the bigger one, and the sign has to flip.', line: '<b>−2 &gt; −3</b>' },
    { say: 'Now use it. To get x alone here, divide both sides by 2.', line: `<u>2${x}</u> &lt; <u>10</u>`, clear: true, pic: side(5, false, 5) },
    { say: '2 is positive. Nothing jumps across 0, so the sign stays. 10 ÷ 2 is 5, so every number below 5 works.', line: `<b>${x}</b> &lt; <b>5</b>` },
    { say: 'This one looks almost the same. But now you divide both sides by −2.', line: `<u>−2${x}</u> <u>&lt;</u> <u>10</u>`, clear: true, pic: side(-5, true, 9, 0) },
    { say: `Only ${x} is left on the left side. The sign has to wait.`, line: `<b>${x}</b> <b>?</b> <u><b>10 ÷ (−2)</b></u>` },
    { ask: 'What does 10 ÷ (−2) turn into?', say: '10 ÷ (−2) is −5. The sign comes next.', line: `${x} <u>?</u> <b>−5</b>`, miss: [[5, 'One number is negative and one is positive. So the answer is negative.'], [-20, 'That is 10 × (−2). Here 10 is divided.']] },
    { say: '−2 is negative. Both sides jump across 0, so the sign flips. Every number above −5 works.', line: `${x} <b>&gt;</b> −5` },
    { say: 'Check with 0. It is more than −5, so it should work. −2 × 0 is 0, and 0 is less than 10. Yes.', line: '−2 × 0 = <b>0</b>, and 0 &lt; 10' },
    { say: 'Now you do the work. Divide both sides by −4.', line: `<u>−4${x}</u> <u>&gt;</u> <u>8</u>`, clear: 'more', pic: side(-2, false, 14, -5) },
    { say: `Only ${x} is left on the left side. The sign has to wait.`, line: `<b>${x}</b> <b>?</b> <u><b>8 ÷ (−4)</b></u>` },
    { ask: 'What does 8 ÷ (−4) turn into?', say: '8 ÷ (−4) is −2. The sign comes next.', line: `${x} <u>?</u> <b>−2</b>`, miss: [[2, 'One number is negative and one is positive. So the answer is negative.'], [-32, 'That is 8 × (−4). Here 8 is divided.']] },
    { say: '−4 is negative, so the sign flips. Every number below −2 works.', line: `${x} <b>&lt;</b> −2` },
    { ask: 'Check with −5. It is less than −2, so it should work. What is −4 × (−5)?', say: 'It is 20, and 20 is more than 8. So −5 works.', line: '−4 × (−5) = <b>20</b>', miss: [[-20, 'Both numbers are negative. So the answer is positive.'], [-9, 'That is −4 + (−5). These two are multiplied.']] },
  ],
  compl: [
    { say: 'This is a right angle, like the corner of a book. It is 90°.', line: 'right angle = 90°',
      pic: pic(186, G(S(1, 1), line('M100 138h24v24', 'w0') + say(158, 122, '90°', 'big')) + corner([[0, 35, 'k1', '35°', S(2)], [35, 90, 'k2', '?', S(2, 2)], [35, 90, 'k2', '55°', S(3)]], S(2))) },
    { say: 'Draw a line from the corner. It cuts the 90° into two angles. One is 35°.' },
    { ask: 'Together they are still 90°. How big is the other one?', say: 'Take 35 away from 90. That leaves 55°.', line: '90 − 35 = <b>55°</b>', miss: [[35, 'That is the one you know. Take it away from 90°.'], [145, 'That is 180 − 35. A right angle is 90°.'], [65, 'Check it: 35 and 65 make 100, not 90.']] },
    { say: 'Two angles that add up to 90° are called <b>complementary</b>. Think C for corner.', line: '35 + 55 = <b>90</b>' },
    { say: 'Now you do the work. Three angles make a right angle. Two of them are 20° and 45°.', line: '20° + 45° + ? = 90°', clear: 'more',
      pic: pic(186, corner([[0, 20, 'k1', '20°', S(5)], [20, 65, 'k0', '45°', S(5)], [65, 90, 'k2', '?', S(5, 6)], [65, 90, 'k2', '25°', S(7)]])) },
    { ask: 'How big are the two together?', say: '20 and 45 make 65.', line: '20 + 45 = <b>65°</b>' },
    { ask: 'All three make 90°. How big is the third angle?', say: 'Take 65 away from 90. That leaves 25°.', line: '90 − 65 = <b>25°</b>', miss: [[115, 'That is 180 − 65. A right angle is 90°.'], [70, 'That takes away only the 20°. Take away the 45° too.'], [45, 'That takes away only the 45°. Take away the 20° too.'], [35, 'Check it: 65 and 35 make 100, not 90.']] },
  ],
  similar: [
    { say: 'Here is a small triangle. Its sides are 2, 3 and 4 long.',
      pic: pic(150, tri(8, 112, 24, 'k1', ['2', '3', '4']) + tri(120, 112, 48, 'k2', ['', '', ''], S(2)) + tri(120, 112, 48, 'none', ['4', '', ''], S(3)) + tri(120, 112, 48, 'none', ['', '6', ''], S(4)) + tri(120, 112, 48, 'none', ['', '', '8'], S(5))
        + G(S(6), range(2).map(i => { const u = 24 + 24 * i, x0 = 8 + 112 * i; return arc(x0, 112, 13, 0, 46.6, 'w0') + arc(x0 + 4 * u, 112, 13, 151, 180, 'w0') + arc(x0 + 4 * u, 112, 17, 151, 180, 'w0'); }).join(''))) },
    { say: 'Zoom in, so that it is 2 times as big. It looks the same, only bigger. The two are <b>similar</b>.' },
    { say: 'Every side is multiplied by 2. The side of 2 becomes 4.', line: '2 × 2 = <b>4</b>' },
    { say: 'The side of 3 becomes 6.', line: '3 × 2 = <b>6</b>' },
    { ask: 'How long does the side of 4 become?', say: '4 × 2 is 8.', line: '4 × 2 = <b>8</b>', miss: [[6, 'That is 4 + 2. Every side is multiplied by 2.']] },
    { say: 'The corners did not change. All the angles are the same as before.', line: 'same angles' },
    { ask: 'The number you multiply by is the <b>scale factor</b>. To find it, divide a new side by the old side. What is 8 ÷ 4?', say: 'The scale factor is 2.', line: '8 ÷ 4 = <b>2</b>', miss: [[4, 'That is 8 − 4. How many times as long is it?'], [.5, 'That is 4 ÷ 8. The new side goes first.']] },
    { say: 'Now you do the work. Zoom in on the same triangle. Now the side of 2 becomes 6.', line: '2 → 6', clear: 'more',
      pic: pic(150, tri(20, 112, 16, 'k1', ['2', '3', '4']) + tri(112, 112, 48, 'k2', ['6', '', '']) + tri(112, 112, 48, 'none', ['', '?', ''], S(8, 9)) + tri(112, 112, 48, 'none', ['', '', '?'], S(8, 10)) + tri(112, 112, 48, 'none', ['', '9', ''], S(10)) + tri(112, 112, 48, 'none', ['', '', '12'], S(11))) },
    { ask: 'What is the scale factor? Divide the new side by the old side.', say: '6 ÷ 2 is 3. So every side is multiplied by 3.', line: '6 ÷ 2 = <b>3</b>', miss: [[4, 'That is 6 − 2. How many times as long is it?']] },
    { ask: 'How long does the side of 3 become?', say: '3 × 3 is 9.', line: '3 × 3 = <b>9</b>', miss: [[7, 'That adds 4. Every side is multiplied by 3.'], [6, 'That is 3 + 3. Every side is multiplied by 3.']] },
    { ask: 'How long does the side of 4 become?', say: '4 × 3 is 12.', line: '4 × 3 = <b>12</b>', miss: [[8, 'That adds 4. Every side is multiplied by 3.'], [7, 'That is 4 + 3. Every side is multiplied by 3.']] },
  ],
};
