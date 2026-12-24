import { G, arc, box, cross, dot, each, grid, line, polar, pow, px, range, say, shape } from '../draw';
import type { Point } from '../draw';
import { F, X } from '../helpers';
import { M, S, pic } from '../walk';
import type { Stop } from '../types';

const [x, y, a, b, c, h, r, f, g, q, A, B, C, e] = ['x', 'y', 'a', 'b', 'c', 'h', 'r', 'f', 'g', 'q', 'A', 'B', 'C', 'e'].map(s => `<i>${s}</i>`);
const one = (s: string) => `<span class="c1">${s}</span>`, two = (s: string) => `<span class="c2">${s}</span>`;
const it2 = (s: string) => `<i>${s}</i>`, it = (s: string) => `<tspan class="v">${s}</tspan>`;

const at = (p: Point) => p.map(px).join(' ');
const seg = (p: Point, q: Point, k: string, attr = '') => line(`M${at(p)}L${at(q)}`, k, attr);
/** The two numbers of an arrow, in letters. */
const sub = (s: string) => `(${s}<sub>1</sub>, ${s}<sub>2</sub>)`;
/** An arrow from p to q. */
const vec = (p: Point, q: Point, k: string, attr = '') => { const d = Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI; return line(`M${at(p)}L${at(q)}M${at(polar(...q, 13, d + 152))}L${at(q)}L${at(polar(...q, 13, d - 152))}`, k, attr); };
/** The angle at p from one direction to another, with its name `far` away. */
const angle = (p: Point, from: number, to: number, name: string, k = 'k0', size = 28, far = size + 19, attr = '') => { const [lx, ly] = polar(...p, far, (from + to) / 2); return G(attr, arc(...p, size, from, to, k, '', true) + say(lx, ly + 6, name, 'sm')); };
/** The square mark of a right angle at p. Its sides go in the direction d and 90° further. */
const right = (p: Point, d: number, attr = '') => line(`M${at(polar(...p, 11, d))}L${at(polar(...p, 11 * Math.SQRT2, d + 45))}L${at(polar(...p, 11, d + 90))}`, 'w0 thin2', attr);
/** A small fraction. cy is where its line is. */
const small = (cx: number, cy: number, n: string | number, d: string | number, k = '', w = 11) => say(cx, cy - 5, n, 'sm ' + k) + line(`M${px(cx - w)} ${px(cy)}h${2 * w}`, 'w0 thin2') + say(cx, cy + 17, d, 'sm ' + k);
/** The curve of fn, from one x to another. to: where a point of the curve is in the picture. */
const curve = (fn: (n: number) => number, from: number, end: number, to: (x: number, y: number) => Point, k: string, attr = '') => line('M' + range(61).map(i => { const n = from + (end - from) * i / 60; return at(to(n, fn(n))); }).join('L'), k, attr);

/** What a problem gives you, in four boxes. */
const given = (tall: number, all: [name: string, value: string | [number, number]][], plain = false) => all.map(([name, value], i) => {
  const cx = 14 + 152 * (i % 2), cy = tall / 2 - 66 + 72 * Math.floor(i / 2), k = plain ? 0 : i < 2 ? 1 : 2;
  return box(cx, cy, 140, 60, `k${k}`, 'rx="10"') + (typeof value === 'string' ? say(cx + 70, cy + 38, `${name} = ${value}`, 'big2') : say(cx + 86, cy + 36, `${name} =`, 'end') + small(cx + 104, cy + 30, ...value));
}).join('');

// A quarter of a circle with radius 1, and the point at an angle. Up is the sine, and right is the cosine. ux is where the name of the way up is.
const UO: Point = [104, 130], UR = 120;
const legs = (d: number, up: string, across: string, attr: string, ux = 0) => { const p = polar(...UO, UR, d), foot: Point = [p[0], UO[1]]; return G(attr, seg(p, foot, 'w1 w9') + seg(UO, foot, 'w2 w9') + G(`transform="translate(${px(ux || p[0] + 18)} ${px((p[1] + UO[1]) / 2)})"`, up) + G(`transform="translate(${px((UO[0] + p[0]) / 2)} ${UO[1] + 24})"`, across)); };
const [half, root2, root3] = [[1, 2], ['√2', 2], ['√3', 2]].map(([n, d]) => (k: string) => small(0, 0, n, d, k));
const deg = (d: number, attr: string) => angle(UO, 0, d, `${d}°`, 'k0', 30, 50, attr);

/** A right triangle whose longest side R is 1, with the angle B. show has steps. turn: it is turned up by the angle A. lean: the angle A is at its upper side too. up and over: the lower side, and then the upper side, show how far they go up and to the right. end: the last step for up. */
function turned(O: Point, R: number, A: number, B: number, names: [string, string], { turn, lean, up, end, over }: { turn: number; lean: number; up: [number, number]; end: number; over: [number, number] }, first: string, labels: (p: { P: Point; tip: Point; corner: Point; foot: Point }) => string) {
  const rad = Math.PI / 180, [w, t] = [R * Math.cos(B * rad), R * Math.sin(B * rad)], P = polar(...O, w, A), tip = polar(...O, R, A + B), corner: Point = [P[0], tip[1]], foot: Point = [P[0], O[1]];
  return line(`M${O[0] - 12} ${O[1]}H${O[0] + R}`, 'w0 thin2') + G(S(up[0], up[0]), shape([O, foot, P], 'k1')) + G(S(up[1], up[1]), shape([P, corner, tip], 'k1')) + G(S(over[0], over[0]), shape([O, foot, P], 'k2')) + G(S(over[1], over[1]), shape([P, corner, tip], 'k2')) + seg(P, corner, 'gone', S(lean, over[1] - 1))
    + G(`transform="translate(${O.join(' ')})"`, G(M({ 1: 'none', [turn]: `rotate(${-A}deg)` }), shape([[0, 0], [px(w), 0], [px(w), px(-t)]], 'none', 'style="stroke:currentColor"') + right([w, 0], 90)))
    + G(S(up[0], end), seg(foot, P, 'w1 w9')) + G(S(up[1], end), seg(P, corner, 'w1 w9') + seg(corner, tip, 'gone')) + G(S(over[0]), seg(O, foot, 'w2 w9')) + G(S(over[1]), seg(corner, tip, 'w2 w9') + seg(foot, corner, 'gone'))
    + angle(O, 0, B, names[1], 'k0', 28, 46, S(1, turn - 1)) + angle(O, 0, A, names[0], 'k0', 28, 46, S(turn)) + angle(O, A, A + B, names[1], 'k0', 34, 52, S(turn)) + angle(P, 90, 90 + A, names[0], 'k0', 24, 40, S(lean)) + dot(...tip, 'ink', 6, S(turn)) + G(S(1, turn - 1), first) + labels({ P, tip, corner, foot });
}

// (a + b)(a + b)(a + b), with one letter picked from each. b: the bracket that gives the b.
const picked = (cy: number, from: number, attr: string) => G(attr, each(3, i => { const cx = 14 + 80 * i; return box(cx + (i === from ? 46 : 8), cy - 21, 22, 28, i === from ? 'k2' : 'k1', `rx="6" ${S(2)}`) + say(cx, cy, '(') + say(cx + 19, cy, 'a', 'v big2') + say(cx + 38, cy, '+') + say(cx + 57, cy, 'b', 'v big2') + say(cx + 74, cy, ')'); }) + G(S(2), say(262, cy, '=') + say(293, cy, `${pow(it('a'), 2, it('b'))}`, 'big2')));
// A row of brackets. order: when each one was picked, if it was. from: the step where that shows.
const brackets = (y0: number, order: string[], attr: string, from = 6) => G(attr, each(order.length, i => { const gap = 300 / order.length, cx = 14 + gap * i, w = gap - 8, n = order[i]; return box(cx, y0, w, 38, 'k0', 'rx="8"') + (n ? box(cx, y0, w, 38, 'k2', `rx="8" ${S(from)}`) + say(cx + w / 2, y0 + 56, n, 'sm t2', S(from)) : '') + say(cx + w / 2, y0 + 25, `${it('x')} + ${it('y')}`, order.length > 5 ? 'sm' : ''); }));
const ROWS = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1], [1, 5, 10, 10, 5, 1], [1, 6, 15, 20, 15, 6, 1]];
function pascal() {
  const spot = (row: number, k: number): Point => [172 + 42 * (k - row / 2), 20 + 27 * row];
  return seg([spot(4, 1)[0] + 5, spot(4, 1)[1]], [spot(5, 2)[0] - 5, spot(5, 2)[1] - 10], 'w1') + seg([spot(4, 2)[0] - 5, spot(4, 2)[1]], [spot(5, 2)[0] + 5, spot(5, 2)[1] - 10], 'w1') + box(spot(5, 2)[0] - 15, spot(5, 2)[1] - 12, 30, 24, 'k2', `rx="7" ${S(13)}`) + ROWS.flatMap((all, row) => all.map((n, k) => say(spot(row, k)[0], spot(row, k)[1] + 6, n, `sm halo ${row === 4 && (k === 1 || k === 2) ? 't1' : ''}`))).join('') + say(4, spot(5, 0)[1] + 6, 'row 5', 'sm st t2', S(13));
}

/** A piece of a coordinate grid, u for each 1. O is where (0, 0) is. */
function plane(O: Point, u: number, [left, end, low, high]: number[]) {
  const to = (n: number, m: number): Point => [O[0] + u * n, O[1] - u * m];
  return { to, draw: grid(O[0] + u * left, O[1] - u * high, end - left, high - low, u, 'none') + seg(to(left, 0), to(end, 0), 'w0') + seg(to(0, low), to(0, high), 'w0') };
}
/** How far an arrow goes across and up, as two dashed lines. */
const parts = (to: (n: number, m: number) => Point, n: number, m: number, k: 1 | 2, attr = '') => { const [p, q, t] = [to(0, 0), to(n, 0), to(n, m)]; return G(attr, seg(p, q, `w${k} dash`) + seg(q, t, `w${k} dash`) + say((p[0] + q[0]) / 2, p[1] + 21, Math.abs(n), `t${k} halo`) + say(q[0] + 14, (q[1] + t[1]) / 2 + 6, Math.abs(m), `t${k} halo`)); };

/** A block w wide, d deep and h tall. (x0, y0) is its front bottom left corner. */
const brick = (x0: number, y0: number, w: number, d: number, t: number, k: string) => { const dx = .5 * d, dy = .34 * d; return box(x0, y0 - t, w, t, k) + shape([[x0, y0 - t], [x0 + dx, y0 - t - dy], [x0 + w + dx, y0 - t - dy], [x0 + w, y0 - t]], k) + shape([[x0 + w, y0], [x0 + w, y0 - t], [x0 + w + dx, y0 - t - dy], [x0 + w + dx, y0 - dy]], k); };

/** A rectangle that grows on two sides. The strip on the right shows from step r on, and the one on top from step t on. */
const grows = ([wide, tall, inside]: string[], [side, top]: string[], [sr, st]: number[]) => box(58, 58, 150, 100, 'k0') + say(133, 180, wide, 'v big2 t1') + say(40, 115, tall, 'v big2 t2') + say(133, 115, inside, 'big2')
  + G(S(sr), box(208, 58, 26, 100, 'k1') + say(246, 114, side, 'st big2 t1')) + G(S(st), box(58, 32, 150, 26, 'k2') + say(133, 23, top, 'big2 t2'));

// Two machines in a row: what goes in, what comes out of the first one and what comes out of the second one.
const machines = (y0: number, [p, s, t]: string[], attr: string[]) => G(attr[0], say(16, y0 + 7, p, 'big2')) + G(attr[1], say(160, y0 + 7, s, 'big2 t1')) + G(attr[2], say(302, y0 + 7, t, 'big2 t2'));
const boxes = (y0: number, [one, two]: string[], attr = '') => G(attr, line(`M30 ${y0}h108m-6 -5l6 5l-6 5M182 ${y0}h100m-6 -5l6 5l-6 5`, 'w0 thin2') + box(44, y0 - 21, 78, 42, 'k1', 'rx="9"') + box(192, y0 - 21, 74, 42, 'k2', 'rx="9"') + say(83, y0 + 6, one) + say(229, y0 + 6, two));

