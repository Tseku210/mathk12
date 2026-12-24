import { G, box, dot, each, grid, hop, line, nline, pow, px, say, shape } from '../draw';
import type { Point } from '../draw';
import { F, X } from '../helpers';
import type { Html } from '../types';
import { M, S, pic } from '../walk';
import type { Stop } from '../types';

const x = '<i>x</i>', y = '<i>y</i>', m = '<i>m</i>', a = '<i>a</i>', b = '<i>b</i>', cc = '<i>c</i>', d = '<i>d</i>', n = '<i>n</i>', rr = '<i>r</i>', t = '<i>t</i>', ix = '<tspan class="v">x</tspan>';

// x² − 49 and 7² − 3²: a square of A by A. A corner of B by B is cut out of it, and the piece that is left at the bottom turns to the side.
const A = 119, B = 51, D = A - B, QX = 84, QY = 30;
const L: Point[] = [[QX, QY], [QX + A, QY], [QX + A, QY + D], [QX + D, QY + D], [QX + D, QY + A], [QX, QY + A]];
const cutOut = (cut: number, piece: number, turn: number, corner: Html) => box(QX + D, QY + D, B, B, 'gone', S(cut, turn - 1)) + say(QX + D + B / 2, QY + D + B / 2 + 7, corner, '', S(cut, turn - 1)) + shape(L, 'k1', S(cut, piece - 1)) + box(QX, QY, A, D, 'k1', S(piece))
  + G(`transform="translate(${QX + D / 2} ${QY + D + B / 2})"`, G(M({ [turn]: `translate(${A + B / 2 - D / 2}px,${-D / 2 - B / 2}px) rotate(90deg)` }), box(-D / 2, -B / 2, D, B, 'k1 hi', S(piece))));
const above = (s: Html, a: string, w = A) => say(QX + w / 2, QY - 9, s, '', a), beside = (s: Html, a: string, from = 0, h = A) => say(QX - 9, QY + from + h / 2 + 6, s, 'end', a);

/** A square whose sides are cut in two parts, a and b. at: the steps when the big part, the two strips and the corner get their areas. */
function square(big: number, small: number, [a, b]: Html[], areas: Html[], at: number[]) {
  const x0 = 168 - (big + small) / 2, y0 = 28, part = (px: number, py: number, w: number, h: number, i: number) => box(px, py, w, h, 'k0') + G(S(at[i]), box(px, py, w, h, i === 1 ? 'k2' : 'k1') + say(px + w / 2, py + h / 2 + 7, areas[i]));
  return pic(184, say(x0 + big / 2, 20, a) + say(x0 + big + small / 2, 20, b) + say(x0 - 9, y0 + big / 2 + 6, a, 'end') + say(x0 - 9, y0 + big + small / 2 + 6, b, 'end')
    + part(x0, y0, big, big, 0) + part(x0 + big, y0, small, big, 1) + part(x0, y0 + big, big, small, 1) + part(x0 + big, y0 + big, small, small, 2));
}

/** The graph of ax² + bx + c between two values of x. X and Y say where a number is in the picture. */
type At = (n: number) => number;
const parabola = ([a, b, c]: number[], from: number, to: number, X: At, Y: At, cls: string, attrs = '') => { const f = (n: number) => a * n * n + b * n + c; return line(`M${px(X(from))} ${px(Y(f(from)))}Q${px(X((from + to) / 2))} ${px(Y(f(from) + (2 * a * from + b) * (to - from) / 2))} ${px(X(to))} ${px(Y(f(to)))}`, cls, attrs); };

// The quadratic formula. Its letters turn into numbers at the steps in FILL.
const v = (s: string) => s.replace(/[a-z]/g, '<tspan class="v">$&</tspan>').replace(/[₁₂₃₄]/g, k => `<tspan dy=".25em" style="font-size:.7em">${'₀₁₂₃₄'.indexOf(k)}</tspan><tspan dy="-.18em">\u200b</tspan>`);
const spot = (cx: number, y0: number, w: number, from: number, to: number, before: string, after: string) => say(cx, y0, v(before), 'big', S(3, from - 1)) + box(cx - w / 2, y0 - 26, w, 36, 'k1', `rx="7" ${S(from, from)}`) + say(cx, y0, after, 'big', S(from, to));
const formula = () => pic(150, say(26, 68, v('x ='), 'big') + line('M54 60H308', 'w0') + G(M({ 8: 'translateX(52px)' }), spot(80, 44, 44, 4, 11, '−b', '4') + say(122, 44, '±', 'big', S(3, 9)) + say(122, 44, '+', 'big t1', S(10, 10)) + say(122, 44, '−', 'big t1', S(11)))
  + line('M140 34l5 -3l8 18l11 -38H306', 'w0', S(3, 7)) + spot(182, 44, 35, 5, 6, 'b²', '16') + say(213, 44, '−', 'big', S(3, 6)) + spot(265, 44, 76, 6, 6, '4ac', '(−20)') + spot(232, 44, 60, 7, 7, '', '36') + spot(222, 44, 40, 8, 11, '', '6') + spot(181, 90, 44, 9, 11, '2a', '2')
  + ['a = 1', 'b = −4', 'c = −5'].map((s, i) => box(12 + 101 * i, 108, 94, 36, 'k0', 'rx="8"') + say(59 + 101 * i, 132, v(s), 'big2')).join(''));
const QX2: At = n => 160 + 27 * (n - 2), QY2: At = n => 66 - 8 * n;

// A line through (5, 1) with the slope 2, and one through (1, 4) with the slope −3.
const GX: At = n => 64 + 20 * n, GY: At = n => 168 - 20 * n, HX: At = n => 96 + 32 * n, HY: At = n => 114 - 15 * n;
const legs = (right: string, up: string, attrs: string) => G(attrs, say(GX(6.5), GY(1) + 17, v(right), 't1 halo') + say(GX(8) + 10, GY(4) + 6, v(up), 't2 st'));

// A line through (−1, 1) with the slope 2.
const JX: At = n => 122 + 32 * n, JY: At = n => 166 - 15 * n;

// A rectangle that is x + 4 by x + 3, the parabola 3x² − 12x + 5, and x² + 6x + 5 with its lowest point 4 below the line.
const VX: At = n => 160 + 50 * (n - 2), VY: At = n => 100 - 9 * n, WX: At = n => 160 + 34 * (n + 4), WY: At = n => 132 - 12 * n, CX: At = n => 160 + 30 * (n + 3), CY: At = n => 118 - 10 * n;

/** The curve of x² + 6x + 5. At the step `up` it moves up to x² + 6x + 9, and at the step `high` to x² + 6x + 13. */
const lifted = (up = 98, high = 99) => pic(168, line('M14 118H306', 'w0') + G(M({ 1: 'none', [up]: 'translateY(-40px)', [high]: 'translateY(-80px)' }), parabola([1, 6, 5], -7, 1, CX, CY, 'w1')) + G(S(1, up - 1), dot(CX(-5), 118, 'dot2', 7) + dot(CX(-1), 118, 'dot2', 7) + say(CX(-5) - 18, 142, '−5', 't2') + say(CX(-1) + 18, 142, '−1', 't2')) + G(S(up, high - 1), dot(CX(-3), 118, 'dot2', 7) + say(CX(-3), 144, '−3', 't2'))
  + ['5', '9', '13'].map((n, i) => say(160, 30, `${ix}² + 6${ix} + ${n}`, '', [S(1, up - 1), S(up, high - 1), S(high)][i])).join(''));

/** Money after some years, as a bar. It was `from` before, or it was `was` and lost some. */
const money = (now: number, year: number, label: string, change: string, from = now, was = now) => { const y0 = 8 + 48 * year, w = 1.6; return say(6, y0 + 25, year ? `year ${year}` : 'start', 'sm st') + box(62, y0, from * w, 38, 'k1') + (now > from ? box(62 + from * w, y0, (now - from) * w, 38, 'k2') : '') + (was > now ? box(62 + now * w, y0, (was - now) * w, 38, 'gone') : '') + say(62 + from * w / 2, y0 + 26, label, 'big2') + say(68 + Math.max(now, was) * w, y0 + 25, change, 'st t2'); };

/** A rectangle that is x + q long and x + p tall. from: the step when its parts get their areas. */
function factors(p: Html, q: Html, corner: Html, attrs = '', from = 1) {
  const x0 = 84, y0 = 28, at = (px: number, py: number, w: number, h: number, name: Html, k: string, a = '') => box(px, py, w, h, 'k0') + G(a, box(px, py, w, h, k) + say(px + w / 2, py + h / 2 + 7, name, 'halo'));
  return G(attrs, say(x0 + 48, 20, ix) + say(x0 + 124, 20, q, 't2') + say(x0 - 10, 82, ix, 'end') + say(x0 - 10, 154, p, 'end t1')
    + at(x0, y0, 96, 96, `${ix}²`, 'k0', S(from)) + at(x0 + 96, y0, 56, 96, q === '?' ? '' : q + ix, q === '?' ? 'k0' : 'k2', S(from)) + at(x0, y0 + 96, 96, 42, p === '?' ? '' : p + ix, p === '?' ? 'k0' : 'k1', S(from)) + at(x0 + 96, y0 + 96, 56, 42, corner, 'k0', S(from)));
}

/** The perfect squares in a row. At the step `at` the ones that go into n turn blue, and `big` is the biggest one. */
const squaresIn = (n: number, big: number, at: number) => pic(186, say(160, 40, 'perfect squares', 'mute') + [4, 9, 16, 25, 36, 49, 64].map((k, i) => box(9 + 44 * i, 62, 38, 44, 'k0', 'rx="8"') + (n % k ? '' : box(9 + 44 * i, 62, 38, 44, k === big ? 'k1 hi' : 'k1', `rx="8" ${S(at)}`)) + say(28 + 44 * i, 91, k)).join('') + say(204, 140, `${n} = ${big} · ${n / big}`, 't1', S(at)));

