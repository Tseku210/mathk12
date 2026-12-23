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

// The numbers below 5 or above −5. They show one step after `first`, and 0 one step later.
const side = (end: 5 | -5, first: number) => pic(130, (({ at, draw }) => draw + G(S(first + 1), end > 0 ? line(`M${at(5)} 72H10m12 -9l-12 9l12 9`, 'w1 w9') : line(`M${at(-5)} 72H310m-12 -9l12 9l-12 9`, 'w1 w9')) + (end < 0 ? G(S(first + 2), dot(at(0), 72, 'good', 8) + say(at(0), 46, 'yes', 'good')) : '') + dot(at(end), 72, 'open', 9, S(first + 1)))(nline(-7, 7, 72, { x: 30, w: 260, show: n => !n || Math.abs(n) === 5 })));

// Two fractions with an X between them.
const across = (...[a, b, c, d]: (string | number)[]) => { const t = (s: string | number, k: string) => `<tspan class="${k}">${s}</tspan>`; return pic(166, line('M110 58L214 112', 'w1') + line('M214 58L110 112', 'w2') + big(86, 80, over(0, 0, t(a, 't1'), t(b, 't2'))) + big(236, 80, over(0, 0, t(c, 't2'), t(d, 't1')))); };

// A bar of money, in parts. The first `on` are blue.
const parts = (y0: number, total: number, on: number, label: string, w = 46, a = '') => G(a, each(total, i => box(20 + w * i, y0, w, 44, i < on ? 'k1' : 'k0') + say(20 + w * i + w / 2, y0 + 29, label)));

/** A triangle whose sides are 2, 3 and 4, u long each. (x0, y0) is its left corner. */
const tri = (x0: number, y0: number, u: number, cls: string, names: string[], a = '') => { const top: Point = [x0 + 1.375 * u, y0 - 1.452 * u]; return G(a, shape([[x0, y0], [x0 + 4 * u, y0], top], cls) + say(x0 + .5 * u - 13, y0 - .8 * u, names[0]) + say(x0 + 2.75 * u + 13, y0 - .85 * u, names[1]) + say(x0 + 2 * u, y0 + 24, names[2])); };

// The table of a proportional relationship. ys: from which step each y ÷ x shows.
const table = (cols: [number, number, number][]) => ['x', 'y', 'y ÷ x'].map((s, r) => say(44, 44 + 48 * r, s.replace(/[xy]/g, '<tspan class="v">$&</tspan>'), r === 2 ? 't1' : '', r === 2 ? S(2) : '')).join('') + line('M84 14V158M12 60H308', 'thin2') + line('M12 108H308', 'thin2', S(2))
  + cols.map(([a, b, step], i) => { const cx = 112 + 56 * i, last = i === 3; return G(last ? S(7) : '', say(cx, 44, a, last ? 't2' : '') + say(cx, 92, b, last ? 't2' : '')) + say(cx, 140, 3, 't1', S(step)); }).join('');

