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

// Perpendicular lines: a grid, and a step of 3 up and 1 to the right on the line through O.
const U = 26, O: Point = [147, 114], step = seg([0, 0], [0, -3 * U], 'w2 w9') + seg([0, -3 * U], [U, -3 * U], 'w1 w9') + seg([-2 / 3 * U, 2 * U], [4 / 3 * U, -4 * U], 'w0');

const ngon = (n: number, r: number, cy: number, from = 90) => range(n).map(i => polar(160, cy, r, from + 360 / n * i));
const FIVE = ngon(5, 88, 94), EIGHT = ngon(8, 86, 92, 67.5);
const KINDS = ['k1', 'k2', 'k0'], ARCS = ['k1 hi', 'k2', 'mid'];

// A walk around a shape with four sides. TURNS says which way each side goes, and WALK where the corners are.
const TURNS = [0, 75, 170, 250, 360], WALK: Point[] = [[80, 146], [210, 146], [234.6, 54.2], [120.7, 34.1], [80, 146]];
const turned = (i: number) => `rotate(${-TURNS[i]}deg)`, NAMES = [75, 95, 80, 110];

/** A box in 3D. p is its front bottom left corner, w its front, d how far its back is moved, h its height. */
const solid = (p: Point, w: number, d: Point, h: number) => { const low = [p, add(p, w, 0), add(p, w + d[0], -d[1]), add(p, d[0], -d[1])]; return { low, high: low.map(q => add(q, 0, -h)), tip: add(p, (w + d[0]) / 2, -d[1] / 2 - h) }; };
const boxed = ({ low, high }: ReturnType<typeof solid>, a = '') => G(a, shape(high, 'w0') + low.slice(0, 3).map((q, i) => seg(q, high[i], 'w0')).join('') + seg(low[0], low[1], 'w0') + seg(low[1], low[2], 'w0') + seg(low[3], high[3], 'gone') + seg(low[3], low[0], 'gone') + seg(low[3], low[2], 'gone'));
const pyramid = (low: Point[], tip: Point) => shape([low[0], low[1], tip], 'k1') + shape([low[1], low[2], tip], 'k1 hi') + low.slice(0, 3).map((q, i) => i === 1 ? '' : seg(low[3], q, 'gone')).join('') + seg(low[3], tip, 'gone');
const CUBE = solid([92, 166], 96, [40, 28], 96), CM: Point = [160, 104], HALF = solid([92, 166], 96, [40, 28], 48), TALL = solid([82, 168], 110, [44, 28], 132);
// The other five pyramids in the cube: their bases, and where each one comes from.
const FIVEP: [Point[], Point][] = [[CUBE.high, [0, -28]], [[CUBE.low[0], CUBE.low[3], CUBE.high[3], CUBE.high[0]], [-36, 0]], [[CUBE.low[1], CUBE.low[2], CUBE.high[2], CUBE.high[1]], [36, 0]], [[CUBE.low[2], CUBE.low[3], CUBE.high[3], CUBE.high[2]], [22, -15]], [[CUBE.low[0], CUBE.low[1], CUBE.high[1], CUBE.high[0]], [-22, 15]]];

// Half a square. Its right angle is at Q[1].
const Q: Point[] = [[96, 24], [96, 154], [226, 154], [226, 24]];
const half = (leg: string, long: string) => pic(184, shape([Q[0], Q[1], Q[2]], 'k1') + seg(Q[0], Q[2], 'w2') + right(Q[1], 0) + beside(Q[1], Q[0], leg, 'big2') + beside(Q[2], Q[1], leg, 'big2') + beside(Q[0], Q[2], long, 't2 big2'));

// An equilateral triangle, 172 long and cut in the middle.
const EL: Point = [70, 166], EF: Point = [156, 166], ET: Point = [156, 17], ER: Point = [242, 166];