// The sine curve on top, and below it the cosine: how steep the sine is. U: 1 on both axes, so that a steepness of 1 looks like it.
function steepness() {
  const U = 43, left = 24, wave = (base: number) => (n: number, m: number): Point => [left + U * n, base - U * m], xs = range(5).map(i => i * Math.PI / 2);
  const flat = (n: number) => { const [cx, cy] = wave(50)(n, Math.sin(n)), slope = Math.cos(n), d = 24 / Math.hypot(1, slope); return seg([cx - d, cy + slope * d], [cx + d, cy - slope * d], 'w2 w9'); };
  return [50, 148].map(base => line(`M${left} ${base - 47}v94M${left} ${base}H308`, 'thin2')).join('') + curve(Math.sin, 0, 2 * Math.PI, wave(50), 'w1') + say(178, 24, `sin ${it('x')}`, 't1') + say(178, 122, `cos ${it('x')}`, 't2')
    + curve(Math.cos, 0, 2 * Math.PI, wave(148), 'w2') + xs.map(n => flat(n) + dot(...wave(148)(n, Math.cos(n)), 'dot2', 6)).join('') + say(left - 6, 109, '1', 'end sm') + say(left - 6, 154, '0', 'end sm') + say(left - 4, 196, '−1', 'end sm');
}
// A point that has walked x around a circle with radius 1. If it goes straight on for 1, it makes the same triangle again, turned by 90°.
function walked() {
  const O: Point = [84, 168], R = 100, d = 35, [px1, py1] = polar(...O, R, d), P: Point = [px1, py1], foot: Point = [px1, O[1]], tip = polar(...P, R, d + 90), corner: Point = [px1, tip[1]], sin = `sin ${it('x')}`, cos = `cos ${it('x')}`;
  return line(`M72 ${O[1]}H206`, 'w0 thin2') + arc(...O, R, 0, 90, 'w0 thin2') + arc(...O, R, 0, d, 'w0 w9') + angle(O, 0, d, it('x'), 'k0', 26, 40) + say(188, 124, 'x', 'v', S(1, 2))
    + G(S(4), G(`transform="translate(${at(O)})"`, G(M({ 1: 'none', 4: `translate(${px(P[0] - O[0])}px,${px(P[1] - O[1])}px) rotate(-90deg)` }), shape([[0, 0], [foot[0] - O[0], 0], [P[0] - O[0], P[1] - O[1]]], 'k0'))) + angle(P, 90, 90 + d, it('x'), 'k0', 26, 42))
    + seg(O, P, 'w0') + say(115, 132, '1', '', S(1)) + G(S(2), seg(foot, P, 'w1 w9') + seg(O, foot, 'w2 w9') + say(191, 156, sin, 'st t1') + say(125, 190, cos, 't2'))
    + G(S(3), right(P, d + 90) + vec(P, tip, 'w0 w9') + say(140, 53, '1')) + G(S(5), seg(P, corner, 'w2 w9') + say(174, 76, cos, 'st t2')) + G(S(6), seg(corner, tip, 'w1 w9') + say(137, 20, sin, 't1')) + dot(...P, 'ink', 7);
}

/** What the derivative makes of one function, and how to get back. */
const back = (from: string, made: string, way: number, attr = '') => G(attr, box(10, 62, 92, 56, 'k1', 'rx="10"') + box(218, 62, 92, 56, 'k2', 'rx="10"') + from + say(264, 98, made, 'big2') + line('M112 78h94m-8 -6l8 6l-8 6', 'w0') + say(160, 66, 'derivative', 'sm') + G(S(way), line('M208 102h-94m8 -6l-8 6l8 6', 'w1') + say(160, 128, 'integral', 'sm t1')));

