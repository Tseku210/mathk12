import { arc, dot, line, polar, say, shape } from '../draw';
import type { Point } from '../draw';
import { plane, rectangle } from '../figures';
import { F, X, c, gcd, i, nb, neg, par, pick, rnd, shuffle, slips } from '../helpers';
import type { AllProblem, ChoiceProblem, Html, Make, NumberProblem, Stop } from '../types';
import { TRIPLES, fact, fr, one, sg } from './parts';

const x = i('x'), y = i('y'), r = i('r'), a_ = i('a'), b_ = i('b'), c_ = i('c'), A_ = i('A'), B_ = i('B'), C_ = i('C'), f = i('f'), g = i('g'), e = i('e');
const WHICH = 'Which line has the mistake?';

type Miss = NonNullable<NumberProblem['miss']>;
/** Someone's work: its lines, which one is wrong, what went wrong there, and the right solution in short. */
type Worked = [lines: Html[], a: number, why: Html];
/** Something to pick or to leave: what it says, why it fits or does not, and the math that shows it. */
type Option = [x: Html, why: Html, line: Html];

/** 4 or 5 of these, and 1 to 3 of them fit. The solution goes through them one by one. */
function sift(fit: Option[], not: Option[]): Pick<AllProblem, 'all' | 'steps'> {
  const n = rnd(4, 5), k = rnd(1, Math.min(3, fit.length)), take = (from: Option[], many: number, fits: boolean) => shuffle(from).slice(0, many).map(([x, why, line]) => ({ x, why, line, fits }));
  const picked = shuffle([...take(fit, k, true), ...take(not, n - k, false)]);
  return { all: picked.map(({ x, why, fits }) => ({ x, fits, why })), steps: picked.map(({ why, line }) => ({ say: why, line })) };
}
/** The right choice, and 3 of the wrong ones with what to say about them. */
const among = (right: Html, wrong: [x: Html, why: Html][]): Pick<ChoiceProblem, 'a' | 'choices' | 'no'> => {
  const three = shuffle(wrong).slice(0, 3);
  return { ...one(right, three.map(([x]) => x)), no: Object.fromEntries(three) };
};
const figure = (h: number, words: string, s: Html) => `<svg class="les wk" viewBox="0 0 320 ${Math.round(h)}" role="img" aria-label="${words}">${s}</svg>`;
const drawn = (s: Html) => s.replace(/<i>(.*?)<\/i>/g, '<tspan class="v">$1</tspan>');
/** x⁴, x for 1, and 7x⁴ with a number in front. */
const xTo = (k: number) => k === 0 ? '1' : k === 1 ? x : X(x, k);
const term = (n: number, k: number) => k === 0 ? neg(n) : `${n === 1 ? '' : n === -1 ? '−' : neg(n)}${xTo(k)}`;

// ---- Sine and cosine

const ANGLES = [0, 30, 45, 60, 90];
const HALF = F(1, 2), ROOT2 = F('√2', 2), ROOT3 = F('√3', 2);
const VALUES = ['0', HALF, ROOT2, ROOT3, '1'];
const NTH = ['first', 'second', 'third', 'fourth', 'last'];
/** The five sines, or the five cosines. Each one goes over 2. */
const roots = (sine: boolean) => (sine ? [0, 1, 2, 3, 4] : [4, 3, 2, 1, 0]).map(m => `√${m}`);
const rowSay = (sine: boolean) => `The ${sine ? 'sines go up' : 'cosines go down'}: ${roots(sine).join(', ')}, all over 2.`;
/** A list with one part of it in color. */
const marked = (list: Html[], k: number) => list.map((s, j) => j === k ? `<b>${s}</b>` : s).join(', ');
/** From an angle to its sine or cosine. */
const valueSteps = (sine: boolean, k: number): Stop[] => {
  const m = sine ? k : 4 - k, first = `${sine ? 'sin' : 'cos'} ${ANGLES[k]}° = `, over = F(`√${m}`, 2), short = ['√0 is 0, and 0 ÷ 2 is 0.', '√1 is 1.', '', '', '√4 is 2, and 2 ÷ 2 is 1.'][m];
  return [
    { say: `There are five angles to know. ${ANGLES[k]}° is the ${NTH[k]} one.`, line: marked(ANGLES.map(d => `${d}°`), k) },
    { say: `${rowSay(sine)} Take the ${NTH[k]} one.`, line: marked(roots(sine), k) },
    { say: `So it is √${m} over 2.`, line: `${first}${short ? `<u>${over}</u>` : `<b>${over}</b>`}` },
    ...(short ? [{ say: short, line: `${first}<b>${VALUES[m]}</b>` }] : []),
  ];
};
/** Things with an exact value. 0 to 4: their place in the list of values. 9: something else. */
const WORTH: [x: Html, worth: number, why: Html, line: Html][] = [
  ...ANGLES.flatMap((d, k) => ([['sin', k], ['cos', 4 - k]] as const).map(([name, m]): [Html, number, Html, Html] => [`${name} ${d}°`, m, `${name} ${d}° is ${VALUES[m]}.`, `${name} ${d}° = <b>${VALUES[m]}</b>`])),
  ['1 − sin 90°', 0, 'sin 90° is 1, and 1 − 1 is 0.', '1 − 1 = <b>0</b>'],
  ['sin² 45°', 1, `Square ${ROOT2}. That is ${F(2, 4)}, or ${HALF}.`, `${ROOT2} · ${ROOT2} = <b>${HALF}</b>`],
  ['sin 45° · cos 45°', 1, `Both are ${ROOT2}. Multiplied, they make ${F(2, 4)}, or ${HALF}.`, `${ROOT2} · ${ROOT2} = <b>${HALF}</b>`],
  ['1 − cos 60°', 1, `cos 60° is ${HALF}. Take it away from 1, and ${HALF} is left.`, `1 − ${HALF} = <b>${HALF}</b>`],
  [F(1, '√2'), 2, `Multiply the top and the bottom by √2. That gives ${ROOT2}.`, `${F('1 · √2', '√2 · √2')} = <b>${ROOT2}</b>`],
  ['2 · sin 30° · cos 30°', 3, `2 · sin 30° is 1. So only cos 30° is left, and that is ${ROOT3}.`, `2 · ${HALF} · ${ROOT3} = <b>${ROOT3}</b>`],
  ['2 · sin 30°', 4, `sin 30° is ${HALF}, and 2 · ${HALF} is 1.`, `2 · ${HALF} = <b>1</b>`],
  ['2 · cos 60°', 4, `cos 60° is ${HALF}, and 2 · ${HALF} is 1.`, `2 · ${HALF} = <b>1</b>`],
  ['sin² 60°', 9, `Square ${ROOT3}. That is ${F(3, 4)}.`, `${ROOT3} · ${ROOT3} = <b>${F(3, 4)}</b>`],
  ['2 · cos 30°', 9, `cos 30° is ${ROOT3}. Two of them make √3.`, `2 · ${ROOT3} = <b>√3</b>`],
  ['sin 45° + cos 45°', 9, `Both are ${ROOT2}. Together they make √2.`, `${ROOT2} + ${ROOT2} = <b>√2</b>`],
  ['sin 30° · cos 30°', 9, `${HALF} · ${ROOT3} is ${F('√3', 4)}.`, `${HALF} · ${ROOT3} = <b>${F('√3', 4)}</b>`],
];
/** A quarter of a circle with radius 1 and a point on it. The ? is how high the point is, or how far right. */
function quarter(d: number, high: boolean) {
  const X0 = 96, Y0 = 158, R = 136, [X1, Y1] = polar(X0, Y0, R, d), [mx, my] = polar(X0, Y0, R / 2, d), [tx, ty] = polar(X0, Y0, 46, d / 2), up = `M${X1.toFixed(1)} ${Y1.toFixed(1)}V${Y0}`, across = `M${X0} ${Y0}H${X1.toFixed(1)}`;
  return figure(188, `A quarter of a circle with radius 1. The radius to a point on it makes an angle of ${d}° with the ground line. The question mark is ${high ? 'how high the point is' : 'how far to the right the point is'}.`,
    line(`M${X0} 10V${Y0}H250`, 'thin2') + arc(X0, Y0, R, 0, 90, 'w0') + line(high ? across : up, 'w0 dash') + line(high ? up : across, 'w2') + line(`M${X0} ${Y0}L${X1.toFixed(1)} ${Y1.toFixed(1)}`, 'w1') + arc(X0, Y0, 28, 0, d, 'w0') + dot(X1, Y1, 'dot1', 6)
    + say(tx, ty + 6, `${d}°`, 'sm') + say(mx - 10, my - 8, 1, 'end') + (high ? say(X1 + 9, (Y1 + Y0) / 2 + 6, '?', 'st t2') : say((X0 + X1) / 2, Y0 + 24, '?', 't2')));
}

// ---- Triangles

/** A triangle in its real shape. sides[k] stands on the side across from corner k. */
function trio(corners: Point[], sides: Html[], inside: Html[], words: string) {
  const xs = corners.map(p => p[0]), ys = corners.map(p => p[1]), left = Math.min(...xs), right = Math.max(...xs), top = Math.max(...ys), u = Math.min(200 / (right - left), 124 / top), at = corners.map(([p, q]): Point => [160 + u * (p - (left + right) / 2), 20 + u * (top - q)]);
  const away = (P: Point, Q: Point, s: number): Point => { const d = Math.hypot(Q[0] - P[0], Q[1] - P[1]); return [P[0] + s * (Q[0] - P[0]) / d, P[1] + s * (Q[1] - P[1]) / d]; };
  return figure(u * top + 56, words, shape(at, 'k1') + at.map((P, k) => {
    const [Q, R] = [at[(k + 1) % 3], at[(k + 2) % 3]], n: Point = [Q[1] - R[1], R[0] - Q[0]], size = Math.hypot(...n), out = (n[0] * (P[0] - Q[0]) + n[1] * (P[1] - Q[1]) > 0 ? -1 : 1) / size, [nx, ny] = [n[0] * out, n[1] * out], mark = sides[k];
    const [q, s] = [away(P, Q, 1), away(P, R, 1)], half = Math.acos(((q[0] - P[0]) * (s[0] - P[0]) + (q[1] - P[1]) * (s[1] - P[1]))) / 2, [tx, ty] = away(P, [(q[0] + s[0]) / 2, (q[1] + s[1]) / 2], Math.min(54, Math.max(20, 14 / Math.sin(half))));
    return (mark ? say((Q[0] + R[0]) / 2 + 13 * nx, (Q[1] + R[1]) / 2 + 13 * ny + (ny > .7 ? 12 : 6), drawn(mark), `${nx > .35 ? 'st' : nx < -.35 ? 'end' : ''} ${mark === '?' ? 't2' : ''}`) : '') + (inside[k] ? say(tx, ty + 6, inside[k], 'sm') : '');
  }).join(''));
}
const RAD = Math.PI / 180;
/** The corners of a triangle from two of its angles. */
const byAngles = (A: number, B: number): Point[] => { const s = Math.sin(B * RAD) / Math.sin((A + B) * RAD); return [[0, 0], [1, 0], [s * Math.cos(A * RAD), s * Math.sin(A * RAD)]]; };
/** The corners of a triangle from two sides and the angle between them. */
const byArms = (p: number, q: number, A: number): Point[] => [[0, 0], [p, 0], [q * Math.cos(A * RAD), q * Math.sin(A * RAD)]];

/** 0.4 for 4. */
const tenth = (n: number) => n / 10;
const mostly = (n: number) => +n.toFixed(4);
const PARTNERS = 'Each side divided by the sine of its own angle gives the same number.';
/** A side, the tenths of its sine, and the tenths of the other sine. The common mistakes give whole numbers too. */
const SINES = [[12, 4, 6], [24, 4, 6], [24, 8, 6], [24, 3, 8], [6, 3, 2], [12, 6, 8], [6, 2, 3], [16, 8, 4], [12, 4, 3]];
/** From one side to the other one, b. ratio is a side divided by its own sine. */
const acrossSteps = (b: Html, a: Html, sA: Html, sB: Html, ratio: Html, half: Html, z: Html, put: Html = sB, put_: Html = ''): Stop[] => [
  { say: PARTNERS, line: `${F(b, sB)} = <u>${F(a, sA)}</u>` },
  { say: half, line: `${F(b, sB)} = <b>${ratio}</b>` },
  { say: `Multiply both sides by ${sB}.${put_}`, line: `${b} = <u>${ratio} · ${put}</u>` },
  { say: `${ratio} · ${put} is ${z}.`, line: `${b} = <b>${z}</b>` },
];
/** Two sides, the angle between them, and the third side. */
const ARMS = [[5, 8, 60, 7], [3, 8, 60, 7], [7, 15, 60, 13], [8, 15, 60, 13], [5, 21, 60, 19], [6, 16, 60, 14], [10, 16, 60, 14], [3, 5, 120, 7], [7, 8, 120, 13], [5, 16, 120, 19], [6, 10, 120, 14], [9, 15, 120, 21]];
const armSteps = (p: number, q: number, A: number, z: number, end = `So the third side is ${z}.`): Stop[] => {
  const sum = p * p + q * q, sharp = A === 60;
  return [
    { say: 'Start as in a right triangle. Square both sides and add.', line: `${p * p} + ${q * q} = <b>${sum}</b>` },
    { say: `But this angle is not 90°. So work out 2 · ${p} · ${q} · cos ${A}°. cos ${A}° is ${sharp ? HALF : `−${HALF}`}.`, line: `2 · ${p} · ${q} · ${sharp ? HALF : `(−${HALF})`} = <b>${neg(sharp ? p * q : -p * q)}</b>` },
    { say: `Take that away from ${sum}.${sharp ? '' : ' Subtracting a negative number is adding.'} It leaves the square of the third side.`, line: `${sum} − ${par(sharp ? p * q : -p * q)} = <b>${z * z}</b>` },
    { say: `${z} · ${z} is ${z * z}. ${end}`, line: `√${z * z} = <b>${z}</b>` },
  ];
};
const armSlips = (p: number, q: number, z: number): Miss => slips(z, [[z * z, `That is the third side squared. Which number times itself makes ${z * z}?`], [p * p + q * q, `That is ${p}² + ${q}². This angle is not 90°, so there is one more part. And then take the root.`], [p + q, 'That is the way along both sides. The third side is shorter.']]);
const armTip = (p: number, q: number, A: number) => A === 60 ? `cos 60° is ${HALF}. So take half of 2 · ${p} · ${q} away from ${p}² + ${q}².` : `cos 120° is −${HALF}, and two minuses make a plus. So add half of 2 · ${p} · ${q} to ${p}² + ${q}².`;
const armHow = (p: number, q: number, A: number, z: number) => `${A === 60 ? `cos 60° is ${HALF}, so take half of 2 · ${p} · ${q} away` : `cos 120° is −${HALF}, so add half of 2 · ${p} · ${q}`}. That half is ${p * q}, and ${p * p} + ${q * q} ${A === 60 ? '−' : '+'} ${p * q} = ${z * z}. That is ${z} · ${z}, so the side is ${z}.`;

// ---- Two angles

/** sin 2θ or cos 2θ from sin θ = p/z and cos θ = q/z. */
const doubleSteps = (sine: boolean, p: number, q: number, z: number): Stop[] => {
  const Z = z * z;
  return sine ? [
    { say: 'sin 2θ is 2 times sin θ times cos θ. Put in the two fractions.', line: `2 · <u>${F(p, z)} · ${F(q, z)}</u>` },
    { say: `Multiply the tops and the bottoms. ${p} · ${q} is ${p * q}, and ${z} · ${z} is ${Z}.`, line: `= <u>2 · <b>${F(p * q, Z)}</b></u>` },
    { say: `2 · ${p * q} is ${2 * p * q}. The bottom stays.`, line: `= <b>${F(2 * p * q, Z)}</b>` },
  ] : [
    { say: 'cos 2θ is cos² θ minus sin² θ. So the square of the cosine comes first.', line: `<u>${F(`${q}²`, `${z}²`)} − ${F(`${p}²`, `${z}²`)}</u>` },
    { say: 'Square the tops and the bottoms.', line: `= <b><u>${F(q * q, Z)} − ${F(p * p, Z)}</u></b>` },
    { say: `Subtract the tops. ${q * q} − ${p * p} is ${neg(q * q - p * p)}.`, line: `= <b>${neg(q * q - p * p) === neg(Math.abs(q * q - p * p)) ? '' : '−'}${F(Math.abs(q * q - p * p), Z)}</b>` },
  ];
};
/** The parts of sin(A + B) or cos(A + B). p/z and q/z are the sine and the cosine of A, and s/w and t/w those of B. */
const sumSteps = (sine: boolean, [p, q, z]: number[], [s, t, w]: number[]): Stop[] => {
  const Z = z * w, [m, l] = sine ? [p * t, q * s] : [q * t, p * s], first = sine ? [p, t] : [q, t], second = sine ? [q, s] : [p, s], sign = sine ? '+' : '−', sum = sine ? m + l : m - l;
  return [
    { say: sine ? 'Multiply each sine by the cosine of the other angle. Then add the two.' : 'Multiply the two cosines, and multiply the two sines. The cosine takes the second part away.', line: `<u>${F(first[0], z)} · ${F(first[1], w)}</u> ${sign} ${F(second[0], z)} · ${F(second[1], w)}` },
    { say: `${first[0]} · ${first[1]} is ${m}, and ${z} · ${w} is ${Z}.`, line: `= <b>${F(m, Z)}</b> ${sign} <u>${F(second[0], z)} · ${F(second[1], w)}</u>` },
    { say: `${second[0]} · ${second[1]} is ${l}. The bottom is ${Z} again.`, line: `= <u>${F(m, Z)} ${sign} <b>${F(l, Z)}</b></u>` },
    { say: `${sine ? 'Add' : 'Subtract'} the tops. ${m} ${sign} ${l} is ${neg(sum)}.`, line: `= <b>${sum < 0 ? '−' : ''}${F(Math.abs(sum), Z)}</b>` },
  ];
};
/** Two known angles, and √6/4 and √2/4 as their parts. */
const exactSteps = (sine: boolean, A: number, B: number): Stop[] => {
  const of = (cosine: boolean, d: number) => d === 45 ? ROOT2 : (d === 60) === cosine ? HALF : ROOT3, [p, q, s, t] = [of(!sine, A), of(true, B), of(sine, A), of(false, B)], part = (u: Html, v: Html) => u === HALF || v === HALF ? F('√2', 4) : F('√6', 4), sign = sine ? '+' : '−', name = sine ? 'sin' : 'cos';
  const [first, second] = [part(p, q), part(s, t)];
  return [
    { say: `${A + B}° is ${A}° + ${B}°, and you know both of them.`, line: `${A}° + ${B}° = <b>${A + B}°</b>` },
    { say: sine ? `The sine is sin ${A}° · cos ${B}° + cos ${A}° · sin ${B}°.` : `The cosine is cos ${A}° · cos ${B}° − sin ${A}° · sin ${B}°.`, line: `<u>${p} · ${q}</u> ${sign} ${s} · ${t}`, clear: true },
    { say: `Multiply the tops and the bottoms. ${first === F('√6', 4) ? '√2 · √3 is √6.' : '√2 · 1 is √2.'}`, line: `= <b>${first}</b> ${sign} <u>${s} · ${t}</u>` },
    { say: `Do the same with the second part. ${second === F('√6', 4) ? '√3 · √2 is √6.' : '1 · √2 is √2.'}`, line: `= <u>${first} ${sign} <b>${second}</b></u>` },
    { say: `Both have the bottom 4. √6 and √2 stay as they are. So this is ${name} ${A + B}°.`, line: `= <b>${F(`${first === F('√6', 4) ? '√6' : '√2'} ${sign} ${second === F('√6', 4) ? '√6' : '√2'}`, 4)}</b>` },
  ];
};

// ---- Series and coefficients

/** first ÷ (1 − r) for r = 1/q, or for r = −1/q when up is false. */
const endlessSteps = (first: number, q: number, up = true): Stop[] => {
  const rest = F(up ? q - 1 : q + 1, q), z = first * q / (up ? q - 1 : q + 1), next = first / q, turned = up && q === 2 ? '2' : F(q, up ? q - 1 : q + 1);
  return [
    { say: `First find ${r}, what each number is multiplied by. Divide the second number by the first.`, line: `${r} = ${up ? next : `−${next}`} ÷ ${first} = <b>${up ? '' : '−'}${F(1, q)}</b>` },
    { say: up ? `${r} is smaller than 1, so the sum does not grow without end. Take ${r} away from 1.` : 'Take it away from 1. Subtracting a negative number is adding.', line: up ? `1 − ${F(1, q)} = <b>${rest}</b>` : `1 + ${F(1, q)} = <b>${rest}</b>` },
    { say: `Divide the first number by ${rest}.`, line: `<u>${first} ÷ ${rest}</u>` },
    { say: `Dividing by ${rest} is the same as multiplying by ${turned}.`, line: `= <b><u>${first} · ${turned}</u></b>` },
    { say: `${turned === '2' ? '' : `${first} · ${q} is ${first * q}, and ${first * q} ÷ ${up ? q - 1 : q + 1} is ${z}. `}So the whole sum is ${z}.`, line: `= <b>${z}</b>` },
  ];
};
/** n choose k. */
const choose = (n: number, k: number) => fact(n) / fact(k) / fact(n - k);
/** Counts the ways to pick k of n brackets. */
const pickSteps = (n: number, k: number, what: Html): Stop[] => {
  const first = k > 2 ? `${n} × ${n - 1} × ${n - 2}` : `${n} × ${n - 1}`, all = choose(n, k) * fact(k);
  return k === 1 ? [{ say: `There are ${n} brackets. Exactly 1 of them has to give ${what}, and that can be any of the ${n}.`, line: `<b>${n}</b> ways` }] : [
    { say: `There are ${n} brackets, and ${k} of them have to give ${what}. Pick them one after the other.`, line: `${first} = <b>${all}</b>` },
    { say: `The order does not matter, but every choice was counted ${fact(k)} times. Divide by ${fact(k)}.`, line: `${all} ÷ ${fact(k)} = <b>${choose(n, k)}</b>` },
  ];
};
/** The first rows of Pascal's triangle. One number in the last row is missing. */
function pascal(rows: number, gap: number) {
  const row = (n: number) => Array.from({ length: n + 1 }, (_, k) => choose(n, k)), text = (n: number, k: number) => n === rows && k === gap ? '?' : `${choose(n, k)}`;
  return figure(34 * rows + 34, `A triangle of numbers. ${Array.from({ length: rows + 1 }, (_, n) => `Row ${n}: ${row(n).map((_, k) => text(n, k)).join(', ').replace('?', 'unknown')}.`).join(' ')}`,
    Array.from({ length: rows + 1 }, (_, n) => row(n).map((_, k) => say(160 + 42 * (k - n / 2), 24 + 34 * n, text(n, k), text(n, k) === '?' ? 't2' : '')).join('')).join(''));
}