// A right triangle with sides 3, 4 and 5. θ is at the left.
const tri345 = (u: number, [ax, ay]: Point): Point[] => [[ax, ay], [ax + 4 * u, ay], [ax + 4 * u, ay - 3 * u]];
const RT = tri345(37, [84, 150]);
/** lit: the sides that this step is about. */
const named = (lit: string, theta = true) => pic(182, shape(RT, 'k0') + right(RT[1], 90) + (theta ? angle(RT[0], RT[1], RT[2], 'k0 mid', 34) + angled(RT[0], RT[1], RT[2], v('θ'), 47, '') : '')
  + (lit.includes('o') ? seg(RT[1], RT[2], 'w2 w9') + say(RT[1][0] + 10, 100, '3', 't2 st big2') + say(RT[1][0] + 10, 120, 'opposite', 't2 st sm') : '')
  + (lit.includes('a') ? seg(RT[0], RT[1], 'w1 w9') + say(158, 174, '<tspan class="big2">4</tspan> adjacent', 't1 sm') : '')
  + (lit.includes('h') ? seg(RT[0], RT[2], 'w0 w9') + say(142, 82, 'hypotenuse <tspan class="big2">5</tspan>', 'end sm') : ''));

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
    { say: '−3 + 1 turns into −2.', line: `= <u>${F('<b>−2</b>', 2)}</u>` },
    { say: 'Half of −2 is −1. Put it together with the 5 from before. The midpoint is (5, −1).', line: '= <b>−1</b>' },
    { say: `With letters, (${x}<sub>1</sub>, ${y}<sub>1</sub>) is the first point and (${x}<sub>2</sub>, ${y}<sub>2</sub>) is the second. Do the ${x}’s first, then the ${y}’s.`, line: `(${F(`${x}<sub>1</sub> + ${x}<sub>2</sub>`, 2)}, ${F(`${y}<sub>1</sub> + ${y}<sub>2</sub>`, 2)})`, clear: true },
  ],
  perp: [
    { say: '<b>Slope</b> tells how steep a line is. This line goes 3 up for every 1 to the right.', line: `slope = ${F('<span class="c2">3</span>', '<span class="c1">1</span>')} = <b>3</b>`,
      pic: pic(176, grid(43, 10, 9, 6, U, 'none') + at(O, step + say(-11, -1.5 * U + 7, '3', 't2 big2 halo') + say(U / 2, -3 * U - 9, '1', 't1 big2 halo')
        + G(S(2, 2), G(M({ 1: 'none', 2: `translateX(${-3 * U}px)` }), step)) + G(S(3), G(M({ 1: 'none', 3: 'rotate(90deg)' }), step)) + right([0, 0], 161.57, S(3)) + G(S(4), say(1.6 * U, -10, '3', 't2 big2 halo') + say(3 * U + 12, U / 2 + 7, '1', 't1 big2 halo')))) },
    { say: '<b>Parallel</b> lines never meet. Slide the line over: it leans the same way, so its slope is 3 too.', line: 'parallel: slope <b>3</b>' },
    { say: '<b>Perpendicular</b> lines cross at a right angle, 90°. So turn the line by a quarter turn.', line: `<u>${F('<span class="c2">3</span>', '<span class="c1">1</span>')}</u>`, clear: true },
    { say: 'The 3 went up. Now it goes across. The 1 went across. Now it goes down. So flip the fraction.', line: `<b>${F('<span class="c1">1</span>', '<span class="c2">3</span>')}</b>` },
    { say: 'The new line goes down on its way to the right. So its slope is negative.', line: `<b>−</b>${F('<span class="c1">1</span>', '<span class="c2">3</span>')}` },
    { say: 'Now start with a slope of −4. Which slope is perpendicular to it? Write 4 as a fraction: 4 over 1.', line: `−<u>${F(4, 1)}</u>`, clear: true,
      pic: pic(176, grid(43, 10, 9, 6, U, 'none') + at([160, 88], seg([-.72 * U, -2.9 * U], [.72 * U, 2.9 * U], 'w0') + say(-1.1 * U, -2 * U, '−4', 'end big2 halo') + G(S(8), seg([-4 * U, U], [4 * U, -U], 'w1') + right([0, 0], 14.04) + say(3 * U, -1.25 * U, '¼', 't1 big2 halo')))) },
    { say: 'Flip the fraction. The 4 goes to the bottom, and the 1 goes to the top.', line: `<u>−<b>${F(1, 4)}</b></u>` },
    { say: 'Change the sign, so the minus goes away. The blue line has this slope, and it is perpendicular.', line: `<b>${F(1, 4)}</b>` },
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
    { say: '8 − 2 turns into 6. There are 6 triangles.', line: '= <u><b>6</b> × 180</u>' },
    { say: '6 × 180 turns into 1,080.', line: '= <b>1,080°</b>' },
  ],
  extpoly: [
    { say: 'Walk around this <b>polygon</b>, a shape with straight sides. The arrow shows which way you look.',
      pic: pic(196, G(S(1, 5), shape(WALK.slice(0, 4), 'k0')) + NAMES.map((n, i) => { const p = WALK[i + 1], [from, to] = [TURNS[i], TURNS[i + 1]]; return G(S(i + 2), seg(p, polar(...p, 50, from), 'gone', S(i + 2, 5)) + at(p, G(M({ [i + 2]: 'none', 6: `${go([160 - p[0], 98 - p[1]])} scale(2.7)` }), arc(0, 0, 30, from, to, i % 2 ? 'k0 mid' : 'k1', 'vector-effect="non-scaling-stroke"', true)))
        + (([lx, ly]) => say(lx, ly + 6, `${n}°`, 'sm', S(i + 2, 5)))(polar(...p, 47, (from + to) / 2)) + (([lx, ly]) => say(lx, ly + 6, `${n}°`, '', S(6)))(polar(160, 98, 52, (from + to) / 2))); }).join('')
        + at([0, 0], G(S(1, 5), G(M(Object.fromEntries(WALK.map((p, i) => [i + 1, go(p)]))), G(M(Object.fromEntries(WALK.map((_, i) => [i + 1, turned(i)]))) + ' style="transition-delay:.45s"', line('M36 -9L58 0L36 9Z', 'dot2')))))) },
    { say: 'At the corner you turn, here by 75°. This is an <b>exterior angle</b>. Exterior means outside.', line: '75' },
    { say: 'Walk on. At the next corner you turn by 95°. Add it.', line: '75 + 95 = <b>170</b>' },
    { say: 'Turn again, by 80°.', line: '170 + 80 = <b>250</b>' },
    { say: 'The last turn is 110°. Now you are back at the start, and you look the same way as before.', line: '250 + 110 = <b>360°</b>' },
    { say: 'Push all the turns together. They fill one full circle. It is like this for every shape without dents.' },
    { say: 'In a <b>regular</b> shape, all sides and angles are equal. Here 6 equal turns share the 360°.', line: '360 ÷ 6 = <b>60°</b>', clear: true,
      pic: pic(196, (h => shape(h, 'k0') + h.map((p, i) => { const from = -120 + 60 * i; return seg(p, polar(...p, 40, from), 'gone') + arc(...p, 26, from, from + 60, 'k1', '', true) + (([lx, ly]) => say(lx, ly + 6, '60°', 'sm'))(polar(...p, 43, from + 30)); }).join(''))(ngon(6, 62, 98, 180))) },
    { say: 'A regular shape with <i>n</i> sides has <i>n</i> equal turns. So divide 360° by <i>n</i>.', line: 'each turn = 360° ÷ <i>n</i>' },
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
    { say: 'Multiply by the height. That is how much the whole box holds.', line: '25 × 6 = <b>150</b>' },
    { say: 'The pyramid is one third of the box. So divide by 3.', line: '150 ÷ 3 = <b>50</b>' },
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
    { say: 'Make every side 5 times as long. The hypotenuse is still √2 times a leg.', line: '5 × √2 = <b>5√2</b>', clear: true, pic: half('5', '5√2') },
    { say: 'Now go backward. The hypotenuse is 7√2. How long is each leg?', line: '<u>?</u> × √2 = 7√2', clear: true, pic: half('?', '7√2') },
    { say: 'The hypotenuse is a leg times √2. 7√2 is 7 times √2, so each leg is 7.', line: '<b>7</b> × √2 = 7√2', pic: half('7', '7√2') },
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
    { say: 'Now a bigger one. The hypotenuse is 10. The short leg is half of that.', line: '10 ÷ 2 = <b>5</b>', clear: true,
      pic: pic(190, shape([EL, EF, ET], 'k1') + right(EF, 90) + angle(EL, EF, ET, 'k0 mid', 28) + angle(ET, EL, EF, 'k0 mid', 46) + angled(EL, EF, ET, '60°', 46) + angled(ET, EL, EF, '30°', 66) + beside(EL, ET, '10', 'big2') + beside(EF, EL, '5', 'big2 t1') + seg(EF, ET, 'w2') + beside(ET, EF, '?', 't2 big2', S(10, 10)) + beside(ET, EF, '5√3', 't2 big2', S(11))) },
    { say: 'Every side is 5 times as long as before. So the long leg is 5 × √3.', line: '5 × √3 = <b>5√3</b>' },
  ],
  soh: [
    { say: 'Look at the marked angle of this right triangle. Angles are often called <b>θ</b>. Say “theta”.', pic: named('') },
    { say: 'The side across from θ is the <b>opposite</b> side. Here it is 3.', pic: named('o') },
    { say: 'The longest side is the <b>hypotenuse</b>. It is across from the right angle. Here it is 5.', pic: named('oh') },
    { say: '<b>Adjacent</b> means “next to”. The adjacent side is the other side that touches θ. Here it is 4.', pic: named('oha') },
    { say: 'The <b>sine</b> of θ is opposite divided by hypotenuse. We write “sin”.', line: `sin θ = <b>${F(3, 5)}</b>`, pic: named('oh') },
    { say: 'Make the triangle twice as big. θ is the same, and so is the sine. It depends only on the angle.', line: `${F(6, 10)} = <b>${F(3, 5)}</b>`,
      pic: pic(182, (([p, q, r], [, q2, r2]) => shape([p, q2, r2], 'k0') + shape([p, q, r], 'k1') + right(q, 90) + right(q2, 90) + angle(p, q, r, 'k0 mid', 30) + angled(p, q, r, v('θ'), 42, 'sm') + seg(q, r, 'w2') + seg(q2, r2, 'w2') + beside(r, q, '3', 't2') + beside(p, r, '5') + beside(r2, q2, '6', 't2 big2') + say(142, 66, '10', 'big2 end'))(tri345(24, [62, 160]), tri345(48, [62, 160]))) },
    { say: 'The <b>cosine</b> of θ is adjacent divided by hypotenuse. We write “cos”.', line: `cos θ = <b>${F(4, 5)}</b>`, clear: true, pic: named('ah') },
    { say: 'The <b>tangent</b> of θ is opposite divided by adjacent. We write “tan”.', line: `tan θ = <b>${F(3, 4)}</b>`, pic: named('oa') },
    { say: 'SOH-CAH-TOA helps you remember. SOH says: Sine is Opposite divided by Hypotenuse.', clear: true,
      pic: pic(182, [['SOH', 'sin', 'opposite', 'hypotenuse'], ['CAH', 'cos', 'adjacent', 'hypotenuse'], ['TOA', 'tan', 'opposite', 'adjacent']].map(([w, f, up, down], i) => at([14, 6 + 59 * i], box(0, 0, 292, 52, 'k0', 'rx="9"') + say(44, 35, w, 'big t1') + say(128, 33, `${f} =`, 'big2') + say(218, 21, up, 'sm') + line('M168 27H268', 'w0') + say(218, 44, down, 'sm'))).join('')) },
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
    { say: 'It is the same on the other side. Each orange angle is half of 60°.', line: '60 ÷ 2 = <b>30°</b>' },
    { say: 'Put the two parts at the tip together. 50° is exactly half of the 100° arc.', line: '20 + 30 = <b>50°</b>' },
    { say: 'You can also go back. If the inscribed angle is 35°, the arc is twice as big.', line: '35 × 2 = <b>70°</b>', clear: true,
      pic: pic(196, ((p, q, r) => ring + arc(...IO, IR, 235, 305, 'w1 w9') + seg(p, q, 'w0') + seg(p, r, 'w0') + angle(p, q, r, 'k2', 34) + angled(p, q, r, '35°', 56, 't2') + say(160, 176, '70°', 't1'))(on(75), on(235), on(305))) },
    { say: 'A <b>diameter</b> goes through the center. It cuts off half the circle, 180°. So the angle is 90°.', line: '180 ÷ 2 = <b>90°</b>', clear: true,
      pic: pic(196, ((p, q, r) => ring + arc(...IO, IR, 180, 360, 'w1 w9') + seg(q, r, 'w0') + seg(p, q, 'w0') + seg(p, r, 'w0') + angle(p, q, r, 'k2', 30) + dot(...IO, 'ink', 5) + angled(p, q, r, '90°', 46, 't2') + say(160, 172, '180°', 't1') + say(160, 126, 'diameter', 'sm'))(on(62), on(180), on(0))) },
  ],
  sector: [
    { say: 'This circle has a radius of 6. A <b>sector</b> is a slice of it. The angle of this slice is 90°.',
      pic: pic(190, dot(160, 96, 'k0', 84) + dot(160, 96, 'k1', 84, S(3, 3)) + [S(1, 2), S(4)].map(a => G(a, arc(160, 96, 84, 0, 90, 'k1 hi', '', true) + right([160, 96], 0))).join('') + at([160, 96], G(S(2, 2), [1, 2, 3].map(i => G(M({ 1: 'none', 2: `rotate(${-90 * i}deg)` }), arc(0, 0, 84, 0, 90, 'k1', '', true))).join('')))
        + line('M160 96H244', 'w0') + say(202, 116, '6', 'big2') + say(197, 72, '90°', '', S(1, 2)) + say(118, 103, '36π', 'big2 t1', S(3, 3)) + say(197, 70, '9π', 'big2', S(4, 4)) + `<circle cx="160" cy="96" r="84" class="w2 w9" ${S(6, 6)}/>` + say(60, 40, '12π', 't2 big2', S(6, 6)) + arc(160, 96, 84, 0, 90, 'w2 w9', S(5)) + say(236, 36, '3π', 't2 big2 st', S(7))) },
    { say: 'A full circle is 360°. So 4 of these slices fill the circle, and one slice is a fourth.', line: `${F(90, 360)} = <b>${F(1, 4)}</b>` },
    { say: 'How big is the slice? First find the area of the whole circle. It is π × radius × radius.', line: 'π × 6 × 6 = <b>36π</b>', clear: true },
    { say: 'The slice is a fourth of that. So divide by 4.', line: '36π ÷ 4 = <b>9π</b>' },
    { say: 'Now the edge. The round edge of a slice is called an <b>arc</b>. How long is this one?', line: 'arc = ?', clear: true },
    { say: 'First find the whole edge, the <b>circumference</b>. It is 2 × π × radius.', line: '2 × π × 6 = <b>12π</b>' },
    { say: 'The arc is a fourth of the whole edge. So divide by 4 again.', line: '12π ÷ 4 = <b>3π</b>' },
    { say: 'Other angles work the same way. Six slices of 60° fill the circle. So take a sixth.', line: `${F(60, 360)} = <b>${F(1, 6)}</b>`, clear: true,
      pic: pic(190, dot(160, 96, 'k0', 84) + each(6, i => seg([160, 96], polar(160, 96, 84, 60 * i), 'cut')) + arc(160, 96, 84, 0, 60, 'k1 hi', '', true) + arc(160, 96, 84, 60, 120, 'k1 hi', S(9), true) + [30, 90].map(d => { const [lx, ly] = polar(160, 96, 48, d); return say(lx, ly + 6, '60°', '', d > 60 ? S(9) : ''); }).join('')) },
    { say: 'For 120°, take two of these slices. That is 2 sixths, the same as a third. So divide by 3.', line: `${F(120, 360)} = ${F(2, 6)} = <b>${F(1, 3)}</b>` },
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
    { say: `The second part has a plus. ${y} + 2 is the same as ${y} − (−2). So the center is at ${y} = −2.`, line: `${y} + 2 = ${y} − (−2)` },
    { say: 'The 9 is the radius times itself. So take the square root.', line: '√9 = <b>3</b>' },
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
    { say: '3³ is 3 × 3 × 3, and that is 27.', line: '= <u>5 × <b>27</b></u>' },
    { say: '5 × 27 turns into 135.', line: '= <b>135</b>' },
  ],
  triineq: [
    { say: 'Can sides of 3, 4 and 8 make a triangle? Lay the longest one down. Put the others at its ends.',
      pic: pic(172, seg(TL, TR, 'w0 w9') + say(160, 166, '8', 'big2') + G(S(1, 3), arc(...TR, 4 * TU, 180 - 62, 180, 'gone')) + G(S(1, 4), arc(...TL, 3 * TU, 0, 62, 'gone')) + G(S(5), arc(...TR, 5 * TU, 180 - 48, 180, 'gone') + arc(...TL, 4 * TU, 0, 55, 'gone'))
        + stick(TL, 3, 'w1', 1, { 1: 62, 2: 0 }, S(1, 4)) + stick(TR, 4, 'w2', -1, { 1: 62, 2: 0 }, S(1, 3)) + stick(TR, 5, 'w2', -1, { 1: 0 }, S(4, 4)) + stick(TL, 4, 'w1', 1, { 1: 0, 5: 30.75 }, S(5)) + stick(TR, 5, 'w2', -1, { 1: 0, 5: 24.15 }, S(5))
        + G(S(1, 1), say(36, 84, '3', 't1 big2') + say(278, 74, '4', 't2 big2')) + G(S(2, 3), say(77, 126, '3', 't1 big2') + say(226, 126, '4', 't2 big2')) + say(143, 118, 'gap', 'sm wrong', S(2, 3)) + G(S(4, 4), say(77, 126, '3', 't1 big2') + say(210, 126, '5', 't2 big2')) + G(S(5), say(76, 94, '4', 't1 big2') + say(226, 90, '5', 't2 big2'))) },
    { say: 'Swing them down until they lie flat. The ends can’t get any closer. There is still a gap.' },
    { say: 'Together they are only 7 long. That is less than 8. So there is no triangle.', line: '3 + 4 = <b>7</b>' },
    { say: 'Make the orange side 1 longer. Now they are 8 together. They touch, but lie flat. Still no triangle.', line: '3 + 5 = <b>8</b>' },
    { say: 'Make the blue side 1 longer too. 9 is more than 8. So they can lift up and meet in a triangle.', line: '4 + 5 = <b>9</b>' },
    { say: 'Now test 7, 9 and 13. The longest side is 13. Add the other two.', line: '7 + 9 = <b>16</b>', clear: true,
      pic: pic(172, ((p, q, r) => shape([p, q, r], 'k0', S(7)) + seg(p, q, 'w0 w9') + G(S(7), seg(p, r, 'w1 w9') + seg(q, r, 'w2 w9') + beside(p, r, '7', 't1 big2') + beside(r, q, '9', 't2 big2')) + G(S(6, 6), seg([34, 100], [146, 100], 'w1 w9') + seg([146, 100], [290, 100], 'w2 w9') + say(90, 86, '7', 't1 big2') + say(218, 86, '9', 't2 big2')) + say(138, 166, '13', 'big2'))([34, 140] as Point, [242, 140] as Point, [34 + 16 * 137 / 26, 140 - 16 * Math.sqrt(49 - (137 / 26) ** 2)] as Point)) },
    { say: '16 is more than 13. So these three sides make a triangle.', line: '16 &gt; 13' },
  ],
  cong: [
    { say: 'Here are two triangles. Are they exactly the same?',
      pic: pic(182, at([over, 0], shape([TA, TB, TC], 'k0')) + G(M({ 1: 'none', 2: `translateX(${over}px)` }), shape([TA, TB, TC], 'k1')) + G(S(2), shape([TA, TB, TC], 'gone'))) },
    { say: 'Slide one onto the other. It fits exactly. Same shape and same size: they are <b>congruent</b>.' },
    { say: 'You can also just measure. If all 3 <b>sides</b> match, that is enough. Three sticks make only one triangle.', line: '<b>SSS</b>: side, side, side', pic: pic(182, twice(gray + sAB + sAC + sBC + letter(TB, TA) + letter(TA, TC) + letter(TC, TB))) },
    { say: 'Or 2 sides and the <b>angle</b> between them. Then the last side can only go in one place.', line: '<b>SAS</b>: side, angle, side', clear: true, pic: pic(182, twice(gray + corner(TA, TB, TC) + sAB + sAC + letter(TB, TA) + letter(TA, TC) + cornerA(TA, TB, TC))) },
    { say: 'Or 2 angles and the side between them. The other two sides can only meet at one point.', line: '<b>ASA</b>: angle, side, angle', clear: true, pic: pic(182, twice(gray + corner(TA, TB, TC) + corner(TB, TA, TC) + sAB + letter(TB, TA) + cornerA(TA, TB, TC) + cornerA(TB, TA, TC, 44))) },
    { say: 'Or 2 angles and a side that is not between them.', line: '<b>AAS</b>: angle, angle, side', clear: true, pic: pic(182, twice(gray + G(S(6, 6), corner(TA, TB, TC) + cornerA(TA, TB, TC)) + G(S(7), angle(TA, TB, TC, 'k0 mid', 28) + corner(TC, TA, TB) + cornerA(TC, TA, TB, 42)) + corner(TB, TA, TC) + sBC + letter(TC, TB) + cornerA(TB, TA, TC, 44))) },
    { say: 'The third angle fills up the 180°, so it matches too. Now the side is between two angles: ASA.' },
    { say: 'HL is only for right triangles. The longest side is the <b>hypotenuse</b>. A short side is a <b>leg</b>.', line: '<b>HL</b>: hypotenuse, leg', clear: true,
      pic: pic(182, twice(((p, q, r) => shape([p, q, r], 'k0') + right(q, 90) + seg(p, r, 'w2 w9') + seg(p, q, 'w1 w9') + beside(p, r, 'H', 't2') + beside(q, p, 'L', 't1') + seg(q, r, 'w0 w9', S(9)))([24, 150] as Point, [130, 150] as Point, [130, 58] as Point))) },
    { say: 'If these two match, the Pythagorean theorem gives the same third side. That is SSS again.' },
    { say: 'This is not enough: 2 sides and an angle that is not between them. Look at the side on the right.', line: 'SSA: side, side, angle', clear: true,
      pic: pic(182, G(S(10, 10), shape([WA, W2, WC], 'k0')) + G(S(11), shape([WA, W1, WC], 'k0') + seg(WC, W2, 'gone')) + seg(WA, add(WA, 236, 0), 'w0') + angle(WA, W2, WC, 'k2', 30) + angled(WA, W2, WC, 'A', 45, 't2') + seg(WA, WC, 'w1 w9') + beside(WA, WC, 'S', 't1') + at(WC, G(M({ 1: 'none', 11: `rotate(${px(dir(WC, W2) - dir(WC, W1))}deg)` }), seg([0, 0], [W2[0] - WC[0], W2[1] - WC[1]], 'w1 w9'))) + G(S(10, 10), beside(WC, W2, 'S', 't1')) + beside(WC, W1, 'S', 't1', S(11))) },
    { say: 'That side can swing, and it fits in a second place too. So there are two different triangles.', line: '<b>SSA does not work</b>' },
    { say: 'Three angles are not enough either. These triangles have the same angles, but not the same size.', line: '<b>AAA does not work</b>', clear: true,
      pic: pic(182, [[14, .72], [142, 1.36]].map(([left, k]) => { const [p, q, r] = [TA, TB, TC].map(([a, z]): Point => [left + (a - TA[0]) * k, 160 + (z - TA[1]) * k]); return shape([p, q, r], 'k0') + angle(p, q, r, 'k2', 22) + angle(q, p, r, 'k2', 22) + angle(r, p, q, 'k2', 22); }).join('')) },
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
    { say: '9 + 16 turns into 25. That is the longest side, times itself.', line: '= <b>25</b>' },
    { say: 'Take the square root. 5 × 5 is 25, so P is 5 away from the center.', line: '√25 = <b>5</b>', clear: true },
  ],
  cond: [
    { say: 'There are 50 students. 20 are in band, and 5 of those also play chess. 6 others play chess too.',
      pic: pic(184, G(S(3, 7), box(BX + BW, BY, 168, BH, 'gone')) + [S(1, 2), S(8)].map(a => G(a, box(BX + BW, BY, 168, BH, 'k0') + say(BX + BW + 84, 24, 'not in band: 30', 'sm') + box(BX + BW, BY + BH * .8, 168, BH * .2, 'k2') + say(BX + BW + 84, BY + BH * .9 + 6, 'chess: 6', 'sm'))).join('') + box(BX, BY, BW, BH, 'k1') + box(BX, BY + BH * .75, BW, BH * .25, 'k2') + say(BX + BW / 2, 24, 'band: 20', 'sm t1') + say(BX + BW / 2, BY + BH * .875 + 6, 'chess: 5', 'sm')) },
    { say: 'You meet one of them. You hear that this student is in band. What is the chance that they play chess?' },
    { say: 'It is a band student. So the other 30 don’t count anymore, not even those who play chess.' },
    { say: '20 students are left. So 20 goes on the bottom.', line: F('<u>?</u>', 20) },
    { say: '5 of those 20 play chess. So 5 goes on top.', line: `<u>${F('<b>5</b>', 20)}</u>` },
    { say: 'Divide the top and the bottom by 5.', line: `= <b>${F(1, 4)}</b>` },
    { say: 'You write it like this. P means <b>probability</b>, the chance. The line | means “if you know that”.', line: `P(chess | band) = ${F(1, 4)}`, clear: true },
    { say: 'The rule uses the chances for all 50 students. 5 of the 50 do both, chess and band.', line: `P(chess and band) = ${F(5, 50)}`, clear: true },
    { say: '20 of the 50 are in band. That is the chance of band.', line: `P(band) = ${F(20, 50)}` },
    { say: 'Divide the first by the second. Both are out of 50, so the 50 cancels. You get 5 out of 20 again.', line: `${F(5, 50)} ÷ ${F(20, 50)} = <b>${F(5, 20)}</b>` },
    { say: 'The rule has letters. <i>A</i> is what you ask about: chess. <i>B</i> is what you know: band.', line: `P(<i>A</i> | <i>B</i>) = ${F('P(<i>A</i> and <i>B</i>)', 'P(<i>B</i>)')}`, clear: true },
  ],
};