export const GRADE12: Record<string, Stop[]> = {
  exact: [
    { say: 'This is a part of a circle with a radius of 1. The point is at an angle of 30°.',
      pic: pic(200, line(`M${UO[0]} 2V${UO[1]}H${UO[0] + UR + 8}`, 'w0 thin2') + arc(...UO, UR, 0, 90, 'w0 thin2') + deg(30, S(1, 2)) + deg(30, S(5, 6)) + deg(45, S(7, 9)) + angle(polar(...UO, UR, 45), 225, 270, '45°', 'k0', 26, 44, S(7, 9)) + deg(60, S(10, 10))
        + legs(30, say(0, 6, 'sin 30°', 'st t1'), say(0, 0, 'cos 30°', 't2'), S(2, 2), 232) + legs(30, half('t1'), say(0, 0, '?', 't2'), S(5, 5), 242) + legs(30, half('t1'), root3('t2'), S(6, 6), 242)
        + legs(45, say(0, 6, '?', 't1'), say(0, 0, '?', 't2'), S(7, 8), 236) + legs(45, root2('t1'), root2('t2'), S(9, 9), 240) + legs(60, root3('t1'), half('t2'), S(10, 10))
        + G(S(3, 4), G(`transform="translate(${UO.join(' ')})"`, `<g ${M({ 1: 'none', 3: 'scaleY(-1)' })}>${shape([[0, 0], [103.92, 0], [103.92, -60]], 'k0') + line('M103.92 0v-60', 'w1 w9')}</g>` + shape([[0, 0], [103.92, 0], [103.92, -60]], 'k0') + line('M103.92 0v-60', 'w1 w9')) + G(S(4, 4), G('transform="translate(242 100)"', half('t1')) + line('M264 70h8v120h-8', 'w0 thin2') + say(288, 136, '1'))
          + [angle(UO, -30, 30, '60°', 'none', 1, 36), angle(polar(...UO, UR, 30), 210, 270, '60°', 'none', 1, 32), angle(polar(...UO, UR, -30), 90, 150, '60°', 'none', 1, 32)].join('').replaceAll('"sm"', '"sm halo"') + say(148, 182, '1'))
        + G(S(1, 10), G(`transform="translate(${UO.join(' ')})"`, G(M({ 1: 'rotate(-30deg)', 7: 'rotate(-45deg)', 10: 'rotate(-60deg)' }), line(`M0 0H${UR}`, 'w0') + dot(UR, 0, 'ink', 7)))) + say(148, 92, '1', '', S(1, 6)) + say(138, 80, '1', '', S(7, 9)) + say(122, 70, '1', '', S(10, 10))
        + G(S(11), line(`M${UO[0]} ${UO[1]}v${-UR}`, 'w1 w9') + dot(UO[0], UO[1] - UR, 'ink', 7) + dot(UO[0] + UR, UO[1], 'ink', 7) + say(UO[0] - 14, 16, '90°', 'end') + say(UO[0] + UR, UO[1] + 26, '0°') + say(UO[0] - 14, 78, '1', 'end t1'))) },
    { say: 'The point’s height is the <b>sine</b>, or sin\u00a030°. How far right it is, is the <b>cosine</b>, or cos\u00a030°.' },
    { say: 'Flip the triangle down. 30° + 30° is 60°. The other corners are 180° − 90° − 30°, so 60° too.' },
    { ask: 'The angles are all equal, so all sides are 1. The sine is half of the right side. How long is it?', say: 'Half of 1 is ½. So sin 30° is ½.', line: `sin 30° = <b>${F(1, 2)}</b>`, miss: [[1, 'That is the whole right side. The sine is half of it.'], [2, 'That is twice the side. Take half of it.']] },
    { ask: 'Now the cosine. By the Pythagorean theorem, its square is 1² − (½)². That is 1 − ¼. How much is it?', say: '1 is four fourths. Take one of them away, and three are left.', line: `1 − ${F(1, 4)} = <b>${F(3, 4)}</b>`, miss: [[1 / 4, 'That is what you take away. How much is left of 1?'], [5 / 4, 'That is 1 + ¼. Take it away.'], [1 / 2, '½ · ½ is ¼. So take away only ¼.']] },
    { say: 'Take the square root of the top and of the bottom. √4 is 2.', line: `cos 30° = √${F(3, 4)} = <b>${F('√3', 2)}</b>` },
    { say: 'At 45°, the top corner is 45° too: 45 + 45 + 90 is 180. So up and right are equally long.', clear: true },
    { say: 'Their squares add up to 1, so each square is ½. That is the same as two fourths.', line: `${F(1, 2)} = <b>${F(2, 4)}</b>` },
    { say: 'Take the square root again. The sine and the cosine of 45° are the same.', line: `sin 45° = √${F(2, 4)} = <b>${F('√2', 2)}</b>` },
    { say: 'At 60° the triangle from 30° stands up. So up and right trade places. The way right is now ½.', line: `sin 60° = <b>${F('√3', 2)}</b>` },
    { say: 'At 0° the point is not up at all. At 90° it is all the way up.', line: 'sin 0° = <b>0</b>, sin 90° = <b>1</b>', clear: true },
    { say: 'Put the sines in a row. Under the root it counts 0, 1, 2, 3, 4. All of them are over 2.', clear: true, pic: pic(200, sines()) },
    { say: 'The cosines are the same row, backward. At 0° the point is all the way to the right, so cos 0° is 1.' },
    { say: 'Now you do the work. What is sin 60°? The sines go up from √0 to √4, all over 2.', line: `sin 60° = ${F('√<u>?</u>', 2)}`, clear: 'more', pic: pic(200, gaps(3, 15, 16, 17)) },
    { ask: 'Which number is under the root at 60°?', say: '60° is the fourth angle. The roots are √0, √1, √2, √3, √4. So it is √3.', line: `sin 60° = ${F('√<b>3</b>', 2)}`, miss: [[4, '60° is the fourth angle, but the row starts at √0. √4 is at 90°.'], [2, 'That is at 45°. Go one place further.'], [1, 'That is at 30°. The sines go up from there.']] },
    { say: 'The cosines are the same row, backward: √4, √3, √2, √1, √0.', line: `cos 60° = ${F('√<u>?</u>', 2)}`, clear: true },
    { ask: 'Which number is under the root at 60° now?', say: '60° is the fourth angle again. Backward, the fourth root is √1.', line: `cos 60° = <u>${F('√<b>1</b>', 2)}</u>`, miss: [[3, 'That is the sine. The cosines go down: √4, √3, √2, √1, √0.'], [2, 'That is at 45°. Go one place further.'], [0, 'That is at 90°. Go one place back.']] },
    { ask: '√1 is 1. So what is cos 60°?', say: '1 over 2 is ½. This is as big as sin 30°.', line: `cos 60° = <b>${F(1, 2)}</b>`, miss: [[1, 'That is only the top. It is over 2.'], [2, 'Turn it around. The 1 is on top.']] },
  ],
  lsin: [
    { say: `The side across from angle ${A} is called ${a}. The side across from angle ${B} is called ${b}.`,
      pic: pic(190, sides(40, 60, 240, [40, 168], ({ pa, pb, pc, foot }) => shape([pa, pb, pc], 'k0') + shape([pa, foot, pc], 'k2', S(3, 3)) + shape([pb, foot, pc], 'k1', S(4, 4)) + seg(pb, pc, 'w1 w9') + seg(pa, pc, 'w2 w9') + angle(pa, 0, 40, it('A'), 'k1') + angle(pb, 120, 180, it('B'), 'k2')
        + G(S(2, 7), seg(pc, foot, 'w0 dash') + right(foot, 90) + say(foot[0] - 14, 118, 'h', 'v big2')) + say((pb[0] + pc[0]) / 2 + 16, 96, 'a', 'v big2 t1') + say((pa[0] + pc[0]) / 2 - 14, 92, 'b', 'v big2 t2')
        + G(S(8), seg(pa, polar(...pb, 120, 120), 'w0 dash') + right(polar(...pb, 120, 120), 120) + angle(pc, 220, 300, '', 'k0', 18) + say(pc[0], pc[1] - 10, 'C', 'v sm') + say(foot[0] - 42, 188, 'c', 'v big2')))) },
    { say: `Draw the height ${h} from the top corner. Now there are two right triangles.` },
    { say: `The left one has ${b} as its longest side. If that were 1, ${h} would be sin ${A}. So ${h} is ${b} times sin ${A}.`, line: `${h} = <b>${two(b)} · sin ${one(A)}</b>` },
    { say: `The right one has ${a} as its longest side. So the same ${h} is ${a} times sin ${B}.`, line: `${h} = <b>${one(a)} · sin ${two(B)}</b>` },
    { say: `Both of them are ${h}. So they are equal.`, line: `<u>${one(a)} · sin ${two(B)} = ${two(b)} · sin ${one(A)}</u>` },
    { say: `Divide both sides by sin ${A}. On the right, only ${b} is left.`, line: `<u><b>${F(`${one(a)} · sin ${two(B)}`, `sin ${one(A)}`)} = ${two(b)}</b></u>` },
    { say: `Divide both sides by sin ${B}. Now each side is over the sine of its own angle.`, line: `<b>${F(one(a), `sin ${one(A)}`)} = ${F(two(b), `sin ${two(B)}`)}</b>` },
    { say: `A height from another corner gives the same for side ${c} and angle ${C}. So all three are equal.`, line: `${F(one(a), `sin ${one(A)}`)} = ${F(two(b), `sin ${two(B)}`)} = ${F(c, `sin ${C}`)}`, clear: true },
    { say: `Now use it. ${A} is 30°, ${a} is 14 and ${B} is 45°. How long is ${b}?`, line: `<u>${F(14, 'sin 30°')}</u> = ${F(b, 'sin 45°')}`, clear: true,
      pic: pic(190, sides(30, 45, 250, [30, 142], ({ pa, pb, pc }) => shape([pa, pb, pc], 'k0') + seg(pb, pc, 'w1 w9') + seg(pa, pc, 'w2 w9') + angle(pa, 0, 30, '30°', 'k1', 28, 50) + angle(pb, 135, 180, '45°', 'k2', 28, 50) + say((pb[0] + pc[0]) / 2 + 18, 90, '14', 'big2 t1') + say((pa[0] + pc[0]) / 2 - 12, 86, '?', 'big2 t2', S(9, 11)) + say((pa[0] + pc[0]) / 2 - 16, 86, '14√2', 'big2 t2', S(12)))) },
    { ask: 'sin 30° is ½. What does 14 ÷ ½ turn into?', say: 'Two halves fit in every 1. So 14 ÷ ½ is 28.', line: `<u><b>28</b> = ${F(b, 'sin 45°')}</u>`, miss: [[7, 'That is half of 14. How many halves fit in 14?']] },
    { say: 'Multiply both sides by sin 45°. That is √2 over 2.', line: `<b><u>28 · ${F('√2', 2)}</u> = ${b}</b>` },
    { say: `28 ÷ 2 is 14. So ${b} is 14 times √2.`, line: `<b>14√2</b> = ${b}` },
    { say: `Now you do the work. ${A} is 30°, ${a} is 9 and ${B} is 60°. How long is ${b}?`, line: `<u>${F(9, 'sin 30°')}</u> = ${F(b, 'sin 60°')}`, clear: 'more',
      pic: pic(170, sides(30, 60, 240, [36, 142], ({ pa, pb, pc }) => shape([pa, pb, pc], 'k0') + seg(pb, pc, 'w1 w9') + seg(pa, pc, 'w2 w9') + angle(pa, 0, 30, '30°', 'k1', 28, 50) + angle(pb, 120, 180, '60°', 'k2', 28, 48) + say((pb[0] + pc[0]) / 2 + 16, 88, '9', 'big2 t1') + say((pa[0] + pc[0]) / 2 - 12, 80, '?', 'big2 t2', S(13, 16)) + say((pa[0] + pc[0]) / 2 - 18, 80, '9√3', 'big2 t2', S(17)))) },
    { ask: 'sin 30° is ½. What does 9 ÷ ½ turn into?', say: 'Two halves fit in every 1. So 9 ÷ ½ is 18.', line: `<u><b>18</b> = ${F(b, 'sin 60°')}</u>`, miss: [[4.5, 'That is half of 9. How many halves fit in 9?']] },
    { say: 'Multiply both sides by sin 60°. That is √3 over 2.', line: `<b>18 · ${F('√3', 2)} = ${b}</b>` },
    { ask: 'Divide the 18 by the 2 on the bottom. What do you get?', say: `18 ÷ 2 is 9. So ${b} is 9 times √3.`, line: '18 ÷ 2 = <b>9</b>', miss: [[36, 'That is 18 · 2. Divide.'], [16, 'That is 18 − 2. Divide.']] },
    { say: 'So this is the side across from 60°. It is longer than 9, because its angle is bigger.', line: `${b} = 9√3`, clear: true },
  ],
  lcos: [
    { say: `Side ${a} is 8, side ${b} is 5, and the angle ${C} between them is 60°. How long is side ${c}?`,
      pic: pic(200, cosine(60, 8, 5, 21.5, [98, 176], ({ pc, pa, pb, foot }) => shape([pc, pa, pb], 'k0') + shape([pc, foot, pb], 'k1', S(3, 3)) + shape([pa, foot, pb], 'k2', S(4, 4)) + shape([pc, foot, pb], 'k1', S(6, 6)) + seg(pc, pb, 'w1 w9') + seg(pc, pa, 'w2 w9') + angle(pc, 0, 60, '60°', 'k0', 26, 44)
        + G(S(2), seg(pb, foot, 'w0 dash') + right(foot, 90) + say(foot[0] - 11, 96, 'h', 'v')) + say((pc[0] + pb[0]) / 2 - 10, 96, `${it('a')} = 8`, 'end big2 t1', S(1, 2)) + say((pc[0] + pb[0]) / 2 - 16, 96, '8', 'big2 t1', S(3)) + say((pc[0] + pa[0]) / 2, 198, `${it('b')} = 5`, 'big2 t2', S(1, 2)) + say((pc[0] + foot[0]) / 2, 198, '4', '', S(3)) + say(foot[0] + 14, 198, '5 − 4', '', S(4)) + say(pa[0] + 8, 96, 'c', 'v big2', S(1, 9)) + say(pa[0] + 8, 96, '7', 'big2', S(10)))) },
    { say: `Draw the height ${h}. It cuts side ${b} into two parts.` },
    { say: 'The left part is next to the 60° angle, so use the cosine. It is 8 × cos 60°, and cos 60° is ½.', line: `${one('8')} × cos 60° = <b>4</b>` },
    { say: `The right part is 5 − 4. In that triangle, ${c}² is ${h}² + (5 − 4)². That is the Pythagorean theorem.`, line: `${h}² + <u>(${two('5')} − 4)²</u>`, clear: true },
    { say: 'Don’t work out 5 − 4 yet. Multiply out (5 − 4)²: you get 5² and 4², and minus 5 · 4 twice.', line: `= <u>${h}²</u> + <b>${two('5')}² − 2·${two('5')}·4 <u>+ 4²</u></b>` },
    { say: `Now the left triangle. There ${h}² + 4² is 8². So put 8² in place of both.`, line: `= <b>${one('8')}²</b> + ${two('5')}² − 2·${two('5')}\u2009<u>·4</u>` },
    { say: `The 4 was 8 × cos\u00a060°. Put that back. In letters, this is ${a}² + ${b}² − 2${it2('ab')} cos ${C}.`, line: `= ${one('8')}² + ${two('5')}² − 2·${two('5')}\u2009<b>·${one('8')} cos 60°</b>` },
    { say: 'Now calculate. 8² is 64, and 5² is 25.', line: '64 + 25 − <u>2·5·8 cos 60°</u>', clear: true },
    { ask: '2\u00a0·\u00a05\u00a0·\u00a08 is 80. And cos\u00a060° is ½. So what is taken away?', say: 'Take half of 80. That is 40.', line: '= <u>64 + 25 − <b>40</b></u>', miss: [[80, 'cos 60° is ½. So take half of 80.'], [160, 'That is twice 80. Times ½ means half.']] },
    { ask: 'What is 64 + 25 − 40?', say: `It is 49. That is ${c}². And 7 × 7 is 49, so ${c} is 7.`, line: '= <b>49</b>', miss: [[89, 'That is 64 + 25. Now take 40 away.'], [129, 'That is 64 + 25 + 40. Take the 40 away.']] },
    { say: 'Now 6 and 10, with 120° between them. The 6 goes left by half its length, so cos\u00a0120° is −½.', line: `<u>${one('6')}²</u> + <u>${two('10')}²</u> <u>− 2·${one('6')}·${two('10')}·(−½)</u>`, clear: true,
      pic: pic(200, cosine(120, 6, 10, 20, [92, 150], ({ pc, pa, pb, foot }) => shape([pc, pa, pb], 'k0') + seg(pc, pb, 'w1 w9') + seg(pc, pa, 'w2 w9') + angle(pc, 0, 120, '120°', 'k0', 24, 42) + G(S(11), seg(pb, foot, 'gone') + vec(pc, foot, 'w0') + angle(pc, 120, 180, '60°', 'none', 1, 34) + say((pc[0] + foot[0]) / 2, 176, '3 to the left', 'sm')) + say(80, 98, '6', 'big2 t1') + say((pc[0] + pa[0]) / 2, 178, '10', 'big2 t2') + say(190, 84, 'c', 'v big2', S(11, 12)) + say(192, 84, '14', 'big2', S(13)))) },
    { say: '2 · 6 · 10 is 120, and half of it is 60. A minus times a minus makes a plus.', line: '= <u><b>36</b> + <b>100</b> <b>+ 60</b></u>' },
    { say: `That makes 196. 14 × 14 is 196, so ${c} is 14.`, line: '= <b>196</b>' },
    { say: 'Now you do the work. Two sides are 7 and 8, with 120° between them. How long is the third side?', line: `<u>${one('7')}² + ${two('8')}²</u> − 2·${one('7')}·${two('8')}·(−½)`, clear: 'more',
      pic: pic(180, cosine(120, 7, 8, 19, [92, 142], ({ pc, pa, pb }) => shape([pc, pa, pb], 'k0') + seg(pc, pb, 'w1 w9') + seg(pc, pa, 'w2 w9') + angle(pc, 0, 120, '120°', 'k0', 24, 42) + say(42, 98, '7', 'big2 t1') + say((pc[0] + pa[0]) / 2, 170, '8', 'big2 t2') + say(166, 78, '?', 'big2', S(14, 18)) + say(168, 78, '13', 'big2', S(19)))) },
    { ask: 'What does 7² + 8² turn into?', say: '49 + 64 is 113.', line: `= <b>113</b> <u>− 2·${one('7')}·${two('8')}·(−½)</u>`, miss: [[225, 'That is 7 + 8, squared. Square each side first.'], [30, '7² is 7 · 7, not 7 · 2.'], [15, 'That is 7 + 8. Square each side first.']] },
    { say: 'cos 120° is −½. A minus times a minus makes a plus.', line: `= 113 <b>+ <u>2·${one('7')}·${two('8')}·½</u></b>` },
    { ask: '2 · 7 · 8 is 112. What is half of it?', say: 'Half of 112 is 56.', line: '= <u>113 + <b>56</b></u>', miss: [[224, 'That is twice 112. Times ½ means half.'], [112, 'Take half of it, because of the ½.']] },
    { ask: 'What does 113 + 56 turn into?', say: 'It is 169. That is the square of the third side.', line: '= <b>169</b>', miss: [[57, 'That is 113 − 56. The two minuses make a plus.']] },
    { ask: 'Which number times itself is 169?', say: '13 · 13 is 169. So the third side is 13.', line: '√169 = <b>13</b>', miss: [[84.5, 'That is half of 169. Which number times itself is 169?'], [12, '12 · 12 is 144. Go a bit higher.'], [14, '14 · 14 is 196. Go a bit lower.']] },
  ],
  dblang: [
    { say: 'θ is a Greek letter. Say “theta”. It stands for an angle.',
      pic: pic(200, turned([84, 178], 157, 36.87, 36.87, ['θ', 'θ'], { turn: 3, lean: 5, up: [4, 6], end: 8, over: [9, 10] }, G(S(2), say(138, 116, '1') + say(147, 198, 'cos θ = ⅘') + say(218, 137, 'sin θ = ⅗', 'st')), ({ P, corner, foot, tip }) => say(94, 98, '1', '', S(3)) + say(P[0] + 10, (P[1] + foot[1]) / 2 + 6, '12/25', 'st t1', S(4, 8)) + say(P[0] + 10, (P[1] + corner[1]) / 2 + 6, '12/25', 'st t1', S(6, 8)) + say((84 + P[0]) / 2, 198, '16/25', 't2', S(9)) + say((tip[0] + P[0]) / 2 + 6, tip[1] - 10, '9/25', 't2', S(10)))) },
    { say: 'The longest side is 1. So the side next to θ is cos θ, here ⅘. The side across from θ is sin θ, here ⅗.' },
    { say: 'Turn it up by θ. Now its long side is at an angle of 2θ. So its tip is sin 2θ high.' },
    { say: 'Follow the lower side, ⅘ long. The way up is across from θ. So use the sine: it goes up ⅗ of its length.', line: `${F(4, 5)} · ${F(3, 5)} = <b>${F(12, 25)}</b>` },
    { say: 'Then the short side, ⅗ long. It stood straight up. You turned it by θ, so now it leans by θ.' },
    { say: 'Here the way up is next to θ. So use the cosine: it goes up ⅘ of its length.', line: `${F(3, 5)} · ${F(4, 5)} = <b>${F(12, 25)}</b>` },
    { ask: 'Both parts go up 12/25. Together they are as high as the tip. How high is that?', say: '2 times 12/25 is 24/25. So sin 2θ is 24/25.', line: `sin 2θ = 2 · ${F(12, 25)} = <b>${F(24, 25)}</b>`, miss: [[12 / 25, 'That is only one part. There are two of them.'], [24, 'These are parts of 25. So write 24 over 25.']] },
    { say: 'Each part was sin θ times cos θ, and there are two of them. That is the first rule.', line: 'sin 2θ = 2 sin θ cos θ', clear: true },
    { say: 'Now go to the right. The lower side is cos θ long. Right is next to θ, so it goes cos θ · cos θ, or cos² θ.', line: `cos² θ = ${F(4, 5)} · ${F(4, 5)} = <b>${F(16, 25)}</b>`, clear: true },
    { say: 'The short side is sin θ long, and it leans to the left. Left is across from θ, so it goes sin θ · sin θ, or sin² θ.', line: `sin² θ = ${F(3, 5)} · ${F(3, 5)} = <b>${F(9, 25)}</b>` },
    { ask: 'Take 9/25 away from 16/25. How far to the right is the tip?', say: '16 − 9 is 7. So the tip is 7/25 to the right.', line: `cos 2θ = ${F(16, 25)} − ${F(9, 25)} = <b>${F(7, 25)}</b>`, miss: [[1, 'That is 16/25 + 9/25. The short side leans back, so take it away.'], [7, 'These are parts of 25. So write 7 over 25.']] },
    { say: 'So the second rule has a minus, because the short side leans back.', line: 'cos 2θ = cos² θ − sin² θ', clear: true },
    { say: `Now you do the work. sin θ is ${F(5, 13)}, and cos θ is ${F(12, 13)}. What is sin 2θ?`, line: `2 · <u>${F(5, 13)} · ${F(12, 13)}</u>`, clear: 'more', pic: pic(84, given(156, [['sin θ', [5, 13]], ['cos θ', [12, 13]]], true)) },
    { ask: 'Multiply the tops, and multiply the bottoms. Which fraction do you get?', say: '5 · 12 is 60, and 13 · 13 is 169.', line: `= <u>2 · <b>${F(60, 169)}</b></u>`, miss: [[60 / 13, 'Multiply the bottoms too: 13 · 13.'], [60 / 26, 'The bottoms are multiplied, not added: 13 · 13.'], [17 / 13, 'That adds the two fractions. Multiply them.']] },
    { ask: 'Take it 2 times. What is sin 2θ?', say: `2 · 60 is 120. The bottom stays 169. So sin 2θ is ${F(120, 169)}.`, line: `= <b>${F(120, 169)}</b>`, miss: [[60 / 169, 'Multiply the top by 2. The bottom stays 169.'], [120, 'These are parts of 169. So write 120 over 169.']] },
    { say: 'Now cos 2θ. Take the square of the sine away from the square of the cosine.', line: `<u>${F('12²', '13²')} − ${F('5²', '13²')}</u>`, clear: true },
    { say: '12² is 144, and 5² is 25. The bottom is 169 both times.', line: `= <b><u>${F(144, 169)} − ${F(25, 169)}</u></b>` },
    { ask: 'What is left?', say: '144 − 25 is 119. The bottom stays 169.', line: `= <b>${F(119, 169)}</b>`, miss: [[1, 'That is the sum of the two. Take the second one away.'], [119, 'These are parts of 169. So write 119 over 169.']] },
  ],
  angadd: [
    { say: `The longest side is 1. So the side next to the angle ${B} is cos ${B}. The side across from ${B} is sin ${B}.`,
      pic: pic(200, turned([66, 174], 164, 36.87, 28.07, [it('A'), it('B')], { turn: 2, lean: 4, up: [3, 5], end: 5, over: [7, 8] }, say(130, 118, '1') + say(138, 196, `cos ${it('B')}`) + say(220, 140, `sin ${it('B')}`, 'st'), ({ P, tip }) => say(90, 88, '1', '', S(2)) + G(S(3, 5), say(P[0] + 10, 136, `sin ${it('A')} cos ${it('B')}`, 'st t1')) + G(S(5, 5), say(P[0] + 10, 64, `cos ${it('A')} sin ${it('B')}`, 'st t1')) + G(S(6, 6), seg([66, 174], [tip[0], 174], 'w2 w9') + seg(tip, [tip[0], 174], 'gone') + say((66 + tip[0]) / 2, 196, '?', 't2')) + G(S(7), say(124, 196, `cos ${it('A')} cos ${it('B')}`, 't2')) + G(S(8), say((tip[0] + P[0]) / 2 + 8, tip[1] - 9, `sin ${it('A')} sin ${it('B')}`, 't2')))) },
    { say: `Turn it up by the angle ${A}. Now its long side is at the angle ${A} + ${B}. So its tip is sin(${A} + ${B}) high.`, line: `sin(${A} + ${B}) =` },
    { say: `First follow the side cos ${B}. The way up is across from ${A}. So use the sine: sin ${A} times its length.`, line: `sin ${A} cos ${B} + <u>?</u>` },
    { say: `Then the side sin ${B}. It stood straight up. You turned it by ${A}, so now it leans by ${A}.` },
    { say: `Here the way up is next to ${A}. So use the cosine: cos ${A} times its length.`, line: `sin ${A} cos ${B} + <b>cos ${A} sin ${B}</b>` },
    { say: `How far to the right is the tip? That is cos(${A} + ${B}).`, line: `cos(${A} + ${B}) =`, clear: true },
    { say: `The side cos ${B} goes to the right. Right is next to ${A}, so it is cos ${A} times its length.`, line: `cos ${A} cos ${B} − <u>?</u>` },
    { say: `The side sin ${B} leans back to the left. Left is across from ${A}, so take away sin ${A} times its length.`, line: `cos ${A} cos ${B} − <b>sin ${A} sin ${B}</b>` },
    { say: `Use the first rule on these angles. Put the numbers in for sin(${A} + ${B}).`, line: `<u>${F(3, 5)} · ${F(15, 17)}</u> + <u>${F(4, 5)} · ${F(8, 17)}</u>`, clear: true,
      pic: pic(200, given(200, [[`sin ${it('A')}`, [3, 5]], [`cos ${it('A')}`, [4, 5]], [`sin ${it('B')}`, [8, 17]], [`cos ${it('B')}`, [15, 17]]], true)) },
    { say: 'Multiply the tops, and multiply the bottoms. 5 × 17 is 85 both times.', line: `= <u><b>${F(45, 85)}</b> + <b>${F(32, 85)}</b></u>` },
    { ask: 'Add the two parts. What do you get?', say: 'Add the tops: 45 + 32 is 77. The bottom stays 85.', line: `= <b>${F(77, 85)}</b>`, miss: [[77 / 170, 'Add only the tops. The bottom stays 85.'], [13 / 85, 'That is 45 − 32. The sine adds its two parts.'], [77, 'These are parts of 85. So write 77 over 85.']] },
    { say: `For cos(${A} + ${B}), use the second rule. 4 × 15 is 60, and 3 × 8 is 24. Both are over 85.`, line: `<u>${F(60, 85)} − ${F(24, 85)}</u>`, clear: true },
    { ask: 'What is left when you take 24 away from 60?', say: '60 − 24 is 36. The bottom stays 85.', line: `= <b>${F(36, 85)}</b>`, miss: [[36, 'These are parts of 85. So write 36 over 85.'], [84 / 85, 'That is 60 + 24. The cosine takes the second part away.']] },
    { say: `Now you do the work. What is sin(${A} + ${B})? Put in the numbers from the boxes.`, line: `<u>${F(4, 5)} · ${F(12, 13)}</u> + ${F(3, 5)} · ${F(5, 13)}`, clear: 'more',
      pic: pic(200, given(200, [[`sin ${it('A')}`, [4, 5]], [`cos ${it('A')}`, [3, 5]], [`sin ${it('B')}`, [5, 13]], [`cos ${it('B')}`, [12, 13]]], true)) },
    { ask: 'Multiply the first two fractions. What do you get?', say: '4 · 12 is 48, and 5 · 13 is 65.', line: `= <b>${F(48, 65)}</b> + <u>${F(3, 5)} · ${F(5, 13)}</u>`, miss: [[48 / 18, 'Multiply the bottoms too: 5 · 13.'], [48, 'Multiply the bottoms too: 5 · 13. Write 48 over that.'], [16 / 18, 'That adds the tops and the bottoms. Multiply them.']] },
    { ask: 'Multiply the other two. What do you get?', say: '3 · 5 is 15. The bottom is 65 again.', line: `= <u>${F(48, 65)} + <b>${F(15, 65)}</b></u>`, miss: [[15 / 18, 'Multiply the bottoms too: 5 · 13.'], [15, 'Multiply the bottoms too: 5 · 13. Write 15 over that.'], [8 / 18, 'That adds the tops and the bottoms. Multiply them.']] },
    { ask: `Add the two parts. What is sin(${A} + ${B})?`, say: '48 + 15 is 63. The bottom stays 65.', line: `= <b>${F(63, 65)}</b>`, miss: [[63 / 130, 'Add only the tops. The bottom stays 65.'], [33 / 65, 'That is 48 − 15. The sine adds its two parts.'], [63, 'These are parts of 65. So write 63 over 65.']] },
    { say: `Now cos(${A} + ${B}). Multiply the two cosines, and take the two sines away.`, line: `<u>${F(3, 5)} · ${F(12, 13)}</u> − <u>${F(4, 5)} · ${F(5, 13)}</u>`, clear: true },
    { say: '3 · 12 is 36, and 4 · 5 is 20. Both are over 65.', line: `= <u><b>${F(36, 65)}</b> − <b>${F(20, 65)}</b></u>` },
    { ask: 'What is left?', say: `36 − 20 is 16. So cos(${A} + ${B}) is ${F(16, 65)}.`, line: `= <b>${F(16, 65)}</b>`, miss: [[56 / 65, 'That is 36 + 20. The cosine takes the second part away.'], [16, 'These are parts of 65. So write 16 over 65.']] },
    { say: 'So both rules use the same four numbers. Only the pairs change, and the sign.', line: `cos(${A} + ${B}) = ${F(16, 65)}`, clear: true },
  ],
  infgeo: [
    { say: `The sum ${it2('S')} never ends. That is what the three dots mean. Each number is half of the one before.`, line: `<span class="hid">½</span>${it2('S')} = 1 + ½ + ¼ + …`, pic: pic(170, halves()) },
    { say: `Each piece fills half of what is left. The rest shrinks to nothing, so ${it2('S')} is 2.` },
    { say: 'Now do it without the picture. Take half of everything. Each number turns into the next.', line: `½${it2('S')} = <span class="hid">1 + </span>½ + ¼ + …` },
    { say: 'Take the second line away from the first. Everything after the 1 is gone.', line: `<u>${it2('S')} − ½${it2('S')}</u> = 1` },
    { say: `One ${it2('S')} minus half an ${it2('S')} is (1 − ½) times ${it2('S')}.`, line: `<u><b>(1 − ½)${it2('S')}</b> = 1</u>` },
    { say: 'Divide both sides by 1 − ½. That is 1 ÷ ½, so it is 2 again.', line: `<b>${it2('S')} = ${F(1, '1 − ½')}</b>` },
    { say: `The 1 on top was the first number of the sum. Call it ${a}<sub>1</sub>.`, line: `${it2('S')} = ${F(`${a}<sub>1</sub>`, '1 − <u>½</u>')}`, clear: true },
    { say: `To get the next number, you always multiply by ½. That is the <b>ratio</b>. Call it ${r}.`, line: `${it2('S')} = ${F(`${a}<sub>1</sub>`, `1 − <b>${r}</b>`)}` },
    { say: `Use it. To find ${r}, divide a number by the one before it. Here that is 2 ÷ 6.`, line: `${r} = 2 ÷ 6 = <b>${F(1, 3)}</b>`, clear: true, pic: pic(170, filled([6, 2, '⅔'], [6, 2, 2 / 3, 2 / 9], 9, 9, 12)) },
    { say: 'The first number is 6. Put 6 and ⅓ into the formula.', line: `${it2('S')} = <u>${F(6, `1 − ${F(1, 3)}`)}</u>`, clear: true },
    { say: '1 − ⅓ is ⅔.', line: `${it2('S')} = <u><b>6 ÷ ${F(2, 3)}</b></u>` },
    { ask: 'To divide by ⅔, multiply by 3 and then divide by 2. What does 6 ÷ ⅔ turn into?', say: '6 · 3 is 18, and 18 ÷ 2 is 9. So the whole sum is 9.', line: `${it2('S')} = <b>9</b>`, miss: [[4, 'That is 6 · ⅔. Multiply by 3, and then divide by 2.'], [18, 'That is 6 · 3. Now divide by 2 too.'], [2, 'That is 6 ÷ 3. Multiply by 3, and then divide by 2.']] },
    { say: `This only works when the numbers shrink, so when ${r} is between −1 and 1. That is |${r}| &lt; 1.` },
    { say: 'Now you do the work. This sum never ends either. How much is it?', line: `${it2('S')} = 12 + 3 + ¾ + …`, clear: 'more', pic: pic(170, filled([12, 3, '¾'], [12, 3, 3 / 4, 3 / 16], 16, 14, 18)) },
    { ask: `Divide the second number by the first. What is ${r}?`, say: '3 ÷ 12 is ¼. Each number is a fourth of the one before.', line: `${r} = 3 ÷ 12 = <b>${F(1, 4)}</b>`, miss: [[4, 'That is 12 ÷ 3. Turn it around.'], [-9, 'That is 3 − 12. Divide.']] },
    { ask: 'What is 1 − ¼?', say: '1 is four fourths. Take one of them away, and three are left.', line: `1 − ${F(1, 4)} = <b>${F(3, 4)}</b>`, miss: [[1 / 4, `That is ${r}. Take it away from 1.`], [5 / 4, 'That is 1 + ¼. Take it away.']] },
    { say: 'Divide the first number by this.', line: `${it2('S')} = <u>12 ÷ ${F(3, 4)}</u>`, clear: true },
    { ask: 'To divide by ¾, multiply by 4 and then divide by 3. What is the whole sum?', say: '12 · 4 is 48, and 48 ÷ 3 is 16. So the whole sum is 16.', line: `${it2('S')} = <b>16</b>`, miss: [[9, 'That is 12 · ¾. Multiply by 4, and then divide by 3.'], [48, 'That is 12 · 4. Now divide by 3 too.'], [15.75, 'Those are only the first three numbers. The sum goes on.']] },
  ],
  binom: [
    { say: `(${a} + ${b})³ means three brackets, multiplied. Pick one letter from each bracket and multiply them.`, line: `(${a} + ${b})³`, pic: pic(190, picked(38, 0, '') + picked(102, 1, S(3)) + picked(166, 2, S(3))) },
    { say: `For example, pick ${b}, ${a} and ${a}. That makes ${a}²${b}.`, line: `${b} · ${a} · ${a} = <b>${a}²${b}</b>` },
    { say: `The ${b} can also come from the second bracket, or the third. So you get ${a}²${b} three times.`, line: `${X(a, 2)}${b} + ${X(a, 2)}${b} + ${X(a, 2)}${b} = <b>3${X(a, 2)}${b}</b>` },
    { say: `The 3 is the <b>coefficient</b>. It counts the ways to choose 1 of 3 brackets for the ${b}. Say “3 choose 1”.`, line: '3 choose 1 = 3' },
    { say: `How many times do you get ${x}³${y}² in (${x} + ${y})⁵? Choose which 2 of the 5 brackets give a ${y}.`, line: '5 choose 2', clear: true, pic: pic(190, brackets(24, ['1st', '', '', '2nd', ''], S(1, 7)) + brackets(112, ['2nd', '', '', '1st', ''], S(7, 7)) + brackets(24, ['1st', '2nd', '', '3rd', ''], S(8)) + brackets(112, ['3rd', '1st', '', '2nd', ''], S(9))) },
    { say: 'There are 5 brackets to pick first. Then 4 are left to pick second.', line: '5 × 4 = <b>20</b>' },
    { ask: 'But these two are the same choice in another order. So each pair was counted twice. How many choices are there?', say: '20 ÷ 2 is 10. So there are 10 choices.', line: '20 ÷ 2 = <b>10</b>', miss: [[40, 'That is 20 · 2. Every pair was counted twice, so divide.'], [18, 'That is 20 − 2. Divide.']] },
    { say: `And 5 choose 3, for three ${y}’s? After two picks, 3 brackets are left for the third.`, line: '5 × 4 × 3 = <b>60</b>', clear: true },
    { ask: 'Three picks can come in 3 × 2 × 1 orders. That is 6. So how many choices are there?', say: '60 ÷ 6 is 10. There are 10 choices here too.', line: '60 ÷ 6 = <b>10</b>', miss: [[20, 'That is 60 ÷ 3. Three picks have 6 orders, so divide by 6.'], [54, 'That is 60 − 6. Divide.'], [360, 'That is 60 · 6. Divide.']] },
    { say: 'You can also use <b>Pascal’s triangle</b>. Each number is the sum of the two above it.', line: '4 + 6 = <b>10</b>', clear: true, pic: pic(190, pascal()) },
    { say: `Why? Say the fifth bracket gives a ${y}. Then choose 1 more from the other 4. That is 4 ways.`, line: '4 choose 1 = 4' },
    { say: `If the fifth bracket gives no ${y}, choose both from the other 4. That is 6 ways. Together it is 10.`, line: '4 choose 2 = 6' },
    { say: `Count rows and places from 0. In row 5, place 2 is 10. So ${it2('n')} choose ${it2('k')} is row ${it2('n')}, place ${it2('k')}.`, line: '5 choose 2 = 10' },
    { say: `Now you do the work. How many times do you get ${x}⁴${y}² in (${x} + ${y})⁶? Choose which 2 of the 6 brackets give a ${y}.`, line: '6 choose 2', clear: 'more', pic: pic(100, brackets(24, ['', '2nd', '', '', '1st', ''], '', 15)) },
    { ask: 'There are 6 brackets to pick first. How many are left to pick second?', say: 'One bracket is taken, so 5 are left.', line: '<u>6 × <b>5</b></u>', miss: [[6, 'One bracket is taken already.'], [4, 'That is after both picks. How many are left after the first one?']] },
    { ask: 'What does 6 × 5 turn into?', say: '6 × 5 is 30.', line: '= <b>30</b>', miss: [[11, 'That is 6 + 5. Multiply.']] },
    { ask: 'Each pair was counted twice. So how many ways are there?', say: `There are 15 ways. So the coefficient of ${x}⁴${y}² is 15.`, line: '30 ÷ 2 = <b>15</b>', miss: [[60, 'That is 30 · 2. Every pair was counted twice, so divide.'], [28, 'That is 30 − 2. Divide.']] },
  ],
  dot: [
    { say: 'A <b>vector</b> is an arrow. This one is (3, 1). It goes 3 to the right and 1 up.', line: one('(3, 1)'),
      pic: pic(190, (({ to, draw }) => draw + parts(to, 3, 1, 1, S(1, 1)) + parts(to, 2, 3, 2, S(2, 2)) + vec(to(0, 0), to(3, 1), 'w1 w9') + G(S(2), vec(to(0, 0), to(2, 3), 'w2 w9')) + G(S(3), say(to(3, 1)[0] + 10, to(3, 1)[1] + 4, '(3, 1)', 'st t1 halo') + say(to(2, 3)[0] + 10, to(2, 3)[1] + 2, '(2, 3)', 'st t2 halo')))(plane([82, 164], 38, [0, 4, 0, 4]))) },
    { say: 'This one is (2, 3). The dot between them asks for their <b>dot product</b>.', line: `<u>${one('(3, 1)')} · ${two('(2, 3)')}</u>`, clear: true },
    { say: 'Multiply the two numbers for right. Multiply the two numbers for up. Then add.', line: `= <b><u>${one('3')} × ${two('2')}</u> + <u>${one('1')} × ${two('3')}</u></b>` },
    { say: '3 × 2 is 6, and 1 × 3 is 3.', line: '= <u><b>6</b> + <b>3</b></u>' },
    { ask: 'What does 6 + 3 turn into?', say: '6 + 3 is 9. The result is one number, not an arrow.', line: '= <b>9</b>', miss: [[18, 'That is 6 · 3. Add the two products.']] },
    { say: `In letters, the arrows are ${sub(a)} and ${sub(b)}. The small 1 means right, and the small 2 means up.`, line: `${one(`${a}<sub>1</sub>`)}${two(`${b}<sub>1</sub>`)} + ${one(`${a}<sub>2</sub>`)}${two(`${b}<sub>2</sub>`)}`, clear: true },
    { say: 'Turn (3, 1) by 90°. 3 to the right becomes 3 up, and 1 up becomes 1 to the left.', line: `<u>${one('(3, 1)')} · ${two('(−1, 3)')}</u>`, clear: true,
      pic: pic(190, (({ to, draw }) => draw + vec(to(0, 0), to(3, 1), 'w1 w9') + say(to(3, 1)[0] + 10, to(3, 1)[1] - 6, '(3, 1)', 'st t1 halo') + G(S(7, 9), G(`transform="translate(${to(0, 0).join(' ')})"`, G(M({ 1: 'none', 7: 'rotate(-90deg)' }), line('M0 0H81V-27', 'w2 dash') + vec([0, 0], [81, -27], 'w2 w9'))) + say(to(-1, 3)[0] - 8, to(-1, 3)[1] + 2, '(−1, 3)', 'end t2 halo')) + G(S(10, 10), vec(to(0, 0), to(-2, 6), 'w2 w9') + say(to(-2, 6)[0] - 10, to(-2, 6)[1] + 8, '(−2, 6)', 'end t2 halo')) + G(S(11), line(`M${to(2, 3).join(' ')}L${to(2.7, .9).join(' ')}`, 'w2 dash') + G('transform="translate(3 9)"', line(`M${to(0, 0).join(' ')}L${to(2.7, .9).join(' ')}`, 'w2')) + vec(to(0, 0), to(2, 3), 'w2 w9') + say(to(2, 3)[0] + 10, to(2, 3)[1] + 2, '(2, 3)', 'st t2 halo')) + right(to(0, 0), 18.43, S(9, 10)))(plane([134, 176], 27, [-3, 4, 0, 6]))) },
    { say: 'Right times right is 3 × (−1), so −3. Up times up is 1 × 3, so 3.', line: '= <u><b>−3 + 3</b></u>' },
    { say: 'They cancel, as after every turn by 90°. These arrows are <b>perpendicular</b>: at a right angle.', line: '= <b>0</b>' },
    { say: 'Make one arrow 2 times as long. Both parts double, and they still cancel.', line: '−6 + 6 = <b>0</b>', clear: true },
    { say: 'Any other arrow has two pieces: one at 90° to (3,\u00a01), and one along it, or against it.', line: `<u>${one('(3, 1)')} · ${two('(2, 3)')}</u>`, clear: true },
    { say: 'Add what the two pieces give. The one at 90° gives 0. The one along (3,\u00a01) gives 9.', line: '= <u><b>0 + 9</b></u>' },
    { say: 'Along (3,\u00a01), both products are plus. Against it, both are minus. So only 90° gives 0.', line: '= <b>9</b>' },
    { say: 'Are these two perpendicular? Find their dot product.', line: `<u>${one('(−4, −2)')} · ${two('(3, −1)')}</u>`, clear: true,
      pic: pic(190, (({ to, draw }) => draw + vec(to(0, 0), to(-4, -2), 'w1 w9') + vec(to(0, 0), to(3, -1), 'w2 w9') + say(to(-4, -2)[0] + 30, to(-4, -2)[1] + 20, '(−4, −2)', 't1 halo') + say(to(3, -1)[0] - 4, to(3, -1)[1] + 22, '(3, −1)', 't2 halo'))(plane([176, 76], 38, [-4, 3, -2, 1]))) },
    { say: '−4 × 3 is −12. And −2 × (−1) is 2, because a minus times a minus is a plus.', line: '= <u><b>−12 + 2</b></u>' },
    { ask: 'What does −12 + 2 turn into?', say: '−12 + 2 is −10. That is not 0, so these two are not perpendicular.', line: '= <b>−10</b>', miss: [[-14, 'That is −12 − 2. Go up 2 from −12.'], [10, 'Start at −12 and go up 2. You are still below 0.'], [14, 'The 12 has a minus. Start at −12 and go up 2.']] },
    { say: 'Now you do the work. Are these two perpendicular? Find their dot product.', line: `${one('(6, 4)')} · ${two('(−2, 3)')}`, clear: 'more',
      pic: pic(176, (({ to, draw }) => draw + vec(to(0, 0), to(6, 4), 'w1 w9') + vec(to(0, 0), to(-2, 3), 'w2 w9') + say(to(6, 4)[0] + 4, to(6, 4)[1] + 36, '(6, 4)', 't1 halo') + say(to(-2, 3)[0] - 4, to(-2, 3)[1] - 10, '(−2, 3)', 't2 halo') + right(to(0, 0), 33.69, S(20)))(plane([104, 162], 30, [-3, 7, 0, 5]))) },
    { ask: 'First the two numbers for right. What is 6 × (−2)?', say: '6 × 2 is 12. One of them is negative, so it is −12.', line: `${one('6')} × ${two('(−2)')} = <b>−12</b>`, miss: [[12, 'One of the two numbers is negative. So the product is negative.'], [4, 'That is 6 − 2. Multiply.']] },
    { ask: 'Then the two numbers for up. What is 4 × 3?', say: '4 × 3 is 12.', line: `${one('4')} × ${two('3')} = <b>12</b>`, miss: [[7, 'That is 4 + 3. Multiply.']] },
    { ask: 'Add the two. What is the dot product?', say: 'They cancel. The dot product is 0, so the two arrows are perpendicular.', line: '−12 + 12 = <b>0</b>', miss: [[24, 'The first product is negative. Start at −12 and go up 12.'], [-24, 'That is −12 − 12. Add the 12.'], [-144, 'That is −12 · 12. Add them.']] },
  ],
  dpow: [
    { say: `The <b>derivative</b> says how fast something grows when ${x} grows. Take ${x}² as a square, with ${x} = 3.`,
      pic: pic(190, box(76, 40, 126, 126, 'k0') + say(139, 111, pow(it('x'), 2), 'big') + say(139, 186, '3') + say(60, 109, '3') + G(S(2), box(202, 40, 15, 126, 'k1 hi') + box(76, 25, 126, 15, 'k1 hi') + say(210, 186, '0.1', 't1') + say(66, 38, '0.1', 'end t1')) + G(S(3, 3), box(202, 25, 15, 15, 'k2') + say(226, 38, '0.1 × 0.1', 'st t2')) + box(202, 25, 15, 15, 'gone', S(4))) },
    { say: `Make ${x} a tiny bit bigger, by 0.1. The square gets two strips, each 3 long and 0.1 wide.`, line: '2 × 3 × 0.1 = <b>0.6</b>' },
    { say: 'The little corner is only 0.01. It shrinks much faster than the strips, so it doesn’t count.', line: '0.1 × 0.1 = <b>0.01</b>' },
    { ask: `${x} grew by 0.1, and the two strips add 0.6. How many times as much is that?`, say: '0.6 ÷ 0.1 is 6. So the derivative at 3 is 6.', line: '0.6 ÷ 0.1 = <b>6</b>', miss: [[.5, 'That is 0.6 − 0.1. How many times does 0.1 fit in 0.6?'], [.06, 'That is 0.6 · 0.1. How many times does 0.1 fit in 0.6?']] },
    { say: `6 is 2 × 3: two strips, each as long as ${x}. So for every ${x}, the derivative of ${x}² is 2${x}.`, line: `<u>derivative of ${x}²</u> = 2${x}`, clear: true },
    { say: 'There is a short way to write that. Read the ′ as “prime”. It means derivative.', line: `<b>(${x}²)′</b> = 2${x}` },
    { say: `${x}³ is a cube. It grows on three sides, and each side is ${x} by ${x}. So it is 3${x}².`, line: `(${x}³)′ = 3${x}²`,
      pic: pic(190, brick(118, 146, 80, 56, 80, 'k0') + brick(208, 146, 9, 56, 80, 'k1') + brick(118, 56, 80, 56, 9, 'k1') + brick(94, 164, 80, 16, 80, 'k1') + say(134, 130, pow(it('x'), 2), 'big') + say(262, 96, pow(it('x'), 2), 'big2') + say(172, 24, pow(it('x'), 2), 'big2')) },
    { say: `In ${x}⁵, each of the five ${x}’s grows. The other four make ${x}⁴. So the 5 comes down, and 4 is left.`, line: `(${x}⁵)′ = 5${x}⁴`,
      pic: pic(190, each(5, i => { const cy = 26 + 36 * i; return box(17 + 40 * i, cy - 20, 26, 29, 'k1 hi', 'rx="6"') + each(5, j => say(30 + 40 * j, cy, 'x', `v big2 ${i === j ? 't1' : ''}`) + (j < 4 ? say(50 + 40 * j, cy, '·') : '')) + line(`M222 ${cy - 6}h26m-6 -5l6 5l-6 5`, 'w0 thin2') + say(278, cy, pow(it('x'), 4), 'big2'); })) },
    { say: `Now 4${x}³. It is 4 times as big as ${x}³, so it grows 4 times as fast. 4 × 3 is 12.`, line: `(4${x}³)′ = 4 · 3${x}² = <b>12${x}²</b>`, clear: true,
      pic: pic(190, back(say(56, 98, pow(`4${it('x')}`, 3), 'big2'), pow(`12${it('x')}`, 2), 99) + say(56, 144, `${it('f')}(${it('x')})`, '', S(10)) + say(264, 144, `${it('f')}′(${it('x')})`, '', S(10))) },
    { say: `Let ${f}(${x}) be 4${x}³. Then ${f}′(2) is the derivative when ${x} is 2. So put 2 in for ${x}.`, line: `12 · <u>${X(2, 2)}</u>`, clear: true },
    { say: '2² is 4.', line: `= <u>12 · <b>4</b></u>` },
    { ask: 'What does 12 · 4 turn into?', say: `12 · 4 is 48. So at 2, ${f} grows 48 times as fast as ${x}.`, line: '= <b>48</b>', miss: [[16, 'That is 12 + 4. Multiply.']] },
    { say: `Now you do the work. ${f}(${x}) is 5${x}⁴. How fast does it grow when ${x} is 2?`, line: `${f}(${x}) = 5${x}⁴`, clear: 'more',
      pic: pic(150, ['?', pow(`20${it('x')}`, 3)].map((made, i) => back(say(56, 98, pow(`5${it('x')}`, 4), 'big2'), made, 99, i ? S(15) : S(13, 14))).join('') + say(56, 144, `${it('f')}(${it('x')})`) + say(264, 144, `${it('f')}′(${it('x')})`)) },
    { say: 'Bring the 4 down in front. The exponent gets 1 smaller.', line: `${f}′(${x}) = <u>5 · 4</u>${x}³`, clear: true },
    { ask: 'What does 5 · 4 turn into?', say: '5 · 4 is 20. This is the derivative.', line: `${f}′(${x}) = <b>20</b>${x}³`, miss: [[9, 'That is 5 + 4. Multiply.'], [15, 'That is 5 · 3. The exponent was 4 before it got smaller.']] },
    { say: `Now put in 2 for ${x}.`, line: `20 · <u>${X(2, 3)}</u>`, clear: true },
    { ask: 'What does 2³ turn into?', say: '2 · 2 · 2 is 8.', line: '= <u>20 · <b>8</b></u>', miss: [[6, 'That is 2 · 3. The small 3 means 2 · 2 · 2.'], [4, 'That is 2 · 2. Multiply by one more 2.'], [9, 'That is 3 · 3. Here the 2 is multiplied: 2 · 2 · 2.']] },
    { ask: 'What does 20 · 8 turn into?', say: `20 · 8 is 160. So at 2, ${f} grows 160 times as fast as ${x}.`, line: '= <b>160</b>', miss: [[28, 'That is 20 + 8. Multiply.'], [16, 'That is 2 · 8. 20 · 8 is 10 times as much.']] },
  ],
  dprod: [
    { say: `${f} and ${g} both change when ${x} changes. Think of ${f} · ${g} as a rectangle, ${f} wide and ${g} tall.`, line: `${one(f)} · ${two(g)}`,
      pic: pic(190, grows(['f', 'g', `${it('f')} · ${it('g')}`], [`${it('f')}′ · ${it('g')}`, `${it('f')} · ${it('g')}′`], [3, 4]) + box(208, 32, 26, 26, 'gone', S(5)) + cross(221, 45, 9, S(5, 5))) },
    { say: `Now ${x} grows. How fast ${f} grows with it is its derivative. Write ${f}′ and say “${f} prime”.` },
    { say: `${f} is the width, so the rectangle gets a strip on the side. It is ${f}′ wide and ${g} tall.`, line: one(`${f}′${g}`), clear: true },
    { say: `${g} grows too, by ${g}′. That adds a strip on top. It is ${f} wide and ${g}′ tall.`, line: `${one(`${f}′${g}`)} <b>+ ${two(`${f}${g}′`)}</b>` },
    { say: 'The corner is where both grow. In a tiny step it is far smaller than the strips, so it doesn’t count.' },
    { say: `So the derivative of ${f} · ${g} is the two strips together. In each one, only one letter has the ′.`, line: `(${f}${g})′ = ${one(`${f}′${g}`)} + ${two(`${f}${g}′`)}`, clear: true },
    { say: `Now with numbers. Multiply ${f}′ by ${g}, and ${f} by ${g}′.`, line: `<u>${one('3 × 5')}</u> + <u>${two('4 × (−2)')}</u>`, clear: true, pic: pic(190, given(190, [[it('f'), '4'], [`${it('f')}′`, '3'], [it('g'), '5'], [`${it('g')}′`, '−2']])) },
    { say: `3 × 5 is 15, and 4 × (−2) is −8. The minus means that ${g} gets smaller.`, line: '= <u><b>15</b> + <b>(−8)</b></u>' },
    { ask: 'What does 15 + (−8) turn into?', say: '15 + (−8) is the same as 15 − 8. That is 7.', line: '= <b>7</b>', miss: [[23, 'That is 15 + 8. Adding −8 is taking 8 away.'], [-7, 'Start at 15 and go down 8. You stay above 0.']] },
    { say: `Test the rule on ${x}² · ${x}³. That is ${x}⁵, so we should get 5${x}⁴.`, line: `<u>2${x} · ${x}³</u> + <u>${x}² · 3${x}²</u>`, clear: true, pic: pic(190, given(190, [[it('f'), pow(it('x'), 2)], [`${it('f')}′`, `2${it('x')}`], [it('g'), pow(it('x'), 3)], [`${it('g')}′`, pow(`3${it('x')}`, 2)]])) },
    { say: `${x} · ${x}³ is ${x}⁴, and ${x}² · ${x}² is ${x}⁴ too.`, line: `= <u><b>2${x}⁴</b> + <b>3${x}⁴</b></u>` },
    { say: `2 and 3 of the same thing make 5. So the rule gives 5${x}⁴ too.`, line: `= <b>5${x}⁴</b>` },
    { say: `Now you do the work. What is (${f}${g})′? Take the numbers from the boxes.`, line: `(${f}${g})′ = ${one(`${f}′${g}`)} + ${two(`${f}${g}′`)}`, clear: 'more', pic: pic(190, given(190, [[it('f'), '6'], [`${it('f')}′`, '2'], [it('g'), '3'], [`${it('g')}′`, '−4']])) },
    { ask: `First multiply ${f}′ by ${g}. What do you get?`, say: '2 × 3 is 6.', line: `${one(`${f}′${g}`)} = 2 × 3 = <b>6</b>`, miss: [[5, 'That is 2 + 3. Multiply.']] },
    { ask: `Then multiply ${f} by ${g}′. What do you get?`, say: `6 × 4 is 24. But ${g}′ is negative, so it is −24.`, line: `${two(`${f}${g}′`)} = 6 × (−4) = <b>−24</b>`, miss: [[24, `${g}′ is negative. So the product is negative too.`], [2, 'That is 6 − 4. Multiply.']] },
    { ask: `Add the two parts. What is (${f}${g})′?`, say: '6 + (−24) is the same as 6 − 24. That is −18.', line: '6 + (−24) = <b>−18</b>', miss: [[30, 'That is 6 + 24. Adding −24 is taking 24 away.'], [18, 'Start at 6 and go down 24. You end below 0.'], [-30, 'That is −6 − 24. The 6 is positive.']] },
  ],
  dquot: [
    { say: `Call the fraction ${q}. We want ${q}′. It says how fast ${q} changes when ${f} and ${g} change.`, line: `${q} = ${F(one(f), two(g))}`,
      pic: pic(190, grows(['q', 'g', it('f')], [`${it('q')}′ · ${it('g')}`, `${it('q')} · ${it('g')}′`], [3, 3])) },
    { say: `Multiply both sides by ${g}. So ${f} is a rectangle, ${q} wide and ${g} tall.`, line: `${q} · ${two(g)} = ${one(f)}` },
    { say: `When it grows, it gets two strips. That is the product rule. Together they are ${f}′.`, line: `${q}′${g} <u>+ ${q}${g}′</u> = ${f}′`, clear: true },
    { say: `We want ${q}′ alone. So take ${q}${g}′ away from both sides.`, line: `<u>${q}′${g} = ${f}′ <b>− ${q}${g}′</b></u>` },
    { say: `Then divide both sides by ${g}.`, line: `<b>${q}′ = <u>${F(`${f}′ − ${q}${g}′`, g)}</u></b>` },
    { say: `There is still a ${q} in it. So multiply the top and the bottom by ${g}.`, line: `${q}′ = <b>${F(`${f}′${g} − <u>${q}${g}</u> · ${g}′`, `${g}²`)}</b>` },
    { say: `${q} · ${g} is ${f}, as in the picture. So write ${f} there.`, line: `${q}′ = ${F(`${f}′${g} − <b>${f}</b> · ${g}′`, `${g}²`)}` },
    { say: `Now with numbers. On top, do ${f}′ × ${g} first. Then take away ${f} × ${g}′.`, line: F(`<u>${one('4')} × ${two('2')}</u> − <u>${one('5')} × ${two('1')}</u>`, X(2, 2)), clear: true, pic: pic(190, given(190, [[it('f'), '5'], [`${it('f')}′`, '4'], [it('g'), '2'], [`${it('g')}′`, '1']])) },
    { say: '4 × 2 is 8, and 5 × 1 is 5.', line: `= ${F('<u><b>8</b> − <b>5</b></u>', X(2, 2))}` },
    { ask: 'What does 8 − 5 turn into?', say: '8 − 5 is 3.', line: `= ${F('<b>3</b>', `<u>${X(2, 2)}</u>`)}`, miss: [[13, 'That is 8 + 5. The second part is taken away.']] },
    { ask: 'Below is 2². What does it turn into?', say: '2 · 2 is 4. So ¾ is how fast the fraction grows at this point.', line: `= ${F(3, '<b>4</b>')}`, miss: [[2, 'The small 2 means 2 · 2.']] },
    { say: `A rhyme helps with the order. Call ${f}, the top, “high”. Call ${g}, the bottom, “low”.`, line: F(`${one(`${f}′`)}${two(g)} − ${one(f)}${two(`${g}′`)}`, two(`${g}²`)), clear: true, pic: pic(190, given(190, [[it('f'), 'high'], [`${it('f')}′`, '?'], [it('g'), 'low'], [`${it('g')}′`, '?']])) },
    { say: 'The d stands for the ′. So say: “Low d-high minus high d-low, over low squared.”', line: F(`${two('low')} · ${one('d-high')} − ${one('high')} · ${two('d-low')}`, two('low²')), pic: pic(190, given(190, [[it('f'), 'high'], [`${it('f')}′`, 'd-high'], [it('g'), 'low'], [`${it('g')}′`, 'd-low']])) },
    { say: `Now you do the work. How fast does this fraction grow? On top, do ${f}′ × ${g} first.`, line: F(`<u>${one('5')} × ${two('4')}</u> − ${one('3')} × ${two('2')}`, X(4, 2)), clear: 'more', pic: pic(190, given(190, [[it('f'), '3'], [`${it('f')}′`, '5'], [it('g'), '4'], [`${it('g')}′`, '2']])) },
    { ask: 'What does 5 × 4 turn into?', say: '5 × 4 is 20.', line: `= ${F(`<b>20</b> − <u>${one('3')} × ${two('2')}</u>`, X(4, 2))}`, miss: [[9, 'That is 5 + 4. Multiply.']] },
    { ask: 'What does 3 × 2 turn into?', say: '3 × 2 is 6.', line: `= ${F('<u>20 − <b>6</b></u>', X(4, 2))}`, miss: [[5, 'That is 3 + 2. Multiply.']] },
    { ask: 'What does 20 − 6 turn into?', say: '20 − 6 is 14. That is the top.', line: `= ${F('<b>14</b>', `<u>${X(4, 2)}</u>`)}`, miss: [[26, 'That is 20 + 6. The second part is taken away.']] },
    { ask: 'What does 4² turn into?', say: '4 · 4 is 16.', line: `= <u>${F(14, '<b>16</b>')}</u>`, miss: [[8, 'That is 4 · 2. The small 2 means 4 · 4.'], [4, 'The small 2 means 4 · 4.']] },
    { ask: 'Divide the top and the bottom by 2. Which fraction do you get?', say: '14 ÷ 2 is 7, and 16 ÷ 2 is 8.', line: `= <b>${F(7, 8)}</b>`, miss: [[7, 'That is only the top. Divide the 16 by 2 too.'], [7 / 16, 'Divide the bottom by 2 too.'], [14 / 8, 'Divide the top by 2 too.']] },
  ],
  chain: [
    { say: `Two machines in a row. The first makes 3${x} + 1, so 1 becomes 4. The second doubles that to 8.`,
      pic: pic(180, boxes(38, [`3${it('x')} + 1`, 'double']) + machines(38, ['1', '4', '8'], ['', '', '']) + boxes(142, [`3${it('x')} + 1`, 'double'], S(2)) + machines(142, ['2', '7', '14'], [S(2), S(2), S(3)]) + say(16, 96, '+1', '', S(2)) + say(160, 96, '+3', 't1', S(2)) + say(302, 96, '+6', 't2', S(3)) + G(S(4), say(83, 96, '× 3', 't1') + say(229, 96, '× 2', 't2'))) },
    { say: 'Now put in 2, so 1 more. The first machine makes 7. That is 3 more.' },
    { say: 'The second machine makes 14. That is 6 more.' },
    { ask: 'The first machine makes a change 3 times as big, the second one 2 times as big. How many times as big do both make it?', say: 'The 3 is doubled. So multiply.', line: '3 × 2 = <b>6</b>', miss: [[5, 'That is 3 + 2. The second machine doubles the 3.']] },
    { say: `Now take (3${x} + 1)⁴. Inside is the machine 3${x} + 1. Outside is the machine “to the power of 4”.`, line: `(3${x} + 1)<sup>4</sup>`, clear: true,
      pic: pic(180, box(24, 6, 272, 100, 'k2', 'rx="14"') + box(56, 28, 158, 56, 'k1', 'rx="10"') + say(135, 64, `3${it('x')} + 1`, 'big', S(5, 12)) + say(135, 64, `${it('g')}(${it('x')})`, 'big', S(13)) + say(256, 52, '4', 'big', S(5, 8)) + say(256, 52, '2', 'big', S(9, 12)) + say(256, 64, it('f'), 'big', S(13)) + say(135, 130, 'inside', 't1') + say(256, 130, 'outside', 't2')
        + [S(6, 8), S(12)].map(s => say(8, 164, 'derivative', 'st sm', s)).join('') + say(256, 165, pow('4(  )', 3), 'big2 t2', S(6, 8)) + say(135, 165, '3', 'big2 t1', S(7, 8)) + say(256, 165, '2(  )', 'big2 t2', S(12, 12)) + say(135, 165, '3', 'big2 t1', S(12, 12)) + say(256, 165, `${it('f')}′(${it('g')}(${it('x')}))`, 'big2 t2', S(13)) + say(135, 165, `${it('g')}′(${it('x')})`, 'big2 t1', S(13))) },
    { say: 'How fast does the outside grow? The 4 comes down and 3 is left. The inside stays the same.', line: `4(3${x} + 1)<sup>3</sup>` },
    { say: `Then the inside. 3${x} + 1 goes up 3 for each step, so multiply by 3.`, line: `<u>4</u>(3${x} + 1)<sup>3</sup> <b><u>· 3</u></b>` },
    { ask: 'What does 4 · 3 turn into?', say: '4 · 3 is 12.', line: `<b>12</b>(3${x} + 1)<sup>3</sup>`, miss: [[7, 'That is 4 + 3. Multiply.']] },
    { say: `Test it on (3${x} + 1)². Multiplied out, it is 9${x}² + 6${x} + 1.`, line: `(3${x} + 1)² = 9${x}² + 6${x} + 1`, clear: true },
    { say: `Find its derivative. The ′ stands for that. By the power rule, 9${x}² gives 18${x}.`, line: `(9${x}² + 6${x} + 1)′ = 18${x} + <u>?</u>` },
    { say: `6${x} grows by 6 for each step, so it gives 6. The 1 never grows, so it gives nothing.`, line: `(9${x}² + 6${x} + 1)′ = 18${x} + <b>6</b>` },
    { say: `Now with the chain rule. 2 · 3 is 6, and 6(3${x} + 1) is 18${x} + 6 too.`, line: `2(3${x} + 1) · 3 = <b>18${x} + 6</b>` },
    { say: `In letters, the outside is ${f} and the inside is ${g}. Multiply their two derivatives.`, line: `${two(`${f}′(${g}(${x}))`)} · ${one(`${g}′(${x})`)}`, clear: true },
    { say: `Now you do the work. What is the derivative of (5${x} + 2)³?`, line: `(5${x} + 2)³`, clear: 'more',
      pic: pic(180, box(24, 6, 272, 100, 'k2', 'rx="14"') + box(56, 28, 158, 56, 'k1', 'rx="10"') + say(135, 64, `5${it('x')} + 2`, 'big') + say(256, 52, '3', 'big') + say(135, 130, 'inside', 't1') + say(256, 130, 'outside', 't2') + say(8, 164, 'derivative', 'st sm') + say(256, 165, pow('3(  )', 2), 'big2 t2', S(15)) + say(135, 165, '5', 'big2 t1', S(16))) },
    { say: 'First the outside. The 3 comes down and 2 is left. The inside stays the same.', line: `3(5${x} + 2)²` },
    { ask: `Now the inside. How much does 5${x} + 2 grow when ${x} grows by 1?`, say: `It grows by 5. The 2 never changes. So the derivative of the inside is 5.`, line: `(5${x} + 2)′ = <b>5</b>`, miss: [[7, 'That is 5 + 2. But the 2 never changes.'], [2, `The 2 never changes. Look at 5${x}.`], [1, `That is how much ${x} grows. 5${x} grows 5 times as fast.`]] },
    { ask: 'Multiply the two numbers. What is 3 · 5?', say: '3 · 5 is 15.', line: '3 · 5 = <b>15</b>', miss: [[8, 'That is 3 + 5. Multiply.']] },
    { say: 'So this is the derivative.', line: `15(5${x} + 2)²`, clear: true },
  ],
  dtrig: [
    { say: `A point walks along a circle with a radius of 1. It has walked ${x}. So its angle is ${x} radians.`, pic: pic(200, walked()) },
    { say: `The point is now sin ${x} high. And it is cos ${x} to the right.` },
    { say: 'It walks on, at a right angle to the radius. The arrow is a walk of 1 in that direction.' },
    { say: 'The arrow is the radius, turned by 90°. So turn the whole triangle by 90°. It fits the arrow.' },
    { say: `The arrow goes up cos ${x}. So that is how fast sin ${x} grows: its <b>derivative</b>. We write it with a ′.`, line: `(sin ${x})′ = cos ${x}` },
    { say: `And it goes left by sin ${x}. So cos ${x} gets smaller by sin ${x}. That is the minus.`, line: `(cos ${x})′ = −sin ${x}` },
    { say: `See it on the curve of sin ${x}. Where cos ${x} is 1, it is steepest. Where cos ${x} is 0, it is flat.`, pic: pic(200, steepness()), clear: true },
    { say: `${e} is a number, about 2.718. Where the curve of ${X(e, 'x')} is 1 high, it goes up 1 for each 1 to the right.`, pic: pic(200, growth()), clear: true },
    { say: `Where it is 3 high, it goes up 3 for each 1. ${e} was chosen so that these two are always equal.`, line: `(${X(e, 'x')})′ = ${X(e, 'x')}` },
    { say: `ln ${x} asks: which power of ${e} makes ${x}? So it undoes ${X(e, 'x')}.`, pic: pic(200, logs()), clear: true },
    { say: `So swap up and right on the ${X(e, 'x')} curve. 2 up becomes 2 to the right.` },
    { ask: `Where ${X(e, 'x')} is 2 high, it goes up 2 for each 1. Swap up and right. How steep is ln ${x} at 2?`, say: `At 2, ln ${x} goes up 1 for each 2. So it is ½ there.`, line: `at 2: 1 ÷ 2 = <b>${F(1, 2)}</b>`, miss: [[2, `That is how steep ${X(e, 'x')} is. Swap up and right.`], [1, `It goes up 1 for each 2 to the right. So divide 1 by 2.`]] },
    { say: `At 4 it goes up 1 for each 4. So at ${x} it goes up 1 for each ${x}. That is 1 over ${x}.`, line: `(ln ${x})′ = ${F(1, x)}` },
    { say: `Now you do the work. How steep is 3 sin ${x} at 0? The derivative of sin ${x} is cos ${x}, and the 3 stays in front.`, line: `(3 sin ${x})′ = 3 cos ${x}`, clear: 'more', pic: pic(180, four()) },
    { ask: 'Put in 0. What is cos 0?', say: 'At 0 the point is all the way to the right. So cos 0 is 1.', line: 'cos 0 = <b>1</b>', miss: [[0, 'That is sin 0. The cosine is how far to the right the point is.'], [3, 'That is the number in front. What is cos 0 alone?']] },
    { ask: `So how steep is 3 sin ${x} at 0?`, say: '3 · 1 is 3. It goes up 3 for each step to the right.', line: '3 · 1 = <b>3</b>', miss: [[4, 'That is 3 + 1. Multiply.'], [1, 'The 3 stays in front. Multiply by it.'], [0, `That is how high 3 sin ${x} is at 0. How steep is it?`]] },
    { say: `Now the curve of ${X(e, 'x')}. Look at the place where it is 5 high.`, line: `(${X(e, 'x')})′ = ${X(e, 'x')}`, clear: true },
    { ask: 'How steep is it there?', say: `${X(e, 'x')} is always as steep as it is high. So it goes up 5 for each step.`, line: 'height 5, slope <b>5</b>', miss: [[1, 'It goes up 1 for each step only where it is 1 high.']] },
    { say: `The last one is ln ${x}. Its derivative is 1 over ${x}.`, line: `(ln ${x})′ = ${F(1, x)}`, clear: true },
    { ask: `How steep is ln ${x} at 5?`, say: 'Put in 5. It goes up 1 for each 5 to the right.', line: `at 5: 1 ÷ 5 = <b>${F(1, 5)}</b>`, miss: [[5, 'That is 5 ÷ 1. Turn it around: 1 over 5.'], [-5, 'It goes up, so it is not negative. It is 1 over 5.']] },
  ],
  intpow: [
    { say: `The derivative of ${x}² is 2${x}. An <b>integral</b> goes the other way, from 2${x} back to ${x}².`, line: `(${x}²)′ = 2${x}`, pic: pic(190, back(say(56, 98, pow(it('x'), 2), 'big2'), `2${it('x')}`, 1)) },
    { say: `The sign ∫ asks: what has this derivative? The d${x} at the end says that the letter is ${x}.`, line: `∫ 2${x} d${x} = ${x}² + <u>?</u>` },
    { say: `${x}² + 3 is the same curve, only higher. It grows just as fast. So you can add any number, ${C}.`, line: `∫ 2${x} d${x} = ${x}² + <b>${C}</b>`,
      pic: pic(190, (to => line('M160 4V180M50 172H270', 'thin2') + [0, 3, 6].map(m => curve(n => n * n + m, -1.75, 1.75, to, 'w1') + seg(to(.4, 1 - 1.2 + m), to(1.6, 1 + 1.2 + m), 'w2 w9') + say(256, to(0, 2.6 + m)[1], m ? pow(it('x'), 2, ` + ${m}`) : pow(it('x'), 2), 'st t1')).join(''))((n: number, m: number): Point => [160 + 48 * n, 172 - 17 * m])) },
    { say: `Now ∫ ${x}⁴ d${x}. A derivative makes the exponent 1 lower. So go back up, from 4 to 5.`, line: `(${x}⁵)′ = 5${x}⁴`, clear: true,
      pic: pic(190, back(say(56, 98, pow(it('x'), 5), 'big2'), pow(`5${it('x')}`, 4), 9, S(4, 4)) + back(small(56, 88, pow(it('x'), 5), 5, '', 13), pow(it('x'), 4), 5, S(5, 5)) + G(S(6, 6), box(10, 62, 92, 56, 'k1', 'rx="10"') + small(56, 88, pow(it('x'), 0), 0) + box(218, 62, 92, 56, 'k2', 'rx="10"') + say(264, 98, pow(it('x'), '−1'), 'big2') + line('M208 90h-94m8 -6l-8 6l8 6', 'w1') + cross(161, 90, 13)) + back(say(56, 98, pow(`2${it('x')}`, 3), 'big2'), pow(`6${it('x')}`, 2), 7, S(7))) },
    { say: `But ${x}⁵ gives 5${x}⁴. That is 5 times too much. So divide by the new exponent, 5.`, line: `∫ ${X(x, 4)} d${x} = ${F(X(x, 5), 5)} + ${C}` },
    { say: `Call the exponent ${it2('n')}. It can’t be −1 here. Then you would divide by 0.`, line: `∫ ${X(x, it2('n'))} d${x} = ${F(X(x, `${it2('n')} + 1`), `${it2('n')} + 1`)} + ${C}` },
    { say: `Now ∫ 6${x}² d${x}. 6${x}² is 6 times ${x}², so take 6 times ${x}³ over 3. And 6 ÷ 3 is 2.`, line: `6 · ${F(`${x}³`, 3)} + ${C} = <b>2${x}³ + ${C}</b>`, clear: true },
    { say: '“From 0 to 2” asks for the area under the curve, between 0 and 2.', clear: true, line: `∫ 6${x}² d${x} from 0 to 2`, pic: pic(190, area()) },
    { say: 'Why the same sign? Move the edge a bit. The area grows by a strip as tall as the curve.' },
    { say: `The curve’s height is how fast the area grows: its derivative. So the area is the integral, 2${x}³.` },
    { say: 'The area goes from 0 to 2. So put in 2, and subtract what 0 gives. 2 · 0³ is 0.', line: `2 · <u>${X(2, 3)}</u> − 0` },
    { ask: 'What does 2³ turn into?', say: '2 · 2 · 2 is 8.', line: '= <u>2 · <b>8</b> − 0</u>', miss: [[6, 'That is 2 · 3. The small 3 means 2 · 2 · 2.'], [4, 'That is 2 · 2. Multiply by one more 2.'], [9, 'That is 3 · 3. Here the 2 is multiplied: 2 · 2 · 2.']] },
    { ask: 'What does 2 · 8 − 0 turn into?', say: `2 · 8 is 16. The ${C} would cancel, so you can leave it out here.`, line: '= <b>16</b>', miss: [[10, 'That is 2 + 8. Multiply.']] },
    { say: `Now you do the work. What is ∫ 8${x}³ d${x} from 0 to 2? The exponent goes up to 4, so divide the 8 by 4.`, line: `<u>${F(8, 4)}</u>${x}⁴`, clear: 'more',
      pic: pic(150, ['?', pow(`2${it('x')}`, 4)].map((from, i) => back(say(56, 98, from, 'big2'), pow(`8${it('x')}`, 3), 1, i ? S(15) : S(14, 14))).join('')) },
    { ask: 'What does 8 ÷ 4 turn into?', say: `8 ÷ 4 is 2. So the integral is 2${x}⁴.`, line: `= <b>2</b>${x}⁴`, miss: [[32, 'That is 8 · 4. Divide by the new exponent.'], [4, 'That is 8 − 4. Divide.'], [24, 'That is 8 · 3, for the derivative. Here divide by the new exponent.']] },
    { say: 'Now put in 2. At 0 it is 0, so nothing is taken away.', line: `2 · <u>${X(2, 4)}</u>`, clear: true },
    { ask: 'What does 2⁴ turn into?', say: '2 · 2 · 2 · 2 is 16.', line: '= <u>2 · <b>16</b></u>', miss: [[8, 'That is only three 2s. Multiply four of them.'], [6, 'That is 2 + 4. The small 4 means four 2s, multiplied.']] },
    { ask: 'What does 2 · 16 turn into?', say: '2 · 16 is 32. That is the area under the curve from 0 to 2.', line: '= <b>32</b>', miss: [[18, 'That is 2 + 16. Multiply.']] },
  ],
};

