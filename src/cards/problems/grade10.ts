import { arc, box, dot, line, polar, px, range, say, shape } from '../draw';
import type { Point } from '../draw';
import { plane, pyramid } from '../figures';
import { F, X, c, gcd, i, nb, neg, par, pick, rnd, shuffle, slips } from '../helpers';
import type { AllProblem, ChoiceProblem, Html, Make, NumberProblem, Stop } from '../types';
import { TRIPLES, fr, one, sg } from './parts';

const x = i('x'), y = i('y'), h = i('h');
const WHICH = 'Which line has the mistake?';
const T45 = nb('45-45-90'), T30 = nb('30-60-90');

/** Someone's work: its lines, which one is wrong, and what went wrong there. */
type Slip = [lines: Html[], at: number, why: Html];
/** The same, with its own solution. */
type Worked = [lines: Html[], at: number, why: Html, how: Html, steps: Stop[]];
/** Something to pick or to leave: what it says, why it fits or does not, and the math that shows it. */
type Option = [x: Html, why: Html, line: Html];

/** 4 or 5 of these, and 1 to 3 of them fit. The solution goes through them one by one. */
function sift(fit: Option[], not: Option[]): Pick<AllProblem, 'all' | 'steps'> {
  const n = rnd(4, 5), k = rnd(1, Math.min(3, fit.length)), take = (from: Option[], many: number, fits: boolean) => shuffle(from).slice(0, many).map(([x, why, line]) => ({ x, why, line, fits }));
  const picked = shuffle([...take(fit, k, true), ...take(not, n - k, false)]);
  return { all: picked.map(({ x, why, fits }) => ({ x, fits, why })), steps: picked.map(({ why, line }) => ({ say: why, line })) };
}
/** Keeps what belongs together on one line, so that an answer that is too long breaks between its parts. */
const tight = (s: Html) => s.replace(/\([^()]*\)/g, part => part.replaceAll(' ', '\u00a0')).replace(/([+−×]) /g, '$1\u00a0');
/** A choice from the right answer and the wrong ones, each with what to say about it. */
const choose = (right: Html, wrong: [x: Html, why: Html][]): Pick<ChoiceProblem, 'a' | 'choices' | 'no'> => ({ ...one(tight(right), wrong.map(([s]) => tight(s))), no: Object.fromEntries(wrong.map(([s, why]) => [tight(s), why])) });
const point = (px: number | Html, py: number | Html) => `(${typeof px === 'number' ? neg(px) : px},\u00a0${typeof py === 'number' ? neg(py) : py})`;
/** The first step of a second calculation clears the lines of the first one. */
const anew = ([first, ...rest]: Stop[]): Stop[] => [{ ...first, clear: true }, ...rest];
const nonzero = (from: number, to: number) => { let n: number; do n = rnd(from, to); while (!n); return n; };

/** The sides of right triangles, short leg first. Every one is a triple times a whole number. */
const SIDES = TRIPLES.flatMap(([p, q, z]) => [1, 2, 3, 4, 5].map(k => [p * k, q * k, z * k])).filter(([, , z]) => z <= 30);

// ---- Figures. figures.ts has the others.

const letters = (s: Html) => s.replace(/<i>(.*?)<\/i>/g, '<tspan class="v">$1</tspan>');
const heard = (s: Html) => s === '?' ? 'unknown' : s.replace(/<[^>]+>/g, '');
const mark = (px: number, py: number, s: Html, k = '') => say(px, py, letters(s), `${k} ${s === '?' ? 't2' : ''}`);
/** words: what the figure is. parts: the name of each thing written on it. */
const figure = (high: number, words: string, parts: Record<string, Html | undefined>, s: Html) =>
  `<svg class="les wk" viewBox="0 0 320 ${px(high)}" role="img" aria-label="${words}. ${Object.entries(parts).flatMap(([name, part]) => part ? [`${name}: ${heard(part)}.`] : []).join(' ')}">${s}</svg>`;
const seg = (p: Point, q: Point, k = 'w0') => line(`M${p.map(px).join(' ')}L${q.map(px).join(' ')}`, k);
const toward = (p: Point, q: Point) => Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI;
/** The angle at p between the ways to q and to r: where it starts, and how wide it is. */
const spread = (p: Point, q: Point, r: Point) => { const from = toward(p, q), by = (toward(p, r) - from + 360) % 360; return by > 180 ? [from + by, 360 - by] : [from, by]; };
/** Marks that angle, with s written in it. A narrow one has its label farther out. */
function wedge(p: Point, q: Point, r: Point, s: Html, k = 'w1', size = 24) {
  const [from, wide] = spread(p, q, r), [lx, ly] = polar(...p, size + (wide < 30 ? 36 : wide < 50 ? 26 : 20), from + wide / 2);
  return arc(...p, size, from, from + wide, k) + mark(lx, ly + 6, s, 'sm');
}
/** The small square of a right angle at p, which opens from d to d + 90. */
const square = (p: Point, d: number, size = 12) => { const q = polar(...p, size, d), r = polar(...p, size, d + 90); return line(`M${q.map(px).join(' ')}L${px(q[0] + r[0] - p[0])} ${px(q[1] + r[1] - p[1])}L${r.map(px).join(' ')}`, 'w0'); };

/** A right triangle, w wide and h high, with the right angle at the bottom right. at: what is written on its sides, and in the other two angles. */
function corner(w: number, h: number, at: { bottom?: Html; side?: Html; long?: Html; left?: Html; top?: Html }) {
  const u = Math.min(190 / w, 130 / h), W = w * u, H = h * u, low = H + 14, slim = W < 45, A: Point = [160 - W / 2, low], C: Point = [160 + W / 2, low], B: Point = [160 + W / 2, 14];
  return figure(H + 46, 'A right triangle, with the right angle at the bottom right', { 'Bottom side': at.bottom, 'Side that goes straight up': at.side, 'Longest side': at.long, 'Angle at the left': at.left, 'Angle at the top': at.top },
    shape([A, C, B], 'k0') + square(C, 90, slim ? 9 : 12) + (at.left ? wedge(A, C, B, at.left, 'w1', slim ? 13 : 24) : '') + (at.top ? wedge(B, A, C, at.top) : '') + (at.bottom ? mark(160, low + 25, at.bottom) : '') + (at.side ? mark(C[0] + 10, low - H / 2 + 6, at.side, 'st') : '') + (at.long ? mark(160 - 12, low - H / 2 - 5, at.long, 'end') : ''));
}

/** A polygon with these inside angles, and what is written at each corner. turns: writes it in the angles outside instead. */
function polygon(inside: number[], at: Html[], turns = false) {
  // Every side touches the same circle. So the angles alone say where the corners are.
  let way = 90;
  const sides = inside.map(a => { const from = way; way += 180 - a; return from; }), far = (a: number) => 1 / Math.sin(a / 2 * Math.PI / 180);
  const raw = inside.map((a, k): Point => polar(0, 0, far(a), sides[k] + (180 - a) / 2)), xs = raw.map(p => p[0]), ys = raw.map(p => p[1]), edge = turns ? 44 : 14;
  const u = Math.min(210 / (Math.max(...xs) - Math.min(...xs)), 160 / (Math.max(...ys) - Math.min(...ys))), left = 160 - u * (Math.max(...xs) + Math.min(...xs)) / 2, up = edge - u * Math.min(...ys);
  const ps = raw.map(([px, py]): Point => [left + u * px, up + u * py]);
  return figure(edge * 2 + u * (Math.max(...ys) - Math.min(...ys)), `A polygon with ${inside.length} sides`, Object.fromEntries(at.map((s, k) => [`${turns ? 'Exterior angle' : 'Angle'} ${k + 1}`, s])), shape(ps, 'k0') + ps.map((p, k) => {
    if (!turns) return wedge(p, ps[(k + 1) % ps.length], ps[(k + ps.length - 1) % ps.length], at[k], 'w1', 18);
    const from = sides[k] + 90, [lx, ly] = polar(...p, 42, from + (180 - inside[k]) / 2);
    return seg(p, polar(...p, 40, from), 'gone') + arc(...p, 22, from, from + 180 - inside[k], 'w2') + mark(lx, ly + 6, at[k], 'sm');
  }).join(''));
}

const O: Point = [160, 98], R = 78;
const edge = (d: number, far = R) => polar(...O, far, d);
const round = `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="w0"/>`, center = dot(...O, 'ink', 5);
/** What is written outside the circle at d. */
const outside = (d: number, s: Html, k = '') => { const [lx, ly] = edge(d, R + 14); return mark(lx, ly + 6, s, `${k} ${Math.cos(d * Math.PI / 180) > .35 ? 'st' : Math.cos(d * Math.PI / 180) < -.35 ? 'end' : ''}`); };
/** An arc at the bottom of a circle, a degrees long. The tips on the edge look at its ends. each: where a tip sits, and what is in its angle. */
function onArc(a: number, tips: [at: number, s: Html][], { arc: long, middle }: { arc?: Html; middle?: Html } = {}) {
  const from = edge(270 - a / 2), to = edge(270 + a / 2);
  return figure(206, 'A circle', { 'Arc at the bottom': long, 'Angle at the center, over that arc': middle, ...Object.fromEntries(tips.map(([, s], k) => [`${tips.length > 1 ? `Angle ${k + 1}` : 'Angle'} with its tip on the circle, over the same arc`, s])) },
    round + arc(...O, R, 270 - a / 2, 270 + a / 2, 'w1 w9') + tips.map(([d, s]) => seg(edge(d), from) + seg(edge(d), to) + wedge(edge(d), from, to, s, 'w2', 26)).join('') + (middle ? seg(O, from) + seg(O, to) + wedge(O, from, to, middle, 'w1', 20) : '') + center + (long ? mark(160, 196, long) : ''));
}
/** A triangle in a circle. The bottom side goes through the center. a: the angle at the left. */
function halfRound(a: number, left: Html, right: Html) {
  const A = edge(180), B = edge(0), C = edge(2 * a);
  return figure(196, 'A triangle with its corners A, B and C on a circle. The side from A to B goes through the center', { 'Angle at A': left, 'Angle at B': right },
    round + shape([A, B, C], 'k0') + center + wedge(A, B, C, left, 'w1', 30) + wedge(B, C, A, right, 'w2', 30) + outside(180, 'A') + outside(0, 'B') + outside(2 * a, 'C'));
}
/** A triangle in a circle, with the size of its three arcs: AB, BC and CA. asked: which angle has the question mark. hidden: leaves out the arc across from it. */
function threeArcs(arcs: number[], asked: number, hidden: boolean) {
  const from = [210, 210 + arcs[0], 210 + arcs[0] + arcs[1]], ps = from.map(d => edge(d)), far = (asked + 1) % 3, size = (k: number) => hidden && k === far ? '' : `${arcs[k]}°`;
  return figure(208, 'A triangle with its corners A, B and C on a circle', { 'Arc from A to B': size(0), 'Arc from B to C': size(1), 'Arc from C to A': size(2), [`Angle at ${'ABC'[asked]}`]: '?' },
    round + shape(ps, 'k0') + wedge(ps[asked], ps[far], ps[(asked + 2) % 3], '?', 'w2') + ps.map((_, k) => outside(from[k], 'ABC'[k]) + (size(k) ? outside(from[k] + arcs[k] / 2, size(k), 'sm') : '')).join(''));
}
/** A slice of a circle, a degrees wide. */
function slice(a: number, at: { angle?: Html; radius?: Html; area?: Html; arc?: Html }) {
  const middle = polar(...O, a < 60 ? 54 : 42, a / 2);
  return figure(196, 'A circle with a slice', { 'Angle of the slice': at.angle, 'Radius': at.radius, 'Area of the slice': at.area, 'Arc of the slice': at.arc },
    dot(...O, 'k0', R) + arc(...O, R, 0, a, 'k1 hi', '', true) + arc(...O, R, 0, a, at.arc ? 'w2 w9' : 'none') + (at.angle ? mark(middle[0], middle[1] + 6, at.angle, 'sm') : '') + (at.radius ? mark(O[0] + R / 2, O[1] + 20, at.radius) : '')
    + (at.area ? outside(a / 2, at.area) : '') + (at.arc ? outside(a / 2, at.arc) : ''));
}
/** A circle, a line that touches it and the way from the center O to P on that line. r and t: how long the radius and the tangent are drawn. */
function touching(r: number, t: number, at: { radius?: Html; tangent?: Html; far?: Html; o?: Html; p?: Html }) {
  const u = Math.min(286 / (r + Math.max(r, t)), 84 / r), x0 = (320 - u * (r + Math.max(r, t))) / 2 + u * r, c0: Point = [x0, 10 + u * r], T: Point = [x0, 10 + 2 * u * r], P: Point = [x0 + u * t, T[1]];
  return figure(T[1] + 36, 'A circle with the center O. A line from P touches it at one point, and the radius goes to that point', { 'Radius': at.radius, 'From P to that point': at.tangent, 'From O to P': at.far, 'Angle at O': at.o, 'Angle at P': at.p },
    dot(...c0, 'k0', u * r) + seg([4, T[1]], [316, T[1]], 'w1') + seg(c0, T, 'w2') + seg(c0, P) + square(T, 0) + (at.o ? wedge(c0, T, P, at.o, 'w1', 20) : '') + (at.p ? wedge(P, c0, T, at.p, 'w1', 26) : '') + dot(...c0, 'ink', 5) + dot(...P, 'ink', 5) + dot(...T, 'ink', 4)
    + say(c0[0] - 10, c0[1] - 8, 'O', 'end') + say(P[0] + (at.p ? 12 : 6), P[1] - 10, 'P', 'st') + (at.radius ? mark(c0[0] - 9, (c0[1] + T[1]) / 2 + 6, at.radius, 'end') : '') + (at.tangent ? mark((T[0] + P[0]) / 2, T[1] + 25, at.tangent) : '') + (at.far ? mark((c0[0] + P[0]) / 2 + 9, (c0[1] + P[1]) / 2 - 7, at.far, 'st') : ''));
}
/** Two lines from P that touch a circle at A and B. a: the angle at P. */
function twoTouching(a: number, at: { p: Html; o: Html }) {
  const r = 62, c0: Point = [82, 84], P: Point = [82 + r / Math.sin(a / 2 * Math.PI / 180), 84], A = polar(...c0, r, 90 - a / 2), B = polar(...c0, r, a / 2 - 90);
  return figure(172, 'A circle with the center O. Two lines from P touch it at A and at B', { 'Angle at P': at.p, 'Angle at O, between the ways to A and to B': at.o },
    dot(...c0, 'k0', r) + seg(P, polar(...P, 1.25 * Math.hypot(A[0] - P[0], A[1] - P[1]), 180 - a / 2), 'w1') + seg(P, polar(...P, 1.25 * Math.hypot(A[0] - P[0], A[1] - P[1]), 180 + a / 2), 'w1') + seg(c0, A, 'w2') + seg(c0, B, 'w2') + wedge(P, A, B, at.p, 'w1', 26) + wedge(c0, B, A, at.o, 'w1', 18)
    + square(A, 270 - a / 2, 10) + square(B, a / 2, 10) + dot(...c0, 'ink', 5) + dot(...P, 'ink', 5) + say(c0[0] - 10, c0[1] + 6, 'O', 'end') + say(P[0] + 10, P[1] + 6, 'P', 'st') + say(A[0] + 2, A[1] - 9, 'A') + say(B[0] + 2, B[1] + 21, 'B'));
}
/** Two triangles, the second one turned over, with their equal parts marked. a and b: the angles at the bottom. Side k goes from corner k to the next one. sides and corners: how many small lines or arcs each one gets. small: the size of the second one. */
function matched([a, b]: readonly [number, number], sides: number[], corners: number[], small = 1) {
  const tan = (d: number) => Math.tan(d * Math.PI / 180), ratio = tan(a) * tan(b) / (tan(a) + tan(b)), W = Math.min(124, 120 / ratio), H = W * ratio, low = H + 26;
  const draw = (x0: number, over: boolean, names: string) => {
    const by = over ? small : 1, at = (px: number, py: number): Point => [x0 + by * (over ? W - px : px), low - by * py], ps = [at(0, 0), at(W, 0), at(H / tan(a), H)], next = (k: number) => ps[(k + 1) % 3];
    return shape(ps, over ? 'k2' : 'k1') + sides.map((n, k) => {
      const p = ps[k], q = next(k), way = toward(p, q), middle: Point = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      return range(n).map(j => { const m = polar(...middle, (j - (n - 1) / 2) * 6, way); return seg(polar(...m, 7, way + 90), polar(...m, 7, way - 90)); }).join('');
    }).join('') + corners.map((n, k) => { const [from, wide] = spread(ps[k], next(k), ps[(k + 2) % 3]); return range(n).map(j => arc(...ps[k], 18 + 5 * j, from, from + wide, 'w0')).join(''); }).join('')
      + ps.map((p, k) => say(p[0], p[1] + (k < 2 ? 21 : -9), names[k], 'sm')).join('');
  };
  const { name } = equalParts(0);
  return figure(low + 30, `Two triangles, A B C and D E F. These parts have the same marks: ${[...sides.flatMap((n, k) => n ? [`the sides ${name(k, 'ABC')} and ${name(k, 'DEF')}`] : []), ...corners.flatMap((n, k) => n ? [`the angles at ${'ABC'[k]} and ${'DEF'[k]}`] : [])].join(', ')}`, {}, draw(84 - W / 2, false, 'ABC') + draw(236 - small * W / 2, true, 'DEF'));
}
/** A table of counts with two rows and two columns. */
function counts(cols: [string, string], rows: [string, string], n: number[][]) {
  const xs = [6, 116, 214], at = (r: number) => 6 + 38 * r;
  return figure(124, 'A table', Object.fromEntries(rows.flatMap((row, r) => cols.map((col, k) => [`${row}, ${col}`, `${n[r][k]}`]))),
    rows.map((row, r) => box(6, at(r + 1), 110, 38, 'k0') + say(16, at(r + 1) + 25, row, 'sm st') + cols.map((_, k) => box(xs[k + 1], at(r + 1), 98, 38, 'none') + say(xs[k + 1] + 49, at(r + 1) + 26, n[r][k])).join('')).join('')
    + cols.map((col, k) => box(xs[k + 1], at(0), 98, 38, 'k0') + say(xs[k + 1] + 49, at(0) + 25, col, 'sm')).join('') + line(`M116 82H312M214 44V120M312 44V120M116 120H312`, 'thin2'));
}
/** A circle on the coordinate plane, with its center marked. */
function circleOn(p: number, q: number, r: number) {
  const n = Math.max(6, Math.abs(p) + r, Math.abs(q) + r), u = 116 / n;
  return plane(n, { points: [[p, q]] }, `A circle that goes through ${point(p + r, q)} and ${point(p, q + r)}, with its center marked`).replace('</svg>', `<circle cx="${px(160 + u * p)}" cy="${px(130 - u * q)}" r="${px(u * r)}" class="w1"/></svg>`);
}

// ---- Points and lines

