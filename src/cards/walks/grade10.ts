import { G, arc, box, dot, each, grid, line, polar, px, range, say, shape } from '../draw';
import type { Point } from '../draw';
import { F, X } from '../helpers';
import { M, S, pic } from '../walk';
import type { Stop } from '../types';

const x = '<i>x</i>', y = '<i>y</i>', c = '<i>c</i>', b = '<i>b</i>', v = (t: string) => `<tspan class="v">${t}</tspan>`;

const add = (p: Point, dx: number, dy: number): Point => [p[0] + dx, p[1] + dy];
const go = ([a, b]: Point) => `translate(${px(a)}px,${px(b)}px)`;
/** A group whose own (0, 0) is at p. */
const at = (p: Point, inside: string) => G(`transform="translate(${px(p[0])} ${px(p[1])})"`, inside);
const seg = (p: Point, q: Point, k: string, a = '') => line(`M${p.map(px).join(' ')}L${q.map(px).join(' ')}`, k, a);
/** Which way q is from p, in degrees. */
const dir = (p: Point, q: Point) => Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI;
/** The angle at p between the ways to q and to r: where it starts, and how big it is. */
const between = (p: Point, q: Point, r: Point) => { const f = dir(p, q), t = dir(p, r), size = (t - f + 360) % 360; return size > 180 ? [t, 360 - size] : [f, size]; };
const angle = (p: Point, q: Point, r: Point, k: string, size = 24, a = '') => { const [from, by] = between(p, q, r); return arc(...p, size, from, from + by, k, a, true); };
/** The name of that angle, d away from p. */
const angled = (p: Point, q: Point, r: Point, t: string, d: number, k = 'sm', a = '') => { const [from, by] = between(p, q, r), [lx, ly] = polar(...p, d, from + by / 2); return say(lx, ly + 5, t, k, a); };
/** The little square in a right angle that opens from d to d + 90. */
const right = (p: Point, d: number, a = '', size = 13) => { const q = polar(...p, size, d), r = polar(...p, size, d + 90); return line(`M${q.map(px).join(' ')}L${px(q[0] + r[0] - p[0])} ${px(q[1] + r[1] - p[1])}L${r.map(px).join(' ')}`, 'w0', a); };
/** The name of a side, on the left when you go from p to q. It is as far away as it has to be. */
const beside = (p: Point, q: Point, t: string, k = '', a = '', gap = 7) => {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / len, ny = (p[0] - q[0]) / len, d = gap + Math.abs(nx) * (k.includes('big2') ? 5.6 : 4.7) * t.replace(/<[^>]+>/g, '').length + Math.abs(ny) * 7;
  return say((p[0] + q[0]) / 2 + nx * d, (p[1] + q[1]) / 2 + ny * d + 6, t, k, a);
};

// Midpoint: a grid with its numbers at the bottom and at the left. The points are (2, −3) and (8, 1).
const MX = (n: number) => 54 + 25 * n, MY = (n: number) => 60 - 25 * n, MA: Point = [MX(2), MY(-3)], MB: Point = [MX(8), MY(1)], MM: Point = [MX(5), MY(-1)];

// The same for (−4, 7) and (6, 3).
const NX = (n: number) => 140 + 20 * n, NY = (n: number) => 172 - 20 * n;

// Perpendicular lines: a grid, and a step of 3 up and 1 to the right on the line through O.
const U = 26, O: Point = [147, 114], step = seg([0, 0], [0, -3 * U], 'w2 w9') + seg([0, -3 * U], [U, -3 * U], 'w1 w9') + seg([-2 / 3 * U, 2 * U], [4 / 3 * U, -4 * U], 'w0');

const ngon = (n: number, r: number, cy: number, from = 90) => range(n).map(i => polar(160, cy, r, from + 360 / n * i));
const FIVE = ngon(5, 88, 94), EIGHT = ngon(8, 86, 92, 67.5), TEN = ngon(10, 86, 94);
const KINDS = ['k1', 'k2', 'k0'], ARCS = ['k1 hi', 'k2', 'mid'];

// A walk around a shape with four sides. TURNS says which way each side goes, and WALK where the corners are.
const TURNS = [0, 75, 170, 250, 360], WALK: Point[] = [[80, 146], [210, 146], [234.6, 54.2], [120.7, 34.1], [80, 146]];
const turned = (i: number) => `rotate(${-TURNS[i]}deg)`, NAMES = [75, 95, 80, 110];

/** A box in 3D. p is its front bottom left corner, w its front, d how far its back is moved, h its height. */
const solid = (p: Point, w: number, d: Point, h: number) => { const low = [p, add(p, w, 0), add(p, w + d[0], -d[1]), add(p, d[0], -d[1])]; return { low, high: low.map(q => add(q, 0, -h)), tip: add(p, (w + d[0]) / 2, -d[1] / 2 - h) }; };
const boxed = ({ low, high }: ReturnType<typeof solid>, a = '') => G(a, shape(high, 'w0') + low.slice(0, 3).map((q, i) => seg(q, high[i], 'w0')).join('') + seg(low[0], low[1], 'w0') + seg(low[1], low[2], 'w0') + seg(low[3], high[3], 'gone') + seg(low[3], low[0], 'gone') + seg(low[3], low[2], 'gone'));
const pyramid = (low: Point[], tip: Point) => shape([low[0], low[1], tip], 'k1') + shape([low[1], low[2], tip], 'k1 hi') + low.slice(0, 3).map((q, i) => i === 1 ? '' : seg(low[3], q, 'gone')).join('') + seg(low[3], tip, 'gone');
const CUBE = solid([92, 166], 96, [40, 28], 96), CM: Point = [160, 104], HALF = solid([92, 166], 96, [40, 28], 48), TALL = solid([82, 168], 110, [44, 28], 132), SLIM = solid([104, 168], 84, [28, 18], 140);
// The other five pyramids in the cube: their bases, and where each one comes from.
const FIVEP: [Point[], Point][] = [[CUBE.high, [0, -28]], [[CUBE.low[0], CUBE.low[3], CUBE.high[3], CUBE.high[0]], [-36, 0]], [[CUBE.low[1], CUBE.low[2], CUBE.high[2], CUBE.high[1]], [36, 0]], [[CUBE.low[2], CUBE.low[3], CUBE.high[3], CUBE.high[2]], [22, -15]], [[CUBE.low[0], CUBE.low[1], CUBE.high[1], CUBE.high[0]], [-22, 15]]];

// Half a square. Its right angle is at Q[1].
const Q: Point[] = [[96, 24], [96, 154], [226, 154], [226, 24]];
const half = (leg: string, long: string) => pic(184, shape([Q[0], Q[1], Q[2]], 'k1') + seg(Q[0], Q[2], 'w2') + right(Q[1], 0) + beside(Q[1], Q[0], leg, 'big2') + beside(Q[2], Q[1], leg, 'big2') + beside(Q[0], Q[2], long, 't2 big2'));

// An equilateral triangle, 172 long and cut in the middle.
const EL: Point = [70, 166], EF: Point = [156, 166], ET: Point = [156, 17], ER: Point = [242, 166];

// A right triangle with sides 3, 4 and 5. θ is at the left.
const tri345 = (u: number, [ax, ay]: Point): Point[] => [[ax, ay], [ax + 4 * u, ay], [ax + 4 * u, ay - 3 * u]];
const RT = tri345(37, [84, 120]);
/** lit: the sides that this step is about. */
const named = (lit: string, theta = true) => pic(148, shape(RT, 'k0') + right(RT[1], 90) + (theta ? angle(RT[0], RT[1], RT[2], 'k0 mid', 34) + angled(RT[0], RT[1], RT[2], v('θ'), 47, '') : '')
  + (lit.includes('o') ? seg(RT[1], RT[2], 'w2 w9') + say(RT[1][0] + 10, 70, '3', 't2 st big2') + say(RT[1][0] + 10, 90, 'opposite', 't2 st sm') : '')
  + (lit.includes('a') ? seg(RT[0], RT[1], 'w1 w9') + say(158, 144, '<tspan class="big2">4</tspan> adjacent', 't1 sm') : '')
  + (lit.includes('h') ? seg(RT[0], RT[2], 'w0 w9') + say(142, 52, 'hypotenuse <tspan class="big2">5</tspan>', 'end sm') : ''));

// An angle on the edge of a circle. Its arc is 100°: 40° and 60°.
const IO: Point = [160, 106], IR = 80, on = (d: number) => polar(...IO, IR, d), IP = on(90), IA = on(230), IB = on(330), IQ = on(270);
const ring = dot(...IO, 'w0', IR), hundred = angle(IO, IA, IB, 'k0 mid', 26) + angled(IO, IA, IB, '100°', 44, '');

// A circle with its center at (2, 1) and a radius of 5. One unit is 17.4 wide. The points on its edge are (5, 5), (6, 4) and (−1, 5).
const CC: Point = [150, 98], CU = 17.4, C1 = add(CC, 3 * CU, -4 * CU), C2 = add(CC, 4 * CU, -3 * CU), C3 = add(CC, 3 * CU, 0), C4 = add(CC, 4 * CU, 0), C5 = add(CC, -3 * CU, 0), C6 = add(CC, -3 * CU, -4 * CU);
/** The equation of a circle, with the way across in blue and the way up in orange. */
const circle = (across: string, up: string, r: string) => `(<span class="c1">${across}</span>)² + (<span class="c2">${up}</span>)² = ${r}`;

/** A box of small blocks, w across, d deep and h tall. (x0, y0) is its front bottom left corner. */
function blocks(x0: number, y0: number, w: number, d: number, h: number, u: number, a = '') {
  const dx = .5 * u, dy = .34 * u, W = w * u, H = h * u, D: Point = [d * dx, d * dy];
  return G(a, box(x0, y0 - H, W, H, 'k1') + shape([[x0, y0 - H], [x0 + D[0], y0 - H - D[1]], [x0 + W + D[0], y0 - H - D[1]], [x0 + W, y0 - H]], 'k0') + shape([[x0 + W, y0], [x0 + W, y0 - H], [x0 + W + D[0], y0 - H - D[1]], [x0 + W + D[0], y0 - D[1]]], 'k1 hi')
    + line(each(w - 1, i => `M${px(x0 + u * (i + 1))} ${y0}v${-H}l${px(D[0])} ${px(-D[1])}`) + each(h - 1, i => `M${x0} ${px(y0 - u * (i + 1))}h${W}l${px(D[0])} ${px(-D[1])}`) + each(d - 1, i => `M${px(x0 + dx * (i + 1))} ${px(y0 - H - dy * (i + 1))}h${W}v${H}`), 'thin2'));
}
/** The blocks with the length of each side. lit: the side that just got longer, or all of them. */
const bricks = (w: number, d: number, h: number, lit: number, a: string) => { const u = 54, p: Point = [86, 160], q = add(p, w * u, 0), k = (i: number) => `big2 ${lit === i || lit === 4 ? 't2' : 'mute'}`; return G(a, blocks(...p, w, d, h, u) + beside(q, p, `${w}`, k(1)) + beside(add(q, .5 * d * u, -.34 * d * u), q, `${d}`, k(2)) + beside(p, add(p, 0, -h * u), `${h}`, k(3))); };
const can = (cx: number, y0: number, r: number, h: number, k = 'k1') => { const e = r * .26; return line(`M${cx - r} ${px(y0 - h)}V${y0}A${r} ${px(e)} 0 0 0 ${cx + r} ${y0}V${px(y0 - h)}Z`, k) + `<ellipse cx="${cx}" cy="${px(y0 - h)}" rx="${r}" ry="${px(e)}" class="${k}"/>`; };

// Three sticks. The long one is 8, and one unit is 33 wide.
const TU = 33, TL: Point = [28, 140], TR: Point = [292, 140];
/** A stick that is fixed at one end. deg: how far it is lifted at each step. */
const stick = (p: Point, len: number, k: string, side: 1 | -1, deg: Record<number, number>, a: string) => at(p, G(a, G(M(Object.fromEntries(Object.entries(deg).map(([t, d]) => [t, `rotate(${-side * d}deg)`]))), seg([0, 0], [side * len * TU, 0], k + ' w9'))));

// Two triangles that match. The second one is 156 to the right.
const TA: Point = [18, 150], TB: Point = [136, 150], TC: Point = [52, 58], over = 156;
const twice = (inside: string) => inside + at([over, 0], inside);
const [sAB, sAC, sBC] = [seg(TA, TB, 'w1 w9'), seg(TA, TC, 'w1 w9'), seg(TB, TC, 'w1 w9')];
const letter = (p: Point, q: Point) => beside(p, q, 'S', 't1');
const corner = (p: Point, q: Point, r: Point) => angle(p, q, r, 'k2', 28), cornerA = (p: Point, q: Point, r: Point, d = 41) => angled(p, q, r, 'A', d, 't2');
const gray = shape([TA, TB, TC], 'k0');
// Two sides and an angle that is not between them. The last side is 112 long and hits the bottom in two places.
const WA: Point = [44, 152], WC: Point = polar(...WA, 152, 40), WH = Math.sqrt(112 ** 2 - (WA[1] - WC[1]) ** 2), W1: Point = [WC[0] - WH, 152], W2: Point = [WC[0] + WH, 152];