// ---- Vectors

const vector = (p: number | string, q: number | string) => `(${typeof p === 'number' ? neg(p) : p},\u00a0${typeof q === 'number' ? neg(q) : q})`;
const dotSteps = (p: number, q: number, s: number, t: number, end: string): Stop[] => [
  { say: 'Multiply the two first numbers.', line: `${neg(p)} × ${par(s)} = <b>${neg(p * s)}</b>` },
  { say: 'Multiply the two second numbers.', line: `${neg(q)} × ${par(t)} = <b>${neg(q * t)}</b>` },
  { say: end, line: `${neg(p * s)} + ${par(q * t)} = <b>${neg(p * s + q * t)}</b>` },
];

// ---- Derivatives

const D_ = '\u2060′';
/** f′(p) for f(x) = Axᵏ. */
const slopeSteps = (A: number, k: number, p: number): Stop[] => [
  { say: `The exponent ${k} comes down in front. Then it gets 1 smaller: ${k - 1}.`, line: `${f}′(${x}) = <u>${neg(A)} · ${k}</u>${xTo(k - 1)}` },
  { say: `${neg(A)} · ${k} is ${neg(A * k)}. This is the derivative.`, line: `${f}′(${x}) = <b>${neg(A * k)}</b>${xTo(k - 1)}` },
  { say: `Now put in ${neg(p)} for ${x}.`, clear: true, line: k > 2 ? `${neg(A * k)} · <u>${X(par(p), k - 1)}</u>` : `<u>${neg(A * k)} · ${par(p)}</u>` },
  ...(k > 2 ? [{ say: `${X(par(p), k - 1)} is ${neg(p ** (k - 1))}.`, line: `= <u>${neg(A * k)} · <b>${par(p ** (k - 1))}</b></u>` }] : []),
  { say: `${neg(A * k)} · ${par(p ** (k - 1))} is ${neg(A * k * p ** (k - 1))}. So ${f}′(${neg(p)}) is ${neg(A * k * p ** (k - 1))}.`, line: `= <b>${neg(A * k * p ** (k - 1))}</b>` },
];
/** f′g + fg′ from the four numbers. */
const stripSteps = (p: number, q: number, s: number, t: number, z = ''): Stop[] => [
  { say: `Only ${f} changes in the first part. Multiply ${f}′ by ${g}.`, line: `${f}′${g} = ${neg(q)} × ${par(s)} = <b>${neg(q * s)}</b>` },
  { say: `Only ${g} changes in the second part. Multiply ${f} by ${g}′.`, line: `${f}${g}′ = ${neg(p)} × ${par(t)} = <b>${neg(p * t)}</b>` },
  { say: `Add the two parts.${z}`, line: `${neg(q * s)} + ${par(p * t)} = <b>${neg(q * s + p * t)}</b>` },
];
/** (f′g − fg′) ÷ g² from the four numbers. */
const quotientSteps = (p: number, q: number, s: number, t: number): Stop[] => {
  const w = q * s - p * t, D = s * s, k = gcd(w, D), end = fr(w, D), show = end.show ?? neg(end.a);
  return [
    { say: `The top starts with ${f}′ times ${g}.`, line: `${f}′${g} = ${neg(q)} × ${s} = <b>${neg(q * s)}</b>` },
    { say: `Then comes ${f} times ${g}′.`, line: `${f}${g}′ = ${p} × ${par(t)} = <b>${neg(p * t)}</b>` },
    { say: 'Take the second one away from the first. That is the top.', line: `${neg(q * s)} − ${par(p * t)} = <b>${neg(w)}</b>` },
    { say: `The bottom is ${g}².`, line: `${s}² = <b>${D}</b>` },
    { say: k > 1 ? `Put the top over the bottom. Then divide both by ${k}.` : 'Put the top over the bottom.', line: `${w < 0 ? '−' : ''}${F(Math.abs(w), D)}${k > 1 ? ` = <b>${show}</b>` : ''}` },
  ];
};
/** What is in the bracket of a chain problem. */
const inner = (A: number, B: number) => `${term(A, 1)} ${sg(B)}`;
/** The derivative of (Ax + B)ᵏ. */
const chainSteps = (A: number, B: number, k: number): Stop[] => {
  const u = inner(A, B);
  return [
    { say: `The outside is a power. Its ${k} comes down in front, and the exponent gets 1 smaller. The inside stays as it is.`, line: `${k}(${u})${k > 2 ? `<sup>${k - 1}</sup>` : ''}` },
    { say: `Now the inside. Its derivative is ${neg(A)}, because it grows by ${neg(A)} when ${x} grows by 1.`, line: `(${u})${D_} = <b>${neg(A)}</b>` },
    { say: 'Multiply the two numbers.', line: `${k} · ${par(A)} = <b>${neg(k * A)}</b>` },
    { say: 'So this is the derivative.', line: `${neg(k * A)}(${u})${k > 2 ? `<sup>${k - 1}</sup>` : ''}` },
  ];
};

const SIN = `sin\u00a0${x}`, COS = `cos\u00a0${x}`, EXP = X(e, x), LN = `ln\u00a0${x}`;
/** With a number in front of it. 1 is not written. */
const times = (n: number, s: Html) => `${n === 1 ? '' : n === -1 ? '−' : neg(n)}${n === 1 || n === -1 ? '' : s === EXP || s === x ? '' : ' '}${s}`;

// ---- Areas

/** The area under Axᵏ from p to q. m is A ÷ (k + 1). */
const areaSteps = (A: number, k: number, p: number, q: number): Stop[] => {
  const m = A / (k + 1), at = (v: number) => m * v ** (k + 1), put = (v: number) => `${m > 1 ? `${m} · ` : ''}${X(v, k + 1)}${v > 1 && m > 1 ? ` = ${m} · ${v ** (k + 1)}` : ''} = <b>${at(v)}</b>`;
  return [
    { say: `Go back from the derivative. The exponent goes up by 1, to ${k + 1}. Then divide by ${k + 1}.`, line: `<u>${A} · ${F(xTo(k + 1), k + 1)}</u>` },
    { say: `${A} ÷ ${k + 1} is ${m}. This is the integral.`, line: `= <b>${term(m, k + 1)}</b>` },
    { say: `Put in the upper end, ${q}.`, clear: true, line: put(q) },
    p ? { say: `Put in the lower end, ${p}.`, line: put(p) } : { say: 'Put in the lower end, 0. That gives 0.', line: `${m > 1 ? `${m} · ` : ''}${X(0, k + 1)} = <b>0</b>` },
    { say: 'Subtract. What is left is the area between the two ends.', line: `${at(q)} − ${at(p)} = <b>${at(q) - at(p)}</b>` },
  ];
};
/** The area under y = xᵏ from p to q, in blue. The curve is made as tall as the picture. */
function under(k: number, p: number, q: number) {
  const end = q + .35, X_ = (v: number) => 60 + 210 * v / end, Y = (v: number) => 132 - 112 * (v / end) ** k, curve = (from: number, to: number) => Array.from({ length: 41 }, (_, j): Point => { const v = from + (to - from) * j / 40; return [X_(v), Y(v)]; }), path = (ps: Point[]) => `M${ps.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}`;
  return figure(164, `A curve that starts at 0 and goes up. The area under it is blue from ${p} to ${q}.`,
    shape([[X_(p), 132], ...curve(p, q), [X_(q), 132]], 'k1') + line('M44 132H284M60 146V10', 'w0') + line(path(curve(0, end)), 'w2')
    + [...new Set([0, p, q])].map(v => say(X_(v) - (v ? 0 : 9), 154, v, 'sm')).join(''));
}