export const GRADE9: Record<string, Stop[]> = {
  rootprod: [
    { say: 'A square has an area of 50. Its side is called √50. It is a bit more than 7, because 7 × 7 is 49.', line: '<u>√50</u>',
      pic: pic(186, line('M95 32v-8h130v8', 'w0') + say(160, 17, '√50') + box(95, 52, 130, 130, 'k1', S(1, 2)) + say(160, 126, '50', 'big', S(1, 2)) + G(S(3), grid(95, 52, 5, 5, 26) + box(95, 52, 26, 26, 'k2', S(4)) + each(25, i => say(108 + 26 * (i % 5), 71 + 26 * Math.floor(i / 5), 2, 'sm')))
        + each(5, i => say(108 + 26 * i, 47, '√2', 'sm t2', S(i ? 5 : 4)))) },
    { say: '4, 9 and 25 are <b>perfect squares</b>: a whole number times itself. The biggest one that goes into 50 is 25.', line: '= <u><b>√(25 · 2)</b></u>' },
    { say: 'So cut the square into 25 small squares, 5 by 5. Each one has an area of 2.' },
    { say: 'Look at one small square. Its area is 2, so its side is √2.' },
    { say: '5 small sides make the big side, and 5 is √25. So the big root splits into √25 times √2.', line: '= <b><u>√25 ·</u> √2</b>' },
    { ask: 'What does √25 turn into?', say: '5 × 5 is 25, so √25 is 5. √2 stays as it is. 5√2 means 5 times √2.', line: '= <b>5</b>√2', miss: [[12.5, 'That is half of 25. A root asks which number times itself is 25.'], [25, 'Which number times itself is 25?']] },
    { say: 'Now √72. Which perfect squares go into 72?', line: '<u>√72</u>', clear: true,
      pic: squaresIn(72, 36, 8) },
    { say: '4, 9 and 36 do. Take the biggest one, 36.', line: '= <u><b>√(36 · 2)</b></u>' },
    { say: 'Give each number its own root.', line: '= <b><u>√36 ·</u> √2</b>' },
    { ask: 'What does √36 turn into?', say: '6 × 6 is 36, so √36 is 6. √2 stays.', line: '= <b>6</b>√2', miss: [[18, 'That is half of 36. A root asks which number times itself is 36.'], [36, 'Which number times itself is 36?']] },
    { say: `With letters, ${a} is the perfect square, and ${b} is what is left. Each gets its own root.`, line: `√(${a} · ${b}) = √${a} · √${b}`, clear: true },
    { say: 'Now you do the work. What is √48? Look for the biggest perfect square that goes into 48.', line: '√48', clear: 'more', pic: squaresIn(48, 16, 13) },
    { ask: '48 is that perfect square times 3. Which one is it?', say: '16 × 3 is 48. 4 goes into 48 too, but 16 is bigger.', line: '48 = <b>16</b> · 3', miss: [[4, '4 goes into 48, but there is a bigger one. 4 × 3 is only 12.'], [24, '24 is half of 48. It is not a perfect square.'], [9, '9 × 3 is only 27. Try a bigger one.'], [36, '36 × 3 is 108. That is too much.']] },
    { say: 'Give each number its own root.', line: '√48 = <u>√16 ·</u> √3', clear: true },
    { ask: 'What does √16 turn into?', say: '4 × 4 is 16, so √16 is 4. √48 is 4√3.', line: '√48 = <b>4</b>√3', miss: [[8, 'That is half of 16. A root asks which number times itself is 16.'], [16, 'Which number times itself is 16?']] },
  ],
  dos: [
    { say: 'What is 7² − 3²? 7² is a square that is 7 by 7.', line: '<u>7² − 3²</u>',
      pic: pic(178, box(QX, QY, A, A, 'k1', S(1, 1)) + cutOut(2, 3, 4, '3 × 3') + box(QX, QY, A + B, D, 'k1', S(5)) + above('7', S(1, 4)) + beside('7', S(1, 2))
        + beside('4', S(3, 4), 0, D) + beside('3', S(3, 3), D, B) + say(QX + D / 2, QY + A + 21, '4', '', S(3, 3)) + say(QX + A + B / 2, QY - 9, '3', '', S(4, 4))
        + above('7 + 3', S(5, 5), A + B) + beside('7 − 3', S(5, 6), 0, D) + above('10', S(6), A + B) + beside('4', S(7), 0, D) + say(QX + (A + B) / 2, QY + D / 2 + 10, '40', 'big', S(8))) },
    { say: '3² is a square that is 3 by 3. Cut it out of the corner.' },
    { say: 'Cut off the piece at the bottom. It is 3 tall. It is 4 long, because 7 − 3 is 4.' },
    { say: 'Turn the piece and move it to the right side. It fits, because both are 4 tall.' },
    { say: 'Now it is one rectangle. It is 7 + 3 long and 7 − 3 tall.', line: '= <b><u>(7 + 3)</u> × (7 − 3)</b>' },
    { say: '7 + 3 turns into 10.', line: '= <b>10</b> × <u>(7 − 3)</u>' },
    { say: '7 − 3 turns into 4.', line: '= <u>10 × <b>4</b></u>' },
    { ask: 'Multiply the two sides. How big is the area?', say: '10 × 4 is 40. Check it: 49 − 9 is 40 too.', line: '= <b>40</b>', miss: [[14, 'That is 10 + 4. An area is length times height.'], [58, 'That is 49 + 9. The small square is cut out, so take it away.'], [16, 'That is 4 × 4. The rectangle is 10 long and 4 tall.']] },
    { say: `Now with a letter: ${x}² − 49. The big square is ${x} by ${x}.`, line: `${x}² − <u>49</u>`, clear: true,
      pic: pic(178, box(QX, QY, A, A, 'k1', S(9, 9)) + cutOut(10, 10, 11, '7 × 7') + box(QX, QY, A + B, D, 'none ring1', S(11)) + above(ix, S(9, 10)) + beside(ix, S(9, 10)) + above(`${ix} + 7`, S(11), A + B) + beside(`${ix} − 7`, S(11), 0, D)) },
    { say: '49 is 7 × 7, so it is 7². Cut a 7 by 7 square out of the corner.', line: `= <u>${x}² − <b>7²</b></u>` },
    { say: `Move the piece again. Now it is ${x} + 7 long and ${x} − 7 tall.` },
    { say: 'Multiply the two sides to get the area. No sign between ) and ( means “times”.', line: `= <b>(${x} + 7)(${x} − 7)</b>` },
    { say: `With letters, ${a} is the big side, and ${b} is the small side. Here they are ${x} and 7.`, line: `${a}² − ${b}² = (${a} + ${b})(${a} − ${b})`, clear: true },
    { say: 'Now you do the work. What is 13² − 7²? Cut a 7 by 7 square out of a 13 by 13 square.', line: '<u>13² − 7²</u>', clear: 'more',
      pic: pic(178, G(S(14, 14), shape([[101, 34], [218, 34], [218, 88], [155, 88], [155, 151], [101, 151]], 'k1') + box(155, 88, 63, 63, 'gone') + say(186.5, 126, '7 × 7') + say(159.5, 25, '13') + say(92, 98, '13', 'end')) + G(S(15), box(70, 62, 180, 54, 'k1') + say(160, 52, '13 + 7', '', S(15, 15)) + say(60, 95, '13 − 7', 'end', S(15, 16)) + say(160, 52, '20', '', S(16)) + say(60, 95, '6', 'end', S(17)) + say(160, 99, '120', 'big', S(18)))) },
    { say: 'Move the piece, and it is one rectangle. It is 13 + 7 long and 13 − 7 tall.', line: '= <b><u>(13 + 7)</u> × (13 − 7)</b>' },
    { ask: 'How long is the rectangle?', say: '13 + 7 is 20.', line: '= <b>20</b> × <u>(13 − 7)</u>', miss: [[6, 'That is 13 − 7, how tall it is. For the length, add.']] },
    { ask: 'How tall is it?', say: '13 − 7 is 6.', line: '= <u>20 × <b>6</b></u>', miss: [[20, 'That is 13 + 7, how long it is. For the height, subtract.']] },
    { ask: 'Multiply. What is 13² − 7²?', say: '20 × 6 is 120. Check it: 169 − 49 is 120 too.', line: '= <b>120</b>', miss: [[26, 'That is 20 + 6. Multiply the two sides.'], [36, 'That is 6 × 6. The rectangle is 20 long and 6 tall.']] },
  ],
  psq: [
    { say: 'Look at (10 + 3)². It is a square, and each side is 10 + 3 long.', line: '<u>(10 + 3)²</u>', pic: square(112, 34, ['10', '3'], ['100', '30', '9'], [2, 3, 4]) },
    { say: 'The big part is 10 by 10. That is 100.' },
    { say: 'Each strip is 10 by 3. That is 30, and there are two strips.' },
    { say: 'The corner is 3 by 3. That is 9. Now write down all four parts.', line: '= <b>100 + <u>30 + 30</u> + 9</b>' },
    { ask: 'What do the two strips make together?', say: '30 + 30 is 60. This middle part is easy to forget.', line: '= <u>100 + <b>60</b> + 9</u>', miss: [[30, 'That is one strip. There are two.'], [900, 'That is 30 × 30. Add the two strips.']] },
    { ask: 'Add the parts. What is (10 + 3)²?', say: 'It is 169, and 13 × 13 is 169 too.', line: '= <b>169</b>', miss: [[109, 'That is 100 + 9. Add the two strips too.'], [160, 'The corner is missing. Add 9.'], [26, 'That is 13 × 2. Add the four parts of the square.']] },
    { say: `Now with a letter. Each side is ${x} + 5 long. The big part is ${x} times ${x}, or ${x}².`, line: `<u>(${x} + 5)²</u>`, clear: true, pic: square(106, 42, [ix, '5'], [`${ix}²`, `5${ix}`, '25'], [7, 8, 9]) },
    { say: `Each strip is ${x} times 5. That is 5${x}, and there are two strips again.` },
    { say: 'The corner is 5 by 5. That is 25. Write down all four parts.', line: `= <b>${x}² + <u>5${x} + 5${x}</u> + 25</b>` },
    { say: `5${x} and 5${x} make 10${x}. So the middle number is 2 times 5.`, line: `= ${x}² + <b>10${x}</b> + 25` },
    { say: `Now any two numbers, ${a} and ${b}. Each strip is ${a} times ${b}, or ${a}${b}. There are two strips, so that is 2${a}${b}.`, line: `(${a} + ${b})² = ${a}² + 2${a}${b} + ${b}²`, clear: true, pic: square(106, 42, [v('a'), v('b')], [v('a²'), v('ab'), v('b²')], [11, 11, 11]) },
    { say: 'Now you do the work. What is (20 + 4)²? Each side is 20 + 4 long.', line: '(20 + 4)²', clear: 'more', pic: square(112, 38, ['20', '4'], ['400', '80', '16'], [13, 14, 16]) },
    { ask: 'The big part is 20 by 20. How big is it?', say: '20 × 20 is 400.', line: '20 × 20 = <b>400</b>', miss: [[40, 'That is 20 + 20. An area is length times width.'], [200, '2 × 2 is 4, and both numbers have a 0. So put two zeros behind it.']] },
    { ask: 'One strip is 20 by 4. How big is it?', say: '20 × 4 is 80.', line: '20 × 4 = <b>80</b>', miss: [[24, 'That is 20 + 4. An area is length times width.']] },
    { ask: 'There are two strips. What do they make together?', say: '80 + 80 is 160.', line: '80 + 80 = <b>160</b>', miss: [[80, 'That is one strip. There are two.']] },
    { ask: 'The corner is 4 by 4. How big is it?', say: '4 × 4 is 16.', line: '4 × 4 = <b>16</b>', miss: [[8, 'That is 4 + 4. An area is length times width.']] },
    { ask: 'Add the big part, the two strips and the corner. What is (20 + 4)²?', say: '400 + 160 is 560, and 16 more make 576. So 24 × 24 is 576.', line: '400 + 160 + 16 = <b>576</b>', miss: [[416, 'That is 400 + 16. Add the two strips too.'], [496, 'That has only one strip. There are two.'], [560, 'The corner is missing. Add 16.']] },
  ],
  quad: [
    { say: `Which numbers can ${x} be? The curve shows ${x}² − 4${x} − 5. It is 0 where the curve crosses the line.`, line: `${x}² − 4${x} − 5 = 0`,
      pic: pic(150, line('M10 66H310', 'w0') + parabola([1, -4, -5], -2, 6, QX2, QY2, 'w1') + dot(QX2(-1), 66, 'dot2', 7) + dot(QX2(5), 66, 'dot2', 7) + say(QX2(-1) - 16, 92, '?', 'big t2') + say(QX2(5) + 16, 92, '?', 'big t2')) },
    { say: `${x}² means 1${x}², so <b>a</b> is 1. The number with ${x} is <b>b</b>. The number alone is <b>c</b>. Keep the minus signs.`,
      pic: pic(150, say(160, 44, v('1x² − 4x − 5'), 'huge') + line('M58 58V92M142 58L150 92M240 58L252 92', 'w0') + ['a = 1', 'b = −4', 'c = −5'].map((s, i) => box(12 + 101 * i, 100, 94, 40, 'k1', 'rx="8"') + say(59 + 101 * i, 127, v(s), 'big2')).join('')) },
    { say: 'This formula finds both numbers. ± means “plus or minus”: you use it once with + and once with −.', pic: formula() },
    { say: 'Start with −<i>b</i>. It is <i>b</i> with the other sign. So −4 turns into 4.', line: '−(−4) = <b>4</b>', clear: true },
    { say: 'Next is <i>b</i>². That is <i>b</i> times <i>b</i>. A minus times a minus is a plus.', line: '(−4) × (−4) = <b>16</b>' },
    { say: '4<i>ac</i> means 4 times <i>a</i> times <i>c</i>. Here <i>c</i> is negative, so the answer is negative too.', line: '4 × 1 × (−5) = <b>−20</b>', clear: true },
    { ask: 'Now subtract: <i>b</i>² − 4<i>ac</i>. What comes out?', say: 'Taking away −20 is the same as adding 20. 16 + 20 is 36.', line: '16 − (−20) = <b>36</b>', miss: [[-4, 'That is 16 − 20. Taking away −20 is the same as adding 20.'], [4, 'That is 20 − 16. Taking away −20 is the same as adding 20.']] },
    { ask: 'What does the root turn into?', say: '6 × 6 is 36. So √36 is 6.', line: '√36 = <b>6</b>', miss: [[18, 'That is half of 36. Which number times itself is 36?'], [36, 'Which number times itself is 36?']] },
    { say: 'The bottom is 2<i>a</i>. That is 2 times 1.', line: '2 × 1 = <b>2</b>' },
    { say: 'Now use the +. 4 + 6 is 10, and 10 ÷ 2 is 5.', line: `${x} = ${F('4 + 6', 2)} = ${F(10, 2)} = <b>5</b>`, clear: true },
    { say: 'Then use the −. 4 − 6 is −2, and −2 ÷ 2 is −1.', line: `${x} = ${F('4 − 6', 2)} = ${F('−2', 2)} = <b>−1</b>` },
    { say: `Why does it work? Multiply ${x}² − 4${x} − 5 = 0 by 4<i>a</i>, so by 4. Then 4${x}² is 2${x} times 2${x}.`, line: `4${x}² − 16${x} − <u>20</u> = 0`, clear: true,
      pic: pic(150, line('M10 66H310', 'w0') + parabola([1, -4, -5], -2, 6, QX2, QY2, 'w1') + dot(QX2(-1), 66, 'dot2', 7) + dot(QX2(5), 66, 'dot2', 7) + say(QX2(-1) - 20, 92, '−1', 'big2 t2') + say(QX2(5) + 18, 60, '5', 'big2 t2')
        + G(S(18), line(`M${QX2(2)} 60V${QY2(-9)}`, 'w0 dash') + hop(QX2(2) - 2, QX2(-1) + 8, 56, 13, 'w2') + hop(QX2(2) + 2, QX2(5) - 8, 56, 13, 'w2') + say(QX2(.5), 30, '3', 't2') + say(QX2(3.5), 30, '3', 't2') + say(QX2(2) + 12, 88, '2'))) },
    { say: `Add 20 to both sides. Then the parts with ${x} are alone.`, line: `<u>4${x}² − 16${x}</u> = <u>20</u>` },
    { say: `To make the left side a square, add 16 to both sides. It is (−4)², so <i>b</i>². 20 + 16 is 36.`, line: `<u>4${x}² − 16${x} + 16</u> = 36` },
    { say: `The left side is now (2${x} − 4) times (2${x} − 4). That gives 4${x}², then −8${x} two times, and 16.`, line: `<u>(2${x} − 4)²</u> = <u>36</u>` },
    { say: `Which numbers times themselves are 36? 6 and −6. That is why there are two answers.`, line: `2${x} − 4 = ±6` },
    { say: `The left side is 2${x} − 4. Add 4 to both sides.`, line: `<u>2${x}</u> = <u>4 ± 6</u>`, clear: true },
    { say: `Divide both sides by 2. 4 ÷ 2 is 2, and 6 ÷ 2 is 3. So ${x} is 3 more than 2, or 3 less than 2.`, line: `<b>${x}</b> = <b>2 ± 3</b>` },
    { say: `Now the same with letters. Multiply <i>a</i>${x}² + <i>b</i>${x} + <i>c</i> = 0 by 4<i>a</i>. <i>a</i> times 4<i>a</i> is 4<i>a</i>².`, line: `4<i>a</i>²${x}² + 4<i>ab</i>${x} + <u>4<i>ac</i></u> = 0`, clear: true },
    { say: `Take 4<i>ac</i> away from both sides.`, line: `<u>4<i>a</i>²${x}² + 4<i>ab</i>${x}</u> = <u>−4<i>ac</i></u>` },
    { say: `Add <i>b</i>² to both sides. Now the right side is the part under the root.`, line: `<u>4<i>a</i>²${x}² + 4<i>ab</i>${x} + <i>b</i>²</u> = <i>b</i>² − 4<i>ac</i>` },
    { say: `The left side is (2<i>a</i>${x} + <i>b</i>) times (2<i>a</i>${x} + <i>b</i>). That gives 4<i>a</i>²${x}², then 2<i>ab</i>${x} two times, and <i>b</i>².`, line: `<u>(2<i>a</i>${x} + <i>b</i>)²</u> = <u><i>b</i>² − 4<i>ac</i></u>` },
    { say: `Take the root. It can be plus or minus.`, line: `2<i>a</i>${x} + <i>b</i> = ±√(<i>b</i>² − 4<i>ac</i>)` },
    { say: `The left side is 2<i>a</i>${x} + <i>b</i>. Take <i>b</i> away from both sides.`, line: `2<i>a</i>${x} = <u>−<i>b</i> ± √(<i>b</i>² − 4<i>ac</i>)</u>`, clear: true },
    { say: `Divide by 2<i>a</i>. That is the formula. −<i>b</i> ÷ 2<i>a</i> is the middle, and the rest is the way to each side.`, line: `${x} = ${F('−<i>b</i>', '2<i>a</i>')} ± ${F('√(<i>b</i>² − 4<i>ac</i>)', '2<i>a</i>')}` },
    { say: `Now you do the work. ${a} is 1, ${b} is 3 and ${cc} is −10.`, line: `${x}² + 3${x} − 10 = 0`, clear: 'more',
      pic: pic(150, say(26, 68, v('x ='), 'big') + line('M54 60H308', 'w0') + say(80, 44, v('−b'), 'big') + say(122, 44, '±', 'big') + line('M140 34l5 -3l8 18l11 -38H306', 'w0') + say(233, 44, v('b² − 4ac'), 'big') + say(181, 90, v('2a'), 'big') + ['a = 1', 'b = 3', 'c = −10'].map((s, i) => box(12 + 101 * i, 108, 94, 36, 'k1', 'rx="8"') + say(59 + 101 * i, 132, v(s), 'big2')).join('')) },
    { say: `Start with ${b}². That is ${b} times ${b}.`, line: '3 × 3 = <b>9</b>', clear: true },
    { ask: `Next is 4${a}${cc}. What is it?`, say: '4 × 1 is 4, and 4 × (−10) is −40.', line: '4 × 1 × (−10) = <b>−40</b>', miss: [[40, `${cc} is negative. So the answer is negative too.`]] },
    { ask: `Now subtract: ${b}² − 4${a}${cc}.`, say: 'Taking away −40 is the same as adding 40. 9 + 40 is 49.', line: '9 − (−40) = <b>49</b>', miss: [[-31, 'That is 9 − 40. Taking away −40 is the same as adding 40.'], [31, 'That is 40 − 9. Taking away −40 is the same as adding 40.']] },
    { ask: 'What is the root of 49?', say: '7 × 7 is 49. So √49 is 7.', line: '√49 = <b>7</b>', miss: [[24.5, 'That is half of 49. Which number times itself is 49?']] },
    { say: `−${b} is −3, and 2${a} is 2. Now use the + and then the −. First the +.`, line: `${x} = (−3 + 7) ÷ 2`, clear: true },
    { ask: `What is ${x} with the +?`, say: '−3 + 7 is 4, and 4 ÷ 2 is 2.', line: `${x} = 4 ÷ 2 = <b>2</b>`, miss: [[4, 'That is only the top. Divide it by 2.'], [5, 'That is 10 ÷ 2. The 3 is negative here.'], [-5, 'That uses the −. Use the + first.']] },
    { ask: 'Now the −. First find the top.', say: '7 less than −3 is −10.', line: '−3 − 7 = <b>−10</b>', miss: [[4, 'That is −3 + 7. Now use the −.'], [10, 'Go 7 down from −3. That is below 0.'], [-4, 'That is 3 − 7. The 3 is negative here.']] },
    { ask: `Divide it by 2. What is the other ${x}?`, say: `−10 ÷ 2 is −5. So ${x} is 2 or −5.`, line: `${x} = −10 ÷ 2 = <b>−5</b>`, miss: [[5, 'A negative number divided by a positive number is negative.']] },
  ],
  ptslope: [
    { say: 'A line goes through the point (5, 1). That is 5 to the right and 1 up.', line: 'point (5, 1)',
      pic: pic(190, grid(GX(0), GY(8), 9, 8, 20, 'none') + line(`M${GX(0)} ${GY(8)}V${GY(0)}H${GX(9)}`, 'w0') + each(9, i => say(GX(i + 1), 186, i + 1, 'sm')) + each(8, i => say(52, GY(i + 1) + 5, i + 1, 'sm')) + line(`M${GX(4.5)} ${GY(0)}L${GX(8.5)} ${GY(8)}`, 'w0')
        + G(S(2, 2), line(`M${GX(5)} ${GY(1)}H${GX(6)}`, 'w1 w9') + line(`M${GX(6)} ${GY(1)}V${GY(3)}`, 'w2 w9') + say(GX(5.5), GY(1) + 17, '1', 't1 halo') + say(GX(6) + 14, GY(2) + 6, '2', 't2 halo'))
        + G(S(3), line(`M${GX(5)} ${GY(1)}H${GX(8)}`, 'w1 w9')) + G(S(4), line(`M${GX(8)} ${GY(1)}V${GY(7)}`, 'w2 w9'))
        + say(GX(6.5), GY(1) + 17, '3', 't1 halo', S(3, 5)) + say(GX(8) + 14, GY(4) + 6, '6', 't2 halo', S(4, 5)) + legs('x − 5', 'y − 1', S(6, 7)) + legs('x − x₁', 'y − y₁', S(8))
        + dot(GX(5), GY(1), 'ink', 6) + say(GX(5) - 12, GY(1) - 7, '(5, 1)', 'end halo', S(1, 7)) + say(GX(5) - 12, GY(1) - 7, v('(x₁, y₁)'), 'end halo', S(8)) + G(S(5), dot(GX(8), GY(7), 'ink', 6)) + say(GX(8) - 12, GY(7) + 2, '(8, 7)', 'end halo', S(5, 5)) + say(GX(8) - 12, GY(7) + 2, v('(x, y)'), 'end halo', S(6))) },
    { say: 'Its <b>slope</b> is 2. For every 1 step to the right, the line goes 2 up.', line: 'slope = 2' },
    { say: `How high is the line at ${x} = 8? First count the steps to the right, from 5 to 8.`, line: '8 − 5 = <b>3</b> steps', clear: true },
    { ask: 'Every step goes 2 up. How far up do 3 steps go?', say: '2 × 3 is 6. So the line goes 6 up.', line: '2 × 3 = <b>6</b> up', miss: [[5, 'That is 2 + 3. There are 3 steps, and each one goes 2 up. So multiply.'], [2, 'That is one step. There are 3.']] },
    { ask: `The point was at a height of 1. What is ${y} at ${x} = 8?`, say: `Go 6 up from 1. So ${y} is 7.`, line: '1 + 6 = <b>7</b>', miss: [[6, 'That is how far the line goes up. It starts at a height of 1.'], [11, `That is 5 + 6. But 5 is the ${x} of the point. Its ${y} is 1.`], [16, `That is 2 × 8. The line does not go through (0,\u00a00), so start at the point.`]] },
    { say: `This works for every point (${x}, ${y}) on the line. The way up is always 2 times the way to the right.`, line: '<u>up</u> = 2 × <u>right</u>', clear: true },
    { say: `The way up is ${y} − 1, and the way to the right is ${x} − 5. That is the equation of the line.`, line: `<u><b>${y} − 1</b></u> = <u>2 × <b>(${x} − 5)</b></u>` },
    { say: `With letters, ${m} is the slope, and (${x}<sub>1</sub>,\u00a0${y}<sub>1</sub>) is the point you know. The small 1 only means “first point”.`, line: `<b>${y} − ${y}<sub>1</sub></b> = <b>${m}(${x} − ${x}<sub>1</sub>)</b>` },
    { say: 'Now a slope of −3, through (1, 4). It goes 3 <b>down</b> for every step to the right.', line: 'slope = −3', clear: true,
      pic: pic(190, line(`M${HX(0)} ${HY(7)}V${HY(-3)}`, 'w0') + line(`M${HX(0)} ${HY(0)}H${HX(5)}`, 'w0') + line(each(5, i => `M${HX(i + 1)} ${HY(7)}V${HY(-3)}`) + each(11, i => `M${HX(0)} ${HY(i - 3)}H${HX(5)}`), 'thin') + [1, 2, 4, 5].map(i => say(HX(i), HY(0) + 17, i, 'sm halo')).join('') + [6, 4, 2, -2].map(i => say(HX(0) - 8, HY(i) + 5, i < 0 ? `−${-i}` : i, 'sm end')).join('')
        + line(`M${HX(0)} ${HY(7)}L${HX(3.33)} ${HY(-3)}`, 'w0') + G(S(10), line(`M${HX(1)} ${HY(4)}H${HX(3)}`, 'w1 w9') + line(`M${HX(3)} ${HY(4)}V${HY(-2)}`, 'w2 w9') + say(HX(2), HY(4) - 8, '2', 't1 halo') + say(HX(3) + 10, HY(1) + 4, '−6', 't2 st halo')) + say(HX(3), HY(0) + 17, 3, 'sm halo') + dot(HX(1), HY(4), 'ink', 6) + say(HX(1) + 8, HY(4) - 8, '(1, 4)', 'st halo', S(9, 9)) + G(S(11), dot(HX(3), HY(-2), 'ink', 6) + say(HX(3) + 12, HY(-2) + 8, '(3, −2)', 'st halo'))) },
    { say: `What is ${y} at ${x} = 3? From 1 to 3 is 2 steps. Each one goes 3 down.`, line: '−3 × 2 = <b>−6</b>' },
    { say: `Start at 4 and go 6 down. So ${y} is −2.`, line: '4 − 6 = <b>−2</b>' },
    { say: `Now write this line as an equation. ${m} is −3, and the point you know is (1, 4).`, line: `${y} − 4 = −3(${x} − 1)`, clear: true },
    { say: `Now you do the work. A line goes through (−1, 1), and its slope is 2. What is ${y} at ${x} = 3?`, clear: 'more',
      pic: pic(190, line(each(7, i => `M${JX(i - 2)} ${JY(0)}V${JY(10)}`) + each(11, i => `M${JX(-2)} ${JY(i)}H${JX(4)}`), 'thin') + line(`M${JX(-2)} ${JY(0)}H${JX(4)}M${JX(0)} ${JY(0)}V${JY(10)}`, 'w0') + [-2, -1, 1, 2, 3, 4].map(i => say(JX(i), 183, i < 0 ? `−${-i}` : i, 'sm')).join('') + [2, 4, 6, 8].map(i => say(JX(0) - 7, JY(i) + 5, i, 'sm end halo')).join('')
        + line(`M${JX(-1.5)} ${JY(0)}L${JX(3.5)} ${JY(10)}`, 'w0') + G(S(14), line(`M${JX(-1)} ${JY(1)}H${JX(3)}`, 'w1 w9') + say(JX(1), JY(1) - 8, '4', 't1 halo')) + G(S(15), line(`M${JX(3)} ${JY(1)}V${JY(9)}`, 'w2 w9') + say(JX(3) + 14, JY(5) + 6, '8', 't2 halo')) + dot(JX(-1), JY(1), 'ink', 6) + say(JX(-1) - 10, JY(1) - 9, '(−1, 1)', 'end halo') + G(S(16), dot(JX(3), JY(9), 'ink', 6) + say(JX(3) + 12, JY(9) + 12, '(3, 9)', 'st halo'))) },
    { ask: 'How many steps to the right is it from −1 to 3?', say: 'Taking away −1 is the same as adding 1. So it is 4 steps.', line: '3 − (−1) = <b>4</b> steps', miss: [[2, 'That is 3 − 1. The point is at −1, on the other side of 0.'], [3, 'That starts at 0. Start at −1.']] },
    { ask: 'Every step goes 2 up. How far up do 4 steps go?', say: '2 × 4 is 8.', line: '2 × 4 = <b>8</b> up', miss: [[6, 'That is 2 + 4. Each of the 4 steps goes 2 up, so multiply.']] },
    { ask: `The point is at a height of 1. What is ${y} at ${x} = 3?`, say: `1 + 8 is 9. So ${y} is 9.`, line: '1 + 8 = <b>9</b>', miss: [[8, 'That is how far the line goes up. It starts at a height of 1.'], [7, `That starts at −1. But −1 is the ${x} of the point. Its ${y} is 1.`], [6, `That is 2 × 3. The line does not go through (0,\u00a00), so start at the point.`]] },
    { say: `This is the equation of the line. ${x} − (−1) is ${x} + 1.`, line: `${y} − 1 = 2(${x} + 1)`, clear: true },
  ],
  zprod: [
    { say: 'Two numbers are multiplied, and the answer is 0. What can they be? Think of a rectangle, 5 by 3.', line: '5 × 3 = <b>15</b>',
      pic: pic(150, G('transform="translate(85 126)"', G(M({ 1: 'none', 2: 'scale(1,.3333)', 3: 'scale(1,0)' }), box(0, -96, 160, 96, 'k1', 'vector-effect="non-scaling-stroke"')) + line('M0 0H160', 'w1', S(3))) + say(165, 147, '5') + say(74, 84, '3', 'end', S(1, 1)) + say(74, 116, '1', 'end', S(2, 2)) + say(74, 132, '0', 'end big2', S(3)) + say(165, 87, '15', 'big', S(1, 1)) + say(165, 119, '5', 'big2', S(2, 2)) + say(165, 87, 'nothing left', '', S(3))) },
    { say: 'Make one side shorter, down to 1. The area is smaller, but it is not 0.', line: '5 × 1 = <b>5</b>' },
    { say: 'The area is 0 only when a side is 0. So one of the two numbers has to be 0.', line: '5 × 0 = <b>0</b>' },
    { say: 'Numbers you multiply are called <b>factors</b>. Here the two factors make 0. So one of them has to be 0.', line: `(${x} − 4)(${x} + 1) = 0`, clear: true,
      pic: pic(150, ([['x − 4', 5], ['x + 1', 7]] as const).map(([s, step], i) => { const x0 = 12 + 134 * i; return box(x0, 40, 98, 54, 'k0', 'rx="10"') + G(S(step, step + 1), box(x0, 40, 98, 54, 'k1', 'rx="10"') + say(x0 + 49, 122, 'is 0', 't1')) + say(x0 + 49, 75, v(s), 'big'); }).join('') + say(128, 75, '×', 'big') + say(280, 75, '= 0', 'big')) },
    { say: 'It can be the first one. Set it equal to 0.', line: `${x} − 4 = 0` },
    { ask: `What is ${x} then?`, say: `Add 4 to both sides. ${x} is 4. Check it: 4 − 4 is 0.`, line: `${x} = <b>4</b>`, miss: [[-4, 'Check it: −4 − 4 is −8, not 0.'], [0, 'Check it: 0 − 4 is −4, not 0.']] },
    { say: 'Or it is the second one. Set that one equal to 0.', line: `${x} + 1 = 0`, clear: true },
    { ask: `What is ${x} now?`, say: `Take 1 from both sides. ${x} is −1. Check it: −1 + 1 is 0.`, line: `${x} = <b>−1</b>`, miss: [[1, 'Check it: 1 + 1 is 2, not 0.'], [0, 'Check it: 0 + 1 is 1, not 0.']] },
    { say: `Try (${x} + 3)(${x} + 10) = 0. The first one is 0 at −3, and the second one is 0 at −10.`, line: `${x} = −3 or ${x} = −10`, clear: true,
      pic: pic(150, (({ at, draw }) => draw + dot(at(-3), 80) + dot(at(-10), 80) + G(S(10), dot(at(-3), 80, 'none ring2', 12) + say(at(-3), 54, 'larger', 't2')))(nline(-12, 2, 80, { show: n => [-12, -10, -8, -6, -3, 0, 2].includes(n) }))) },
    { say: 'Which one is larger? The one farther to the right on the number line. That is −3.', line: '−3 &gt; −10' },
    { say: `Now you do the work. Find both solutions. The second factor has a 2 in front of ${x}.`, line: `(${x} + 7)(2${x} − 6) = 0`, clear: 'more',
      pic: pic(150, ([['x + 7', 12], ['2x − 6', 14]] as const).map(([s, step], i) => { const x0 = 12 + 134 * i; return box(x0, 40, 98, 54, 'k0', 'rx="10"') + G(S(step, step + 1), box(x0, 40, 98, 54, 'k1', 'rx="10"') + say(x0 + 49, 122, 'is 0', 't1')) + say(x0 + 49, 75, v(s), 'big'); }).join('') + say(128, 75, '×', 'big') + say(280, 75, '= 0', 'big')) },
    { say: 'Set the first factor equal to 0.', line: `${x} + 7 = 0` },
    { ask: `What is ${x} then?`, say: `Take 7 from both sides. ${x} is −7. Check it: −7 + 7 is 0.`, line: `${x} = <b>−7</b>`, miss: [[7, 'Check it: 7 + 7 is 14, not 0.'], [0, 'Check it: 0 + 7 is 7, not 0.']] },
    { say: 'Now set the second factor equal to 0.', line: `2${x} − 6 = 0`, clear: true },
    { ask: `Add 6 to both sides. What is 2${x}?`, say: `0 + 6 is 6. So 2${x} is 6.`, line: `2${x} = <b>6</b>`, miss: [[-6, 'To undo “− 6”, add 6 to both sides.'], [3, `That is ${x}. How much is 2${x}?`]] },
    { ask: `Divide both sides by 2. What is ${x}?`, say: `6 ÷ 2 is 3. Check it: 2 × 3 is 6, and 6 − 6 is 0.`, line: `${x} = <b>3</b>`, miss: [[6, `That is 2${x}. Divide it by 2.`], [12, 'That is 6 × 2. Divide by 2.'], [4, 'That is 6 − 2. Divide by 2.']] },
  ],
  sumprod: [
    { say: `Start with a rectangle. It is ${x} + 4 long and ${x} + 3 tall.`, line: `<u>(${x} + 3)(${x} + 4)</u>`, pic: pic(178, factors('3', '4', '12', '', 2)) },
    { say: `Write the area into each part. The strip on the right is ${x} by 4, so 4${x}. The corner is 3 by 4, so 12.`, line: `= <b>${x}² + <u>4${x} + 3${x}</u> + 12</b>` },
    { say: `4${x} and 3${x} make 7${x}. Now it has three parts. That is called a <b>trinomial</b>.`, line: `= ${x}² + <b>7${x}</b> + 12` },
    { say: 'See where 7 and 12 come from. 7 is 3 plus 4, and 12 is 3 times 4.', line: '3 + 4 = <b>7</b>, 3 × 4 = <b>12</b>', clear: true },
    { say: `<b>Factoring</b> goes backward. You start with ${x}² + 7${x} + 12, and you look for the two numbers.`, line: `${x}² + 7${x} + 12`, clear: true, pic: pic(178, factors('?', '?', '12')) },
    { say: 'They have to multiply to 12. Here are the pairs of positive numbers that do.', line: `= (${x} + <u>?</u>)(${x} + <u>?</u>)`,
      pic: pic(178, say(92, 26, 'multiply to 12') + say(232, 26, 'add to 7', '', S(7)) + ([[1, 12], [2, 6], [3, 4]] as const).map(([a, b], i) => box(20, 40 + 46 * i, 280, 38, 'k0', 'rx="8"') + (i === 2 ? box(20, 132, 280, 38, 'k1', `rx="8" ${S(8)}`) : '') + say(92, 66 + 46 * i, `${a} × ${b}`) + say(232, 66 + 46 * i, `${a} + ${b} = ${a + b}`, '', S(7))).join('')) },
    { say: 'They also have to add to 7. So add each pair.' },
    { say: 'Only 3 and 4 make 7. Those are the two numbers.', line: `= (${x} + <b>3</b>)(${x} + <b>4</b>)` },
    { say: `Sometimes one number is there already, like the 5 in (${x} + 5)(${x} + ?).`, line: `${x}² + 8${x} + 15`, clear: true, pic: pic(178, factors('?', '5', '15', S(9, 9)) + factors('3', '5', '15', S(10))) },
    { ask: '5 times what is 15?', say: '5 × 3 is 15. And 5 + 3 is 8, so the middle fits too.', line: '15 ÷ 5 = <b>3</b>', miss: [[10, 'That is 15 − 5. The two numbers multiply to 15, so divide.'], [8, 'That is what the two numbers add to. One of them is 5.']] },
    { say: `With letters, ${b} is the number with ${x}. Here it is 8. And ${cc} is the number alone. Here it is 15.`, line: `${x}² + ${b}${x} + ${cc}` },
    { say: `Now you do the work. Look for two numbers that multiply to 24 and add to 11.`, line: `${x}² + 11${x} + 24`, clear: 'more',
      pic: pic(178, say(92, 26, 'multiply to 24') + say(232, 26, 'add to 11') + ([[2, 12, 13], [3, 8, 14], [4, 6, 15]] as const).map(([a, b, step], i) => box(20, 40 + 46 * i, 280, 38, 'k0', 'rx="8"') + (i === 1 ? box(20, 86, 280, 38, 'k1', `rx="8" ${S(16)}`) : '') + say(92, 66 + 46 * i, `${a} × ?`, '', S(12, step - 1)) + say(92, 66 + 46 * i, `${a} × ${b}`, '', S(step)) + say(232, 66 + 46 * i, `${a} + ${b} = ${a + b}`, '', S(16))).join('')) },
    { ask: 'Find the pairs first. 2 times what is 24?', say: '2 × 12 is 24.', line: '2 × <b>12</b> = 24', miss: [[22, 'That is 24 − 2. The numbers have to multiply to 24.']] },
    { ask: '3 times what is 24?', say: '3 × 8 is 24.', line: '3 × <b>8</b> = 24', miss: [[21, 'That is 24 − 3. The numbers have to multiply to 24.']] },
    { ask: '4 times what is 24?', say: '4 × 6 is 24.', line: '4 × <b>6</b> = 24', miss: [[20, 'That is 24 − 4. The numbers have to multiply to 24.']] },
    { ask: 'One of the three pairs adds to 11. What is its smaller number?', say: '3 + 8 is 11. So the numbers are 3 and 8.', line: 'smaller number: <b>3</b>', miss: [[2, '2 + 12 is 14. That is too much.'], [4, '4 + 6 is 10. That is too little.'], [8, '8 is the larger number of that pair.']] },
    { say: 'Each number goes into one factor.', line: `(${x} + 3)(${x} + 8)`, clear: true },
  ],
  vertex: [
    { say: 'This curve is a <b>parabola</b>. Both sides are the same. The point in the middle is called the <b>vertex</b>.', line: `${y} = 3${x}² − 12${x} + 5`,
      pic: pic(176, line('M28 100H292' + each(5, i => `M${VX(i)} 96v8`), 'w0') + each(5, i => i === 2 ? '' : say(VX(i), 118, i, 'sm')) + line('M160 8V172', 'gone', S(1, 1)) + parabola([3, -12, 5], -.3, 4.3, VX, VY, 'w1') + G(S(2), dot(VX(0), VY(5), 'ink', 6)) + G(S(3), dot(VX(4), VY(5), 'ink', 6) + line(`M${VX(0) + 8} ${VY(5)}H${VX(4) - 8}`, 'w0 dash')) + say(160, VY(5) - 8, 'same height', 'sm', S(3, 4))
        + G(S(5), hop(VX(0) + 6, 152, VY(5) - 7, 13, 'w2') + hop(VX(4) - 6, 168, VY(5) - 7, 13, 'w2') + line(`M160 ${VY(5) + 4}V${VY(-7) - 8}`, 'w2 dash') + say(173, 118, 2, 't2 halo')) + dot(160, VY(-7), 'dot2', 7)) },
    { say: `To find the middle, look for two points at the same height. Put in 0 for ${x}. Then ${y} is 5.`, line: '3 × 0² − 12 × 0 + 5 = <b>5</b>' },
    { say: `Where else is ${y} 5? There, 3${x}² − 12${x} has to be 0. So 3${x}² and 12${x} are equal.`, line: `3 × ${x} × ${x} = 12 × ${x}`, clear: true },
    { ask: `Both sides have “times ${x}”. So 3 × ${x} has to be 12. What is ${x}?`, say: `12 ÷ 3 is 4. So ${y} is 5 at ${x} = 0 and at ${x} = 4.`, line: '12 ÷ 3 = <b>4</b>', miss: [[9, `That is 12 − 3. 3 times ${x} is 12, so divide.`], [36, `That is 12 × 3. 3 times ${x} is 12, so divide.`]] },
    { ask: 'The vertex is halfway between 0 and 4. Where is that?', say: 'Half of 4 is 2. So the vertex is at 2.', line: '4 ÷ 2 = <b>2</b>', miss: [[4, 'That is the other point at the same height. The vertex is in the middle.'], [5, 'That is how high the two points are. Where is the middle between 0 and 4?']] },
    { say: `With letters, ${y} = ${a}${x}² + ${b}${x} + ${cc}. Here ${a} is 3, ${b} is −12 and ${cc} is 5.`, line: `${a} = 3, ${b} = −12`, clear: true },
    { say: `So −${b} is 12. You divided it by ${a}, which is 3. Then you divided by 2.`, line: `12 ÷ 3 ÷ 2 = <b>2</b>` },
    { say: `Dividing by ${a} and then by 2 is the same as dividing by 2${a}. That is the rule.`, line: `${x} = −${F(b, `2${a}`)}` },
    { say: `2${a} is 2 × 3 = 6. The line in a fraction means “divide”, and 12 ÷ 6 is 2 again.`, line: `${x} = ${F(12, 6)} = <b>2</b>` },
    { say: `Now you do the work, with ${y} = −${x}² − 8${x} − 7. ${x}² means 1${x}², so −${x}² means −1${x}² and ${a} is −1. And ${b} is −8.`, line: `${a} = −1, ${b} = −8`, clear: 'more',
      pic: pic(176, line('M20 132H304' + each(8, i => `M${WX(-i)} 128v8`), 'w0') + [0, 1, 3, 5, 7].map(i => say(WX(-i) + (i === 7 ? 13 : i === 1 ? -13 : 0), 150, i ? `−${i}` : 0, 'sm')).join('') + parabola([-1, -8, -7], -7.6, -.4, WX, WY, 'w1') + say(WX(-4), 150, '?', 't2', S(10, 13)) + dot(WX(-4), WY(9), 'dot2', 7) + G(S(14), line(`M${WX(-4)} ${WY(9) + 8}V132`, 'w2 dash') + say(WX(-4), 151, '−4', 't2'))) },
    { say: `Put them into the rule. Divide −${b} by 2${a}.`, line: '<u>−(−8)</u> ÷ (2 × (−1))', clear: true },
    { ask: 'What does −(−8) turn into?', say: 'Two minus signs cancel. So it is 8.', line: '= <b>8</b> ÷ (<u>2 × (−1)</u>)', miss: [[-8, 'There are two minus signs, and they cancel.']] },
    { ask: 'Now the bottom. What does 2 × (−1) turn into?', say: '2 times −1 is −2.', line: '= <u>8 ÷ (<b>−2</b>)</u>', miss: [[2, 'A positive number times a negative number is negative.'], [1, 'That is 2 − 1. Multiply.']] },
    { ask: `Divide. Where is the vertex?`, say: `8 ÷ (−2) is −4. So the vertex is at ${x} = −4. This curve opens down, so it is at the top.`, line: '= <b>−4</b>', miss: [[4, 'A positive number divided by a negative number is negative.'], [-16, 'That is 8 × (−2). Divide.']] },
  ],
  disc: [
    { say: `A <b>solution</b> is an ${x} that makes this 0. It is 0 where the curve crosses the line, at −5 and −1.`, line: `${x}² + 6${x} + 5 = 0`, pic: lifted() },
    { say: 'This formula finds the solutions. The part under the root is called the <b>discriminant</b>.', line: `<u>${b}²</u> − <u>4${a}${cc}</u>`, clear: true,
      pic: pic(168, box(166, 46, 134, 36, 'k1', 'rx="7"') + say(233, 28, 'discriminant', 'sm t1') + say(26, 98, v('x ='), 'big') + say(78, 74, v('−b'), 'big') + say(118, 74, '±', 'big') + line('M136 64l5 -3l8 18l11 -39H306', 'w0') + say(233, 74, v('b² − 4ac'), 'big', S(2, 6)) + say(233, 74, '16', 'big', S(7)) + line('M54 90H308', 'w0') + say(181, 120, v('2a'), 'big') + say(160, 158, v('x² + 6x + 5 = 0'), 'mute')) },
    { say: `${a} is 1, the number with ${x}². ${b} is 6, the number with ${x}. ${cc} is 5, the number alone.`, line: '= <u><b>6²</b></u> − <b>4 × 1 × 5</b>' },
    { say: '6² is 6 × 6. That is 36.', line: '= <b>36</b> − <u>4 × 1 × 5</u>' },
    { say: '4 × 1 × 5 turns into 20.', line: '= <u>36 − <b>20</b></u>' },
    { ask: 'Now subtract. What is the discriminant?', say: '36 − 20 is 16. That is a positive number.', line: '= <b>16</b>', miss: [[56, 'That is 36 + 20. Take the 20 away.'], [26, 'That takes away 10. Take away 20.']] },
    { say: '√16 is 4. The ± gives one answer with +4 and one with −4. So positive means 2 solutions.', line: '√16 = <b>4</b>', clear: true },
    { say: `Make ${cc} bigger: 9. The curve moves up, and it touches the line only once.`, line: '4 × 1 × 9 = <b>36</b>', clear: true, pic: lifted(8, 10) },
    { say: `${b}² is still 36. √0 is 0, and +0 and −0 give the same answer. So zero means 1 solution.`, line: '36 − 36 = <b>0</b>' },
    { say: `Make ${cc} even bigger: 13. Now the curve does not reach the line.`, line: '4 × 1 × 13 = <b>52</b>', clear: true },
    { ask: `${b}² is still 36. What is the discriminant now?`, say: 'No number times itself is −16. So negative means no <b>real</b> solutions, none on the number line.', line: '36 − 52 = <b>−16</b>', miss: [[16, 'That is 52 − 36. You take away more than you have, so the answer is below 0.'], [88, 'That is 36 + 52. Take the 52 away.']] },
    { say: `Now you do the work. How many real solutions does this one have? ${a} is 2, ${b} is 3 and ${cc} is −2.`, line: `2${x}² + 3${x} − 2 = 0`, clear: 'more',
      pic: pic(168, say(160, 28, 'discriminant', 'sm t1') + box(86, 40, 148, 44, 'k1', 'rx="8"') + say(160, 70, v('b² − 4ac'), 'big', S(12, 14)) + say(160, 70, '25', 'big', S(15)) + ['a = 2', 'b = 3', 'c = −2'].map((s, i) => box(12 + 101 * i, 112, 94, 36, 'k0', 'rx="8"') + say(59 + 101 * i, 136, v(s), 'big2')).join('')) },
    { ask: `First ${b}². What is it?`, say: `${b} is 3, and 3 × 3 is 9.`, line: '3 × 3 = <b>9</b>', miss: [[6, `That is 3 × 2. ${b}² is 3 × 3.`]] },
    { ask: `Next is 4${a}${cc}. What is it?`, say: '4 × 2 is 8, and 8 × (−2) is −16.', line: '4 × 2 × (−2) = <b>−16</b>', miss: [[16, `${cc} is negative. So the answer is negative too.`], [-8, `That is 4 × (−2). Multiply by ${a} too.`]] },
    { ask: 'Now subtract. What is the discriminant?', say: 'Taking away −16 is the same as adding 16. 9 + 16 is 25.', line: '9 − (−16) = <b>25</b>', miss: [[-7, 'That is 9 − 16. Taking away −16 is the same as adding 16.'], [7, 'That is 16 − 9. Taking away −16 is the same as adding 16.']] },
    { ask: 'How many real solutions are there?', say: '25 is positive. The ± gives two answers, so there are 2.', line: '25 &gt; 0, so <b>2</b>', miss: [[1, 'There is 1 only when the discriminant is 0.'], [0, 'There are none only when the discriminant is negative.'], [25, '25 is the discriminant. Is it positive, zero or negative?'], [5, '5 is the root of 25. How many answers does ±5 give?']] },
  ],
  aseq: [
    { say: 'You add 6 each time. That is an <b>arithmetic sequence</b>. Each number in it is a <b>term</b>.', line: '5, 11, 17, 23, …',
      pic: pic(150, [5, 11, 17, 23].map((n, i) => box(15 + 78 * i, 56, 56, 48, 'k0', 'rx="9"') + say(43 + 78 * i, 87, n, 'big2') + say(43 + 78 * i, 134, v(`a${'₁₂₃₄'[i]}`), 't1', S(3)) + (i ? hop(78 * i - 32, 78 * i + 40, 50, 13, 'w2') + say(78 * i + 4, 24, i, 't2', S(4)) + say(78 * i + 4, 24, '+ 6', 't2', S(1, 3)) : '')).join('')) },
    { say: `The number you add is called ${d}. To find it, take a term away from the next one.`, line: `${d} = 11 − 5 = <b>6</b>` },
    { say: `The small number tells you which term it is. ${a}<sub>1</sub> is the first term, and ${a}<sub>4</sub> is the fourth.`, line: `${a}<sub>1</sub> = 5, ${a}<sub>4</sub> = 23` },
    { say: `Count the jumps from ${a}<sub>1</sub> to ${a}<sub>4</sub>. There are only 3, because you start on the first term.`, line: '5 + 3 × 6 = <b>23</b>' },
    { say: `Now find ${a}<sub>10</sub>, the 10th term. There is one jump less than 10.`, line: '10 − 1 = <b>9</b>', clear: true,
      pic: pic(150, each(10, i => { const cx = 20.5 + 31 * i; return box(cx - 13.5, 60, 27, 36, i === 9 ? 'k1' : 'k0', 'rx="6"') + say(cx, 118, i + 1, 'sm mute') + (i < 3 ? say(cx, 84, 5 + 6 * i, 'sm') : '') + (i ? hop(cx - 29, cx - 2, 55, 8, 'w2') + say(cx - 15.5, 34, i, 'sm t2') : ''); }) + say(299.5, 84, '?', 'sm', S(5, 6)) + say(299.5, 84, 59, 'sm', S(7))) },
    { ask: 'Every jump adds 6. How much do 9 jumps add?', say: '9 × 6 is 54.', line: '9 × 6 = <b>54</b>', miss: [[15, 'That is 9 + 6. There are 9 jumps of 6, so multiply.'], [60, 'That is 10 jumps. There are only 9.']] },
    { ask: 'Start at 5. What is the 10th term?', say: '5 + 54 is 59. So the 10th term is 59.', line: '5 + 54 = <b>59</b>', miss: [[54, 'That is only what the jumps add. Start at 5.'], [324, 'That is 54 × 6. The jumps are counted already. Add the 5.']] },
    { say: 'Here it is on one line. Start at 5, then take 10 − 1 jumps of 6.', line: `<u>${a}<sub>10</sub></u> = <u>5</u> + <u>(10 − 1) × 6</u>`, clear: true },
    { say: `With letters, it works for every term. ${n} is the number of the term you want.`, line: `<b>${a}<sub>${n}</sub></b> = <b>${a}<sub>1</sub></b> + <b>(${n} − 1)${d}</b>` },
    { say: 'Now you do the work. What is the 20th term of 4, 11, 18, …?', line: '4, 11, 18, …', clear: 'more',
      pic: pic(150, ['4', '11', '18', '…', '?'].map((s, i) => { const cx = 36 + 62 * i; return (i === 3 ? '' : box(cx - 24, 56, 48, 48, i === 4 ? 'k1' : 'k0', 'rx="9"')) + say(cx, 87, s, i === 3 ? 'big' : 'big2', i === 4 ? S(10, 13) : '') + (i === 4 ? say(cx, 87, '137', 'big2', S(14)) : '') + say(cx, 130, ['1st', '2nd', '3rd', '', '20th'][i], 'sm mute') + (i && i < 3 ? hop(cx - 60, cx - 2, 50, 13, 'w2') + say(cx - 31, 24, '+ 7', 't2', S(11)) : ''); }).join('') + G(S(12), hop(164, 282, 50, 16, 'w2 dash') + say(223, 22, '19 jumps in all', 't2 sm'))) },
    { ask: 'How much is added each time?', say: '11 − 4 is 7. And 18 − 11 is 7 too.', line: '11 − 4 = <b>7</b>', miss: [[4, '4 is the first term. How far is it from 4 to 11?'], [14, 'That is 18 − 4, so two jumps. Take one.']] },
    { ask: 'How many jumps is it from the 1st term to the 20th?', say: 'You start on the first term. So there is one jump less than 20.', line: '20 − 1 = <b>19</b>', miss: [[20, 'You start on the first term. So there is one jump less.'], [17, 'Count from the 1st term, not from the 3rd.']] },
    { ask: 'Every jump adds 7. How much do 19 jumps add?', say: '20 × 7 is 140. Take away one 7, and it is 133.', line: '19 × 7 = <b>133</b>', miss: [[26, 'That is 19 + 7. There are 19 jumps of 7, so multiply.'], [140, 'That is 20 jumps. There are only 19.'], [73, '9 × 7 is 63, so 6 tens go to the next place. Add them.']] },
    { ask: 'Start at the first term. What is the 20th term?', say: '4 + 133 is 137.', line: '4 + 133 = <b>137</b>', miss: [[133, 'That is only what the jumps add. Start at 4.'], [532, 'That is 4 × 133. Add the 4.']] },
  ],
  gseq: [
    { say: 'Every number here is 2 times the one before. That is a <b>geometric sequence</b>. Each number is a <b>term</b>.', line: '3, 6, 12, …',
      pic: pic(190, line('M10 146H310', 'w0') + each(5, i => { const h = 2.5 * 3 * 2 ** i, cx = 40 + 60 * i; return G(i > 2 ? S(3) : '', i > 2 ? box(cx - 20, 146 - h, 40, h, 'gone', S(3, 7)) + (i > 3 ? say(cx, 138 - h, '?', '', S(3, 7)) : '') + G(S(8), box(cx - 20, 146 - h, 40, h, 'k1') + say(cx, 138 - h, 3 * 2 ** i)) : box(cx - 20, 146 - h, 40, h, 'k1') + say(cx, 138 - h, 3 * 2 ** i)) + (i ? G(i > 2 ? S(3) : '', G('transform="translate(0 306) scale(1 -1)"', hop(cx - 56, cx - 4, 153, 10, 'w2')) + say(cx - 30, 186, '× 2', 'sm t2', S(1, 3)) + say(cx - 30, 186, i, 'sm t2', S(4, 4)) + say(cx - 30, 186, '× 2', 'sm t2', S(5))) : ''); })) },
    { say: `The number you multiply by is called ${rr}. To find it, divide a term by the one before.`, line: `${rr} = 6 ÷ 3 = <b>2</b>` },
    { say: `Now find the 5th term. It is written ${a}<sub>5</sub>. The small 5 says which term it is.`, line: `${a}<sub>1</sub> = 3, ${a}<sub>5</sub> = ?`, clear: true },
    { say: `Count the jumps from ${a}<sub>1</sub> to ${a}<sub>5</sub>. There are only 4, because you start on the first term.`, line: '5 − 1 = <b>4</b> jumps' },
    { say: 'So start with 3, and multiply by 2 four times.', line: '3 × <u>2 × 2 × 2 × 2</u>', clear: true },
    { say: 'There is a short way to write 2 × 2 × 2 × 2. It is 2⁴. The small 4 counts the 2s.', line: `= 3 × <b><u>${X(2, 4)}</u></b>` },
    { ask: `What does ${X(2, 4)} turn into?`, say: '2 × 2 is 4, times 2 is 8, times 2 is 16.', line: '= <u>3 × <b>16</b></u>', miss: [[8, `That is 2 × 4. ${X(2, 4)} is 2 × 2 × 2 × 2.`], [6, `That is 2 + 4. ${X(2, 4)} is 2 × 2 × 2 × 2.`]] },
    { ask: 'Multiply. What is the 5th term?', say: '3 × 16 is 48.', line: '= <b>48</b>', miss: [[19, 'That is 3 + 16. Multiply.'], [96, 'That is one jump too many. 3 × 16 is less.'], [38, '3 × 6 is 18, so 1 ten goes to the next place. Add it.']] },
    { say: 'Here it is on one line. The dot means “times”. The small number is one less than 5.', line: `<u>${a}<sub>5</sub></u> = <u>3</u> · <u>${X(2, '5 − 1')}</u>`, clear: true },
    { say: `With letters, it works for every term. ${n} is the number of the term you want.`, line: `<b>${a}<sub>${n}</sub></b> = <b>${a}<sub>1</sub></b> · <b>${X(rr, `${n} − 1`)}</b>` },
    { say: 'Now you do the work. What is the 5th term of 2, 6, 18, …?', line: '2, 6, 18, …', clear: 'more',
      pic: pic(190, [2, 6, 18, 54, 162].map((n, i) => { const cx = 36 + 62 * i; return box(cx - 24, 72, 48, 48, i > 2 ? 'k1' : 'k0', 'rx="9"') + (i > 2 ? say(cx, 103, '?', 'big2', S(11, 14)) + say(cx, 103, n, 'big2', S(15)) : say(cx, 103, n, 'big2')) + say(cx, 146, ['1st', '2nd', '3rd', '4th', '5th'][i], 'sm mute') + (i ? G(i > 2 ? S(13) : '', hop(cx - 60, cx - 2, 66, 13, 'w2')) + say(cx - 31, 40, '× 3', 't2', S(i > 2 ? 13 : 12)) : ''); }).join('')) },
    { ask: 'Which number do you multiply by each time?', say: '6 ÷ 2 is 3. And 18 ÷ 6 is 3 too.', line: '6 ÷ 2 = <b>3</b>', miss: [[4, 'That is 6 − 2. But 6 + 4 is not 18. Here each term is multiplied, so divide.'], [2, '2 is the first term. 2 times what is 6?']] },
    { ask: 'How many jumps is it from the 1st term to the 5th?', say: 'You start on the first term. So there is one jump less than 5.', line: '5 − 1 = <b>4</b>', miss: [[5, 'You start on the first term. So there is one jump less.'], [2, 'Count from the 1st term, not from the 3rd.']] },
    { ask: '4 jumps make 3 × 3 × 3 × 3. How much is that?', say: '3 × 3 is 9, times 3 is 27, times 3 is 81.', line: `${X(3, 4)} = <b>81</b>`, miss: [[12, 'That is 3 × 4. Multiply four 3s.'], [27, 'That is 3 × 3 × 3. One more 3 is missing.']] },
    { ask: 'Start with the first term and multiply. What is the 5th term?', say: '2 × 81 is 162.', line: '2 × 81 = <b>162</b>', miss: [[83, 'That is 2 + 81. Multiply.'], [81, 'That is what the jumps do. Start with 2.']] },
  ],
  expgrow: [
    { say: 'You have $100, and it grows 10% each year. 10% of 100 is 10. So after 1 year you have $110.', line: '100 + 10 = <b>110</b>', pic: pic(150, money(100, 0, '$100', '') + G(S(1), money(110, 1, '$110', '+ $10', 100)) + G(S(5), money(121, 2, '$121', '+ $11', 110))) },
    { say: 'There is a faster way. You keep 100% and get 10% more. That makes 110%.', line: '100% + 10% = <b>110%</b>' },
    { say: '110% means 110 out of 100. As a decimal, that is 1.1.', line: '110 ÷ 100 = <b>1.1</b>' },
    { say: 'So to grow for one year, multiply by 1.1.', line: '100 × 1.1 = <b>110</b>', clear: true },
    { ask: 'The next year starts at $110. Multiply by 1.1 again. How much is there after 2 years?', say: 'It grows by more now: 10% of 110 is 11. So after 2 years there is $121.', line: '110 × 1.1 = <b>121</b>', miss: [[120, 'That adds $10 again. But 10% of 110 is 11.'], [111.1, 'That is 110 + 1.1. Multiply.']] },
    { say: 'You multiplied 100 by 1.1 two times. The small 2 counts the years.', line: `100 × ${X('1.1', 2)} = <b>121</b>` },
    { say: '1.1 is 1 + 0.1. The 1 is the 100% you keep. The 0.1 is the 10% you get.', line: `<u>121</u> = <u>100${X('(1 + 0.1)', 2)}</u>`, clear: true },
    { say: `With letters: ${y} is the amount at the end, and ${a} is the start. ${rr} is the rate, 10% or 0.1 here. ${t} counts the years.`, line: `<b>${y}</b> = <b>${a}${X(`(1 + ${rr})`, t)}</b>` },
    { say: 'What if $100 shrinks 10% each year? That is called <b>decay</b>. You lose 0.1, so you keep only 0.9.', line: '1 − 0.1 = <b>0.9</b>', clear: true, pic: pic(150, money(100, 0, '$100', '') + G(S(10), money(90, 1, '$90', '− $10', 90, 100)) + G(S(11), money(81, 2, '$81', '− $9', 81, 90))) },
    { say: 'Multiply by 0.9. After 1 year, there is $90 left.', line: '100 × 0.9 = <b>90</b>' },
    { ask: 'Multiply by 0.9 again. How much is left after 2 years?', say: '10% of 90 is 9, so $9 goes away. There is $81 left.', line: '90 × 0.9 = <b>81</b>', miss: [[80, 'That takes away $10 again. But 10% of 90 is 9.'], [9, 'That is 10% of 90, the part that goes away.'], [89.1, 'That is 90 − 0.9. Multiply.']] },
    { say: 'Now you do the work. $80 grows 25% each year. How much is there after 2 years?', clear: 'more', pic: pic(150, money(80, 0, '$80', '') + G(S(15), money(100, 1, '$100', '+ $20', 80)) + G(S(16), money(125, 2, '$125', '+ $25', 100))) },
    { ask: 'You keep 100% and get 25% more. What percent is that?', say: '100% + 25% is 125%.', line: '100% + 25% = <b>125%</b>', miss: [[25, 'That is only the new part. You keep the 100% too.'], [75, 'That is 100% − 25%. It grows, so add.']] },
    { ask: 'Write 125% as a decimal.', say: '125% means 125 out of 100. That is 1.25.', line: '125 ÷ 100 = <b>1.25</b>', miss: [[12.5, 'That is 125 ÷ 10. Percent means out of 100.'], [.25, 'That is only 25%. 125% is more than 1.']] },
    { ask: 'Multiply by 1.25. How much is there after 1 year?', say: '80 × 1.25 is 100. It grew by $20, and that is 25% of 80.', line: '80 × 1.25 = <b>100</b>', miss: [[105, 'That is 80 + 25. But 25% of 80 is 20.'], [20, 'That is only the new part. The $80 stays too.'], [81.25, 'That is 80 + 1.25. Multiply.']] },
    { ask: 'The next year starts at $100. How much is there after 2 years?', say: '25% of 100 is 25. So after 2 years there is $125.', line: '100 × 1.25 = <b>125</b>', miss: [[120, 'That adds $20 again. But 25% of 100 is 25.'], [101.25, 'That is 100 + 1.25. Multiply.']] },
  ],
  ratexp: [
    { say: 'What could 9<sup>1/2</sup> mean? Take two of them and multiply, like two sides of a square.', line: `<u>${X(9, '1/2')} × ${X(9, '1/2')}</u>`,
      pic: pic(178, grid(106, 30, 3, 3, 40, 'k1') + G(S(1, 3), say(166, 20, pow(9, '1/2')) + say(98, 96, pow(9, '1/2'), 'end')) + G(S(4), say(166, 20, '3', 'big2 t1') + say(96, 98, '3', 'big2 t1 end')) + say(166, 98, '9', 'huge halo', S(3))) },
    { say: 'To multiply powers of the same number, you add the small numbers.', line: `= <u><b>${X(9, '1/2 + 1/2')}</b></u>` },
    { say: '½ + ½ is 1, and 9¹ is just 9.', line: `= <b>9</b>` },
    { say: 'So 9<sup>1/2</sup> times itself is 9. Which number does that? It is 3, the square root of 9.', line: `${X(9, '1/2')} = √9 = <b>3</b>`, clear: true },
    { say: 'Now 8<sup>1/3</sup>. Multiply three of them. ⅓ + ⅓ + ⅓ is 1, so together they make 8.', line: `${X(8, '1/3')} × ${X(8, '1/3')} × ${X(8, '1/3')} = 8`, clear: true,
      pic: pic(178, shape([[85, 56], [135, 22], [235, 22], [185, 56]], 'k0') + shape([[185, 156], [185, 56], [235, 22], [235, 122]], 'k1 hi') + grid(85, 56, 2, 2, 50, 'k1') + G(S(10), grid(85, 56, 2, 2, 50, 'k2')) + line('M110 39H210V139M135 56L185 22M185 106L235 72', 'thin2') + [pow(8, '1/3'), '2'].map((s, i) => G(S(5 + i, i ? undefined : 5), say(135, 175, s, 't1') + say(76, 112, s, 'end t1') + say(213, 154, s, 'st t1'))).join('') + say(135, 114, '4', 'huge halo', S(10))) },
    { say: '2 × 2 × 2 is 8. So 8<sup>1/3</sup> is 2, the <b>cube root</b> of 8. The sign for it is √ with a small 3.', line: `${X(8, '1/3')} = ∛8 = <b>2</b>`, clear: true },
    { say: `Now the small number is ⅔. That is ⅓ + ⅓. So ${X(8, '2/3')} is ${X(8, '1/3')} times ${X(8, '1/3')}.`, line: `<u>${X(8, '2/3')}</u>`, clear: true },
    { say: 'So first take the cube root. Then multiply it by itself. That is what the small 2 says.', line: `= <b><u>(${X(8, '1/3')})</u><sup>2</sup></b>` },
    { say: 'The cube root of 8 is 2.', line: '= <u><b>2</b><sup>2</sup></u>' },
    { ask: `What does ${X(2, 2)} turn into?`, say: '2 × 2 is 4, like the front of the cube.', line: '= <b>4</b>', miss: [[2, 'That is the cube root. The small 2 says to multiply it by itself.'], [8, 'That is 2 × 2 × 2. The small number is 2.']] },
    { say: 'Last, 16<sup>3/4</sup>. The bottom is 4. 2 × 2 × 2 × 2 is 16, so the <b>4th root</b> of 16 is 2.', line: `${X(16, '1/4')} = <b>2</b>`, clear: true,
      pic: pic(178, line('M20 46v-10h280v10', 'w0') + say(160, 26, '16', 'big2') + each(4, i => box(20 + 74 * i, 58, 58, 58, 'k0', 'rx="8"') + (i < 3 ? box(20 + 74 * i, 58, 58, 58, 'k1', `rx="8" ${S(i ? 12 : 11)}`) + say(86 + 74 * i, 94, '×') : '') + say(49 + 74 * i, 97, '2', 'big')) + G(S(11, 11), line('M20 126v10h58v-10', 'w1') + say(49, 164, pow(16, '1/4'), 't1')) + G(S(12), line('M20 126v10h206v-10', 'w1') + say(123, 164, pow(16, '3/4'), 't1'))) },
    { ask: 'The top number is 3, so take three of these 2s. How much do they make?', say: '2 × 2 × 2 is 8.', line: `${X(16, '3/4')} = ${X(2, 3)} = <b>8</b>`, miss: [[6, 'That is 2 × 3. Multiply three 2s.'], [12, 'That is three quarters of 16. Here you multiply three 2s.'], [16, 'That is all four 2s. Take only three.']] },
    { say: `With letters, <i>n</i> is the bottom. It says which root. <i>m</i> is the top. It is the power of that root.`, line: `${X(x, '<i>m</i>/<i>n</i>')} = (${X(x, '1/<i>n</i>')})<sup><i>m</i></sup>`, clear: true },
    { say: `Now you do the work. What is ${X(25, '3/2')}?`, line: `<u>${X(25, '3/2')}</u>`, clear: 'more',
      pic: pic(178, say(160, 66, pow(25, '3/2'), 'huge') + box(20, 104, 134, 58, 'k1', 'rx="9"') + say(87, 128, 'bottom 2', 't1') + say(87, 150, 'square root', 'sm') + box(166, 104, 134, 58, 'k2', 'rx="9"') + say(233, 128, 'top 3', 't2') + say(233, 150, 'power of 3', 'sm')) },
    { say: 'The bottom is 2, so take the square root. The top is 3, and that is the power.', line: `= <b><u>(√25)</u><sup>3</sup></b>` },
    { ask: 'What does √25 turn into?', say: '5 × 5 is 25. So √25 is 5.', line: '= <u><b>5</b><sup>3</sup></u>', miss: [[12.5, 'That is half of 25. Which number times itself is 25?']] },
    { ask: `What does ${X(5, 3)} turn into?`, say: '5 × 5 is 25, and 25 × 5 is 125.', line: '= <b>125</b>', miss: [[15, `That is 5 × 3. ${X(5, 3)} is 5 × 5 × 5.`], [25, 'That is 5 × 5. One more 5 is missing.'], [37.5, 'That is 25 × 3 ÷ 2. The bottom of the exponent is a root, not a division.']] },
  ],
};