// A line that touches a circle. The radius is 3 and the line to P is 4. One unit is 27.
const NO: Point = [104, 88], NT: Point = [104, 169], NP: Point = [212, 169], NQ: Point = [200, 169];

// 50 students: 20 in band and 30 not. All areas are right.
const BX = 20, BW = 112, BH = 128, BY = 34;

export const GRADE10: Record<string, Stop[]> = {
  mid: [
    { say: 'The <b>midpoint</b> is the point in the middle. Where is it between (2, −3) and (8, 1)?',
      pic: pic(186, grid(MX(0), MY(2), 9, 6, 25, 'none') + line(`M${MX(0)} ${MY(0)}H${MX(9)}`, 'thin2') + line(`M${MX(0)} ${MY(2)}V${MY(-4)}H${MX(9)}`, 'w0')
        + each(10, i => say(MX(i), MY(-4) + 19, i, 'sm mute', [2, 5, 8].includes(i) ? S(1, i === 5 ? 2 : 1) : '')) + each(7, i => say(MX(0) - 8, MY(i - 4) + 5, i < 4 ? `−${4 - i}` : i - 4, 'sm mute end', [1, 3, 5].includes(i) ? S(1, i === 3 ? 9 : 7) : ''))
        + G(S(2), [2, 8].map(n => say(MX(n), MY(-4) + 19, n, 't1')).join('') + say(MX(5), MY(-4) + 19, 5, 't1', S(3)))
        + G(S(2, 7), seg(MA, [MX(2), MY(-4)], 'w1 dash') + seg(MB, [MX(8), MY(-4)], 'w1 dash')) + G(S(3, 7), [[2, 1], [8, -1]].map(([n, way]) => at([MX(n), MY(-4)], G(M({ 1: 'scaleX(0)', 3: 'none' }), line(`M0 0h${way * 73}m${-9 * way} -6l${9 * way} 6l${-9 * way} 6`, 'w1')) + say(way * 38, -7, '3', 't1 halo'))).join(''))
        + G(S(8), say(MX(0) - 8, MY(-3) + 6, '−3', 't2 end') + say(MX(0) - 8, MY(1) + 6, 1, 't2 end') + seg(MA, [MX(0), MY(-3)], 'w2 dash') + seg(MB, [MX(0), MY(1)], 'w2 dash')) + say(MX(0) - 8, MY(-1) + 6, '−1', 't2 end', S(10))
        + G(S(10), seg(MM, [MX(5), MY(-4)], 'w1 dash') + seg(MM, [MX(0), MY(-1)], 'w2 dash'))
        + seg(MA, MB, 'w0') + dot(...MA, 'ink', 6) + dot(...MB, 'ink', 6) + say(MA[0] - 14, MA[1] - 13, '(2, −3)', 'sm halo', S(1, 7)) + say(MA[0] + 6, MA[1] + 19, '(2, −3)', 'sm st halo', S(8)) + say(MB[0] + 6, MB[1] - 9, '(8, 1)', 'sm st halo') + G(S(10), dot(...MM, 'dot1', 7) + say(MM[0] + 9, MM[1] + 20, '(5, −1)', 'st t1 halo'))) },
    { say: 'First look only across. One point is at 2, and the other one is at 8.' },
    { say: 'Walk in from both ends, one step at a time. After 3 steps you meet at 5. So 5 is the middle.' },
    { say: 'The 2 went up by 3, and the 8 went down by 3. So the sum is still the same.', line: '2 + 8 = 5 + 5' },
    { say: '5 + 5 is 2 times the middle. So add the two numbers and take half. That is called their <b>average</b>.', line: F('<u>2 + 8</u>', 2), clear: true },
    { say: '2 + 8 turns into 10.', line: `= <u>${F('<b>10</b>', 2)}</u>` },
    { say: 'Half of 10 is 5. It is the same 5.', line: '= <b>5</b>' },
    { say: 'Now look up and down. The points are at −3 and at 1. Do the same with them.', line: F('<u>−3 + 1</u>', 2), clear: true },
    { ask: 'What does −3 + 1 turn into?', say: 'From −3 it is 1 up. That is −2.', miss: [[-4, 'That is −3 − 1. From −3, go 1 up.'], [2, 'Look at the sign. 1 more than −3 is still less than 0.'], [4, 'That is how far apart the two numbers are. Add them.']], line: `= <u>${F('<b>−2</b>', 2)}</u>` },
    { ask: 'What is half of −2?', say: 'It is −1. Put it together with the 5 from before. The midpoint is (5, −1).', miss: [[1, 'Half of a negative number is negative too.'], [-4, 'That is 2 times −2. Take half.'], [-2, 'That is the sum of the two numbers. Take half of it.']], line: '= <b>−1</b>' },
    { say: `With letters, (${x}<sub>1</sub>, ${y}<sub>1</sub>) is the first point and (${x}<sub>2</sub>, ${y}<sub>2</sub>) is the second. Do the ${x}’s first, then the ${y}’s.`, line: `(${F(`${x}<sub>1</sub> + ${x}<sub>2</sub>`, 2)}, ${F(`${y}<sub>1</sub> + ${y}<sub>2</sub>`, 2)})`, clear: true },
    { say: 'Now you do the work. Where is the middle between (−4, 7) and (6, 3)?', clear: 'more', pic: pic(196, grid(NX(-5), NY(8), 12, 8, 20, 'none') + line(`M${NX(-5)} ${NY(0)}H${NX(7)}M${NX(0)} ${NY(0)}V${NY(8)}`, 'w0') + [-4, -2, 2, 4, 6].map(n => say(NX(n), NY(0) + 19, n < 0 ? `−${-n}` : n, 'sm mute')).join('') + [2, 4, 6, 8].map(n => say(NX(0) - 7, NY(n) + 5, n, 'sm mute end halo')).join('')
      + G(S(14), line(`M${NX(1)} ${NY(0)}V${NY(5)}`, 'w1 dash') + say(NX(1), NY(0) + 19, 1, 't1')) + G(S(16), line(`M${NX(0)} ${NY(5)}H${NX(1)}`, 'w2 dash') + say(NX(0) - 7, NY(5) + 6, 5, 't2 end halo')) + seg([NX(-4), NY(7)], [NX(6), NY(3)], 'w0') + dot(NX(-4), NY(7), 'ink', 6) + dot(NX(6), NY(3), 'ink', 6) + say(NX(-4), NY(7) - 11, '(−4, 7)', 'sm halo') + say(NX(6) - 4, NY(3) + 20, '(6, 3)', 'sm halo') + G(S(17), dot(NX(1), NY(5), 'dot1', 7) + say(NX(1) + 8, NY(5) - 10, '(1, 5)', 'st t1 halo'))) },
    { ask: `Look only across. What do the two ${x}’s add up to?`, say: `The ${x}’s are −4 and 6. Together they are 2.`, line: '−4 + 6 = <b>2</b>', miss: [[10, 'The first one is −4, not 4. Start at −4 and go 6 up.'], [-2, 'Look at the sign. The 6 is bigger than the 4, so the sum is more than 0.'], [-10, 'That is −4 − 6. Add the 6.']] },
    { ask: `Take half of it. What is the ${x} of the midpoint?`, say: 'Half of 2 is 1.', line: '2 ÷ 2 = <b>1</b>', miss: [[4, 'That is 2 times 2. Take half.'], [2, 'That is the sum. Take half of it.']] },
    { ask: `Now look up and down. What do the two ${y}’s add up to?`, say: `The ${y}’s are 7 and 3. Together they are 10.`, line: '7 + 3 = <b>10</b>', miss: [[4, 'That is how far apart they are. Add the two numbers.']] },
    { ask: `Take half of it. What is the ${y} of the midpoint?`, say: 'Half of 10 is 5.', line: '10 ÷ 2 = <b>5</b>', miss: [[20, 'That is 2 times 10. Take half.'], [10, 'That is the sum. Take half of it.']] },
    { say: `Put the two together. The ${x} comes first.`, line: 'midpoint (1, 5)', clear: true },
  ],
  perp: [
    { say: '<b>Slope</b> tells how steep a line is. This line goes 3 up for every 1 to the right.', line: `slope = ${F('<span class="c2">3</span>', '<span class="c1">1</span>')} = <b>3</b>`,
      pic: pic(176, grid(43, 10, 9, 6, U, 'none') + at(O, step + say(-11, -1.5 * U + 7, '3', 't2 big2 halo') + say(U / 2, -3 * U - 9, '1', 't1 big2 halo')
        + G(S(2, 2), G(M({ 1: 'none', 2: `translateX(${-3 * U}px)` }), step)) + G(S(3), G(M({ 1: 'none', 3: 'rotate(90deg)' }), step)) + right([0, 0], 161.57, S(3)) + G(S(4), say(1.6 * U, -10, '3', 't2 big2 halo') + say(3 * U + 12, U / 2 + 7, '1', 't1 big2 halo')))) },
    { ask: '<b>Parallel</b> lines never meet. Slide this line over to get one. What is the slope of the new line?', say: 'It leans the same way as before. So its slope is 3 too.', miss: [[-3, 'It leans the same way, so the sign stays the same.'], [1 / 3, 'It still goes 3 up for every 1 to the right. So the slope does not change.']], line: 'parallel: slope <b>3</b>' },
    { say: '<b>Perpendicular</b> lines cross at a right angle, 90°. So turn the line by a quarter turn.', line: `<u>${F('<span class="c2">3</span>', '<span class="c1">1</span>')}</u>`, clear: true },
    { say: 'The 3 went up. Now it goes across. The 1 went across. Now it goes down. So flip the fraction.', line: `<b>${F('<span class="c1">1</span>', '<span class="c2">3</span>')}</b>` },
    { say: 'The new line goes down on its way to the right. So its slope is negative.', line: `<b>−</b>${F('<span class="c1">1</span>', '<span class="c2">3</span>')}` },
    { say: 'Now start with a slope of −4. Which slope is perpendicular to it? Write 4 as a fraction: 4 over 1.', line: `−<u>${F(4, 1)}</u>`, clear: true,
      pic: pic(176, grid(43, 10, 9, 6, U, 'none') + at([160, 88], seg([-.72 * U, -2.9 * U], [.72 * U, 2.9 * U], 'w0') + say(-1.1 * U, -2 * U, '−4', 'end big2 halo') + G(S(8), seg([-4 * U, U], [4 * U, -U], 'w1') + right([0, 0], 14.04) + say(3 * U, -1.25 * U, '¼', 't1 big2 halo')))) },
    { say: 'Flip the fraction. The 4 goes to the bottom, and the 1 goes to the top.', line: `<u>−<b>${F(1, 4)}</b></u>` },
    { ask: 'Now change the sign. What is the perpendicular slope? Write it as a fraction.', say: 'The minus goes away. The blue line has this slope, and it is perpendicular.', miss: [[-1 / 4, 'The sign has to change. A minus turns into a plus.'], [4, 'That is not flipped. Change only the sign of the new fraction.'], [-4, 'That is the slope from the start. Use the flipped fraction, and change its sign.']], line: `<b>${F(1, 4)}</b>` },
    { say: `Now you do the work. A line has a slope of −${F(1, 3)}. Which slope is perpendicular to it?`, line: `−<u>${F(1, 3)}</u>`, clear: 'more',
      pic: pic(176, grid(43, 10, 9, 6, U, 'none') + at([160, 88], seg([-4 * U, -4 / 3 * U], [4 * U, 4 / 3 * U], 'w0') + say(-3 * U, -1.5 * U, '−⅓', 'big2 halo') + G(S(11), seg([-.93 * U, 2.8 * U], [.93 * U, -2.8 * U], 'w1') + right([0, 0], -18.43) + say(1.1 * U, -2 * U, '3', 't1 big2 st halo')))) },
    { ask: `Flip ${F(1, 3)}. Which whole number is that?`, say: 'The 3 goes to the top, and the 1 goes to the bottom. 3 over 1 is 3.', line: '<u>−<b>3</b></u>', miss: [[1 / 3, 'That is not flipped. The 3 has to go to the top.'], [-3, 'The minus is there already. Type only the number.']] },
    { ask: 'Change the sign. What is the perpendicular slope?', say: 'The minus goes away. The blue line goes up, and it makes a right angle with the first line.', line: '<b>3</b>', miss: [[-3, 'The sign has to change. A minus turns into a plus.'], [1 / 3, 'Only the sign changes now. The 3 stays.']] },
  ],
  polysum: [
    { say: 'A shape with straight sides is called a <b>polygon</b>. What do the 5 angles in this one add up to?',
      pic: pic(180, shape(FIVE, 'k0') + G(S(1, 1), FIVE.map((p, i) => angle(p, FIVE[(i + 1) % 5], FIVE[(i + 4) % 5], 'k2', 20)).join('')) + each(3, i => { const t = [FIVE[0], FIVE[i + 1], FIVE[i + 2]]; return G(S(i ? 3 : 2), shape(t, KINDS[i])
        + G(S(4, 4), t.map((p, k) => angle(p, t[(k + 1) % 3], t[(k + 2) % 3], ARCS[i], 20)).join('')) + [S(1, 3), S(5)].map(a => say([113, 160, 207][i], [83, 128, 83][i], '180°', '', a)).join('')); })
        + G(S(6), seg(FIVE[0], FIVE[1], 'w2 w9') + seg(FIVE[0], FIVE[4], 'w2 w9') + [1, 2, 3].map(i => seg(FIVE[i], FIVE[i + 1], 'w1 w9')).join(''))) },
    { say: 'The angles of a triangle add up to 180°. So cut the shape into triangles. Start at one corner.', line: '180' },
    { say: 'Draw one more line from the same corner. Now the whole shape is cut into 3 triangles.', line: '180 <b>+ 180 + 180</b>' },
    { say: 'Look at the corners. The angles of the triangles fill all 5 angles of the shape.' },
    { say: 'So add up the 3 triangles.', line: '3 × 180 = <b>540°</b>' },
    { say: 'Why 3? Each triangle ends on one blue side. The 2 orange sides touch the corner you started at.', line: '5 − 2 = <b>3</b>' },
    { say: 'So you don’t have to draw. For a shape with 8 sides, take away 2, and multiply by 180.', line: '<u>(8 − 2)</u> × 180', clear: true,
      pic: pic(180, shape(EIGHT, 'k0') + G(S(8), each(6, i => shape([EIGHT[0], EIGHT[i + 1], EIGHT[i + 2]], i % 2 ? 'k2' : 'k1')))) },
    { ask: 'How many triangles is that? What does 8 − 2 turn into?', say: '8 sides make 6 triangles.', miss: [[8, 'That is the number of sides. There are 2 fewer triangles.'], [7, 'Take away 2, not 1. Two sides touch the corner where you start.'], [10, 'Take 2 away. Don’t add it.']], line: '= <u><b>6</b> × 180</u>' },
    { ask: 'Each of the 6 triangles has 180°. What do they make together?', say: '6 × 180 is 1,080.', miss: [[1440, 'That is 8 × 180. There are 6 triangles.'], [186, 'That is 6 + 180. Each triangle has 180°, so multiply.'], [900, 'That is 5 × 180. There are 6 triangles.']], line: '= <b>1,080°</b>' },
    { say: 'Now you do the work. This shape has 10 sides, and it is <b>regular</b>: all its sides and angles are equal. How big is each angle?', clear: 'more',
      pic: pic(186, shape(TEN, 'k0') + G(S(11), each(8, i => shape([TEN[0], TEN[i + 1], TEN[i + 2]], i % 2 ? 'k2' : 'k1'))) + G(S(13), TEN.map((p, i) => angle(p, TEN[(i + 1) % 10], TEN[(i + 9) % 10], 'k0 mid', 14)).join(''))) },
    { ask: 'Lines from one corner cut it into triangles. How many triangles do you get?', say: 'It is 2 fewer than the number of sides. So there are 8 triangles.', line: '10 − 2 = <b>8</b>', miss: [[10, 'That is the number of sides. There are 2 fewer triangles.'], [9, 'Take away 2, not 1. Two sides touch the corner where you start.'], [12, 'Take 2 away. Don’t add it.']] },
    { ask: 'Each triangle has 180°. What do all the angles add up to?', say: '8 × 180 is 1,440.', line: '8 × 180 = <b>1,440°</b>', miss: [[1800, 'That is 10 × 180. There are 8 triangles.'], [188, 'That is 8 + 180. Each triangle has 180°, so multiply.']] },
    { ask: 'The 10 angles are equal. How big is one of them?', say: 'Divide the sum by the number of angles.', line: '1,440 ÷ 10 = <b>144°</b>', miss: [[180, 'That is 1,440 ÷ 8. There are 8 triangles, but 10 angles.'], [14.4, 'That is 1,440 ÷ 100. Divide by 10.'], [36, 'That is how far you turn at a corner. The question is about the angle inside.']] },
  ],
  extpoly: [
    { say: 'Walk around this <b>polygon</b>, a shape with straight sides. The arrow shows which way you look.',
      pic: pic(196, G(S(1, 5), shape(WALK.slice(0, 4), 'k0')) + NAMES.map((n, i) => { const p = WALK[i + 1], [from, to] = [TURNS[i], TURNS[i + 1]]; return G(S(i + 2), seg(p, polar(...p, 50, from), 'gone', S(i + 2, 5)) + at(p, G(M({ [i + 2]: 'none', 6: `${go([160 - p[0], 98 - p[1]])} scale(2.7)` }), arc(0, 0, 30, from, to, i % 2 ? 'k0 mid' : 'k1', 'vector-effect="non-scaling-stroke"', true)))
        + (([lx, ly]) => say(lx, ly + 6, `${n}°`, 'sm', S(i + 2, 5)))(polar(...p, 47, (from + to) / 2)) + (([lx, ly]) => say(lx, ly + 6, `${n}°`, '', S(6)))(polar(160, 98, 52, (from + to) / 2))); }).join('')
        + at([0, 0], G(S(1, 5), G(M(Object.fromEntries(WALK.map((p, i) => [i + 1, go(p)]))), G(M(Object.fromEntries(WALK.map((_, i) => [i + 1, turned(i)]))) + ' style="transition-delay:.45s"', line('M36 -9L58 0L36 9Z', 'dot2')))))) },
    { say: 'At the corner you turn, here by 75°. This is an <b>exterior angle</b>. Exterior means outside.', line: '75' },
    { say: 'Walk on. At the next corner you turn by 95°. Add it.', line: '75 + 95 = <b>170</b>' },
    { ask: 'Turn again, by 80°. How far did you turn so far?', say: 'Add the 80° to the 170°.', miss: [[80, 'That is only the last turn. Add it to the 170°.'], [240, '70 + 80 is 150. So it is 100 + 150.']], line: '170 + 80 = <b>250</b>' },
    { ask: 'The last turn is 110°. How far did you turn in all?', say: 'It is 360°. Now you are back at the start, and you look the same way as before.', miss: [[350, '50 + 10 is 60. So it is 300 + 60.'], [110, 'That is only the last turn. Add it to the 250°.']], line: '250 + 110 = <b>360°</b>' },
    { say: 'Push all the turns together. They fill one full circle. It is like this for every shape without dents.' },
    { say: 'In a <b>regular</b> shape, all sides and angles are equal. Here 6 equal turns share the 360°.', line: '360 ÷ 6 = <b>60°</b>', clear: true,
      pic: pic(196, (h => shape(h, 'k0') + h.map((p, i) => { const from = -120 + 60 * i; return seg(p, polar(...p, 40, from), 'gone') + arc(...p, 26, from, from + 60, 'k1', '', true) + (([lx, ly]) => say(lx, ly + 6, '60°', 'sm'))(polar(...p, 43, from + 30)); }).join(''))(ngon(6, 62, 98, 180))) },
    { say: 'A regular shape with <i>n</i> sides has <i>n</i> equal turns. So divide 360° by <i>n</i>.', line: 'each turn = 360° ÷ <i>n</i>' },
    { say: 'Now you do the work. This regular shape has 8 sides. How far do you turn at each corner?', line: 'all turns = 360°', clear: 'more',
      pic: pic(196, (h => shape(h, 'k0') + h.map((p, i) => { const from = -112.5 + 45 * i, [lx, ly] = polar(...p, 45, from + 22.5); return seg(p, polar(...p, 38, from), 'gone') + arc(...p, 27, from, from + 45, 'k1', '', true) + G(S(10), say(lx, ly + 6, '45°', 'sm')); }).join(''))(ngon(8, 58, 98, 202.5))) },
    { ask: 'The 8 equal turns share the 360°. How big is each one?', say: '8 × 45 is 360. So each turn is 45°.', line: '360 ÷ 8 = <b>45°</b>', miss: [[60, 'That is 360 ÷ 6. This shape has 8 corners.'], [22.5, 'That is 180 ÷ 8. A full circle has 360°.'], [135, 'That is the angle inside. Find the turn outside.']] },
    { say: 'Now go backward. In another regular shape, each turn is 30°. How many sides does it have?', line: 'each turn = 30°', clear: true,
      pic: pic(196, line('M40 150H130', 'w0') + seg([130, 150], [210, 150], 'gone') + seg([130, 150], polar(130, 150, 100, 30), 'w0') + arc(130, 150, 52, 0, 30, 'k1', '', true) + say(202, 136, '30°', '') + say(232, 78, '?', 'big2 t2', S(11, 11)) + say(232, 78, '12 sides', 'big2 t2', S(12))) },
    { ask: 'How many turns of 30° make 360°? There are as many sides as turns.', say: '12 × 30 is 360. So the shape has 12 sides.', line: '360 ÷ 30 = <b>12</b>', miss: [[6, 'That is 180 ÷ 30. A full circle has 360°.'], [330, 'That is 360 − 30. How many times does 30 fit into 360?'], [10, '10 turns of 30° make only 300°.']] },
  ],
  vpyr: [
    { say: 'A <b>pyramid</b> stands on its <b>base</b>. Here that is a square. Its height goes straight up to the tip.',
      pic: pic(194, pyramid(CUBE.low, CM) + G(S(1, 1), seg([160, 152], CM, 'w2 dash') + say(172, 100, 'height', 't2 st sm') + say(140, 184, 'base', 't1 sm')) + G(S(2, 2), FIVEP.map(([base, from], i) => G(M({ 1: go(from), 2: 'none' }), shape(base, i ? 'cut' : 'k2') + base.map(p => seg(p, CM, i ? 'cut' : 'w2 thin2')).join('') + (i ? '' : shape([base[0], base[1], CM], 'k2') + shape([base[1], base[2], CM], 'k2')))).join('')) + G(S(3), boxed(HALF)) + G(S(3, 3), shape(CUBE.high, 'gone') + CUBE.high.map((p, i) => seg(p, HALF.high[i], 'gone')).join(''))) },
    { say: 'Put 6 of them together, one on each side of a cube. All the tips meet in the middle.', line: 'cube = <b>6</b> pyramids' },
    { say: 'Cut the cube in half. Half of 6 pyramids is as much as 3 pyramids.', line: 'half = <b>3</b> pyramids' },
    { say: 'This half is a box. It has the same base as one pyramid, and the same height.' },
    { say: 'So the box holds as much as 3 pyramids. One pyramid is one third of the box.', line: 'pyramid = <b>⅓</b> of the box' },
    { say: 'Stretch the box and the pyramid to a height of 6. Both grow the same number of times, so it stays ⅓.', clear: true,
      pic: pic(194, pyramid(TALL.low, TALL.tip) + boxed(TALL) + beside(TALL.low[1], TALL.low[0], '5', 'big2') + beside(TALL.low[2], TALL.low[1], '5', 'big2') + beside(TALL.high[2], TALL.low[2], '6', 't2 big2', '', 8) + seg(TALL.low[2], TALL.high[2], 'w2')) },
    { say: 'First find the area of the base. It is a square, 5 by 5.', line: '5 × 5 = <b>25</b>' },
    { ask: 'Multiply by the height, 6. How much does the whole box hold?', say: 'The box holds 25 × 6 = 150.', miss: [[31, 'That is 25 + 6. Multiply the area by the height.'], [125, 'That is 25 × 5. The height is 6.'], [50, 'That is the pyramid already. How much does the whole box hold?']], line: '25 × 6 = <b>150</b>' },
    { ask: 'How much does the pyramid hold?', say: 'The pyramid is one third of the box. So divide by 3.', miss: [[75, 'That is half of the box. It takes 3 pyramids to fill it.'], [450, 'The pyramid is smaller than the box. So divide by 3.'], [150, 'That is the whole box. The pyramid is one third of it.']], line: '150 ÷ 3 = <b>50</b>' },
    { say: 'Now you do the work. The base of this pyramid is 6 by 4, and its height is 10. What is its volume?', clear: 'more',
      pic: pic(194, G(S(12, 12), boxed(SLIM)) + pyramid(SLIM.low, SLIM.tip) + beside(SLIM.low[1], SLIM.low[0], '6', 'big2') + beside(SLIM.low[2], SLIM.low[1], '4', 'big2') + seg(add(SLIM.tip, 0, 140), SLIM.tip, 'w2 dash') + say(SLIM.tip[0] + 8, 110, '10', 't2 big2 st halo')) },
    { ask: 'First the area of the base. It is 6 by 4. How big is it?', say: '6 × 4 is 24.', line: '6 × 4 = <b>24</b>', miss: [[10, 'That is 6 + 4. An area is length times width.'], [20, 'That is the way around the base. Its area is length times width.']] },
    { ask: 'Now a box with this base and this height. How much does it hold?', say: 'The height is 10. So it holds 24 × 10 = 240.', line: '24 × 10 = <b>240</b>', miss: [[34, 'That is 24 + 10. Multiply the area by the height.'], [80, 'That is the pyramid already. How much does the whole box hold?']] },
    { ask: 'What is the volume of the pyramid?', say: '3 pyramids fill the box. So divide by 3.', line: '240 ÷ 3 = <b>80</b>', miss: [[120, 'That is half of the box. It takes 3 pyramids to fill it.'], [240, 'That is the whole box. The pyramid is one third of it.'], [720, 'The pyramid is smaller than the box. So divide by 3.']] },
  ],
  t45: [
    { say: 'Take a square with sides of 1. Cut it from corner to corner. Each half has angles of 45°, 45° and 90°.',
      pic: pic(184, G(M({ 1: 'none', 2: 'translate(26px,-14px)' }), shape([Q[0], Q[2], Q[3]], 'k0', S(1, 1)) + shape([Q[0], Q[2], Q[3]], 'gone', S(2, 2))) + shape([Q[0], Q[1], Q[2]], 'k1') + G(S(1, 2), angle(Q[0], Q[1], Q[2], 'k0 mid', 34) + angle(Q[2], Q[1], Q[0], 'k0 mid', 34) + angled(Q[0], Q[1], Q[2], '45°', 52) + angled(Q[2], Q[1], Q[0], '45°', 54)) + right(Q[1], 0)
        + beside(Q[1], Q[0], '1', 'big2') + beside(Q[2], Q[1], '1', 'big2') + G(S(2, 5), beside(Q[0], Q[2], v('c'), 't2 big2')) + seg(Q[0], Q[2], 'w2', S(2)) + beside(Q[0], Q[2], '√2', 't2 big2', S(6))) },
    { say: `The two equal sides are the <b>legs</b>. The long side is the <b>hypotenuse</b>. How long is it? Call it ${c}.` },
    { say: 'Use the Pythagorean theorem. The hypotenuse squared is leg squared plus leg squared.', line: `${X(c, 2)} = <u>${X(1, 2)}</u> + <u>${X(1, 2)}</u>` },
    { say: `${X(1, 2)} is 1 × 1, and that is 1.`, line: `${X(c, 2)} = <u><b>1</b> + <b>1</b></u>` },
    { say: '1 + 1 turns into 2.', line: `<u>${X(c, 2)}</u> = <u><b>2</b></u>` },
    { say: 'Which number times itself is 2? That is √2, about 1.41.', line: `<b>${c}</b> = <b>√2</b>` },
    { say: 'So the sides are 1, 1 and √2. As a <b>ratio</b>, that is 1 : 1 : √2. It goes leg, leg, hypotenuse.', line: '1 : 1 : √2', clear: true },
    { say: 'Make every side 5 times as long. The hypotenuse is still √2 times a leg.', line: 'hypotenuse = leg × √2', clear: true, pic: half('5', '?') },
    { ask: 'Each leg is 5. How long is the hypotenuse? Type the number in front of √2.', say: 'The hypotenuse is 5 × √2. We write 5√2.', line: '5 × √2 = <b>5</b>√2', pic: half('5', '5√2'), miss: [[10, '10√2 is 2 times as long. The leg is 5, and it is multiplied by √2 only once.'], [25, 'That is 5 × 5. Multiply 5 by √2, so the 5 stays in front of it.'], [7, 'That is 5 + 2. Multiply 5 by √2, so the 5 stays in front of it.']] },
    { say: 'Now go backward. The hypotenuse is 7√2. How long is each leg?', line: '<u>?</u> × √2 = 7√2', clear: true, pic: half('?', '7√2') },
    { ask: 'The hypotenuse is a leg times √2. Which number has to be in front?', say: '7√2 is 7 times √2. So each leg is 7.', miss: [[14, 'That is 7 × 2. The hypotenuse is a leg times √2, not times 2.'], [3.5, 'That is 7 ÷ 2. Take away the √2, and see what is left.'], [49, 'That is 7 × 7. Take away the √2, and see what is left.']], line: '<b>7</b> × √2 = 7√2', pic: half('7', '7√2') },
    { say: 'Now you do the work. Here the hypotenuse is 16, without a √2. How long is each leg?', line: 'leg × √2 = 16', clear: 'more', pic: half('?', '16') },
    { ask: '√2 × √2 is 2. So write 16 as a number times 2. Which number is it?', say: '8 × 2 is 16.', line: '16 = <b>8</b> × 2', miss: [[14, 'That is 16 − 2. Which number times 2 is 16?'], [4, '4 × 2 is only 8.'], [32, 'That is 16 × 2. Which number times 2 is 16?']] },
    { say: 'Now write the 2 as √2 × √2.', line: '16 = 8 × √2 × √2' },
    { ask: 'The hypotenuse is the leg times √2. So take one √2 away, and the leg is left. Which number is in front of √2?', say: 'Each leg is 8√2. Check it: 8√2 × √2 is 8 × 2, and that is 16.', line: 'leg = <b>8</b>√2', pic: half('8√2', '16'), miss: [[16, '16√2 is even longer than the hypotenuse. Look at the line above.'], [4, 'Look at the line above. The number before √2 is still there.']] },
  ],
  t30: [
    { say: 'This triangle is <b>equilateral</b>. All its sides are 2 long, and all its angles are 60°.',
      pic: pic(190, G(S(1, 1), shape([EL, ER, ET], 'k1') + angle(EL, ER, ET, 'k0 mid', 28) + angle(ER, EL, ET, 'k0 mid', 28) + angle(ET, EL, ER, 'k0 mid', 28) + angled(EL, ER, ET, '60°', 46) + angled(ER, EL, ET, '60°', 46) + angled(ET, EL, ER, '60°', 45) + beside(ET, ER, '2', 'big2') + beside(ER, EL, '2', 'big2'))
        + G(S(2, 4), G(M({ 1: 'none', 2: 'translateX(30px)' }), shape([EF, ER, ET], 'gone'))) + G(S(2), shape([EL, EF, ET], 'k1') + right(EF, 90)) + G(S(2, 4), angle(EL, EF, ET, 'k0 mid', 28) + angle(ET, EL, EF, 'k0 mid', 46) + angled(EL, EF, ET, '60°', 46) + angled(ET, EL, EF, '30°', 66)) + beside(EF, EL, '1', 'big2', S(3)) + beside(EL, ET, '2', 'big2')
        + G(S(5), seg(EF, ET, 'w2')) + beside(ET, EF, v('b'), 't2 big2', S(5, 7)) + beside(ET, EF, '√3', 't2 big2', S(8))) },
    { say: 'Cut it in half from the top. That cuts the top angle in half too.', line: '60 ÷ 2 = <b>30°</b>' },
    { say: 'The bottom side was 2. Now only half of it is left.', line: '2 ÷ 2 = <b>1</b>' },
    { say: 'The longest side is the <b>hypotenuse</b>. The others are <b>legs</b>. The short leg is half the hypotenuse.' },
    { say: `How long is the other leg, ${b}? Use the Pythagorean theorem.`, line: `<u>${X(1, 2)}</u> + ${X(b, 2)} = <u>${X(2, 2)}</u>`, clear: true },
    { say: `${X(1, 2)} turns into 1, and ${X(2, 2)} turns into 4.`, line: `<u><b>1</b> + ${X(b, 2)}</u> = <u><b>4</b></u>` },
    { say: 'Take 1 from both sides.', line: `<u><b>${X(b, 2)}</b></u> = <u><b>3</b></u>` },
    { say: 'Which number times itself is 3? That is √3, about 1.73.', line: `<b>${b}</b> = <b>√3</b>` },
    { say: 'So the sides are 1, √3 and 2. As a <b>ratio</b>, that is 1 : √3 : 2. It goes short leg, long leg, hypotenuse.', line: '1 : √3 : 2', clear: true },
    { say: 'Now a bigger one. Its hypotenuse is 10. How long are the legs?', line: '1 : √3 : 2', clear: true,
      pic: pic(190, shape([EL, EF, ET], 'k1') + right(EF, 90) + angle(EL, EF, ET, 'k0 mid', 28) + angle(ET, EL, EF, 'k0 mid', 46) + angled(EL, EF, ET, '60°', 46) + angled(ET, EL, EF, '30°', 66) + beside(EL, ET, '10', 'big2') + beside(EF, EL, '?', 'big2 t1', S(10, 10)) + beside(EF, EL, '5', 'big2 t1', S(11)) + seg(EF, ET, 'w2') + beside(ET, EF, '?', 't2 big2', S(10, 11)) + beside(ET, EF, '5√3', 't2 big2', S(12))) },
    { ask: 'How long is the short leg?', say: 'The short leg is half the hypotenuse. Half of 10 is 5.', line: '10 ÷ 2 = <b>5</b>', miss: [[20, 'That is 2 times 10. A leg is shorter than the hypotenuse, so take half.'], [10, 'That is the hypotenuse. The short leg is half of it.']] },
    { ask: 'Now the long leg. Which number is in front of √3?', say: 'The long leg is √3 times the short leg. That is 5 × √3.', line: '5 × √3 = <b>5</b>√3', miss: [[10, '10 is the hypotenuse. Multiply the short leg by √3.'], [15, 'That is 5 × 3. Multiply 5 by √3, so the 5 stays in front of it.']] },
    { say: 'Now you do the work. The long leg is 4√3. How long are the other two sides?', line: '1 : √3 : 2', clear: 'more',
      pic: pic(190, shape([EL, EF, ET], 'k1') + right(EF, 90) + angle(EL, EF, ET, 'k0 mid', 28) + angle(ET, EL, EF, 'k0 mid', 46) + angled(EL, EF, ET, '60°', 46) + angled(ET, EL, EF, '30°', 66) + seg(EF, ET, 'w2') + beside(ET, EF, '4√3', 't2 big2') + beside(EF, EL, '?', 'big2 t1', S(13, 13)) + beside(EF, EL, '4', 'big2 t1', S(14)) + beside(EL, ET, '?', 'big2', S(13, 14)) + beside(EL, ET, '8', 'big2', S(15))) },
    { ask: 'The long leg is the short leg times √3. How long is the short leg?', say: '4√3 is 4 times √3. So the short leg is 4.', line: '<b>4</b> × √3 = 4√3', miss: [[12, 'That is 4 × 3. Take away the √3, and see what is left.'], [2, 'That is half of 4. The long leg is √3 times the short leg, not 2 times.'], [8, 'That is the hypotenuse. The short leg is half of it.']] },
    { ask: 'The short leg is half the hypotenuse. How long is the hypotenuse?', say: '2 × 4 is 8.', line: '2 × 4 = <b>8</b>', miss: [[2, 'That is half of 4. The hypotenuse is the longest side, so it is 2 times as long.'], [16, 'That is 4 × 4. The hypotenuse is 2 times the short leg.']] },
  ],
  soh: [
    { say: 'Look at the marked angle of this right triangle. Angles are often called <b>θ</b>. Say “theta”.', pic: named('') },
    { say: 'The side across from θ is the <b>opposite</b> side. Here it is 3.', pic: named('o') },
    { say: 'The longest side is the <b>hypotenuse</b>. It is across from the right angle. Here it is 5.', pic: named('oh') },
    { say: '<b>Adjacent</b> means “next to”. The adjacent side is the other side that touches θ. Here it is 4.', pic: named('oha') },
    { say: 'The <b>sine</b> of θ is opposite divided by hypotenuse. We write “sin”.', line: `sin θ = <b>${F(3, 5)}</b>`, pic: named('oh') },
    { say: 'Make the triangle twice as big. θ is the same, and so is the sine. It depends only on the angle.', line: `${F(6, 10)} = <b>${F(3, 5)}</b>`,
      pic: pic(148, (([p, q, r], [, q2, r2]) => shape([p, q2, r2], 'k0') + shape([p, q, r], 'k1') + right(q, 90) + right(q2, 90) + angle(p, q, r, 'k0 mid', 30) + angled(p, q, r, v('θ'), 42, 'sm') + seg(q, r, 'w2') + seg(q2, r2, 'w2') + beside(r, q, '3', 't2') + beside(p, r, '5') + beside(r2, q2, '6', 't2 big2') + say(144, 54, '10', 'big2 end'))(tri345(20, [80, 136]), tri345(40, [80, 136]))) },
    { say: 'The <b>cosine</b> of θ is adjacent divided by hypotenuse. We write “cos”.', line: `cos θ = <u>${F('adjacent', 'hypotenuse')}</u>`, clear: true, pic: named('ah') },
    { ask: 'Put in the numbers. What is cos θ?', say: 'The adjacent side is 4, and the hypotenuse is 5.', line: `cos θ = <b>${F(4, 5)}</b>`, miss: [[5 / 4, 'That is upside down. The adjacent side goes on top.'], [3 / 5, 'That is sin θ. For cos, the adjacent side goes on top.']] },
    { say: 'The <b>tangent</b> of θ is opposite divided by adjacent. We write “tan”.', line: `tan θ = <u>${F('opposite', 'adjacent')}</u>`, clear: true, pic: named('oa') },
    { ask: 'Put in the numbers. What is tan θ?', say: 'The opposite side is 3, and the adjacent side is 4.', line: `tan θ = <b>${F(3, 4)}</b>`, miss: [[4 / 3, 'That is upside down. The opposite side goes on top.'], [3 / 5, 'That is sin θ. For tan, the adjacent side goes on the bottom.'], [4 / 5, 'That is cos θ. tan is opposite divided by adjacent.']] },
    { say: 'SOH-CAH-TOA helps you remember. SOH says: Sine is Opposite divided by Hypotenuse.', clear: true,
      pic: pic(148, [['SOH', 'sin', 'opposite', 'hypotenuse'], ['CAH', 'cos', 'adjacent', 'hypotenuse'], ['TOA', 'tan', 'opposite', 'adjacent']].map(([w, f, up, down], i) => at([14, 3 + 49 * i], box(0, 0, 292, 44, 'k0', 'rx="9"') + say(44, 30, w, 'big t1') + say(128, 28, `${f} =`, 'big2') + say(218, 17, up, 'sm') + line('M168 22H268', 'w0') + say(218, 37, down, 'sm'))).join('')) },
    { say: 'Now you do the work. Here θ is at the top. What are its sine, cosine and tangent?', clear: 'more',
      pic: pic(136, (([p, q, z]: Point[]) => shape([p, q, z], 'k0') + right(q, 90) + G(S(13), seg(p, q, 'w2 w9')) + angle(z, p, q, 'k0 mid', 26) + angled(z, p, q, v('θ'), 38, 'sm') + say((p[0] + q[0]) / 2, q[1] + 25, '12', 'big2') + beside(z, q, '5', 'big2') + beside(p, z, '13', 'big2'))([[56, 102], [248, 102], [248, 22]])) },
    { ask: 'Which side is opposite θ? Type its length.', say: 'It is the side across from θ. That is 12.', line: 'opposite: <b>12</b>', miss: [[5, 'That side touches θ. The opposite side is across from it.'], [13, 'That is the hypotenuse, the longest side. The opposite side is across from θ.']] },
    { ask: 'What is sin θ?', say: 'Opposite divided by hypotenuse: 12 over 13.', line: `sin θ = <b>${F(12, 13)}</b>`, miss: [[5 / 13, 'That is cos θ. For sin, the opposite side goes on top.'], [12 / 5, 'That is tan θ. For sin, the hypotenuse goes on the bottom.'], [13 / 12, 'That is upside down. The opposite side goes on top.']] },
    { ask: 'What is cos θ?', say: 'Adjacent divided by hypotenuse: 5 over 13.', line: `cos θ = <b>${F(5, 13)}</b>`, miss: [[12 / 13, 'That is sin θ. For cos, the adjacent side goes on top.'], [5 / 12, 'For cos, the hypotenuse goes on the bottom. It is the longest side.'], [13 / 5, 'That is upside down. The adjacent side goes on top.']] },
    { ask: 'What is tan θ?', say: 'Opposite divided by adjacent: 12 over 5.', line: `tan θ = <b>${F(12, 5)}</b>`, miss: [[5 / 12, 'That is upside down. The opposite side goes on top.'], [12 / 13, 'That is sin θ. For tan, the adjacent side goes on the bottom.'], [5 / 13, 'That is cos θ. tan is opposite divided by adjacent.']] },
  ],
  inscr: [
    { say: 'The blue part of this circle is an <b>arc</b>. The angle at the center is 100°, so the arc is 100° too.',
      pic: pic(196, ring + G(S(4, 8), shape([IP, IO, IA], 'k1')) + G(S(8, 8), shape([IP, IO, IB], 'k2')) + arc(...IO, IR, 230, 330, 'w1 w9') + seg(IO, IA, 'w0') + seg(IO, IB, 'w0') + G(S(2), seg(IP, IA, 'w0') + seg(IP, IB, 'w0')) + G(S(3), seg(IP, IO, 'gone')) + seg(IO, IQ, 'gone', S(3, 8))
        + G(S(1, 2), hundred) + G(S(2, 2), angle(IP, IA, IB, 'k2', 30) + say(160, 17, '?', 't2 big2')) + G(S(3, 8), angle(IO, IA, IQ, 'k0 mid', 24) + angle(IO, IQ, IB, 'k0 mid', 24) + angle(IO, IA, IQ, 'k1 hi', 24, S(6, 7)) + angled(IO, IA, IQ, '40°', 57) + angled(IO, IQ, IB, '60°', 48)) + G(S(4, 4), seg(IP, IO, 'w1 w9') + seg(IA, IO, 'w1 w9'))
        + G(S(5, 8), angle(IP, IA, IQ, 'k1 hi', 30) + angle(IA, IP, IO, 'k1 hi', 30)) + G(S(7, 8), say(134, 20, '20°', 't1 end') + say(IA[0] - 8, IA[1] + 14, '20°', 't1 end')) + G(S(8, 8), angle(IP, IQ, IB, 'k2', 30) + angle(IB, IP, IO, 'k2', 30) + say(186, 20, '30°', 't2 st') + say(IB[0] + 8, IB[1] + 14, '30°', 't2 st'))
        + G(S(9), hundred + angle(IP, IA, IB, 'k2', 30) + say(162, 18, '50°', 't2 big2')) + dot(...IO, 'ink', 5)) },
    { say: 'Now put the tip on the edge of the circle. This is an <b>inscribed angle</b>. How big is it?' },
    { say: 'Draw a line from the tip through the center. It splits the 100° into 40° and 60°.', line: '40 + 60 = <b>100</b>' },
    { say: 'Look at the blue triangle. Two of its sides go from the center to the edge. So they are equally long.', clear: true },
    { say: 'Two equal sides make two equal angles. They are the dark blue ones.' },
    { say: 'The 40° is outside the blue triangle. An outside angle is as big as the two far angles together.', line: '<span class="c1">?</span> + <span class="c1">?</span> = 40°' },
    { say: 'The two far angles are equal. So each of them is half of 40°.', line: '40 ÷ 2 = <b>20°</b>' },
    { ask: 'It is the same on the other side, with 60°. How big is each orange angle?', say: 'It is half of 60°.', miss: [[60, 'The two orange angles make 60° together. How big is each one?'], [120, 'The two orange angles make 60° together. So each one is smaller.'], [20, 'That is the angle on the left side. Here the two angles make 60°.']], line: '60 ÷ 2 = <b>30°</b>' },
    { ask: 'Put the two parts at the tip together. How big is the inscribed angle?', say: '50° is exactly half of the 100° arc.', miss: [[100, 'That is the arc. Add the two angles at the tip, 20° and 30°.'], [600, 'That is 20 × 30. Add the two angles.'], [10, 'That is 30 − 20. Add the two angles.']], line: '20 + 30 = <b>50°</b>' },
    { say: 'You can also go back. If the inscribed angle is 35°, the arc is twice as big.', line: '35 × 2 = <b>70°</b>', clear: true,
      pic: pic(196, ((p, q, r) => ring + arc(...IO, IR, 235, 305, 'w1 w9') + seg(p, q, 'w0') + seg(p, r, 'w0') + angle(p, q, r, 'k2', 34) + angled(p, q, r, '35°', 56, 't2') + say(160, 176, '70°', 't1'))(on(75), on(235), on(305))) },
    { say: 'A <b>diameter</b> goes through the center. It cuts off half the circle, 180°. So the angle is 90°.', line: '180 ÷ 2 = <b>90°</b>', clear: true,
      pic: pic(196, ((p, q, r) => ring + arc(...IO, IR, 180, 360, 'w1 w9') + seg(q, r, 'w0') + seg(p, q, 'w0') + seg(p, r, 'w0') + angle(p, q, r, 'k2', 30) + dot(...IO, 'ink', 5) + angled(p, q, r, '90°', 46, 't2') + say(160, 172, '180°', 't1') + say(160, 126, 'diameter', 'sm'))(on(62), on(180), on(0))) },
    { say: 'Now you do the work. The corners of this triangle are on the circle. How big is the angle at the top?', clear: 'more',
      pic: pic(200, ((p, q, z) => ring + arc(...IO, IR, 220, 340, 'w1 w9') + shape([p, q, z], 'w0') + angle(p, q, z, 'k2', 28) + say(160, 17, '?', 't2 big2', S(12, 14)) + say(160, 17, '60°', 't2', S(15)) + dot(...IO, 'ink', 4) + [['130°', 155], ['110°', 35]].map(([t, d]) => { const [lx, ly] = polar(...IO, IR + 24, +d); return say(lx, ly + 6, t, 'sm'); }).join('') + say(...add(polar(...IO, IR * .77, 280), 0, 6), '?', 't1 st', S(12, 13)) + say(...add(polar(...IO, IR * .77, 280), 0, 6), '120°', 't1 st', S(14)))(on(90), on(220), on(340))) },
    { ask: 'You know two of the three arcs. What do they add up to?', say: '130 + 110 is 240.', line: '130 + 110 = <b>240</b>', miss: [[20, 'That is 130 − 110. Add the two arcs.'], [230, '30 + 10 is 40. So it is 200 + 40.']] },
    { ask: 'All three arcs make the full circle. How big is the blue one?', say: 'A full circle is 360°. The blue arc is what is left.', line: '360 − 240 = <b>120</b>', miss: [[60, 'That is half of it. First find the whole arc: 360 − 240.'], [600, 'That is 360 + 240. The blue arc is what is left of 360°.']] },
    { ask: 'The angle at the top cuts off the blue arc. How big is the angle?', say: 'It is an inscribed angle. So it is half of its arc.', line: '120 ÷ 2 = <b>60°</b>', miss: [[120, 'That is the arc. The tip of the angle is on the circle, so take half.'], [240, 'That is twice the arc. Take half of it.'], [65, 'That is half of 130°. The angle cuts off the arc across from it, the blue one.'], [55, 'That is half of 110°. The angle cuts off the arc across from it, the blue one.']] },
  ],
  sector: [
    { say: 'This circle has a radius of 6. A <b>sector</b> is a slice of it. The angle of this slice is 90°.',
      pic: pic(190, dot(160, 96, 'k0', 84) + dot(160, 96, 'k1', 84, S(3, 3)) + [S(1, 2), S(4)].map(a => G(a, arc(160, 96, 84, 0, 90, 'k1 hi', '', true) + right([160, 96], 0))).join('') + at([160, 96], G(S(2, 2), [1, 2, 3].map(i => G(M({ 1: 'none', 2: `rotate(${-90 * i}deg)` }), arc(0, 0, 84, 0, 90, 'k1', '', true))).join('')))
        + line('M160 96H244', 'w0') + say(202, 116, '6', 'big2') + say(197, 72, '90°', '', S(1, 2)) + say(118, 103, '36π', 'big2 t1', S(3, 3)) + say(197, 70, '9π', 'big2', S(4, 4)) + `<circle cx="160" cy="96" r="84" class="w2 w9" ${S(6, 6)}/>` + say(60, 40, '12π', 't2 big2', S(6, 6)) + arc(160, 96, 84, 0, 90, 'w2 w9', S(5)) + say(236, 36, '3π', 't2 big2 st', S(7))) },
    { say: 'A full circle is 360°. So 4 of these slices fill the circle, and one slice is a fourth.', line: `${F(90, 360)} = <b>${F(1, 4)}</b>` },
    { say: 'How big is the slice? First find the area of the whole circle. It is π × radius × radius.', line: 'π × 6 × 6 = <b>36π</b>', clear: true },
    { ask: 'The slice is a fourth of that. What is its area?', say: 'Divide 36π by 4.', miss: [[144, 'That is 36 × 4. The slice is smaller than the circle, so divide.'], [36, 'That is the whole circle. The slice is a fourth of it.'], [18, 'That is half of the circle. The slice is a fourth of it.']], line: '36π ÷ 4 = <b>9π</b>' },
    { say: 'Now the edge. The round edge of a slice is called an <b>arc</b>. How long is this one?', line: 'arc = ?', clear: true },
    { say: 'First find the whole edge, the <b>circumference</b>. It is 2 × π × radius.', line: '2 × π × 6 = <b>12π</b>' },
    { ask: 'The arc is a fourth of the whole edge. How long is it?', say: 'Divide 12π by 4.', miss: [[12, 'That is the whole edge. The arc is a fourth of it.'], [9, 'That is the area of the slice. The arc is a fourth of 12π.'], [48, 'That is 12 × 4. The arc is shorter than the whole edge, so divide.']], line: '12π ÷ 4 = <b>3π</b>' },
    { say: 'Other angles work the same way. Six slices of 60° fill the circle. So take a sixth.', line: `${F(60, 360)} = <b>${F(1, 6)}</b>`, clear: true,
      pic: pic(190, dot(160, 96, 'k0', 84) + each(6, i => seg([160, 96], polar(160, 96, 84, 60 * i), 'cut')) + arc(160, 96, 84, 0, 60, 'k1 hi', '', true) + arc(160, 96, 84, 60, 120, 'k1 hi', S(9), true) + [30, 90].map(d => { const [lx, ly] = polar(160, 96, 48, d); return say(lx, ly + 6, '60°', '', d > 60 ? S(9) : ''); }).join('')) },
    { say: 'For 120°, take two of these slices. That is 2 sixths, the same as a third. So divide by 3.', line: `${F(120, 360)} = ${F(2, 6)} = <b>${F(1, 3)}</b>` },
    { say: 'Now you do the work. This circle has a radius of 5, and the angle of the slice is 72°. How big is the slice, and how long is its arc?', clear: 'more',
      pic: pic(190, dot(160, 96, 'k0', 84) + each(5, i => seg([160, 96], polar(160, 96, 84, 72 * i), 'cut', S(11))) + arc(160, 96, 84, 0, 72, 'k1 hi', '', true) + arc(160, 96, 84, 0, 72, 'w2 w9', S(14)) + line('M160 96H244', 'w0') + say(202, 116, '5', 'big2') + G(S(10, 12), (([lx, ly]) => say(lx, ly + 6, '72°', ''))(polar(160, 96, 48, 36))) + G(S(13), (([lx, ly]) => say(lx, ly + 6, '5π', 'big2'))(polar(160, 96, 48, 36))) + (([lx, ly]) => say(lx, ly + 6, '2π', 't2 big2 st', S(15)))(polar(160, 96, 94, 36))) },
    { ask: 'How many slices of 72° fill the full circle?', say: '5 × 72 is 360. So the slice is a fifth of the circle.', line: '360 ÷ 72 = <b>5</b>', miss: [[4, '4 × 72 is only 288.'], [6, '6 × 72 is 432. That is more than a full circle.'], [288, 'That is 360 − 72. How many times does 72 fit into 360?'], [2.5, 'That is 180 ÷ 72. A full circle has 360°.']] },
    { ask: 'What is the area of the whole circle? It is π × radius × radius.', say: '5 × 5 is 25. So the area is 25π.', line: 'π × 5 × 5 = <b>25π</b>', miss: [[10, 'That is the way around the circle, 2 × π × 5. The area is π × 5 × 5.'], [5, 'Multiply the radius by itself.']] },
    { ask: 'The slice is a fifth of that. What is its area?', say: 'Divide 25π by 5.', line: '25π ÷ 5 = <b>5π</b>', miss: [[125, 'That is 25 × 5. The slice is smaller than the circle, so divide.'], [25, 'That is the whole circle. The slice is a fifth of it.']] },
    { ask: 'Now the arc. How long is the whole edge? It is 2 × π × radius.', say: '2 × 5 is 10. So the whole edge is 10π.', line: '2 × π × 5 = <b>10π</b>', miss: [[25, 'That is the area of the circle. The edge is 2 × π × 5.'], [5, 'The 2 is missing. The edge is 2 × π × 5.']] },
    { ask: 'The arc is a fifth of that. How long is it?', say: 'Divide 10π by 5.', line: '10π ÷ 5 = <b>2π</b>', miss: [[5, 'That is the area of the slice. The arc is a fifth of 10π.'], [10, 'That is the whole edge. The arc is a fifth of it.'], [50, 'That is 10 × 5. The arc is shorter than the whole edge, so divide.']] },
  ],
  circeq: [
    { say: 'The center of this circle is (2, 1). Its <b>radius</b> is 5: every point on the edge is 5 away from the center.',
      pic: pic(196, dot(...CC, 'w0', 5 * CU) + shape([CC, C3, C1], 'k1', S(4, 4)) + G(S(2, 4), seg(CC, C3, 'w1 w9') + beside(C3, CC, '3', 't1 big2')) + G(S(3, 4), seg(C3, C1, 'w2 w9') + beside(C1, C3, '4', 't2 big2'))
        + [S(5, 7), S(9)].map(a => G(a, shape([CC, C4, C2], 'k1') + seg(CC, C4, 'w1 w9') + say(CC[0] + 2 * CU + 8, CC[1] + 24, `${v('x')} − 2`, 't1') + seg(C4, C2, 'w2 w9') + say(C4[0] + 24, CC[1] - 1.1 * CU, `${v('y')} − 1`, 't2 st halo') + beside(CC, C2, '5', 'big2') + say(C2[0] + 12, C2[1] - 4, `(${v('x')}, ${v('y')})`, 'st') + say(CC[0] - 12, CC[1] + 6, '(2, 1)', 'end'))).join('')
        + G(S(8, 8), shape([CC, C5, C6], 'k1') + seg(CC, C5, 'w1 w9') + beside(CC, C5, '−3', 't1 big2') + seg(C5, C6, 'w2 w9') + beside(C5, C6, '4', 't2 big2') + beside(C6, CC, '5', 'big2') + say(C6[0] - 10, C6[1] - 6, '(−1, 5)', 'end') + say(CC[0] + 12, CC[1] + 6, '(2, 1)', 'st'))
        + at(CC, G(M({ 1: 'rotate(-53.13deg)', 5: 'rotate(-36.87deg)', 8: 'rotate(-126.87deg)', 9: 'rotate(-36.87deg)' }), seg([0, 0], [5 * CU, 0], 'w0') + dot(5 * CU, 0, 'ink', 6))) + dot(...CC, 'ink', 6) + say(CC[0] - 12, CC[1] + 6, '(2, 1)', 'end', S(1, 4)) + beside(CC, C1, '5', 'big2', S(1, 4))
        + say(C1[0] + 10, C1[1] - 6, '(5, 5)', 'st', S(2, 4))) },
    { say: 'Take one point on the edge: (5, 5). From the center, go across from 2 to 5.', line: 'across: 5 − 2 = <b>3</b>' },
    { say: 'Then go up from 1 to 5.', line: 'up: 5 − 1 = <b>4</b>' },
    { say: 'It is a right triangle, and the radius is its longest side. So use the Pythagorean theorem.', line: `${X(3, 2)} + ${X(4, 2)} = ${X(5, 2)}` },
    { say: `Now take any point (${x}, ${y}) on the edge. You go across ${x} − 2 and up ${y} − 1. The radius is still 5.` },
    { say: 'Write the theorem with these sides. This is the equation of the circle.', line: circle(`${x} − 2`, `${y} − 1`, '<u>5²</u>'), clear: true },
    { say: '5² turns into 25.', line: circle(`${x} − 2`, `${y} − 1`, '<b>25</b>') },
    { say: `Left of the center, ${x} − 2 is negative. Here it is −1 − 2 = −3. But (−3)² is 9, just like 3². So it still works.`, line: '(<span class="c1">−3</span>)² + <span class="c2">4</span>² = 25' },
    { say: `In letters, the center is (<i>h</i>, <i>k</i>) and the radius is <i>r</i>. Here <i>h</i> is 2, <i>k</i> is 1 and <i>r</i> is 5.`, line: circle(`${x} − <i>h</i>`, `${y} − <i>k</i>`, `<i>r</i>²`) },
    { say: `Now read an equation. The first part has ${x} − 4. So the center is at ${x} = 4.`, line: circle(`${x} − 4`, `${y} + 2`, '9'), clear: true,
      pic: pic(196, (([ax, ay], u) => line(`M${ax - 40} ${ay}H${ax + 190}M${ax} 8V190`, 'thin2') + G(S(10, 11), seg([ax + 4 * u, ay - 8], [ax + 4 * u, 190], 'w1 dash') + say(ax + 4 * u, ay - 14, '4', 't1')) + G(S(11, 11), seg([ax - 8, ay + 2 * u], [ax + 190, ay + 2 * u], 'w2 dash') + say(ax - 14, ay + 2 * u + 6, '−2', 't2 end'))
        + G(S(11), dot(ax + 4 * u, ay + 2 * u, 'ink', 6)) + G(S(12), dot(ax + 4 * u, ay + 2 * u, 'w0', 3 * u) + seg([ax + 4 * u, ay + 2 * u], [ax + 7 * u, ay + 2 * u], 'w0') + say(ax + 5.5 * u, ay + 2 * u + 21, '3', 'big2') + say(ax + 4 * u, ay + 2 * u - 13, '(4, −2)')))([90, 62] as Point, 20)) },
    { ask: `The second part has a plus. But the rule has a minus. ${y} + 2 is the same as ${y} minus which number?`, say: `Taking away −2 is the same as adding 2. So the center is at ${y} = −2.`, line: `${y} + 2 = ${y} − (<b>−2</b>)`, miss: [[2, `${y} − 2 is not the same as ${y} + 2. Which number do you take away to get 2 more?`]] },
    { ask: 'The 9 is the radius times itself. How long is the radius?', say: 'Take the square root. 3 × 3 is 9.', miss: [[9, 'That is the radius times itself. Which number times itself is 9?'], [4.5, 'That is half of 9. Which number times itself is 9?'], [81, 'That is 9 × 9. Go the other way: which number times itself is 9?']], line: '√9 = <b>3</b>' },
    { say: 'Now you do the work. Where is the center of this circle, and how long is its radius?', line: circle(`${x} + 3`, `${y} − 5`, '49'), clear: 'more',
      pic: pic(196, (([ax, ay], u) => line(`M${ax - 11.5 * u} ${ay}H${ax + 6 * u}M${ax} 8V190`, 'thin2') + G(S(14), line(`M${ax - 3 * u} 8V190`, 'w1 dash') + say(ax - 3 * u - 6, 186, '−3', 't1 end halo')) + G(S(15), line(`M${ax - 11.5 * u} ${ay - 5 * u}H${ax + 6 * u}`, 'w2 dash') + say(ax + 6 * u + 6, ay - 5 * u + 6, '5', 't2 st') + dot(ax - 3 * u, ay - 5 * u, 'ink', 6))
        + G(S(16), dot(ax - 3 * u, ay - 5 * u, 'w0', 7 * u) + seg([ax - 3 * u, ay - 5 * u], polar(ax - 3 * u, ay - 5 * u, 7 * u, 40), 'w0') + beside([ax - 3 * u, ay - 5 * u], polar(ax - 3 * u, ay - 5 * u, 7 * u, 40), '7', 'big2')))([200, 148] as Point, 11)) },
    { ask: `Start with ${x}. ${x} + 3 is the same as ${x} minus which number?`, say: `Taking away −3 is the same as adding 3. So the center is at ${x} = −3.`, line: `${x} + 3 = ${x} − (<b>−3</b>)`, miss: [[3, `${x} − 3 is not the same as ${x} + 3. Which number do you take away to get 3 more?`]] },
    { ask: `The second part has ${y} − 5. What is the ${y} of the center?`, say: `This part has a minus already. So the center is at ${y} = 5, and it is the point (−3, 5).`, line: `center: ${y} = <b>5</b>`, miss: [[-5, `The rule is ${y} minus the ${y} of the center. Here it is ${y} − 5.`]] },
    { ask: 'How long is the radius?', say: '49 is the radius times itself. 7 × 7 is 49, so the radius is 7.', line: '√49 = <b>7</b>', miss: [[49, 'That is the radius times itself. Take the square root.'], [24.5, 'That is half of 49. Which number times itself is 49?']] },
  ],
  scale3: [
    { say: '<b>Volume</b> is how much space a solid fills. This block is 1 long, 1 wide and 1 tall. Its volume is 1.', line: 'volume = 1',
      pic: pic(186, bricks(1, 1, 1, 0, S(1, 1)) + bricks(2, 1, 1, 1, S(2, 2)) + bricks(2, 2, 1, 2, S(3, 3)) + bricks(2, 2, 2, 3, S(4, 4)) + bricks(2, 2, 2, 4, S(5))) },
    { say: 'Make it 2 times as long. Now 2 blocks fit in it.', line: '1 × 2 = <b>2</b>' },
    { say: 'Make it 2 times as wide too. That doubles it again.', line: '2 × 2 = <b>4</b>' },
    { say: 'And make it 2 times as tall. That doubles it once more.', line: '4 × 2 = <b>8</b>' },
    { say: 'There are 3 directions. So you multiplied by 2 three times. That is 2³.', line: `2 × 2 × 2 = ${X(2, 3)} = <b>8</b>`, clear: true },
    { say: 'This can has a volume of 5. You can think of it as many tiny blocks.', line: 'volume = 5', clear: true,
      pic: pic(186, can(66, 166, 18, 38) + say(66, 92, 'volume', 'sm') + say(66, 114, '5', 'big') + G(S(7), can(212, 166, 54, 114) + say(212, 98, 'volume', 'sm')) + say(212, 126, '?', 'big', S(7, 8)) + say(212, 126, '135', 'big', S(9))) },
    { say: 'Make every length 3 times as long. Each tiny block gets 3³ times as big, and so does the can.', line: `5 × <u>${X(3, 3)}</u>`, clear: true },
    { ask: 'What does 3³ turn into?', say: '3³ is 3 × 3 × 3, and that is 27.', miss: [[9, 'That is 3 × 3. There are three directions, so multiply by 3 once more.'], [6, 'That is 3 + 3. 3³ means 3 × 3 × 3.']], line: '= <u>5 × <b>27</b></u>' },
    { ask: 'What is the new volume?', say: '5 × 27 is 135.', miss: [[32, 'That is 5 + 27. The can gets 27 times as big, so multiply.'], [105, '5 × 7 is 35. So 3 tens go to the next place.'], [27, 'That is how many times as big it gets. Multiply the 5 by it.']], line: '= <b>135</b>' },
    { say: 'Now you do the work. A small can holds 6 cups. A bigger one has the same shape, and every length is 2 times as long. How many cups does it hold?', clear: 'more',
      pic: pic(192, can(40, 152, 20, 42) + say(40, 188, '6', 'big2') + can(120, 152, 40, 84) + say(120, 188, '?', 'big2', S(10, 11)) + say(120, 188, '48', 'big2 t1', S(12)) + G(S(13), can(244, 152, 60, 126, 'k2') + say(244, 188, '162', 'big2'))) },
    { ask: 'Three directions get 2 times as long. How many times as big is the volume?', say: 'Multiply by 2 three times. That is 8.', line: `${X(2, 3)} = <b>8</b>`, miss: [[2, 'That is only for one direction. There are three.'], [4, 'That is only for two directions. There are three.'], [6, 'That is 2 + 2 + 2. Each direction multiplies, so it is 2 × 2 × 2.']] },
    { ask: 'So how many cups does it hold?', say: '6 × 8 is 48. So it holds 48 cups.', line: '6 × 8 = <b>48</b>', miss: [[14, 'That is 6 + 8. It is 8 times as big, so multiply.'], [12, 'That is 6 × 2. The volume gets 8 times as big.'], [24, 'That is 6 × 4. There are three directions, so it is 8 times as big.']] },
    { say: 'Now go backward. The orange can has the same shape and holds 162 cups. How many times as tall is it?', clear: true },
    { ask: 'First compare it with the small can. How many times as much does it hold?', say: '6 × 27 is 162.', line: '162 ÷ 6 = <b>27</b>', miss: [[156, 'That is 162 − 6. How many times does 6 fit into 162?'], [26, '6 × 26 is only 156.']] },
    { ask: 'Three directions grow by the same number. Which number used three times makes 27?', say: '3 × 3 × 3 is 27. So it is 3 times as tall.', line: '<b>3</b> × 3 × 3 = 27', miss: [[9, 'That is 27 ÷ 3. But 9 × 9 × 9 is much more than 27.'], [27, 'That is for the volume. It comes from three directions.'], [13.5, 'That is half of 27. Which number used three times makes 27?']] },
  ],
  triineq: [
    { say: 'Can sides of 3, 4 and 8 make a triangle? Lay the longest one down. Put the others at its ends.',
      pic: pic(172, seg(TL, TR, 'w0 w9') + say(160, 166, '8', 'big2') + G(S(1, 3), arc(...TR, 4 * TU, 180 - 62, 180, 'gone')) + G(S(1, 4), arc(...TL, 3 * TU, 0, 62, 'gone')) + G(S(5), arc(...TR, 5 * TU, 180 - 48, 180, 'gone') + arc(...TL, 4 * TU, 0, 55, 'gone'))
        + stick(TL, 3, 'w1', 1, { 1: 62, 2: 0 }, S(1, 4)) + stick(TR, 4, 'w2', -1, { 1: 62, 2: 0 }, S(1, 3)) + stick(TR, 5, 'w2', -1, { 1: 0 }, S(4, 4)) + stick(TL, 4, 'w1', 1, { 1: 0, 5: 30.75 }, S(5)) + stick(TR, 5, 'w2', -1, { 1: 0, 5: 24.15 }, S(5))
        + G(S(1, 1), say(36, 84, '3', 't1 big2') + say(278, 74, '4', 't2 big2')) + G(S(2, 3), say(77, 126, '3', 't1 big2') + say(226, 126, '4', 't2 big2')) + say(143, 118, 'gap', 'sm wrong', S(2, 3)) + G(S(4, 4), say(77, 126, '3', 't1 big2') + say(210, 126, '5', 't2 big2')) + G(S(5), say(76, 94, '4', 't1 big2') + say(226, 90, '5', 't2 big2'))) },
    { say: 'Swing them down until they lie flat. The ends can’t get any closer. There is still a gap.' },
    { ask: 'How long are the two together?', say: 'They are only 7 long. That is less than 8. So there is no triangle.', miss: [[1, 'That is 4 − 3. They lie one after the other, so add.'], [8, 'That is the long side. Add the 3 and the 4.'], [15, 'Add only the two shorter sides, 3 and 4.']], line: '3 + 4 = <b>7</b>' },
    { say: 'Make the orange side 1 longer. Now they are 8 together. They touch, but lie flat. Still no triangle.', line: '3 + 5 = <b>8</b>' },
    { ask: 'Make the blue side 1 longer too. How long are the two together now?', say: '9 is more than 8. So they can lift up and meet in a triangle.', miss: [[8, 'That was before. Now the blue side is 4 long.'], [17, 'Add only the two shorter sides, 4 and 5.']], line: '4 + 5 = <b>9</b>' },
    { say: 'Now you do the work. Can sides of 7, 9 and 13 make a triangle? The longest one is 13.', clear: 'more',
      pic: pic(172, ((p, q, r) => shape([p, q, r], 'k0', S(7)) + seg(p, q, 'w0 w9') + G(S(7), seg(p, r, 'w1 w9') + seg(q, r, 'w2 w9') + beside(p, r, '7', 't1 big2') + beside(r, q, '9', 't2 big2')) + G(S(6, 6), seg([34, 100], [146, 100], 'w1 w9') + seg([146, 100], [290, 100], 'w2 w9') + say(90, 86, '7', 't1 big2') + say(218, 86, '9', 't2 big2')) + say(138, 166, '13', 'big2'))([34, 140] as Point, [242, 140] as Point, [34 + 16 * 137 / 26, 140 - 16 * Math.sqrt(49 - (137 / 26) ** 2)] as Point)) },
    { ask: 'How long are the other two together?', say: '16 is more than 13. So these three sides make a triangle.', line: '7 + 9 = <b>16</b>', miss: [[2, 'That is 9 − 7. Add the two sides.'], [29, 'That is all three sides. Add only the two shorter ones.'], [20, 'That is 7 + 13. Add the two shorter sides, 7 and 9.']] },
    { say: 'Now keep the 7 and the 9. The third side can change, but it has to be a whole number.', line: 'sides 7, 9 and ?', clear: true,
      pic: pic(172, G(S(8, 9), seg([24, 60], [143, 60], 'w1 w9') + seg([143, 60], [296, 60], 'w2 w9') + say(83, 46, '7', 't1 big2') + say(220, 46, '9', 't2 big2') + seg([24, 104], [279, 104], 'w0 w9') + say(152, 130, '?', 'big2', S(8, 8)) + say(152, 130, '15', 'big2', S(9))) + G(S(10), seg([24, 60], [143, 60], 'w1 w9') + seg([143, 60], [194, 60], 'w0 w9') + say(83, 46, '7', 't1 big2') + say(168, 46, '3', 'big2') + seg([24, 104], [177, 104], 'w2 w9') + say(100, 130, '9', 't2 big2'))) },
    { ask: 'What is the longest that it can be? The 7 and the 9 are 16 together, and that has to be more.', say: 'With 16 they would lie flat. So the third side is 15 at most.', line: '16 − 1 = <b>15</b>', miss: [[16, 'With 16, the 7 and the 9 lie flat. They have to be more than the third side.'], [17, 'The 7 and the 9 are only 16 together. There would be a gap.'], [8, 'The third side can be longer than the 9.'], [14, '14 works, but it can be longer.']] },
    { ask: 'What is the shortest that it can be? Now 9 is the longest side. The 7 and the third side have to be more than 9.', say: '7 + 3 is 10, and that is more than 9. So the third side is 3 at least.', line: '7 + <b>3</b> = 10', miss: [[2, '7 + 2 is 9. That is not more than 9, so they lie flat.'], [1, '7 + 1 is only 8. There would be a gap.'], [4, '4 works, but it can be shorter.']] },
  ],
  cong: [
    { say: 'Here are two triangles. Are they exactly the same?',
      pic: pic(182, at([over, 0], shape([TA, TB, TC], 'k0')) + G(M({ 1: 'none', 2: `translateX(${over}px)` }), shape([TA, TB, TC], 'k1')) + G(S(2), shape([TA, TB, TC], 'gone'))) },
    { say: 'Slide one onto the other. It fits exactly. Same shape and same size: they are <b>congruent</b>.' },
    { say: 'You can also just measure. If all 3 <b>sides</b> match, that is enough. Three sticks make only one triangle.', line: '<b>SSS</b>: side, side, side', pic: pic(182, twice(gray + sAB + sAC + sBC + letter(TB, TA) + letter(TA, TC) + letter(TC, TB))) },
    { say: 'Or 2 sides and the <b>angle</b> between them. Then the last side can only go in one place.', line: '<b>SAS</b>: side, angle, side', clear: true, pic: pic(182, twice(gray + corner(TA, TB, TC) + sAB + sAC + letter(TB, TA) + letter(TA, TC) + cornerA(TA, TB, TC))) },
    { say: 'Or 2 angles and the side between them. The other two sides can only meet at one point.', line: '<b>ASA</b>: angle, side, angle', clear: true, pic: pic(182, twice(gray + corner(TA, TB, TC) + corner(TB, TA, TC) + sAB + letter(TB, TA) + cornerA(TA, TB, TC) + cornerA(TB, TA, TC, 44))) },
    { say: 'Or 2 angles and a side that is not between them.', line: '<b>AAS</b>: angle, angle, side', clear: true, pic: pic(182, twice(gray + G(S(6, 6), corner(TA, TB, TC) + cornerA(TA, TB, TC)) + G(S(7), angle(TA, TB, TC, 'k0 mid', 28) + corner(TC, TA, TB) + cornerA(TC, TA, TB, 42)) + corner(TB, TA, TC) + sBC + letter(TC, TB) + cornerA(TB, TA, TC, 44))) },
    { ask: 'The three angles make 180°. These two are 70° and 48°, so 118° together. How big is the third one?', say: 'It is 62° in both triangles, so it matches too. Now the side is between two angles: ASA.', line: '180 − 118 = <b>62°</b>', miss: [[118, 'That is the sum of the two angles. How much is missing to 180°?'], [72, '118 + 72 is 190. That is too much.'], [242, 'That is 360 − 118. The angles of a triangle make 180°.']] },
    { say: 'HL is only for right triangles. The longest side is the <b>hypotenuse</b>. A short side is a <b>leg</b>.', line: '<b>HL</b>: hypotenuse, leg', clear: true,
      pic: pic(182, twice(((p, q, r) => shape([p, q, r], 'k0') + right(q, 90) + seg(p, r, 'w2 w9') + seg(p, q, 'w1 w9') + beside(p, r, 'H', 't2') + beside(q, p, 'L', 't1') + seg(q, r, 'w0 w9', S(9)))([24, 150] as Point, [130, 150] as Point, [130, 58] as Point))) },
    { say: 'If these two match, the Pythagorean theorem gives the same third side. That is SSS again.' },
    { say: 'This is not enough: 2 sides and an angle that is not between them. Look at the side on the right.', line: 'SSA: side, side, angle', clear: true,
      pic: pic(182, G(S(10, 10), shape([WA, W2, WC], 'k0')) + G(S(11), shape([WA, W1, WC], 'k0') + seg(WC, W2, 'gone')) + seg(WA, add(WA, 236, 0), 'w0') + angle(WA, W2, WC, 'k2', 30) + angled(WA, W2, WC, 'A', 45, 't2') + seg(WA, WC, 'w1 w9') + beside(WA, WC, 'S', 't1') + at(WC, G(M({ 1: 'none', 11: `rotate(${px(dir(WC, W2) - dir(WC, W1))}deg)` }), seg([0, 0], [W2[0] - WC[0], W2[1] - WC[1]], 'w1 w9'))) + G(S(10, 10), beside(WC, W2, 'S', 't1')) + beside(WC, W1, 'S', 't1', S(11))) },
    { say: 'That side can swing, and it fits in a second place too. So there are two different triangles.', line: '<b>SSA does not work</b>' },
    { say: 'Three angles are not enough either. These triangles have the same angles, but not the same size.', line: '<b>AAA does not work</b>', clear: true,
      pic: pic(182, [[14, .72], [142, 1.36]].map(([left, k]) => { const [p, q, r] = [TA, TB, TC].map(([a, z]): Point => [left + (a - TA[0]) * k, 160 + (z - TA[1]) * k]); return shape([p, q, r], 'k0') + angle(p, q, r, 'k2', 22) + angle(q, p, r, 'k2', 22) + angle(r, p, q, 'k2', 22); }).join('')) },
    { say: 'Now you do the work. The blue sides and the orange angles match. Is that enough, or can the triangles be different?', clear: 'more',
      pic: pic(182, twice(gray + corner(TB, TA, TC) + sAB + sBC + G(S(14), letter(TB, TA) + letter(TC, TB)) + G(S(15), cornerA(TB, TA, TC, 44)))) },
    { ask: 'Look at one triangle. How many sides are blue?', say: 'So 2 sides match, and 1 angle matches.', line: 'sides: <b>2</b>', miss: [[4, 'That is both triangles together. Count the blue sides of one triangle.'], [3, 'One side is not blue. You don’t know if it matches.']] },
    { ask: 'Now look at the orange angle. How many of the two blue sides touch it?', say: 'So the angle is between the two sides. That is SAS, and the triangles are congruent.', line: 'at the angle: <b>2</b>', miss: [[1, 'Look at the corner with the orange angle. Both sides that meet there are blue.'], [0, 'Look at the corner with the orange angle. Two sides meet there. Are they blue?']] },
    { say: 'In these two triangles, 2 sides and 1 angle match too. But look where the angle is.', clear: true,
      pic: pic(182, ([[18, W2], [196, W1]] as [number, Point][]).map(([left, end]) => { const [p, q, r] = [WA, end, WC].map(([a, z]): Point => [left + (a - WA[0]) * .84, 150 + (z - WA[1]) * .84]); return shape([p, q, r], 'k0') + angle(p, q, r, 'k2', 28) + seg(p, r, 'w1 w9') + seg(r, q, 'w1 w9') + G(S(17), beside(p, r, 'S', 't1') + beside(r, q, 'S', 't1') + angled(p, q, r, 'A', 42, 't2')); }).join('')) },
    { ask: 'How many of the two blue sides touch the orange angle?', say: 'So the angle is not between them. That is SSA, and it is not enough. These two triangles are different.', line: 'at the angle: <b>1</b>', miss: [[2, 'One blue side goes from the top down to the other corner. It does not touch the orange angle.'], [0, 'Look at the corner with the orange angle. One of the sides there is blue.']] },
  ],
  tangent: [
    { say: 'A <b>tangent</b> is a line that touches a circle at just one point.',
      pic: pic(192, dot(...NO, 'k0', 81) + line('M8 169H312', 'w1') + G(S(3, 3), [-92, -48, 48, 92].map(d => { const q = add(NT, d, 0); return seg(NO, q, 'gone') + seg(polar(...NO, 81, dir(NO, q)), q, 'cross'); }).join('')) + G(S(4, 4), shape([NO, NT, NQ], 'k1') + seg(NO, NQ, 'w0 w9') + say(188, 140, 'longest side', 'sm st')) + G(S(7), shape([NO, NT, NP], 'k1')) + G(S(2), seg(NO, NT, 'w2')) + right(NT, 0, S(4)) + dot(...NO, 'ink', 5) + dot(...NT, 'ink', 6)
        + G(S(2, 2), say(94, 132, 'radius', 't2 sm end')) + say(94, 132, 'radius', 't2 sm end', S(4, 5)) + say(128, 148, '90°', 'st', S(5, 5)) + G(S(6), say(94, 134, '3', 't2 big2 end') + say(158, 189, '4', 't1 big2') + dot(...NP, 'ink', 6) + say(222, 160, 'P', 'big2') + seg(NO, NP, 'w0 dash', S(6, 6)) + seg(NO, NP, 'w0', S(7))) + beside(NO, add(NO, 62, 46.5), '?', 'big2', S(6, 9)) + beside(NO, add(NO, 62, 46.5), '5', 'big2', S(10))) },
    { say: 'Draw the <b>radius</b> to that point. It goes from the center to the edge.' },
    { say: 'Every other way to the line has to leave the circle, see the red parts. So the radius is the shortest way.' },
    { say: 'A way that leans is the longest side of a right triangle. So it is never the shortest way.' },
    { say: 'The radius is the shortest way, so it does not lean. It makes a right angle with the tangent.', line: 'angle = 90°' },
    { say: 'Now use it. The radius is 3, and the tangent from P is 4 long. How far is P from the center?', clear: true },
    { say: 'It is a right triangle. So use the Pythagorean theorem: square both short sides and add.', line: `<u>${X(3, 2)}</u> + <u>${X(4, 2)}</u>` },
    { say: `${X(3, 2)} turns into 9, and ${X(4, 2)} turns into 16.`, line: '= <u><b>9</b> + <b>16</b></u>' },
    { ask: 'What does 9 + 16 turn into?', say: '25 is the longest side times itself.', miss: [[7, 'That is 16 − 9. Add the two squares.'], [144, 'That is 9 × 16. Add the two squares.']], line: '= <b>25</b>' },
    { ask: 'How far is P from the center?', say: 'Take the square root. 5 × 5 is 25, so P is 5 away.', line: '√25 = <b>5</b>', miss: [[25, 'That is the distance times itself. Take the square root.'], [12.5, 'That is half of 25. Which number times itself is 25?'], [7, 'That is 3 + 4. The straight way is shorter than that.']] },
    { say: 'Now you do the work. The radius is 5, and P is 13 away from the center. How long is the tangent from P to the circle?', clear: 'more',
      pic: pic(180, (([o, t, p]: Point[]) => dot(...o, 'k0', 70) + shape([o, t, p], 'k1') + line(`M12 ${t[1]}H308`, 'w1') + seg(o, t, 'w2') + seg(o, p, 'w0') + right(t, 0) + dot(...o, 'ink', 5) + dot(...t, 'ink', 6) + dot(...p, 'ink', 6) + say(o[0] - 10, (o[1] + t[1]) / 2 + 6, '5', 't2 big2 end') + beside(o, p, '13', 'big2') + say(p[0] + 4, p[1] - 14, 'P', 'big2') + say((t[0] + p[0]) / 2, t[1] + 24, '?', 't1 big2', S(11, 14)) + say((t[0] + p[0]) / 2, t[1] + 24, '12', 't1 big2', S(15)))([[92, 78], [92, 148], [260, 148]])) },
    { ask: 'The right angle is where the tangent touches the circle. So 13 is the longest side. What is 13²?', say: '13 × 13 is 169.', line: `${X(13, 2)} = <b>169</b>`, miss: [[26, 'That is 13 × 2. 13² means 13 × 13.'], [159, 'Check it: 13 × 10 is 130, and 13 × 3 is 39.']] },
    { ask: 'And what is the square of the radius, 5²?', say: '5 × 5 is 25.', line: `${X(5, 2)} = <b>25</b>`, miss: [[10, 'That is 5 × 2. 5² means 5 × 5.']] },
    { ask: 'The two short sides squared make 169. What is left for the tangent?', say: 'Take the 25 away from the 169.', line: '169 − 25 = <b>144</b>', miss: [[194, 'That is 169 + 25. The 13 is the longest side, so subtract.'], [8, 'That is 13 − 5. Subtract the squares.']] },
    { ask: 'How long is the tangent?', say: 'Take the square root. 12 × 12 is 144.', line: '√144 = <b>12</b>', miss: [[144, 'That is the length times itself. Take the square root.'], [72, 'That is half of 144. Which number times itself is 144?']] },
  ],
  cond: [
    { say: 'There are 50 students. 20 are in band, and 5 of those also play chess. 6 others play chess too.',
      pic: pic(184, G(S(3, 7), box(BX + BW, BY, 168, BH, 'gone')) + [S(1, 2), S(8)].map(a => G(a, box(BX + BW, BY, 168, BH, 'k0') + say(BX + BW + 84, 24, 'not in band: 30', 'sm') + box(BX + BW, BY + BH * .8, 168, BH * .2, 'k2') + say(BX + BW + 84, BY + BH * .9 + 6, 'chess: 6', 'sm'))).join('') + box(BX, BY, BW, BH, 'k1') + box(BX, BY + BH * .75, BW, BH * .25, 'k2') + say(BX + BW / 2, 24, 'band: 20', 'sm t1') + say(BX + BW / 2, BY + BH * .875 + 6, 'chess: 5', 'sm')) },
    { say: 'You meet one of them. You hear that this student is in band. What is the chance that they play chess?' },
    { say: 'It is a band student. So the other 30 don’t count anymore, not even those who play chess.' },
    { ask: 'How many students are left? That number goes on the bottom.', say: '20 students are in band. So 20 goes on the bottom.', line: F('<u>?</u>', '<b>20</b>'), miss: [[50, 'You know that the student is in band. So the other 30 don’t count.'], [30, 'Those are the ones who are not in band. They don’t count.'], [5, 'That goes on top. How many are in band?'], [11, 'That is how many play chess. How many are in band?']] },
    { say: '5 of those 20 play chess. So 5 goes on top.', line: `<u>${F('<b>5</b>', 20)}</u>` },
    { ask: 'Divide the top and the bottom by 5. What is the chance?', say: '5 out of 20 is the same as 1 out of 4.', miss: [[4, 'That is upside down. The 5 is on top, and 5 ÷ 5 is 1.'], [1 / 5, '20 ÷ 5 is 4. So 4 goes on the bottom.'], [1 / 10, 'That is 5 out of 50. Only the 20 in band count.']], line: `= <b>${F(1, 4)}</b>` },
    { say: 'You write it like this. P means <b>probability</b>, the chance. The line | means “if you know that”.', line: `P(chess | band) = ${F(1, 4)}`, clear: true },
    { say: 'The rule uses the chances for all 50 students. 5 of the 50 do both, chess and band.', line: `P(chess and band) = ${F(5, 50)}`, clear: true },
    { say: '20 of the 50 are in band. That is the chance of band.', line: `P(band) = ${F(20, 50)}` },
    { say: 'Divide the first by the second. Both are out of 50, so the 50 cancels. You get 5 out of 20 again.', line: `${F(5, 50)} ÷ ${F(20, 50)} = <b>${F(5, 20)}</b>` },
    { say: 'The rule has letters. <i>A</i> is what you ask about: chess. <i>B</i> is what you know: band.', line: `P(<i>A</i> | <i>B</i>) = ${F('P(<i>A</i> and <i>B</i>)', 'P(<i>B</i>)')}`, clear: true },
    { say: 'Now you do the work. The picture shows what 40 guests order. One of them orders coffee. What is the chance that this guest orders cake?', line: 'P(cake | coffee) = ?', clear: 'more',
      pic: pic(184, G(S(13, 15), box(BX + BW, BY, 168, BH, 'gone')) + [S(12, 12), S(16)].map(a => G(a, box(BX + BW, BY, 168, BH, 'k0') + say(BX + BW + 84, 24, 'no coffee: 24', 'sm') + box(BX + BW, BY + BH * .75, 168, BH * .25, 'k2') + say(BX + BW + 84, BY + BH * .875 + 6, 'cake: 6', 'sm'))).join('') + box(BX, BY, BW, BH, 'k1') + box(BX, BY + BH * .25, BW, BH * .75, 'k2') + say(BX + BW / 2, 24, 'coffee: 16', 'sm t1') + say(BX + BW / 2, BY + BH * .625 + 6, 'cake: 12', 'sm')) },
    { ask: 'You know that the guest orders coffee. How many guests still count?', say: 'Only the 16 with coffee count. So 16 goes on the bottom.', line: 'bottom: <b>16</b>', miss: [[40, 'You know that the guest orders coffee. So the others don’t count.'], [24, 'Those are the ones without coffee. They don’t count.'], [18, 'That is how many order cake. How many order coffee?']] },
    { ask: 'How many of those 16 order cake?', say: '12 of them do. So 12 goes on top.', line: 'top: <b>12</b>', miss: [[18, 'That is everyone with cake. 6 of them have no coffee, so they don’t count.'], [6, 'Those have cake but no coffee. They don’t count.'], [4, 'Those have coffee but no cake. How many have cake?']] },
    { ask: 'What is the chance? Write it as a fraction.', say: `That is ${F(12, 16)}. Divide the top and the bottom by 4.`, line: `P(cake | coffee) = <b>${F(3, 4)}</b>`, miss: [[4 / 3, 'That is upside down. The 16 goes on the bottom.'], [12 / 40, 'That is out of all guests. Only the 16 with coffee count.']] },
    { say: 'Now the other way around. A guest orders cake. What is the chance that this guest orders coffee?', line: 'P(coffee | cake) = ?', clear: true },
    { ask: 'Now everyone with cake counts. How many guests are that?', say: '12 have coffee and cake, and 6 have only cake.', line: '12 + 6 = <b>18</b>', miss: [[16, 'That is how many order coffee. Now you know that the guest orders cake.'], [12, 'That is only the ones with coffee and cake. The 6 others have cake too.'], [40, 'You know that the guest orders cake. So the others don’t count.']] },
    { ask: '12 of those 18 order coffee. What is the chance? Write it as a fraction.', say: `That is ${F(12, 18)}. Divide the top and the bottom by 6. It is not the same as before, so the order matters.`, line: `P(coffee | cake) = <b>${F(2, 3)}</b>`, miss: [[3 / 4, 'That was the chance of cake when you know about coffee. Now it is out of the 18 with cake.'], [3 / 2, 'That is upside down. The 18 goes on the bottom.'], [12 / 40, 'That is out of all guests. Only the 18 with cake count.']] },
  ],
};