/** A triangle with the angles A and B on a bottom side that is `long`. pa is its left corner. */
function sides(A: number, B: number, long: number, pa: Point, s: (p: Record<'pa' | 'pb' | 'pc' | 'foot', Point>) => string) {
  const sin = (d: number) => Math.sin(d * Math.PI / 180), pc = polar(...pa, long * sin(B) / sin(A + B), A);
  return s({ pa, pb: [pa[0] + long, pa[1]], pc, foot: [pc[0], pa[1]] });
}
/** A triangle with the angle C on the left, a side of m going up from it and a side of n at the bottom, u for each 1. */
function cosine(C: number, m: number, n: number, u: number, pc: Point, s: (p: Record<'pa' | 'pb' | 'pc' | 'foot', Point>) => string) {
  const pb = polar(...pc, m * u, C);
  return s({ pc, pa: [pc[0] + n * u, pc[1]], pb, foot: [pb[0], pc[1]] });
}
// The sines of the five angles, with the same root sign for all of them, and the cosines.
function sines() {
  const cx = (i: number) => 80 + 53 * i, list = [0, [1, 2], ['√2', 2], ['√3', 2], 1] as const;
  const row = (all: readonly (typeof list)[number][], cy: number, k: string, attr = '') => G(attr, all.map((s, i) => typeof s === 'number' ? say(cx(i), cy + 6, s, k) : small(cx(i), cy, s[0], s[1], k, 13)).join(''));
  return [0, 30, 45, 60, 90].map((d, i) => say(cx(i), 20, `${d}°`, 'sm')).join('') + line('M8 30H312M8 134H312', 'thin2') + say(28, 62, 'sin', 't1') + each(5, i => small(cx(i), 56, `√${i}`, 2, 't1', 13)) + say(28, 112, '=', 't1') + row(list, 106, 't1') + G(S(13), say(28, 170, 'cos', 't2')) + row([...list].reverse(), 164, 't2', S(13));
}