const halfSteps = (v: Html, p: number, q: number): Stop[] => [
  { say: `Look only at the ${v}’s: ${neg(p)} and ${neg(q)}. Add them and take half.`, line: F(`<u>${neg(p)} + ${par(q)}</u>`, 2) },
  { say: `${neg(p)} + ${par(q)} is ${neg(p + q)}.`, line: `= <u>${F(`<b>${neg(p + q)}</b>`, 2)}</u>` },
  { say: `Half of ${neg(p + q)} is ${neg((p + q) / 2)}.`, line: `= <b>${neg((p + q) / 2)}</b>` },
];
/** Two points with whole numbers in the middle. s: 0 asks for the x of it, and 1 asks for the y. */
function twoPoints(most: number, far: number) {
  let m: [number, number], d: [number, number], s: number;
  do { m = [rnd(-most, most), rnd(-most, most)]; d = [nonzero(-far, far), nonzero(-far, far)]; s = pick([0, 1]); } while (new Set([m[s], 2 * m[s], m[1 - s], Math.abs(d[s])]).size < 4);
  const A = [m[0] - d[0], m[1] - d[1]], B = [m[0] + d[0], m[1] + d[1]], v = [x, y][s], other = [x, y][1 - s], [p, q, z] = [A[s], B[s], m[s]];
  const ends: Pick<NumberProblem, 'a' | 'miss' | 'tip' | 'how'> = {
    a: z,
    miss: [[2 * z, 'That is the sum. Now take half of it.'], [m[1 - s], `That is the ${other}-coordinate. Use the ${v}’s.`], [Math.abs(d[s]), 'That is half of how far apart they are. Add the two numbers, then take half.']],
    tip: `Look only at the ${v}’s: ${neg(p)} and ${neg(q)}. Add them and take half.`,
    how: `The ${v}’s are ${neg(p)} and ${neg(q)}. ${neg(p)} + ${par(q)} = ${neg(2 * z)}, and half of that is ${neg(z)}.`,
  };
  return { A, B, m, d, s, v, p, q, z, ends };
}

/** A slope n/d as it is written: 3, −¾. */
const slope = (n: number, d: number): Html => { const k = gcd(n, d), top = Math.abs(n / k), low = Math.abs(d / k); return `${n * d < 0 ? '−' : ''}${low === 1 ? top : F(top, low)}`; };
const SLOPES = [[2, 1], [3, 1], [4, 1], [5, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5]].flatMap(([n, d]) => [[n, d], [-n, d]] as const);
/** From the slope n/d to the slope of a perpendicular line. */
const turnSteps = (n: number, d: number): Stop[] => {
  const top = Math.abs(n), down = n < 0, last = `${down ? '' : '−'}${F(d, top)}`;
  return [
    { say: d === 1 ? `Write ${top} as a fraction. It is ${top} over 1.` : 'Start with the slope that you know.', line: `${down ? '−' : ''}<u>${F(top, d)}</u>` },
    { say: `Flip the fraction. ${top} goes to the bottom, and ${d} goes to the top.`, line: `<u>${down ? '−' : ''}<b>${F(d, top)}</b></u>` },
    { say: down ? 'Change the sign. The minus goes away.' : 'Change the sign. Now there is a minus.', line: top === 1 ? `<u><b>${last}</b></u>` : `<b>${last}</b>` },
    ...top === 1 ? [{ say: `${d} over 1 is ${d}.`, line: `<b>${down ? '' : '−'}${d}</b>` }] : [],
  ];
};
const turned = (n: number, d: number): Html => `Flip ${slope(n, d)} and change its sign. That makes ${slope(-d, n)}.`;

// ---- Angles of polygons

const sumSteps = (n: number): Stop[] => [
  { say: `Lines from one corner cut the polygon into triangles. With ${n} sides you get 2 fewer than ${n}.`, line: `<u>(${n} − 2)</u> × 180` },
  { say: `${n} − 2 is ${n - 2}. Each of the ${n - 2} triangles has 180°.`, line: `= <u><b>${n - 2}</b> × 180</u>` },
  { say: `${n - 2} × 180 is ${c((n - 2) * 180)}.`, line: `= <b>${c((n - 2) * 180)}°</b>` },
];
/** The inside angles of a polygon with n sides. None of them is small or almost flat. */
function insideAngles(n: number) {
  for (;;) {
    const most = range(n - 1).map(() => 5 * rnd(17, 31)), last = (n - 2) * 180 - most.reduce((s, a) => s + a, 0);
    if (last >= 85 && last <= 155) return shuffle([...most, last]);
  }
}

// ---- Solids

const pyramidSteps = (base: string, B: number, h: number, unit = ''): Stop[] => [
  { say: `First find the area of the base. It is ${base.replace('×', 'by')}.`, line: `${base} = <b>${B}</b>` },
  { say: 'Multiply by the height. That is how much a whole box would hold.', line: `${B} × ${h} = <b>${B * h}</b>` },
  { say: 'The pyramid is one third of that box. So divide by 3.', line: `${B * h} ÷ 3 = <b>${B * h / 3}${unit}</b>` },
];
/** A pyramid with a square base. */
const squarePyramid = () => { const s = rnd(2, 9), h = s % 3 ? 3 * rnd(1, 4) : rnd(3, 11); return { s, h, B: s * s, V: s * s * h / 3 }; };

const cubeSteps = (k: number): Stop[] => [
  { say: `Length, width and height all get ${k} times as long. So multiply by ${k} three times.`, line: `<u>${k} × ${k}</u> × ${k}` },
  { say: `${k} × ${k} is ${k * k}.`, line: `= <u><b>${k * k}</b> × ${k}</u>` },
  { say: `${k * k} × ${k} is ${c(k ** 3)}. So the volume gets ${c(k ** 3)} times as big.`, line: `= <b>${c(k ** 3)}</b>` },
];
const growSteps = (V: number, k: number, unit = ''): Stop[] => [...cubeSteps(k), { say: `The old volume is ${V}. Multiply it by ${c(k ** 3)}.`, line: `${V} × ${c(k ** 3)} = <b>${c(V * k ** 3)}${unit}</b>`, clear: true }];

// ---- Right triangles

/** A right triangle with these two angles, drawn in the right shape. */
const halfSquare = (at: { bottom?: Html; side?: Html; long?: Html }) => corner(1, 1, { ...at, left: '45°', top: '45°' });
/** flat: the short leg is at the bottom, so 60° is at the left. */
const halfThree = (flat: boolean, { short, tall, long }: { short?: Html; tall?: Html; long?: Html }) => flat ? corner(1, Math.sqrt(3), { bottom: short, side: tall, long, left: '60°', top: '30°' }) : corner(Math.sqrt(3), 1, { bottom: tall, side: short, long, left: '30°', top: '60°' });

type Side = 'opposite' | 'adjacent' | 'hypotenuse';
const TRIG = { sin: ['opposite', 'hypotenuse'], cos: ['adjacent', 'hypotenuse'], tan: ['opposite', 'adjacent'] } as const;
type Trig = keyof typeof TRIG;
const FUNCTIONS: Trig[] = ['sin', 'cos', 'tan'];
const spot = (side: Side, at: Html) => ({ opposite: `across from ${at}`, adjacent: `next to ${at}, and it is not the longest side`, hypotenuse: 'the longest side' })[side];
/** From the word fraction to the numbers. at: the name of the angle. */
function trigSteps(f: Trig, len: Record<Side, number>, at: Html = 'θ'): Stop[] {
  const [up, down] = TRIG[f], [t, b] = [len[up], len[down]], k = gcd(t, b);
  return [
    { say: `${f} is ${up} divided by ${down}.`, line: `${f} ${at} = ${F(`<u>${up}</u>`, down)}` },
    { say: `The ${up} side is ${spot(up, at)}. It is ${t}.`, line: `${f} ${at} = ${F(`<b>${t}</b>`, `<u>${down}</u>`)}` },
    { say: down === 'hypotenuse' ? `The hypotenuse is the longest side. It is ${b}.` : `The adjacent side is ${spot(down, at)}. It is ${b}.`, line: k > 1 ? `${f} ${at} = <u>${F(t, `<b>${b}</b>`)}</u>` : `${f} ${at} = ${F(t, `<b>${b}</b>`)}` },
    ...k > 1 ? [{ say: `Divide the top and the bottom by ${k}.`, line: `${f} ${at} = <b>${F(t / k, b / k)}</b>` }] : [],
  ];
}
/** What a mix-up of the three functions gives. */
const trigSlips = (f: Trig, len: Record<Side, number>, at: Html = 'θ'): [number, Html][] => {
  const [up, down] = TRIG[f], right = len[up] / len[down];
  return slips(right, [...FUNCTIONS.filter(g => g !== f).map((g): [number, Html] => [len[TRIG[g][0]] / len[TRIG[g][1]], `That is ${g} ${at}. But ${f} is ${up} divided by ${down}.`]), [1 / right, `That is upside down. The ${up} side goes on top.`]]);
};

// ---- Circles

/** Parts of a circle: how many degrees, and which fraction of the whole. */
const PARTS_OF_CIRCLE = [[90, 1, 4], [60, 1, 6], [120, 1, 3], [180, 1, 2], [45, 1, 8], [72, 1, 5], [40, 1, 9], [30, 1, 12], [240, 2, 3], [270, 3, 4]] as const;
/** An angle and a radius that give a whole number of π, and more than 1π. */
function cut(area: boolean, whole = false) {
  for (;;) {
    const [A, p, w] = pick(PARTS_OF_CIRCLE), r = rnd(3, 12), all = area ? r * r : 2 * r;
    if (all % w === 0 && all > w && (!whole || p === 1)) return { A, p, w, r, all, part: all / w * p, other: (area ? 2 * r : r * r) / w * p };
  }
}
const partStep = (A: number, p: number, w: number): Stop => ({ say: p === 1 ? `A full circle has 360°. ${w} slices of ${A}° fill it. So this slice is one of ${w} equal parts.` : `A full circle has 360°. Divide the top and the bottom by ${360 / w}. This slice is ${p} of ${w} equal parts.`, line: `${F(A, 360)} = <b>${F(p, w)}</b>` });
const shareSteps = (area: boolean, { p, w, r, all, part }: ReturnType<typeof cut>, unit = ''): Stop[] => [
  { say: area ? 'Find the area of the whole circle. It is π × radius × radius.' : 'Find the whole way around. It is 2 × π × radius.', line: area ? `π × ${r} × ${r} = <b>${all}π</b>` : `2 × π × ${r} = <b>${all}π</b>` },
  { say: p === 1 ? `Take one of ${w} equal parts. So divide by ${w}.` : `Divide by ${w} to get one of the ${w} parts.`, line: `${all}π ÷ ${w} = <b>${all / w}π${p === 1 ? unit : ''}</b>` },
  ...p === 1 ? [] : [{ say: `The slice has ${p} of these parts.`, line: `${all / w}π × ${p} = <b>${part}π${unit}</b>` }],
];

/** (x − 3)² + (y + 1)² = 25 */
const circleEq = (p: number, q: number, right: Html | number) => tight(`(${x} ${sg(-p)})² + (${y} ${sg(-q)})² = ${right}`);
/** What the part x − 3 or x + 3 says about the center. */
const centerStep = (v: Html, at: number): Stop => at > 0
  ? { say: `The rule has ${v} minus the center. Here it is ${v} − ${at}, so the center is at ${v} = ${at}.`, line: `${v} − <b>${at}</b>` }
  : { say: `The rule has ${v} minus the center. ${v} + ${-at} is the same as ${v} − (${neg(at)}). So the center is at ${v} = ${neg(at)}.`, line: `${v} + ${-at} = ${v} − (<b>${neg(at)}</b>)` };

/** From the radius and the tangent to the distance between P and the center. */
const farSteps = (r: number, t: number, z: number): Stop[] => [
  { say: 'The radius and the tangent make a right angle. So square both sides and add.', line: `<u>${X(r, 2)}</u> + <u>${X(t, 2)}</u>` },
  { say: `${X(r, 2)} is ${r * r}, and ${X(t, 2)} is ${t * t}.`, line: `= <u><b>${r * r}</b> + <b>${t * t}</b></u>` },
  { say: `${r * r} + ${t * t} is ${z * z}. That is the distance times itself.`, line: `= <b>${z * z}</b>` },
  { say: `Take the square root. ${z} × ${z} is ${z * z}.`, line: `√${z * z} = <b>${z}</b>` },
];
/** From the longest side z and one other side to the third one. */
const nearSteps = (z: number, b: number, a: number): Stop[] => [
  { say: `The right angle is where the tangent touches the circle. So ${z} is the longest side. Square it and subtract the other square.`, line: `<u>${X(z, 2)}</u> − <u>${X(b, 2)}</u>` },
  { say: `${X(z, 2)} is ${z * z}, and ${X(b, 2)} is ${b * b}.`, line: `= <u><b>${z * z}</b> − <b>${b * b}</b></u>` },
  { say: `${z * z} − ${b * b} is ${a * a}. That is the length times itself.`, line: `= <b>${a * a}</b>` },
  { say: `Take the square root. ${a} × ${a} is ${a * a}.`, line: `√${a * a} = <b>${a}</b>` },
];

// ---- Triangles that fit

/** Three side lengths, the longest last. */
type Sides = [number, number, number];
const joined = (s: Sides) => shuffle(s).join(', ');
const verdict = ([p, q, l]: Sides) => `${p} + ${q} = ${p + q}. ${p + q > l ? `That is more than ${l}, so they make a triangle.` : p + q === l ? `That is exactly ${l}, so the two sides lie flat on the longest one.` : `That is less than ${l}, so there is a gap.`}`;
const testStep = ([p, q, l]: Sides, name?: string): Stop => ({ say: `${name ? `${name}: the` : 'The'} longest side is ${l}. The other two make ${p + q}. ${p + q > l ? 'That is more, so they make a triangle.' : p + q === l ? 'That is the same, so they lie flat.' : 'That is less, so there is a gap.'}`, line: `${p} + ${q} = <b>${p + q}</b>` });
const fitting = (): Sides => { const p = rnd(3, 9), q = rnd(p, 12); return [p, q, rnd(Math.max(q, 5), p + q - 1)]; };
const failing = (): Sides => { const p = rnd(2, 8), q = rnd(p, 11); return [p, q, p + q + rnd(0, 4)]; };
/** Many of them, no two with the same lengths. */
function different(make: () => Sides, many: number) { const all = new Map<string, Sides>(); while (all.size < many) { const s = make(); all.set(`${s}`, s); } return [...all.values()]; }

const TESTS = { SSS: 'all three sides', SAS: 'two sides and the angle between them', ASA: 'two angles and the side between them', AAS: 'two angles and a side that is not between them' };
type Test = keyof typeof TESTS;
/** Which test it is, and the same parts in other words. */
const MATCHES = [
  ['SSS', 'Two triangles match in all three sides.'], ['SSS', 'Two triangles have the same three side lengths.'],
  ['SAS', 'Two triangles match in two sides and the angle between them.'], ['SAS', 'Two triangles match in one angle and the two sides that start there.'],
  ['ASA', 'Two triangles match in two angles and the side between them.'], ['ASA', 'Two triangles match in one side and the angles at both ends of it.'],
  ['AAS', 'Two triangles match in two angles and a side that is not between them.'], ['AAS', 'Two triangles match in two angles and the side across from one of them.'],
  ['HL', 'Two right triangles match in the hypotenuse and a leg.'], ['HL', 'Two right triangles match in the longest side and one other side.'],
] as const;
const NAMES: Test[] = ['SSS', 'SAS', 'ASA', 'AAS'];
const letterWords = (test: string) => [...test].map(l => l === 'S' ? 'side' : 'angle').join(', ');
/** Angles at the bottom of a triangle. All three are different. */
const SHAPES = [[50, 70], [45, 75], [40, 80], [70, 50], [65, 45], [80, 40], [55, 75], [75, 60]] as const;
/** The marks for each test. k: which corner it starts at. */
const marksFor = (test: Test, k: number): [sides: number[], corners: number[]] => {
  const at = (n: number) => (k + n) % 3, put = (...marks: [number, number][]) => range(3).map(j => marks.find(([place]) => at(place) === j)?.[1] ?? 0);
  return test === 'SSS' ? [put([0, 1], [1, 2], [2, 3]), put()] : test === 'SAS' ? [put([2, 1], [0, 2]), put([0, 1])] : test === 'ASA' ? [put([0, 1]), put([0, 1], [1, 2])] : [put([1, 1]), put([0, 1], [1, 2])];
};

/** What is equal in the triangles ABC and DEF. Corner n comes n places after corner k, and side n goes from corner n to the next one. marks: how many marks each part gets when these are marked. */
const equalParts = (k: number) => {
  const at = (n: number) => (k + n) % 3, side = (n: number, of: string) => [at(n), at(n + 1)].sort().map(j => of[j]).join('');
  return { at, letter: (n: number) => 'ABC'[at(n)], name: side, side: (n: number) => `${side(n, 'ABC')} = ${side(n, 'DEF')}`, corner: (n: number) => `angle ${'ABC'[at(n)]} = angle ${'DEF'[at(n)]}`, marks: (...ns: number[]) => range(3).map(j => ns.findIndex(n => at(n) === j) + 1) };
};

// ---- Chances

const partOf = (n: number, d: number) => { const k = gcd(n, d); return k > 1 ? ` Divide the top and the bottom by ${k}: ${F(n / k, d / k)}.` : ''; };
/** From the group that counts to the fraction. */
const amongSteps = (A: number, B: number, known: Html, both: Html): Stop[] => {
  const k = gcd(A, B);
  return [
    { say: `${known} So ${B} goes on the bottom.`, line: F('<u>?</u>', B) },
    { say: `${both} So ${A} goes on top.`, line: k > 1 ? `<u>${F(`<b>${A}</b>`, B)}</u>` : F(`<b>${A}</b>`, B) },
    ...k > 1 ? [{ say: `Divide the top and the bottom by ${k}.`, line: `= <b>${F(A / k, B / k)}</b>` }] : [],
  ];
};