export const GRADE7: Record<string, Stop[]> = {
  sum1n: [
    { say: 'Add 1 + 2 + 3 + 4 + 5. Draw it as rows of dots: 1, then 2, up to 5.', line: '1 + 2 + 3 + 4 + 5',
    pic: pic(176, each(5, r => dots(r + 1, 6, 40, 24 + 30 * r, 'dot1', 30, 11)) + G(S(2), G(M({ 2: 'translateX(76px)', 3: 'none' }), each(5, r => dots(5 - r, 6, 40 + 30 * (r + 1), 24 + 30 * r, 'dot2', 30, 11))))
    + G(S(4, 4), box(24, 128, 182, 32, 'none ring1', 'rx="16"') + say(222, 150, '5 + 1', 'st')) + G(S(5, 5), say(210, 92, '5 rows', 'st') + say(115, 174, '6 in each row')) + G(S(6), line('M57 7V37H87V67H117V97H147V127H177V157', 'w0 w9'))) },
    { say: 'Make a copy of the dots and turn it upside down.' },
    { say: 'Push the two together. They fit, and make a full block.' },
    { say: 'The last row has 5 blue dots and 1 more. That is 6, the number after 5. Every row is just as long.', line: '5 + 1 = <b>6</b>' },
    { say: 'The block has 5 rows, and 6 dots in each row. So multiply.', line: '5 × 6 = <b>30</b>' },
    { say: 'But we only want the blue dots. They are half of the block.', line: '30 ÷ 2 = <b>15</b>' },
    { say: 'It works for any last number. Add 1 to 100. The last number is 100, and the next one is 101.', line: '100 × 101 = <b>10,100</b>', clear: true,
    pic: pic(176, box(70, 12, 136, 130, 'k2') + line(`M70 12${each(20, r => `H${px(70 + 136 * (r + 1) / 21)}V${px(12 + 6.5 * (r + 1))}`)}H70Z`, 'k1') + G(S(7, 8), say(216, 82, '100 rows', 'st') + say(138, 167, '101 in each row')) + G(S(9), say(216, 82, '<tspan class="v">n</tspan> rows', 'st') + say(138, 167, '<tspan class="v">n</tspan> + 1 in each row'))) },
    { say: 'We only want the blue half. So divide by 2.', line: '10,100 ÷ 2 = <b>5,050</b>' },
    { say: 'Call the last number <i>n</i>. Then the next one is <i>n</i> + 1. Multiply them, then halve.', line: `${F('<i>n</i> × (<i>n</i> + 1)', 2)}` },
  ],
  sumodd: [
    { say: 'Odd numbers are 1, 3, 5, 7 and so on. Start with 1 dot.', line: '1',
    pic: pic(170, each(4, r => each(4, c => dot(94 + 36 * c, 26 + 36 * r, Math.max(r, c) % 2 ? 'dot2' : 'dot1', 13, S(Math.max(r, c) + 1))))
    + G(S(5, 5), dot(94, 134, 'none ring1', 17) + dot(202, 26, 'none ring1', 17)) + G(S(6), say(60, 87, '4', 'big') + say(148, 168, '4', 'big'))) },
    { say: 'Wrap 3 more dots around it. Now it is a square, 2 by 2.', line: '1 + 3 = <b>4</b>' },
    { say: 'Wrap 5 more around it. Now it is 3 by 3.', line: '1 + 3 + 5 = <b>9</b>' },
    { say: 'Wrap 7 more around it. Now it is 4 by 4.', line: '1 + 3 + 5 + 7 = <b>16</b>' },
    { say: 'Each wrap is 2 dots longer, 1 at each end. Odd numbers grow by 2 too. So they always fit.' },
    { say: 'We added 4 odd numbers and got a square with 4 on each side. So just do 4 × 4.', line: '4 × 4 = <b>16</b>' },
    { say: 'The first 10 odd numbers make a square with 10 on each side.', line: '10 × 10 = <b>100</b>', clear: true,
    pic: pic(170, each(10, r => each(10, c => dot(82 + 14 * c, 14 + 14 * r, Math.max(r, c) % 2 ? 'dot2' : 'dot1', 5.5))) + ['10', '<tspan class="v">n</tspan>'].map((s, i) => G(i ? S(8) : S(7, 7), say(54, 86, s, 'big') + say(145, 168, s, 'big'))).join('')) },
    { say: 'Say there are <i>n</i> odd numbers. Then the square has <i>n</i> on each side.', line: `<i>n</i> × <i>n</i> = ${X('<i>n</i>', 2)}` },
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
    { say: '6 × 2 turns into 12.', line: `<u>${x} × 3</u> = <u><b>12</b></u>` },
    { say: 'To get x alone, divide both sides by 3.', line: `<b>${x}</b> = <u><b>12 ÷ 3</b></u>` },
    { say: '12 ÷ 3 turns into 4. So x is 4.', line: `${x} = <b>4</b>` },
    { say: 'Check it. Fill 4 of the 6 parts. The two bars match.', line: `${F(4, 6)} = ${F(2, 3)}`, clear: true,
    pic: pic(166, bar(16, 3, 2, { x: 80, w: 220, h: 44 }) + bar(92, 6, 4, { x: 80, w: 220, h: 44 }) + over(44, 38, 2, 3) + over(44, 114, 4, 6) + line('M226.7 8V146', 'w2 dash')) },
    { say: 'This works for any two equal fractions. Put <i>a</i> for x, <i>b</i> for 6, <i>c</i> for 2 and <i>d</i> for 3.', line: '<span class="c1"><i>a</i> × <i>d</i></span> = <span class="c2"><i>b</i> × <i>c</i></span>', clear: true,
    pic: across(...['a', 'b', 'c', 'd'].map(s => `<tspan class="v">${s}</tspan>`)) },
  ],
  pchange: [
    { say: 'A price goes from $40 to $50. What percent did it go up?', line: '$40 → $50',
    pic: pic(170, say(20, 22, 'old price: $40', 'st sm') + parts(30, 4, 4, '$10') + say(20, 104, 'new price: $50', 'st sm') + parts(112, 5, 4, '$10') + G(S(2), box(204, 112, 46, 44, 'k2') + say(227, 141, '$10') + say(290, 141, '+ $10', 't2'))) },
    { say: 'First find the <b>change</b>. It is new minus old. The price went up by $10.', line: '50 − 40 = <b>10</b>' },
    { say: 'Compare the change with the <b>old</b> price, where it started. It is one 10 out of four 10s. So divide.', line: '10 ÷ 40 = <b>0.25</b>' },
    { say: 'Multiply by 100% to write it as a percent. The price went up 25%.', line: '0.25 × 100% = <b>25%</b>' },
    { say: 'Now it goes back from $50 to $40. New minus old is −10. The minus means it went down.', line: '40 − 50 = <b>−10</b>', clear: true,
    pic: pic(170, say(20, 22, 'old price: $50', 'st sm') + parts(30, 5, 5, '$10') + say(20, 104, 'new price: $40', 'st sm') + parts(112, 4, 4, '$10') + box(204, 112, 46, 44, 'gone') + say(290, 141, '− $10', 't2')) },
    { say: 'Divide by the old price again. Now that is $50. The change is one 10 out of five 10s.', line: '−10 ÷ 50 = <b>−0.2</b>' },
    { say: 'So the price went down 20%. We call that a 20% decrease. “Decrease” already says down.', line: '−0.2 × 100% = <b>−20%</b>' },
  ],
  pmult: [
    { say: 'A shirt costs $45. The whole price is 100%. Cut it into 5 equal parts. Each part is 20%, or $9.', line: '100% of the price: $45',
    pic: pic(140, parts(44, 5, 5, '$9', 46, S(1, 4)) + say(135, 32, '100%', '', S(1, 1)) + G(S(2, 4), box(204, 44, 46, 44, 'gone') + say(112, 32, '80%', 't1') + say(227, 32, '20%', 't2') + slash(227, 66, 22)) + say(112, 116, '$36', 'big t1', S(4, 4))
    + G(S(5), parts(44, 5, 5, '$9') + box(250, 44, 46, 44, 'k2') + say(273, 73, '$9') + say(135, 32, '100%', 't1') + say(273, 32, '20%', 't2')) + say(158, 120, '$54', 'big t1', S(7))) },
    { say: 'It is 20% off. Take one part away. You pay the other 80%.', line: '100% − 20% = <b>80%</b>' },
    { say: '80% means 80 out of 100. As a decimal that is 0.8.', line: '80% = <b>0.8</b>' },
    { say: 'So multiply the price by 0.8. That is the same as 4 parts of $9.', line: '0.8 × 45 = <b>$36</b>' },
    { say: 'What if the price goes up 20%? Add one part. Now it is 120%.', line: '100% + 20% = <b>120%</b>', clear: true },
    { say: '120% means 120 out of 100. As a decimal that is 1.2.', line: '120% = <b>1.2</b>' },
    { say: 'Multiply the price by 1.2. That is the same as 6 parts of $9.', line: '1.2 × 45 = <b>$54</b>' },
    { say: 'See how 1.2 is made. The whole price, 100%, is 1. The extra 20% is 20 out of 100.', line: `1 + ${F(20, 100)} = <b>1.2</b>`, clear: true,
    pic: pic(140, box(20, 16, 230, 44, 'k1') + say(135, 45, '100% = 1') + box(250, 16, 46, 44, 'k2') + G(S(9), box(20, 82, 184, 44, 'k1') + box(204, 82, 46, 44, 'gone')) + say(112, 111, '80%', '', S(9, 9))
    + ['20%', '<tspan class="v">p</tspan>%'].map((s, i) => say(273, 45, s, '', i ? S(10) : S(8, 9)) + say(227, 111, s, '', i ? S(10) : S(9, 9))).join('')) },
    { say: 'For 20% off, take the 20 out of 100 away from 1.', line: `1 − ${F(20, 100)} = <b>0.8</b>` },
    { say: 'For any other percent, put that number in place of the 20. We call it <i>p</i>.', line: `1 + ${F('<i>p</i>', 100)} &nbsp;or&nbsp; 1 − ${F('<i>p</i>', 100)}` },
  ],
  interest: [
    { say: 'You put $200 in a bank. This money is called the <b>principal</b>.', line: 'principal = $200',
    pic: pic(170, each(2, i => box(60 + 106 * i, 20, 94, 50, 'k1', 'rx="8"') + say(107 + 106 * i, 52, '$100', 'big2') + say(107 + 106 * i, 96, '+ $5', 't2', S(3, 3)))
    + each(3, i => G(S(4 + i), box(20 + 98 * i, 100, 84, 60, 'k2', 'rx="8"') + say(62 + 98 * i, 124, `year ${i + 1}`, 'sm') + say(62 + 98 * i, 150, '$10', 'big2 t2')))) },
    { say: 'Each year the bank pays you 5% of it. This is called the <b>yearly rate</b>.', line: 'yearly rate = 5%' },
    { say: '5% is 0.05. It means $5 for every $100. You have two hundreds, so you get $10.', line: '200 × 0.05 = <b>$10</b> a year' },
    { say: 'After 1 year you have earned $10. This extra money is called <b>interest</b>.' },
    { say: 'Simple interest always uses the $200 from the start. So year 2 pays $10 again. That makes $20.' },
    { say: 'The third year pays $10 too. That is $30 in 3 years.', line: '10 × 3 = <b>$30</b>' },
    { say: 'Put it on one line: principal × yearly rate × years.', line: '200 × 0.05 × 3 = <b>$30</b>', clear: true },
    { say: '<i>I</i> is the interest and <i>P</i> is the principal. <i>r</i> is the yearly rate, and <i>t</i> is the time in years.', line: '<i>I</i> = <i>P</i> × <i>r</i> × <i>t</i> = <i>Prt</i>' },
  ],
  scale: [
    { say: 'This rectangle is 2 long and 1 tall. It covers 2 squares, so its area is 2.', line: 'area = 2',
      pic: pic(170, G(S(2, 3), box(76, 20, 228, 114, 'gone')) + G(S(3), each(3, c => box(76 + 76 * c, 96, 76, 38, 'k1'))) + G(S(4), each(2, r => each(3, c => box(76 + 76 * c, 20 + 38 * r, 76, 38, 'k1')))) + grid(76, 96, 2, 1, 38, 'k1 hi')
        + G(S(1, 1), say(114, 158, '2') + say(60, 122, '1')) + G(S(2), say(190, 158, '2 × 3 = 6') + say(70, 84, '1 × 3 = 3', 'end sm'))) },
    { say: `Multiply every side by 3. This number is called ${k}.`, line: `${k} = 3` },
    { say: 'How many of the small rectangles fit now? 3 fit next to each other.' },
    { say: 'And 3 rows fit on top of each other. That is 9 copies.', line: '3 × 3 = <b>9</b> copies' },
    { say: 'Each copy has an area of 2. So the big area is 18.', line: '2 × 9 = <b>18</b>' },
    { say: `The shape grew in two directions, so the area is multiplied by ${k} two times. That is ${X(k, 2)}.`, line: `2 × ${X(3, 2)} = <b>18</b>` },
  ],
  suppl: [
    { say: 'Turn all the way around. That is a full turn, 360°.', line: 'full turn = 360°',
      pic: pic(200, G(S(1, 1), arc(...O, 62, 0, 180, 'k1') + arc(...O, 62, 180, 359.9, 'k1') + dot(...O, 'ink', 4) + say(160, 88, '360°', 'big')) + G(S(2), line('M20 100H300', 'w0')) + G(S(2, 2), arc(...O, 62, 0, 180, 'k1', '', true) + say(160, 82, '180°', 'big'))
        + G(S(3), angle(70, 180, 'k1', '110°', '', 48, 24) + ray(70, 96) + dot(...O, 'ink', 4)) + G(S(3, 3), angle(0, 70, 'k2', '?', '', 48, 20)) + G(S(4), angle(0, 70, 'k2', '70°', '', 48, 24))) },
    { say: 'Turn only half way. Now you face the other way, and it makes a straight line. Half of 360 is 180.', line: '360 ÷ 2 = <b>180</b>' },
    { say: 'Draw a line up from the middle. It cuts the 180° into two angles. One is 110°.' },
    { say: 'The two angles still make 180° together. So take 110 away from 180.', line: '180 − 110 = <b>70°</b>' },
    { say: 'Two angles that add up to 180° are called <b>supplementary</b>.', line: '110 + 70 = <b>180</b>' },
  ],
  vert: [
    { say: 'Two lines cross. They make four angles. One of them is 40°.',
      pic: pic(200, G(S(1, 1), angle(-20, 20, 'k1', '40°')) + G(S(2, 2), angle(20, 160, 'k2', '140°', '', 44, 24) + angle(-20, 20, 'k1', '40°')) + G(S(3, 3), angle(20, 160, 'k2', '140°', '', 44, 24) + angle(160, 200, 'k1', '40°'))
        + G(S(4), angle(-20, 20, 'k1', '40°') + angle(160, 200, 'k1', '40°')) + G(S(5), angle(20, 160, 'k2', '140°', '', 44, 24) + angle(200, 340, 'k2', '140°', '', 44, 24)) + [20, 160, 200, 340].map(d => ray(d, 146)).join('') + G(S(2, 2), ray(-20, 146, 'w1 w9') + ray(160, 146, 'w1 w9')) + G(S(3, 3), ray(20, 146, 'w1 w9') + ray(200, 146, 'w1 w9'))) },
    { say: 'The 40° angle and the one next to it make this blue straight line. So they add up to 180°.', line: '180 − 40 = <b>140°</b>' },
    { say: 'Now look at the other line. The 140° angle and the next one make a straight line too.', line: '180 − 140 = <b>40°</b>' },
    { say: 'So the two angles across from each other are equal. They are called <b>vertical angles</b>.', line: '40° = 40°' },
    { say: 'The other two are across from each other too. They are both 140°.', line: '140° = 140°' },
  ],
  prob: [
    { say: 'Roll a die. It can land on 6 numbers. Each one is an <b>outcome</b>, and all are just as likely.', line: '6 outcomes',
    pic: pic(140, each(6, i => box(12 + 51 * i, 41, 41, 41, 'k0', 'rx="9"') + box(12 + 51 * i, 41, 41, 41, 'k1 hi', `rx="9" ${S(i > 3 ? 2 : 99)}`) + say(32.5 + 51 * i, 69, i + 1)) + say(262, 114, 'more than 4', 'sm t1', S(2)) + G(S(5), each(3, i => box(10 + 102 * i, 36, 96, 51, 'none ring2', 'rx="13"')))) },
    { say: 'You want more than 4. Only 5 and 6 are more than 4. That is 2 outcomes.', line: '2 outcomes you want' },
    { say: 'Make a fraction. Put the outcomes you want on top, and all the outcomes on the bottom.', line: `${F(2, 6)}`, clear: true },
    { say: 'This is the <b>probability</b>, or the chance, of more than 4. Expect it in about 2 of every 6 rolls.', line: `<b>chance =</b> <u>${F(2, 6)}</u>` },
    { say: 'Make pairs. There are 3 pairs, and 1 of them is what you want. So 2 out of 6 is the same as 1 out of 3.', line: `chance = <b>${F(1, 3)}</b>` },
  ],
  comp: [
    { say: 'The chance of rain is 30%. Think of 10 days like this one. Expect rain on 3 of them.', line: 'rain: 30%', pic: pic(160, each(10, i => { const dx = 20 + 58 * (i % 5), dy = 14 + 74 * Math.floor(i / 5); return i < 3 ? box(dx, dy, 48, 58, 'k1 hi', 'rx="9"') + say(dx + 24, dy + 35, 'rain', 'sm') : box(dx, dy, 48, 58, 'k0', 'rx="9"') + G(S(2), box(dx, dy, 48, 58, 'k2', 'rx="9"') + say(dx + 24, dy + 35, 'dry', 'sm')); })) },
    { say: 'On all the other days it stays dry. That is 7 days out of 10.', line: 'dry: 70%' },
    { say: 'It rains or it doesn’t. There is nothing else. So the two chances always make 100% together.', line: '100% − 30% = <b>70%</b>' },
    { say: 'You can write chances as decimals too. Then 30% is 0.3, and 100% is 1.', line: '1 − 0.3 = <b>0.7</b>' },
    { say: 'Call the chance that it happens <i>P</i>. Here <i>P</i> is 0.3. Take it away from 1.', line: '1 − <i>P</i>' },
  ],
  indep: [
    { say: 'Flip two coins. Each flip is an <b>event</b>. One does not change the other, so they are <b>independent</b>.',
    pic: pic(190, each(2, i => dot(100 + 120 * i, 96, i ? 'k2' : 'k1', 42) + say(100 + 120 * i, 104, i ? '2nd' : '1st'))) },
    { say: 'What is the chance of heads on both? The first coin is heads half of the time.', line: `1st is heads: ${F(1, 2)}`,
    pic: pic(190, box(100, 34, 144, 144, 'k0') + box(100, 34, 72, 144, 'k1') + G(S(3), box(100, 34, 72, 72, 'k1 hi') + box(172, 34, 72, 72, 'k2') + say(78, 77, 'heads', 'sm t2', 'style="text-anchor:end;transform:translateX(12px)"') + say(90, 149, 'tails', 'sm end')) + say(136, 24, 'heads', 'sm t1') + say(208, 24, 'tails', 'sm')
    + G(S(4), say(136, 77, '1 of 4') + box(100, 34, 72, 72, 'none ring1')) + line('M172 34V178', 'w0') + line('M100 106H244', 'w0', S(3))) },
    { say: 'In half of those times, the second coin is heads too. So cut the box in half again.', line: `2nd is heads: ${F(1, 2)}` },
    { say: 'Both are heads only in the dark box. It is half of a half, so multiply. That is 1 box out of 4.', line: `${F(1, 2)} × ${F(1, 2)} = <b>${F(1, 4)}</b>` },
    { say: 'Flip a third coin too. After two heads, it is heads half of the time. So multiply by a half again.', line: `${F(1, 2)} × ${F(1, 2)} × ${F(1, 2)} = <b>${F(1, 8)}</b>`, clear: true,
    pic: pic(190, each(8, i => box(36 + 62 * (i % 4), 20 + 54 * Math.floor(i / 4), 62, 54, i ? 'k0' : 'k1 hi') + say(67 + 62 * (i % 4), 53 + 54 * Math.floor(i / 4), [4, 2, 1].map(b => i & b ? 'T' : 'H').join(''))) + say(160, 154, 'H is heads, T is tails', 'sm') + say(160, 180, '1 box out of 8', 't1')) },
    { say: 'Now flip a coin and roll a die. Heads is 1 out of 2, and a 6 is 1 out of 6. Multiply them.', line: `${F(1, 2)} × ${F(1, 6)} = <b>${F(1, 12)}</b>`, clear: true,
    pic: pic(190, each(12, i => box(70 + 38 * (i % 6), 50 + 48 * Math.floor(i / 6), 38, 48, i === 5 ? 'k1 hi' : 'k0')) + each(6, i => say(89 + 38 * i, 40, i + 1, 'sm')) + say(62, 79, 'heads', 'sm end') + say(62, 127, 'tails', 'sm end') + say(184, 176, '1 box out of 12', 't1')) },
  ],
  ykx: [
    { say: `${x} notebooks cost ${y} dollars. 2 cost $6, 4 cost $12 and 5 cost $15.`, pic: pic(170, table([[2, 6, 2], [4, 12, 3], [5, 15, 3], [7, 21, 7]])) },
    { say: `Take the first pair. Divide ${y} by ${x}.`, line: '6 ÷ 2 = <b>3</b>' },
    { say: 'Do the same with the other pairs. It is 3 every time.', line: '12 ÷ 4 = <b>3</b>, 15 ÷ 5 = <b>3</b>' },
    { say: `When this number is the same for every pair, ${x} and ${y} are <b>proportional</b>.` },
    { say: `The number is called ${k}. You find it when you divide ${y} by ${x}.`, line: `${k} = ${F(y, x)} = 3` },
    { say: `So ${y} is always ${k} times ${x}. Here that is 3 times ${x}. We write 3${x}.`, line: `${y} = 3${x}` },
    { say: `Now you can find any pair. When ${x} is 7, ${y} is 3 × 7.`, line: `${y} = 3 × 7 = <b>21</b>` },
  ],
  ineq: [
    { say: '2 is less than 3. On the number line, 2 is to the left of 3.', line: '<u>2 &lt; 3</u>',
      pic: pic(130, (({ at, draw }) => draw + dot(at(2), 82) + dot(at(3), 82, 'dot2') + G(S(2), line(`M${at(2)} 70Q${at(0)} 26 ${at(-2)} 70`, 'w1') + line(`M${at(3)} 70Q${at(0)} -14 ${at(-3)} 70`, 'w2') + dot(at(-2), 82) + dot(at(-3), 82, 'dot2')))(nline(-4, 4, 82))) },
    { say: 'Multiply both numbers by −1. They jump to the other side of 0.' },
    { say: 'Now −2 is to the right of −3. So −2 is the bigger one, and the sign has to flip.', line: '<b>−2 &gt; −3</b>' },
    { say: 'Now use it. To get x alone here, divide both sides by 2.', line: `<u>2${x}</u> &lt; <u>10</u>`, clear: true, pic: side(5, 4) },
    { say: '2 is positive. Nothing jumps across 0, so the sign stays. 10 ÷ 2 is 5, so every number below 5 works.', line: `<b>${x}</b> &lt; <b>5</b>` },
    { say: 'This one looks almost the same. But now you divide both sides by −2.', line: `<u>−2${x}</u> <u>&lt;</u> <u>10</u>`, clear: true, pic: side(-5, 7) },
    { say: 'Divide both sides. Only x is left, and 10 ÷ (−2) is −5. The sign comes next.', line: `<b>${x}</b> <b><u>?</u></b> <b>−5</b>` },
    { say: '−2 is negative. Both sides jump across 0, so the sign flips. Every number above −5 works.', line: `${x} <b>&gt;</b> −5` },
    { say: 'Check with 0. It is more than −5, so it should work. −2 × 0 is 0, and 0 is less than 10. Yes.', line: '−2 × 0 = <b>0</b>, and 0 &lt; 10' },
  ],
  compl: [
    { say: 'This is a right angle, like the corner of a book. It is 90°.', line: 'right angle = 90°',
      pic: pic(186, ((c: Point) => { const wedge = (a: number, b: number, cls: string, s: string, at: string) => { const [lx, ly] = polar(...c, 86, (a + b) / 2); return G(at, arc(...c, 62, a, b, cls, '', true) + say(lx, ly + 7, s)); };
        return line(`M100 14V162H250`, 'w0 w9') + G(S(1, 1), line('M100 138h24v24', 'w0') + say(158, 122, '90°', 'big')) + wedge(0, 35, 'k1', '35°', S(2)) + wedge(35, 90, 'k2', '?', S(2, 2)) + wedge(35, 90, 'k2', '55°', S(3)) + line(`M${c.join(' ')}L${polar(...c, 150, 35).join(' ')}`, 'w0', S(2)); })([100, 162])) },
    { say: 'Draw a line from the corner. It cuts the 90° into two angles. One is 35°.' },
    { say: 'Together they are still 90°. So take 35 away from 90.', line: '90 − 35 = <b>55°</b>' },
    { say: 'Two angles that add up to 90° are called <b>complementary</b>. Think C for corner.', line: '35 + 55 = <b>90</b>' },
  ],
  similar: [
    { say: 'Here is a small triangle. Its sides are 2, 3 and 4 long.',
      pic: pic(150, tri(8, 112, 24, 'k1', ['2', '3', '4']) + tri(120, 112, 48, 'k2', ['', '', ''], S(2)) + tri(120, 112, 48, 'none', ['4', '', ''], S(3)) + tri(120, 112, 48, 'none', ['', '6', '8'], S(4))
        + G(S(5), range(2).map(i => { const u = 24 + 24 * i, x0 = 8 + 112 * i; return arc(x0, 112, 13, 0, 46.6, 'w0') + arc(x0 + 4 * u, 112, 13, 151, 180, 'w0') + arc(x0 + 4 * u, 112, 17, 151, 180, 'w0'); }).join(''))) },
    { say: 'Zoom in, so that it is 2 times as big. It looks the same, only bigger. The two are <b>similar</b>.' },
    { say: 'Every side is multiplied by 2. The side of 2 becomes 4.', line: '2 × 2 = <b>4</b>' },
    { say: 'The side of 3 becomes 6, and the side of 4 becomes 8.', line: '3 × 2 = <b>6</b>, 4 × 2 = <b>8</b>' },
    { say: 'The corners did not change. All the angles are the same as before.', line: 'same angles' },
    { say: 'The number you multiply by is the <b>scale factor</b>. To find it, divide a new side by the old side.', line: '8 ÷ 4 = <b>2</b>' },
  ],
};