// The roots of the sines, all over 2, and then the same row backward for the cosines. The one at place k is open until its step.
function gaps(k: number, sine: number, back: number, cosine: number) {
  const cx = (i: number) => 80 + 53 * i;
  const row = (roots: number[], cy: number, color: string, found: number, attr = '') => G(attr, roots.map((n, i) => { const root = small(cx(i), cy, `√${n}`, 2, color, 13); return i === k ? G(S(1, found - 1), small(cx(i), cy, '√?', 2, '', 13)) + G(S(found), root) : root; }).join(''));
  return box(cx(k) - 24, 2, 48, 190, 'k0', 'rx="8"') + [0, 30, 45, 60, 90].map((d, i) => say(cx(i), 22, `${d}°`, 'sm')).join('') + line('M8 34H312', 'thin2') + say(28, 80, 'sin', 't1') + row([0, 1, 2, 3, 4], 74, 't1', sine) + G(S(back), say(28, 152, 'cos', 't2')) + row([4, 3, 2, 1, 0], 146, 't2', cosine, S(back));
}

// A box of 2 that is filled with 1, ½, ¼ and so on. Each piece is half of what is left.
function halves() {
  let [cx, cy, w, t] = [10, 8, 300, 150];
  const all = range(9).map(i => { const wide = w > t * 1.5 || (i > 0 && w >= t && i % 2 === 0), [pw, pt] = wide ? [w / 2, t] : [w, t / 2], s = box(cx, cy, pw, pt, i % 2 ? 'k2' : 'k1', i > 1 ? S(2) : '') + (i < 5 ? say(cx + pw / 2, cy + pt / 2 + (i < 2 ? 9 : 6), ['1', '½', '¼', '⅛', '<tspan class="sm">1/16</tspan>'][i], i < 2 ? 'big' : '', i > 1 ? S(2) : '') : ''); if (wide) { cx += pw; w -= pw; } else { cy += pt; t -= pt; } return s; });
  return box(10, 8, 300, 150, 'k0') + all.join('');
}
// The parts of a sum that never ends, in a bar as long as the sum. It is unknown until the last step.
function filled(names: (string | number)[], sizes: number[], sum: number, from: number, last: number) {
  const u = 300 / sum; let at = 10;
  return box(10, 60, 300, 50, 'k0') + sizes.map((n, i) => { const s = box(at, 60, n * u, 50, i % 2 ? 'k2' : 'k1') + (i < 2 ? say(at + n * u / 2, 93, names[i], 'big') : i === 2 ? say(at + n * u / 2, 132, names[i]) : ''); at += n * u; return s; }).join('') + line('M10 48v-8h300v8', 'w0 thin2') + say(160, 30, '?', 'big', S(from, last - 1)) + say(160, 30, sum, 'big', S(last));
}
// The curve of e^x. Going 1 back from any point of it takes the tangent down to 0.
function growth() {
  const to = (n: number, m: number): Point => [150 + 46 * n, 182 - 46 * m], step = (m: number, attr: string) => { const n = Math.log(m), p = to(n, m); return G(attr, shape([to(n - 1, 0), to(n, 0), p], 'k2') + seg(to(n - 1, 0), p, 'w2 w9') + say(p[0] + 14, (p[1] + 182) / 2 + 6, m, 't2 halo') + say(p[0] - 23, 199, 1, 'sm t2') + dot(...p, 'ink', 6)); };
  return line('M20 182H300', 'w0') + step(1, S(8, 8)) + step(3, S(9)) + curve(Math.exp, -2.7, 1.36, to, 'w1') + say(236, 40, pow(it('e'), it('x')), 'big2 t1');
}
// The curve of e^x on the left, and the curve of ln x on the right: up and right are swapped. The tangent of the first one goes up n for each 1, and the tangent of the second one 1 for each n.
function logs() {
  const U = 34, exp = (n: number, m: number): Point => [62 + U * n, 158 - U * m], ln = (n: number, m: number): Point => [142 + U * n, 108 - U * m];
  const step = (n: number, attr: string) => { const m = Math.log(n), [p, q] = [exp(m, n), ln(n, m)], base = q[1] + U; return G(attr, shape([exp(m - 1, 0), exp(m, 0), p], 'k2') + seg(exp(m - 1, 0), p, 'w2 w9') + say(p[0] + 13, (p[1] + 158) / 2 + 6, n, 't2 halo') + say(p[0] - U / 2, 177, 1, 't2') + dot(...p, 'ink', 6)
    + shape([ln(0, m - 1), [q[0], base], q], 'k2') + seg(ln(0, m - 1), q, 'w2 w9') + say(q[0] + 13, base - 17, 1, 't2 halo') + (m > 1 ? say(q[0] - 26, base - 4, n, 't2') : say((142 + q[0]) / 2, base + 19, n, 't2')) + dot(...q, 'ink', 6)); };
  const [p, q] = [exp(Math.log(2), 2), ln(2, Math.log(2))];
  return line('M62 8V158M8 158H124M142 40V160M142 108H312', 'w0') + G(S(11, 11), seg(p, [p[0], 158], 'w2 w9') + say(p[0] + 13, 129, 2, 't2') + seg([142, 108], [q[0], 108], 'w2 w9') + seg([q[0], 108], q, 'gone') + say(190, 128, 2, 't2') + dot(...p, 'ink', 6) + dot(...q, 'ink', 6)) + step(2, S(12, 12)) + step(4, S(13))
    + curve(Math.exp, -1.5, 1.48, exp, 'w1') + curve(Math.log, .24, 4.8, ln, 'w1') + say(84, 42, pow(it('e'), it('x')), 'big2 t1') + say(236, 40, `ln ${it('x')}`, 'big2 t1');
}
// The four derivatives.
function four() {
  return [[`sin ${it('x')}`, `cos ${it('x')}`], [`cos ${it('x')}`, `−sin ${it('x')}`], [pow(it('e'), it('x')), pow(it('e'), it('x'))], [`ln ${it('x')}`, `1/${it('x')}`]].map(([from, made], i) => { const cy = 30 + 42 * i; return box(24, cy - 22, 104, 34, 'k1', 'rx="8"') + box(192, cy - 22, 104, 34, 'k2', 'rx="8"') + say(76, cy + 1, from) + line(`M138 ${cy - 5}h42m-7 -6l7 6l-7 6`, 'w0') + say(244, cy + 1, made); }).join('');
}
// The area under 6x², from 0 to 2 and then a bit further.
function area() {
  const to = (n: number, m: number): Point => [84 + 76 * n, 168 - 6 * m], fn = (n: number) => 6 * n * n, under = (from: number, end: number, k: string, attr = '') => shape([to(from, 0), ...range(21).map(i => { const n = from + (end - from) * i / 20; return to(n, fn(n)); }), to(end, 0)], k, attr);
  return under(0, 2, 'k1') + under(2, 2.12, 'k2', S(9, 9)) + line('M60 168H290', 'w0') + curve(fn, 0, 2.13, to, 'w1') + say(84, 188, 0) + say(to(2, 0)[0], 188, 2) + say(200, 122, 'area', '', S(8, 12)) + say(202, 126, '16', 'big', S(13)) + say(200, 40, pow(`6${it('x')}`, 2), 'end big2 t1') + G(S(9, 9), say(262, 100, 'strip', 'st t2'));
}