export const GRADE10: Record<string, Make[]> = {
  mid: [
    () => {
      const { A, B, v, p, q, ends } = twoPoints(6, 5);
      return { q: `What is the ${nb(`${v}-coordinate`)} of the midpoint of ${point(A[0], A[1])} and ${point(B[0], B[1])}?`, ...ends, steps: halfSteps(v, p, q) };
    },
    () => {
      let two: ReturnType<typeof twoPoints>; do two = twoPoints(4, 3); while ([...two.A, ...two.B].some(n => Math.abs(n) > 6));
      const { A, B, v, p, q, ends } = two;
      return {
        q: `What is the ${nb(`${v}-coordinate`)} of the midpoint of A and B?`, pic: plane(6, { points: [[A[0], A[1], 'A'], [B[0], B[1], 'B']] }), ...ends,
        steps: [{ say: 'Read both points from the picture. First go across, then up or down.', line: `A${point(A[0], A[1])}, B${point(B[0], B[1])}` }, ...anew(halfSteps(v, p, q))],
      };
    },
    () => {
      let two: ReturnType<typeof twoPoints>; do two = twoPoints(7, 5); while (two.q === 0 || two.z === two.q - two.p);
      const { A, m, d, s, v, p, q, z } = two, way = d[s], far = Math.abs(way), more = way > 0 ? 'more' : 'less';
      return {
        q: `M${point(m[0], m[1])} is the midpoint of A and B. A is ${point(A[0], A[1])}. What is the ${nb(`${v}-coordinate`)} of B?`, a: q,
        miss: slips(q, [[(p + z) / 2, 'That is halfway between A and M. But M is in the middle, and B is on the other side of it.'], [far, 'That is how far it is from A to M. Go that far again, and start at M.'], [p - way, 'That is on the wrong side of A. From A, go to M and then on to B.']]),
        tip: `Look only at the ${v}’s. How do you get from ${neg(p)} to ${neg(z)}? Do the same again.`,
        how: `From ${neg(p)} to ${neg(z)} it is ${far} ${more}. From ${neg(z)} it is ${far} ${more} again: ${neg(q)}.`,
        steps: [
          { say: `Look only at the ${v}’s. From A to M, it goes from ${neg(p)} to ${neg(z)}. That is ${far} ${more}.`, line: `${neg(p)} <b>${sg(way)}</b> = ${neg(z)}` },
          { say: `M is in the middle. So from M to B it is ${far} ${more} again.`, line: `${neg(z)} ${sg(way)} = <b>${neg(q)}</b>` },
        ],
      };
    },
    () => {
      let m: number, n: number, d: number, e: number; do { m = rnd(4, 12); n = rnd(4, 12); d = rnd(1, 4); e = nonzero(-4, 4); } while (m === n || m === d);
      const [from, to] = pick([['school', 'pool'], ['library', 'park'], ['bus station', 'museum'], ['farm', 'lake']]), what = pick(['bench', 'fountain', 'water tap']);
      const wrong: [Html, Html][] = [
        [point(2 * m, 2 * n), 'Those are the two sums. Take half of each one.'],
        [point(d, Math.abs(e)), 'Those are half of the differences. Add the numbers first, then take half.'],
        [point(n, m), `The ${nb(`${x}-coordinate`)} comes first, then the ${nb(`${y}-coordinate`)}.`],
      ];
      return {
        q: `On a map, the ${from} is at ${point(m - d, n - e)} and the ${to} is at ${point(m + d, n + e)}. A ${what} is halfway between them, on a straight line. Where is it?`, ...choose(point(m, n), wrong),
        how: `Take half of each sum. (${m - d} + ${m + d}) ÷ 2 = ${m}, and (${n - e} + ${n + e}) ÷ 2 = ${n}.`,
        steps: [...halfSteps(x, m - d, m + d), ...anew(halfSteps(y, n - e, n + e)), { say: `So the ${what} is at ${point(m, n)}.`, line: point(m, n), clear: true }],
      };
    },
    () => {
      let m: number, n: number, d: number, e: number; do { m = rnd(3, 9); n = rnd(3, 9); d = rnd(1, 5); e = rnd(1, 5); } while (new Set([m, n, d, e]).size < 4);
      const [p, q, r, s] = [m - d, n - e, m + d, n + e], first = `${point(p, q)} and ${point(r, s)}`, across = `(${neg(p)} + ${r}) ÷ 2 = ${m}`, up = `(${neg(q)} + ${s}) ÷ 2 = ${n}`;
      const [lines, at, why] = pick<Slip>([
        [[first, `${x}: (${r} − ${par(p)}) ÷ 2 = ${d}`, `${y}: (${s} − ${par(q)}) ÷ 2 = ${e}`, `midpoint ${point(d, e)}`], 1, `${r} − ${par(p)} is how far apart they are. For the middle, add the two numbers.`],
        [[first, `${x}: ${across}`, `${y}: (${s} − ${par(q)}) ÷ 2 = ${e}`, `midpoint ${point(m, e)}`], 2, `The ${y}’s are subtracted here. For the middle, add them: ${neg(q)} + ${s}.`],
        [[first, `add the ${x}’s: ${neg(p)} + ${r} = ${2 * m}`, `add the ${y}’s: ${neg(q)} + ${s} = ${2 * n}`, `midpoint ${point(2 * m, 2 * n)}`], 3, 'These are only the two sums. Take half of each one.'],
        [[first, `${x}: ${across}`, `${y}: ${up}`, `midpoint ${point(n, m)}`], 3, `The numbers have changed places. The ${x} comes first: ${point(m, n)}.`],
      ]);
      return { kind: 'mistake', q: `Someone looks for the midpoint of two points. ${WHICH}`, lines, a: at, why, how: `${across}, and ${up}. So the midpoint is ${point(m, n)}.`, steps: [...halfSteps(x, p, r), ...anew(halfSteps(y, q, s)), { say: 'Put the two together.', line: point(m, n), clear: true }] };
    },
  ],
  perp: [
    () => {
      const [n, d] = pick(SLOPES), m = n / d;
      return {
        q: `A line has a slope of ${slope(n, d)}. What is the slope of a line perpendicular to it?`, ...fr(-d, n),
        miss: slips(-1 / m, [[1 / m, 'You flipped it. Now change the sign too.'], [-m, 'You changed the sign. Now flip it too.'], [m, 'A parallel line has the same slope. This line is perpendicular.']]),
        tip: d === 1 ? `Write ${slope(n, 1)} as ${n < 0 ? '−' : ''}${F(Math.abs(n), 1)}. Flip it, and change the sign.` : 'Flip the fraction, and change the sign.',
        how: turned(n, d), steps: turnSteps(n, d),
      };
    },
    () => {
      const n = pick([-5, -4, -3, -2, 2, 3, 4, 5]); let k: number; do k = nonzero(-9, 9); while (Math.abs(k) === Math.abs(n));
      const eq = (m: Html) => `${y} = ${m}${x} ${sg(k)}`, crossing: [number, Html] = [k, `${neg(k)} says where the line crosses the ${nb(`${y}-axis`)}. The slope is the number with ${x}.`], read: Stop = { say: `The slope is the number with ${x}. Here it is ${neg(n)}.`, line: eq(`<b>${neg(n)}</b>`) };
      if (rnd(1, 5) < 3) return {
        q: `A line is parallel to ${eq(neg(n))}. What is its slope?`, a: n,
        miss: [crossing, [-n, 'Parallel lines lean the same way, so the sign stays the same.'], [-1 / n, 'That is for a perpendicular line. This one is parallel.']], tip: 'Parallel lines lean the same way.',
        how: `The slope of the first line is ${neg(n)}. Parallel lines lean the same way, so the slope is ${neg(n)} again.`,
        steps: [read, { say: 'Parallel lines lean the same way. So they have the same slope.', line: `slope = <b>${neg(n)}</b>`, clear: true }],
      };
      return {
        q: `A line is perpendicular to ${eq(neg(n))}. What is its slope?`, ...fr(-1, n),
        miss: [crossing, [n, 'A parallel line has the same slope. This line is perpendicular.'], [1 / n, 'You flipped it. Now change the sign too.'], [-n, 'You changed the sign. Now flip it too.']], tip: `The slope of the first line is the number with ${x}. Flip it, and change the sign.`,
        how: `The slope of the first line is ${neg(n)}. ${turned(n, 1)}`, steps: [read, ...anew(turnSteps(n, 1))],
      };
    },
    () => {
      let n: number, d: number, k: number; do { [n, d] = pick(SLOPES); k = rnd(-3, 3); } while (Math.abs(n) > 4 || d > 4 || Math.abs(k + n) > 5);
      const up = Math.abs(n), wrong: [Html, Html][] = [
        [slope(d, n), `${slope(n, d)} is flipped here, but the sign has to change too.`],
        [slope(-n, d), 'The sign has changed, but you have to flip the number too.'],
        [slope(n, d), 'That is the slope of the line in the picture. A parallel line has the same slope.'],
      ];
      return {
        q: 'Which slope does a line perpendicular to this one have?', pic: plane(5, { lines: [[n / d, k]], points: [[0, k], [d, k + n]] }), ...choose(slope(-d, n), wrong),
        how: `The line goes ${up} ${n > 0 ? 'up' : 'down'} for ${d} to the right. ${turned(n, d)}`,
        steps: [{ say: `Read the slope first. From one dot to the other, go ${d} to the right and ${up} ${n > 0 ? 'up' : 'down'}.`, line: `slope = <b>${slope(n, d)}</b>` }, ...anew(turnSteps(n, d))],
      };
    },
    () => {
      const fit = shuffle(SLOPES), option = ([n, d]: readonly [number, number], other: Html, why: Html): Option => [`${slope(n, d)} and ${other}`, why, `${slope(n, d)} → ${slope(d, n)} → ${slope(-d, n)}`];
      const right = (n: number, d: number) => `${slope(-d, n)} goes with ${slope(n, d)}.`;
      return {
        kind: 'all', q: 'Each pair has the slopes of two lines. In which pairs are the lines perpendicular?', how: 'Flip one slope and change its sign. If that gives the other slope, the lines are perpendicular.',
        ...sift(
          fit.slice(0, 3).map(([n, d]) => option([n, d], slope(-d, n), turned(n, d))),
          [...fit.slice(3, 5).map(([n, d]) => option([n, d], slope(d, n), `It is flipped, but the sign did not change. ${right(n, d)}`)), ...fit.slice(5, 7).map(([n, d]) => option([n, d], slope(-n, d), `The sign changed, but the number is not flipped. ${right(n, d)}`)), option(fit[7], slope(...fit[7]), `The same slope means parallel lines. ${right(...fit[7])}`)],
        ),
      };
    },
    () => {
      const n = pick([-5, -4, -3, -2, 2, 3, 4, 5]); let k: number; do k = nonzero(-9, 9); while (Math.abs(k) === Math.abs(n) || Math.abs(k) === 1);
      const eq = `${y} = ${neg(n)}${x} ${sg(k)}`, same = rnd(1, 5) === 1, first = `slope of this line: ${neg(n)}`;
      const [lines, at, why] = same ? pick<Slip>([
        [[eq, first, `parallel slope: ${slope(-1, n)}`], 2, `${slope(-1, n)} is for a perpendicular line. Parallel lines have the same slope.`],
        [[eq, first, `parallel slope: ${neg(-n)}`], 2, 'Parallel lines lean the same way. So the sign stays the same.'],
      ]) : pick<Slip>([
        [[eq, first, `flip it: ${slope(1, n)}`, `perpendicular slope: ${slope(1, n)}`], 3, 'The slope is flipped, but its sign has to change too.'],
        [[eq, first, `change the sign: ${neg(-n)}`, `perpendicular slope: ${neg(-n)}`], 3, `The sign has changed, but ${neg(-n)} has to be flipped too.`],
        [[eq, `slope of this line: ${neg(k)}`, `flip it: ${slope(1, k)}`, `perpendicular slope: ${slope(-1, k)}`], 1, `The slope is the number with ${x}. ${neg(k)} says where the line crosses the ${nb(`${y}-axis`)}.`],
      ]);
      return {
        kind: 'mistake', q: `Someone looks for the slope of a ${same ? 'parallel' : 'perpendicular'} line. ${WHICH}`, lines, a: at, why,
        how: same ? `The slope of the line is ${neg(n)}. A parallel line has the same slope.` : `The slope of the line is ${neg(n)}. ${turned(n, 1)}`,
        steps: [{ say: `The slope is the number with ${x}.`, line: `slope = <b>${neg(n)}</b>` }, ...same ? [{ say: 'Parallel lines lean the same way, so they have the same slope.', line: `parallel slope = <b>${neg(n)}</b>` }] : anew(turnSteps(n, 1))],
      };
    },
  ],
  polysum: [
    () => {
      const n = pick([4, 5, 6, 7, 8, 9, 10, 11, 12]), all = (n - 2) * 180;
      return {
        q: `What do the inside angles of a polygon with ${n} sides add up to?`, a: all, unit: '°',
        miss: slips(all, [[n * 180, `${n} sides make ${n - 2} triangles, not ${n}.`], [n - 2, 'That is how many triangles there are. Each one has 180°.'], [360, 'That is what the outside angles add up to.'], [(n - 1) * 180, `${n} sides make ${n - 2} triangles, not ${n - 1}.`]]),
        tip: `How many triangles do you get? It is 2 less than ${n}.`, how: `${n} − 2 = ${n - 2}, so there are ${n - 2} triangles. ${n - 2} × 180 = ${c(all)}.`, steps: sumSteps(n),
      };
    },
    () => {
      const n = pick([5, 6, 7, 8, 9, 10, 11, 12, 14]), k = n - 2, all = k * 180;
      return {
        q: `The inside angles of a polygon add up to ${c(all)}°. How many sides does it have?`, a: n,
        miss: [[k, `That is the number of triangles. The polygon has 2 more sides than that.`], [k - 2, `${k} triangles come from 2 more sides, not from 2 fewer.`], [k + 1, `${k} triangles come from 2 more sides, not from 1 more.`]],
        tip: `How many triangles make ${c(all)}°? Each one has 180°.`, how: `${c(all)} ÷ 180 = ${k}, so there are ${k} triangles. ${k} + 2 = ${n}.`,
        steps: [
          { say: 'Each triangle in it has 180°. How many triangles are there? Divide.', line: `${c(all)} ÷ 180 = <b>${k}</b>` },
          { say: `The number of triangles is 2 less than the number of sides. So add 2.`, line: `${k} + 2 = <b>${n}</b>` },
        ],
      };
    },
    () => {
      const n = pick([5, 5, 6]), as = insideAngles(n), k = rnd(0, n - 1), rest = as.filter((_, j) => j !== k), known = rest.reduce((s, a) => s + a, 0), all = (n - 2) * 180, a = as[k];
      return {
        q: 'What is the missing angle of this polygon?', pic: polygon(as, as.map((s, j) => j === k ? '?' : `${s}°`)), a, unit: '°',
        miss: slips(a, [[known, `That is what the other angles add up to. Take it away from ${c(all)}.`], [all, `That is what all ${n} angles add up to. Take away the ones that you know.`], [n * 180 - known, `${n} sides make ${n - 2} triangles, not ${n}.`]]),
        tip: `Count the sides. What do all ${n} angles add up to?`, how: `All ${n} angles make ${n - 2} × 180 = ${c(all)}. The others make ${known}, and ${c(all)} − ${known} = ${a}.`,
        steps: [...sumSteps(n), { say: 'Add the angles that you know.', line: `${rest.join(' + ')} = <b>${known}</b>`, clear: true }, { say: `The missing angle is what is left of ${c(all)}°.`, line: `${c(all)} − ${known} = <b>${a}°</b>` }],
      };
    },
    () => {
      const n = pick([5, 6, 8, 9, 10, 12]), k = n - 2, all = k * 180, first = `${n} sides`, tris = `${n} − 2 = ${k} triangles`;
      const [lines, at, why] = pick<Slip>([
        [[first, `${n} triangles`, `${n} × 180 = ${c(n * 180)}`, `sum: ${c(n * 180)}°`], 1, `The lines from one corner cut it into ${k} triangles, 2 fewer than the ${n} sides.`],
        [[first, tris, `${k} × 360 = ${c(k * 360)}`, `sum: ${c(k * 360)}°`], 2, 'The angles of a triangle add up to 180°, not to 360°.'],
        [[first, `${n} + 2 = ${n + 2} triangles`, `${n + 2} × 180 = ${c((n + 2) * 180)}`, `sum: ${c((n + 2) * 180)}°`], 1, `There are fewer triangles than sides. Take 2 away from ${n}.`],
        [[first, tris, `${n} × 180 = ${c(n * 180)}`, `sum: ${c(n * 180)}°`], 2, `Only the ${k} triangles have 180° each. So multiply ${k} by 180, not ${n}.`],
      ]);
      return { kind: 'mistake', q: `Someone adds up the inside angles of a polygon. ${WHICH}`, lines, a: at, why, how: `There are ${n} − 2 = ${k} triangles, and ${k} × 180 = ${c(all)}.`, steps: sumSteps(n) };
    },
  ],
  extpoly: [
    () => {
      const n = pick([4, 5, 6, 8, 9, 10, 12, 15, 18, 20]);
      return {
        q: `What is each exterior angle of a regular polygon with ${n} sides?`, a: 360 / n, unit: '°',
        miss: slips(360 / n, [[180 - 360 / n, 'That is the inside angle. The exterior angle is how far you turn at a corner.'], [180 / n, 'All the turns together make 360°, not 180°.'], [360, `That is all ${n} turns together. How big is one?`]]),
        tip: `There are ${n} equal turns. Together they make 360°.`, how: `There are ${n} equal turns, and together they make 360°. 360 ÷ ${n} = ${360 / n}.`,
        steps: [
          { say: 'Walk around the polygon. At each corner you turn by the exterior angle. All the turns make one full circle.', line: 'all turns = 360°' },
          { say: `A regular polygon has equal turns. ${n} of them share the 360°.`, line: `360 ÷ ${n} = <b>${360 / n}°</b>` },
        ],
      };
    },
    () => {
      const n = pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30]), a = 360 / n;
      return {
        q: `Each exterior angle of a regular polygon is ${a}°. How many sides does the polygon have?`, a: n,
        miss: slips(n, [[180 / a, 'All the turns together make 360°, not 180°.'], [360 - a, `That is what the other turns make. How many turns of ${a}° make 360°?`]]),
        tip: `How many turns of ${a}° make a full circle?`, how: `The turns make 360° together. 360 ÷ ${a} = ${n}, so there are ${n} corners and ${n} sides.`,
        steps: [
          { say: 'The exterior angles of every polygon add up to 360°.', line: 'all turns = 360°' },
          { say: `Each turn is ${a}°. Divide to see how many turns there are. There are as many sides as turns.`, line: `360 ÷ ${a} = <b>${n}</b>` },
        ],
      };
    },
    () => {
      const n = pick([5, 5, 6]), as = insideAngles(n), out = as.map(a => 180 - a), k = rnd(0, n - 1), rest = out.filter((_, j) => j !== k), known = rest.reduce((s, a) => s + a, 0), a = out[k];
      return {
        q: 'What is the missing exterior angle?', pic: polygon(as, out.map((s, j) => j === k ? '?' : `${s}°`), true), a, unit: '°',
        miss: slips(a, [[180 - a, 'That is the inside angle at this corner. Find the angle outside.'], [known, 'That is what the other exterior angles add up to. Take it away from 360.'], [180 * (n - 2) - known, 'That uses the sum of the inside angles. These are the outside angles, and they make 360°.'], [360 / n, 'The angles are not equal here. So add the others first.']]),
        tip: 'What do all the exterior angles add up to?', how: `The others make ${known}. All of them make 360, and 360 − ${known} = ${a}.`,
        steps: [
          { say: 'Add the exterior angles that you know.', line: `${rest.join(' + ')} = <b>${known}</b>` },
          { say: 'All the exterior angles make 360°. The missing one is what is left.', line: `360 − ${known} = <b>${a}°</b>` },
        ],
      };
    },
    () => {
      const n = pick([5, 6, 8, 9, 10, 12]), side = rnd(2, 9), [who, verb] = pick([['A small robot', 'drives'], ['A toy car', 'drives'], ['A drone', 'flies']]);
      return {
        q: `${who} ${verb} ${side} m straight ahead and then turns right. It does this ${n} times, always with the same turn. Then it is back at the start and looks the same way as before. How big is each turn?`, a: 360 / n, unit: '°',
        miss: slips(360 / n, [[180 - 360 / n, 'That is the angle inside its path. The question is how far it turns.'], [180 / n, 'It looks the same way as before. So it turned a full circle, 360°.'], [90, 'With turns of 90° it would be back after 4 turns.']]),
        tip: 'It turned all the way around once. How many degrees is that?', how: `All the turns make one full circle, 360°. 360 ÷ ${n} = ${360 / n}.`,
        steps: [
          { say: 'At the end it looks the same way as at the start. So it turned around once.', line: 'all turns = 360°' },
          { say: `There are ${n} equal turns. Divide.`, line: `360 ÷ ${n} = <b>${360 / n}°</b>` },
        ],
      };
    },
    () => {
      const option = (a: number): Option => [`${a}°`, 360 % a ? `${360 / a} is not a whole number. A polygon can’t have ${360 / a} corners.` : `${360 / a} turns of ${a}° make 360°. So the polygon has ${360 / a} sides.`, `360 ÷ ${a} = ${360 / a}`];
      return {
        kind: 'all', q: 'Which of these can be the exterior angle of a regular polygon?', how: 'The equal turns make 360° together. So 360 divided by the angle has to be a whole number.',
        ...sift([10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72, 90, 120].map(option), [16, 25, 32, 48, 50, 75, 80, 96, 100].map(option)),
      };
    },
    () => {
      const n = pick([5, 6, 8, 10, 12]), a = 360 / n, first = `regular polygon, ${n} sides`;
      const [lines, at, why] = pick<Slip>([
        [[first, 'all turns: 180°', `180 ÷ ${n} = ${180 / n}`, `each turn: ${180 / n}°`], 1, 'When you walk around the polygon, you turn all the way around. That is 360°.'],
        [[first, 'all turns: 360°', `180 − ${a} = ${180 - a}`, `each turn: ${180 - a}°`], 2, `${180 - a}° is the inside angle. The turn is 360 ÷ ${n}.`],
        [[first, `${n} − 2 = ${n - 2} turns`, `360 ÷ ${n - 2} = ${360 / (n - 2)}`, `each turn: ${360 / (n - 2)}°`], 1, `Taking away 2 is for the inside angles. There are ${n} turns, one at each corner.`],
      ]);
      return {
        kind: 'mistake', q: `Someone looks for each exterior angle, the turn at a corner. ${WHICH}`, lines, a: at, why, how: `All ${n} turns make 360°. 360 ÷ ${n} = ${a}.`,
        steps: [{ say: 'All the exterior angles together make one full circle.', line: 'all turns = 360°' }, { say: `There are ${n} equal turns.`, line: `360 ÷ ${n} = <b>${a}°</b>` }],
      };
    },
  ],
  vpyr: [
    () => {
      const { s, h, B, V } = squarePyramid();
      return {
        q: `A pyramid has a square base with side ${s}, and height ${h}. What is its volume?`, a: V,
        miss: slips(V, [[B * h, 'That is the whole box. The pyramid is one third of it.'], [B * h / 2, 'It takes 3 pyramids to fill the box, not 2. So divide by 3.'], [s * h / 3, `The base is a square. Its area is ${s} × ${s}.`], [4 * s * h / 3, `${4 * s} is the way around the base. Its area is ${s} × ${s}.`]]),
        tip: `First find the area of the base: ${s} × ${s}.`, how: `The base is ${s} × ${s} = ${B}. The box holds ${B} × ${h} = ${B * h}. One third of that is ${B * h} ÷ 3 = ${V}.`, steps: pyramidSteps(`${s} × ${s}`, B, h),
      };
    },
    () => {
      const { s, h, B, V } = squarePyramid();
      return {
        q: 'What is the volume of this pyramid? The bottom is a square. The lengths are in cm.', pic: pyramid(s, h), a: V, unit: 'cm³',
        miss: slips(V, [[B * h, 'That is a box with this base and this height. The pyramid is one third of it.'], [B * h / 2, 'It takes 3 pyramids to fill the box, not 2. So divide by 3.'], [s * h / 3, `The base is a square. Its area is ${s} × ${s}.`]]),
        tip: 'First find the area of the bottom.', how: `The base is ${s} × ${s} = ${B}. ${B} × ${h} = ${B * h}, and one third of that is ${V}.`, steps: pyramidSteps(`${s} × ${s}`, B, h, ' cm³'),
      };
    },
    () => {
      let B: number, h: number; do { B = rnd(4, 20); h = rnd(3, 12); } while (B * h % 3 || B * h > 150 || h === 3);
      const V = B * h / 3, high = rnd(0, 1), [a, other] = high ? [h, B] : [B, h];
      return {
        q: high ? `A pyramid has a volume of ${V} cm³. The area of its base is ${B} cm². How high is it?` : `A pyramid has a volume of ${V} cm³ and is ${h} cm high. What is the area of its base?`, a, unit: high ? 'cm' : 'cm²',
        miss: slips(a, [[V, 'That is the volume. Three of these pyramids fill a box. How much does the box hold?'], [3 * V, `That is the whole box. Now divide by the ${high ? 'area of the base' : 'height'}.`], ...Number.isInteger(1000 * V / other) ? [[V / other, 'That is for a box. A pyramid holds only one third of it, so multiply by 3 first.'] satisfies [number, Html]] : []]),
        tip: 'Three of these pyramids fill a box with the same base and height. How much does the box hold?', how: `The box holds 3 × ${V} = ${3 * V}. ${3 * V} ÷ ${other} = ${a}.`,
        steps: [
          { say: 'A box with the same base and the same height holds as much as 3 pyramids.', line: `3 × ${V} = <b>${3 * V}</b>` },
          { say: high ? 'The box is base times height. So divide by the area of the base.' : 'The box is base times height. So divide by the height.', line: `${3 * V} ÷ ${other} = <b>${a} ${high ? 'cm' : 'cm²'}</b>` },
        ],
      };
    },
    () => {
      const w = rnd(3, 9), d = rnd(2, w - 1), most = [3, 4, 5, 6, 7, 8, 9, 10, 12].filter(k => w * d * k % 3 === 0 && k > w), h = pick(most.length ? most : [12]), B = w * d, V = B * h / 3;
      const [what, ask] = pick([['A candle', 'How much wax is in it?'], ['A paper cup', 'How much water fits in it?'], ['A chocolate', 'How much chocolate is it?'], ['A glass weight', 'How much glass is in it?']]);
      return {
        q: `${what} has the shape of a pyramid. Its base is ${w} cm by ${d} cm, and it is ${h} cm high. ${ask}`, a: V, unit: 'cm³',
        miss: slips(V, [[B * h, 'That is a box with this base and height. The pyramid is one third of it.'], ...B * h % 2 ? [] : [[B * h / 2, 'It takes 3 pyramids to fill the box, not 2. So divide by 3.'] satisfies [number, Html]], [B, 'That is only the area of the base. The height counts too.']]),
        tip: `First find the area of the base: ${w} × ${d}.`, how: `The base is ${w} × ${d} = ${B}. ${B} × ${h} = ${B * h}, and one third of that is ${V}.`, steps: pyramidSteps(`${w} × ${d}`, B, h, ' cm³'),
      };
    },
    () => {
      const V = rnd(4, 40), up = rnd(0, 1), all = 3 * V, [what, many] = pick([['water', 'cups'], ['sand', 'scoops'], ['rice', 'spoons']]);
      return up ? {
        q: `A box and a pyramid have the same base and the same height. ${V} ${many} of ${what} fill the pyramid. How many ${many} fill the box?`, a: all, unit: many,
        miss: [[2 * V, 'It takes 3 pyramids to fill the box, not 2.'], [V, `The box is bigger than the pyramid. So it takes more than ${V} ${many}.`], [V / 3, 'The box is bigger than the pyramid. So multiply by 3.']],
        tip: 'How many of these pyramids fill the box?', how: `The box holds as much as 3 pyramids. 3 × ${V} = ${all}.`,
        steps: [{ say: 'With the same base and height, the box holds as much as 3 pyramids.', line: 'box = <b>3</b> pyramids' }, { say: `Each pyramid takes ${V} ${many}.`, line: `3 × ${V} = <b>${all}</b>` }],
      } : {
        q: `A box and a pyramid have the same base and the same height. ${all} ${many} of ${what} fill the box. How many ${many} fill the pyramid?`, a: V, unit: many,
        miss: [[all / 2, 'It takes 3 pyramids to fill the box, not 2.'], [all, `The pyramid is smaller than the box. So it takes fewer than ${all} ${many}.`], [3 * all, 'The pyramid is smaller than the box. So divide by 3.']],
        tip: 'How many of these pyramids fill the box?', how: `The box holds as much as 3 pyramids. ${all} ÷ 3 = ${V}.`,
        steps: [{ say: 'With the same base and height, the box holds as much as 3 pyramids.', line: 'pyramid = <b>⅓</b> of the box' }, { say: `Divide the ${many} by 3.`, line: `${all} ÷ 3 = <b>${V}</b>` }],
      };
    },
    () => {
      let s: number, h: number; do { s = rnd(3, 9); h = 6 * rnd(1, 2); } while (s === h);
      const B = s * s, first = `side ${s}, height ${h}`, base = `base: ${s} × ${s} = ${B}`, whole = `${B} × ${h} = ${B * h}`;
      const [lines, at, why] = pick<Slip>([
        [[first, base, `volume: ${whole}`], 2, `${B * h} is a box with this base and height. The pyramid is one third of it.`],
        [[first, base, whole, `volume: ${B * h} ÷ 2 = ${B * h / 2}`], 3, 'A triangle is half of a rectangle. But it takes 3 pyramids to fill a box, so divide by 3.'],
        [[first, `base: ${s} × 4 = ${4 * s}`, `${4 * s} × ${h} = ${4 * s * h}`, `volume: ${4 * s * h} ÷ 3 = ${4 * s * h / 3}`], 1, `${s} × 4 is the way around the square. Its area is ${s} × ${s}.`],
        [[first, `base: ${s} × 2 = ${2 * s}`, `${2 * s} × ${h} = ${2 * s * h}`, `volume: ${2 * s * h} ÷ 3 = ${2 * s * h / 3}`], 1, `The area of a square is side times side. That is ${s} × ${s}, not ${s} × 2.`],
      ]);
      return { kind: 'mistake', q: `Someone finds the volume of a pyramid with a square base. ${WHICH}`, lines, a: at, why, how: `${s} × ${s} = ${B}, and ${whole}. One third of that is ${B * h / 3}.`, steps: pyramidSteps(`${s} × ${s}`, B, h) };
    },
  ],
  t45: [
    () => {
      const k = rnd(2, 15);
      return {
        q: `A ${T45} triangle has legs of ${k}. How long is its hypotenuse?`, a: k, unit: '√2',
        miss: [[2 * k, 'Two legs together are longer than the hypotenuse. Multiply the leg by √2, not by 2.'], [k * k, `${k} × ${k} is a square. The hypotenuse is ${k} × √2.`]],
        tip: 'The hypotenuse is a leg times √2.', how: `The hypotenuse is a leg times √2. That is ${k} × √2 = ${k}√2.`,
        steps: [
          { say: 'The sides are 1 : 1 : √2. So the hypotenuse is √2 times as long as a leg.', line: 'hypotenuse = leg × √2' },
          { say: `The leg is ${k}.`, line: `${k} × √2 = <b>${k}√2</b>` },
        ],
      };
    },
    () => {
      const k = rnd(2, 15);
      return {
        q: 'How long is each leg?', pic: halfSquare({ bottom: '?', side: '?', long: `${k}√2` }), a: k,
        miss: [[2 * k, `${k}√2 is a leg times √2. Take away the √2.`], [k / 2, `${k}√2 is a leg times √2, not times 2.`]],
        tip: 'The hypotenuse is a leg times √2. So which number is the leg?', how: `The hypotenuse is a leg times √2. ${k}√2 is ${k} × √2, so each leg is ${k}.`,
        steps: [
          { say: 'Two angles are 45°, so the legs are equal. The hypotenuse is a leg times √2.', line: `<u>?</u> × √2 = ${k}√2` },
          { say: `${k}√2 means ${k} times √2. So each leg is ${k}.`, line: `<b>${k}</b> × √2 = ${k}√2` },
        ],
      };
    },
    () => {
      const [what, unit, sizes] = pick<[string, string, number[]]>([
        ['A square room has walls that are # m long. How far is it from one corner to the opposite corner?', 'm', [3, 4, 5, 6, 8, 9]],
        ['A square field has sides of # m. You walk straight across it, from corner to corner. How far is that?', 'm', [20, 30, 40, 50, 60, 80]],
        ['A square sheet of paper has sides of # cm. You fold it from corner to corner. How long is the fold?', 'cm', [8, 10, 12, 15, 20]],
      ]), k = pick(sizes), a = +(k * 1.41).toFixed(2);
      return {
        q: `${what.replace('#', `${k}`)} Use 1.41 for √2.`, a, unit,
        miss: [[2 * k, 'That is the way along two sides. The straight way is shorter.'], [k, 'That is one side. From corner to corner it is farther.']],
        tip: 'The way across cuts the square into two 45-45-90 triangles. It is the hypotenuse of each.', how: `Each half is a 45-45-90 triangle with legs of ${k}. The hypotenuse is ${k} × √2, and ${k} × 1.41 = ${a}.`,
        steps: [
          { say: 'From corner to corner, the square splits into two 45-45-90 triangles. The sides are the legs.', line: 'way across = side × √2' },
          { say: `The side is ${k}. Use 1.41 for √2.`, line: `${k} × 1.41 = <b>${a} ${unit}</b>` },
        ],
      };
    },
    () => {
      const k = rnd(2, 12), all = 2 * k;
      return {
        q: `The hypotenuse of a ${T45} triangle is ${all}. How long is each leg?`, a: k, unit: '√2',
        miss: [[all, `${all}√2 is even longer than the hypotenuse. A leg is shorter: divide ${all} by √2.`], [k / 2, `Check it: ${k / 2}√2 × √2 is ${k / 2} × 2 = ${k}. The hypotenuse is ${all}.`]],
        tip: `Which number times √2 is ${all}? Write ${all} as ${k} × 2, and 2 as √2 × √2.`, how: `${all} = ${k} × 2 = ${k} × √2 × √2. The hypotenuse is a leg times √2, so the leg is ${k}√2.`,
        steps: [
          { say: `The hypotenuse is a leg times √2. So look for a √2 in ${all}.`, line: `<u>${all}</u>` },
          { say: `Write ${all} as ${k} times 2.`, line: `= <b>${k} × <u>2</u></b>` },
          { say: '√2 × √2 is 2. So put that in.', line: `= ${k} × <b>√2 × √2</b>` },
          { say: `One √2 belongs to the hypotenuse. The rest is the leg: ${k} × √2.`, line: `leg = <b>${k}√2</b>`, clear: true },
        ],
      };
    },
    () => {
      const ks = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), three = (p: Html | number, q: Html | number, r: Html | number) => `${p}, ${q}, ${r}`;
      const [a, b, c, d, e, f, g] = ks;
      return {
        kind: 'all', q: `Which of these are the sides of a ${T45} triangle?`, how: 'Two sides have to be equal, and the longest one is √2 times as long.',
        ...sift([
          [three(a, a, `${a}√2`), `The legs are ${a}, and the hypotenuse is ${a} times √2.`, `${a} × √2 = ${a}√2`],
          [three(b, b, `${b}√2`), `The legs are ${b}, and the hypotenuse is ${b} times √2.`, `${b} × √2 = ${b}√2`],
          [three(`${c}√2`, `${c}√2`, 2 * c), `The legs are ${c}√2. Times √2, that is ${c} × 2 = ${2 * c}.`, `${c}√2 × √2 = ${2 * c}`],
        ], [
          [three(d, d, 2 * d), `The two legs together are ${2 * d}. So this triangle would be flat. The hypotenuse has to be ${d}√2.`, `${d} × √2 = ${d}√2`],
          [three(e, `${e}√3`, 2 * e), 'The legs are not equal. These are the sides of a 30-60-90 triangle.', `${e} ≠ ${e}√3`],
          [three(f, f, `${f}√3`), `The legs are equal, but the hypotenuse has to be ${f}√2.`, `${f} × √2 = ${f}√2`],
          [three(g, g, g), 'All three sides are equal. So all the angles are 60°.', `${g} × √2 = ${g}√2`],
        ]),
      };
    },
    () => {
      const k = rnd(3, 12), up = `hypotenuse = leg × √2`;
      const [lines, at, why, how, steps] = pick<Worked>([
        [[`legs: ${k} and ${k}`, 'hypotenuse = leg × 2', `hypotenuse = ${2 * k}`], 1, `The hypotenuse is √2 times a leg, about 1.41 times. ${2 * k} is as long as both legs together.`, `${k} × √2 = ${k}√2.`, [{ say: 'The sides are 1 : 1 : √2.', line: up }, { say: `The leg is ${k}.`, line: `${k} × √2 = <b>${k}√2</b>` }]],
        [[`legs: ${k} and ${k}`, 'hypotenuse = leg × √3', `hypotenuse = ${k}√3`], 1, '√3 belongs to the 30-60-90 triangle. Here the two legs are equal, so it is √2.', `${k} × √2 = ${k}√2.`, [{ say: 'The sides are 1 : 1 : √2.', line: up }, { say: `The leg is ${k}.`, line: `${k} × √2 = <b>${k}√2</b>` }]],
        [[`hypotenuse: ${2 * k}√2`, up, `leg = ${2 * k}√2 ÷ 2`, `leg = ${k}√2`], 2, `The hypotenuse is a leg times √2, not times 2. Without the √2, ${2 * k} is left.`, `${2 * k}√2 is ${2 * k} × √2. So the leg is ${2 * k}.`, [{ say: 'The hypotenuse is a leg times √2.', line: `<u>?</u> × √2 = ${2 * k}√2` }, { say: `${2 * k}√2 is ${2 * k} times √2. So the leg is ${2 * k}.`, line: `<b>${2 * k}</b> × √2 = ${2 * k}√2` }]],
      ]);
      return { kind: 'mistake', q: `Someone looks for a side of a ${T45} triangle. ${WHICH}`, lines, a: at, why, how, steps };
    },
  ],
  t30: [
    () => {
      const k = rnd(2, 15);
      return {
        q: `A ${T30} triangle has a short leg of ${k}. How long is the hypotenuse?`, a: 2 * k,
        miss: [[k / 2, 'The hypotenuse is the longest side. So it is 2 times the short leg.'], [3 * k, 'The sides are 1 : √3 : 2. The hypotenuse is 2 times the short leg.']],
        tip: 'The short leg is half the hypotenuse.', how: `The short leg is half the hypotenuse. So the hypotenuse is 2 × ${k} = ${2 * k}.`,
        steps: [
          { say: 'The sides are 1 : √3 : 2. So the hypotenuse is 2 times as long as the short leg.', line: 'hypotenuse = 2 × short leg' },
          { say: `The short leg is ${k}.`, line: `2 × ${k} = <b>${2 * k}</b>` },
        ],
      };
    },
    () => {
      const k = rnd(2, 12);
      return {
        q: 'How long is the side with the question mark?', pic: halfThree(rnd(0, 1) === 1, { tall: '?', long: `${2 * k}` }), a: k, unit: '√3',
        miss: [[2 * k, 'That is the hypotenuse. First find the short leg.'], [k / 2, `That is a fourth of ${2 * k}. The short leg is half of it.`]],
        tip: `The hypotenuse is ${2 * k}. First find the short leg.`, how: `The short leg is ${2 * k} ÷ 2 = ${k}. The long leg is √3 times that: ${k}√3.`,
        steps: [
          { say: 'The sides are 1 : √3 : 2. The short leg is half the hypotenuse.', line: `${2 * k} ÷ 2 = <b>${k}</b>` },
          { say: 'The long leg is √3 times the short leg.', line: `${k} × √3 = <b>${k}√3</b>` },
        ],
      };
    },
    () => {
      const k = rnd(2, 6), all = 2 * k, tall = +(k * 1.73).toFixed(2), high = rnd(0, 2);
      const short = (a: string): Stop => ({ say: `The short leg is across from the 30° angle. It is half ${a}.`, line: `${all} ÷ 2 = <b>${k}${high === 2 ? '' : ' m'}</b>` }), third: Stop = { say: 'The ground, the wall and the ladder make a right triangle. Its third angle is 30°.', line: '180 − 90 − 60 = <b>30°</b>' };
      if (high === 0) return {
        q: `A slide is ${all} m long. It makes an angle of 30° with the ground. How high is its top above the ground?`, a: k, unit: 'm',
        miss: [[2 * all, 'The top can’t be higher than the slide is long.'], [all, 'That is the slide itself. The way straight up is shorter.']], tip: 'The height is across from the 30° angle. Which side of the triangle is that?',
        how: `The height is across from 30°, so it is the short leg. That is half of ${all}, and ${all} ÷ 2 = ${k}.`,
        steps: [{ say: 'The slide, the ground and the height make a right triangle. The slide is the hypotenuse.', line: `hypotenuse = ${all} m` }, short('the hypotenuse')],
      };
      return high === 1 ? {
        q: `A ladder is ${all} m long and leans on a wall. It makes an angle of 60° with the ground. How far is its foot from the wall?`, a: k, unit: 'm',
        miss: [[2 * all, 'The foot can’t be farther from the wall than the ladder is long.'], [all, 'That is the ladder itself. The way along the ground is shorter.'], [tall, 'That is about how high the ladder reaches. The way along the ground is the short leg.']], tip: 'The other small angle is 30°. Which side is across from it?',
        how: `The way along the ground is across from 30°, so it is the short leg. ${all} ÷ 2 = ${k}.`, steps: [third, short('the ladder')],
      } : {
        q: `A ladder is ${all} m long and leans on a wall. It makes an angle of 60° with the ground. How high does it reach? Use 1.73 for √3.`, a: tall, unit: 'm',
        miss: [[k, 'That is how far the foot is from the wall. Multiply it by √3 to get the height.'], [+(all * 1.73).toFixed(2), `Multiply the short leg by √3, not the ladder. The short leg is half of ${all}.`]], tip: 'First find how far the foot is from the wall. That is the short leg.',
        how: `The short leg is ${all} ÷ 2 = ${k}. The height is the long leg, ${k} × 1.73 = ${tall}.`, steps: [third, short('the ladder'), { say: 'The height is the long leg. It is √3 times the short leg.', line: `${k} × 1.73 = <b>${tall} m</b>` }],
      };
    },
    () => {
      const k = rnd(2, 12), long = rnd(0, 1);
      return {
        q: `The long leg of a ${T30} triangle is ${k}√3. How long is the ${long ? 'hypotenuse' : 'short leg'}?`, a: long ? 2 * k : k,
        miss: long ? [[k, 'That is the short leg. The hypotenuse is 2 times as long.'], [3 * k, `Without the √3, ${k} is left. Multiply that by 2.`]] : [[2 * k, 'That is the hypotenuse. The short leg is half of it.'], [3 * k, `The long leg is √3 times the short leg. So take the √3 away from ${k}√3.`]],
        tip: 'The long leg is the short leg times √3. So which number is the short leg?', how: `${k}√3 is ${k} × √3, so the short leg is ${k}.${long ? ` The hypotenuse is 2 × ${k} = ${2 * k}.` : ''}`,
        steps: [
          { say: 'The long leg is the short leg times √3.', line: `<u>?</u> × √3 = ${k}√3` },
          { say: `${k}√3 means ${k} times √3. So the short leg is ${k}.`, line: `<b>${k}</b> × √3 = ${k}√3` },
          ...long ? [{ say: 'The hypotenuse is 2 times the short leg.', line: `2 × ${k} = <b>${2 * k}</b>` }] : [],
        ],
      };
    },
    () => {
      const [a, b, c, d, e, f, g] = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), three = (p: Html | number, q: Html | number, r: Html | number) => `${p}, ${q}, ${r}`;
      const good = (k: number): Option => [three(k, `${k}√3`, 2 * k), `The short leg is ${k}. The long leg is ${k} × √3, and the hypotenuse is 2 × ${k}.`, `2 × ${k} = ${2 * k}`];
      return {
        kind: 'all', q: `Which of these are the sides of a ${T30} triangle?`, how: 'Take the shortest side. Times √3 it makes the long leg, and times 2 it makes the hypotenuse.',
        ...sift([good(a), good(b), good(c)], [
          [three(d, `${d}√2`, 2 * d), `The long leg has to be ${d}√3, not ${d}√2.`, `${d} × √3 = ${d}√3`],
          [three(e, 2 * e, `${2 * e}√3`), `The hypotenuse is 2 times the short leg, so ${2 * e} has to be the longest side.`, `2 × ${e} = ${2 * e}`],
          [three(f, f, `${f}√2`), 'Two sides are equal. These are the sides of a 45-45-90 triangle.', `${f} × √2 = ${f}√2`],
          [three(g, `${g}√3`, 3 * g), `The hypotenuse has to be 2 × ${g}, not 3 × ${g}.`, `2 × ${g} = ${2 * g}`],
        ]),
      };
    },
    () => {
      const k = rnd(3, 10), all = 2 * k, half = `short leg = ${all} ÷ 2 = ${k}`, steps: Stop[] = [{ say: 'The short leg is half the hypotenuse.', line: `${all} ÷ 2 = <b>${k}</b>` }, { say: 'The long leg is √3 times the short leg.', line: `${k} × √3 = <b>${k}√3</b>` }];
      const [lines, at, why] = pick<Slip>([
        [[`hypotenuse: ${all}`, half, `long leg = ${k} × √2`, `long leg = ${k}√2`], 2, 'The sides are 1 : √3 : 2. √2 belongs to the 45-45-90 triangle.'],
        [[`hypotenuse: ${all}`, `short leg = ${all} ÷ √3`, `long leg = ${all} ÷ 2 = ${k}`], 1, `The short leg is half the hypotenuse. So it is ${all} ÷ 2.`],
        [[`hypotenuse: ${all}`, half, `long leg = ${all} × √3`, `long leg = ${all}√3`], 2, `Multiply the short leg by √3, not the hypotenuse. ${all}√3 would be longer than the hypotenuse.`],
        [[`hypotenuse: ${all}`, `short leg = 2 × ${all} = ${2 * all}`, `long leg = ${2 * all}√3`], 1, 'A leg can’t be longer than the hypotenuse. The short leg is half of it.'],
      ]);
      return { kind: 'mistake', q: `Someone looks for the legs of a ${T30} triangle. ${WHICH}`, lines, a: at, why, how: `The short leg is ${all} ÷ 2 = ${k}. The long leg is ${k} × √3 = ${k}√3.`, steps };
    },
  ],
  soh: [
    () => {
      const [p, q, z] = pick(SIDES), len = { opposite: p, adjacent: q, hypotenuse: z }, f = pick(FUNCTIONS), [up, down] = TRIG[f];
      return {
        q: `A right triangle has sides of ${p}, ${q} and ${z}. θ is across from the side of ${p}. What is ${f} θ?`, ...fr(len[up], len[down]), miss: trigSlips(f, len),
        tip: `${f} is ${up} divided by ${down}. Which side is ${spot(up, 'θ').replace(', and it is not', ', but not')}?`,
        how: `The ${p} is opposite θ. The ${z} is the longest side, so it is the hypotenuse. The ${q} is adjacent. ${f} θ is ${up} divided by ${down}: ${F(len[up], len[down])}.`, steps: trigSteps(f, len),
      };
    },
    () => {
      const [p, q, z] = pick(TRIPLES), [w, high] = pick([[p, q], [q, p]]), left = rnd(0, 1) === 1, len = left ? { opposite: high, adjacent: w, hypotenuse: z } : { opposite: w, adjacent: high, hypotenuse: z }, f = pick(FUNCTIONS), [up, down] = TRIG[f];
      return {
        q: `What is ${f} θ?`, pic: corner(w, high, { bottom: `${w}`, side: `${high}`, long: `${z}`, ...left ? { left: i('θ') } : { top: i('θ') } }), ...fr(len[up], len[down]), miss: trigSlips(f, len),
        tip: `Find θ in the picture. ${f} is ${up} divided by ${down}.`, how: `${len.opposite} is across from θ, ${len.adjacent} is next to it, and ${z} is the longest side. ${f} θ is ${up} divided by ${down}: ${F(len[up], len[down])}.`, steps: trigSteps(f, len),
      };
    },
    () => {
      const [p, q, z] = pick(TRIPLES), k = rnd(2, 5), left = rnd(0, 1) === 1, [w, high] = pick([[p, q], [q, p]]), f = pick(FUNCTIONS), g = FUNCTIONS.filter(h => h !== f), len = left ? { opposite: high, adjacent: w, hypotenuse: z } : { opposite: w, adjacent: high, hypotenuse: z }, [up, down] = TRIG[f];
      const shown = (side: Side) => side === up || side === down ? `${len[side] * k}` : undefined, flat: Side = left ? 'adjacent' : 'opposite', tall: Side = left ? 'opposite' : 'adjacent';
      return {
        q: 'Two sides have a number. Which one connects θ with these two sides?', pic: corner(w, high, { bottom: shown(flat), side: shown(tall), long: shown('hypotenuse'), ...left ? { left: i('θ') } : { top: i('θ') } }),
        ...choose(`${f} θ`, g.map(h => [`${h} θ`, `${h} is ${TRIG[h][0]} divided by ${TRIG[h][1]}. The sides with a number are the ${up} side and the ${down === 'hypotenuse' ? down : `${down} side`}.`])),
        how: `${len[up] * k} is the ${up} side, and ${len[down] * k} is the ${down === 'hypotenuse' ? down : `${down} side`}. ${f} is ${up} divided by ${down}.`,
        steps: [
          { say: `One number is on the side ${spot(up, 'θ')}.`, line: `${len[up] * k}: <b>${up}</b>` },
          { say: `The other number is on ${down === 'hypotenuse' ? 'the longest side' : `the side ${spot(down, 'θ')}`}.`, line: `${len[down] * k}: <b>${down}</b>` },
          { say: `Which one uses these two? It is ${f}.`, line: `${f} θ = ${F(up, down)}` },
        ],
      };
    },
    () => {
      const [p, q, z] = pick(TRIPLES), k = rnd(2, z > 13 ? 3 : 6), left = rnd(0, 1) === 1, [w, high] = pick([[p, q], [q, p]]), len = left ? { opposite: high, adjacent: w, hypotenuse: z } : { opposite: w, adjacent: high, hypotenuse: z }, f = pick(FUNCTIONS), [up, down] = TRIG[f], [t, b] = [len[up], len[down]];
      const shown = (side: Side) => side === up ? '?' : side === down ? `${b * k}` : undefined, other = (['opposite', 'adjacent', 'hypotenuse'] as const).find(side => side !== up && side !== down) ?? 'adjacent', called = down === 'hypotenuse' ? down : `${down} side`;
      return {
        q: `${f} θ = ${F(t, b)}. How long is the side with the question mark?`, pic: corner(w, high, { bottom: shown(left ? 'adjacent' : 'opposite'), side: shown(left ? 'opposite' : 'adjacent'), long: shown('hypotenuse'), ...left ? { left: i('θ') } : { top: i('θ') } }), a: t * k,
        miss: slips(t * k, [[k, `${k} is only one part. The ${up} side has ${t} of them.`], [t, `${F(t, b)} is the fraction. The ${called} is ${b * k} here, not ${b}. So the ${up} side is longer than ${t} too.`], [len[other] * k, `That is the ${other === 'hypotenuse' ? other : `${other} side`}. ${f} is ${up} divided by ${down}.`]]),
        tip: `${f} θ is ${up} divided by ${down}. If the ${called} has ${b} equal parts, how long is one?`, how: `The ${called} is ${b * k}, and that is ${b} parts. One part is ${b * k} ÷ ${b} = ${k}. The ${up} side has ${t} parts: ${t} × ${k} = ${t * k}.`,
        steps: [
          { say: `${f} θ is ${up} divided by ${down}. So the ${called} has ${b} equal parts, and the ${up} side has ${t} of them.`, line: `${F(up, down)} = ${F(t, b)}` },
          { say: `The ${called} is ${b * k}. How long is one part?`, line: `${b * k} ÷ ${b} = <b>${k}</b>` },
          { say: `The ${up} side has ${t} of these parts.`, line: `${t} × ${k} = <b>${t * k}</b>` },
        ],
      };
    },
    () => {
      const [w, high] = shuffle(pick(TRIPLES).slice(0, 2)), z = Math.hypot(w, high), f = pick(FUNCTIONS), g = f === 'sin' ? 'cos' : f === 'cos' ? 'sin' : 'tan', forA = { opposite: high, adjacent: w, hypotenuse: z }, forB = { opposite: w, adjacent: high, hypotenuse: z }, [t, b] = [forA[TRIG[f][0]], forA[TRIG[f][1]]], [up, down] = TRIG[g];
      const third = Math.sqrt(z * z - t * t);
      return {
        q: `A and B are the two small angles of a right triangle. ${f} A = ${F(t, b)}. What is ${g} B?`, ...fr(forB[up], forB[down]),
        miss: slips(forB[up] / forB[down], g === 'tan' ? [[t / b, 'That is tan A. For B, the opposite and the adjacent side trade places.']] : [[third / z, `That is ${f} B. The side of ${t} is ${TRIG[f][0]} for A, but ${up} for B.`], [z / t, 'That is upside down. The hypotenuse goes on the bottom.']]),
        tip: 'Draw the triangle. The side across from A is next to B.', how: `For A, the side of ${t} is ${TRIG[f][0]}. For B, it is ${TRIG[f][0] === 'opposite' ? 'adjacent' : 'opposite'}. ${g} B is ${up} divided by ${down}: ${F(forB[up], forB[down])}.`,
        steps: [
          { say: `${f} is ${TRIG[f][0]} divided by ${TRIG[f][1]}. So the side ${spot(TRIG[f][0], 'A')} can be ${t}, and the ${TRIG[f][1] === 'hypotenuse' ? 'hypotenuse' : 'adjacent side'} ${b}.`, line: `${f} A = ${F(t, b)}` },
          { say: `Now look from B. The side ${TRIG[f][0] === 'opposite' ? 'across from A is next to B' : 'next to A is across from B'}. So ${t} is ${TRIG[f][0] === 'opposite' ? 'adjacent' : 'opposite'} for B.${g === 'tan' ? ` And ${b} is opposite.` : ' The hypotenuse stays the same.'}`, line: `${g} B = ${F(up, down)}` },
          { say: 'Put in the numbers.', line: `${g} B = <b>${F(forB[up], forB[down])}</b>` },
        ],
      };
    },
    () => {
      const [w, high] = shuffle(pick(TRIPLES).slice(0, 2)), z = Math.hypot(w, high), len = { opposite: high, adjacent: w, hypotenuse: z }, f = pick(FUNCTIONS), [up, down] = TRIG[f], first = `${f} θ = ?`, words = (t: Side, b: Side) => `${f} θ = ${t} ÷ ${b}`;
      const other = f === 'cos' ? 'sin' : f === 'sin' ? 'cos' : 'sin', [t, b] = TRIG[other], low: Side = f === 'tan' ? 'hypotenuse' : f === 'sin' ? 'adjacent' : 'opposite';
      const [lines, at, why] = pick<Slip>([
        [[first, words(down, up), `${f} θ = ${F(len[down], len[up])}`], 1, `It is upside down. ${f} is ${up} divided by ${down}.`],
        [[first, words(t, b), `${f} θ = ${F(len[t], len[b])}`], 1, `That is ${other} θ. ${f} is ${up} divided by ${down}.`],
        [[first, words(up, down), `${f} θ = ${F(len[up], len[low])}`], 2, `The ${down === 'hypotenuse' ? down : `${down} side`} is ${len[down]}. So ${len[down]} goes on the bottom.`],
      ]);
      return { kind: 'mistake', q: `Someone looks for ${f} θ. ${WHICH}`, pic: corner(w, high, { bottom: `${w}`, side: `${high}`, long: `${z}`, left: i('θ') }), lines, a: at, why, how: `${f} θ is ${up} divided by ${down}. That is ${F(len[up], len[down])}.`, steps: trigSteps(f, len) };
    },
  ],
  inscr: [
    () => {
      const k = rnd(20, 85);
      return {
        q: `An inscribed angle cuts off an arc of ${2 * k}°. What is the angle?`, a: k, unit: '°',
        miss: [[4 * k, 'That is twice the arc. The angle is half of the arc.'], [2 * k, 'That is the arc. The angle is half of it.'], [360 - 2 * k, 'That is the rest of the circle. The angle is half of the arc that it cuts off.']],
        tip: 'The angle is half of the arc.', how: `The angle is half of the arc: ${2 * k} ÷ 2 = ${k}.`,
        steps: [{ say: 'An inscribed angle has its tip on the circle. It is half of the arc that it cuts off.', line: 'angle = arc ÷ 2' }, { say: `The arc is ${2 * k}°.`, line: `${2 * k} ÷ 2 = <b>${k}°</b>` }],
      };
    },
    () => {
      const k = rnd(25, 80);
      return {
        q: 'How big is the blue arc?', pic: onArc(2 * k, [[pick([75, 90, 105]), `${k}°`]], { arc: '?' }), a: 2 * k, unit: '°',
        miss: [[k / 2, 'The angle is half of the arc. So the arc is bigger than the angle.'], [k, 'That is the angle. The arc is twice as big.'], [180 - k, `The arc is twice the angle. Multiply ${k} by 2.`]],
        tip: 'The tip of the angle is on the circle. The angle is half of the arc. So the arc is twice as big.', how: `The arc is twice as big as the angle: 2 × ${k} = ${2 * k}.`,
        steps: [{ say: 'The tip of the angle is on the circle. So the angle is half of the blue arc, and the arc is twice the angle.', line: 'arc = 2 × angle' }, { say: `The angle is ${k}°.`, line: `2 × ${k} = <b>${2 * k}°</b>` }],
      };
    },
    () => {
      const k = rnd(24, 66), a = 90 - k;
      return {
        q: 'AB is a diameter. How big is the angle at B?', pic: halfRound(k, `${k}°`, '?'), a, unit: '°',
        miss: slips(a, [[180 - k, `That is what the angles at B and C make together. How big is the angle at C?`], [90, 'That is the angle at C. The three angles make 180°.'], [k, 'The angles at A and B are only equal when C is right in the middle.'], [2 * k, 'That is the arc from B to C. The angle at B cuts off the arc from A to C.']]),
        tip: 'Start with the angle at C. It cuts off half of the circle.', how: `The angle at C is half of 180°, so it is 90°. 180 − 90 − ${k} = ${a}.`,
        steps: [
          { say: 'A diameter cuts the circle in half. So the angle at C cuts off an arc of 180°. It is half of that.', line: '180 ÷ 2 = <b>90°</b>' },
          { say: 'The three angles make 180°. Take away the 90° at C.', line: '180 − 90 = <b>90</b>' },
          { say: `Take away the ${k}° at A. The rest is the angle at B.`, line: `90 − ${k} = <b>${a}°</b>` },
        ],
      };
    },
    () => {
      const k = rnd(28, 70), twins = rnd(0, 1) === 1;
      return twins ? {
        q: 'How big is the angle with the question mark?', pic: onArc(2 * k, [[118, `${k}°`], [62, '?']]), a: k, unit: '°',
        miss: [[2 * k, 'That is the arc at the bottom. The angle is half of it.'], [k / 2, 'The arc is twice the known angle, and the other angle is half of that arc.'], [180 - k, 'These two angles do not make 180°. They both cut off the arc at the bottom.']],
        tip: 'Both angles cut off the same arc, the blue one. How big is that arc?', how: `Both angles are half of the blue arc. The arc is ${2 * k}°, so the other angle is ${k}° too.`,
        steps: [
          { say: `The known angle is half of the blue arc. So the arc is twice ${k}°.`, line: `2 × ${k} = <b>${2 * k}°</b>` },
          { say: 'The other angle cuts off the same arc. So it is half of it too.', line: `${2 * k} ÷ 2 = <b>${k}°</b>` },
        ],
      } : {
        q: 'How big is the angle at the top?', pic: onArc(2 * k, [[90, '?']], { middle: `${2 * k}°` }), a: k, unit: '°',
        miss: slips(k, [[2 * k, 'That is the angle at the center. The angle at the top is smaller.'], [4 * k, 'The angle at the top is smaller than the one at the center. So take half.'], [180 - 2 * k, 'These two angles do not make 180°. The angle at the top is half of the one at the center.']]),
        tip: 'The arc is as big as the angle at the center.', how: `The blue arc is ${2 * k}°, as big as the angle at the center. The angle at the top is half of it: ${2 * k} ÷ 2 = ${k}.`,
        steps: [
          { say: 'The arc is as big as the angle at the center.', line: `arc = <b>${2 * k}°</b>` },
          { say: 'The angle at the top has its tip on the circle. So it is half of the arc.', line: `${2 * k} ÷ 2 = <b>${k}°</b>` },
        ],
      };
    },
    () => {
      let p: number, q: number, r: number; do { p = 2 * rnd(40, 75); q = 2 * rnd(40, 75); r = 360 - p - q; } while (r < 80 || r > 150 || new Set([p, q, r]).size < 3);
      const asked = rnd(0, 2), arcs = [p, q, r], far = arcs[(asked + 1) % 3], known = [arcs[asked], arcs[(asked + 2) % 3]], given = rnd(0, 1) === 1, at = 'ABC'[asked], ask = ['BC', 'CA', 'AB'][asked];
      return {
        q: `How big is the angle at ${at}?`, pic: threeArcs(arcs, asked, given), a: far / 2, unit: '°',
        miss: slips(far / 2, [[far, `That is the arc from ${ask[0]} to ${ask[1]}. The angle is half of it.`], [known[0] / 2, `The angle at ${at} cuts off the arc across from it, from ${ask[0]} to ${ask[1]}.`], [known[1] / 2, `The angle at ${at} cuts off the arc across from it, from ${ask[0]} to ${ask[1]}.`]]),
        tip: `Which arc is across from ${at}? The angle is half of it.`, how: given ? `The arc from ${ask[0]} to ${ask[1]} is 360 − ${known[0]} − ${known[1]} = ${far}. The angle is half of it: ${far / 2}.` : `The angle at ${at} cuts off the arc from ${ask[0]} to ${ask[1]}, ${far}°. Half of it is ${far / 2}°.`,
        steps: [
          { say: `The angle at ${at} cuts off the arc across from it, from ${ask[0]} to ${ask[1]}.`, line: `angle at ${at} = arc ${ask} ÷ 2` },
          ...given ? [{ say: 'The three arcs make the full circle, 360°. Add the two that you know.', line: `${known[0]} + ${known[1]} = <b>${known[0] + known[1]}</b>` }, { say: 'The rest is the arc that you need.', line: `360 − ${known[0] + known[1]} = <b>${far}</b>` }] : [],
          { say: `Take half of the arc.`, line: `${far} ÷ 2 = <b>${far / 2}°</b>` },
        ],
      };
    },
    () => {
      const k = rnd(25, 80), rest = 360 - 2 * k, steps: Stop[] = [{ say: 'The inscribed angle is half of the arc that it cuts off.', line: `${2 * k} ÷ 2 = <b>${k}°</b>` }];
      const [lines, at, why, how, own] = pick<Worked>([
        [[`arc: ${2 * k}°`, 'angle = 2 × arc', `angle: 2 × ${2 * k} = ${4 * k}°`], 1, 'The inscribed angle is half of the arc, not twice the arc.', `${2 * k} ÷ 2 = ${k}.`, steps],
        [[`angle: ${k}°`, 'arc = angle ÷ 2', `arc: ${k} ÷ 2 = ${k / 2}°`], 1, 'The angle is half of the arc. So the arc is twice the angle.', `2 × ${k} = ${2 * k}.`, [{ say: 'The angle is half of the arc. So the arc is twice the angle.', line: `2 × ${k} = <b>${2 * k}°</b>` }]],
        [[`rest of the circle: ${rest}°`, `arc: 360 − ${rest} = ${2 * k}°`, `angle = arc = ${2 * k}°`], 2, 'The angle at the center is as big as the arc. An inscribed angle is only half of it.', `360 − ${rest} = ${2 * k}, and ${2 * k} ÷ 2 = ${k}.`, [{ say: 'A full circle is 360°. Take away the rest to get the arc.', line: `360 − ${rest} = <b>${2 * k}</b>` }, ...steps]],
      ]);
      return { kind: 'mistake', q: `Someone works with an inscribed angle and its arc. ${WHICH}`, lines, a: at, why, how, steps: own };
    },
  ],
  sector: [
    () => {
      let s: ReturnType<typeof cut>; do s = cut(true); while (s.part === s.other);
      const { A, p, w, r, all, part, other } = s;
      return {
        q: `A sector has an angle of ${A}° and a radius of ${r}. What is its area?`, a: part, unit: 'π',
        miss: slips(part, [[all, 'That is the whole circle. You need only a part of it.'], ...Number.isInteger(other) ? [[other, 'That is the length of the arc. For the area, start with π × radius × radius.'] satisfies [number, Html]] : [], ...p > 1 ? [[all / w, `That is one of ${w} equal parts. The sector has ${p} of them.`] satisfies [number, Html]] : []]),
        tip: `First find the whole area. Then see which part of 360° the angle is.`, how: `The whole area is π × ${r} × ${r} = ${all}π. The sector is ${F(p, w)} of it: ${part}π.`, steps: [partStep(A, p, w), ...shareSteps(true, s)],
      };
    },
    () => {
      let s: ReturnType<typeof cut>; do s = cut(false); while (s.part === s.other);
      const { A, p, w, r, all, part, other } = s;
      return {
        q: 'How long is the orange arc?', pic: slice(A, { angle: `${A}°`, radius: `${r}`, arc: '?' }), a: part, unit: 'π',
        miss: slips(part, [[all, 'That is the whole way around. The arc is only a part of it.'], ...Number.isInteger(other) ? [[other, 'That is the area of the slice. For the arc, start with 2 × π × radius.'] satisfies [number, Html]] : [], [r / w * p, 'The way around is 2 × π × radius. The 2 is missing.'], ...p > 1 ? [[all / w, `That is one of ${w} equal parts. The arc has ${p} of them.`] satisfies [number, Html]] : []]).filter(([n]) => Number.isInteger(2 * n)),
        tip: 'First find the whole way around: 2 × π × radius. Then see which part of 360° the angle is.', how: `The whole way around is 2 × π × ${r} = ${all}π. The arc is ${F(p, w)} of it: ${part}π.`, steps: [partStep(A, p, w), ...shareSteps(false, s)],
      };
    },
    () => {
      const { A, w, r, all, part } = cut(true, true);
      return {
        q: `The circle has a radius of ${r}. What is the angle of this slice?`, pic: slice(A, { angle: '?', radius: `${r}`, area: `${part}π` }), a: A, unit: '°',
        miss: slips(A, [[w, `That is how many of these slices fill the circle. They share 360°.`], [180 / w, 'A full circle has 360°, not 180°.']]),
        tip: `The slice has an area of ${part}π. How big is the whole circle?`, how: `The whole circle is ${all}π. That is ${w} times ${part}π, so ${w} of these slices fill it. 360 ÷ ${w} = ${A}.`,
        steps: [
          { say: 'Find the area of the whole circle. It is π × radius × radius.', line: `π × ${r} × ${r} = <b>${all}π</b>` },
          { say: `The slice is ${part}π. How many of these slices fill the circle?`, line: `${F(`${all}π`, `${part}π`)} = <b>${w}</b>` },
          { say: `${w} equal slices share the 360°.`, line: `360 ÷ ${w} = <b>${A}°</b>` },
        ],
      };
    },
    () => {
      if (rnd(0, 1)) {
        let s: ReturnType<typeof cut>; do s = cut(true, true); while (s.w < 4 || s.w > 10 || s.r < 6 || s.part === s.other);
        const { A, p, w, r, all, part, other } = s;
        return {
          q: `A round pizza has a radius of ${r} inches. It is cut into equal slices, and each slice has an angle of ${A}°. What is the area of one slice?`, a: part, unit: 'π in²',
          miss: slips(part, [[all, 'That is the whole pizza. You need one slice.'], ...Number.isInteger(other) ? [[other, 'That is the length of the crust of one slice. For the area, start with π × radius × radius.'] satisfies [number, Html]] : []]),
          tip: 'How many slices does the pizza have?', how: `The whole pizza is π × ${r} × ${r} = ${all}π. It has ${w} slices, and ${all}π ÷ ${w} = ${part}π.`, steps: [partStep(A, p, w), ...shareSteps(true, s, ' in²')],
        };
      }
      let r: number, w: number; do { r = rnd(3, 15); w = pick([12, 6, 4, 3, 2]); } while (2 * r % w || 2 * r === w);
      const time = 60 / w, all = 2 * r, part = all / w;
      return {
        q: `The minute hand of a clock is ${r} cm long. How far does its tip move in ${time} minutes?`, a: part, unit: 'π cm',
        miss: slips(part, [[all, 'That is a full hour. Then the tip goes all the way around.'], ...r * r % w ? [] : [[r * r / w, 'That is the area that the hand passes over. For the way of the tip, start with 2 × π × radius.'] satisfies [number, Html]], [r / w, 'The way around is 2 × π × radius. The 2 is missing.']]).filter(([n]) => Number.isInteger(4 * n)),
        tip: 'In 60 minutes the tip goes around once. How far is that?', how: `In 60 minutes the tip moves 2 × π × ${r} = ${all}π. ${time} minutes are ${F(1, w)} of that: ${part}π.`,
        steps: [
          { say: 'In 60 minutes the tip goes around once. Which part of that is this?', line: `${F(time, 60)} = <b>${F(1, w)}</b>` },
          { say: 'Find the whole way around. It is 2 × π × radius.', line: `2 × π × ${r} = <b>${all}π</b>` },
          { say: `Take one of ${w} equal parts.`, line: `${all}π ÷ ${w} = <b>${part}π cm</b>` },
        ],
      };
    },
    () => {
      const area = rnd(0, 1) === 1; let s: ReturnType<typeof cut>; do s = cut(area, true); while (s.part === s.other || !Number.isInteger(s.other) || s.w === 2);
      const { A, p, w, r, all, part, other } = s, what = area ? 'area' : 'arc', first = `angle ${A}°, radius ${r}`, frac = `part: ${F(A, 360)} = ${F(1, w)}`, line = area ? `π × ${r} × ${r} = ${all}π` : `2 × π × ${r} = ${all}π`, no = area ? `2 × π × ${r} = ${2 * r}π` : `π × ${r} × ${r} = ${r * r}π`;
      const [lines, at, why] = pick<Slip>([
        [[first, frac, `whole: ${no}`, `${what}: ${area ? 2 * r : r * r}π ÷ ${w} = ${other}π`], 2, area ? 'That is the way around the circle. The area is π × radius × radius.' : 'That is the area of the circle. The way around is 2 × π × radius.'],
        [[first, frac, `whole: ${line}`, `${what}: ${all}π × ${w} = ${all * w}π`], 3, `The slice is smaller than the circle. So divide by ${w}.`],
        [[first, `part: ${F(A, 180)} = ${F(2 / gcd(2, w), w / gcd(2, w))}`, `whole: ${line}`, `${what}: ${2 * part}π`], 1, 'A full circle has 360°, not 180°.'],
      ]);
      return { kind: 'mistake', q: `Someone looks for the ${area ? 'area of a sector' : 'length of an arc'}. ${WHICH}`, lines, a: at, why, how: `The whole is ${all}π, and the slice is ${F(1, w)} of the circle. ${all}π ÷ ${w} = ${part}π.`, steps: [partStep(A, p, w), ...shareSteps(area, s)] };
    },
  ],
  circeq: [
    () => {
      const p = nonzero(-9, 9), q = nonzero(-9, 9), r = rnd(2, 12), [v, at, letter] = pick([[x, p, h], [y, q, i('k')]] as const);
      return {
        q: `A circle has the equation<br>${circleEq(p, q, r * r)}.<br>What is the ${nb(`${v}-coordinate`)} of its center?`, a: at,
        miss: slips(at, [[-at, `Look at the sign again. The rule is ${v} minus ${letter}.`], [v === x ? q : p, `That is the ${v === x ? y : x}. Look at the part with ${v}.`]]),
        tip: `Look at the part with ${v}. The rule is ${v} minus ${letter}.`, how: at > 0 ? `The part with ${v} is ${v} − ${at}. So the center is at ${v} = ${at}.` : `${v} + ${-at} is the same as ${v} − (${neg(at)}). So the center is at ${v} = ${neg(at)}.`,
        steps: [{ say: `Look at the part with ${v}. The rule there is ${v} − ${letter}.`, line: `(${v} ${sg(-at)})²` }, { ...centerStep(v, at), clear: true }],
      };
    },
    () => {
      const p = nonzero(-9, 9), q = nonzero(-9, 9), r = rnd(3, 12), wide = rnd(0, 1) === 1;
      return {
        q: `A circle has the equation<br>${circleEq(p, q, r * r)}.<br>What is its ${wide ? 'diameter' : 'radius'}?`, a: wide ? 2 * r : r,
        miss: slips(wide ? 2 * r : r, [[r * r, 'That is the radius times itself. Now take the square root.'], wide ? [r, 'That is the radius. The diameter goes all the way across, so it is 2 times that.'] : [2 * r, 'That is the diameter, all the way across. The radius is half of it.'], ...r % 2 || r === 4 ? [] : [[r * r / 2, `The number on the right is the radius times itself. So take the square root of ${r * r}, not half.`] satisfies [number, Html]]]),
        tip: 'The number on the right is the radius times itself.', how: `The number on the right is the radius times itself. √${r * r} = ${r}${wide ? `, and the diameter is 2 × ${r} = ${2 * r}` : ''}.`,
        steps: [
          { say: `The number on the right is the radius times itself. Which number times itself is ${r * r}?`, line: `? × ? = ${r * r}` },
          { say: `Take the square root. ${r} × ${r} is ${r * r}, so the radius is ${r}.`, line: `√${r * r} = <b>${r}</b>` },
          ...wide ? [{ say: 'The diameter goes all the way across. It is 2 times the radius.', line: `2 × ${r} = <b>${2 * r}</b>` }] : [],
        ],
      };
    },
    () => {
      const p = nonzero(-9, 9); let q: number; do q = nonzero(-9, 9); while (Math.abs(q) === Math.abs(p)); const r = rnd(3, 10);
      return {
        q: `Which equation fits a circle with the center ${point(p, q)} and a radius of ${r}?`,
        ...choose(circleEq(p, q, r * r), [
          [circleEq(-p, -q, r * r), `The signs are the wrong way around. It is ${x} minus ${neg(p)}, and ${y} minus ${neg(q)}.`],
          [circleEq(p, q, r), `On the right is the radius times itself. That is ${r} × ${r}.`],
          [circleEq(q, p, r * r), `${x} and ${y} have changed places. ${neg(p)} is the ${x} of the center, so it goes with ${x}.`],
        ]),
        how: `Take the center away from ${x} and ${y}. On the right is ${r} × ${r} = ${r * r}: ${circleEq(p, q, r * r)}.`,
        steps: [
          { say: `The first part is ${x} minus the ${x} of the center.`, line: p > 0 ? `${x} − <b>${p}</b>` : `${x} − (${neg(p)}) = <b>${x} + ${-p}</b>` },
          { say: `The second part is ${y} minus the ${y} of the center.`, line: q > 0 ? `${y} − <b>${q}</b>` : `${y} − (${neg(q)}) = <b>${y} + ${-q}</b>` },
          { say: 'On the right is the radius squared.', line: `${r} × ${r} = <b>${r * r}</b>` },
          { say: 'Square both parts and put it together.', line: circleEq(p, q, r * r), clear: true },
        ],
      };
    },
    () => {
      let p: number, q: number, r: number; do { p = nonzero(-4, 4); q = nonzero(-4, 4); r = rnd(2, 5); } while (Math.abs(p) + r > 6 || Math.abs(q) + r > 6);
      return {
        q: `This circle has the equation<br>${circleEq(p, q, '?')}<small>Which number is missing?</small>`, pic: circleOn(p, q, r), a: r * r,
        miss: [[r, 'That is the radius. The equation has the radius times itself.'], ...r === 2 ? [] : [[2 * r, `That is the diameter. The equation has the radius times itself, ${r} × ${r}.`] satisfies [number, Html]]],
        tip: 'Count how far it is from the center to the edge.', how: `From the center to the edge it is ${r}. The number on the right is ${r} × ${r} = ${r * r}.`,
        steps: [{ say: 'The center is marked. Count the squares from there to the edge. That is the radius.', line: `radius = <b>${r}</b>` }, { say: 'The number on the right is the radius times itself.', line: `${r} × ${r} = <b>${r * r}</b>` }],
      };
    },
    () => {
      const p = nonzero(-5, 5), q = nonzero(-5, 5), [s, t, r] = pick([[3, 4, 5], [6, 8, 10]]), option = ([dx, dy]: [number, number]): Option => {
        const sum = dx * dx + dy * dy;
        return [point(p + dx, q + dy), `${x} ${sg(-p)} is ${neg(dx)}, and ${y} ${sg(-q)} is ${neg(dy)}. The squares make ${sum}${sum === r * r ? ', and that fits' : `, not ${r * r}`}.`, `${dx * dx} + ${dy * dy} = ${sum}`];
      };
      const turn = (n: number) => pick([n, -n]);
      return {
        kind: 'all', q: `Which points are on the circle<br>${circleEq(p, q, r * r)}?`, how: `Put the numbers of the point in for ${x} and ${y}. The left side has to make ${r * r}.`,
        ...sift(([[turn(s), turn(t)], [turn(t), turn(s)], [turn(r), 0], [0, turn(r)]] as [number, number][]).map(option), ([[turn(s), turn(s)], [turn(t), turn(t)], [turn(r), turn(r)], [turn(s), turn(s + 1 === t ? t + 1 : t - 1)], [0, turn(t)]] as [number, number][]).map(option)),
      };
    },
    () => {
      const p = rnd(2, 9), r = rnd(3, 10); let q: number; do q = rnd(1, 9); while (q === p);
      const eq = circleEq(p, -q, r * r), good = `center: ${point(p, -q)}`;
      const [lines, at, why] = pick<Slip>([
        [[eq, `center: ${point(-p, q)}`, `radius: √${r * r} = ${r}`], 1, `The rule has ${x} minus the center. ${x} − ${p} means ${x} = ${p}, and ${y} + ${q} means ${y} = −${q}.`],
        [[eq, `center: ${point(p, q)}`, `radius: √${r * r} = ${r}`], 1, `${y} + ${q} is ${y} − (−${q}). So the center is at ${y} = −${q}.`],
        [[eq, good, `radius: ${r * r}`], 2, `${r * r} is the radius times itself. The radius is √${r * r}.`],
        ...r % 2 ? [] : [[[eq, good, `radius: ${r * r} ÷ 2 = ${r * r / 2}`], 2, `${r * r} is the radius times itself. So take the square root, not half.`] satisfies Slip],
      ]);
      return { kind: 'mistake', q: `Someone reads the equation of a circle. ${WHICH}`, lines, a: at, why, how: `The center is ${point(p, -q)}, and the radius is √${r * r} = ${r}.`, steps: [centerStep(x, p), centerStep(y, -q), { say: 'The number on the right is the radius times itself. Take the square root.', line: `√${r * r} = <b>${r}</b>` }] };
    },
  ],
  scale3: [
    () => {
      const k = rnd(2, 4), V = pick([2, 3, 4, 5, 6, 7, 8, 9, 10].filter(t => t !== k && t !== k * k)), a = V * k ** 3;
      return {
        q: `A solid has volume ${V}. Every length is made ${k} times as long. What is the new volume?`, a,
        miss: [[V * k, 'That is only for one direction. Length, width and height all grow.'], [V * k * k, 'That is only for two directions. Length, width and height all grow.'], [k ** 3, 'That is how many times as big it gets. Now multiply the old volume by it.']],
        tip: `Three directions grow. So multiply by ${k} three times.`, how: `${X(k, 3)} = ${k} × ${k} × ${k} = ${k ** 3}. The volume is ${k ** 3} times as big: ${V} × ${k ** 3} = ${a}.`, steps: growSteps(V, k),
      };
    },
    () => {
      const k = pick([2, 3, 4, 5, 10]), V = k > 4 ? rnd(2, 4) : rnd(2, 9), all = V * k ** 3;
      return {
        q: `A solid has a volume of ${V} cm³. A bigger one has the same shape and a volume of ${c(all)} cm³. How many times as tall is it?`, a: k,
        miss: slips(k, [[k ** 3, 'That is for the volume. It comes from three directions, so each length grows less.'], ...k ** 3 % 3 ? [] : [[k ** 3 / 3, `Don’t divide by 3. Which number used three times as a factor makes ${k ** 3}?`] satisfies [number, Html]], [k * k, `Check it: ${k * k} × ${k * k} × ${k * k} is ${c(k ** 6)}, not ${c(k ** 3)}.`]]),
        tip: 'First find how many times as big the volume is.', how: `${c(all)} ÷ ${V} = ${c(k ** 3)}. ${k} × ${k} × ${k} = ${c(k ** 3)}, so it is ${k} times as tall.`,
        steps: [
          { say: 'How many times as big is the volume? Divide.', line: `${c(all)} ÷ ${V} = <b>${c(k ** 3)}</b>` },
          { say: `Three directions grow by the same number. Which number used three times makes ${c(k ** 3)}? It is ${k}.`, line: `<b>${k}</b> × ${k} × ${k} = ${c(k ** 3)}` },
        ],
      };
    },
    () => {
      const k = pick([2, 2, 3, 3, 4, 10]), V = rnd(2, k > 3 ? 5 : 9), all = V * k ** 3, bigger = rnd(0, 1) === 1;
      const [small, big, stuff, unit] = pick([['A small box', 'A big box', 'rice', 'cups'], ['A small statue', 'A big statue', 'clay', 'kg'], ['A small vase', 'A big vase', 'water', 'liters'], ['A small candle', 'A big candle', 'wax', 'grams']]), verb = stuff === 'clay' || stuff === 'wax' ? 'needs' : 'holds', times = `It is ${k} times as long, ${k} times as wide and ${k} times as high.`;
      return bigger ? {
        q: `${small} ${verb} ${V} ${unit} of ${stuff}. ${big} has the same shape. ${times} How much ${stuff} ${verb === 'needs' ? 'does it need' : 'does it hold'}?`, a: all, unit,
        miss: slips(all, [[V * k, 'That is only for one direction. It is longer, wider and higher.'], [V * k * k, 'That is only for two directions. It is longer, wider and higher.'], [V * 3 * k, `Don’t add the three directions. Multiply by ${k} three times.`]]),
        tip: `Three directions grow. So multiply by ${k} three times.`, how: `${k} × ${k} × ${k} = ${c(k ** 3)}, and ${V} × ${c(k ** 3)} = ${c(all)}.`, steps: growSteps(V, k, ` ${unit}`),
      } : {
        q: `${big} ${verb} ${c(all)} ${unit} of ${stuff}. A small copy has the same shape. The big one is ${k} times as long, ${k} times as wide and ${k} times as high. How much ${stuff} does the small one ${verb === 'needs' ? 'need' : 'hold'}?`, a: V, unit,
        miss: slips(V, [[V * k * k, 'That is only for one direction. Length, width and height all get smaller.'], [V * k, 'That is only for two directions. Length, width and height all get smaller.'], [all * k ** 3, `The small copy ${verb} less. So divide.`]]),
        tip: `Three directions get smaller. So divide by ${k} three times.`, how: `${k} × ${k} × ${k} = ${c(k ** 3)}. So the small one has ${c(all)} ÷ ${c(k ** 3)} = ${V}.`,
        steps: [...cubeSteps(k), { say: `The small one is that many times smaller. So divide ${c(all)} by ${c(k ** 3)}.`, line: `${c(all)} ÷ ${c(k ** 3)} = <b>${V} ${unit}</b>`, clear: true }],
      };
    },
    () => {
      const k = pick([2, 3, 4, 5, 10]), cube = c(k ** 3), square = c(k * k);
      return {
        kind: 'all', q: `Every length of a box is made ${k} times as long. What is true?`, how: `A length grows ${k} times, an area grows ${k} × ${k} = ${square} times, and the volume grows ${k} × ${k} × ${k} = ${cube} times.`,
        ...sift([
          [`the volume is ${cube} times as big`, 'Three directions grow.', `${k} × ${k} × ${k} = ${cube}`],
          [`${cube} of the old boxes fill the new one`, `${k} fit along each of the three directions.`, `${k} × ${k} × ${k} = ${cube}`],
          [`the front of the box has ${square} times the area`, 'An area has two directions, and both grow.', `${k} × ${k} = ${square}`],
        ], [
          [`the volume is ${k} times as big`, `That is only for one direction. The volume is ${cube} times as big.`, `${k} × ${k} × ${k} = ${cube}`],
          [`the volume is ${square} times as big`, `That is only for two directions. The volume is ${cube} times as big.`, `${k} × ${k} × ${k} = ${cube}`],
          ...k === 3 ? [] : [[`the volume is ${3 * k} times as big`, `Multiply the three directions, don’t add them. The volume is ${cube} times as big.`, `${k} × ${k} × ${k} = ${cube}`] satisfies Option],
          [`the front of the box has ${cube} times the area`, `An area has only two directions. It is ${square} times as big.`, `${k} × ${k} = ${square}`],
        ]),
      };
    },
    () => {
      const k = pick([2, 3, 4, 5]), V = pick([4, 5, 6, 7, 8, 10]), first = `volume ${V}, lengths × ${k}`, cube = `${X(k, 3)} = ${k ** 3}`;
      const [lines, at, why] = pick<Slip>([
        [[first, `the volume grows ${k} times`, `${V} × ${k} = ${V * k}`], 1, `Length, width and height all grow. So the volume grows ${k} × ${k} × ${k} times.`],
        [[first, `the volume grows ${X(k, 2)} times`, `${X(k, 2)} = ${k * k}`, `${V} × ${k * k} = ${V * k * k}`], 1, `${X(k, 2)} is for an area. A volume has three directions, so it is ${X(k, 3)}.`],
        [[first, `the volume grows ${X(k, 3)} times`, `${X(k, 3)} = ${k} × 3 = ${3 * k}`, `${V} × ${3 * k} = ${V * 3 * k}`], 2, `${X(k, 3)} means ${k} × ${k} × ${k}. That is ${k ** 3}.`],
        [[first, `the volume grows ${X(k, 3)} times`, cube, `${V} + ${k ** 3} = ${V + k ** 3}`], 3, `The volume grows ${k ** 3} times. So multiply ${V} by ${k ** 3}.`],
      ]);
      return { kind: 'mistake', q: `Every length of a solid is made ${k} times as long. Someone finds the new volume. ${WHICH}`, lines, a: at, why, how: `${cube}, and ${V} × ${k ** 3} = ${c(V * k ** 3)}.`, steps: growSteps(V, k) };
    },
  ],
  triineq: [
    () => {
      const good = fitting(), bad = different(failing, 3), named = new Map([good, ...bad].map(s => [joined(s), s])), [right, ...wrong] = [...named.keys()], picked = choose(right, wrong.map(s => [s, verdict(named.get(s) ?? good)]));
      return { q: 'Which side lengths make a triangle?', ...picked, how: verdict(good), steps: [...picked.choices.filter(s => s !== picked.a), picked.a].map(s => testStep(named.get(s) ?? good, s)) };
    },
    () => {
      const option = (s: Sides): Option => { const name = joined(s), { say, line = '' } = testStep(s, name); return [name, say, line]; };
      return {
        kind: 'all', q: 'Which side lengths make a triangle?', how: 'Add the two shorter sides. They have to be more than the longest side.',
        ...sift(different(fitting, 3).map(option), different(failing, 4).map(option)),
      };
    },
    () => {
      let p: number, q: number; do { p = rnd(3, 12); q = rnd(4, 15); } while (p >= q || q - p < 2);
      const most = rnd(0, 1) === 1, a = most ? p + q - 1 : q - p + 1;
      return {
        q: `Two sides of a triangle are ${p} cm and ${q} cm. The third side is a whole number of centimeters. What is the ${most ? 'longest' : 'shortest'} it can be?`, a, unit: 'cm',
        miss: slips(a, most ? [[p + q, `With ${p + q} cm, the other two sides lie flat on it. It has to be shorter.`], [q, 'The third side can be longer than this one. When do the other two not reach anymore?'], [q - 1, `The third side can be the longest one. It has to be shorter than ${p} + ${q}.`]]
          : [[q - p, `${p} + ${q - p} is ${q}. Then the two sides lie flat on the long one. It has to be longer.`], [1, `${p} + 1 is ${p + 1}. That is too short to reach over the ${q} cm.`], [p, 'It can be shorter than that. When do the two short sides not reach anymore?']]),
        tip: most ? `The third side has to be shorter than the other two together. How long are ${p} cm and ${q} cm together?` : `The two shorter sides have to be more than ${q} cm together. ${p} cm is one of them.`,
        how: most ? `${p} + ${q} = ${p + q}. The third side has to be shorter than that, so it is ${a} cm at most.` : `${q} − ${p} = ${q - p}. The third side has to be longer than that, so it is at least ${a} cm.`,
        steps: most ? [
          { say: 'Think of the third side as the longest one. The other two have to be more than it.', line: `${p} + ${q} = <b>${p + q}</b>` },
          { say: `So the third side is shorter than ${p + q}. The next smaller whole number is ${a}.`, line: `${p + q} − 1 = <b>${a} cm</b>` },
        ] : [
          { say: `Think of ${q} cm as the longest side. How much is missing from ${p} to ${q}?`, line: `${q} − ${p} = <b>${q - p}</b>` },
          { say: `The third side has to be longer than ${q - p}. The next bigger whole number is ${a}.`, line: `${q - p} + 1 = <b>${a} cm</b>` },
        ],
      };
    },
    () => {
      const p = 5 * rnd(3, 8), q = p + 5 * rnd(3, 7), low = q - p, high = p + q, right = low + 5 * rnd(1, (high - low) / 5 - 1), wrong: [Html, Html][] = [
        [`${low} cm`, `${p} + ${low} = ${q}. That is as long as the longest one, so the two lie flat on it.`],
        [`${low - 5} cm`, `${p} + ${low - 5} = ${q - 5}. That is less than ${q}, so there is a gap.`],
        [`${high + 5} cm`, `${p} + ${q} = ${high}. That is less than ${high + 5}, so there is a gap.`],
      ], what = pick(['Three sticks make a triangle.', 'Someone builds a triangle from three wooden bars.', 'Three metal pipes make the frame of a triangle.']);
      return {
        q: `${what} Two of them are ${p} cm and ${q} cm long. How long can the third one be?`, ...choose(`${right} cm`, wrong),
        how: `It has to be longer than ${q} − ${p} = ${low} and shorter than ${p} + ${q} = ${high}. Only ${right} cm fits.`,
        steps: [
          { say: `The third one can’t be too short. With ${p} it has to be more than ${q}.`, line: `${q} − ${p} = <b>${low}</b>` },
          { say: `So it is longer than ${low} cm. It can’t be too long, either. The other two have to be more than it.`, line: `${p} + ${q} = <b>${high}</b>` },
          { say: `So it is between ${low} cm and ${high} cm. Only ${right} cm fits.`, line: `${low} &lt; <b>${right}</b> &lt; ${high}` },
        ],
      };
    },
    () => {
      let p: number, q: number; do { p = rnd(3, 8); q = rnd(4, 11); } while (p >= q);
      const far = p + q + rnd(1, 3), flat = p + q, near = p + q - rnd(1, 2), sides = (l: number) => `sides ${p}, ${q} and ${l}`;
      const [lines, at, why, how, steps] = pick<Worked>([
        [[sides(far), `${q} + ${far} = ${q + far}`, `${q + far} is more than ${p}`, 'So it is a triangle'], 1, `Add the two shorter sides, ${p} and ${q}. They have to reach over the longest one.`, `${p} + ${q} = ${flat}. That is less than ${far}, so it is not a triangle.`, [testStep([p, q, far])]],
        [[sides(flat), `${p} + ${q} = ${flat}`, `${flat} is as long as ${flat}`, 'So it is a triangle'], 3, `With exactly ${flat}, the two sides lie flat on the longest one. They have to be more.`, `${p} + ${q} = ${flat}. That is not more than ${flat}, so it is not a triangle.`, [testStep([p, q, flat])]],
        [[sides(near), `${p} + ${q} = ${flat}`, `${flat} is not ${near}`, 'So it is not a triangle'], 3, `They don’t have to be the same. ${flat} is more than ${near}, so the two sides meet above the longest one.`, `${p} + ${q} = ${flat}. That is more than ${near}, so it is a triangle.`, [testStep([p, q, near])]],
      ]);
      return { kind: 'mistake', q: `Someone tests three side lengths. ${WHICH}`, lines, a: at, why, how, steps: [{ say: 'Find the longest side first. Then add the other two.', line: lines[0] }, ...steps] };
    },
  ],
  cong: [
    () => {
      const [right, q] = pick(MATCHES), means = (test: string) => `${test} means ${test === 'HL' ? 'the hypotenuse and a leg of right triangles' : TESTS[test as Test]}.`, wrong = shuffle([...NAMES, 'HL'].filter(t => t !== right)).slice(0, 3);
      const words = right === 'HL' ? 'hypotenuse, leg' : letterWords(right);
      return {
        q: `${q} Which test is that?`, ...choose(right, wrong.map(t => [t, means(t)])), how: means(right),
        steps: [
          right === 'HL' ? { say: 'H is the hypotenuse, the longest side. L is a leg, one of the other two.', line: 'H = hypotenuse, L = leg' } : { say: 'S is a side, and A is an angle. The letters go around the triangle in order.', line: 'S = side, A = angle' },
          { say: `Here that is ${words}.`, line: `${words}: <b>${right}</b>` },
        ],
      };
    },
    () => {
      const z = pick(NAMES), k = rnd(0, 2), rest = shuffle([...NAMES.filter(t => t !== z), 'AAA']).slice(0, 3), [sides, corners] = marksFor(z, k), count = (n: number, one: string) => n === 0 ? `no ${one}` : n === 1 ? `one ${one}` : `${n === 2 ? 'two' : 'three'} ${one}s`, many = (all: number[]) => all.filter(Boolean).length;
      const place = z === 'SAS' ? 'The angle is between the two sides.' : z === 'ASA' ? 'The side is between the two angles.' : z === 'AAS' ? 'The side is not between the two angles.' : 'No angle is marked.';
      return {
        q: 'Parts with the same marks are equal. Which test shows that the triangles are congruent?', pic: matched(pick(SHAPES), sides, corners),
        ...choose(z, rest.map(t => [t, t === 'AAA' ? 'AAA is three angles. That does not prove it, because the size can differ.' : `${t} means ${TESTS[t as Test]}. Here ${count(many(sides), 'side')} and ${count(many(corners), 'angle')} are marked.${many(corners) === 2 && t !== 'SSS' && t !== 'SAS' ? ` ${place}` : ''}`])),
        how: `The marks show ${TESTS[z]}. That is ${z}.`,
        steps: [
          { say: 'Small lines mark equal sides. Small arcs mark equal angles. Count them.', line: `${count(many(sides), 'side')}, ${count(many(corners), 'angle')}` },
          { say: `${place} So go around the triangle: ${letterWords(z)}.`, line: `${letterWords(z)}: <b>${z}</b>` },
        ],
      };
    },
    () => {
      const { letter, name, side, corner, marks } = equalParts(rnd(0, 2)), test = pick<Test>(['SAS', 'ASA', 'SSS']);
      const angles = pick(SHAPES), wrap = (s: string) => s.replaceAll(' = ', ' =\u00a0').replaceAll('angle ', 'angle\u00a0');
      if (test === 'ASA') return {
        q: `The marked angles are equal: ${nb(`${corner(0)},`)} and ${nb(`${corner(1)}.`)} What else do you need for ASA?`, pic: matched(angles, marks(), marks(0, 1)),
        ...choose(wrap(side(0)), [[wrap(side(1)), `That side is not between the two angles. It gives AAS, not ASA.`], [wrap(side(2)), `That side is not between the two angles. It gives AAS, not ASA.`], [wrap(corner(2)), 'That is a third angle, AAA. With angles alone, the size can differ.']]),
        how: `In ASA the side is between the two angles. Between ${letter(0)} and ${letter(1)} is the side ${name(0, 'ABC')}.`,
        steps: [{ say: 'ASA is angle, side, angle. The side is between the two angles.', line: 'angle, <u>side</u>, angle' }, { say: `The angles are at ${letter(0)} and ${letter(1)}. So you need the side from one to the other.`, line: `<b>${side(0)}</b>`, clear: true }],
      };
      const sas = test === 'SAS';
      return {
        q: `The marked sides are equal: ${nb(`${side(2)},`)} and ${nb(`${side(0)}.`)} What else do you need for ${test}?`, pic: matched(angles, marks(2, 0), marks()),
        ...choose(wrap(sas ? corner(0) : side(1)), [[wrap(corner(1)), 'That angle is not between the two sides. It gives SSA, and that proves nothing.'], [wrap(corner(2)), 'That angle is not between the two sides. It gives SSA, and that proves nothing.'], sas ? [wrap(side(1)), 'That is the third side. It gives SSS, not SAS.'] : [wrap(corner(0)), 'That angle is between the two sides. It gives SAS, not SSS.']]),
        how: sas ? `In SAS the angle is between the two sides. Both sides start at ${letter(0)}, so it is the angle there.` : 'SSS needs all three sides. Two are known, so the third one is missing.',
        steps: sas ? [{ say: 'SAS is side, angle, side. The angle is between the two sides.', line: 'side, <u>angle</u>, side' }, { say: `Both sides start at ${letter(0)}. So you need the angle there.`, line: `<b>${corner(0)}</b>`, clear: true }]
          : [{ say: 'SSS is side, side, side. Two of them are known.', line: `${side(2)}, ${side(0)}` }, { say: 'So the third side has to match too.', line: `<b>${side(1)}</b>` }],
      };
    },
    () => ({
      kind: 'all', q: 'Two triangles match in some parts. When is that enough to know that they are congruent?', how: 'SSS, SAS, ASA, AAS and HL are enough. SSA and AAA are not.',
      ...sift([
        ['all three sides', 'That is SSS. Three sides make only one triangle.', 'side, side, side: SSS'],
        ['two sides and the angle between them', 'That is SAS. The third side can only go in one place.', 'side, angle, side: SAS'],
        ['two angles and the side between them', 'That is ASA. The other two sides meet at only one point.', 'angle, side, angle: ASA'],
        ['two angles and a side that is not between them', 'That is AAS. The third angle matches too, so it is like ASA.', 'angle, angle, side: AAS'],
        ['the hypotenuse and a leg of two right triangles', 'That is HL. The other leg has to match too.', 'hypotenuse, leg: HL'],
      ], [
        ['all three angles', 'That is AAA. One triangle can be bigger than the other.', 'angle, angle, angle: AAA'],
        ['two sides and an angle that is not between them', 'That is SSA. One side can swing, so there can be two different triangles.', 'side, side, angle: SSA'],
        ['two sides', 'The angle between them can be small or big. So the third side can differ.', 'side, side: not enough'],
        ['one side and one angle', 'The other sides can have any length.', 'side, angle: not enough'],
        ['two angles', 'Then the third angle matches too. But one triangle can be bigger.', 'angle, angle: not enough'],
      ]),
    }),
    () => {
      const { letter, name, side, corner, marks } = equalParts(rnd(0, 2)), angles = pick(SHAPES);
      const [lines, at, why, how, steps, pic] = pick<[...Worked, pic: string]>([
        [[`${side(0)}, ${side(1)}`, corner(0), 'side, angle, side: SAS', 'So they are congruent'], 2, `The angle at ${letter(0)} is not between these two sides. This is SSA, and it proves nothing.`, `The two sides meet at ${letter(1)}. SAS needs the angle there.`, [{ say: `${name(0, 'ABC')} and ${name(1, 'ABC')} meet at ${letter(1)}. So the angle between them is at ${letter(1)}.`, line: `for SAS: angle ${letter(1)}` }, { say: `The known angle is at ${letter(0)}. So it is side, side, angle.`, line: 'SSA: <b>not enough</b>' }], matched(angles, marks(0, 1), marks(0))],
        [[corner(0), corner(1), corner(2), 'AAA: so they are congruent'], 3, 'With three equal angles, one triangle can still be bigger than the other.', 'AAA fixes the shape, but not the size.', [{ say: 'All three angles match. So the triangles have the same shape.', line: 'AAA: same shape' }, { say: 'No side is known. So the size can differ.', line: 'AAA: <b>not enough</b>' }], matched(angles, marks(), marks(0, 1, 2), 0.7)],
        [[corner(0), corner(1), side(1), 'angle, side, angle: ASA'], 3, `The side ${name(1, 'ABC')} is not between the angles at ${letter(0)} and ${letter(1)}. So the test is AAS.`, 'They are congruent, but the test is AAS.', [{ say: `The side between the two angles is ${name(0, 'ABC')}.`, line: `for ASA: ${name(0, 'ABC')}` }, { say: `The known side is ${name(1, 'ABC')}. So it is angle, angle, side.`, line: 'angle, angle, side: <b>AAS</b>' }], matched(angles, marks(1), marks(0, 1))],
      ]);
      return { kind: 'mistake', q: `Someone compares the triangles ABC and DEF. ${WHICH}`, pic, lines, a: at, why, how, steps };
    },
  ],
  tangent: [
    () => {
      const [p, q, z] = pick(SIDES), [r, t] = shuffle([p, q]);
      return {
        q: `A circle has a radius of ${r}. A tangent from the point P is ${t} long. How far is P from the center?`, a: z,
        miss: [[p + q, 'That is the two sides added. Square them first.'], [z * z, 'That is the distance times itself. Now take the square root.'], ...t > r ? [[t, 'That is the tangent. The way to the center is the longest side, so it is longer.'] satisfies [number, Html]] : []],
        tip: 'The radius and the tangent make a right angle. So use the Pythagorean theorem.', how: `The radius and the tangent make a right angle. ${X(r, 2)} + ${X(t, 2)} = ${r * r} + ${t * t} = ${z * z}, and √${z * z} = ${z}.`, steps: farSteps(r, t, z),
      };
    },
    () => {
      const [p, q, z] = pick(SIDES.filter(([a, b]) => b < 3 * a)), long = rnd(0, 2) > 0, [a, b] = long ? [q, p] : [p, q];
      return {
        q: long ? 'The line through P is a tangent. How far is it from P to the point where it touches the circle?' : 'The line through P is a tangent. What is the radius of the circle?', pic: touching(p, q, long ? { radius: `${p}`, far: `${z}`, tangent: '?' } : { radius: '?', far: `${z}`, tangent: `${q}` }), a,
        miss: slips(a, [[z - b, `Subtract the squares, not the lengths. ${X(z, 2)} − ${X(b, 2)}.`], [a * a, 'That is the length times itself. Now take the square root.'], [z + b, `${z} is the longest side already. The side that you look for is shorter.`]]),
        tip: 'The radius and the tangent make a right angle. Which side is the longest one?', how: `The longest side is ${z}. ${X(z, 2)} − ${X(b, 2)} = ${z * z} − ${b * b} = ${a * a}, and √${a * a} = ${a}.`, steps: nearSteps(z, b, a),
      };
    },
    () => {
      const o = rnd(35, 65), a = 90 - o;
      return {
        q: 'The line through P is a tangent. How big is the angle at P?', pic: touching(1, Math.tan(o * Math.PI / 180), { o: `${o}°`, p: '?' }), a, unit: '°',
        miss: slips(a, [[180 - o, 'There is one more angle, where the line touches the circle. How big is it?'], [o, `The two angles are not equal. All three angles make 180°.`], [90, 'That is the angle where the line touches the circle. Find the one at P.']]),
        tip: 'How big is the angle where the tangent touches the circle?', how: `The radius and the tangent make 90°. The three angles make 180°, and 180 − 90 − ${o} = ${a}.`,
        steps: [
          { say: 'A tangent makes a right angle with the radius that it touches.', line: 'right angle: <b>90°</b>' },
          { say: 'The three angles make 180°. Take away the 90°.', line: '180 − 90 = <b>90</b>' },
          { say: `Take away the ${o}° at the center.`, line: `90 − ${o} = <b>${a}°</b>` },
        ],
      };
    },
    () => {
      const p = 2 * rnd(20, 40), o = 180 - p, atP = rnd(0, 1) === 1, [known, a] = atP ? [o, p] : [p, o];
      return {
        q: `PA and PB are tangents. How big is the angle at ${atP ? 'P' : 'O'}?`, pic: twoTouching(p, atP ? { p: '?', o: `${o}°` } : { p: `${p}°`, o: '?' }), a, unit: '°',
        miss: slips(a, [[known, `These two angles are not equal. All four angles make 360°.`], [360 - known, 'There are two more angles, at A and at B. Take them away too.'], [270 - known, 'There are two right angles, one at A and one at B. Take away both.'], [Math.abs(90 - known), 'All four angles make 360°, not 180°.']]),
        tip: 'The shape PAOB has four angles. Which ones do you know?', how: `At A and B there are right angles. The four angles make 360°, and 360 − 90 − 90 − ${known} = ${a}.`,
        steps: [
          { say: 'At A and at B, the radius meets a tangent. So both angles are 90°.', line: '90 + 90 = <b>180</b>' },
          { say: 'The four angles of the shape PAOB make 360°.', line: '360 − 180 = <b>180</b>' },
          { say: `Take away the ${known}° that you know.`, line: `180 − ${known} = <b>${a}°</b>` },
        ],
      };
    },
    () => {
      const [p, q, z] = pick(SIDES), first = `radius ${p}, tangent ${q}`, squares = `${X(p, 2)} + ${X(q, 2)} = ${p * p + q * q}`, near = `radius ${p}, P to center ${z}`;
      const [lines, at, why, how, steps] = pick<Worked>([
        [[first, `P to center: ${p} + ${q}`, `P to center = ${p + q}`], 1, 'The way along both sides is longer than the straight way. Square the two sides, then add.', `${squares}, and √${z * z} = ${z}.`, farSteps(p, q, z)],
        [[first, `${squares}`, `P to center = ${z * z}`], 2, `${z * z} is the distance times itself. Take the square root.`, `${squares}, and √${z * z} = ${z}.`, farSteps(p, q, z)],
        [[near, `${X(p, 2)} + ${X(z, 2)} = ${p * p + z * z}`, `tangent = √${p * p + z * z}`], 1, `The right angle is where the tangent touches the circle. So ${z} is the longest side. Subtract.`, `${X(z, 2)} − ${X(p, 2)} = ${q * q}, and √${q * q} = ${q}.`, nearSteps(z, p, q)],
        [[near, `tangent = ${z} − ${p}`, `tangent = ${z - p}`], 1, 'Subtract the squares, not the lengths.', `${X(z, 2)} − ${X(p, 2)} = ${q * q}, and √${q * q} = ${q}.`, nearSteps(z, p, q)],
      ]);
      return { kind: 'mistake', q: `A tangent goes from the point P to a circle. Someone looks for a length. ${WHICH}`, lines, a: at, why, how, steps };
    },
  ],
  cond: [
    () => {
      const B = rnd(8, 30), A = rnd(2, B - 3), t = B + rnd(10, 40), [what, know, more, ask, one] = pick([
        ['people', 'have a dog', 'also have a cat', 'cat | dog', 'has a dog'], ['students', 'play an instrument', 'also sing in the choir', 'choir | instrument', 'plays an instrument'],
        ['people', 'speak Spanish', 'also speak French', 'French | Spanish', 'speaks Spanish'], ['students', 'ride a bike to school', 'also play soccer', 'soccer | bike', 'rides a bike'],
      ]);
      return {
        q: `In a group of ${t} ${what}, ${B} ${know}, and ${A} of those ${more}. What is P(${ask})?`, ...fr(A, B),
        miss: slips(A / B, [[A / t, `You know that the person ${one}. So only those ${B} count, not all ${t}.`], [B / t, `That is the chance that a person ${one}. You know that already.`], [A, 'That is how many there are. Divide by how many could be picked.']]),
        tip: `The line | means “if you know that”. You know that the person ${one}. So who still counts?`, how: `Only the ${B} who ${know} count, so ${B} goes on the bottom. ${A} of them ${more}: ${F(A, B)}.${partOf(A, B)}`,
        steps: [
          { say: `The line | means “if you know that”. So you know that the person ${one}.`, line: `P(${ask.replace(/\w+$/, '<u>$&</u>')})` },
          ...anew(amongSteps(A, B, `Only the ${B} who ${know} count.`, `${A} of those ${B} ${more}.`)),
        ],
      };
    },
    () => {
      const n = [[rnd(3, 18), rnd(3, 18)], [rnd(3, 18), rnd(3, 18)]], [cols, rows, colWords, rowWords] = pick<[[string, string], [string, string], [string, string], [string, string]]>([
        [['bus', 'walks'], ['grade 9', 'grade 10'], ['takes the bus', 'walks to school'], ['is in grade 9', 'is in grade 10']],
        [['band', 'choir'], ['grade 10', 'grade 11'], ['is in the band', 'is in the choir'], ['is in grade 10', 'is in grade 11']],
        [['tea', 'coffee'], ['under 30', '30 or over'], ['drinks tea', 'drinks coffee'], ['is under 30', 'is 30 or over']],
      ]), who = cols[0] === 'tea' ? 'guest' : 'student', byRow = rnd(0, 1) === 1, r = rnd(0, 1), k = rnd(0, 1);
      const A = n[r][k], other = byRow ? n[r][1 - k] : n[1 - r][k], B = A + other, wide = byRow ? n[0][k] + n[1][k] : n[r][0] + n[r][1], all = n[0][0] + n[0][1] + n[1][0] + n[1][1], known = byRow ? rowWords[r] : colWords[k], asked = byRow ? colWords[k] : rowWords[r];
      return {
        q: `The table counts ${who}s. You pick a ${who} who ${known}. What is the chance that this ${who} ${asked}?`, pic: counts(cols, rows, n), ...fr(A, B),
        miss: slips(A / B, [[A / all, `That is out of everyone. You know that the ${who} ${known}, so only those count.`], [A / wide, `That is the other way around. You know that the ${who} ${known}. So look only at that ${byRow ? 'row' : 'column'}.`], [A / other, `The bottom is the whole ${byRow ? 'row' : 'column'}. The ${A} belong to it too.`], [B / all, `That is the chance that a ${who} ${known}. You know that already.`]]),
        tip: `You know that the ${who} ${known}. Which ${byRow ? 'row' : 'column'} of the table is left?`, how: `Look only at the ${byRow ? 'row' : 'column'} “${byRow ? rows[r] : cols[k]}”: ${A} + ${other} = ${B}. ${A} of these ${B} fit: ${F(A, B)}.${partOf(A, B)}`,
        steps: [
          { say: `The ${who} ${known}. So look only at the ${byRow ? 'row' : 'column'} “${byRow ? rows[r] : cols[k]}”. Add its two numbers.`, line: `${A} + ${other} = <b>${B}</b>` },
          ...anew(amongSteps(A, B, `Only these ${B} ${who}s count.`, `${A} of them are also in the ${byRow ? 'column' : 'row'} “${byRow ? cols[k] : rows[r]}”.`)),
        ],
      };
    },
    () => {
      const B = pick([20, 25, 40, 50, 60, 80]), r = pick([10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90].filter(n => B * n % 100 === 0 && B * n / 100 !== n)), both = B * r / 100, [story, know, ask] = pick([
        [`On ${B}% of the days it is windy. On ${both}% of the days it is windy and it rains.`, 'Today it is windy.', 'What is the chance that it rains?'],
        [`${B}% of the guests order coffee. ${both}% order coffee and cake.`, 'A guest orders coffee.', 'What is the chance that this guest orders cake too?'],
        [`${B}% of the students take the bus. ${both}% take the bus and are in a club.`, 'You meet a student who takes the bus.', 'What is the chance that this student is in a club?'],
      ]), day = story.startsWith('On'), what = day ? 'days' : story.includes('guests') ? 'guests' : 'students';
      return {
        q: `${story} ${know} ${ask}`, a: r, unit: '%',
        miss: slips(r, [[both, `That is the chance among all ${what}. ${know} So only that ${B}% counts.`], [r / 100, 'That is the chance as a decimal. Write it in percent: multiply it by 100.'], [B - both, 'Don’t subtract. Which part of the first percentage is the second one?'], [+(B * both / 100).toFixed(2), `Don’t multiply. ${both}% is already the part with both.`]]),
        tip: `Think of 100 ${what}. How many of them still count?`, how: `Of 100 ${what}, only ${B} count, and ${both} of those fit. ${both} ÷ ${B} = ${r / 100}, and that is ${r}%.`,
        steps: [
          { say: `Think of 100 ${what}. ${know} So only ${B} of them count, and ${both} of those fit.`, line: F(both, B) },
          { say: 'Divide the top by the bottom.', line: `${both} ÷ ${B} = <b>${r / 100}</b>` },
          { say: `Multiply by 100 to get percent. So the chance is ${r}%.`, line: `${r / 100} × 100 = <b>${r}</b>` },
        ],
      };
    },
    () => {
      let t: number, B: number, base: number, now: number; const way = pick([-1, 0, 1]);
      do { t = pick([40, 50, 60, 80, 100]); B = 10 * rnd(1, 5); base = pick([2, 3, 4, 5, 6]); now = pick([2, 3, 4, 5, 6, 7, 8]); } while (B >= t - 10 || Math.sign(now - base) !== way || t * base / 10 - B * now / 10 < 1 || t * base / 10 - B * now / 10 > t - B - 1);
      const A = t * base / 10, both = B * now / 10, [know, trait, one, more] = pick([['play a sport', 'wear glasses', 'plays a sport', 'wears glasses'], ['are in a club', 'walk to school', 'is in a club', 'walks to school'], ['have a brother or a sister', 'have a pet', 'has a brother or a sister', 'has a pet']]);
      const up = 'It goes up', down = 'It goes down', same = 'It stays the same', right = way > 0 ? up : way < 0 ? down : same, both2 = `Of all ${t} students it is ${A} ÷ ${t} = ${base / 10}. Of those ${B} it is ${both} ÷ ${B} = ${now / 10}.`;
      return {
        q: `Of ${t} students, ${A} ${trait}. ${B} of the ${t} ${know}, and ${both} of those ${trait}. You pick a student and hear that this student ${one}. What happens to the chance that the student ${more}?`,
        ...choose(right, [up, down, same].filter(s => s !== right).map(s => [s, both2])), how: `${both2} So ${right.replace('It', 'it')}.`,
        steps: [
          { say: `At first, all ${t} students count. ${A} of them ${trait}.`, line: `${A} ÷ ${t} = <b>${base / 10}</b>` },
          { say: `Now only the ${B} who ${know} count. ${both} of those ${trait}.`, line: `${both} ÷ ${B} = <b>${now / 10}</b>` },
          { say: way ? `${right}. So the two things have something to do with each other.` : `${right}. Two things like that are called <b>independent</b>.`, line: `${now / 10} ${way > 0 ? '&gt;' : way < 0 ? '&lt;' : '='} ${base / 10}` },
        ],
      };
    },
    () => {
      let t: number, B: number, A: number, C: number; do { t = 10 * rnd(4, 9); B = rnd(12, 30); A = rnd(3, B - 4); C = A + rnd(3, 12); } while (C === B || t - B - (C - A) < 3 || A === C - A);
      const [p, q, first, second] = pick([['play tennis', 'swim', 'plays tennis', 'swims'], ['play chess', 'sing', 'plays chess', 'sings'], ['like math', 'like art', 'likes math', 'likes art']]), want = `P(${second} | ${first})`;
      const work: Slip[] = [
        [[want, `bottom: all ${t} students`, `top: ${A} who do both`, `chance: ${F(A, t)}`], 1, `You know that the student is one of those who ${p}. So only those ${B} count.`],
        [[want, `bottom: ${C} who ${q}`, `top: ${A} who do both`, `chance: ${F(A, C)}`], 1, `What you know stands after the line |. That is “${first}”, so the bottom is the ${B} who ${p}.`],
        [[want, `bottom: ${B} who ${p}`, `top: ${C} who ${q}`, `chance: ${F(C, B)}`], 2, `Not all of the ${C} belong to the group on the bottom. Only the ${A} who do both count.`],
      ], [lines, at, why] = pick(work.slice(0, C < B ? 3 : 2));
      return {
        kind: 'mistake', q: `Of ${t} students, ${B} ${p}, ${C} ${q}, and ${A} do both. Someone looks for ${want}. ${WHICH}`, lines, a: at, why, how: `Only the ${B} who ${p} count, and ${A} of them ${q} too. That is ${F(A, B)}.${partOf(A, B)}`,
        steps: amongSteps(A, B, `After the line | is what you know: “${first}”. Only the ${B} who ${p} count.`, `${A} of those ${B} ${q} too.`),
      };
    },
  ],
};