export const GRADE12: Record<string, Make[]> = {
  exact: [
    () => {
      const k = rnd(0, 4), sine = pick([true, false]), m = sine ? k : 4 - k, z = VALUES[m], name = sine ? 'sin' : 'cos', out = [' = 0', ` = ${HALF}`, '', '', ` = ${F(2, 2)} = 1`][m];
      return {
        q: `${name} ${ANGLES[k]}° = ?`, ...among(z, VALUES.flatMap((v, j) => j === m ? [] : [[v, `That is ${name} ${ANGLES[sine ? j : 4 - j]}°.`] as [Html, Html]])),
        how: `${rowSay(sine)} ${ANGLES[k]}° is the ${NTH[k]} angle: ${F(`√${m}`, 2)}${out}.`, steps: valueSteps(sine, k),
      };
    },
    () => {
      const k = rnd(0, 4), sine = pick([true, false]), m = sine ? k : 4 - k, d = ANGLES[k], [name, other] = sine ? ['sin', 'cos'] : ['cos', 'sin'];
      return {
        q: `${A_} is an angle from 0° to 90°, and ${nb(`${name} ${A_} = ${VALUES[m]}.`)} How big is ${A_}?`, a: d, unit: '°',
        miss: slips(d, [[90 - d, `${other} ${90 - d}° is ${VALUES[m]}. But this is about the ${sine ? 'sine' : 'cosine'}.`]]),
        tip: sine ? 'From 0° to 90° the sine goes up: √0, √1, √2, √3, √4, all over 2.' : 'From 0° to 90° the cosine goes down: √4, √3, √2, √1, √0, all over 2.',
        how: `${rowSay(sine)} ${VALUES[m]} is the ${NTH[k]} one, so ${A_} is the ${NTH[k]} angle: ${d}°.`,
        steps: [
          { say: `${rowSay(sine)}${[' 0 is √0 over 2.', ` ${HALF} is √1 over 2.`, '', '', ' 1 is √4 over 2.'][m]} So ${VALUES[m]} is the ${NTH[k]} one.`, line: marked(roots(sine), k) },
          { say: `The angles are 0°, 30°, 45°, 60° and 90°. Take the ${NTH[k]} one.`, line: marked(ANGLES.map(v => `${v}°`), k) },
          { say: `So ${A_} is ${d}°.`, line: `${name} <b>${d}°</b> = ${VALUES[m]}` },
        ],
      };
    },
    () => {
      const m = rnd(0, 4), options = (fits: boolean) => WORTH.filter(([, w]) => (w === m) === fits).map(([x, , why, line]): Option => [x, why, line]);
      return { kind: 'all', q: `Which are equal to ${VALUES[m]}?`, how: 'For 0°, 30°, 45°, 60° and 90° the sines are √0, √1, √2, √3 and √4, all over 2. The cosines are the same list backward.', ...sift(options(true), options(false)) };
    },
    () => {
      const k = rnd(1, 3), high = pick([true, false]), d = ANGLES[k], m = high ? k : 4 - k, name = high ? 'sin' : 'cos', [sin, cos] = [VALUES[k], VALUES[4 - k]], where = high ? 'How high is the point' : 'How far to the right is the point';
      return {
        q: `The circle has radius 1. ${where}?`, pic: quarter(d, high),
        ...among(VALUES[m], [...(k === 2 ? [] : [[high ? cos : sin, high ? `That is cos ${d}°, how far to the right the point is.` : `That is sin ${d}°, how high the point is.`] as [Html, Html]]), ...[1, 2, 3].filter(j => j !== k && j !== 4 - k).map((j): [Html, Html] => [VALUES[j], `That is ${name} ${ANGLES[high ? j : 4 - j]}°. This angle is ${d}°.`]), ['1', 'That is the radius. The point is not that far away.']]),
        how: `${high ? 'The sine of the angle is how high the point is.' : 'The cosine of the angle is how far to the right the point is.'} ${name} ${d}° is ${VALUES[m]}.`,
        steps: [{ say: `The radius is 1. So ${high ? 'the sine of the angle is how high the point is' : 'the cosine of the angle is how far to the right it is'}.`, line: `? = ${name} ${d}°` }, ...valueSteps(high, k).slice(1)],
      };
    },
    () => {
      const n = 2 * rnd(2, 8), t = n / 2, [q, name, value, root, unit] = pick<[Html, string, Html, string, string]>([
        [`A slide is ${n} meters long. It makes an angle of 30° with the ground. How high is its top?`, 'sin 30°', HALF, '', 'm'],
        [`A ladder of ${n} meters leans on a wall. It makes an angle of 60° with the ground. How far is its foot from the wall?`, 'cos 60°', HALF, '', 'm'],
        [`${n} · sin 60° = ? √3`, 'sin 60°', ROOT3, '√3', ''], [`${n} · cos 30° = ? √3`, 'cos 30°', ROOT3, '√3', ''], [`${n} · sin 45° = ? √2`, 'sin 45°', ROOT2, '√2', ''], [`${n} · cos 45° = ? √2`, 'cos 45°', ROOT2, '√2', ''],
      ]), slide = name === 'sin 30°';
      return {
        q, a: t, ...(unit && { unit }),
        miss: root ? [[n, `${name} is ${value}. So ${n} has to be divided by 2 as well.`], [2 * n, `${name} is ${value}. That divides ${n} by 2, it does not double it.`]] : [[2 * n, `Multiply ${n} by ${HALF}. Do not divide by it.`], [n, `That is the whole ${slide ? 'slide' : 'ladder'}. Multiply it by ${name}.`]],
        tip: root ? `What is ${name}? Put it in.` : `The ${slide ? 'slide' : 'ladder'} is the longest side of a right triangle. Multiply it by ${name}.`,
        how: root ? `${name} is ${value}, and ${n} ÷ 2 = ${t}. So it is ${t}${root}.` : `The ${slide ? 'height' : 'way to the wall'} is ${n} · ${name}. ${name} is ${HALF}, so it is ${t} m.`,
        steps: [
          ...(root ? [] : [{ say: `The ${slide ? 'slide' : 'ladder'}, the ground and the ${slide ? 'height' : 'wall'} make a right triangle. The longest side is ${n} m.`, line: `? = ${n} · ${name}` }]),
          { say: `First find ${name}.`, line: `${n} · <u>${name}</u>` },
          { say: `${name} is ${value}.`, line: `= <u>${n} · <b>${value}</b></u>` },
          { say: root ? `Divide ${n} by the 2 on the bottom. That is ${t}, and the ${root} stays.` : `Half of ${n} is ${t}. So it is ${t} m.`, line: `= <b>${t}${root || ' m'}</b>` },
        ],
      };
    },
    () => {
      const n = 2 * rnd(2, 6), t = n / 2, [lines, a, why, how, steps] = pick<[Html[], number, Html, Html, Stop[]]>([
        [[`${n} · cos 60°`, `= ${n} · ${ROOT3}`, `= ${t}√3`], 1, `${ROOT3} is sin 60°. The cosines go down, and cos 60° is ${HALF}.`, `cos 60° is ${HALF}, so it is ${t}.`, [{ say: `cos 60° is ${HALF}.`, line: `${n} · <u>cos 60°</u>` }, { say: 'Put it in.', line: `= <u>${n} · <b>${HALF}</b></u>` }, { say: `Half of ${n} is ${t}.`, line: `= <b>${t}</b>` }]],
        [[`${n} · sin 60°`, `= ${n} · 2 · sin 30°`, `= ${n} · 2 · ${HALF}`, `= ${n}`], 1, `Twice the angle is not twice the sine. sin 60° is ${ROOT3}.`, `sin 60° is ${ROOT3}, so it is ${t}√3.`, [{ say: `sin 60° is ${ROOT3}.`, line: `${n} · <u>sin 60°</u>` }, { say: 'Put it in.', line: `= <u>${n} · <b>${ROOT3}</b></u>` }, { say: `${n} ÷ 2 is ${t}.`, line: `= <b>${t}√3</b>` }]],
        [[`${n} · sin² 45°`, `= ${n} · ${ROOT2} · ${ROOT2}`, `= ${n} · ${F(2, 2)}`, `= ${n}`], 2, 'Multiply the bottoms too: 2 · 2 = 4.', `${ROOT2} · ${ROOT2} is ${F(2, 4)}, or ${HALF}. So it is ${t}.`, [{ say: `sin 45° is ${ROOT2}. Squared means times itself.`, line: `${n} · <u>${ROOT2} · ${ROOT2}</u>` }, { say: '√2 · √2 is 2, and 2 · 2 is 4.', line: `= <u>${n} · <b>${F(2, 4)}</b></u>` }, { say: `${F(2, 4)} is ${HALF}, and half of ${n} is ${t}.`, line: `= <b>${t}</b>` }]],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how, steps };
    },
  ],
  lsin: [
    () => {
      const [m, n] = shuffle([2, 3, 4, 5, 6, 7, 8, 9]), R = pick([10, 20, 30, 40, 50]), [sA, sB] = [tenth(m), tenth(n)], [p, z] = [R * m / 10, R * n / 10], [s, t] = pick([['a', 'b'], ['b', 'c'], ['a', 'c'], ['b', 'a']]), S = s.toUpperCase(), T = t.toUpperCase();
      return {
        q: `In a triangle, side ${i(s)} is across from angle ${i(S)}, and side ${i(t)} is across from angle ${i(T)}. Here ${i(s)} = ${p}, sin ${i(S)} = ${sA} and sin ${i(T)} = ${sB}. How long is ${i(t)}?`, a: z,
        miss: slips(z, [[R, `That is ${p} ÷ ${sA}. Now multiply it by sin ${i(T)}.`], [mostly(p * sA / sB), `Turn it around. ${i(s)} goes with sin ${i(S)}, so divide ${p} by ${sA}.`], [mostly(p * sB), `First divide ${p} by its own sine, ${sA}. Then multiply by ${sB}.`]]),
        tip: `Divide ${i(s)} by its own sine first. ${i(t)} divided by its sine gives the same number.`,
        how: `${p} ÷ ${sA} = ${R}. ${i(t)} divided by ${sB} is ${R} too. So ${i(t)} is ${R} · ${sB} = ${z}.`,
        steps: acrossSteps(i(t), `${p}`, `${sA}`, `${sB}`, `${R}`, `${p} ÷ ${sA} is the same as ${10 * p} ÷ ${m}. That is ${R}.`, `${z}`),
      };
    },
    () => {
      const [m, n] = shuffle([2, 3, 4, 5, 6, 7, 8, 9]), R = pick([10, 20, 30, 40, 50]), [sA, sB] = [tenth(m), tenth(n)], [p, q] = [R * m / 10, R * n / 10], longer = q > p;
      return {
        q: `In a triangle, side ${a_} is across from angle ${A_}, and side ${b_} is across from angle ${B_}. Here ${a_} = ${p}, ${b_} = ${q} and sin ${A_} = ${sA}. What is sin ${B_}?`, a: sB,
        miss: slips(sB, [[mostly(sA * p / q), `${b_} is ${longer ? 'longer' : 'shorter'} than ${a_}. So its sine has to be ${longer ? 'bigger' : 'smaller'} than ${sA}, not ${longer ? 'smaller' : 'bigger'}.`], [R, `That is ${p} ÷ ${sA}. ${b_} divided by its sine gives the same number.`], [mostly(R / q), 'Turn it around. A side divided by its sine gives this number, not the other way.']]),
        tip: `Divide ${a_} by its own sine first. ${b_} divided by its sine gives the same number.`,
        how: `${p} ÷ ${sA} = ${R}. ${q} divided by sin ${B_} is ${R} too. So sin ${B_} is ${q} ÷ ${R} = ${sB}.`,
        steps: [
          { say: PARTNERS, line: `${F(q, `sin ${B_}`)} = <u>${F(p, sA)}</u>` },
          { say: `${p} ÷ ${sA} is the same as ${10 * p} ÷ ${m}. That is ${R}.`, line: `${F(q, `sin ${B_}`)} = <b>${R}</b>` },
          { say: `Which number goes into ${q} exactly ${R} times? It is ${q} ÷ ${R}.`, line: `sin ${B_} = <u>${q} ÷ ${R}</u>` },
          { say: `${q} ÷ ${R} is ${sB}.`, line: `sin ${B_} = <b>${sB}</b>` },
        ],
      };
    },
    () => {
      const k = rnd(3, 12), n = 2 * k, [A, B, known, sA, sB, root] = pick<[number, number, string, Html, Html, string]>([[30, 45, `${k}`, HALF, ROOT2, '√2'], [30, 120, `${k}`, HALF, ROOT3, '√3'], [45, 30, `${k}√2`, ROOT2, HALF, ''], [120, 30, `${k}√3`, ROOT3, HALF, '']]);
      const half = root ? `sin 30° is ${HALF}. Dividing by ${HALF} is the same as multiplying by 2.` : `sin ${A}° is ${sA}. Dividing by it is multiplying by 2 and dividing by √${A === 45 ? 2 : 3}.`, wide = B === 120 ? ' sin 120° is the same as sin 60°.' : '';
      return {
        q: root ? `In this triangle, ${b_} = ? ${root}` : `How long is ${b_} in this triangle?`, a: k,
        pic: trio(byAngles(A, B), [known, b_, ''], [`${A}°`, `${B}°`, ''], `A triangle with an angle of ${A}° and an angle of ${B}°. The side across from ${A}° is ${known}. The side across from ${B}° is b.`),
        miss: root ? [[n, `That is ${k} ÷ ${HALF}. Now multiply it by sin ${B}°, which is ${sB}.`], [k / 2, `Dividing by ${HALF} is not taking half. It doubles.`]] : [[n, `That is ${known} ÷ sin ${A}°. Now multiply it by sin 30°, which is ${HALF}.`], [2 * n, `Multiply ${n} by ${HALF} at the end. Do not divide by it.`]],
        tip: `Divide ${known} by sin ${A}°, which is ${sA}. Then multiply by sin ${B}°, which is ${sB}.`,
        how: `${known} ÷ sin ${A}° = ${n}. So ${b_} is ${n} · sin ${B}°, or ${n} · ${sB} = ${k}${root}.`,
        steps: acrossSteps(b_, known, `sin ${A}°`, `sin ${B}°`, `${n}`, `${half} That gives ${n}.`, `${k}${root}`, sB, wide),
      };
    },
    () => {
      const [A, B] = shuffle([35, 40, 50, 55, 65, 70, 75]), k = rnd(4, 15), s = (d: number) => `sin\u00a0${d}°`, known = F(k, s(A)), right = F(x, s(B));
      return {
        q: `Which is equal to ${known}?`, pic: trio(byAngles(A, B), [`${k}`, x, ''], [`${A}°`, `${B}°`, ''], `A triangle with an angle of ${A}° and an angle of ${B}°. The side across from ${A}° is ${k}. The side across from ${B}° is x.`),
        ...among(right, [[F(x, s(A)), `${x} is across from the angle of ${B}°. So ${x} goes with sin ${B}°.`], [F(x, `${B}°`), `Twice the angle does not make the side twice as long. Divide by the sine of ${B}°.`], [`${x} · ${s(B)}`, `Divide ${x} by its sine. Here it is multiplied.`]]),
        how: `${x} is across from ${B}°, and ${k} is across from ${A}°. ${PARTNERS}`,
        steps: [
          { say: `The side ${k} is across from the angle of ${A}°. So these two go together.`, line: known },
          { say: `Look across from ${x}. There is the angle of ${B}°.`, line: right },
          { say: PARTNERS, line: `${known} = ${right}` },
        ],
      };
    },
    () => {
      const [p, m, n] = pick(SINES), [sA, sB] = [tenth(m), tenth(n)], R = p / sA, z = mostly(R * sB), W = mostly(p / sB), other = mostly(W * sA), first = [`${a_} = ${p}`, `sin ${A_} = ${sA}`, `sin ${B_} = ${sB}`].map(nb).join(', ');
      const [lines, a, why] = pick<Worked>([
        [[first, `${F(b_, sA)} = ${F(p, sB)}`, `${b_} = ${W} · ${sA}`, `${b_} = ${other}`], 1, `${a_} goes with sin ${A_}, and ${b_} goes with sin ${B_}. Here they are switched.`],
        [[first, `${F(b_, sB)} = ${F(p, sA)}`, `${F(b_, sB)} = ${mostly(R)}`, `${b_} = ${mostly(R)} ÷ ${sB}`, `${b_} = ${mostly(R / sB)}`], 3, `${b_} was divided by ${sB}. To undo that, multiply by ${sB}.`],
        [[first, `${b_} · ${sB} = ${p} · ${sA}`, `${b_} · ${sB} = ${mostly(p * sA)}`, `${b_} = ${other}`], 1, 'Each side has to be divided by its own sine. Here they are multiplied.'],
      ]);
      return {
        kind: 'mistake', q: `Someone looks for side ${b_}. Which line has the mistake?`, lines, a, why, how: `${p} ÷ ${sA} = ${mostly(R)}, and ${mostly(R)} · ${sB} = ${z}. So ${b_} is ${z}.`,
        steps: acrossSteps(b_, `${p}`, `${sA}`, `${sB}`, `${mostly(R)}`, `${p} ÷ ${sA} is the same as ${10 * p} ÷ ${m}. That is ${mostly(R)}.`, `${z}`),
      };
    },
  ],
  lcos: [
    () => {
      const [m, n, A, z] = pick(ARMS), [p, q] = shuffle([m, n]);
      return { q: `Two sides of a triangle are ${p} and ${q}, with ${A}° between them. How long is the third side?`, a: z, miss: armSlips(p, q, z), tip: armTip(p, q, A), how: armHow(p, q, A, z), steps: armSteps(p, q, A, z) };
    },
    () => {
      const [m, n, A, z] = pick(ARMS), [p, q] = shuffle([m, n]), [story, unit, end] = pick([
        [`Two straight roads leave a town, with ${A}° between them. A lake is ${p} km down one road, and a farm is ${q} km down the other. How far is it from the lake straight to the farm?`, 'km', `So it is ${z} km to the farm.`],
        [`Two boats leave a harbor, with ${A}° between their ways. One goes ${p} km, and the other goes ${q} km. How far apart are they then?`, 'km', `So they are ${z} km apart.`],
        [`A tent has two poles that start at the same point, with ${A}° between them. They are ${p} m and ${q} m long. How long is a rope from one end to the other?`, 'm', `So the rope is ${z} m long.`],
      ].slice(0, Math.max(p, q) > 8 ? 2 : 3));
      return { q: story, a: z, unit, miss: armSlips(p, q, z), tip: `The two ways and the line between their ends make a triangle. ${armTip(p, q, A)}`, how: armHow(p, q, A, z), steps: armSteps(p, q, A, z, end) };
    },
    () => {
      const [m, n, A, z] = pick(ARMS), [p, q] = shuffle([m, n]);
      return {
        q: 'How long is the side with the question mark?', pic: trio(byArms(p, q, A), ['?', `${q}`, `${p}`], [`${A}°`, '', ''], `A triangle with sides ${p} and ${q} and an angle of ${A}° between them. The third side is unknown.`), a: z,
        miss: armSlips(p, q, z), tip: armTip(p, q, A), how: armHow(p, q, A, z), steps: armSteps(p, q, A, z),
      };
    },
    () => {
      const [m, n, A, z] = pick(ARMS), [p, q] = shuffle([m, n]), sum = p * p + q * q, two = 2 * p * q, sharp = A === 60, value = `${sharp ? '' : '−'}${HALF}`;
      return {
        q: `The sides of a triangle are ${p}, ${q} and ${z}. How big is the angle across from the side ${z}?`, a: A, unit: '°',
        miss: [[180 - A, `cos ${180 - A}° is ${sharp ? '−' : ''}${HALF}. But here ${z}² is ${sharp ? 'smaller' : 'bigger'} than ${p}² + ${q}², so the angle is ${sharp ? 'smaller' : 'bigger'} than 90°.`], [90, `Then ${p}² + ${q}² would be ${z}². But ${sum} is not ${z * z}.`]],
        tip: `Compare ${z}² with ${p}² + ${q}². The difference is 2 · ${p} · ${q} times the cosine of the angle.`,
        how: `${p}² + ${q}² − ${z}² = ${neg(sum - z * z)}. Divide by 2 · ${p} · ${q} = ${two}. The cosine is ${value}, so the angle is ${A}°.`,
        steps: [
          { say: `Put the three sides into the rule. The side across from the angle stands alone.`, line: `${z * z} = ${sum} − ${two} · cos ${C_}` },
          { say: `So ${two} · cos ${C_} is what was taken away from ${sum}.`, line: `${sum} − ${z * z} = <b>${neg(sum - z * z)}</b>` },
          { say: `Divide by ${two}.`, line: `cos ${C_} = ${neg(sum - z * z)} ÷ ${two} = <b>${value}</b>` },
          { say: `Which angle has the cosine ${value}? It is ${A}°.`, line: `${C_} = <b>${A}°</b>` },
        ],
      };
    },
    () => {
      const [p, q] = shuffle([3, 4, 5, 6, 7, 8, 9, 10]), d = pick([35, 50, 65, 75, 80, 100, 105, 115, 130, 145]), sum = `${p}² + ${q}²`, wide = d > 90, sign = (s: string) => `${c_}² ${s} ${sum}`, [less, more] = [sign('&lt;'), sign('&gt;')];
      return {
        q: `Two sides of a triangle are ${p} and ${q}, with ${d}° between them. What is true for the third side, ${c_}?`,
        ...one(wide ? more : less, [wide ? less : more, sign('=')]),
        no: { [wide ? less : more]: wide ? `${d}° is wider than a right angle. That makes ${c_} longer, not shorter.` : `${d}° is narrower than a right angle. That makes ${c_} shorter, not longer.`, [sign('=')]: `That is only true for a right angle. This angle is ${d}°.` },
        how: `For 90° they are equal. ${d}° is ${wide ? 'wider, so the third side is longer' : 'narrower, so the third side is shorter'}. The rule says the same, because cos ${d}° is ${wide ? 'negative' : 'positive'}.`,
        steps: [
          { say: 'Compare with a right triangle. There the two squares make the third one.', line: `90°: ${sign('=')}` },
          { say: `The rule takes 2 · ${p} · ${q} · cos ${d}° away. From 0° to 90° a cosine is positive, and from 90° to 180° it is negative.`, line: `cos ${d}° ${wide ? '&lt;' : '&gt;'} 0` },
          { say: wide ? 'Subtracting a negative number is adding. So the square is bigger.' : 'So something is taken away, and the square is smaller.', line: `${d}°: ${wide ? more : less}` },
        ],
      };
    },
    () => {
      const [m, n, , z] = pick(ARMS.filter(([m, n, A]) => A === 60 && m < 9 && n < 17)), [p, q] = shuffle([m, n]), [s, t, , w] = pick(ARMS.filter(([m, , A]) => A === 120 && m < 7)), sum = p * p + q * q, C2 = `${c_}² = `;
      const sharp = `sides ${p} and ${q}, 60° between`, wide = `sides ${s} and ${t}, 120° between`, start = `${C2}${sum} − ${2 * p * q} · ${HALF}`;
      const [lines, a, why, big] = pick<[Html[], number, Html, boolean]>([
        [[wide, `${C2}${s * s + t * t} − ${2 * s * t} · (−${HALF})`, `${C2}${s * s + t * t} − ${s * t}`, `${C2}${s * s + t * t - s * t}`], 2, `${2 * s * t} · (−${HALF}) is −${s * t}. Subtracting −${s * t} is adding ${s * t}.`, true],
        [[sharp, start, `${C2}${sum} − ${p * q}`, `${c_} = ${z * z}`], 3, `${z * z} is ${c_}². Take the square root: ${c_} is ${z}.`, false],
        [[sharp, `${C2}${p}² + ${q}²`, `${C2}${sum}`, `${c_} = √${sum}`], 1, `That works only for an angle of 90°. Here 2 · ${p} · ${q} · cos 60° has to be taken away.`, false],
        [[sharp, start, `${C2}${neg((p - q) ** 2)} · ${HALF}`, `${C2}${(p - q) ** 2 / 2}`], 2, `Multiply before you subtract. ${2 * p * q} · ${HALF} is ${p * q}.`, false],
      ]);
      return { kind: 'mistake', q: 'Someone looks for the third side. Which line has the mistake?', lines, a, why, how: big ? armHow(s, t, 120, w) : armHow(p, q, 60, z), steps: big ? armSteps(s, t, 120, w) : armSteps(p, q, 60, z) };
    },
  ],
  dblang: [
    () => {
      const sine = pick([true, false]), [m, n, z] = pick(TRIPLES.filter(([k]) => sine || k !== 5)), [p, q] = shuffle([m, n]), Z = z * z, w = sine ? 2 * p * q : q * q - p * p;
      return {
        q: `${nb(`sin θ = ${F(p, z)}`)} and ${nb(`cos θ = ${F(q, z)}.`)} What is ${sine ? 'sin' : 'cos'} 2θ?`, ...fr(w, Z),
        miss: slips(w / Z, sine ? [[p * q / Z, 'That is sin θ times cos θ. There are two such parts, so multiply it by 2.'], [2 * p / z, 'That is 2 sin θ. Multiply it by cos θ too.']] : [[1, 'That is cos² θ + sin² θ. Take sin² θ away.'], [-w / Z, 'Start with cos² θ. Then take sin² θ away.'], [2 * p * q / Z, 'That is sin 2θ. For the cosine, square both and subtract.'], [2 * q / z, 'That is 2 cos θ. Twice the angle is not twice the cosine.']]),
        tip: sine ? 'Multiply sin θ by cos θ. Then multiply that by 2.' : 'Square cos θ and square sin θ. Then take the second one away from the first.',
        how: sine ? `On top, 2 · ${p} · ${q} = ${w}. Below, ${z} · ${z} = ${Z}. So it is ${F(w, Z)}.` : `cos² θ is ${F(q * q, Z)}, and sin² θ is ${F(p * p, Z)}. ${q * q} − ${p * p} = ${neg(w)}, so it is ${w < 0 ? '−' : ''}${F(Math.abs(w), Z)}.`, steps: doubleSteps(sine, p, q, z),
      };
    },
    () => {
      const d = pick([10, 15, 20, 25, 35, 40]), sine = pick([true, false]), back = pick([true, false]), [s, k] = [`sin\u00a0${d}°`, `cos\u00a0${d}°`], long = sine ? `2\u00a0${s} ${k}` : `cos²\u00a0${d}° − sin²\u00a0${d}°`, short = `${sine ? 'sin' : 'cos'} ${2 * d}°`;
      return {
        q: `Which is the same as ${back ? short : long}?`,
        ...(back ? among(long, sine ? [[`2 ${s}`, 'Twice the angle is not twice the sine. The cosine is missing.'], [`cos²\u00a0${d}° − sin²\u00a0${d}°`, `That is cos ${2 * d}°.`], [`${s} ${k}`, 'There are two such parts. The 2 is missing.']] : [[`2 ${k}`, 'Twice the angle is not twice the cosine.'], [`2\u00a0${s} ${k}`, `That is sin ${2 * d}°.`], [`cos²\u00a0${d}° + sin²\u00a0${d}°`, 'That is always 1. The second part is taken away.']])
          : among(short, [sine ? [`cos ${2 * d}°`, `That is cos² ${d}° − sin² ${d}°.`] : [`sin ${2 * d}°`, `That is 2 ${s} ${k}.`], sine ? [s, 'The angle doubles here.'] : ['1', `That is cos² ${d}° + sin² ${d}°. Here the second part is taken away.`], sine ? [`2 sin ${2 * d}°`, 'The 2 is used up when the angle doubles.'] : [k, 'The angle doubles here.']])),
        how: `The angle doubles: 2 · ${d}° = ${2 * d}°. ${sine ? '2 sin θ cos θ is sin 2θ.' : 'cos² θ − sin² θ is cos 2θ.'}`,
        steps: [
          { say: sine ? 'sin 2θ has one part twice. That part is a sine times a cosine.' : 'cos 2θ is the square of the cosine minus the square of the sine.', line: sine ? 'sin 2θ = 2 sin θ cos θ' : 'cos 2θ = cos² θ − sin² θ' },
          { say: back ? `Here 2θ is ${2 * d}°. So θ is half of that.` : `Here θ is ${d}°. So 2θ is twice that.`, line: back ? `${2 * d}° ÷ 2 = <b>${d}°</b>` : `2 · ${d}° = <b>${2 * d}°</b>` },
          { say: 'So these two are the same.', line: `${short} = ${long}` },
        ],
      };
    },
    () => {
      const sine = pick([true, false]), v = pick(['θ', 'x', 'α']), t = v === 'x' ? x : v, [s, k] = [`sin ${t}`, `cos ${t}`], [s2, k2] = [`sin² ${t}`, `cos² ${t}`], ones = `${s2} + ${k2} = 1`;
      return {
        kind: 'all', q: `Which are equal to ${sine ? 'sin' : 'cos'} 2${t} for every angle ${t}?`, how: sine ? `sin 2${t} is 2 ${s} ${k}. The order of the two does not matter.` : `cos 2${t} is ${k2} − ${s2}. And ${s2} + ${k2} is 1, so you can also write it with only one of them.`,
        ...sift(sine ? [
          [`2 ${s} ${k}`, 'This is the rule.', `sin 2${t} = 2 ${s} ${k}`], [`2 ${k} ${s}`, 'This is the rule with the two factors in the other order.', `${k} ${s} = ${s} ${k}`], [`sin (${t} + ${t})`, `${t} + ${t} is 2${t}.`, `${t} + ${t} = 2${t}`], [`${s} ${k} + ${k} ${s}`, `Both parts are the same. Together they make 2 ${s} ${k}.`, `2 ${s} ${k} = sin 2${t}`],
        ] : [
          [`${k2} − ${s2}`, 'This is the rule.', `cos 2${t} = ${k2} − ${s2}`], [`1 − 2 ${s2}`, `${k2} is 1 − ${s2}. Take ${s2} away once more.`, `1 − ${s2} − ${s2}`], [`2 ${k2} − 1`, `${s2} is 1 − ${k2}. Taking that away leaves 2 ${k2} − 1.`, `${k2} − (1 − ${k2})`], [`cos (${t} + ${t})`, `${t} + ${t} is 2${t}.`, `${t} + ${t} = 2${t}`],
        ], sine ? [
          [`2 ${s}`, `At 90° this is 2, and sin 180° is 0. The cosine is missing.`, '2 · sin 90° = 2'], [`${s} ${k}`, 'This is only half of it. The 2 is missing.', `sin 2${t} = 2 ${s} ${k}`], [`${s2}`, `This is ${s} times itself. At 90° it is 1, and sin 180° is 0.`, 'sin² 90° = 1'], [`${k2} − ${s2}`, `This is cos 2${t}.`, `cos 2${t} = ${k2} − ${s2}`], [`2 sin 2${t}`, 'The 2 is there twice now. It is used up when the angle doubles.', `2 ${s} ${k} = sin 2${t}`],
        ] : [
          [`2 ${k}`, 'At 0° this is 2, and cos 0° is 1.', '2 · cos 0° = 2'], [`${k2} + ${s2}`, 'This is 1 for every angle.', ones], [`${s2} − ${k2}`, 'The order is wrong. The square of the cosine comes first.', `cos 2${t} = ${k2} − ${s2}`], [`2 ${s} ${k}`, `This is sin 2${t}.`, `sin 2${t} = 2 ${s} ${k}`], [`${k2}`, `This is only the first part. ${s2} has to be taken away.`, `cos 2${t} = ${k2} − ${s2}`],
        ]),
      };
    },
    () => pick<() => NumberProblem>([
      () => {
        const n = pick([1, 2, 3, 4, 5, 6, 7, 8, 9]), z = n / 20;
        return {
          q: `sin 2θ = ${tenth(n)}. What is sin θ · cos θ?`, a: z, miss: [[2 * n / 10, 'Divide by 2. sin 2θ has this part twice.'], [tenth(n), 'That is sin 2θ. It has the part sin θ · cos θ twice.']], tip: 'sin 2θ is 2 times sin θ times cos θ.', how: `sin 2θ is 2 · sin θ · cos θ. So sin θ · cos θ is half of ${tenth(n)}, and that is ${z}.`,
          steps: [{ say: 'sin 2θ has the part sin θ · cos θ twice.', line: `2 · sin θ · cos θ = ${tenth(n)}` }, { say: 'Divide both sides by 2.', line: `sin θ · cos θ = <u>${tenth(n)} ÷ 2</u>` }, { say: `Half of ${tenth(n)} is ${z}.`, line: `sin θ · cos θ = <b>${z}</b>` }],
        };
      },
      () => {
        const n = pick([1, 2, 3, 4, 6, 7, 8, 9]), k = tenth(n), s = tenth(10 - n), z = mostly(k - s), sine = pick([true, false]), [have, h, w] = sine ? ['sin²', s, k] : ['cos²', k, s];
        return {
          q: `${have} θ = ${h}. What is cos 2θ?`, a: z, miss: slips(z, [[-z, 'Start with cos² θ. Then take sin² θ away.'], [w, `That is ${sine ? 'cos²' : 'sin²'} θ. Now subtract: cos² θ − sin² θ.`], [mostly(2 * h), `Twice ${have} θ is not cos 2θ. Subtract sin² θ from cos² θ.`]]),
          tip: `First find ${sine ? 'cos²' : 'sin²'} θ. The two squares add up to 1.`, how: `The other square is 1 − ${h} = ${w}. cos 2θ is cos² θ − sin² θ, so ${k} − ${s} = ${neg(z)}.`,
          steps: [{ say: 'sin² θ + cos² θ is 1. So the other square is what is left of 1.', line: `${sine ? 'cos²' : 'sin²'} θ = 1 − ${h} = <b>${w}</b>` }, { say: 'cos 2θ is cos² θ minus sin² θ.', clear: true, line: `cos 2θ = <u>${k} − ${s}</u>` }, { say: `${k} − ${s} is ${neg(z)}.`, line: `cos 2θ = <b>${neg(z)}</b>` }],
        };
      },
    ])(),
    () => {
      const [p, q, z] = pick(TRIPLES), Z = z * z, first = `sin θ = ${F(p, z)}, cos θ = ${F(q, z)}`, [s, k] = ['sin 2θ = ', 'cos 2θ = '];
      const [lines, a, why, sine] = pick<[Html[], number, Html, boolean]>([
        [[first, `${s}2 · ${F(p, z)}`, `${s}${F(2 * p, z)}`], 1, `The cosine is missing. sin 2θ is 2 · ${F(p, z)} · ${F(q, z)}.`, true],
        [[first, `${s}2 · ${F(p, z)} · ${F(q, z)}`, `${s}2 · ${F(p * q, 2 * z)}`, `${s}${F(2 * p * q, 2 * z)}`], 2, `Multiply the bottoms. ${z} · ${z} is ${Z}, not ${2 * z}.`, true],
        [[first, `${k}${F(q * q, Z)} + ${F(p * p, Z)}`, `${k}${F(Z, Z)}`, `${k}1`], 1, 'The square of the sine has to be taken away, not added.', false],
        [[first, `${k}${F(`${q}²`, `${z}²`)} − ${F(`${p}²`, `${z}²`)}`, `${k}${F(2 * q, 2 * z)} − ${F(2 * p, 2 * z)}`, `${k}${F(2 * q - 2 * p, 2 * z)}`], 2, `Squaring is not doubling. ${q}² is ${q} · ${q} = ${q * q}.`, false],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: sine ? `2 · ${p} · ${q} = ${2 * p * q} and ${z} · ${z} = ${Z}. So sin 2θ is ${F(2 * p * q, Z)}.` : `${q * q} − ${p * p} = ${q * q - p * p}, and the bottom is ${Z}. So cos 2θ is ${F(q * q - p * p, Z)}.`, steps: doubleSteps(sine, p, q, z) };
    },
  ],
  angadd: [
    () => {
      const A = pick([[3, 4, 5], [4, 3, 5]]), B = pick([[5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]), sine = pick([true, false]), [p, q, z] = A, [s, t, w] = B, Z = z * w, [m, l] = sine ? [p * t, q * s] : [q * t, p * s], sum = sine ? m + l : m - l, [sA, cA, sB, cB] = [`sin ${A_}`, `cos ${A_}`, `sin ${B_}`, `cos ${B_}`];
      return {
        q: `${nb(`${sA} = ${F(p, z)},`)} ${nb(`${cA} = ${F(q, z)},`)} ${nb(`${sB} = ${F(s, w)}`)} and ${nb(`${cB} = ${F(t, w)}.`)} What is ${sine ? 'sin' : 'cos'}(${A_} + ${B_})?`, ...fr(sum, Z),
        miss: slips(sum / Z, sine ? [[p / z + s / w, 'That adds the two sines. Multiply each sine by the other angle’s cosine first.'], [(q * t + p * s) / Z, 'Each part of the sine has one sine and one cosine in it.'], [(m - l) / Z, 'The sine adds its two parts. Do not subtract.']] : [[q / z + t / w, `That adds the two cosines. Multiply them. Then take ${sA} · ${sB} away.`], [(q * t + p * s) / Z, 'The cosine takes the second part away. Do not add it.'], [(p * t + q * s) / Z, `That is sin(${A_} + ${B_}). The cosine starts with the two cosines.`]]),
        tip: sine ? `Multiply ${sA} by ${cB}, and ${cA} by ${sB}. Then add the two.` : `Multiply ${cA} by ${cB}, and ${sA} by ${sB}. Then take the second one away from the first.`,
        how: `${sine ? `${sA} · ${cB}` : `${cA} · ${cB}`} is ${F(m, Z)}, and ${sine ? `${cA} · ${sB}` : `${sA} · ${sB}`} is ${F(l, Z)}. ${m} ${sine ? '+' : '−'} ${l} = ${neg(sum)}, so it is ${sum < 0 ? '−' : ''}${F(Math.abs(sum), Z)}.`,
        steps: sumSteps(sine, A, B),
      };
    },
    () => pick<() => ChoiceProblem>([
      () => {
        const [A, B] = pick([[45, 30], [60, 45]]), sine = pick([true, false]), wide = A === 60, d = A + B, name = sine ? 'sin' : 'cos', plus = F('√6 + √2', 4), minus = F('√6 − √2', 4), below = F('√2 − √6', 4), right = sine ? plus : wide ? below : minus;
        const why = (v: Html): Html => v === plus ? `That is sin ${d}°. The cosine takes the second part away.` : v === below ? `This is negative. But ${name} ${d}° is positive.` : sine ? 'The sine adds its two parts. Do not subtract.' : `This is positive. ${d}° is more than 90°, so its cosine is negative.`;
        return {
          q: `What is ${name} ${d}° exactly?`, ...among(right, [...[plus, minus, below].filter(v => v !== right).map((v): [Html, Html] => [v, why(v)]), [sine === wide ? F('√3 + √2', 2) : F('√2 + 1', 2), `That is ${name} ${A}° + ${name} ${B}°. The ${sine ? 'sine' : 'cosine'} of a sum is not the sum of the two.`]]),
          how: `${d}° is ${A}° + ${B}°. ${sine ? `So take sin ${A}° · cos ${B}° + cos ${A}° · sin ${B}°.` : `So take cos ${A}° · cos ${B}° − sin ${A}° · sin ${B}°.`} That is ${right}.`, steps: exactSteps(sine, A, B),
        };
      },
      () => {
        const [A, B] = pick([[20, 30], [10, 40], [15, 20], [25, 40], [35, 20], [50, 10], [40, 30], [25, 50], [15, 40], [35, 50]]), sine = pick([true, false]), d = A + B, [sA, cA, sB, cB] = [`sin ${A}°`, `cos ${A}°`, `sin ${B}°`, `cos ${B}°`], long = sine ? `${sA} ${cB} + ${cA} ${sB}` : `${cA} ${cB} − ${sA} ${sB}`, name = sine ? 'sin' : 'cos', off = Math.abs(A - B);
        return {
          q: `Which is the same as ${long}?`, ...among(`${name} ${d}°`, [[`${sine ? 'cos' : 'sin'} ${d}°`, sine ? 'The cosine starts with two cosines. This starts with a sine.' : 'In a sine, each part has one sine and one cosine.'], [`${name} ${off}°`, sine ? 'The two parts are added, so the angles are added too.' : 'The sine part is taken away. That belongs to the sum of the angles.'], [`${name}\u00a0${A}° + ${name}\u00a0${B}°`, `The ${sine ? 'sine' : 'cosine'} of a sum is not the sum of the two.`]]),
          how: `This is the long way to write ${name}(${A}° + ${B}°). ${A}° + ${B}° = ${d}°.`,
          steps: [
            { say: sine ? 'Each part has one sine and one cosine, and the parts are added. So this is the sine of a sum.' : 'It starts with two cosines, and the two sines are taken away. So this is the cosine of a sum.', line: `${name} <u>(${A}° + ${B}°)</u>` },
            { say: `${A}° + ${B}° is ${d}°.`, line: `= ${name} <b>${d}°</b>` },
          ],
        };
      },
    ])(),
    () => {
      const [sine, d, value] = pick<[boolean, number, number]>([[true, 30, .5], [true, 90, 1], [true, 150, .5], [false, 60, .5], [false, 90, 0], [false, 120, -.5]]), A = pick([10, 20, 25, 35, 40, 50, 55].filter(v => v < d && 2 * v !== d)), B = d - A, name = sine ? 'sin' : 'cos', show = value % 1 ? `${value < 0 ? '−' : ''}${HALF}` : neg(value);
      return {
        q: sine ? `sin ${A}° cos ${B}° + cos ${A}° sin ${B}° = ?` : `cos ${A}° cos ${B}° − sin ${A}° sin ${B}° = ?`, a: value, ...(value % 1 ? { show, frac: 1 as const } : {}),
        miss: slips(value, [[d, `That is the angle. What is its ${sine ? 'sine' : 'cosine'}?`], [-value, 'The number is right, but look at the sign.']]),
        tip: `You do not need the four numbers. This is the ${sine ? 'sine' : 'cosine'} of one angle. Which one?`,
        how: `This is ${name}(${A}° + ${B}°), so it is ${name} ${d}°. That is ${show}.`,
        steps: [
          { say: sine ? 'Each part has one sine and one cosine, and the parts are added. So this is the sine of a sum.' : 'It starts with two cosines, and the two sines are taken away. So this is the cosine of a sum.', line: `${name}(<u>${A}° + ${B}°</u>)` },
          { say: `${A}° + ${B}° is ${d}°.`, line: `= <u>${name}(<b>${d}°</b>)</u>` },
          { say: `${name} ${d}° is ${show}.${d === 150 ? ' It is as high as sin 30°.' : d === 120 ? ' It is as far to the left as cos 60° is to the right.' : ''}`, line: `= <b>${show}</b>` },
        ],
      };
    },
    () => {
      const [m, n] = pick([[3, 5], [2, 7], [6, 3], [4, 2], [5, 3], [1, 6], [7, 2], [3, 6], [6, 1], [2, 5]]), sine = pick([true, false]), back = pick([true, false]), [u, v] = [tenth(m), tenth(n)], z = tenth(sine ? m + n : m - n), sum = `${sine ? 'sin' : 'cos'}(${A_} + ${B_})`, [first, second] = sine ? [`sin ${A_} cos ${B_}`, `cos ${A_} sin ${B_}`] : [`cos ${A_} cos ${B_}`, `sin ${A_} sin ${B_}`], sign = sine ? '+' : '−';
      return back ? {
        q: `${first} = ${u} and ${sum} = ${neg(z)}. What is ${second}?`, a: v, miss: slips(v, [[-v, sine ? `The two parts make ${z} together. So take ${u} away from ${z}.` : `${u} minus this part has to give ${neg(z)}.`], [mostly(u + z), `Do not add these two. ${sine ? 'The two parts make the sum.' : 'The second part is what was taken away.'}`]]),
        tip: `${sum} is ${first} ${sign} ${second}. You know two of the three.`, how: `${u} ${sign} ? = ${neg(z)}. So the missing part is ${v}.`,
        steps: [{ say: `${sum} has two parts. You know the first one and the whole.`, line: `${u} ${sign} ? = ${neg(z)}` }, { say: sine ? `The missing part is ${z} minus ${u}.` : `The missing part is what was taken away from ${u}.`, line: `? = <u>${sine ? `${z} − ${u}` : `${u} − ${par(z)}`}</u>` }, { say: 'Subtract.', line: `? = <b>${v}</b>` }],
      } : {
        q: `${first} = ${u} and ${second} = ${v}. What is ${sum}?`, a: z, miss: slips(z, [[tenth(sine ? m - n : m + n), sine ? 'The sine adds its two parts. Do not subtract.' : 'The cosine takes the second part away. Do not add it.'], [m * n / 100, 'Do not multiply the two parts.']]),
        tip: `${first} is the first part of ${sum}. What happens with the second part?`, how: `${sum} is ${first} ${sign} ${second}. That is ${u} ${sign} ${v} = ${neg(z)}.`,
        steps: [{ say: `These are the two parts of ${sum}. The ${sine ? 'sine adds them' : 'cosine takes the second one away'}.`, line: `<u>${u} ${sign} ${v}</u>` }, { say: `${u} ${sign} ${v} is ${neg(z)}.`, line: `= <b>${neg(z)}</b>` }],
      };
    },
    () => {
      const [A, B] = pick([[45, 30], [60, 45]]), sine = pick([true, false]), wide = A === 60, d = A + B, name = sine ? 'sin' : 'cos', of = (cosine: boolean, v: number) => v === 45 ? ROOT2 : (v === 60) === cosine ? HALF : ROOT3, sign = sine ? '+' : '−', [p, q, s, t] = [of(!sine, A), of(true, B), of(sine, A), of(false, B)], [six, two] = [F('√6', 4), F('√2', 4)], [m, l] = !sine && wide ? [two, six] : [six, two], first = `${name} ${d}°`, root = (v: Html) => v === six ? '√6' : '√2';
      const [lines, a, why] = pick<Worked>([
        [[first, `= ${name} ${A}° + ${name} ${B}°`, `= ${of(!sine, A)} + ${of(!sine, B)}`], 1, `The ${sine ? 'sine' : 'cosine'} of a sum is not the sum of the two. Each part has to be a product of two numbers.`],
        [[first, `= ${p} · ${q} ${sine ? '−' : '+'} ${s} · ${t}`, `= ${m} ${sine ? '−' : '+'} ${l}`], 1, sine ? 'The numbers are right, but the sine adds its two parts.' : 'The numbers are right, but the cosine takes the second part away.'],
        [[first, `= ${p} · ${q} ${sign} ${s} · ${t}`, `= ${m} ${sign} ${l}`, `= ${F(`${root(m)} ${sign} ${root(l)}`, 8)}`], 3, 'Both parts have the bottom 4. So the bottom stays 4. Only the tops go together.'],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `${first} is ${m} ${sign} ${l}, and that is ${F(`${root(m)} ${sign} ${root(l)}`, 4)}.`, steps: exactSteps(sine, A, B) };
    },
  ],
  infgeo: [
    () => {
      const q = rnd(2, 5), k = rnd(1, 5) * (q - 1), z = k * q * q / (q - 1), D = gcd(k, q), rest = F(q - 1, q);
      return {
        q: `${k * q} + ${k} + ${k % q ? F(k / D, q / D) : k / q} + … = ?`, a: z,
        miss: slips(z, [[k * q * q, `That is ${k * q} ÷ ${F(1, q)}. Divide by 1 − ${F(1, q)}, not by ${F(1, q)}.`], [k * (q - 1), `That is ${k * q} times ${rest}. Divide by ${rest}.`], [k * q + k, 'That is only the first two numbers. The others add more, but less and less.']]),
        tip: `First find ${r}: divide the second number by the first. Then divide the first number by 1 − ${r}.`,
        how: `${r} is ${k} ÷ ${k * q} = ${F(1, q)}, and 1 − ${F(1, q)} = ${rest}. ${q > 2 ? `To divide ${k * q} by ${rest}, multiply by ${q} and divide by ${q - 1}: ${k * q * q} ÷ ${q - 1} = ${z}.` : `And ${k * q} ÷ ${rest} = ${z}.`}`, steps: endlessSteps(k * q, q),
      };
    },
    () => {
      const q = rnd(2, 4), k = rnd(1, 4) * (q + 1), z = k * q * q / (q + 1), D = gcd(k, q);
      return {
        q: `${k * q} − ${k} + ${k % q ? F(k / D, q / D) : k / q} − … = ?`, a: z,
        miss: slips(z, [[k * q * q / (q - 1), `That is the sum with only plus signs. Here ${r} is negative: −${F(1, q)}.`], [k * (q + 1), `That is ${k * q} times ${F(q + 1, q)}. Divide by it.`], [k * q - k, 'That is only the first two numbers. The others change it a little more.']]),
        tip: `The signs change, so ${r} is negative. Divide the first number by 1 − ${r}.`,
        how: `${r} is −${F(1, q)}, so 1 − ${r} is ${F(q + 1, q)}. ${k * q} ÷ ${F(q + 1, q)} = ${z}.`, steps: endlessSteps(k * q, q, false),
      };
    },
    () => {
      const q = rnd(2, 5), z = q * rnd(2, 6), first = z * (q - 1) / q, part = ['', '', 'half', 'a third', 'a quarter', 'a fifth'][q], rest = F(q - 1, q);
      return pick<NumberProblem>([{
        q: `Each number of a series is ${part} of the one before. The series goes on without end, and it adds up to ${z}. What is the first number?`, a: first,
        miss: slips(first, [[z / q, `That is ${F(1, q)} of ${z}. Multiply ${z} by 1 − ${F(1, q)}.`], [z * q / (q - 1), `That is ${z} ÷ ${rest}. The first number is smaller than the sum. Multiply.`]]),
        tip: `The first number divided by 1 − ${r} is ${z}. Here ${r} is ${F(1, q)}.`, how: `1 − ${F(1, q)} = ${rest}. The first number divided by ${rest} is ${z}. So it is ${z} · ${rest} = ${first}.`,
        steps: [{ say: `${r} is ${F(1, q)}. Take it away from 1.`, line: `1 − ${F(1, q)} = <b>${rest}</b>` }, { say: `The first number divided by ${rest} gives the sum.`, line: `? ÷ ${rest} = ${z}` }, { say: `To undo the division, multiply ${z} by ${rest}.`, line: `? = <u>${z} · ${rest}</u>` }, { say: `${z} ÷ ${q} is ${z / q}${q > 2 ? `, and ${q - 1} · ${z / q} is ${first}` : ''}.`, line: `? = <b>${first}</b>` }],
      }, {
        q: `A geometric series starts with ${first} and goes on without end. It adds up to ${z}. What is ${r}, the number that each term is multiplied by?`, ...fr(1, q),
        miss: slips(1 / q, [[(q - 1) / q, `That is 1 − ${r}. Now take it away from 1.`], [q / (q - 1), `Turn it around. ${first} divided by 1 − ${r} is ${z}, so 1 − ${r} is ${first} ÷ ${z}.`]]),
        tip: `${first} divided by 1 − ${r} is ${z}. What is 1 − ${r}?`, how: `1 − ${r} is ${first} ÷ ${z} = ${rest}. So ${r} is 1 − ${rest} = ${F(1, q)}.`,
        steps: [{ say: `The first number divided by 1 − ${r} gives the sum.`, line: `${first} ÷ (1 − ${r}) = ${z}` }, { say: `So 1 − ${r} is ${first} ÷ ${z}.`, line: `1 − ${r} = ${F(first, z)}${gcd(first, z) > 1 ? ` = <b>${rest}</b>` : ''}` }, { say: `What do you take away from 1 to get ${rest}?`, line: `${r} = 1 − ${rest} = <b>${F(1, q)}</b>` }],
      }]);
    },
    () => {
      const k = rnd(1, 3), sum = (...s: (number | string)[]) => `${s.join(' ')} …`.replaceAll(' - ', ' − '), small = (r_: Html, first: number | string, next: number | string): [Html, Html] => [`${r} is ${r_}. That is between −1 and 1, so the numbers shrink fast enough.`, `${r} = ${next} ÷ ${first} = <b>${r_}</b>`];
      return {
        kind: 'all', q: 'These series go on without end. Which of them add up to a number?', how: `Divide the second number by the first. That is ${r}. There is a sum only when ${r} is between −1 and 1.`,
        ...sift([
          [sum(12 * k, '+', 6 * k, '+', 3 * k, '+'), ...small(HALF, 12 * k, 6 * k)], [sum(27 * k, '-', 9 * k, '+', 3 * k, '-'), ...small(`−${F(1, 3)}`, 27 * k, `−${9 * k}`)], [sum(9 * k, '+', 6 * k, '+', 4 * k, '+'), ...small(F(2, 3), 9 * k, 6 * k)], [sum(tenth(5), '+', '0.05', '+', '0.005', '+'), ...small(F(1, 10), '0.5', '0.05')], [sum(16 * k, '-', 12 * k, '+', 9 * k, '-'), ...small(`−${F(3, 4)}`, 16 * k, `−${12 * k}`)], [sum(100, '+', 90, '+', 81, '+'), ...small(F(9, 10), 100, 90)],
        ], [
          [sum(k, '+', 2 * k, '+', 4 * k, '+'), `${r} is 2. The numbers get bigger and bigger, so there is no sum.`, `${r} = ${2 * k} ÷ ${k} = <b>2</b>`], [sum(5 * k, '+', 5 * k, '+', 5 * k, '+'), `${r} is 1. The numbers do not get smaller, so the sum grows without end.`, `${r} = ${5 * k} ÷ ${5 * k} = <b>1</b>`],
          [sum(2 * k, '-', 2 * k, '+', 2 * k, '-'), `${r} is −1. The sum jumps between ${2 * k} and 0 and never settles.`, `${r} = −${2 * k} ÷ ${2 * k} = <b>−1</b>`], [sum(4 * k, '+', 6 * k, '+', 9 * k, '+'), `${r} is ${F(3, 2)}. That is more than 1, so the numbers get bigger.`, `${r} = ${6 * k} ÷ ${4 * k} = <b>${F(3, 2)}</b>`], [sum(k, '-', 3 * k, '+', 9 * k, '-'), `${r} is −3. The numbers get bigger, and only the sign changes.`, `${r} = −${3 * k} ÷ ${k} = <b>−3</b>`],
        ]),
      };
    },
    () => {
      const q = rnd(3, 6), first = q * rnd(2, 12), z = first * q, rest = F(q - 1, q), [story, unit, end] = pick([
        [`A swing moves ${first} cm the first time. After that, each time it moves ${rest} as far as the time before. How far does it move in all, until it stands still?`, 'cm', `So the swing moves ${z} cm in all.`],
        [`A ball rolls ${first} meters in the first minute. In each minute after that, it rolls ${rest} as far as in the minute before. How far does it get in all?`, 'm', `So the ball gets ${z} m far.`],
        [`A pump takes ${first} liters out of a well in the first hour. In each hour after that, it takes out ${rest} as much as in the hour before. How much comes out in all, if it never stops?`, 'L', `So ${z} liters come out.`],
      ]);
      return {
        q: story, a: z, unit, miss: slips(z, [[first * q / (q - 1), `That is ${first} ÷ ${rest}. Divide by 1 − ${rest}, which is ${F(1, q)}.`], [first + first * (q - 1) / q, 'That is only the first two parts. It goes on after that.']]),
        tip: `Each part is ${rest} of the one before. So divide the first part by 1 − ${rest}.`, how: `1 − ${rest} = ${F(1, q)}, and ${first} ÷ ${F(1, q)} is ${first} · ${q} = ${z}.`,
        steps: [{ say: `Each part is ${rest} of the one before. So ${r} is ${rest}. Take it away from 1.`, line: `1 − ${rest} = <b>${F(1, q)}</b>` }, { say: `Divide the first part by ${F(1, q)}.`, line: `<u>${first} ÷ ${F(1, q)}</u>` }, { say: `Dividing by ${F(1, q)} is the same as multiplying by ${q}.`, line: `= <b><u>${first} · ${q}</u></b>` }, { say: end, line: `= <b>${z}</b>` }],
      };
    },
    () => {
      const q = rnd(3, 5), k = rnd(1, 4) * (q - 1), first = k * q, z = first * q / (q - 1), D = gcd(k, q), rest = F(q - 1, q), series = `${first} + ${k} + ${k % q ? F(k / D, q / D) : k / q} + …`, ratio = `${r} = ${k} ÷ ${first} = ${F(1, q)}`, sum = 'sum = ';
      const [lines, a, why] = pick<Worked>([
        [[series, ratio, `${sum}${first} ÷ ${F(1, q)}`, `${sum}${first * q}`], 2, `Divide by 1 − ${r}, not by ${r}. 1 − ${F(1, q)} is ${rest}.`],
        [[series, `${r} = ${first} ÷ ${k} = ${q}`, `${sum}${first} ÷ (1 − ${q})`, `${sum}${neg(first / (1 - q))}`], 1, `${r} is what each number is multiplied by. So divide the second one by the first: ${k} ÷ ${first}.`],
        [[series, ratio, `${sum}${first} · (1 − ${F(1, q)})`, `${sum}${first * (q - 1) / q}`], 2, `The sum has to be more than ${first}. Divide by 1 − ${r}. Do not multiply.`],
        [[series, ratio, `${sum}${first} ÷ (1 − ${F(1, q)})`, `${sum}${first} ÷ ${rest}`, `${sum}${first * (q - 1) / q}`], 4, `Dividing by ${rest} is multiplying by ${F(q, q - 1)}. That gives ${z}.`],
      ]);
      return { kind: 'mistake', q: 'Someone adds up a series that never ends. Which line has the mistake?', lines, a, why, how: `${r} is ${F(1, q)}, and 1 − ${r} is ${rest}. ${first} ÷ ${rest} is ${z}.`, steps: endlessSteps(first, q) };
    },
  ],
  binom: [
    () => {
      const N = rnd(4, 8), k = pick(N < 5 ? [2] : N < 6 ? [2, 3] : [2, 3, N - 2]), j = Math.min(k, N - k), z = choose(N, k), all = z * fact(j), made = Array.from({ length: j }, (_, v) => N - v).join(' × '), what = j === k ? y : x;
      return {
        q: `What is the coefficient of ${xTo(N - k)}${X(y, k)} in (${x} + ${y})<sup>${N}</sup>?`, a: z,
        miss: slips(z, [[all, `That counts each choice ${fact(j)} times, once for every order. Divide it by ${fact(j)}.`], [k, `That is the exponent of ${y}. Count the ways to choose ${k} of the ${N} brackets.`], [N * k, `Do not multiply ${N} by ${k}. Count the ways to choose ${k} of the ${N} brackets.`]]),
        tip: `Choose which ${j} of the ${N} brackets give ${what}. Multiply ${made}, then divide by the ${fact(j)} orders.`,
        how: `${j} of the ${N} brackets give ${what}. Pick one after the other: ${made} = ${all}. ${j > 2 ? 'Three' : 'Two'} picks can come in ${fact(j)} orders, and ${all} ÷ ${fact(j)} = ${z}.`, steps: pickSteps(N, j, what),
      };
    },
    () => {
      const [N, k, b] = pick([[3, 1, 2], [3, 1, -4], [3, 2, 3], [3, 2, -2], [3, 2, 5], [4, 1, 3], [4, 1, -2], [4, 2, 2], [4, 2, 3], [4, 2, -1], [4, 3, 2], [4, 3, -2], [5, 2, 2], [5, 2, -3], [5, 3, 2], [5, 3, -1], [5, 1, 4]]), w = choose(N, k), z = w * b ** k, B = par(b);
      return {
        q: `What is the coefficient of ${xTo(N - k)} in (${x} ${sg(b)})<sup>${N}</sup>?`, a: z,
        miss: slips(z, [[-z, b < 0 ? `${k % 2 ? 'An odd number of minus signs makes a minus.' : 'Two minus signs make a plus.'}` : 'There are only plus signs here.'], [w, `That counts the ways. But ${k === 1 ? 'one bracket gives' : `${k} brackets give`} ${neg(b)}${k === 1 ? '' : ' each'}, so multiply by ${k === 1 ? neg(b) : X(B, k)} too.`], [w * b, `${k} brackets give ${neg(b)} each. So multiply by ${X(B, k)}, not only by ${neg(b)}.`], [b ** k, `That is ${k === 1 ? 'only one of the ways' : X(B, k)}. There are ${w} ways to choose the brackets, so multiply by ${w}.`]]),
        tip: `${xTo(N - k)} needs ${N - k === 1 ? `one ${x}` : `${N - k} times ${x}`}. So ${k === 1 ? 'one bracket gives' : `${k} brackets give`} ${neg(b)}. In how many ways?`,
        how: `There are ${w} ways to choose the ${k === 1 ? 'bracket' : `${k} brackets`} for ${neg(b)}. ${k === 1 ? '' : `Together they give ${X(B, k)} = ${neg(b ** k)}. `}So it is ${w} · ${par(b ** k)} = ${neg(z)}.`,
        steps: [
          { say: `For ${xTo(N - k)}, ${N - k === 1 ? '1 bracket gives' : `${N - k} brackets give`} ${x}. The other ${k === 1 ? 'one gives' : `${k} give`} ${neg(b)}.`, line: `${N} = ${N - k} + ${k}` },
          k === 1 ? { say: `It can be any of the ${N} brackets.`, line: `<b>${N}</b> ways` } : { say: `Choose the ${k} brackets for ${neg(b)}. Every choice comes in ${fact(k)} orders, so divide by ${fact(k)}.`, line: `${Array.from({ length: k }, (_, v) => N - v).join(' · ')} ÷ ${fact(k)} = <b>${w}</b>` },
          ...(k === 1 ? [] : [{ say: `${k} brackets give ${neg(b)} each. Multiply them.`, line: `${X(B, k)} = <b>${neg(b ** k)}</b>` }]),
          { say: `Each way gives ${par(b ** k)}. Multiply.`, line: `${w} · ${par(b ** k)} = <b>${neg(z)}</b>` },
        ],
      };
    },
    () => {
      const n = rnd(4, 6), k = rnd(1, n - 1), [l, m] = [choose(n - 1, k - 1), choose(n - 1, k)];
      return {
        q: `Row by row, these are the coefficients of (${x} + ${y})<sup>0</sup>, (${x} + ${y})<sup>1</sup>, (${x} + ${y})<sup>2</sup> and so on. Which number is missing?`, pic: pascal(n, k), a: l + m,
        miss: slips(l + m, [...(Math.min(l, m) > 1 ? [[l * m, 'Add the two numbers above it. Do not multiply them.'] as [number, Html]] : []), [Math.max(l, m), 'That is one of the two numbers above it. Add the other one.']]),
        tip: 'Look at a number in the triangle and at the two numbers above it. How do they fit together?',
        how: `Each number is the sum of the two above it: ${l} + ${m} = ${l + m}.`,
        steps: [{ say: 'Each number inside the triangle is the sum of the two numbers above it.', line: '1 + 1 = 2' }, { say: `Above the missing number are ${l} and ${m}. Add them.`, line: `${l} + ${m} = <b>${l + m}</b>` }],
      };
    },
    () => {
      const [p, q, N] = pick([[1, 1, 3], [1, 1, 4], [1, 1, 5], [1, 1, 6], [1, 1, 7], [2, 1, 3], [2, 1, 4], [1, 2, 3], [1, 3, 3], [3, 1, 2], [2, 3, 2], [3, 2, 3]]), sum = p + q, z = sum ** N, inside = `${term(p, 1)} + ${q === 1 ? '' : q}${y}`;
      return {
        q: `You multiply out (${inside})<sup>${N}</sup>. What do all the coefficients add up to?`, a: z,
        miss: slips(z, [[N + 1, `That is how many terms there are. Add up the numbers in front of them.`], [sum * N, `${X(sum, N)} is ${sum} multiplied ${N} times, not ${sum} · ${N}.`], [p ** N + q ** N, 'The terms in the middle have coefficients too.']]),
        tip: `Put in 1 for ${x} and 1 for ${y}. What is left of each term then?`, how: `Put in 1 for ${x} and ${y}. Then only the coefficients are left. (${p} + ${q})<sup>${N}</sup> = ${X(sum, N)} = ${z}.`,
        steps: [
          { say: `Put in 1 for ${x} and 1 for ${y}. Then every power is 1, and each term is only its coefficient.`, line: `<u>(${p} + ${q})</u><sup>${N}</sup>` },
          { say: `${p} + ${q} is ${sum}.`, line: `= <u><b>${sum}</b><sup>${N}</sup></u>` },
          { say: `${Array(N).fill(sum).join(' · ')} is ${z}.`, line: `= <b>${z}</b>` },
        ],
      };
    },
    () => {
      const b = rnd(2, 5), [s, t, u] = [3 * b, 3 * b * b, b ** 3], first = `(${x} + ${b})³`, x2 = `${x}²`, x3 = `${x}³`;
      const [lines, a, why] = pick<Worked>([
        [[first, `= ${x3} + 3 · ${x2} · ${b} + 3 · ${x} · ${b} + ${b}³`, `= ${x3} + ${s}${x2} + ${s}${x} + ${u}`], 1, `In the third term, two brackets give ${b}. So it is 3 · ${x} · ${b}².`],
        [[first, `= ${x3} + ${b}³`, `= ${x3} + ${u}`], 1, `The terms in the middle are missing. The coefficients are 1, 3, 3, 1.`],
        [[first, `= ${x3} + ${x2} · ${b} + ${x} · ${b}² + ${b}³`, `= ${x3} + ${b}${x2} + ${b * b}${x} + ${u}`], 1, 'The coefficients are missing. Row 3 is 1, 3, 3, 1.'],
        [[first, `= ${x3} + 3 · ${x2} · ${b} + 3 · ${x} · ${b}² + ${b}³`, `= ${x3} + ${s}${x2} + ${9 * b * b}${x} + ${u}`], 2, `Only the ${b} is squared, not the 3. 3 · ${b * b} is ${t}.`],
      ]);
      return {
        kind: 'mistake', q: WHICH, lines, a, why, how: `The coefficients are 1, 3, 3, 1. So it is ${x3} + ${s}${x2} + ${t}${x} + ${u}.`,
        steps: [
          { say: `Row 3 of Pascal’s triangle has the coefficients. The exponents of ${x} go down: 3, 2, 1, 0.`, line: '1, 3, 3, 1' },
          { say: `In the second term, one bracket gives ${b}.`, line: `3 · ${x2} · ${b} = <b>${s}${x2}</b>` },
          { say: `In the third term, two brackets give ${b}. ${b}² is ${b * b}.`, line: `3 · ${x} · ${b * b} = <b>${t}${x}</b>` },
          { say: `In the last term, all three give ${b}.`, line: `${b}³ = <b>${u}</b>` },
          { say: 'Add up all four terms.', line: `${x3} + ${s}${x2} + ${t}${x} + ${u}` },
        ],
      };
    },
  ],
  dot: [
    () => {
      let [p, q, s, t] = [0, 0, 0, 0];
      while (p * s - q * t === p * t + q * s) [p, q, s, t] = [1, 2, 3, 4].map(() => pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]));
      const [m, l] = [p * s, q * t], z = m + l;
      return {
        q: `${vector(p, q)} · ${vector(s, t)} = ?`, a: z,
        miss: slips(z, [[m - l, 'Add the two products. Do not subtract.'], [p * t + q * s, 'Multiply first by first, and second by second.'], [(p + q) * (s + t), 'Multiply before you add. First by first, and second by second.']]),
        tip: 'Multiply the two first numbers. Multiply the two second numbers. Then add.',
        how: `${neg(p)} × ${par(s)} = ${neg(m)}, and ${neg(q)} × ${par(t)} = ${neg(l)}. Add them: ${neg(m)} + ${par(l)} = ${neg(z)}.${z ? '' : ' So the arrows are perpendicular.'}`,
        steps: dotSteps(p, q, s, t, `Add the two products. ${z ? `The dot product is ${neg(z)}.` : 'The dot product is 0, so the arrows are perpendicular.'}`),
      };
    },
    () => {
      const q = pick([-4, -3, -2, 2, 3, 4]), p = pick([-5, -3, -2, -1, 1, 2, 3, 5]), k = pick([-2, -1, 1, 2]), s = q * k, z = -p * k, m = p * s;
      return {
        q: `${vector(p, q)} and ${vector(s, '?')} are perpendicular. What is the missing number?`, a: z,
        miss: slips(z, [[-z, `That makes ${neg(m)} + ${par(m)}. The two parts have to cancel, so change the sign.`], [-m, `That is what the second product has to be. Divide it by ${neg(q)}.`]]),
        tip: `The dot product is 0. ${neg(p)} × ${par(s)} is ${neg(m)}, so the other two numbers have to make ${neg(-m)}.`,
        how: `${neg(p)} × ${par(s)} = ${neg(m)}. The other part has to be ${neg(-m)}, so that they cancel. ${neg(-m)} ÷ ${par(q)} = ${neg(z)}.`,
        steps: [
          { say: 'Perpendicular means that the dot product is 0. First multiply the two first numbers.', line: `${neg(p)} × ${par(s)} = <b>${neg(m)}</b>` },
          { say: `The other product has to be ${neg(-m)}, so that both add up to 0.`, line: `${neg(q)} × ? = ${neg(-m)}` },
          { say: `Divide ${neg(-m)} by ${neg(q)}.`, line: `? = ${neg(-m)} ÷ ${par(q)} = <b>${neg(z)}</b>` },
        ],
      };
    },
    () => {
      const [p, q] = pick([[2, 3], [1, 4], [3, 5], [4, 1], [5, 2], [2, -5], [-3, 4], [1, -3], [-2, 1]]), option = (s: number, t: number): Option => { const z = p * s + q * t; return [vector(s, t), `The dot product is ${neg(p * s)} + ${par(q * t)} = ${neg(z)}.${z ? ' That is not 0.' : ' So they are perpendicular.'}`, `${neg(p * s)} + ${par(q * t)} = <b>${neg(z)}</b>`]; };
      return {
        kind: 'all', q: `Which vectors are perpendicular to ${vector(p, q)}?`, how: 'Work out each dot product. When it is 0, the two arrows are perpendicular.',
        ...sift([option(q, -p), option(-q, p), option(2 * q, -2 * p), option(-3 * q, 3 * p)], [option(q, p), option(p, -q), option(-p, -q), option(-p, q), option(2 * p, 2 * q)]),
      };
    },
    () => {
      const want = pick([-1, 0, 1]);
      let [p, q, s, t] = [0, 0, 0, 0];
      while (!p || Math.sign(p * s + q * t) !== want || p * t === q * s) [p, q, s, t] = [1, 2, 3, 4].map(() => pick([-4, -3, -2, -1, 1, 2, 3, 4, 5]));
      const z = p * s + q * t, sizes = ['more than 90°', 'exactly 90°', 'less than 90°'], a = sizes[want + 1], means = ['negative. So the arrows point away from each other', '0. So the arrows are perpendicular', 'positive. So the arrows point partly the same way'][want + 1];
      return {
        q: `How big is the angle between ${vector(p, q)} and ${vector(s, t)}?`, a, choices: sizes,
        no: Object.fromEntries(sizes.filter(v => v !== a).map(v => [v, `The dot product is ${neg(z)}. ${['A negative one means more than 90°.', '0 means exactly 90°.', 'A positive one means less than 90°.'][want + 1]}`])),
        how: `The dot product is ${neg(p * s)} + ${par(q * t)} = ${neg(z)}. ${want ? `It is ${means}.` : 'So the arrows are perpendicular.'}`,
        steps: [...dotSteps(p, q, s, t, 'Add the two products. That is the dot product.'), { say: `It is ${means}: the angle is ${a}.`, line: want ? `${neg(z)} ${want > 0 ? '&gt;' : '&lt;'} 0` : '90°' }],
      };
    },
    () => {
      const [m, n, s, t] = [rnd(2, 6), rnd(2, 6), rnd(2, 5), rnd(6, 9)], [these, those] = pick([['cups', 'plates'], ['pens', 'books'], ['shirts', 'caps'], ['tulips', 'roses'], ['kites', 'balls']]);
      return {
        q: `An order is ${vector(m, n)}: ${m} ${these} and ${n} ${those}. The prices in dollars are ${vector(s, t)}. What does the whole order cost?`, a: m * s + n * t, pre: '$',
        miss: slips(m * s + n * t, [[m * t + n * s, `Each number goes with its own price. ${m} ${these} cost $${s} each.`], [(m + n) * (s + t), 'Do not add the prices. Multiply each number by its own price first.']]),
        tip: `What do the ${m} ${these} cost? And what do the ${n} ${those} cost?`, how: `${m} × ${s} = ${m * s} and ${n} × ${t} = ${n * t}. Together that is $${m * s + n * t}. This is the dot product of the two.`,
        steps: [{ say: `First the ${these}: ${m} times $${s}.`, line: `${m} × ${s} = <b>${m * s}</b>` }, { say: `Then the ${those}: ${n} times $${t}.`, line: `${n} × ${t} = <b>${n * t}</b>` }, { say: 'Add both. This is the dot product of the order and the prices.', line: `${m * s} + ${n * t} = <b>${m * s + n * t}</b>` }],
      };
    },
    () => {
      const [p, q, s, t] = pick([[3, -2, 4, 5], [2, -3, 5, 4], [4, -1, 2, 6], [5, -2, 3, 4], [6, -1, 2, 5], [2, -4, 7, 3]]), [m, l] = [p * s, q * t], first = `${vector(p, q)} · ${vector(s, t)}`, both = `= ${p} · ${s} + ${par(q)} · ${t}`;
      const [lines, a, why] = pick<Worked>([
        [[first, `= ${p} · ${t} + ${par(q)} · ${s}`, `= ${p * t} − ${-q * s}`, `= ${neg(p * t + q * s)}`], 1, `First goes with first, and second goes with second: ${p} · ${s} and ${par(q)} · ${t}.`],
        [[first, both, `= ${m} + ${-l}`, `= ${m - l}`], 2, `${neg(q)} · ${t} is ${neg(l)}. The minus got lost.`],
        [[first, `= (${p} − ${-q}) · (${s} + ${t})`, `= ${p + q} · ${s + t}`, `= ${neg((p + q) * (s + t))}`], 1, 'Multiply matching parts first. Add after that.'],
        [[first, both, `= ${vector(m, l)}`], 2, 'A dot product is one number, not a vector. Add the two products.'],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `${p} · ${s} = ${m} and ${par(q)} · ${t} = ${neg(l)}. ${m} + ${par(l)} = ${neg(m + l)}.`, steps: dotSteps(p, q, s, t, `Add the two products. The dot product is ${neg(m + l)}.`) };
    },
  ],
  dpow: [
    () => {
      const k = rnd(2, 6), A = rnd(2, 7), p = rnd(1, 2), z = A * k * p ** (k - 1);
      return pick<NumberProblem>([{
        q: `The derivative of ${A}${X(x, k + 1)} is ? · ${X(x, k)}`, a: A * (k + 1),
        miss: [[k + 1, `The ${A} stays in front too. So multiply it by ${k + 1}.`], [A + k + 1, `Multiply the ${A} by the ${k + 1}. Do not add them.`], [A, `The ${k + 1} comes down in front. Multiply the ${A} by it.`]], tip: `Bring the exponent down in front. There it multiplies the ${A}.`,
        how: `The ${k + 1} comes down and multiplies the ${A}: ${A} · ${k + 1} = ${A * (k + 1)}.`,
        steps: [{ say: `The exponent ${k + 1} comes down in front. Then it gets 1 smaller: ${k}.`, line: `(${A}${X(x, k + 1)})${D_} = <u>${A} · ${k + 1}</u>${X(x, k)}` }, { say: `${A} · ${k + 1} is ${A * (k + 1)}.`, line: `(${A}${X(x, k + 1)})${D_} = <b>${A * (k + 1)}</b>${X(x, k)}` }],
      }, {
        q: `${f}(${x}) = ${A}${X(x, k)}. What is ${f}′(${p})?`, a: z,
        miss: slips(z, [[A * p ** k, `That is ${f}(${p}). Find the derivative first. Then put in ${p}.`], [A * k, `That is the number in front. Now put in ${p} for ${x} too.`], [A * k * p ** k, 'The exponent goes down by 1 too.']]),
        tip: `First find the derivative: bring the ${k} down, and lower the exponent by 1. Then put in ${p} for ${x}.`,
        how: `${f}′(${x}) = ${A} · ${k}${xTo(k - 1)} = ${A * k}${xTo(k - 1)}. Put in ${p}: ${k > 2 ? `${X(p, k - 1)} = ${p ** (k - 1)}, and ` : ''}${A * k} · ${p ** (k - 1)} = ${c(z)}.`, steps: slopeSteps(A, k, p),
      }]);
    },
    () => {
      const k = rnd(2, 5), A = rnd(2, 6), B = pick([-7, -6, -5, -4, -3, 2, 3, 4, 5, 6, 7]), C = rnd(1, 9), top = term(A * k, k - 1), right = `${top} ${sg(B)}`;
      return {
        q: `What is the derivative of ${term(A, k)} ${sg(B)}${x} + ${C}?`,
        ...among(right, [[`${right}${x}`, `The derivative of ${term(B, 1)} is only ${neg(B)}. The ${x} goes away.`], [`${term(A * k, k)} ${sg(B)}`, `The exponent gets 1 smaller: from ${k} to ${k - 1}.`], [`${term(A, k - 1)} ${sg(B)}`, `The exponent ${k} comes down in front too: ${A} · ${k}.`], [`${right} + ${C}`, `The ${C} never changes. So its derivative is 0, and it goes away.`]]),
        how: `Take the terms one by one. ${term(A, k)} gives ${top}, ${term(B, 1)} gives ${neg(B)}, and ${C} gives 0.`,
        steps: [
          { say: `In the first term, the ${k} comes down and the exponent gets 1 smaller.`, line: `(${term(A, k)})${D_} = ${A} · ${k}${xTo(k - 1)} = <b>${top}</b>` },
          { say: `${x} is ${X(x, 1)}. The 1 comes down, and ${X(x, 0)} is 1. So only the ${neg(B)} is left.`, line: `(${term(B, 1)})${D_} = <b>${neg(B)}</b>` },
          { say: `The ${C} never changes. So its derivative is 0.`, line: `(${C})${D_} = <b>0</b>` },
          { say: 'Put the parts together.', line: right },
        ],
      };
    },
    () => {
      const [A, p] = pick([[1, 1], [1, 2], [1, -1], [1, -2], [-1, 1], [-1, 2], [-1, -1], [-1, -2], [.5, 1], [.5, 2], [.5, 3], [.5, -2], [.5, -3], [-.5, 2], [-.5, 3], [-.5, -2], [2, 1], [2, -1]]), z = 2 * A * p, h = A * p * p, lead = A === .5 ? HALF : A === -.5 ? `−${HALF}` : A === 1 ? '' : A === -1 ? '−' : neg(A);
      return {
        q: `The curve is ${y} = ${lead}${x}². How steep is the line that touches it at the dot?`, pic: plane(5, { curve: v => A * v * v, lines: [[z, h - z * p]], points: [[p, h]] }, `A curve through the origin that opens ${A > 0 ? 'up' : 'down'}. A line touches it where x is ${neg(p)}`), a: z,
        miss: slips(z, [[-z, `The number is right, but look at the sign. The line goes ${z > 0 ? 'up' : 'down'} from left to right.`], [h, 'That is how high the dot is. How many squares does the line go up for each one to the right?'], [A * p, 'The 2 comes down in front. Multiply by it.'], [p, `That is where the dot is. Put it into the derivative.`]]),
        tip: `Find the derivative. Then put in ${neg(p)}, because the dot is at ${x} = ${neg(p)}.`,
        how: `The derivative of ${lead}${x}² is ${term(2 * A, 1)}. The dot is at ${x} = ${neg(p)}, so the slope is ${neg(z)}.`,
        steps: [
          { say: 'The derivative says how steep the curve is. The 2 comes down in front.', line: `(${lead}${x}²)${D_} = <b>${term(2 * A, 1)}</b>` },
          { say: `The dot is at ${x} = ${neg(p)}. Put that in. The line goes ${z > 0 ? 'up' : 'down'} ${Math.abs(z)} for each step to the right.`, line: `${2 * A === 1 ? x : `${neg(2 * A)} · ${par(p)}`} = <b>${neg(z)}</b>` },
        ],
      };
    },
    () => pick<() => NumberProblem>([
      () => {
        const A = rnd(1, 5), k = pick([2, 2, 2, 3, 4]), v = k === 2 ? rnd(2, 6) : rnd(2, 3), n = A * k, z = n * v ** (k - 1), xk = xTo(k - 1);
        return {
          q: `${f}(${x}) = ${term(A, k)}${k === 3 ? `, and ${x} is positive` : ''}. For which ${x} is ${f}′(${x}) = ${z}?`, a: v,
          miss: slips(v, [[z / n, `That is ${xk}. Which number do you have to put in for ${x}?`], [z, `That is what comes out. Which ${x} do you put in?`], [n * z, `Divide ${z} by ${n}. Do not multiply.`]]), tip: `First find the derivative. Then see which ${x} makes it ${z}.`,
          how: `${f}′(${x}) = ${term(n, k - 1)}. That is ${z} when ${xk} is ${z / n}${k > 2 ? `, so ${x} is ${v}` : ''}.`,
          steps: [
            { say: `The ${k} comes down in front, and the exponent gets 1 smaller.`, line: `${f}′(${x}) = ${term(n, k - 1)}` },
            { say: `This has to be ${z}.`, line: `${term(n, k - 1)} = ${z}` },
            { say: `Divide both sides by ${n}.`, line: `${xk} = ${z} ÷ ${n} = <b>${z / n}</b>` },
            ...(k > 2 ? [{ say: `${Array(k - 1).fill(v).join(' · ')} is ${z / n}, so ${x} is ${v}.`, line: `${x} = <b>${v}</b>` }] : []),
          ],
        };
      },
      () => {
        const A = rnd(2, 6), n = rnd(3, 9);
        return {
          q: `The derivative of ${A}${X(x, '?')} is ${A * n}${X(x, n - 1)}. Which exponent is missing?`, a: n,
          miss: slips(n, [[n - 1, 'The exponent got 1 smaller. So it was 1 bigger before.'], [n - 2, 'Go back. Before, the exponent was bigger, not smaller.'], [A * n, `The ${A * n} is the exponent times ${A}.`]]), tip: 'The exponent comes down in front, and then it gets 1 smaller. Now go back.',
          how: `The exponent got 1 smaller, so it was ${n - 1} + 1 = ${n}. Check: ${A} · ${n} = ${A * n}.`,
          steps: [{ say: `The exponent got 1 smaller and is ${n - 1} now. So it was 1 bigger.`, line: `${n - 1} + 1 = <b>${n}</b>` }, { say: `Check the number in front. The ${n} came down and was multiplied by ${A}.`, line: `${A} · <b>${n}</b> = ${A * n}` }],
        };
      },
    ])(),
    () => {
      const A = rnd(2, 5), n = A * 3, first = `${f}(${x}) = ${A}${x}³, find ${f}′(3)`, [d, at] = [`${f}′(${x}) = `, `${f}′(3) = `];
      const B = rnd(2, 5), four = `${f}(${x}) = ${B}${x}⁴, find ${f}′(2)`, at2 = `${f}′(2) = `;
      const [lines, a, why, cube] = pick<[Html[], number, Html, boolean]>([
        [[first, `${d}${n}${x}³`, `${at}${n} · 27`, `${at}${n * 27}`], 1, 'The exponent has to get 1 smaller: from 3 to 2.', true],
        [[first, `${d}${A}${x}²`, `${at}${A} · 9`, `${at}${A * 9}`], 1, `The 3 has to come down in front. ${A} · 3 is ${n}.`, true],
        [[first, `${d}${n}${x}²`, `${at}${n} · 6`, `${at}${n * 6}`], 2, '3² is 3 · 3 = 9, not 6.', true],
        [[first, `${d}${n}${x}²`, `${at}${n * 3}²`, `${at}${c((n * 3) ** 2)}`], 2, `Only the 3 is squared, not the ${n}. So it is ${n} · 9.`, true],
        [[four, `${d}${B + 4}${x}³`, `${at2}${B + 4} · 8`, `${at2}${(B + 4) * 8}`], 1, `The 4 multiplies the ${B}. It is not added: ${B} · 4 is ${B * 4}.`, false],
        [[four, `${d}${4 * B}${x}³`, `${at2}${4 * B} · 6`, `${at2}${24 * B}`], 2, '2³ is 2 · 2 · 2 = 8, not 6.', false],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: cube ? `${f}′(${x}) = ${n}${x}², and ${n} · 9 = ${n * 9}.` : `${f}′(${x}) = ${4 * B}${x}³, and ${4 * B} · 8 = ${32 * B}.`, steps: cube ? slopeSteps(A, 3, 3) : slopeSteps(B, 4, 2) };
    },
  ],
  dprod: [
    () => {
      let [p, q, s, t] = [0, 0, 0, 0];
      while (new Set([q * t, q * s, p * t, q * s - p * t, p * q + s * t]).size < 5) { [p, s] = [rnd(1, 6), rnd(1, 6)]; [q, t] = [1, 2].map(() => pick([-4, -3, -2, -1, 1, 2, 3, 4, 5, 6])); }
      const [m, l] = [q * s, p * t], z = m + l;
      return {
        q: `At ${x} = 1, ${f} = ${p}, ${f}′ = ${neg(q)}, ${g} = ${s} and ${g}′ = ${neg(t)}. What is (${f}${g})${D_} at ${x} = 1?`.replace(/ = /g, '\u00a0=\u00a0'), a: z,
        miss: slips(z, [[q * t, `That is ${f}′ times ${g}′. In each part, only one letter has the ′.`], [m, `That is only ${f}′ times ${g}. Now add ${f} times ${g}′.`], [l, `That is only ${f} times ${g}′. Now add ${f}′ times ${g}.`], [m - l, 'Add the two parts. Do not subtract.'], [p * q + s * t, `Multiply ${f}′ by ${g}, not by ${f}. Each part has one ${f} and one ${g}.`]]),
        tip: `Multiply ${f}′ by ${g}, and multiply ${f} by ${g}′. Then add the two.`,
        how: `${f}′${g} is ${neg(q)} × ${s} = ${neg(m)}, and ${f}${g}′ is ${p} × ${par(t)} = ${neg(l)}. Add them: ${neg(m)} + ${par(l)} = ${neg(z)}.`, steps: stripSteps(p, q, s, t),
      };
    },
    () => {
      const k = rnd(2, 6), A = xTo(k), dA = term(k, k - 1), [B, dB, wrong] = pick<[Html, Html, [Html, Html][]]>([
        [SIN, COS, [[`${A} · ${SIN}`, `In the second part, ${SIN} has to change. Its derivative is ${COS}.`], [`−${A} · ${COS}`, `The derivative of ${SIN} is ${COS}, without a minus.`]]],
        [EXP, EXP, [[`${A} · ${x}${X(e, `${x} − 1`)}`, `${x} is the exponent here, so the power rule does not fit. The derivative of ${EXP} is ${EXP}.`], [EXP, `${A} has to stay in the second part.`]]],
        [LN, F(1, x), [[`${A} · ${LN}`, `In the second part, ${LN} has to change. Its derivative is ${F(1, x)}.`], [`${A} · ${x}`, `The derivative of ${LN} is ${F(1, x)}, not ${x}.`]]],
      ]), right = `${A} · ${dB}`;
      return {
        q: `The derivative of ${nb(`${A} · ${B}`)} is ${nb(`${dA} · ${B} + ?`)}`, ...among(right, [...wrong, [`${dA} · ${dB}`, `Only one of the two changes in each part. Here ${A} stays as it is.`]]),
        how: `In the first part, ${A} has changed to ${dA}. In the second part, ${A} stays, and the derivative of ${B} is ${dB}.`,
        steps: [
          { say: `The first part is done: the derivative of ${A}, times ${B}.`, line: `(${A})${D_} = <b>${dA}</b>` },
          { say: `In the second part, ${A} stays. Find the derivative of ${B}.`, line: `(${B})${D_} = <b>${dB}</b>` },
          { say: 'Multiply these two. That is the missing part.', line: right },
        ],
      };
    },
    () => {
      const [w, h] = pick([[5, 3], [6, 4], [8, 5], [7, 4], [9, 6], [10, 6], [6, 5], [8, 3], [10, 7]]), [u, v] = pick([[2, 1], [1, 2], [3, 1], [1, 3], [3, 2], [2, 3]]), z = u * h + w * v;
      return {
        q: `The rectangle grows. Its width grows by ${u} m every second, and its height by ${v} m every second. How fast does its area grow at this moment?`, pic: rectangle([w, `${w} m`], [h, `${h} m`]), a: z, unit: 'm² per second',
        miss: slips(z, [[u * v, 'That multiplies the two speeds. Each strip is as long as one side of the rectangle.'], [u * w + h * v, `The width grows along the whole height. So multiply ${u} by ${h}, not by ${w}.`], [w * h, 'That is the area now. How much is added in a second?'], [(w + u) * (h + v) - w * h, 'That is the average over the whole next second. At this moment, there is no corner piece yet.'], [u + v, 'Those are lengths. The area grows by two strips.']]),
        tip: 'One strip grows on the side, and one grows on the top. How big is each of them per second?',
        how: `On the side, ${u} × ${h} = ${u * h}. On the top, ${w} × ${v} = ${w * v}. Together the area grows by ${z} m² per second.`,
        steps: [
          { say: `A strip grows on the side. It is ${h} m high, and it gets ${u} m wider every second.`, line: `${u} × ${h} = <b>${u * h}</b>` },
          { say: `Another strip grows on the top. It is ${w} m long, and it gets ${v} m higher every second.`, line: `${w} × ${v} = <b>${w * v}</b>` },
          { say: `Add the two strips. The area grows by ${z} m² per second.`, line: `${u * h} + ${w * v} = <b>${z}</b>` },
        ],
      };
    },
    () => {
      const p = rnd(2, 6), q = rnd(1, 5), s = rnd(1, 6), t = pick([-4, -3, -2, -1, 1, 2, 3, 4, 5]), z = q * s + p * t;
      return {
        q: `At ${x} = 1, (${f}${g})${D_} = ${neg(z)}, ${f} = ${p}, ${f}′ = ${q} and ${g} = ${s}. What is ${g}′ at ${x} = 1?`.replace(/ = /g, '\u00a0=\u00a0'), a: t,
        miss: slips(t, [[z - q * s, `That is ${f} times ${g}′. Now divide it by ${f}, so by ${p}.`], [(z + q * s) / p, `Take ${f}′ times ${g} away from ${neg(z)}. Do not add it.`]]),
        tip: `(${f}${g})${D_} has two parts: ${f}′ times ${g}, and ${f} times ${g}′. You can work out the first one.`,
        how: `${f}′${g} is ${q} × ${s} = ${q * s}. So ${f}${g}′ is ${neg(z)} − ${q * s} = ${neg(p * t)}, and ${g}′ is ${neg(p * t)} ÷ ${p} = ${neg(t)}.`,
        steps: [
          { say: `(${f}${g})${D_} is ${f}′${g} + ${f}${g}′. You know the first part.`, line: `${q} × ${s} = <b>${q * s}</b>` },
          { say: `The rest of ${neg(z)} is ${f}${g}′.`, line: `${neg(z)} − ${q * s} = <b>${neg(p * t)}</b>` },
          { say: `${f} is ${p}. So divide by ${p}.`, line: `${g}′ = ${neg(p * t)} ÷ ${p} = <b>${neg(t)}</b>` },
        ],
      };
    },
    () => {
      const [m, n] = pick([[2, 3], [2, 4], [3, 4], [3, 2], [4, 2], [4, 3], [2, 5]]), [A, B, dA, dB] = [xTo(m), xTo(n), term(m, m - 1), term(n, n - 1)], first = `(${A} · ${B})${D_}`, t = m + n - 1, good = `= ${dA} · ${B} + ${A} · ${dB}`;
      const [lines, a, why] = pick([
        [[first, `= ${dA} · ${dB}`, `= ${term(m * n, m + n - 2)}`], 1, 'The derivative of a product is not the product of the derivatives. It has two parts, and only one factor changes in each.'],
        [[first, `= ${dA} · ${B} − ${A} · ${dB}`, `= ${term(m, t)} − ${term(n, t)}`, `= ${term(m - n, t)}`], 1, 'The two parts have to be added. Both strips make the area bigger.'],
        [[first, good, `= ${term(m, t)} + ${term(n, t)}`, `= ${term(t + 1, 2 * t)}`], 3, `Both terms have the same ${xTo(t)}. Add only the numbers in front. The exponent stays.`],
        [[first, good, `= ${term(m, t)} + ${term(n, m * (n - 1))}`], 2, `When you multiply powers, add the exponents: ${m} + ${n - 1} = ${t}.`],
      ].slice(0, m * (n - 1) === t ? 3 : 4) as Worked[]);
      return {
        kind: 'mistake', q: WHICH, lines, a, why, how: `${dA} · ${B} is ${term(m, t)}, and ${A} · ${dB} is ${term(n, t)}. Together they are ${term(t + 1, t)}.`,
        steps: [
          { say: `First ${A} changes. Its derivative is ${dA}, and ${B} stays.`, line: `${dA} · ${B} = <b>${term(m, t)}</b>` },
          { say: `Then ${B} changes. Its derivative is ${dB}, and ${A} stays.`, line: `${A} · ${dB} = <b>${term(n, t)}</b>` },
          { say: `Add the two parts. Both have ${xTo(t)}, so add ${m} and ${n}.`, line: `${term(m, t)} + ${term(n, t)} = <b>${term(t + 1, t)}</b>` },
        ],
      };
    },
  ],
  dquot: [
    () => {
      let [p, q, s, t, w] = [0, 0, 0, 0, 0];
      while (!w || [w, w / s].includes((q * s + p * t) / (s * s))) { [p, q, s, t] = [rnd(1, 6), rnd(1, 6), rnd(2, 4), rnd(1, 4)]; w = q * s - p * t; }
      const D = s * s, k = gcd(w, D), z = fr(w, D);
      return {
        q: `At ${x} = 2, ${f} = ${p}, ${f}′ = ${q}, ${g} = ${s} and ${g}′ = ${t}. What is (${f}/${g})${D_} there?`.replace(/ = /g, '\u00a0=\u00a0'), ...z,
        miss: slips(w / D, [[w, `That is the top. Now divide it by ${g}², so by ${D}.`], [-w / D, `Start with ${f}′ × ${g}. Then take ${f} × ${g}′ away.`], [(q * s + p * t) / D, 'Take the second part away. Do not add it.'], [w / s, `Divide by ${g}², so by ${D}, not by ${s}.`]]),
        tip: `On top, start with ${f}′ × ${g} and take ${f} × ${g}′ away. Then divide by ${g}².`,
        how: `On top, ${q} × ${s} = ${q * s} and ${p} × ${t} = ${p * t}. Then ${q * s} − ${p * t} = ${neg(w)}. Divide by ${s}² = ${D}: ${F(neg(w), D)}${k > 1 ? ` = ${z.show ?? neg(z.a)}` : ''}.`, steps: quotientSteps(p, q, s, t),
      };
    },
    () => {
      const a = rnd(1, 9), b = pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => Math.abs(n - a) > 1)), d = b - a, [top, bottom] = [`${x} + ${a}`, `${x} + ${b}`], under = `(${bottom})²`;
      return {
        q: `What is the derivative of ${F(top, bottom)}?`,
        ...among(F(neg(d), under), [[F(neg(-d), under), 'Look at the order on top. Start with the derivative of the top, times the bottom.'], [F(1, under), `Each derivative is 1, but multiply them by ${bottom} and ${top} before you subtract.`], [F(neg(d), bottom), 'The bottom has to be squared.'], [F(`2${x} + ${a + b}`, under), 'Take the second part away on top. Do not add it.'], ['1', 'You cannot divide one derivative by the other. Both parts change at the same time.']]),
        how: `Both derivatives are 1. So the top is (${bottom}) − (${top}) = ${neg(d)}, and the bottom is ${under}.`,
        steps: [
          { say: `Both parts grow as fast as ${x}. So both derivatives are 1.`, line: `(${top})${D_} = 1, (${bottom})${D_} = 1` },
          { say: 'On top, take the derivative of the top times the bottom. Subtract the top times the derivative of the bottom.', clear: true, line: `<u>1 · (${bottom}) − (${top}) · 1</u>` },
          { say: `Multiplying by 1 changes nothing. Subtract both the ${x} and the ${a}.`, line: `= <b><u>${bottom} − ${x} − ${a}</u></b>` },
          { say: `${x} − ${x} is 0. So ${b} − ${a} is left.`, line: `= <b>${neg(d)}</b>` },
          { say: 'Divide by the bottom squared.', line: F(neg(d), under) },
        ],
      };
    },
    () => {
      let [p, q, s, t, z] = [0, 0, 0, 0, .5];
      while (!Number.isInteger(z) || !z) { [p, q, s, t] = [rnd(1, 9), rnd(1, 9), rnd(2, 3), rnd(1, 6)]; z = (q * s - p * t) / (s * s); }
      const D = s * s, w = z * D, m = p * t;
      return {
        q: `At ${x} = 1, (${f}/${g})${D_} = ${neg(z)}, ${f} = ${p}, ${g} = ${s} and ${g}′ = ${t}. What is ${f}′ there?`.replace(/ = /g, '\u00a0=\u00a0'), a: q,
        miss: slips(q, [[w, `That is the whole top. ${f}${g}′ was taken away in it. So add it, and then divide by ${g}.`], [w + m, `That is ${f}′ times ${g}. Divide it by ${s}.`], [(w - m) / s, `${f}${g}′ was taken away. So add ${m} to go back.`], [(z * s + m) / s, `The bottom is ${g}², so ${D}, not ${s}.`]]),
        tip: `The top divided by ${g}² is ${neg(z)}. So first find the top.`,
        how: `The top is ${neg(z)} × ${D} = ${neg(w)}. That is ${f}′ · ${s} − ${m}. So ${f}′ · ${s} is ${q * s}, and ${f}′ is ${q}.`,
        steps: [
          { say: `The bottom is ${g}².`, line: `${s}² = <b>${D}</b>` },
          { say: `The top divided by ${D} is ${neg(z)}. Multiply to find the top.`, line: `${neg(z)} × ${D} = <b>${neg(w)}</b>` },
          { say: `The top is ${f}′${g} − ${f}${g}′. You know the second part.`, line: `${f}${g}′ = ${p} × ${t} = <b>${m}</b>` },
          { say: `It was taken away. Add it to get ${f}′${g}.`, line: `${neg(w)} + ${m} = <b>${q * s}</b>` },
          { say: `${g} is ${s}. So divide by ${s}.`, line: `${f}′ = ${q * s} ÷ ${s} = <b>${q}</b>` },
        ],
      };
    },
    () => {
      let [W, z, now, more] = [0, 0, 0, 0];
      while (more < 1 || more > 20 || now < 1) { [W, z, now] = [pick([2, 3, 4, 5, 6, 8, 10]), pick([-2, -1, 1, 2]), rnd(1, 12)]; more = now + z * W; }
      const S = W * now, top = more * W - S;
      return {
        q: `In a tank there are ${W} L of water with ${S} g of salt. Every minute, 1 L of water and ${more} g of salt are added. How fast does the number of grams per liter change at this moment?`, a: z, unit: 'g per liter each minute',
        miss: slips(z, [[-z, `The number is right, but the new water has ${more > now ? 'more' : 'less'} salt in each liter than the old water. So which way does it go?`], [top, `That is the top. Now divide it by the liters squared, so by ${W * W}.`], [now, 'That is how many grams there are in each liter now. How fast does that change?'], [more, 'That is how fast the grams grow. The liters grow too.'], [top / W, `Divide by the liters squared, so by ${W * W}, not by ${W}.`]]),
        tip: 'Grams per liter is grams divided by liters, and both of them change. On top, start with the new grams times the liters.',
        how: `On top, ${more} × ${W} − ${S} × 1 = ${neg(top)}. Divide by ${W}² = ${W * W}: ${neg(top)} ÷ ${W * W} = ${neg(z)}.`,
        steps: [
          { say: `The grams grow by ${more} every minute. Multiply that by the liters.`, line: `${more} × ${W} = <b>${more * W}</b>` },
          { say: 'The liters grow by 1 every minute. Multiply that by the grams.', line: `${S} × 1 = <b>${S}</b>` },
          { say: 'Take the second one away from the first.', line: `${more * W} − ${S} = <b>${neg(top)}</b>` },
          { say: `Divide by the liters squared, ${W} · ${W} = ${W * W}. Each liter gets ${Math.abs(z)} g of salt ${z > 0 ? 'more' : 'less'} per minute.`, line: `${neg(top)} ÷ ${W * W} = <b>${neg(z)}</b>` },
        ],
      };
    },
    () => {
      let [p, q, s, t] = [0, 0, 0, 0];
      while (q * s <= p * t || q * t === p * s || (q * s - p * t) % s === 0) [p, q, s, t] = [rnd(2, 6), rnd(2, 6), rnd(3, 5), rnd(2, 4)];
      const [m, l, D] = [q * s, p * t, s * s], given = (minus: string) => `${f} = ${p}, ${f}′ = ${q}, ${g} = ${s}, ${g}′ = ${minus}${t}`.replace(/ = /g, '\u00a0=\u00a0'), first = given(''), top = `${q} · ${s} − ${p} · ${t}`, start = `(${f}/${g})${D_} = `;
      const [lines, a, why, down = false] = pick<[Html[], number, Html, boolean?]>([
        [[first, `${start}${F(`${p} · ${t} − ${q} · ${s}`, `${s}²`)}`, `= ${F(`${l} − ${m}`, D)}`, `= ${F(neg(l - m), D)}`], 1, `The order is wrong. The top starts with ${f}′ times ${g}: ${q} · ${s}.`],
        [[first, `${start}${F(`${q} · ${s} + ${p} · ${t}`, `${s}²`)}`, `= ${F(`${m} + ${l}`, D)}`, `= ${F(m + l, D)}`], 1, `The second part has to be taken away. When ${g} grows, the quotient gets smaller.`],
        [[first, `${start}${F(top, s)}`, `= ${F(`${m} − ${l}`, s)}`, `= ${F(m - l, s)}`], 1, `The bottom has to be ${g}², so ${s}².`],
        [[first, `${start}${F(top, `${s}²`)}`, `= ${F(`${m} − ${l}`, 2 * s)}`, `= ${F(m - l, 2 * s)}`], 2, `${s}² is ${s} · ${s} = ${D}, not ${2 * s}.`],
        [[given('−'), `${start}${F(`${q} · ${s} − ${p} · (−${t})`, `${s}²`)}`, `= ${F(`${m} − ${l}`, D)}`, `= ${F(m - l, D)}`], 2, `${p} · (−${t}) is −${l}. Taking away −${l} is adding ${l}.`, true],
      ]), w = down ? m + l : m - l;
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `The top is ${m} − ${down ? `(−${l})` : l} = ${w}, and the bottom is ${s}² = ${D}.`, steps: quotientSteps(p, q, s, down ? -t : t) };
    },
  ],
  chain: [
    () => {
      const A = rnd(2, 6), B = rnd(1, 9), k = rnd(3, 6), u = inner(A, B);
      return {
        q: `The derivative of (${u})<sup>${k}</sup> is ? · (${u})<sup>${k - 1}</sup>`.replace(/ \+ /g, '\u00a0+\u00a0'), a: A * k,
        miss: [[k, `That is only the outside. Now multiply it by the derivative of ${u}.`], [A, `That is only the inside. Multiply it by the ${k} that comes down.`], [A + k, `Multiply the ${k} by the ${A}. Do not add them.`]],
        tip: `Bring the ${k} down in front. Then multiply it by the derivative of ${u}.`,
        how: `The ${k} comes down. The inside, ${u}, grows by ${A} for each step of 1. So multiply: ${k} × ${A} = ${A * k}.`, steps: chainSteps(A, B, k).slice(0, 3),
      };
    },
    () => {
      const k = rnd(2, 9), b = rnd(1, 9), n = rnd(3, 6), kx = `${k}${x}`, sq = `${x}² + ${b}`, at = (name: string, s: Html = kx) => `${name}\u00a0${s}`, stay = `The inside stays as it is, so ${kx}. The ${k} only comes in front.`, missing = `Multiply by the derivative of the inside too. That is ${k}.`;
      const [whole, right, wrong, outer, inside] = pick<[Html, Html, [Html, Html][], Stop, [Html, Html]]>([
        [at('sin'), `${k} ${at('cos')}`, [[at('cos'), missing], [`−${k} ${at('cos')}`, 'The derivative of the sine is the cosine, without a minus.'], [`${k} ${at('cos', x)}`, stay], [`${k} ${at('sin')}`, 'The outside has to change: the sine becomes the cosine.']],
          { say: 'The outside is a sine. It becomes a cosine, and the inside stays.', line: at('cos') }, [kx, `${k}`]],
        [at('cos'), `−${k} ${at('sin')}`, [[`−${at('sin')}`, missing], [`${k} ${at('sin')}`, 'The derivative of the cosine is minus the sine.'], [`−${k} ${at('sin', x)}`, stay], [`−${k} ${at('cos')}`, 'The outside has to change: the cosine becomes minus the sine.']],
          { say: 'The outside is a cosine. It becomes minus the sine, and the inside stays.', line: `−${at('sin')}` }, [kx, `${k}`]],
        [X(e, kx), `${k}${X(e, kx)}`, [[X(e, kx), missing], [`${kx}${X(e, `${kx} − 1`)}`, `${x} is in the exponent here, so the power rule does not fit. ${X(e, kx)} stays, times ${k}.`], [`${k}${EXP}`, stay], [X(e, k), `The ${k} comes in front, and the exponent stays ${kx}.`]],
          { say: `The outside is a power of ${e}. It is its own derivative, and the inside stays.`, line: X(e, kx) }, [kx, `${k}`]],
        [X(`(${sq})`, n), `${2 * n}${x}${X(`(${sq})`, n - 1)}`, [[`${n}${X(`(${sq})`, n - 1)}`, `Multiply by the derivative of the inside too. That is 2${x}.`], [`${n}${X(`(2${x})`, n - 1)}`, `The bracket keeps ${sq}. The 2${x} is multiplied in front.`], [`2${x}${X(`(${sq})`, n - 1)}`, `The exponent ${n} has to come down in front too.`], [`${2 * n}${x}${X(`(${sq})`, n)}`, `The exponent gets 1 smaller: from ${n} to ${n - 1}.`]],
          { say: `The outside is a power. The ${n} comes down, and the exponent gets 1 smaller. The inside stays.`, line: `${n}${X(`(${sq})`, n - 1)}` }, [sq, `2${x}`]],
      ]);
      return {
        q: `What is the derivative of ${whole}?`, ...among(right, wrong), how: `The outside gives ${outer.line}. The inside, ${inside[0]}, has the derivative ${inside[1]}. Multiply the two.`,
        steps: [outer, { say: 'Now find the derivative of the inside.', line: `(${inside[0]})${D_} = <b>${inside[1]}</b>` }, { say: 'Multiply the two. The number goes in front.', line: right }],
      };
    },
    () => {
      let [A, B, k, p, v] = [0, 0, 0, 0, 0];
      while (v < 2 || k * A * v ** (k - 1) > 500 || new Set([k * v ** (k - 1), A * v ** (k - 1), v ** k, k * A]).size < 4) { [A, B, k, p] = [rnd(2, 5), pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), rnd(2, 4), rnd(1, 3)]; v = A * p + B; }
      const u = inner(A, B), n = k * A, power = v ** (k - 1), z = n * power, up = k > 2 ? `<sup>${k - 1}</sup>` : '';
      return {
        q: `${f}(${x}) = (${u})<sup>${k}</sup>. What is ${f}′(${p})?`, a: z,
        miss: slips(z, [[k * power, `The inside grows too. Multiply by its derivative, ${A}.`], [A * power, `The exponent ${k} comes down in front too. Multiply by it.`], [v ** k, `That is ${f}(${p}). Find the derivative first.`], [n, `That is the number in front. Now put in ${p} for ${x}.`], [n * v ** k, 'The exponent gets 1 smaller too.']]),
        tip: `First find the derivative. The ${k} comes down, and the inside gives ${A} times as much. Then put in ${p}.`,
        how: `${f}′(${x}) = ${n}(${u})${up}. At ${p}, the inside is ${v}, and ${n} · ${v}${up} = ${z}.`,
        steps: [
          { say: `The ${k} comes down, and the exponent gets 1 smaller. Multiply by ${A}, the derivative of the inside.`, line: `${f}′(${x}) = <u>${k} · ${A}</u>(${u})${up}` },
          { say: `${k} · ${A} is ${n}. This is the derivative.`, line: `${f}′(${x}) = <b>${n}</b>(${u})${up}` },
          { say: `Now put in ${p} for ${x}.`, clear: true, line: `${n} · <u>(${A} · ${p} ${sg(B)})</u>${up}` },
          { say: `The inside is ${v}.`, line: k > 2 ? `= ${n} · <u><b>${v}</b>${up}</u>` : `= <u>${n} · <b>${v}</b></u>` },
          ...(k > 2 ? [{ say: `${Array(k - 1).fill(v).join(' · ')} is ${power}.`, line: `= <u>${n} · <b>${power}</b></u>` }] : []),
          { say: `So ${f}′(${p}) is ${z}.`, line: `= <b>${z}</b>` },
        ],
      };
    },
    () => pick<() => NumberProblem>([
      () => {
        const p = rnd(2, 6), s = rnd(2, 6), z = p * s;
        return {
          q: `When the big wheel turns once, the middle wheel turns ${p} times. When the middle wheel turns once, the small wheel turns ${s} times. The big wheel turns once. How often does the small wheel turn?`, a: z, unit: 'times',
          miss: slips(z, [[p + s, `Each of the ${p} turns gives ${s} turns of the small wheel. So multiply.`], [s, `That is for one turn of the middle wheel. It turns ${p} times.`]]), tip: 'How often does the middle wheel turn? Each of those turns moves the small wheel.',
          how: `The middle wheel turns ${p} times, and each time the small wheel turns ${s} times. ${p} × ${s} = ${z}.`,
          steps: [{ say: `The big wheel turns once. So the middle wheel turns ${p} times.`, line: `1 × ${p} = <b>${p}</b>` }, { say: `Each of those ${p} turns gives ${s} turns of the small wheel.`, line: `${p} × ${s} = <b>${z}</b>` }],
        };
      },
      () => {
        const p = rnd(2, 5), s = pick([20, 30, 40, 50, 60, 80]), z = p * s;
        return {
          q: `A balloon is blown up. At this moment, it gets ${p} cm wider every second, and its volume grows by ${s} cm³ for each cm. How many cm³ does the volume grow per second?`, a: z, unit: 'cm³ per second',
          miss: slips(z, [[s / p, `${p} cm are added every second, and each one gives ${s} cm³. So multiply.`], [p + s, 'Those are two different kinds of numbers. Multiply them.'], [s, `That is for one cm. In one second it gets ${p} cm wider.`]]), tip: `How many cm³ does one cm give? In one second there are ${p} of them.`,
          how: `Every second adds ${p} cm, and each cm gives ${s} cm³. ${p} × ${s} = ${z}.`,
          steps: [{ say: `In one second, the balloon gets ${p} cm wider.`, line: `1 s: <b>${p} cm</b>` }, { say: `Each of these cm gives ${s} cm³ more.`, line: `${p} × ${s} = <b>${z}</b>` }],
        };
      },
      () => {
        const p = rnd(2, 5), s = rnd(5, 7), z = -p * s;
        return {
          q: `A weather balloon rises ${p} km every hour. For each km up, the air around it gets ${s} °C colder. How many degrees per hour does the temperature change? Write a minus if it falls.`, a: z, unit: '°C per hour',
          miss: slips(z, [[-z, 'It gets colder, so the temperature falls. Write a minus.'], [-s, `That is for one km. The balloon rises ${p} km in an hour.`], [p - s, 'Multiply the two numbers. Do not add or subtract them.']]), tip: 'How much does the temperature change on one km? How many km are there in one hour?',
          how: `The balloon rises ${p} km in an hour, and each km changes the temperature by −${s} °C. ${p} × (−${s}) = ${neg(z)}.`,
          steps: [{ say: `In one hour, the balloon rises ${p} km.`, line: `1 h: <b>${p} km</b>` }, { say: `Each of these km changes the temperature by −${s} °C.`, line: `${p} × (−${s}) = <b>${neg(z)}</b>` }],
        };
      },
      () => {
        const A = rnd(2, 9), B = rnd(1, 9), k = rnd(3, 6), u = `(?${x} + ${B})`.replace(/ /g, '\u00a0');
        return {
          q: `The derivative of ${u}<sup>${k}</sup> is ${A * k}${u}<sup>${k - 1}</sup>. The same number is missing in both brackets. Which one?`, a: A,
          miss: slips(A, [[A * k, `The ${A * k} is the exponent ${k} times the missing number.`], [A * k - k, `The two numbers were multiplied. So divide by ${k}, and do not subtract.`], [k, `The ${k} is the exponent. Which number was it multiplied by?`]]), tip: `Two numbers were multiplied to make ${A * k}. One of them is the exponent.`,
          how: `${k} came down, and it was multiplied by the derivative of the inside. ${A * k} ÷ ${k} = ${A}.`,
          steps: [{ say: `The exponent ${k} came down. It was multiplied by the derivative of the inside.`, line: `${k} · ? = ${A * k}` }, { say: `Divide by ${k}. For each step of 1, the inside grows by ${A}, so that is the missing number.`, line: `? = ${A * k} ÷ ${k} = <b>${A}</b>` }],
        };
      },
    ])(),
    () => {
      let [A, B, p, v] = [0, 0, 0, 9];
      while (v > 6) { [A, B, p] = [rnd(2, 4), rnd(1, 3), rnd(1, 2)]; v = A * p + B; }
      const u = inner(A, B), n = 3 * A, first = `${f}(${x}) = (${u})³, find ${f}′(${p})`, [d, at] = [`${f}′(${x}) = `, `${f}′(${p}) = `];
      const [lines, a, why] = pick<Worked>([
        [[first, `${d}3(${u})²`, `${at}3 · ${v}²`, `${at}${3 * v * v}`], 1, `The derivative of the inside is missing. It is ${A}, so multiply by ${A} too.`],
        [[first, `${d}3 · ${A}²`, `${d}3 · ${A * A}`, `${at}${3 * A * A}`], 1, `The bracket keeps ${u}. Its derivative, ${A}, is multiplied in front.`],
        [[first, `${d}${n}(${u})³`, `${at}${n} · ${v}³`, `${at}${c(n * v ** 3)}`], 1, 'The exponent has to get 1 smaller: from 3 to 2.'],
        [[first, `${d}${n}(${u})²`, `${at}${n} · ${v}²`, `${at}${n * v}²`, `${at}${c((n * v) ** 2)}`], 3, `Only the ${v} is squared, not the ${n}. So it is ${n} · ${v * v}.`],
        [[first, `${d}${n}(${u})²`, `${at}${n} · ${v}²`, `${at}${n} · ${2 * v}`, `${at}${n * 2 * v}`], 3, `${v}² is ${v} · ${v} = ${v * v}, not ${2 * v}.`],
        [[first, `${d}${3 + A}(${u})²`, `${at}${3 + A} · ${v}²`, `${at}${(3 + A) * v * v}`], 1, `Multiply the 3 by the derivative of the inside. Do not add them: 3 · ${A} is ${n}.`],
      ]);
      return {
        kind: 'mistake', q: WHICH, lines, a, why, how: `${f}′(${x}) = 3 · ${A}(${u})² = ${n}(${u})². At ${p}, that is ${n} · ${v * v} = ${n * v * v}.`,
        steps: [
          { say: `The 3 comes down, and the exponent gets 1 smaller. Multiply by ${A}, the derivative of the inside.`, line: `${d}<u>3 · ${A}</u>(${u})²` },
          { say: `3 · ${A} is ${n}.`, line: `${d}<b>${n}</b>(${u})²` },
          { say: `At ${p}, the inside is ${v}.`, clear: true, line: `${n} · <u>${v}²</u>` },
          { say: `${v} · ${v} is ${v * v}.`, line: `= <u>${n} · <b>${v * v}</b></u>` },
          { say: `So ${f}′(${p}) is ${n * v * v}.`, line: `= <b>${n * v * v}</b>` },
        ],
      };
    },
  ],
  dtrig: [
    () => {
      const A = pick([1, 1, rnd(2, 5), rnd(6, 9)]), of = (s: Html) => `That is the derivative of ${times(A, s)}.`, over = F(A, x), of1 = 'The number in front stays. It multiplies the derivative too.';
      const [s, base, right, how, wrong, check] = pick<[Html, Html, Html, Html, [Html, Html][], Stop]>([
        [SIN, COS, times(A, COS), `${SIN} is how high the point on the circle is. When ${x} grows a little, the height grows ${COS} times as much.`,
          [[times(-A, SIN), of(COS)], [times(-A, COS), `At the start ${SIN} goes up, so there is no minus.`], [over, of(LN)]], { say: `Check it at 0. There ${SIN} goes up as steeply as ${x}, and cos 0 is 1.`, line: 'cos 0 = <b>1</b>' }],
        [COS, `−${SIN}`, times(-A, SIN), `${COS} is how far right the point on the circle is. When ${x} grows a little, the point moves left, so there is a minus.`,
          [[times(A, SIN), `At the start ${COS} gets smaller, so it needs a minus.`], [times(A, COS), of(SIN)], [times(A, EXP), of(EXP)]], { say: `Check it at ${F('π', 2)}. There ${COS} goes down as steeply as it can, and sin ${F('π', 2)} is 1.`, line: `−sin ${F('π', 2)} = <b>−1</b>` }],
        [EXP, EXP, times(A, EXP), `${EXP} goes up as fast as it is high. So it is its own derivative.`,
          [[`${times(A, x)}${X(e, `${x} − 1`)}`, `The power rule is for a power of ${x}. Here ${x} is the exponent.`], [times(A, COS), of(SIN)], [over, of(LN)]], { say: `Check it at 0. There ${EXP} is 1 high, and it goes up 1 for each step.`, line: `${X(e, 0)} = <b>1</b>` }],
        [LN, F(1, x), over, `${LN} gets flatter and flatter. At 2 it goes up ${F(1, 2)} for each step, at 3 only ${F(1, 3)}.`,
          [[times(A, EXP), of(EXP)], [`−${over}`, `${LN} always goes up, so there is no minus.`], [times(A, LN), `Only ${EXP} is its own derivative.`]], { say: `Check it at 1. There ${LN} goes up as steeply as ${x}, and 1 ÷ 1 is 1.`, line: '1 ÷ 1 = <b>1</b>' }],
      ]);
      return {
        q: `What is the derivative of ${times(A, s)}?`, ...one(right, wrong.map(([s]) => s)), no: Object.fromEntries(wrong), how: A > 1 ? `${how} ${of1}` : how,
        steps: [{ say: how, line: `(${s})${D_} = <b>${base}</b>` }, A > 1 ? { say: `The ${A} in front stays. Multiply by it.`, line: `(${times(A, s)})${D_} = <b>${right}</b>` } : check],
      };
    },
    () => {
      const A = rnd(2, 9), half = F('π', 2);
      const [s, d, at, unit, now, flipped, from] = pick<[Html, Html, Html, number, Html, Html, number]>([
        [SIN, times(A, COS), '0', 1, 'cos 0 is 1.', 'The derivative of the sine is the cosine, without a minus.', 0],
        [SIN, times(A, COS), 'π', -1, 'cos π is −1.', `cos π is −1, because the point is on the left. So the slope is negative.`, 0],
        [COS, times(-A, SIN), '0', 0, 'sin 0 is 0.', '', A],
        [COS, times(-A, SIN), half, -1, `sin ${half} is 1. There is a minus in front.`, 'The derivative of the cosine is minus the sine.', 0],
        [EXP, times(A, EXP), '0', 1, `${X(e, 0)} is 1.`, `${EXP} always goes up. So the slope is positive.`, A],
      ]), z = A * unit, value = Math.abs(unit), lead = d.startsWith('−') ? neg(-A) : neg(A);
      return {
        q: `${f}(${x}) = ${times(A, s)}. What is ${f}′(${at})?`, a: z,
        miss: slips(z, [...(z ? [[-z, flipped] as [number, Html]] : []), [from, `That is ${f}(${at}). Find the derivative first. Then put in ${at}.`], [unit, `The ${A} in front stays. Multiply by it.`], [A * (1 - value), now]]),
        tip: `First find the derivative of ${times(A, s)}. Then put in ${at} for ${x}.`, how: `${f}′(${x}) = ${d}. ${now} So ${f}′(${at}) is ${neg(z)}.`,
        steps: [
          { say: `The derivative of ${s} is ${s === SIN ? COS : s === COS ? `−${SIN}` : EXP}. The ${A} stays in front.`, line: `${f}′(${x}) = <b>${d}</b>` },
          { say: `Put in ${at} for ${x}. ${now}`, clear: true, line: `<u>${lead} · ${at === 'π' ? '(−1)' : value}</u>` },
          { say: z ? `So the slope is ${neg(z)}.` : 'So the curve is flat there.', line: `= <b>${neg(z)}</b>` },
        ],
      };
    },
    () => {
      const h = rnd(1, 5), up = rnd(0, 1), shown = up ? EXP : LN, q = up ? `The curve is ${y} = ${EXP}. The dot is ${h} high. How steep is the curve there?` : `The curve is ${y} = ${LN}. The dot is at ${nb(`${x} = ${h}.`)} How steep is the curve there?`;
      const place = +Math.log(h).toFixed(2), pic = plane(5, up ? { curve: Math.exp, points: [[place, h]] } : { curve: v => v > -.01 ? Math.log(Math.max(v, .005)) : NaN, points: [[h, place]] }, `The curve y = ${up ? 'e to the power of x' : 'ln x'}`);
      return up ? {
        q, pic, a: h, miss: slips(h, [[1, `The slope is 1 only where the curve is 1 high. Here it is ${h} high.`], [0, 'The curve is flat only far on the left.'], [place, `That is ${x}. What is the derivative of ${shown}?`]]), tip: `What is the derivative of ${EXP}? Compare it with ${y}.`,
        how: `${EXP} is its own derivative. So it is as steep as it is high, and that is ${h}.`,
        steps: [{ say: `${EXP} is its own derivative.`, line: `(${EXP})${D_} = <b>${EXP}</b>` }, { say: `So the slope is the same number as the height. The dot is ${h} high.`, line: `slope = height = <b>${h}</b>` }],
      } : {
        q, pic, ...fr(1, h), frac: 1, miss: slips(1 / h, [[h, `The slope is 1 divided by ${x}, not ${x}. The curve gets flatter.`], [place, `That is how high the dot is. How steep is the curve there?`], [-1 / h, 'The curve goes up, so the slope is positive.'], [1, `The slope is 1 only at ${x} = 1. The curve gets flatter after that.`]]), tip: `What is the derivative of ${LN}? Put in ${h} for ${x}.`,
        how: `The derivative of ${LN} is ${F(1, x)}. At ${h}, that is ${h > 1 ? F(1, h) : '1 ÷ 1 = 1'}.`,
        steps: [{ say: `The derivative of ${LN} is 1 over ${x}.`, line: `(${LN})${D_} = <b>${F(1, x)}</b>` }, { say: `The dot is at ${x} = ${h}. Put that in.`, line: h > 1 ? `slope = <b>${F(1, h)}</b>` : 'slope = 1 ÷ 1 = <b>1</b>' }],
      };
    },
    () => {
      const n = rnd(2, 9), m = rnd(2, 9), tail = 'A number that never changes has the derivative 0. It goes away.', step = (s: Html, d: Html): Html => `(${s})${D_} = ${d}`;
      const own = [[SIN, COS], [COS, `−${SIN}`], [EXP, EXP], [LN, F(1, x)]], [s, d] = pick(own), minus = s === COS ? SIN : `−${d}`;
      const plus = (k: number, s: Html): Option => [`${s} ${sg(k)}`, tail, step(`${s} ${sg(k)}`, d)];
      const rest = own.filter(([t]) => t !== s).map(([t, u]): Option => [t, `The derivative of ${t} is ${u}.`, step(t, u)]);
      return {
        kind: 'all', q: `Which ones have the derivative ${d}?`, how: `The derivative of ${s} is ${d}. Adding a number changes nothing.`,
        ...sift(
          [[s, `The derivative of ${s} is ${d}.`, step(s, d)], plus(n, s), plus(-m, s), [`${n + m} + ${s}`, tail, step(`${n + m} + ${s}`, d)]],
          [...rest, [times(n, s), `The ${n} in front stays, so the derivative is ${n} times as big.`, step(times(n, s), s === LN ? F(n, x) : times(s === COS ? -n : n, s === COS ? SIN : d))], [`−${s}`, 'The minus stays in front, so all signs change.', step(`−${s}`, minus)]],
        ),
      };
    },
    () => {
      const A = rnd(2, 6), B = rnd(2, 6), p = rnd(2, 5), half = F('π', 2), d = `${f}′(${x}) = `, wave = `${f}(${x}) = ${times(A, COS)} + ${times(B, SIN)}`;
      const waveHow = `${f}′(${x}) = −${A} ${SIN} + ${B} ${COS}.`, waveSteps = (at: Html, sine: number): Stop[] => [
        { say: `The derivative of ${COS} is −${SIN}. The ${A} stays in front.`, line: `(${times(A, COS)})${D_} = <b>${times(-A, SIN)}</b>` },
        { say: `The derivative of ${SIN} is ${COS}. The ${B} stays in front.`, line: `(${times(B, SIN)})${D_} = <b>${times(B, COS)}</b>` },
        { say: `Put in ${at}. sin ${at} is ${sine}, and cos ${at} is ${1 - sine}.`, clear: true, line: `<u>−${A} · ${sine} + ${B} · ${1 - sine}</u>` },
        { say: `One part is 0. So ${f}′(${at}) is ${sine ? `−${A}` : B}.`, line: `= <b>${sine ? `−${A}` : B}</b>` },
      ];
      return { kind: 'mistake', q: WHICH, ...pick<{ lines: Html[]; a: number; why: Html; how: Html; steps: Stop[] }>([
        { lines: [wave, `${d}${times(A, SIN)} + ${times(B, COS)}`, `${f}′(${half}) = ${A} · 1 + ${B} · 0`, `${f}′(${half}) = ${A}`], a: 1, why: `The derivative of ${COS} is −${SIN}. The minus is missing.`, how: `${waveHow} At ${half}, that is −${A}.`, steps: waveSteps(half, 1) },
        { lines: [wave, `${d}−${A} ${SIN} − ${times(B, COS)}`, `${f}′(0) = −${A} · 0 − ${B} · 1`, `${f}′(0) = −${B}`], a: 1, why: `The derivative of ${SIN} is ${COS}, without a minus.`, how: `${waveHow} At 0, that is ${B}.`, steps: waveSteps('0', 0) },
        { lines: [wave, `${d}−${A} ${SIN} + ${times(B, COS)}`, `${f}′(0) = −${A} · 1 + ${B} · 0`, `${f}′(0) = −${A}`], a: 2, why: 'sin 0 is 0, and cos 0 is 1. They are swapped here.', how: `${waveHow} At 0, that is ${B}.`, steps: waveSteps('0', 0) },
        { lines: [`${f}(${x}) = ${A}${EXP}`, `${d}${A}${x}${X(e, `${x} − 1`)}`, `${f}′(1) = ${A} · 1 · ${X(e, 0)}`, `${f}′(1) = ${A}`], a: 1, why: `The power rule is for a power of ${x}. Here ${x} is the exponent, and ${EXP} is its own derivative.`, how: `${f}′(${x}) = ${A}${EXP}, so ${f}′(1) is ${A}${e}.`,
          steps: [{ say: `${EXP} is its own derivative. The ${A} stays in front.`, line: `${d}<b>${A}${EXP}</b>` }, { say: `Put in 1 for ${x}. ${X(e, 1)} is ${e}.`, line: `${f}′(1) = ${A}${X(e, 1)} = <b>${A}${e}</b>` }] },
        { lines: [`${f}(${x}) = ${A} ${LN}`, `${d}${F(1, `${A}${x}`)}`, `${f}′(${p}) = ${F(1, `${A} · ${p}`)}`, `${f}′(${p}) = ${F(1, A * p)}`], a: 1, why: `The ${A} stays in front: ${A} · ${F(1, x)}. That is ${F(A, x)}, so the ${A} is on top.`, how: `${f}′(${x}) = ${A} · ${F(1, x)} = ${F(A, x)}, so ${f}′(${p}) is ${F(A, p)}.`,
          steps: [{ say: `The derivative of ${LN} is 1 over ${x}. The ${A} stays in front.`, line: `${d}<u>${A} · ${F(1, x)}</u>` }, { say: `${A} times 1 over ${x} is ${A} over ${x}.`, line: `${d}<b>${F(A, x)}</b>` }, { say: `Put in ${p} for ${x}.`, line: `${f}′(${p}) = <b>${F(A, p)}</b>` }] },
      ]) };
    },
  ],
  intpow: [
    () => {
      const k = rnd(1, 4), m = rnd(1, 4), A = (k + 1) * m, p = rnd(1, 2), up = p ** (k + 1), z = m * up, both = `Find the integral first. Raise the exponent by 1, and divide by the new exponent, ${k + 1}.`;
      return {
        q: `What is ∫\u00a0${A}${xTo(k)}\u00a0d${x} from 0 to ${p}?`, a: z,
        miss: slips(z, [[A * up, p === 1 || k === p * p ? both : `Divide by the new exponent too, so by ${k + 1}.`], [A * p ** k, k === p ? both : `That is how high the curve is at ${p}. Find the integral first.`], [A * k * p ** (k - 1), 'That is the derivative. Go the other way: raise the exponent by 1.']]),
        tip: `Raise the exponent by 1, and divide ${A} by the new exponent. Then put in ${p} for ${x}.`,
        how: `The new exponent is ${k + 1}, and ${A} ÷ ${k + 1} = ${m}. So the integral is ${term(m, k + 1)}. Put in ${p}: ${X(p, k + 1)} = ${up}${m > 1 ? `, and ${m} × ${up} = ${z}` : ''}. At 0 it is 0, so the answer is ${z}.`, steps: areaSteps(A, k, 0, p),
      };
    },
    () => {
      const k = rnd(2, 5), m = rnd(2, 6), A = (k + 1) * m;
      return {
        q: `∫\u00a0${A}${xTo(k)}\u00a0d${x} = ?`,
        ...among(`${term(m, k + 1)} + ${C_}`, [[`${term(A, k + 1)} + ${C_}`, `Divide by the new exponent too: ${A} ÷ ${k + 1}.`], [`${term(A * k, k - 1)} + ${C_}`, 'That is the derivative. Go the other way: the exponent goes up by 1.'], [`${term(m, k)} + ${C_}`, `The exponent has to go up by 1, from ${k} to ${k + 1}.`], [`${term(A * (k + 1), k + 1)} + ${C_}`, `Divide by the new exponent. Do not multiply by it: ${A} ÷ ${k + 1}.`]]),
        how: `The exponent goes up to ${k + 1}. Divide by it: ${A} ÷ ${k + 1} = ${m}. Check: the derivative of ${term(m, k + 1)} is ${term(A, k)}.`,
        steps: [
          { say: `Go back from the derivative. The exponent goes up by 1, to ${k + 1}. Then divide by ${k + 1}.`, line: `<u>${A} · ${F(xTo(k + 1), k + 1)}</u>` },
          { say: `${A} ÷ ${k + 1} is ${m}.`, line: `= <b>${term(m, k + 1)}</b>` },
          { say: `Any number can be added, because its derivative is 0. That is what ${C_} stands for.`, line: `${term(m, k + 1)} <b>+ ${C_}</b>` },
          { say: `Check it: ${m} · ${k + 1} is ${A}.`, line: `(${term(m, k + 1)} + ${C_})${D_} = <b>${term(A, k)}</b>` },
        ],
      };
    },
    () => {
      const [p, q] = pick([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]), k = rnd(1, 3), m = rnd(1, k === 3 ? 2 : 4), A = (k + 1) * m, at = (v: number) => m * v ** (k + 1), z = at(q) - at(p);
      return {
        q: `The curve is ${y} = ${term(A, k)}. How big is the blue area from ${x} = ${p} to ${x} = ${q}?`.replace(/ = /g, '\u00a0=\u00a0'), pic: under(k, p, q), a: z,
        miss: slips(z, [...(p ? [[at(q), `That is the area from 0 to ${q}. The blue part starts at ${p}, so take away the part before it.`], [at(q) + at(p), 'Take away the value at the lower end. Do not add it.']] as [number, Html][] : []), [A * (q ** (k + 1) - p ** (k + 1)), `Divide by the new exponent too, so by ${k + 1}.`], [A * (q ** k - p ** k), 'Those are heights of the curve. Find the integral first.'], [A * q ** k, `That is how high the curve is at ${q}. Find the integral first.`]]),
        tip: `The area is the integral from ${p} to ${q}. Raise the exponent by 1, and divide by the new exponent.`,
        how: `The integral of ${term(A, k)} is ${term(m, k + 1)}. At ${q} it is ${at(q)}, and at ${p} it is ${at(p)}. ${at(q)} − ${at(p)} = ${z}.`, steps: areaSteps(A, k, p, q),
      };
    },
    () => pick<() => NumberProblem>([
      () => {
        const [k, m, b] = pick([[1, 1, 3], [1, 1, 4], [1, 1, 5], [1, 1, 6], [1, 2, 3], [1, 2, 4], [1, 2, 5], [1, 3, 2], [1, 3, 4], [2, 1, 2], [2, 1, 3], [2, 1, 4], [2, 2, 2], [2, 2, 3], [2, 3, 2], [3, 1, 2], [3, 1, 3], [3, 2, 2]]), z = m * b ** (k + 1), part = z / m;
        return {
          q: `∫\u00a0${(k + 1) * m}${xTo(k)}\u00a0d${x} from 0 to ${b_} is ${z}, and ${b_} is positive. What is ${b_}?`, a: b,
          miss: slips(b, [[part, `That is ${X(b_, k + 1)}, not ${b_}. Which number to the power of ${k + 1} is ${part}?`], [z, 'That is the integral. Which upper end gives it?'], [part / (k + 1), `${X(b_, k + 1)} is not ${k + 1} times ${b_}. Which number to the power of ${k + 1} is ${part}?`]]),
          tip: `Find the integral first. Then put in ${b_}, and set it equal to ${z}.`, how: `The integral is ${term(m, k + 1)}. So ${m > 1 ? m : ''}${X(b_, k + 1)} = ${z}${m > 1 ? `, and ${X(b_, k + 1)} = ${part}` : ''}. That gives ${b_} = ${b}.`,
          steps: [
            { say: `The exponent goes up by 1, to ${k + 1}. ${(k + 1) * m} ÷ ${k + 1} is ${m}.`, line: `integral: <b>${term(m, k + 1)}</b>` },
            { say: `At 0 it is 0. At ${b_} it has to be ${z}.`, line: `${m > 1 ? m : ''}${X(b_, k + 1)} = ${z}` },
            ...(m > 1 ? [{ say: `Divide both sides by ${m}.`, line: `${X(b_, k + 1)} = ${z} ÷ ${m} = <b>${part}</b>` }] : []),
            { say: `${Array(k + 1).fill(b).join(' · ')} is ${part}. So ${b_} is ${b}.`, line: `${b_} = <b>${b}</b>` },
          ],
        };
      },
      () => {
        const k = rnd(1, 4), m = rnd(2, 7), A = (k + 1) * m;
        return {
          q: `∫\u00a0?${xTo(k)}\u00a0d${x} = ${term(m, k + 1)} + ${C_}. Which number is missing?`, a: A,
          miss: slips(A, [[m, `It was divided by ${k + 1}. So go back and multiply.`], [m / (k + 1), `Multiply by ${k + 1} to go back. Do not divide.`], [m * k, `Multiply by the exponent on the right side. That is ${k + 1}, not ${k}.`], [m + k + 1, `Multiply ${m} by ${k + 1}. Do not add them.`]]),
          tip: `Go back: find the derivative of ${term(m, k + 1)}.`, how: `The derivative of ${term(m, k + 1)} is ${m} · ${k + 1}${xTo(k)} = ${term(A, k)}. So ${A} is missing.`,
          steps: [{ say: `Integral and derivative undo each other. So find the derivative of the right side.`, line: `(${term(m, k + 1)} + ${C_})${D_} = <u>${m} · ${k + 1}</u>${xTo(k)}` }, { say: `${m} · ${k + 1} is ${A}. That is the missing number.`, line: `(${term(m, k + 1)} + ${C_})${D_} = <b>${A}</b>${xTo(k)}` }],
        };
      },
    ])(),
    () => {
      const k = rnd(2, 4), m = rnd(2, 5), A = (k + 1) * m, [n, l] = [rnd(1, 9), rnd(1, 9)], good = term(m, k + 1), goal = term(A, k), gone = `The number that is added has the derivative 0. What is left is ${goal}.`;
      const makes = (s: Html, d: Html): Html => `(${s})${D_} = ${d}`;
      return {
        kind: 'all', q: `Which ones have the derivative ${goal}?`, how: `${m} · ${k + 1} is ${A}, so ${good} has this derivative. Adding any number changes nothing.`,
        ...sift(
          [[good, `${m} · ${k + 1} is ${A}, and the exponent goes down to ${k}.`, makes(good, goal)], [`${good} + ${n}`, gone, makes(`${good} + ${n}`, goal)], [`${good} − ${l}`, gone, makes(`${good} − ${l}`, goal)], [`${n + l} + ${good}`, gone, makes(`${n + l} + ${good}`, goal)]],
          [[term(A, k + 1), `The ${k + 1} comes down and multiplies the ${A}. That is too much.`, makes(term(A, k + 1), term(A * (k + 1), k))], [term(A * k, k - 1), `This is the derivative of ${goal}. It goes the wrong way.`, makes(term(A * k, k - 1), term(A * k * (k - 1), k - 2))],
            [term(m, k), `The exponent goes down to ${k - 1}, but it has to be ${k}.`, makes(term(m, k), term(m * k, k - 1))], [`${good} + ${term(n, 1)}`, `The derivative of ${term(n, 1)} is ${n}, not 0.`, makes(`${good} + ${term(n, 1)}`, `${goal} + ${n}`)], [term(m + 1, k + 1), `${m + 1} · ${k + 1} is ${(m + 1) * (k + 1)}, not ${A}.`, makes(term(m + 1, k + 1), term((m + 1) * (k + 1), k))]],
        ),
      };
    },
    () => {
      const m = rnd(2, 5), [p, q] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [2, 4]]), A = 3 * m, first = `∫\u00a0${A}${x}²\u00a0d${x} from ${p} to ${q}`, fits = `Integral: ${term(m, 3)}`, [hi, lo] = [q ** 3, p ** 3], z = m * (hi - lo);
      const [lines, a, why] = pick<Worked>([
        [[first, `Integral: ${term(A, 3)}`, `${A} · ${hi} − ${A} · ${lo}`, `= ${c(A * (hi - lo))}`], 1, `Divide by the new exponent 3: ${A} ÷ 3 is ${m}.`],
        [[first, `Integral: ${term(2 * A, 1)}`, `${2 * A} · ${q} − ${2 * A} · ${p}`, `= ${2 * A * (q - p)}`], 1, 'That is the derivative. For the integral, the exponent goes up by 1.'],
        [[first, fits, `${m} · ${hi}`, `= ${m * hi}`], 2, `The part before ${p} has to be taken away. It is ${m} · ${lo} = ${m * lo}.`],
        [[first, fits, `${m} · ${hi} + ${m} · ${lo}`, `= ${m * (hi + lo)}`], 2, 'The value at the lower end has to be taken away, not added.'],
        [[first, fits, `${m} · ${3 * q} − ${m} · ${3 * p}`, `= ${3 * m * (q - p)}`], 2, `${q}³ is ${q} · ${q} · ${q} = ${hi}, not 3 times ${q}.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `The integral is ${term(m, 3)}. At ${q} it is ${m * hi}, and at ${p} it is ${m * lo}. ${m * hi} − ${m * lo} = ${z}.`, steps: areaSteps(A, 2, p, q) };
    },
  ],
};
