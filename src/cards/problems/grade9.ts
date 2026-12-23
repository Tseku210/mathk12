import { box, say } from '../draw';
import { plane } from '../figures';
import { F, X, c, i, nb, neg, par, pick, rnd, shuffle, slips } from '../helpers';
import type { AllProblem, ChoiceProblem, Html, Make, Stop } from '../types';
import { one, sg } from './parts';

const x = i('x'), y = i('y'), a = i('a'), b = i('b'), C = i('c'), AC = i('ac');
const WHICH = 'Which line has the mistake?';

/** Someone's work: its lines, which one is wrong, and what went wrong there. */
type Slip = [lines: Html[], at: number, why: Html];
/** The same, with its own solution. */
type Worked = [lines: Html[], at: number, why: Html, how: Html, steps: Stop[]];
/** Something to pick or to leave: what it says, why it fits or does not, and the math that shows it. */
type Option = [x: Html, why: Html, line: Html];

/** 4 or 5 of these, and 1 to 3 of them fit. The solution goes through them one by one. */
function sift(fit: Option[], not: Option[]): Pick<AllProblem, 'all' | 'steps'> {
  const n = Math.min(rnd(4, 5), not.length + 1), k = rnd(1, Math.min(3, fit.length)), take = (from: Option[], many: number, fits: boolean) => shuffle(from).slice(0, many).map(([x, why, line]) => ({ x, why, line, fits }));
  const picked = shuffle([...take(fit, k, true), ...take(not, n - k, false)]);
  return { all: picked.map(({ x, why, fits }) => ({ x, fits, why })), steps: picked.map(({ why, line }) => ({ say: why, line })) };
}

/** Keeps what belongs together on one line, so that an answer that is too long breaks between its parts. */
const tight = (s: Html) => s.replace(/\([^()]*\)/g, part => part.replaceAll(' ', '\u00a0')).replace(/([+−]) /g, '$1\u00a0').replaceAll(')(', ')<wbr>(');
/** A choice from the right answer and the wrong ones, each with what to say about it. */
const choose = (right: Html, wrong: [x: Html, why: Html][]): Pick<ChoiceProblem, 'a' | 'choices' | 'no'> => ({ ...one(tight(right), wrong.map(([s]) => tight(s))), no: Object.fromEntries(wrong.map(([s, why]) => [tight(s), why])) });
const copies = (v: number | Html, many: number) => Array<number | Html>(many).fill(v).join(' × ');
const point = (px: number | Html, py: number | Html) => `(${typeof px === 'number' ? neg(px) : px},\u00a0${typeof py === 'number' ? neg(py) : py})`;
/** 1st, 2nd, 3rd, 11th. */
const long = (n: number) => c(n).replace('-', '−');
const nth = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
/** 3x, x for 1x, and −x for −1x. */
const some = (n: number, v: Html = x) => `${n === 1 ? '' : n === -1 ? '−' : neg(n)}${v}`;
/** "+ 3x" or "− x". */
const more = (n: number, v: Html = x) => `${n < 0 ? '−' : '+'} ${some(Math.abs(n), v)}`;
/** 2x² − 5x + 3. A part with 0 is left out. */
const poly = (A: number, B: number, K: number) => [some(A, X(x, 2)), B && more(B), K && sg(K)].filter(Boolean).join(' ');

// ---- Roots

/** k√r for a perfect square k² times r. */
const ROOTS = [2, 3, 5, 6, 7].flatMap(r => [2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => [k, r] as const)).filter(([k, r]) => k * k * r <= 200);
const rootSteps = (k: number, r: number): Stop[] => [
  { say: `A perfect square is a whole number times itself. The biggest one that goes into ${k * k * r} is ${k * k}. ${k * k} × ${r} is ${k * k * r}.`, line: `<u>√${k * k * r}</u>` },
  { say: `So write ${k * k * r} as ${k * k} times ${r}.`, line: `= <u><b>√(${k * k} · ${r})</b></u>` },
  { say: 'Give each number its own root.', line: `= <b><u>√${k * k}</u> · √${r}</b>` },
  { say: `${k} × ${k} is ${k * k}, so √${k * k} is ${k}. √${r} stays as it is.`, line: `= <b>${k}</b> · √${r}` },
];
/** From 5√3 back to √75. */
const underSteps = (k: number, r: number): Stop[] => [
  { say: `${k}√${r} means ${k} times √${r}. To go under a root, the ${k} has to be a root too.`, line: `<u>${k}</u> · √${r}` },
  { say: `${k} × ${k} is ${k * k}, so ${k} is √${k * k}.`, line: `= <u><b>√${k * k}</b> · √${r}</u>` },
  { say: 'Two roots that are multiplied fit under one root.', line: `= <b>√<u>(${k * k} · ${r})</u></b>` },
  { say: `${k * k} × ${r} is ${k * k * r}.`, line: `= √<b>${k * k * r}</b>` },
];

// ---- Squares

/** From x² − 49 to (x + 7)(x − 7). */
const splitSteps = (n: number): Stop[] => [
  { say: `${X(x, 2)} is a square already. Write ${n * n} as a square too.`, line: `${X(x, 2)} − <u>${n * n}</u>` },
  { say: `${n} × ${n} is ${n * n}, so ${n * n} is ${X(n, 2)}.`, line: `= <u>${X(x, 2)} − <b>${X(n, 2)}</b></u>` },
  { say: `A square minus a square has two factors: one with + and one with −. ${n} goes in both.`, line: `= <b>(${x} + ${n})(${x} − ${n})</b>` },
];
/** 52² − 48² */
const gapSteps = (A: number, B: number): Stop[] => [
  { say: 'This is a square minus a square. So add the two numbers, subtract them, and multiply what comes out.', line: `<u>${X(A, 2)} − ${X(B, 2)}</u>` },
  { say: 'Write it as two factors, one with + and one with −.', line: `= <b><u>(${A} + ${B})</u> × (${A} − ${B})</b>` },
  { say: `${A} + ${B} is ${A + B}.`, line: `= <b>${A + B}</b> × <u>(${A} − ${B})</u>` },
  { say: `${A} − ${B} is ${A - B}.`, line: `= <u>${A + B} × <b>${A - B}</b></u>` },
  { say: `Now multiply. ${A + B} × ${A - B} is ${c(A * A - B * B)}.`, line: `= <b>${c(A * A - B * B)}</b>` },
];
/** Two numbers near a round one, so that they add up to a multiple of 10. */
const gap = (): [number, number] => { const middle = 5 * rnd(2, 10), d = rnd(1, 4); return [middle + d, middle - d]; };

/** From (x + 5)² to x² + 10x + 25. The part that was asked for comes last. */
const squareSteps = (n: number, last: 'strips' | 'corner' = 'strips'): Stop[] => {
  const start = `= <b>${X(x, 2)} + `, strips = `${n}${x} + ${n}${x}`, corner = `${n} × ${n}`;
  const saidStrips = `The two strips make ${2 * n}${x}.`, saidCorner = `${corner} is ${n * n}.`;
  return [
    { say: `The ² means that ${x} + ${n} is multiplied by itself. Think of a square with the side ${x} + ${n}.`, line: `<u>(${x} + ${n})²</u>` },
    { say: `It has four parts: ${X(x, 2)}, two strips of ${n} times ${x}, and a corner of ${n} times ${n}.`, line: last === 'strips' ? `${start}${strips} + <u>${corner}</u></b>` : `${start}<u>${strips}</u> + ${corner}</b>` },
    ...last === 'strips' ? [
      { say: saidCorner, line: `= ${X(x, 2)} + <u>${strips}</u> + <b>${n * n}</b>` },
      { say: saidStrips, line: `= ${X(x, 2)} + <b>${2 * n}${x}</b> + ${n * n}` },
    ] : [
      { say: saidStrips, line: `= ${X(x, 2)} + <b>${2 * n}${x}</b> + <u>${corner}</u>` },
      { say: saidCorner, line: `= ${X(x, 2)} + ${2 * n}${x} + <b>${n * n}</b>` },
    ],
  ];
};
/** (30 + 2)² */
const partSteps = (p: number, q: number): Stop[] => [
  { say: `Think of a square with the side ${p} + ${q}. The big part is ${p} by ${p}.`, line: `${p} × ${p} = <b>${c(p * p)}</b>` },
  { say: `One strip is ${p} by ${q}.`, line: `${p} × ${q} = <b>${p * q}</b>` },
  { say: 'There are two strips.', line: `${p * q} + ${p * q} = <b>${2 * p * q}</b>` },
  { say: `The corner is ${q} by ${q}.`, line: `${q} × ${q} = <b>${q * q}</b>` },
  { say: 'Now add. First the big part and the two strips.', line: `${c(p * p)} + ${2 * p * q} = <b>${c(p * p + 2 * p * q)}</b>` },
  { say: 'Then the corner.', line: `${c(p * p + 2 * p * q)} + ${q * q} = <b>${c((p + q) ** 2)}</b>` },
];

const letters = (s: Html) => s.replace(/<i>(.*?)<\/i>/g, '<tspan class="v">$1</tspan>');
/** A rectangle cut in four. Its top is x and `top` long, and its side is x and `side` long. areas: the big part, the strip on the right, the one at the bottom, the corner. */
function fourParts(top: Html, side: Html, areas: [Html, Html, Html, Html], wide = 56) {
  const x0 = 84, y0 = 28, heard = (s: Html) => s === '?' ? 'unknown' : s.replace(/<[^>]+>/g, '') || 'not given';
  const put = (px: number, py: number, s: Html, k = '') => say(px, py, letters(s), `${k} ${s === '?' ? 't2' : ''}`), part = (px: number, py: number, w: number, h: number, k: string, s: Html) => box(px, py, w, h, k) + put(px + w / 2, py + h / 2 + 7, s);
  return `<svg class="les wk" viewBox="0 0 320 178" role="img" aria-label="A rectangle cut into four parts. Top: x and ${heard(top)}. Side: x and ${heard(side)}. Areas. Big part: ${heard(areas[0])}. Right strip: ${heard(areas[1])}. Bottom strip: ${heard(areas[2])}. Corner: ${heard(areas[3])}.">`
    + put(x0 + 48, 20, x) + put(x0 + 96 + wide / 2, 20, top) + put(x0 - 10, 82, x, 'end') + put(x0 - 10, 153, side, 'end')
    + part(x0, y0, 96, 96, 'k1', areas[0]) + part(x0 + 96, y0, wide, 96, 'k0', areas[1]) + part(x0, y0 + 96, 96, 44, 'k0', areas[2]) + part(x0 + 96, y0 + 96, wide, 44, 'k2', areas[3]) + '</svg>';
}

// ---- Quadratics

/** a, b and c, and then b² − 4ac. */
const underRoot = (A: number, B: number, K: number): Stop[] => [
  { say: `${A === 1 ? `${X(x, 2)} means 1${X(x, 2)}, so ${a} is 1.` : `The number with ${X(x, 2)} is ${a}.`} The number with ${x} is ${b}. The number alone is ${C}.`, line: `${a} = ${neg(A)}, ${b} = ${neg(B)}, ${C} = ${neg(K)}` },
  { say: `Start with ${X(b, 2)}. That is ${b} times ${b}.${B < 0 ? ' A minus times a minus is a plus.' : ''}`, line: `${par(B)} × ${par(B)} = <b>${c(B * B)}</b>` },
  { say: `Next is 4${AC}. That is 4 times ${a} times ${C}.`, line: `4 × ${par(A)} × ${par(K)} = <b>${long(4 * A * K)}</b>` },
  { say: `Now subtract: ${X(b, 2)} − 4${AC}.${A * K < 0 ? ` Taking away ${long(4 * A * K)} is the same as adding ${c(-4 * A * K)}.` : ''}`, line: `${c(B * B)} − ${A * K < 0 ? `(${long(4 * A * K)})` : c(4 * A * K)} = <b>${long(B * B - 4 * A * K)}</b>` },
];
/** What the discriminant D says. */
const countStep = (D: number): Stop => D > 0 ? { say: 'It is positive. The ± in front of its root gives two answers, so there are 2 real solutions.', line: `${D} &gt; 0, so <b>2</b>` }
  : D ? { say: 'It is negative. No real number times itself is negative, so there are 0 real solutions.', line: `${neg(D)} &lt; 0, so <b>0</b>` }
    : { say: 'The root of 0 is 0. +0 and −0 give the same answer, so there is 1 real solution.', line: `√0 = 0, so <b>1</b>` };
/** One of the two solutions. sign: which one of the ± it needs. */
function quadSteps(A: number, B: number, K: number, sign: 1 | -1, why: Html): Stop[] {
  const D = B * B - 4 * A * K, root = Math.sqrt(D), top = -B + sign * root;
  return [
    ...underRoot(A, B, K),
    { say: `Take the root of ${c(D)}. ${root} × ${root} is ${c(D)}.`, line: `√${c(D)} = <b>${root}</b>` },
    { say: `−${b} is ${b} with the other sign, so it is ${neg(-B)}. ${why}`, line: `${neg(-B)} ${sign > 0 ? '+' : '−'} ${root} = <b>${neg(top)}</b>` },
    { say: `The bottom is 2${a}. That is 2 times ${neg(A)}.`, line: `2 × ${par(A)} = <b>${neg(2 * A)}</b>` },
    { say: `Divide the top by the bottom. So ${x} is ${neg(top / (2 * A))}.`, line: `${neg(top)} ÷ ${par(2 * A)} = <b>${neg(top / (2 * A))}</b>` },
  ];
}
/** Two different whole solutions, the larger one first. Neither is 0, and they are not opposites. */
const solutions = (): [number, number] => { let p: number, q: number; do { p = rnd(-5, 6); q = rnd(-6, 6); } while (p <= q || !p || !q || p + q === 0); return [p, q]; };

/** Sets both factors equal to 0. Each one says what it is and what x has to be. */
const zeroSteps = (first: [Html, number], second: [Html, number]): Stop[] => [first, second].flatMap(([factor, at], k): Stop[] => [
  { say: k ? 'Or the second factor is 0.' : 'Two factors make 0. So one of them has to be 0. It can be the first one.', line: `<u>${factor}</u> = <u>0</u>`, ...k && { clear: true } },
  { say: factor === x ? `The first factor is ${x} alone. So ${x} is 0.` : at > 0 ? `Add ${at} to both sides.` : `Take ${-at} from both sides.`, line: `<b>${x}</b> = <b>${neg(at)}</b>` },
]);
const minus = (at: number) => `${x} ${sg(-at)}`;

/** Two numbers that multiply to P and add to S. A pair that fails is tried first. */
const pairSteps = ([p, q]: [number, number], [s, t]: [number, number]): Stop[] => [
  { say: `Look for two numbers that multiply to ${neg(p * q)} and add to ${neg(p + q)}.`, line: poly(1, p + q, p * q) },
  { say: `Try ${neg(s)} and ${neg(t)}. They multiply to ${neg(p * q)}. Now add them.`, line: `${neg(s)} + ${par(t)} = <b>${neg(s + t)}</b>` },
  { say: `That is not ${neg(p + q)}. Try ${neg(p)} and ${neg(q)}.`, line: `${neg(p)} × ${par(q)} = <b>${neg(p * q)}</b>` },
  { say: `They multiply to ${neg(p * q)}. Now add them.`, line: `${neg(p)} + ${par(q)} = <b>${neg(p + q)}</b>` },
  { say: `Both fit. Each number goes into one factor.`, line: `(${x} ${sg(p)})(${x} ${sg(q)})` },
];
/** All other pairs that multiply to the same number, the larger one first. */
const samePairs = (p: number, q: number) => { const all: [number, number][] = []; for (let s = -99; s <= 99; s++) if (s && p * q % s === 0) { const t = p * q / s; if (s > t && s !== Math.max(p, q)) all.push([s, t]); } return all; };

const vertexSteps = (A: number, B: number): Stop[] => [
  { say: `The number with ${X(x, 2)} is ${a}. The number with ${x} is ${b}.`, line: `${a} = ${neg(A)}, ${b} = ${neg(B)}` },
  { say: `−${b} is ${b} with the other sign.`, line: `−${b} = <b>${neg(-B)}</b>` },
  { say: `2${a} is 2 times ${a}.`, line: `2 × ${par(A)} = <b>${neg(2 * A)}</b>` },
  { say: `Divide −${b} by 2${a}. That is the middle of the curve.`, line: `${x} = ${neg(-B)} ÷ ${par(2 * A)} = <b>${neg(-B / (2 * A))}</b>` },
];

// ---- Lines

/** y − 5 = 3(x − 2) */
const through = (m: number, p: number, q: number) => `${y} ${sg(-q)} = ${some(m, `(${x} ${sg(-p)})`)}`;
/** From the point (p, q) to the height at x = k. up: what one step to the right does. */
const walkSteps = (m: number, p: number, q: number, k: number): Stop[] => [
  { say: `Count the steps to the right, from ${neg(p)} to ${k}.`, line: `${k} − ${par(p)} = <b>${k - p}</b>` },
  { say: `Each step changes ${y} by ${neg(m)}. There are ${k - p} steps.`, line: `${neg(m)} × ${k - p} = <b>${neg(m * (k - p))}</b>` },
  { say: `Start at the point. There, ${y} is ${neg(q)}. ${m < 0 ? 'Go down' : 'Go up'} ${Math.abs(m * (k - p))}.`, line: `${neg(q)} ${sg(m * (k - p))} = <b>${neg(q + m * (k - p))}</b>` },
];

/** Puts a slope and a point into the equation. */
const equationSteps = (m: number, p: number, q: number): Stop[] => [
  { say: `The way up is the slope times the way to the right. The small 1 means the point you know.`, line: `${y} − <u>${y}<sub>1</sub></u> = <u>${i('m')}</u>(${x} − <u>${x}<sub>1</sub></u>)` },
  { say: `The point is ${point(p, q)}, and the slope is ${neg(m)}. Put them in.`, line: `${y} − <b>${par(q)}</b> = <b>${neg(m)}</b>(${x} − <b>${par(p)}</b>)` },
  ...p < 0 || q < 0 ? [{ say: 'Taking away a negative number is the same as adding.', line: through(m, p, q) }] : [],
];
/** From y − 5 = 3(x − 2) to y = 3x − 1. */
const aloneSteps = (m: number, p: number, q: number): Stop[] => [
  { say: `The ${m} stands in front of the parentheses. It multiplies both parts.`, line: `${y} − ${q} = <u>${m}(${x} − ${p})</u>` },
  { say: `${m} times ${x} is ${m}${x}, and ${m} times ${p} is ${m * p}.`, line: `${y} − ${q} = <b>${m}${x} − ${m * p}</b>` },
  { say: `Add ${q} to both sides. Then ${y} is alone.`, line: `${y} = ${m}${x} <u>− ${m * p} + ${q}</u>`, clear: true },
  { say: `−${m * p} + ${q} is ${neg(q - m * p)}.`, line: `${y} = ${m}${x} <b>${sg(q - m * p)}</b>` },
];

// ---- Sequences and growth

const terms = (first: number, next: (n: number) => number, many = 3) => { const all = [first]; while (all.length < many) all.push(next(all[all.length - 1])); return all.map(long).join(', '); };
/** From the first term to term k. each: what the terms are in a story. */
const jumpStep = (k: number, each?: string): Stop => ({ say: each ? `Start with the 1st ${each}. After it there are ${k - 1} more ${each}s.` : `You start on the 1st term. So there is one jump less than ${k}.`, line: `${k} − 1 = <b>${k - 1}</b>` });
const sumSteps = (first: number, D: number, k: number, each?: string, what = ''): Stop[] => [
  jumpStep(k, each),
  { say: `Each ${each ?? 'jump'} adds ${D}. There are ${k - 1} ${each ?? 'jump'}s.`, line: `${k - 1} × ${D} = <b>${(k - 1) * D}</b>` },
  { say: `Start at ${first} and add ${each ? 'that' : 'all the jumps'}.${what}`, line: `${first} + ${(k - 1) * D} = <b>${first + (k - 1) * D}</b>` },
];
const timesSteps = (first: number, R: number, k: number, each?: string, what = ''): Stop[] => [
  jumpStep(k, each),
  { say: `Each ${each ?? 'jump'} multiplies by ${R}. ${k - 1} ${each ?? 'jump'}s make ${copies(R, k - 1)}.`, line: `${X(R, k - 1)} = <b>${c(R ** (k - 1))}</b>` },
  { say: `Start with ${first} and multiply.${what}`, line: `${first} × ${c(R ** (k - 1))} = <b>${c(first * R ** (k - 1))}</b>` },
];

/** An amount, by how many percent it changes in a year, and for how many years. */
const GROWN = [[100, 10, 2], [100, 20, 2], [200, 50, 2], [1000, 10, 3], [80, -50, 3], [100, -10, 2], [400, -50, 2], [100, 100, 3], [200, 10, 2], [500, 20, 2], [300, 10, 2], [500, -20, 2], [200, -10, 2], [80, 50, 2], [1000, -20, 3], [400, 5, 2]] as const;
const factor = (R: number) => (100 + R) / 100;
/** How much there is after some years. */
const after = (p: number, R: number, t: number) => Math.round(p * factor(R) ** t * 100) / 100;
const years = (n: number) => `${n} ${n === 1 ? 'year' : 'years'}`;
const factorSteps = (R: number): Stop[] => [
  { say: R > 0 ? `You keep 100% and get ${R}% more.` : `You start with 100% and lose ${-R}%.`, line: `100% ${sg(R)}% = <b>${100 + R}%</b>` },
  { say: `${100 + R}% means ${100 + R} out of 100. Write it as a ${R === 100 ? 'number' : 'decimal'}.`, line: `${100 + R} ÷ 100 = <b>${factor(R)}</b>` },
];
const yearSteps = (p: number, R: number, k: number): Stop[] => Array.from({ length: k }, (_, t): Stop => ({
  say: `${t ? `The next year starts at ${c(after(p, R, t))}. Multiply by ${factor(R)} again.` : `Multiply by ${factor(R)} for the first year.`} After ${years(t + 1)} it is ${c(after(p, R, t + 1))}.`,
  line: `${c(after(p, R, t))} × ${factor(R)} = <b>${c(after(p, R, t + 1))}</b>`,
}));

// ---- Fraction exponents

const rootName = (R: number) => R === 2 ? 'square root' : R === 3 ? 'cube root' : `${R}th root`;
const root = (n: Html | number, R: number) => R === 2 ? `√${n}` : R === 3 ? `∛${n}` : X(n, `1/${R}`);
/** What is inside, which root and which power: [2, 3, 2] is 8 to the power of 2/3. */
const RATIONAL = [[2, 3, 2], [3, 2, 3], [2, 4, 3], [4, 2, 3], [3, 3, 2], [5, 2, 1], [2, 5, 2], [5, 3, 2], [9, 2, 1], [10, 2, 3], [4, 3, 2], [2, 3, 4], [2, 5, 3], [10, 3, 2], [5, 2, 3]] as const;
const ratio = (B: number, R: number, P: number) => X(c(B ** R), `${P}/${R}`);
const ratioSteps = (B: number, R: number, P: number): Stop[] => [
  { say: `The bottom of the exponent is ${R}. It says to take the ${rootName(R)}. The top is ${P}. ${P > 1 ? 'It is the power of that root.' : 'So the root stays as it is.'}`, line: `<u>${ratio(B, R, P)}</u>` },
  ...P > 1 ? [
    { say: 'Write it as a root with a power.', line: `= <b><u>(${root(c(B ** R), R)})</u><sup>${P}</sup></b>` },
    { say: `${copies(B, R)} is ${c(B ** R)}. So the ${rootName(R)} is ${B}.`, line: `= <u><b>${B}</b><sup>${P}</sup></u>` },
    { say: `${X(B, P)} is ${copies(B, P)}.`, line: `= <b>${c(B ** P)}</b>` },
  ] : [
    { say: `Write it as a root.`, line: `= <b><u>${root(c(B ** R), R)}</u></b>` },
    { say: `${copies(B, R)} is ${c(B ** R)}. So the ${rootName(R)} is ${B}.`, line: `= <b>${B}</b>` },
  ],
];

export const GRADE9: Record<string, Make[]> = {
  rootprod: [
    () => {
      const [k, r] = pick(ROOTS), n = k * k * r;
      return {
        q: `√${n} = ? · √${r}`, a: k,
        miss: slips(k, [[k * k, `${k * k} is the perfect square. Now take its root.`], [k * r, `${r} stays under the root. Only the root of ${k * k} goes in front.`], [n / 2, `A root is not half. Which perfect square times ${r} makes ${n}?`]]),
        tip: `Which perfect square times ${r} makes ${n}? Take its root.`,
        how: `${n} = ${k * k} × ${r}. So √${n} = √${k * k} · √${r} = ${k} · √${r}.`,
        steps: rootSteps(k, r),
      };
    },
    () => {
      const [k, r] = pick(ROOTS), n = k * k * r;
      return {
        q: `${k}√${r} = √?<small>Which number goes under the root?</small>`, a: n,
        miss: slips(n, [[k * r, `Under a root, ${k} turns into ${k * k}, because ${k} is √${k * k}.`], [k * k, `That is only the ${k} under a root. Multiply it by ${r} too.`], [k + r, `${k}√${r} means ${k} times √${r}. Nothing is added.`]]),
        tip: `Write ${k} as a root first. ${k} = √?`,
        how: `${k} = √${k * k}. So ${k}√${r} = √${k * k} · √${r} = √${n}.`,
        steps: underSteps(k, r),
      };
    },
    () => {
      const [k, r] = pick(ROOTS.filter(([k, r]) => k > 2 && r < 6)), n = k * k * r, first = `√${n}`, twice = 2 * k * k;
      const [lines, at, why, how, steps]: Worked = pick<Worked>([
        [[first, `= √(${k * k} · ${r})`, `= √${k * k} · √${r}`, `= ${k * k} · √${r}`], 3, `${k * k} is under a root. ${k} × ${k} is ${k * k}, so √${k * k} is ${k}.`, `√${n} = √${k * k} · √${r} = ${k} · √${r}.`, rootSteps(k, r)],
        [[first, `= √(${k * k} · ${r})`, `= √${k * k} · ${r}`, `= ${k} · ${r}`, `= ${k * r}`], 2, `Both numbers keep a root. It is √${k * k} · √${r}.`, `√${n} = √${k * k} · √${r} = ${k} · √${r}.`, rootSteps(k, r)],
        [[`√${twice}`, `= √(${k * k} + ${k * k})`, `= √${k * k} + √${k * k}`, `= ${k} + ${k}`, `= ${2 * k}`], 2, `A root splits over “times”, not over “plus”. Check it: ${2 * k} × ${2 * k} is ${4 * k * k}, not ${twice}.`, `√${twice} = √${k * k} · √2 = ${k} · √2.`, rootSteps(k, 2)],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a: at, why, how, steps };
    },
    () => {
      const n = pick([32, 48, 72, 80, 96, 108, 162, 200]), pairs = [2, 3, 4, 5, 6, 9, 10].filter(k => n % (k * k) === 0).map(k => [k, n / (k * k)] as const);
      return {
        kind: 'all', q: `Which are equal to √${n}?`, how: `A number in front of a root is a root too: 2 is √4, 3 is √9 and 4 is √16. Put it back under the root and multiply. It has to be ${n}.`,
        ...sift(
          pairs.flatMap(([k, m]): Option[] => [[`${k}√${m}`, `${k} is √${k * k}, and ${k * k} × ${m} is ${n}.`, `√${k * k} · √${m} = √${n}`], [`√${k * k} · √${m}`, `Two roots that are multiplied fit under one root. ${k * k} × ${m} is ${n}.`, `√(${k * k} · ${m}) = √${n}`]]),
          [...pairs.map(([k, m]): Option => [`${k * k}√${m}`, `${k * k} has to stay under the root. In front it is only ${k}.`, `${k * k}√${m} = √${c(k ** 4 * m)}`]), [`√${n / 2} + √${n / 2}`, `This is 2√${n / 2}. 2 is √4, and 4 × ${n / 2} is ${2 * n}.`, `2√${n / 2} = √${2 * n}`], [`${n / 2}`, `A root is not half. ${n / 2} × ${n / 2} is much more than ${n}.`, `${n / 2} × ${n / 2} = ${c(n * n / 4)}`]],
        ),
      };
    },
    () => {
      const [k, r] = pick([[2, 2], [2, 3], [2, 5], [2, 6], [2, 7], [3, 2], [3, 3], [3, 5], [3, 6], [3, 7], [4, 2], [4, 3], [4, 5], [5, 2], [5, 3], [6, 2]]), n = k * k * r, low = Math.floor(Math.sqrt(n)), v = +Math.sqrt(n).toFixed(1);
      return {
        kind: 'place', q: `Where is ${k}√${r} on the line? You do not need the exact spot.`, from: 0, to: 10, snap: .1, every: 1, marks: [0, 2, 4, 6, 8, 10].map(m => [m, `${m}`]), a: v, near: .3, show: v.toFixed(1),
        miss: [[k * r, `That is ${k} × ${r}. √${r} is less than ${r}.`], [k + r, `${k}√${r} means ${k} times √${r}. Nothing is added.`], [k, `√${r} is more than 1, so ${k}√${r} is more than ${k}.`]].flatMap(([at, why]): [number, string][] => Math.abs(+at - v) > .4 && +at <= 10 ? [[+at, `${why}`]] : []),
        tip: `Write ${k}√${r} as one root first: √${k * k} · √${r}.`,
        how: `${k}√${r} = √${n}. ${low} × ${low} is ${low * low} and ${low + 1} × ${low + 1} is ${(low + 1) ** 2}, so it is between ${low} and ${low + 1}, at about ${v.toFixed(1)}.`,
        steps: [
          ...underSteps(k, r),
          { say: `Which squares are on both sides of ${n}? ${low} × ${low} is too small.`, line: `${low} × ${low} = <b>${low * low}</b>`, clear: true },
          { say: `${low + 1} × ${low + 1} is too big.`, line: `${low + 1} × ${low + 1} = <b>${(low + 1) ** 2}</b>` },
          { say: `So √${n} is between ${low} and ${low + 1}. It is about ${v.toFixed(1)}.`, line: `${low} &lt; √${n} &lt; ${low + 1}` },
        ],
      };
    },
  ],
  dos: [
    () => {
      const n = rnd(2, 12);
      return {
        q: `${X(x, 2)} − ${n * n} = (${x} + ?)(${x} − ?)<small>The same number goes in both spots.</small>`, a: n,
        miss: slips(n, [[n * n, `${n * n} is the area of the small square. Its side goes in both spots.`], [n * n / 2, `That is half of ${n * n}. You need the number that makes ${n * n} when it is multiplied by itself.`]]),
        tip: `Which number times itself is ${n * n}?`,
        how: `${n * n} is ${n} × ${n}, so it is ${X(n, 2)}. That makes (${x} + ${n})(${x} − ${n}).`,
        steps: splitSteps(n),
      };
    },
    () => {
      const [A, B] = gap();
      return {
        q: `${X(A, 2)} − ${X(B, 2)} = ?`, a: A * A - B * B,
        miss: slips(A * A - B * B, [[(A - B) ** 2, `That is (${A} − ${B})². Multiply ${A} + ${B} by ${A} − ${B}.`], [2 * (A - B), `${X(A, 2)} is ${A} × ${A}, not ${A} × 2.`], [A + B, `That is only ${A} + ${B}. Multiply it by ${A} − ${B}.`]]),
        tip: `Here ${a} is ${A} and ${b} is ${B}. Multiply ${a} + ${b} by ${a} − ${b}.`,
        how: `(${A} + ${B})(${A} − ${B}) = ${A + B} × ${A - B} = ${c(A * A - B * B)}.`,
        steps: gapSteps(A, B),
      };
    },
    () => {
      const n = rnd(2, 12);
      return {
        q: `(${x} + ${n})(${x} − ${n}) = ${X(x, 2)} − ?`, a: n * n,
        miss: slips(n * n, [[2 * n, `That is ${n} + ${n}. The last part is ${n} times ${n}.`], [n, `Multiply the two last numbers. ${n} times ${n} is not ${n}.`], [0, `Only the parts with ${x} cancel. ${n} times −${n} stays.`]]),
        tip: `Multiply ${x} by ${x}, and then ${n} by ${n}.`,
        how: `The parts with ${x} are +${n}${x} and −${n}${x}, and they cancel. ${n} × ${n} = ${n * n} is left, so it is ${X(x, 2)} − ${n * n}.`,
        steps: [
          { say: `Multiply each part of the first factor by each part of the second.`, line: `<u>(${x} + ${n})(${x} − ${n})</u>` },
          { say: `${x} times ${x} is ${X(x, 2)}. Then come −${n}${x} and +${n}${x}. Last is ${n} times −${n}.`, line: `= <b>${X(x, 2)} <u>− ${n}${x} + ${n}${x}</u> − ${n} × ${n}</b>` },
          { say: `−${n}${x} and +${n}${x} make 0, so they are gone.`, line: `= ${X(x, 2)} − <u>${n} × ${n}</u>` },
          { say: `${n} × ${n} is ${n * n}. A square minus a square is left.`, line: `= ${X(x, 2)} − <b>${n * n}</b>` },
        ],
      };
    },
    () => {
      const n = rnd(3, 12), [A, B] = gap(), first = `${X(x, 2)} − ${n * n}`, how = `${n * n} is ${X(n, 2)}, so ${first} = (${x} + ${n})(${x} − ${n}).`;
      const [lines, at, why, short, steps]: Worked = pick<Worked>([
        [[first, `= ${X(x, 2)} − ${X(n, 2)}`, `= (${x} − ${n})²`, `= (${x} − ${n})(${x} − ${n})`], 2, `(${x} − ${n})² has a middle part with ${x}. A square minus a square needs one + and one −.`, how, splitSteps(n)],
        [[first, `= (${x} + ${n * n})(${x} − ${n * n})`, `= ${X(x, 2)} − ${n * n} × ${n * n}`], 1, `The two numbers have to multiply to ${n * n}. ${n} × ${n} does that, so write ${n} in both.`, how, splitSteps(n)],
        [[`${X(A, 2)} − ${X(B, 2)}`, `= (${A} − ${B})²`, `= ${X(A - B, 2)}`, `= ${(A - B) ** 2}`], 1, `You cannot subtract before you square. Multiply ${A} + ${B} by ${A} − ${B}.`, `(${A} + ${B})(${A} − ${B}) = ${A + B} × ${A - B} = ${c(A * A - B * B)}.`, gapSteps(A, B)],
        [[`${X(A, 2)} − ${X(B, 2)}`, `= (${A} + ${B}) × (${A} − ${B})`, `= ${A + B} + ${A - B}`, `= ${2 * A}`], 2, `The two parentheses are multiplied, not added.`, `(${A} + ${B})(${A} − ${B}) = ${A + B} × ${A - B} = ${c(A * A - B * B)}.`, gapSteps(A, B)],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a: at, why, how: short, steps };
    },
    () => {
      const [n, m, k] = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10]), not = (s: Html, why: Html, line: Html): Option => [s, why, line];
      return {
        kind: 'all', q: `Which can you write as (${a} + ${b})(${a} − ${b}) with whole numbers?`, how: 'It has to be a square minus a square, with nothing else.',
        ...sift(
          [[`${X(x, 2)} − ${n * n}`, `${n * n} is ${n} × ${n}, so this is a square minus a square.`, `(${x} + ${n})(${x} − ${n})`], [`${m * m} − ${X(x, 2)}`, `${m * m} is ${m} × ${m}, so this is a square minus a square.`, `(${m} + ${x})(${m} − ${x})`], [`9${X(x, 2)} − ${k * k}`, `9${X(x, 2)} is 3${x} times 3${x}, and ${k * k} is ${k} × ${k}.`, `(3${x} + ${k})(3${x} − ${k})`], [`${X(x, 2)} − 1`, '1 is 1 × 1, so this is a square minus a square.', `(${x} + 1)(${x} − 1)`]],
          [not(`${X(x, 2)} + ${n * n}`, 'Here the squares are added. There has to be a minus between them.', `${X(x, 2)} + ${X(n, 2)}`), not(`${X(x, 2)} − ${m * m + 1}`, `${m * m + 1} is not a perfect square. ${m} × ${m} is ${m * m}, and ${m + 1} × ${m + 1} is ${(m + 1) ** 2}.`, `${m * m} &lt; ${m * m + 1} &lt; ${(m + 1) ** 2}`), not(poly(1, 2 * k, k * k), `This has a middle part. It is ${x} + ${k} times itself, so both signs are +.`, `(${x} + ${k})(${x} + ${k})`), not(`${x} − ${n * n}`, `${x} is not squared here. There has to be an ${X(x, 2)}.`, `${x} − ${X(n, 2)}`)],
        ),
      };
    },
  ],
  psq: [
    () => {
      const n = rnd(2, 12), middle = pick([true, false]);
      return {
        q: `(${x} + ${n})² = ${X(x, 2)} + ${middle ? '?' : 2 * n}${x} + ${middle ? n * n : '?'}`, a: middle ? 2 * n : n * n,
        ...middle ? {
          miss: slips(2 * n, [[n, `There are two strips of ${n}${x}, not one.`], [n * n, `That is the last number, ${n} × ${n}. The middle one is 2 × ${n}.`]]),
          tip: `Each strip is ${n}${x}, and there are two strips.`,
          how: `Each strip is ${n}${x}, and there are two: ${n}${x} + ${n}${x} = ${2 * n}${x}.`,
        } : {
          miss: slips(n * n, [[2 * n, `That is the middle number, 2 × ${n}. The last one is ${n} × ${n}.`], [n, `The last number is ${n} times ${n}.`]]),
          tip: `The last number is the corner of the square. It is ${n} by ${n}.`,
          how: `The corner is ${n} by ${n}, and ${n} × ${n} = ${n * n}.`,
        },
        steps: squareSteps(n, middle ? 'strips' : 'corner'),
      };
    },
    () => {
      const p = 10 * rnd(2, 9), q = rnd(1, 4), all = (p + q) ** 2;
      return {
        q: `(${p} + ${q})² = ?`, a: all,
        miss: slips(all, [[p * p + q * q, `That is ${c(p * p)} + ${q * q}. The two strips of ${p} × ${q} are missing.`], [p * p + p * q + q * q, `There are two strips of ${p} × ${q}, not one.`], [2 * (p + q), `² means times itself, not times 2.`], [p * p + 2 * p * q, `The corner is missing. It is ${q} × ${q}.`]]),
        tip: `Find four parts: ${p} × ${p}, two strips of ${p} × ${q}, and ${q} × ${q}.`,
        how: `${c(p * p)} + 2 × ${p * q} + ${q * q} = ${c(all)}.`,
        steps: partSteps(p, q),
      };
    },
    () => {
      const n = rnd(3, 12);
      return {
        q: 'Four parts make a big square. What is the area of the corner?', pic: fourParts('', '', [`${x}²`, `${n}${x}`, `${n}${x}`, '?'], 44), a: n * n,
        miss: slips(n * n, [[n, `${n} is how wide a strip is. The corner is ${n} long and ${n} wide.`], [2 * n, `That is ${n} + ${n}. An area is length times width.`]]),
        tip: `The strip has an area of ${n}${x}, and it is ${x} long. How wide is it?`,
        how: `A strip is ${x} long and ${n} wide. So the corner is ${n} by ${n}, and ${n} × ${n} = ${n * n}.`,
        steps: [
          { say: `The blue square has an area of ${X(x, 2)}. So its sides are ${x} long.`, line: `${x} · ${x} = ${X(x, 2)}` },
          { say: `A strip is ${x} long, and its area is ${n}${x}. So it is ${n} wide.`, line: `${n} · ${x} = ${n}${x}` },
          { say: `The corner is as wide as the strips. It is ${n} by ${n}.`, line: `${n} × ${n} = <b>${n * n}</b>` },
        ],
      };
    },
    () => {
      const n = rnd(3, 12);
      return {
        q: `(${x} + ?)² = ${X(x, 2)} + ${2 * n}${x} + ${n * n}`, a: n,
        miss: slips(n, [[2 * n, `The middle number, ${2 * n}, comes from two strips. One strip has half of it.`], [n * n, `${n * n} is the corner. You need its side.`]]),
        tip: `The two strips make ${2 * n}${x}. How much is one strip?`,
        how: `Half of ${2 * n} is ${n}. Check the corner: ${n} × ${n} = ${n * n}.`,
        steps: [
          { say: `The middle part is two equal strips. Together they make ${2 * n}${x}. Take half.`, line: `${2 * n} ÷ 2 = <b>${n}</b>` },
          { say: `Check the last number. The corner is ${n} by ${n}.`, line: `${n} × ${n} = <b>${n * n}</b>` },
          { say: `Both fit, so the number is ${n}.`, line: `(${x} + <b>${n}</b>)²` },
        ],
      };
    },
    () => {
      const n = pick([3, 4, 5, 6, 7, 8, 9, 10]), right = poly(1, -2 * n, n * n), wrong: [Html, Html][] = [
        [`${X(x, 2)} − ${n * n}`, `The middle part is missing. (${x} − ${n})² is (${x} − ${n}) times (${x} − ${n}).`],
        [`${X(x, 2)} + ${n * n}`, `The middle part is missing. There are two strips of −${n}${x}.`],
        [poly(1, -2 * n, -n * n), `The last part is −${n} times −${n}. A minus times a minus is a plus.`],
      ];
      return {
        q: `(${x} − ${n})² = ?`, ...choose(right, wrong),
        how: `The two strips are −${n}${x} each, so −${2 * n}${x} together. The corner is −${n} times −${n}, so +${n * n}.`,
        steps: [
          { say: `The ² means that ${x} − ${n} is multiplied by itself.`, line: `<u>(${x} − ${n})²</u>` },
          { say: 'Write it twice.', line: `= <b><u>(${x} − ${n})(${x} − ${n})</u></b>` },
          { say: `Multiply each part by each part. −${n} times −${n} is +${n * n}.`, line: `= <b>${X(x, 2)} <u>− ${n}${x} − ${n}${x}</u> + ${n * n}</b>` },
          { say: `−${n}${x} and −${n}${x} make −${2 * n}${x}.`, line: `= ${X(x, 2)} <b>− ${2 * n}${x}</b> + ${n * n}` },
        ],
      };
    },
    () => {
      const n = rnd(3, 9), p = 10 * rnd(2, 6), q = rnd(1, 4), first = `(${x} + ${n})²`, how = `${X(x, 2)}, two strips of ${n}${x}, and ${n} × ${n}: ${poly(1, 2 * n, n * n)}.`, four = `= ${X(x, 2)} + ${n}${x} + ${n}${x} + ${n * n}`;
      const [lines, at, why, short, steps]: Worked = pick<Worked>([
        [[first, `= ${X(x, 2)} + ${X(n, 2)}`, `= ${X(x, 2)} + ${n * n}`], 1, `The two strips of ${n}${x} are missing. The square has four parts.`, how, squareSteps(n)],
        [[first, `= (${x} + ${n})(${x} + ${n})`, `= ${poly(1, n, n * n)}`], 2, `There are two strips of ${n}${x}. Together they make ${2 * n}${x}.`, how, squareSteps(n)],
        [[first, `= (${x} + ${n})(${x} + ${n})`, four, `= ${poly(1, n * n, n * n)}`], 3, `${n}${x} + ${n}${x} is ${2 * n}${x}. The two strips are added, not multiplied.`, how, squareSteps(n)],
        [[`(${p} + ${q})²`, `= ${X(p, 2)} + ${X(q, 2)}`, `= ${c(p * p)} + ${q * q}`, `= ${c(p * p + q * q)}`], 1, `The two strips of ${p} × ${q} are missing. Check it: ${p + q} × ${p + q} is ${c((p + q) ** 2)}.`, `${c(p * p)} + 2 × ${p * q} + ${q * q} = ${c((p + q) ** 2)}.`, partSteps(p, q)],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a: at, why, how: short, steps };
    },
  ],
  quad: [
    () => {
      const [p, q] = solutions(), B = -(p + q), K = p * q, D = B * B - 4 * K, top = -B + (p - q);
      return {
        q: `${poly(1, B, K)} = 0. What is the larger solution?`, a: p,
        miss: slips(p, [[q, 'That is the smaller one. Use the + of the ±.'], [2 * p, `That is only the top. Now divide it by 2${a}. Here 2${a} is 2.`], [-q, `Check the sign. −${b} is ${neg(-B)}.`]]),
        tip: `${a} is 1, ${b} is ${neg(B)} and ${C} is ${neg(K)}. First find ${X(b, 2)} − 4${AC}.`,
        how: `${X(b, 2)} − 4${AC} = ${B * B} − ${par(4 * K)} = ${D}, and √${D} = ${p - q}. Use the +: (${neg(-B)} + ${p - q}) ÷ 2 = ${neg(top)} ÷ 2 = ${neg(p)}.`,
        steps: quadSteps(1, B, K, 1, 'For the larger solution, use the + of the ±.'),
      };
    },
    () => {
      const [p, h] = pick([[1, 3], [2, 1], [2, 3], [3, 1], [3, 5], [4, 1], [4, 5], [1, 5], [1, 7], [-1, 1], [-2, 1], [-3, 1], [2, -1], [1, -3], [3, -1], [3, -5], [2, -3], [-1, 3]]), B = -(2 * p + h), K = p * h, small = Math.min(p, h / 2), D = B * B - 8 * K, root = Math.sqrt(D), top = -B - root;
      return {
        q: `${poly(2, B, K)} = 0. What is the smaller solution?`, a: small,
        miss: slips(small, [[Math.max(p, h / 2), 'That is the larger one. Use the − of the ±.'], [top / 2, `Divide by 2${a}. Here ${a} is 2, so 2${a} is 4.`], [top, `That is only the top. Now divide it by 2${a}. Here 2${a} is 4.`], [-Math.max(p, h / 2), `Check the sign. −${b} is ${neg(-B)}.`]]),
        tip: `${a} is 2, ${b} is ${neg(B)} and ${C} is ${neg(K)}. First find ${X(b, 2)} − 4${AC}.`,
        how: `${X(b, 2)} − 4${AC} = ${B * B} − ${par(8 * K)} = ${D}, and √${D} = ${root}. Use the −: (${neg(-B)} − ${root}) ÷ 4 = ${neg(top)} ÷ 4 = ${neg(small)}.`,
        steps: quadSteps(2, B, K, -1, 'For the smaller solution, use the − of the ±.'),
      };
    },
    () => {
      const [q, p] = pick([[3, 1], [4, 1], [5, 1], [5, 2], [4, 2], [3, 2], [6, 1], [6, 2], [5, 3], [4, 3], [6, 3]]), v = 5 * (q - p), h = 5 * p * q, D = v * v + 20 * h, root = Math.sqrt(D), who = pick(['A ball is thrown up from a balcony.', 'A stone is thrown up from a bridge.', 'A ball is thrown up from a tower.']);
      return {
        q: `${who} After ${i('t')} seconds, its height in meters is ${poly(-5, v, h).replaceAll(x, i('t'))}. After how many seconds does it reach the ground?`, a: q, unit: 'seconds',
        miss: slips(q, [[-p, 'That is a solution too, but a time cannot be negative. Find the other one.'], [p, `One solution is −${p}. The time is the other solution, the positive one.`], [h, 'That is how high it starts. On the ground, the height is 0.']]),
        tip: `On the ground, the height is 0. So solve ${poly(-5, v, h).replaceAll(x, i('t'))} = 0.`,
        how: `The height is 0 on the ground. √(${c(v * v)} + ${c(20 * h)}) = ${root}, and (−${v} − ${root}) ÷ (−10) = ${q}. The other solution is −${p}, and a time cannot be negative.`,
        steps: [
          { say: `On the ground the height is 0. So set it equal to 0. ${a} is −5, ${b} is ${v} and ${C} is ${h}.`, line: `${poly(-5, v, h).replaceAll(x, i('t'))} = 0` },
          ...quadSteps(-5, v, h, -1, 'Try the − of the ±.').slice(1).map((s, k, all) => k === all.length - 1 ? { ...s, say: `Divide the top by the bottom. It takes ${q} seconds.` } : s),
          { say: `With the + you get −${p}. A time cannot be negative, so the answer is ${q} seconds.`, line: `${neg(-v + root)} ÷ (−10) = <b>−${p}</b>` },
        ],
      };
    },
    () => {
      let p: number, q: number, B: number, K: number; do { [p, q] = solutions(); B = -(p + q); K = p * q; } while (p - q > 9);
      const D = B * B - 4 * K, r = p - q, first = `${poly(1, B, K)} = 0`, two = (m: number, n: number) => `${x} = ${neg(m)} or ${x} = ${neg(n)}`, under = `${X(b, 2)} − 4${AC} = ${D}`;
      const [lines, at, why]: Slip = pick<Slip>([
        [[first, under, `${x} = ${F(`${neg(B)} ± ${r}`, 2)}`, two((B + r) / 2, (B - r) / 2)], 2, `The top starts with −${b}. Here ${b} is ${neg(B)}, so −${b} is ${neg(-B)}.`],
        [[first, under, `${x} = ${neg(-B)} ± ${F(r, 2)}`, two(-B + r / 2, -B - r / 2)], 2, `The 2${a} goes under the whole top. Divide ${neg(-B)} by 2 too.`],
        [[first, under, `${x} = ${neg(-B)} ± ${r}`, two(-B + r, -B - r)], 2, `That is only the top. The rule divides it by 2${a}, so by 2.`],
        ...K < 0 ? [[[first, `${X(b, 2)} − 4${AC} = ${B * B} − ${-4 * K}`, `${B * B} − ${-4 * K} = ${neg(B * B + 4 * K)}`], 1, `${C} is ${neg(K)}, so 4${AC} is ${neg(4 * K)}. Taking away ${neg(4 * K)} is adding ${-4 * K}.`]] satisfies Slip[] : [],
        ...B < 0 ? [[[first, `${X(b, 2)} − 4${AC} = −${B * B} − ${par(4 * K)}`, `${X(b, 2)} − 4${AC} = ${neg(-B * B - 4 * K)}`], 1, `${X(b, 2)} is ${par(B)} × ${par(B)}. A minus times a minus is a plus, so it is ${B * B}.`]] satisfies Slip[] : [],
      ]);
      return {
        kind: 'mistake', q: `Someone solves an equation. ${WHICH}`, lines, a: at, why,
        how: `${under}, and the root is ${r}. (${neg(-B)} + ${r}) ÷ 2 = ${neg(p)} and (${neg(-B)} − ${r}) ÷ 2 = ${neg(q)}.`,
        steps: [
          ...quadSteps(1, B, K, 1, 'Use the + of the ± first.'),
          { say: `Then use the −.`, line: `${neg(-B)} − ${r} = <b>${neg(-B - r)}</b>` },
          { say: `Divide by 2 again. So the solutions are ${neg(p)} and ${neg(q)}.`, line: `${neg(-B - r)} ÷ 2 = <b>${neg(q)}</b>` },
        ],
      };
    },
    () => {
      const [p, q] = solutions(), B = -(p + q), K = p * q, worth = (n: number) => n * n + B * n + K;
      const option = (n: number): Option => [neg(n), `Put in ${neg(n)} for ${x}. ${worth(n) ? `It comes out as ${neg(worth(n))}, not as 0.` : 'It comes out as 0, so this is a solution.'}`, `${n * n} ${sg(B * n)} ${sg(K)} = ${neg(worth(n))}`];
      return {
        kind: 'all', q: `Which numbers are solutions of ${poly(1, B, K)} = 0?`, how: `Put each number in for ${x}. It is a solution when the left side comes out as 0. Here that happens for ${neg(p)} and ${neg(q)}.`,
        ...sift([p, q].map(option), [...new Set([-p, -q, -B, B, K, p + 1, q - 1])].filter(n => n && worth(n) && Math.abs(n) < 13).map(option)),
      };
    },
  ],
  ptslope: [
    () => {
      const m = pick([-3, -2, 2, 3, 4]), p = rnd(1, 5), w = rnd(1, 4), k = p + w; let q: number; do q = rnd(-4, 8); while (q === -m * p || q === 2 * m * w || !q);
      return {
        q: `A line with a slope of ${neg(m)} goes through ${point(p, q)}. What is ${y} when ${x} = ${k}?`, a: q + m * w,
        miss: slips(q + m * w, [[m * w, `That is how far ${y} changes. The point is at ${y} = ${neg(q)}, so start there.`], [q + m * k, `Count the steps from ${p} to ${k}, not from 0.`], [q - m * w, m < 0 ? 'The slope is negative, so the line goes down.' : 'The slope is positive, so the line goes up.'], [m * k, `That is ${neg(m)} times ${k}. Start at the point instead, and count the steps from there.`]]),
        tip: `How many steps to the right is it from ${p} to ${k}? Each one changes ${y} by ${neg(m)}.`,
        how: `From ${p} to ${k} is ${w} ${w > 1 ? 'steps' : 'step'}. ${neg(m)} × ${w} = ${neg(m * w)}. Start at ${neg(q)}: ${neg(q)} ${sg(m * w)} = ${neg(q + m * w)}.`,
        steps: walkSteps(m, p, q, k),
      };
    },
    () => {
      let p: number, q: number; do { p = rnd(-6, 8); q = rnd(-6, 8); } while (!p || !q || Math.abs(p) === Math.abs(q));
      const m = pick([-4, -3, -2, 2, 3, 4, 5]), wrong: [Html, Html][] = [
        [through(m, q, p), `${x} and ${y} have changed places. The ${x} of the point is ${neg(p)}, and it goes with ${x}.`],
        [through(m, -p, -q), `The signs are the other way around. ${y} minus ${neg(q)}, and ${x} minus ${neg(p)}.`],
        [through(-m, p, q), `The slope is ${neg(m)}, not ${neg(-m)}.`],
        [through(m, p, -q), `Subtract the ${y} of the point: ${y} minus ${neg(q)}.`],
      ];
      return {
        q: `A line has a slope of ${neg(m)} and goes through ${point(p, q)}. Which equation fits?`, ...choose(through(m, p, q), shuffle(wrong).slice(0, 3)),
        how: `Subtract the point from ${x} and ${y}. The slope ${neg(m)} stands in front: ${through(m, p, q)}.`,
        steps: equationSteps(m, p, q),
      };
    },
    () => {
      const m = pick([-4, -3, -2, 2, 3, 4, 5]), q = pick([-7, -5, -4, -3, 2, 3, 4, 6, 8, 9]), p = pick([-6, -5, -3, -1, 1, 2, 4, 7]);
      return {
        q: `The line ${through(m, p, q)} goes through ${point(p, '?')}. Which number is missing?`, a: q,
        miss: slips(q, [[-q, `When ${x} is ${neg(p)}, the right side is 0. So ${y} ${sg(-q)} has to be 0 too.`], [0, `The right side is 0 there. But ${y} ${sg(-q)} is not ${y}.`], [m, `That is the slope. Put ${neg(p)} in for ${x} and see what ${y} is.`]]),
        tip: `Put ${neg(p)} in for ${x}. What happens to the part in the parentheses?`,
        how: `When ${x} is ${neg(p)}, ${x} ${sg(-p)} is 0, so the right side is 0. Then ${y} ${sg(-q)} = 0, and ${y} is ${neg(q)}.`,
        steps: [
          { say: `Put ${neg(p)} in for ${x}. First work out the parentheses.`, line: `${neg(p)} ${sg(-p)} = <b>0</b>` },
          { say: `So the right side is ${neg(m)} times 0. That is 0.`, line: `${neg(m)} × 0 = <b>0</b>` },
          { say: `Then the left side is 0 too.`, line: `<u>${y} ${sg(-q)}</u> = <u>0</u>`, clear: true },
          { say: q > 0 ? `Add ${q} to both sides. The point is ${point(p, q)}.` : `Take ${-q} from both sides. The point is ${point(p, q)}.`, line: `<b>${y}</b> = <b>${neg(q)}</b>` },
        ],
      };
    },
    () => {
      let m: number, p: number, q: number, d: number; do { m = pick([-3, -2, -1, 1, 2, 3]); p = rnd(-4, 2); d = rnd(1, 2); q = rnd(-4, 4); } while (Math.abs(q + m * d) > 4 || !q || !p || q - m * p === 0);
      const k = pick([8, 9, 10, 12]), to = q + m * d, up = q + m * (k - p), start = q - m * p;
      return {
        q: `The line goes on past the edge of the picture. What is ${y} when ${x} = ${k}?`, pic: plane(5, { lines: [[m, start]], points: [[p, q, point(p, q)], [p + d, to, point(p + d, to)]] }), a: up,
        miss: slips(up, [[m * (k - p), `That is how far ${y} changes from ${point(p, q)}. Start at ${neg(q)} and add it.`], [q - m * (k - p), m < 0 ? 'The line goes down from left to right.' : 'The line goes up from left to right.'], [m * k, `That is ${neg(m)} times ${k}. The line does not go through (0, 0), so start at a point on it.`]]),
        tip: `Look at the two points. How far up or down does the line go for 1 step to the right?`,
        how: `The slope is ${neg(m)}. From ${neg(p)} to ${k} is ${k - p} steps, and ${neg(m)} × ${k - p} = ${neg(m * (k - p))}. Start at ${neg(q)}: ${neg(q)} ${sg(m * (k - p))} = ${neg(up)}.`,
        steps: [
          { say: `Find the slope from the two points. ${y} goes from ${neg(q)} to ${neg(to)}.`, line: `${neg(to)} − ${par(q)} = <b>${neg(m * d)}</b>` },
          { say: `That is for ${d} ${d > 1 ? 'steps' : 'step'} to the right, from ${neg(p)} to ${neg(p + d)}. Divide to get the slope.`, line: `${neg(m * d)} ÷ ${d} = <b>${neg(m)}</b>` },
          ...walkSteps(m, p, q, k),
        ],
      };
    },
    () => {
      const w = rnd(3, 6), p = rnd(2, 5), k = p + w, tell = pick([
        () => { const m = rnd(2, 4), q = 10 + m * p + rnd(0, 4); return { m, q, unit: 'cm', pre: undefined, one: 'week', known: `how tall it is after ${p} weeks`, story: `A plant grows ${m} cm each week. After ${p} weeks it is ${q} cm tall. How tall is it after ${k} weeks?`, less: `It is ${q} cm tall already.` }; },
        () => { const m = rnd(2, 3), q = m * p + rnd(3, 5); return { m, q, unit: undefined, pre: '$', one: 'kilometer', known: `how much ${p} km cost`, story: `A taxi ride of ${p} km costs $${q}. Each extra kilometer costs $${m}. How much is a ride of ${k} km?`, less: `The first ${p} km cost $${q} already.` }; },
        () => { const m = -5 * rnd(1, 4), q = -m * w + 10 * rnd(2, 8); return { m, q, unit: 'liters', pre: undefined, one: 'minute', known: `how much is in it after ${p} minutes`, story: `A tank loses ${-m} liters of water each minute. After ${p} minutes there are ${q} liters in it. How many liters are there after ${k} minutes?`, less: `There were ${q} liters after ${p} minutes. Take it away from that.` }; },
      ])(), { m, q } = tell, end = q + m * w;
      return {
        q: tell.story, a: end, ...tell.unit && { unit: tell.unit }, ...tell.pre && { pre: tell.pre },
        miss: slips(end, [[Math.abs(m * w), `That is only the change from ${p} to ${k}. ${tell.less}`], [q + m * k, `Count the ${tell.one}s from ${p} to ${k}. There are ${w}, not ${k}.`], [Math.abs(m * k), `That is ${Math.abs(m)} times ${k}. Start with what you know: ${tell.known}.`]]),
        tip: `How many more ${tell.one}s is it from ${p} to ${k}?`,
        how: `From ${p} to ${k} there are ${w} ${tell.one}s. ${w} × ${Math.abs(m)} = ${Math.abs(m * w)}, and ${q} ${sg(m * w)} = ${end}.`,
        steps: [
          { say: `You know ${tell.known}. Count the ${tell.one}s from there to ${k}.`, line: `${k} − ${p} = <b>${w}</b>` },
          { say: `Each ${tell.one} ${m < 0 ? 'takes away' : 'adds'} ${Math.abs(m)}. There are ${w} ${tell.one}s.`, line: `${Math.abs(m)} × ${w} = <b>${Math.abs(m * w)}</b>` },
          { say: `Start at ${q} and ${m < 0 ? 'take that away' : 'add that'}. The answer is ${tell.pre ?? ''}${end}${tell.unit ? ` ${tell.unit}` : ''}.`, line: `${q} ${sg(m * w)} = <b>${end}</b>` },
        ],
      };
    },
    () => {
      const m = rnd(2, 5), p = rnd(2, 6); let q: number; do q = rnd(2, 9); while (q === m * p || q === p);
      const right = `Take the numbers of the point away from ${y} and ${x}. The slope goes in front.`, open = through(m, p, q), wide = `${y} − ${q} = ${m}${x} − ${m * p}`, last = `${y} = ${m}${x} ${sg(q - m * p)}`;
      const [lines, at, why, how, steps]: Worked = pick<Worked>([
        [[`slope ${m}, point ${point(p, q)}`, through(m, q, p), `${y} − ${p} = ${m}${x} − ${m * q}`], 1, `${p} is the ${x} of the point, so it goes with ${x}. And ${q} goes with ${y}.`, `${right} ${open}.`, equationSteps(m, p, q)],
        [[`slope ${m}, point ${point(-p, q)}`, open, wide], 1, `The ${x} of the point is −${p}. ${x} − (−${p}) is ${x} + ${p}.`, `${right} ${through(m, -p, q)}.`, equationSteps(m, -p, q)],
        [[open, `${y} − ${q} = ${m}${x} − ${p}`, `${y} = ${m}${x} ${sg(q - p)}`], 1, `The ${m} multiplies both parts in the parentheses. ${m} × ${p} is ${m * p}.`, `${m}(${x} − ${p}) is ${m}${x} − ${m * p}. Then add ${q} to both sides: ${last}.`, aloneSteps(m, p, q)],
        [[open, wide, `${y} = ${m}${x} − ${m * p} − ${q}`, `${y} = ${m}${x} − ${m * p + q}`], 2, `On the left, ${q} is taken away. To undo that, add ${q} to both sides.`, `${m}(${x} − ${p}) is ${m}${x} − ${m * p}. Then add ${q} to both sides: ${last}.`, aloneSteps(m, p, q)],
      ]);
      return { kind: 'mistake', q: `Someone writes the equation of a line. ${WHICH}`, lines, a: at, why, how, steps };
    },
  ],
  zprod: [
    () => {
      const p = rnd(1, 9), q = rnd(1, 9), z = pick([1, -1]) * p, w = q + 9, pair = shuffle([[minus(z), z], [`${x} + ${w}`, -w]] as [Html, number][]);
      return {
        q: `(${pair[0][0]})(${pair[1][0]}) = 0. What is the larger solution?`, a: z,
        miss: [[-z, `Check it: ${neg(-z)} ${sg(-z)} is ${neg(-2 * z)}, not 0.`], [w, `Check it: ${w} + ${w} is ${2 * w}, not 0.`], [-w, 'That is the smaller solution. Which one is farther to the right on the number line?']],
        tip: `Set each factor equal to 0. When is ${minus(z)} equal to 0?`,
        how: `${minus(z)} = 0 gives ${x} = ${neg(z)}. ${x} + ${w} = 0 gives ${x} = −${w}. The larger one is ${neg(z)}.`,
        steps: [...zeroSteps(pair[0], pair[1]), { say: `The larger one is farther to the right on the number line. That is ${neg(z)}.`, line: `${neg(z)} &gt; −${w}` }],
      };
    },
    () => {
      const m = pick([2, 3, 4, 5]), z = pick([-1, 1]) * rnd(2, 9), w = rnd(1, 9), K = m * z, first = `${m}${x} ${sg(-K)}`, big = Math.max(z, -w);
      return {
        q: `(${first})(${x} + ${w}) = 0. What is the ${big === z ? 'larger' : 'smaller'} solution?`, a: z,
        miss: slips(z, [[-w, `That is the ${big === z ? 'smaller' : 'larger'} solution. It comes from the second factor.`], [K, `That is what ${m}${x} is. Divide it by ${m} to get ${x}.`], [-z, `Check the sign. ${m} × ${par(-z)} ${sg(-K)} is ${neg(-2 * K)}, not 0.`], [-K, `Set ${first} equal to 0. Move the number to the other side first, then divide by ${m}.`]]),
        tip: `Set each factor equal to 0. Then solve both small equations.`,
        how: `${first} = 0 gives ${m}${x} = ${neg(K)}, so ${x} = ${neg(z)}. ${x} + ${w} = 0 gives ${x} = −${w}. The ${big === z ? 'larger' : 'smaller'} one is ${neg(z)}.`,
        steps: [
          { say: 'Two factors make 0. So one of them has to be 0. It can be the second one.', line: `<u>${x} + ${w}</u> = <u>0</u>` },
          { say: `Take ${w} from both sides.`, line: `<b>${x}</b> = <b>−${w}</b>` },
          { say: 'Or the first factor is 0.', line: `<u>${first}</u> = <u>0</u>`, clear: true },
          { say: K > 0 ? `Add ${K} to both sides.` : `Take ${-K} from both sides.`, line: `<b><u>${m}${x}</u></b> = <b><u>${neg(K)}</u></b>` },
          { say: `Divide both sides by ${m}. The solutions are ${neg(z)} and −${w}, and ${neg(z)} is the ${big === z ? 'larger' : 'smaller'} one.`, line: `<b>${x}</b> = <b>${neg(z)}</b>` },
        ],
      };
    },
    () => {
      const p = pick([-1, 1]) * rnd(2, 9), swap = pick([true, false]);
      return {
        q: `${swap ? `(${minus(p)}) · ${x}` : `${x}(${minus(p)})`} = 0. One solution is ${neg(p)}. What is the other one?`, a: 0,
        miss: [[-p, `Check it: ${neg(-p)} ${sg(-p)} is ${neg(-2 * p)}, and ${neg(-p)} is not 0. So the product is not 0.`], [1, `Put in 1: 1 times (1 ${sg(-p)}) is not 0. When is ${x} alone equal to 0?`], [p, `That is the solution you know. It makes ${minus(p)} equal to 0. The other factor is ${x} alone.`]],
        tip: `There are two factors. One is ${minus(p)}. What is the other one?`,
        how: `The factors are ${x} and ${minus(p)}. The second one is 0 when ${x} is ${neg(p)}. The first one is 0 when ${x} is 0.`,
        steps: [
          { say: `The two factors are ${x} and ${minus(p)}. One of them has to be 0.`, line: `${x} · (${minus(p)}) = 0` },
          { say: `${minus(p)} is 0 when ${x} is ${neg(p)}. That is the solution you know.`, line: `${neg(p)} ${sg(-p)} = <b>0</b>`, clear: true },
          { say: `The other factor is ${x} alone. It is 0 when ${x} is 0. So the other solution is 0.`, line: `0 × (0 ${sg(-p)}) = <b>0</b>`, clear: true },
        ],
      };
    },
    () => {
      let p: number, q: number; do { p = rnd(-9, 9); q = rnd(-9, 9); } while (!p || !q || Math.abs(p) === Math.abs(q));
      const eq = (m: number, n: number) => `(${minus(m)})(${minus(n)}) = 0`, wrong: [Html, Html][] = [[-p, -q], [p, -q], [-p, q]].map(([m, n]) => [eq(m, n), `Its solutions are ${neg(m)} and ${neg(n)}. Set each factor equal to 0 to see it.`]);
      return {
        q: `Which equation has the solutions ${neg(p)} and ${neg(q)}?`, ...choose(eq(p, q), wrong),
        how: `${minus(p)} is 0 at ${neg(p)}, and ${minus(q)} is 0 at ${neg(q)}. So it is ${eq(p, q)}.`,
        steps: [
          { say: `One factor has to be 0 when ${x} is ${neg(p)}.`, line: `${neg(p)} ${sg(-p)} = <b>0</b>` },
          { say: `So that factor is ${minus(p)}. The other one has to be 0 when ${x} is ${neg(q)}.`, line: `${neg(q)} ${sg(-q)} = <b>0</b>` },
          { say: `So the other factor is ${minus(q)}. Multiply the two and set them equal to 0.`, line: eq(p, q) },
        ],
      };
    },
    () => {
      const p = rnd(2, 9); let q: number; do q = rnd(2, 9); while (q === p);
      const n = pick([4, 6, 10, 12]), first = `(${minus(p)})(${minus(-q)}) = 0`;
      const [lines, at, why, how, steps]: Worked = pick<Worked>([
        [[first, `${minus(p)} = 0 or ${minus(-q)} = 0`, `${x} = ${p} or ${x} = ${q}`], 2, `${x} + ${q} is 0 when ${x} is −${q}. Check it: ${q} + ${q} is ${2 * q}, not 0.`, `${minus(p)} = 0 gives ${p}, and ${minus(-q)} = 0 gives −${q}.`, zeroSteps([minus(p), p], [minus(-q), -q])],
        [[`${x}(${minus(p)}) = 0`, `${minus(p)} = 0`, `${x} = ${p}`, 'There is only one solution'], 1, `${x} is a factor too. It can be 0, so there is a second equation: ${x} = 0.`, `${x} = 0 or ${minus(p)} = 0. So the solutions are 0 and ${p}.`, zeroSteps([x, 0], [minus(p), p])],
        [[`(${minus(p)})(${minus(-q)}) = ${n}`, `${minus(p)} = ${n} or ${minus(-q)} = ${n}`, `${x} = ${p + n} or ${x} = ${neg(n - q)}`], 1, `This works only for 0. Two numbers can multiply to ${n} in many ways, and neither has to be ${n}.`, `Only a product of 0 tells you what a factor is. With ${n}, you first have to make one side 0.`, [
          { say: `Try the first answer, ${p + n}. The first factor is ${n} then.`, line: `${p + n} − ${p} = <b>${n}</b>` },
          { say: 'But the second factor is not 1.', line: `${p + n} + ${q} = <b>${p + n + q}</b>` },
          { say: `So the product is not ${n}. You can set the factors equal to a number only when the product is 0.`, line: `${n} × ${p + n + q} = <b>${n * (p + n + q)}</b>` },
        ]],
      ]);
      return { kind: 'mistake', q: `Someone solves an equation. ${WHICH}`, lines, a: at, why, how, steps };
    },
    () => {
      let p: number, q: number; do { p = rnd(-9, 9); q = rnd(-9, 9); } while (!q || Math.abs(p) === Math.abs(q));
      const factors = [p, q].map(z => z ? `(${minus(z)})` : x), worth = (n: number, z: number) => n - z;
      const option = (n: number): Option => {
        const [m, k] = [worth(n, p), worth(n, q)], zero = m && k ? '' : m ? 'second' : 'first';
        return [neg(n), zero ? `Put in ${neg(n)} for ${x}. The ${zero} factor is 0, so the product is 0.` : `Put in ${neg(n)} for ${x}. No factor is 0, so the product is not 0.`, `${neg(m)} × ${par(k)} = ${neg(m * k)}`];
      };
      return {
        kind: 'all', q: `Which numbers are solutions of ${factors.join('')} = 0?`, how: `One of the factors has to be 0. That happens for ${neg(p)} and ${neg(q)}.`,
        ...sift([p, q].map(option), [...new Set([-p, -q, 0, 1, p + q, p - q, 2 * q, q + 2])].filter(n => n !== p && n !== q).map(n => option(n || 0))),
      };
    },
  ],
  sumprod: [
    () => {
      const p = rnd(1, 9), q = rnd(p === 2 ? 3 : 2, 9);
      return {
        q: `${poly(1, p + q, p * q)} = (${x} + ${p})(${x} + ?)`, a: q,
        miss: slips(q, [[p + q, `That is the sum of both numbers. One of them is ${p}.`], [p * q, `That is both numbers multiplied. One of them is ${p}.`], [p * q - p, `The numbers multiply to ${p * q}. Divide ${p * q} by ${p}, and do not subtract.`]]),
        tip: `${p} times what is ${p * q}? The two numbers also have to add to ${p + q}.`,
        how: `${p * q} ÷ ${p} = ${q}. Check the middle: ${p} + ${q} = ${p + q}.`,
        steps: [
          { say: `The two numbers multiply to ${p * q}. One is ${p}, so divide.`, line: `${p * q} ÷ ${p} = <b>${q}</b>` },
          { say: `They also have to add to ${p + q}. They do.`, line: `${p} + ${q} = <b>${p + q}</b>` },
          { say: `So the missing number is ${q}.`, line: `(${x} + ${p})(${x} + <b>${q}</b>)` },
        ],
      };
    },
    () => {
      let p: number, q: number; do { p = rnd(-6, 9); q = rnd(-9, 9); } while (!p || !q || p <= q || p + q === 0 || Math.abs(p * q) > 48);
      const P = p * q, S = p + q, pair = ([m, n]: [number, number]) => `(${x} ${sg(m)})(${x} ${sg(n)})`, close = samePairs(p, q).sort((m, n) => Math.abs(m[0] + m[1] - S) - Math.abs(n[0] + n[1] - S));
      const others: [number, number][] = [close[0], [-q, -p], [p + 1, q - 1], close[1], [p + 2, q - 2]].filter((o): o is [number, number] => !!o && !!o[0] && !!o[1]);
      const wrong = new Map(others.map(o => [pair(o), o[0] * o[1] === P ? `These two multiply to ${neg(P)}, but they add to ${neg(o[0] + o[1])}. The sum has to be ${neg(S)}.` : `These two add to ${neg(o[0] + o[1])}, but they multiply to ${neg(o[0] * o[1])}. The product has to be ${neg(P)}.`]));
      wrong.delete(pair([p, q]));
      return {
        q: `Which is the same as ${poly(1, S, P)}?`, ...choose(pair([p, q]), [...wrong].slice(0, 3)),
        how: `${neg(p)} × ${par(q)} = ${neg(P)}, and ${neg(p)} + ${par(q)} = ${neg(S)}. So it is ${pair([p, q])}.`,
        steps: pairSteps([p, q], close[0]),
      };
    },
    () => {
      let p: number, q: number; do { p = rnd(2, 9); q = rnd(-8, 8); } while (!q || p <= Math.abs(q));
      const middle = pick([true, false]), S = p + q, P = p * q, product = `(${x} + ${p})(${x} ${sg(q)})`;
      return {
        q: `${product} = ${X(x, 2)} ${middle ? `+ ?${x} ${sg(P)}` : `${more(S)} ${P < 0 ? '−' : '+'} ?`}`, a: middle ? S : Math.abs(P),
        ...middle ? {
          miss: slips(S, [[p - q, q < 0 ? `The second number is ${neg(q)}, not ${-q}. Add ${p} and ${neg(q)}.` : `Add the two numbers, ${p} and ${q}.`], [Math.abs(P), `That is ${p} times ${Math.abs(q)}. It is the last number. The one with ${x} is the sum.`]]),
          tip: `There are two parts with ${x}: ${p}${x} and ${some(q)}. Put them together.`,
          how: `${p}${x} and ${some(q)} together make ${some(S)}, because ${p} + ${par(q)} = ${S}.`,
        } : {
          miss: slips(Math.abs(P), [[S, `That is the sum. It goes with ${x}. The last number is ${p} times ${Math.abs(q)}.`], [p + Math.abs(q), `Multiply the two numbers. Do not add them.`]]),
          tip: `Where does a number without ${x} come from? Multiply the last parts.`,
          how: `The last number is ${p} × ${par(q)} = ${neg(P)}.`,
        },
        steps: [
          { say: `Multiply each part by each part. ${x} times ${x} is ${X(x, 2)}.`, line: `<u>${product}</u>` },
          { say: `Then there are ${p}${x} and ${some(q)}. The last part is ${p} times ${neg(q)}, so ${neg(P)}.`, line: `= <b>${X(x, 2)} <u>+ ${p}${x} ${more(q)}</u> ${sg(P)}</b>` },
          { say: `${p}${x} and ${some(q)} make ${some(S)}. ${middle ? `The number with ${x} is ${S}.` : `The last number is ${Math.abs(P)}.`}`, line: `= ${X(x, 2)} <b>${more(S)}</b> ${sg(P)}` },
        ],
      };
    },
    () => {
      const p = rnd(2, 9); let q: number; do q = rnd(2, 9); while (q === p);
      return {
        q: `The whole rectangle has an area of ${poly(1, p + q, p * q)}. What is the missing length?`, pic: fourParts(`${q}`, '?', [`${x}²`, '', '', `${p * q}`]), a: p,
        miss: slips(p, [[p * q, `That is the area of the corner. Divide it by ${q}.`], [p + q, `${p + q}${x} is both strips together. One strip is ${q}${x}.`], [p * q - q, `The corner is an area, so it is length times width. Divide ${p * q} by ${q}.`]]),
        tip: `The corner has an area of ${p * q}, and it is ${q} wide.`,
        how: `The corner is ${q} wide, and ${p * q} ÷ ${q} = ${p}. Check the strips: ${q}${x} + ${p}${x} = ${p + q}${x}.`,
        steps: [
          { say: `Look at the corner. It is ${q} wide, and its area is ${p * q}. Divide.`, line: `${p * q} ÷ ${q} = <b>${p}</b>` },
          { say: `Check it with the strips. One is ${q}${x} and the other is ${p}${x}.`, line: `${q}${x} + ${p}${x} = <b>${p + q}${x}</b>` },
          { say: `That fits. So the missing length is ${p}.`, line: `(${x} + ${q})(${x} + <b>${p}</b>)` },
        ],
      };
    },
    () => {
      const p = rnd(3, 9), q = -rnd(2, p - 1), P = p * q, S = p + q, [m, n] = pick([[2, 6], [3, 8], [2, 9], [3, 10], [4, 10], [2, 12], [4, 9]]), near = samePairs(m, n).filter(([s]) => s > 0).sort((g, h) => g[0] - h[0])[0], made = (s: number, t: number) => `(${x} ${sg(s)})(${x} ${sg(t)})`;
      const [lines, at, why, how, steps]: Worked = pick<Worked>([
        [[poly(1, S, P), `${p} × (${neg(q)}) = ${neg(P)}`, `${p} + (${neg(q)}) = ${S}`, `= ${made(-p, -q)}`], 3, `The numbers are ${p} and ${neg(q)}. So the factors are ${x} + ${p} and ${x} − ${-q}.`, `The numbers are ${p} and ${neg(q)}: ${made(p, q)}.`, pairSteps([p, q], [-q, -p])],
        [[poly(1, m + n, m * n), `${near[0]} × ${near[1]} = ${m * n}`, `The numbers are ${near[0]} and ${near[1]}`, `= ${made(near[0], near[1])}`], 2, `They multiply to ${m * n}, but they add to ${near[0] + near[1]}. The sum has to be ${m + n}.`, `${m} × ${n} = ${m * n} and ${m} + ${n} = ${m + n}: ${made(m, n)}.`, pairSteps([m, n], near)],
        [[poly(1, m + n, m * n), `${m + 1} + ${n - 1} = ${m + n}`, `The numbers are ${m + 1} and ${n - 1}`, `= ${made(m + 1, n - 1)}`], 2, `They add to ${m + n}, but they multiply to ${(m + 1) * (n - 1)}. The product has to be ${m * n}.`, `${m} × ${n} = ${m * n} and ${m} + ${n} = ${m + n}: ${made(m, n)}.`, pairSteps([m, n], near)],
      ]);
      return { kind: 'mistake', q: `Someone factors it. ${WHICH}`, lines, a: at, why, how, steps };
    },
  ],
  vertex: [
    () => {
      const A = pick([1, 1, 2, 3, -1, -2]), k = pick([-5, -4, -3, -2, 2, 3, 4, 5]), B = -2 * A * k;
      return {
        q: `What is the ${nb(`${x}-coordinate`)} of the vertex of ${nb(`${y} = ${poly(A, B, rnd(1, 9))}?`)}`, a: k,
        miss: [[-k, `Check the sign. −${b} is ${neg(-B)}, and 2${a} is ${neg(2 * A)}.`], [2 * k, `Divide by 2${a}, not by ${a}.`], [-B, `That is −${b}. Now divide it by 2${a}, so by ${neg(2 * A)}.`]],
        tip: `${a} is ${neg(A)} and ${b} is ${neg(B)}. First find −${b}, then 2${a}.`,
        how: `−${b} is ${neg(-B)}. 2${a} is 2 × ${par(A)} = ${neg(2 * A)}. So ${x} = ${neg(-B)} ÷ ${par(2 * A)} = ${neg(k)}.`,
        steps: vertexSteps(A, B),
      };
    },
    () => {
      const A = pick([1, 1, 1, 2]), k = pick(A === 1 ? [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6] : [-3, -2, -1, 1, 2, 3]); let v: number; do v = rnd(-6, 9); while (!(v + A * k * k) || v === k);
      const B = -2 * A * k, K = v + A * k * k, sum = A * k * k + B * k, first = `${A > 1 ? `${A} × ` : ''}`;
      return {
        q: `${y} = ${poly(A, B, K)}. What is the smallest value ${y} can have?`, a: v,
        miss: slips(v, [[k, `That is where ${y} is smallest, so it is an ${x}. Put it in for ${x} to get ${y}.`], [K, `That is ${y} when ${x} is 0. The lowest point is at ${x} = ${neg(k)}.`]]),
        tip: `The curve opens up, so its lowest point is the vertex. First find ${x} there: −${b} ÷ 2${a}.`,
        how: `The lowest point is the vertex, at ${x} = ${neg(-B)} ÷ ${2 * A} = ${neg(k)}. There, ${y} = ${A * k * k} ${sg(B * k)} ${sg(K)} = ${neg(v)}.`,
        steps: [
          { say: `The curve opens up, so its lowest point is the vertex. −${b} is ${neg(-B)}, and 2${a} is ${2 * A}. Divide.`, line: `${x} = ${neg(-B)} ÷ ${2 * A} = <b>${neg(k)}</b>` },
          { say: `Now put ${neg(k)} in for ${x}. Start with the square.`, line: `${first}<u>${X(par(k), 2)}</u> ${B < 0 ? '−' : '+'} ${Math.abs(B)} × ${par(k)} ${sg(K)}`, clear: true },
          ...A > 1 ? [
            { say: `${X(par(k), 2)} is ${k * k}.`, line: `= <u>${first}<b>${k * k}</b></u> ${B < 0 ? '−' : '+'} ${Math.abs(B)} × ${par(k)} ${sg(K)}` },
            { say: `Multiply by ${A}.`, line: `= <b>${A * k * k}</b> <u>${B < 0 ? '−' : '+'} ${Math.abs(B)} × ${par(k)}</u> ${sg(K)}` },
          ] : [{ say: `${X(par(k), 2)} is ${k * k}.`, line: `= <b>${k * k}</b> <u>${B < 0 ? '−' : '+'} ${Math.abs(B)} × ${par(k)}</u> ${sg(K)}` }],
          { say: `${Math.abs(B)} times ${neg(k)} is ${neg(Math.abs(B) * k)}.${k < 0 ? ' Adding a negative number is the same as taking it away.' : ''}`, line: `= <u>${A * k * k} <b>${sg(B * k)}</b></u> ${sg(K)}` },
          { say: 'Go from left to right.', line: `= <u><b>${neg(sum)}</b> ${sg(K)}</u>` },
          { say: `So the smallest value of ${y} is ${neg(v)}.`, line: `= <b>${neg(v)}</b>` },
        ],
      };
    },
    () => {
      const A = pick([1, 1, 2, -1]), k = pick([-5, -4, -3, -2, 2, 3, 4, 5]), B = -2 * A * k, K = rnd(1, 9);
      return {
        q: `The vertex of ${y} = ${some(A, X(x, 2))} + ${b}${x} + ${K} is at ${x} = ${neg(k)}. What is ${b}?`, a: B,
        miss: slips(B, [[-B, `That is −${b}. So ${b} has the other sign.`], [-A * k, `Multiply by 2${a}, not by ${a}. Here 2${a} is ${neg(2 * A)}.`], [-k, `Changing the sign is only one step. First multiply ${neg(k)} by 2${a}, so by ${neg(2 * A)}.`]]),
        tip: `At the vertex, ${x} is −${b} ÷ 2${a}. How much is 2${a} here?`,
        how: `2${a} is ${neg(2 * A)}, so −${b} ÷ ${par(2 * A)} = ${neg(k)}. Then −${b} is ${neg(k)} × ${par(2 * A)} = ${neg(-B)}, and ${b} is ${neg(B)}.`,
        steps: [
          { say: `The vertex is at −${b} divided by 2${a}. 2${a} is 2 times ${neg(A)}.`, line: `2 × ${par(A)} = <b>${neg(2 * A)}</b>` },
          { say: `So −${b} divided by ${neg(2 * A)} is ${neg(k)}.`, line: `<u>−${b} ÷ ${par(2 * A)}</u> = <u>${neg(k)}</u>`, clear: true },
          { say: `To undo the division, multiply both sides by ${neg(2 * A)}.`, line: `<b>−${b}</b> = <b>${neg(-B)}</b>` },
          { say: `${b} has the other sign, so it is ${neg(B)}.`, line: `${b} = <b>${neg(B)}</b>` },
        ],
      };
    },
    () => {
      let A: number, k: number, v: number, K: number; do { A = pick([1, 1, -1]); k = pick([-3, -2, -1, 1, 2, 3]); v = rnd(-5, 5); K = v + A * k * k; } while (!K || Math.abs(K) > 5 || Math.abs(v) < 1);
      const B = -2 * A * k, eq = (A: number, B: number) => `${y} = ${poly(A, B, K)}`, at = (A: number, B: number) => `−${b} ÷ 2${a} is ${neg(-B)} ÷ ${par(2 * A)} = ${neg(-B / (2 * A))}`, wrong: [Html, Html][] = [
        [eq(A, -B), `Here ${at(A, -B)}. But the vertex of the curve is at ${x} = ${neg(k)}.`],
        [eq(A, B / 2), `Here ${at(A, B / 2)}. But the vertex of the curve is at ${x} = ${neg(k)}.`],
        [eq(-A, -B), `The number with ${X(x, 2)} is ${neg(-A)} here, so this curve opens ${A > 0 ? 'down' : 'up'}. The one in the picture opens ${A > 0 ? 'up' : 'down'}.`],
      ];
      return {
        q: 'Which equation fits this curve?', pic: plane(6, { curve: n => A * n * n + B * n + K, points: [[k, v]] }, `A parabola that opens ${A > 0 ? 'up' : 'down'} and crosses the y-axis at ${neg(K)}, with a dot on its vertex`), ...choose(eq(A, B), wrong),
        how: `The vertex is at ${x} = ${neg(k)}. For ${eq(A, B)}, ${at(A, B)}.`,
        steps: [
          { say: `The curve opens ${A > 0 ? 'up' : 'down'}. So ${a}, the number with ${X(x, 2)}, is ${A > 0 ? 'positive' : 'negative'}. Here it is ${neg(A)}.`, line: `${a} = ${neg(A)}` },
          { say: `The dot is the vertex. It is at ${x} = ${neg(k)}. So −${b} divided by 2${a} has to be ${neg(k)}.`, line: `−${b} ÷ ${par(2 * A)} = ${neg(k)}` },
          { say: `Multiply to get −${b}.`, line: `${neg(k)} × ${par(2 * A)} = <b>${neg(-B)}</b>` },
          { say: `${b} has the other sign, so it is ${neg(B)}.`, line: eq(A, B) },
        ],
      };
    },
    () => {
      const v = pick([15, 20, 25, 30, 35, 40, 45]), h = rnd(1, 3), top = v / 10, t = i('t'), [thing, does] = pick([['A ball is thrown', 'the ball'], ['A small rocket is shot', 'the rocket'], ['A stone is thrown', 'the stone']]);
      return {
        q: `${thing} straight up. After ${t} seconds, its height in meters is ${poly(-5, v, h).replaceAll(x, t)}. After how many seconds is ${does} at its highest point?`, a: top, unit: 'seconds',
        miss: slips(top, [[2 * top, `Divide by 2${a}, not by ${a}. Here 2${a} is −10.`], [h, `That is the height at the start.`], [v, `That is ${b}. Divide −${b} by 2${a}.`]]),
        tip: `The highest point is the vertex. Here ${a} is −5 and ${b} is ${v}.`,
        how: `The highest point is the vertex. −${b} ÷ 2${a} = −${v} ÷ (−10) = ${top}.`,
        steps: vertexSteps(-5, v).map((s, j) => j ? j < 3 ? s : { ...s, line: `−${v} ÷ (−10) = <b>${top}</b>`, say: `Divide −${b} by 2${a}. The highest point is after ${top} seconds.` } : { ...s, say: `The curve opens down, so the highest point is the vertex. ${a} is −5 and ${b} is ${v}.` }),
      };
    },
    () => {
      const A = pick([2, 3, 4]), k = pick([-4, -3, -2, 2, 3, 4, 5]), B = -2 * A * k, first = `${y} = ${poly(A, B, rnd(1, 9))}`, right = `${a} = ${A}, ${b} = ${neg(B)}`;
      const [lines, at, why]: Slip = pick<Slip>([
        [[first, right, `−${b} = ${neg(B)}`, `${x} = ${neg(B)} ÷ ${2 * A} = ${neg(-k)}`], 2, `${b} is ${neg(B)}, so −${b} is ${neg(-B)}. It has the other sign.`],
        [[first, `${a} = ${A}, ${b} = ${neg(-B)}`, `−${b} = ${neg(B)}`, `${x} = ${neg(B)} ÷ ${2 * A} = ${neg(-k)}`], 1, `The sign belongs to the number. ${b} is ${neg(B)}.`],
        [[first, right, `−${b} = ${neg(-B)}`, `${x} = ${neg(-B)} ÷ ${A} = ${neg(2 * k)}`], 3, `Divide by 2${a}, so by ${2 * A}. ${a} alone is not enough.`],
      ]);
      return { kind: 'mistake', q: `Someone looks for the vertex. ${WHICH}`, lines, a: at, why, how: `−${b} is ${neg(-B)} and 2${a} is ${2 * A}. So ${x} = ${neg(-B)} ÷ ${2 * A} = ${neg(k)}.`, steps: vertexSteps(A, B) };
    },
  ],
  disc: [
    () => {
      const w = pick([0, 1, 2]); let B: number, K: number; if (w === 1) { const k = pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]); B = 2 * k; K = k * k; } else do { B = pick([-1, 1]) * rnd(1, 9); K = pick([1, 1, -1]) * rnd(1, 12); } while (w ? B * B <= 4 * K : B * B >= 4 * K);
      const D = B * B - 4 * K, end = w > 1 ? 'That is positive, so there are 2.' : w ? 'That is zero, so there is 1.' : 'That is negative, so there are none.';
      return {
        q: `How many real solutions does ${poly(1, B, K)} = 0 have?`, a: w,
        miss: slips(w, [[D, `${X(b, 2)} − 4${AC} is ${neg(D)}. Is that positive, zero or negative?`]]),
        tip: `${a} is 1, ${b} is ${neg(B)} and ${C} is ${neg(K)}. Find ${X(b, 2)} − 4${AC}. Is it positive, zero or negative?`,
        how: `${X(par(B), 2)} − 4 × 1 × ${par(K)} = ${B * B} − ${par(4 * K)} = ${neg(D)}. ${end}`,
        steps: [...underRoot(1, B, K), countStep(D)],
      };
    },
    () => {
      const k = rnd(1, 9), last = pick([true, false]);
      return last ? {
        q: `${poly(1, 2 * k, 0)} + ? = 0 has exactly one real solution. Which number is missing?`, a: k * k,
        miss: slips(k * k, [[4 * k * k, `That is ${X(b, 2)}. The missing number is ${C}, and 4 times ${C} is ${4 * k * k}.`], [k, `4 × ${k} is ${4 * k}. It has to be ${2 * k} × ${2 * k}, so ${4 * k * k}.`], [0, `Then ${X(b, 2)} − 4${AC} is ${4 * k * k}. That is positive, so there are 2 solutions.`]]),
        tip: `With one solution, ${X(b, 2)} − 4${AC} is 0. So 4${AC} is as big as ${X(b, 2)}.`,
        how: `One solution means that ${X(b, 2)} and 4${AC} are equal. ${2 * k} × ${2 * k} = ${4 * k * k}, and ${4 * k * k} ÷ 4 = ${k * k}.`,
        steps: [
          { say: `With exactly one solution, ${X(b, 2)} − 4${AC} is 0. So ${X(b, 2)} and 4${AC} are equal.`, line: `${X(b, 2)} = 4${AC}` },
          { say: `${b} is ${2 * k}. Find ${X(b, 2)}.`, line: `${2 * k} × ${2 * k} = <b>${4 * k * k}</b>` },
          { say: `${a} is 1. So 4 times the missing number is ${4 * k * k}. Divide by 4.`, line: `${4 * k * k} ÷ 4 = <b>${k * k}</b>` },
        ],
      } : {
        q: `${X(x, 2)} + ?${x} + ${k * k} = 0 has exactly one real solution. Which positive number is missing?`, a: 2 * k,
        miss: slips(2 * k, [[4 * k * k, `That is ${X(b, 2)}. Which number times itself is ${4 * k * k}?`], [k, `${k} × ${k} is ${k * k}. It has to be 4 times as much, so ${4 * k * k}.`], [k * k, `${X(b, 2)} has to be 4 times ${k * k}. That is ${4 * k * k}, so find its root.`]]),
        tip: `With one solution, ${X(b, 2)} − 4${AC} is 0. How much is 4${AC} here?`,
        how: `One solution means that ${X(b, 2)} and 4${AC} are equal. 4 × ${k * k} = ${4 * k * k}, and ${2 * k} × ${2 * k} = ${4 * k * k}.`,
        steps: [
          { say: `With exactly one solution, ${X(b, 2)} − 4${AC} is 0. So ${X(b, 2)} and 4${AC} are equal.`, line: `${X(b, 2)} = 4${AC}` },
          { say: `${a} is 1 and ${C} is ${k * k}. Find 4${AC}.`, line: `4 × 1 × ${k * k} = <b>${4 * k * k}</b>` },
          { say: `Which positive number times itself is ${4 * k * k}? It is ${2 * k}.`, line: `√${4 * k * k} = <b>${2 * k}</b>` },
        ],
      };
    },
    () => {
      const wanted = pick(['two', 'none'] as const), option = (B: number, K: number): Option => {
        const D = B * B - 4 * K;
        return [`${poly(1, B, K)} = 0`, `${X(b, 2)} − 4${AC} is ${B * B} − ${par(4 * K)}, so ${neg(D)}. ${D > 0 ? 'That is positive: 2 real solutions.' : D ? 'That is negative: no real solutions.' : 'That is zero: 1 real solution.'}`, `${B * B} − ${par(4 * K)} = <b>${neg(D)}</b>`];
      };
      const all: [number, number][] = [[5, 6], [-7, 10], [3, -4], [-1, -6], [6, 5], [-4, 2], [2, -8], [-8, 7], [5, 2], [2, 5], [-4, 7], [3, 4], [-6, 12], [1, 3], [-2, 3], [4, 6], [-5, 8], [6, 9], [-4, 4], [10, 25], [-8, 16], [2, 1]], fits = ([B, K]: [number, number]) => wanted === 'two' ? B * B > 4 * K : B * B < 4 * K;
      return {
        kind: 'all', q: wanted === 'two' ? 'Which equations have 2 real solutions?' : 'Which equations have no real solutions?', how: `Find ${X(b, 2)} − 4${AC} for each one. Positive means 2 real solutions, zero means 1, and negative means none.`,
        ...sift(all.filter(fits).map(([B, K]) => option(B, K)), all.filter(p => !fits(p)).map(([B, K]) => option(B, K))),
      };
    },
    () => {
      const w = pick([0, 1, 2] as const), A = pick([1, -1]), h = pick([-2, -1, 1, 2]), v = w === 1 ? 0 : (w ? -A : A) * rnd(1, 3), eq = `${a}${X(x, 2)} + ${b}${x} + ${C} = 0`, meets = [`never meets the ${x}-axis`, `touches the ${x}-axis once`, `meets the ${x}-axis 2 times`][w], D = `${X(b, 2)} − 4${AC}`;
      const signs: [Html, string][] = [['negative', `would never meet the ${x}-axis`], ['0', `would touch the ${x}-axis once`], ['positive', `would cross the ${x}-axis 2 times`]], counts = ['no real solutions', '1 real solution', '2 real solutions'];
      return {
        kind: 'all', q: `This is the curve of ${y} = ${a}${X(x, 2)} + ${b}${x} + ${C}. What is true?`, pic: plane(5, { curve: n => A * (n - h) ** 2 + v }, `A parabola that opens ${A > 0 ? 'up' : 'down'}. It ${meets.replace(x, 'x')}`),
        how: `The curve ${meets}. So there ${w === 1 ? 'is' : 'are'} ${counts[w]}, and ${D} is ${signs[w][0]}.`,
        all: shuffle([
          ...signs.map(([sign, means], n) => ({ x: `${D} is ${sign}`, fits: n === w, why: n === w ? `The curve ${meets}. So ${D} is ${sign}.` : `Then the curve ${means}. Here it ${meets}.` })),
          ...shuffle(counts.map((s, n) => ({ x: `${eq} has ${s}`, fits: n === w, why: `The solutions are where the curve meets the ${x}-axis. This curve ${meets}.` }))).slice(0, 2),
        ]),
        steps: [
          { say: `The solutions of ${eq} are where ${y} is 0. That is on the ${x}-axis.`, line: `${y} = 0` },
          { say: `The curve ${meets}. So the equation has ${counts[w]}.`, line: `solutions: <b>${w}</b>` },
          { say: `${D} is under the root in the formula. ${w === 2 ? 'It has to be positive to give 2 answers.' : w ? 'It has to be 0 to give one answer.' : 'It has to be negative, because then there is no real root.'}`, line: `${D} ${['&lt;', '=', '&gt;'][w]} 0` },
        ],
      };
    },
    () => {
      const B = pick([3, 5, 7, 9]), K = rnd(2, 6), k = rnd(2, 7), [E, H] = pick([[6, 5], [8, 7], [5, 6], [7, 6], [4, 3], [9, 8], [8, 12], [7, 10]]), D = `${X(b, 2)} − 4${AC}`;
      const [lines, at, why, how, steps]: Worked = pick<Worked>([
        [[`${poly(1, B, -K)} = 0`, `${D} = ${X(B, 2)} − 4 × 1 × (−${K})`, `= ${B * B} − ${4 * K}`, `= ${neg(B * B - 4 * K)}`], 2, `4 × 1 × (−${K}) is −${4 * K}. Taking away −${4 * K} is adding ${4 * K}.`, `${B * B} − (−${4 * K}) = ${B * B + 4 * K}. That is positive, so there are 2 real solutions.`, [...underRoot(1, B, -K), countStep(B * B + 4 * K)]],
        [[`${poly(1, -E, H)} = 0`, `${D} = (−${E})² − 4 × 1 × ${H}`, `= −${E * E} − ${4 * H}`, `= −${E * E + 4 * H}`], 2, `(−${E})² is −${E} times −${E}. A minus times a minus is a plus, so it is ${E * E}.`, `${E * E} − ${4 * H} = ${E * E - 4 * H}. That is positive, so there are 2 real solutions.`, [...underRoot(1, -E, H), countStep(E * E - 4 * H)]],
        [[`${poly(1, 2 * k, k * k)} = 0`, `${D} = ${X(2 * k, 2)} − 4 × 1 × ${k * k}`, `= ${4 * k * k} − ${4 * k * k} = 0`, 'So there are no real solutions'], 3, `The root of 0 is 0. So there is one solution: +0 and −0 give the same number.`, `${4 * k * k} − ${4 * k * k} = 0. Zero means 1 real solution.`, [...underRoot(1, 2 * k, k * k), countStep(0)]],
      ]);
      return { kind: 'mistake', q: `Someone counts the real solutions. ${WHICH}`, lines, a: at, why, how, steps };
    },
  ],
  aseq: [
    () => {
      const p = rnd(1, 9), D = rnd(2, 7), k = rnd(8, 20), end = p + (k - 1) * D;
      return {
        q: `What is the ${nth(k)} term of ${terms(p, n => n + D)}, …?`, a: end,
        miss: slips(end, [[p + k * D, `That is one jump too many. You start on the 1st term, so there are ${k - 1} jumps.`], [(k - 1) * D, `That is all the jumps. Now add the first term, ${p}.`], [k * D, `Start at ${p}, and take ${k - 1} jumps of ${D}.`]]),
        tip: `How many jumps is it from the 1st term to the ${nth(k)}? Each one adds ${D}.`,
        how: `${k} − 1 = ${k - 1}, so there are ${k - 1} jumps of ${D}. ${k - 1} × ${D} = ${(k - 1) * D}, and ${p} + ${(k - 1) * D} = ${end}.`,
        steps: sumSteps(p, D, k),
      };
    },
    () => {
      const p = rnd(1, 12), D = rnd(2, 9), from = rnd(2, 5), jumps = rnd(3, 6), to = from + jumps, low = p + (from - 1) * D, high = p + (to - 1) * D;
      return {
        q: `In a sequence, the same number is added each time. The ${nth(from)} term is ${low}, and the ${nth(to)} term is ${high}. Which number is added?`, a: D,
        miss: slips(D, [[high - low, `That is what all ${jumps} jumps add together. Divide it by ${jumps}.`], ...(high - low) * 10 % to ? [] : [[(high - low) / to, `From the ${nth(from)} term to the ${nth(to)} there are ${jumps} jumps, not ${to}.`] satisfies [number, Html]], [jumps, `That is how many jumps there are. How much does each one add?`]]),
        tip: `How many jumps is it from the ${nth(from)} term to the ${nth(to)}? How much do they add together?`,
        how: `There are ${to} − ${from} = ${jumps} jumps, and they add ${high} − ${low} = ${high - low}. ${high - low} ÷ ${jumps} = ${D}.`,
        steps: [
          { say: `Count the jumps from the ${nth(from)} term to the ${nth(to)}.`, line: `${to} − ${from} = <b>${jumps}</b>` },
          { say: `See how much the ${jumps} jumps add together.`, line: `${high} − ${low} = <b>${high - low}</b>` },
          { say: `Each jump adds the same. So divide by ${jumps}.`, line: `${high - low} ÷ ${jumps} = <b>${D}</b>` },
        ],
      };
    },
    () => {
      const p = rnd(1, 9), D = rnd(3, 8), k = rnd(8, 20), end = p + (k - 1) * D;
      return {
        q: `${terms(p, n => n + D)}, …<br>Which term is ${end}? Type 5 for the 5th term.`, a: k,
        miss: slips(k, [[k - 1, `That is how many jumps there are. The 1st term comes before the first jump, so add 1.`], [end - p, `That is what all the jumps add together. Divide it by ${D} to count them.`]]),
        tip: `How far is it from ${p} to ${end}? How many jumps of ${D} is that?`,
        how: `${end} − ${p} = ${end - p}, and ${end - p} ÷ ${D} = ${k - 1} jumps. The 1st term comes before the jumps, so it is the ${nth(k)} term.`,
        steps: [
          { say: `See how far it is from the first term to ${end}.`, line: `${end} − ${p} = <b>${end - p}</b>` },
          { say: `Each jump adds ${D}. Divide to count the jumps.`, line: `${end - p} ÷ ${D} = <b>${k - 1}</b>` },
          { say: `After 1 jump you are on the 2nd term. So the term is always 1 more than the jumps. It is the ${nth(k)}.`, line: `${k - 1} + 1 = <b>${k}</b>` },
        ],
      };
    },
    () => {
      const k = rnd(8, 15), [p, D, each, unit, first, then, ask] = pick<[number, number, string, string, string, string, string]>([
        [2 * rnd(5, 10), rnd(2, 4), 'row', 'seats', 'The first row of a theater has # seats.', 'Each row behind it has # more seats than the row in front of it.', `How many seats are in the ${nth(k)} row?`],
        [5 * rnd(1, 4), 5, 'day', 'minutes', 'On the first day, a runner trains for # minutes.', 'Each day the training is # minutes longer.', `How many minutes long is it on the ${nth(k)} day?`],
        [rnd(3, 9), rnd(2, 5), 'week', 'dollars', 'A student saves $# in the first week.', 'Each week the student saves $# more than the week before.', `How many dollars does the student save in the ${nth(k)} week?`],
      ]), end = p + (k - 1) * D;
      return {
        q: `${first.replace('#', `${p}`)} ${then.replace('#', `${D}`)} ${ask}`, a: end, unit,
        miss: slips(end, [[p + k * D, `The 1st ${each} has ${p}, and nothing is added yet. So add ${D} only ${k - 1} times, not ${k} times.`], [(k - 1) * D, `That is only what was added. The 1st ${each} has ${p} already.`], [k * D, `Start with ${p} for the 1st ${each}. Then add ${D} for each of the ${k - 1} ${each}s after it.`]]),
        tip: `How many times is ${D} added from the 1st ${each} to the ${nth(k)}?`,
        how: `${D} is added ${k - 1} times. ${k - 1} × ${D} = ${(k - 1) * D}, and ${p} + ${(k - 1) * D} = ${end}.`,
        steps: sumSteps(p, D, k, each, ` That is ${end} ${unit}.`),
      };
    },
    () => {
      const p = rnd(4, 12); let D: number; do D = rnd(2, 9); while (D === p);
      const n = i('n'), right = `${p} + (${n} − 1) × ${D}`, wrong: [Html, Html][] = [
        [`${p} + ${n} × ${D}`, `Try the 1st term, so put in 1 for ${n}. You get ${p} + ${D}, and that is the 2nd term. There is one jump less.`],
        [`${D} + (${n} − 1) × ${p}`, `Try the 1st term, so put in 1 for ${n}. You get ${D}. But the sequence starts at ${p}.`],
        [`${p} × ${X(D, `${n} − 1`)}`, `This multiplies by ${D} each time. The sequence adds ${D} each time.`],
      ];
      return {
        q: `Which rule gives the ${n}th term of ${terms(p, m => m + D, 4)}, …?`, ...choose(right, wrong),
        how: `The sequence starts at ${p} and adds ${D}. To reach the ${n}th term you take ${n} − 1 jumps: ${right}.`,
        steps: [
          { say: 'See how much is added each time.', line: `${p + D} − ${p} = <b>${D}</b>` },
          { say: `The first term is ${p}. The ${n}th term is ${n} − 1 jumps later, and each jump adds ${D}.`, line: right },
          { say: `Check it with the 3rd term. Put in 3 for ${n}. That makes 2 jumps.`, line: `${p} + 2 × ${D} = <b>${p + 2 * D}</b>` },
        ],
      };
    },
    () => {
      const p = rnd(2, 9), D = rnd(3, 8), k = rnd(8, 15), first = `${a}<sub>1</sub> = ${p}, ${i('d')} = ${D}`, all = (k - 1) * D;
      const [lines, at, why]: Slip = pick<Slip>([
        [[first, `jumps to the ${nth(k)} term: ${k}`, `${k} × ${D} = ${k * D}`, `${p} + ${k * D} = ${p + k * D}`], 1, `You start on the 1st term. So there are ${k} − 1 jumps, and that is ${k - 1}.`],
        [[first, `jumps to the ${nth(k)} term: ${k - 1}`, `${k - 1} × ${D} = ${all}`, `the ${nth(k)} term is ${all}`], 3, `That is only what the jumps add. Start at ${p} and add ${all}.`],
        [[first, `jumps to the ${nth(k)} term: ${k - 1}`, `${p} + ${k - 1} × ${D} = ${p + k - 1} × ${D}`, `the ${nth(k)} term is ${(p + k - 1) * D}`], 2, `× comes before +. First find ${k - 1} × ${D}, then add ${p}.`],
      ]);
      return { kind: 'mistake', q: `Someone looks for the ${nth(k)} term of ${terms(p, n => n + D)}, … ${WHICH}`, lines, a: at, why, how: `There are ${k - 1} jumps of ${D}. ${k - 1} × ${D} = ${all}, and ${p} + ${all} = ${p + all}.`, steps: sumSteps(p, D, k) };
    },
  ],
  gseq: [
    () => {
      const p = rnd(1, 5), R = pick([2, 2, 3]), k = R === 2 ? rnd(5, 7) : rnd(4, 5), end = p * R ** (k - 1);
      return {
        q: `What is the ${nth(k)} term of ${terms(p, n => n * R)}, …?`, a: end,
        miss: slips(end, [[p * R ** k, `That is one jump too many. You start on the 1st term, so there are ${k - 1} jumps.`], [p * R ** (k - 2), `You need one more jump. From the 1st term to the ${nth(k)} there are ${k - 1}.`], [p * R * (k - 1), `Each jump multiplies by ${R}. So use a power: ${X(R, k - 1)}.`]]),
        tip: `Each jump multiplies by ${R}. How many jumps is it from the 1st term to the ${nth(k)}?`,
        how: `${k} − 1 = ${k - 1}, so there are ${k - 1} jumps. Each one multiplies by ${R}: ${X(R, k - 1)} = ${R ** (k - 1)}, and ${p} × ${R ** (k - 1)} = ${end}.`,
        steps: timesSteps(p, R, k),
      };
    },
    () => {
      const [R, jumps] = pick([[2, 2], [2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3], [10, 2], [10, 3]]), p = rnd(2, 7), to = jumps + 1, high = p * R ** jumps, all = R ** jumps;
      return {
        q: `In a sequence, each term is multiplied by the same positive number to get the next one. The 1st term is ${p}, and the ${nth(to)} term is ${c(high)}. What is the number?`, a: R,
        miss: slips(R, [[all, `That is what the ${jumps} jumps do together. One jump multiplies by less.`], [all / jumps, `Do not divide by ${jumps}. Which number used ${jumps} times as a factor makes ${c(all)}?`], [jumps, `That is how many jumps there are. What does each one multiply by?`], [(high - p) / jumps, 'That is for a sequence where the same number is added. Here each jump multiplies.']]),
        tip: `Divide ${c(high)} by ${p} first. That is what the ${jumps} jumps do together.`,
        how: `${c(high)} ÷ ${p} = ${c(all)}. There are ${jumps} jumps, and ${copies(R, jumps)} = ${c(all)}. So the number is ${R}.`,
        steps: [
          { say: `Count the jumps from the 1st term to the ${nth(to)}.`, line: `${to} − 1 = <b>${jumps}</b>` },
          { say: `Divide the terms. That is what the ${jumps} jumps do together.`, line: `${c(high)} ÷ ${p} = <b>${c(all)}</b>` },
          { say: `Which number used ${jumps} times makes ${c(all)}? It is ${R}.`, line: `<b>${R}</b>${copies(R, jumps).slice(`${R}`.length)} = ${c(all)}` },
        ],
      };
    },
    () => {
      const p = rnd(2, 5), R = pick([2, 2, 3]), k = R === 2 ? rnd(5, 8) : rnd(4, 6), end = p * R ** (k - 1), all = R ** (k - 1);
      return {
        q: `${terms(p, n => n * R)}, …<br>Which term is ${c(end)}? Type 5 for the 5th term.`, a: k,
        miss: slips(k, [[k - 1, `That is how many jumps there are. The 1st term comes before the first jump, so add 1.`], [all, `That is ${c(end)} ÷ ${p}. How many times do you multiply by ${R} to get it?`], [all / R, `Do not divide by ${R} only once. Count how many times you multiply by ${R}.`]]),
        tip: `Divide ${c(end)} by ${p}. Then count how many times you multiply by ${R}.`,
        how: `${c(end)} ÷ ${p} = ${c(all)}, and ${c(all)} = ${X(R, k - 1)}. So there are ${k - 1} jumps, and it is the ${nth(k)} term.`,
        steps: [
          { say: `Divide by the first term. That is what all the jumps do together.`, line: `${c(end)} ÷ ${p} = <b>${c(all)}</b>` },
          { say: `Each jump multiplies by ${R}. Count how many ${R}s make ${c(all)}. There are ${k - 1}.`, line: `${copies(R, k - 1)} = <b>${c(all)}</b>` },
          { say: `After 1 jump you are on the 2nd term. So the term is always 1 more than the jumps. It is the ${nth(k)}.`, line: `${k - 1} + 1 = <b>${k}</b>` },
        ],
      };
    },
    () => {
      const [first, then, ask, each, unit, p, R, k] = pick<[string, string, string, string, string, number, number, number]>([
        ['A video gets # views on the first day.', 'Each day it gets # as many views as the day before.', 'How many views does it get on the @ day?', 'day', 'views', 10 * rnd(1, 5), pick([2, 3]), rnd(4, 6)],
        ['Level 1 of a game is worth # points.', 'Each level is worth # as many points as the one before.', 'How many points is the @ level worth?', 'level', 'points', 5 * rnd(1, 4), 2, rnd(5, 8)],
        ['In the first round, # people hear a story.', 'In each round, # as many new people hear it as in the round before.', 'How many new people hear it in the @ round?', 'round', 'people', rnd(2, 5), pick([2, 3]), rnd(4, 6)],
      ]), end = p * R ** (k - 1), times = R === 2 ? 'twice' : '3 times';
      return {
        q: `${first.replace('#', `${p}`)} ${then.replace('#', times)} ${ask.replace('@', nth(k))}`, a: end, unit,
        miss: slips(end, [[p * R ** k, `The 1st ${each} is not multiplied yet. So multiply only ${k - 1} times, by ${R} each time.`], ...[k - 1, k].map((n): [number, Html] => [p * R * n, `Each ${each} multiplies by ${R} again. So use a power: ${X(R, k - 1)}.`])]),
        tip: `How many times is it multiplied by ${R} from the 1st ${each} to the ${nth(k)}?`,
        how: `After the 1st ${each} it is multiplied ${k - 1} times, by ${R} each time. ${X(R, k - 1)} = ${R ** (k - 1)}, and ${p} × ${R ** (k - 1)} = ${c(end)}.`,
        steps: timesSteps(p, R, k, each, ` That is ${c(end)} ${unit}.`),
      };
    },
    () => {
      const option = (first: number, next: (n: number, k: number) => number, why: Html, line: Html): Option => { let k = 0; return [terms(first, n => next(n, k++), 4), why, line]; };
      const [p, q] = shuffle([1, 2, 3, 4, 5]), [g, h] = shuffle([2, 3, 4, 10]), s = pick([2, 3]), low = rnd(1, 3), u = rnd(3, 6), start = low * s ** 3, half = rnd(1, 4);
      return {
        kind: 'all', q: 'In which of these is each number multiplied by the same number to get the next one?', how: 'Divide each number by the one before it. The answer has to be the same every time.',
        ...sift(
          [option(p, n => n * g, `Divide each number by the one before. It is ${g} every time.`, `${p * g} ÷ ${p} = ${g}, ${p * g * g} ÷ ${p * g} = ${g}`), option(q + 5, n => n * h, `Divide each number by the one before. It is ${h} every time.`, `${(q + 5) * h} ÷ ${q + 5} = ${h}, ${c((q + 5) * h * h)} ÷ ${(q + 5) * h} = ${h}`), option(start, n => n / s, `The numbers get smaller. Each one is multiplied by ${F(1, s)}.`, `${start} × ${F(1, s)} = ${start / s}`)],
          [option(u, n => n + u, `This one adds ${u} each time. The first numbers are ${u} and ${2 * u}, so that is × 2. But ${3 * u} is not ${2 * u} × 2.`, `${2 * u} × 2 = ${4 * u}`), option(half, (n, k) => n * (k + 2), `It multiplies by 2, then by 3, then by 4. That is not the same number.`, `${2 * half} ÷ ${half} = 2, ${6 * half} ÷ ${2 * half} = 3`), option(1, (_, k) => (k + 2) ** 2, 'These are 1 × 1, 2 × 2, 3 × 3 and 4 × 4. It is not the same number each time.', '1 × 4 = 4, but 4 × 4 = 16'), option(u + 4, n => n + 10, 'This one adds 10 each time. Nothing is multiplied.', `${u + 14} − ${u + 4} = 10, ${u + 24} − ${u + 14} = 10`)],
        ),
      };
    },
    () => {
      const [R, k] = pick([[2, 5], [2, 6], [3, 4], [3, 5], [4, 4]]), p = pick([2, 3, 4, 5].filter(n => n !== R)), first = `${a}<sub>1</sub> = ${p}, ${i('r')} = ${R}`, all = R ** (k - 1);
      const [lines, at, why]: Slip = pick<Slip>([
        [[first, `jumps to the ${nth(k)} term: ${k}`, `${X(R, k)} = ${c(R ** k)}`, `${p} × ${c(R ** k)} = ${c(p * R ** k)}`], 1, `You start on the 1st term. So there are ${k} − 1 jumps, and that is ${k - 1}.`],
        [[first, `jumps to the ${nth(k)} term: ${k - 1}`, `${X(R, k - 1)} = ${R * (k - 1)}`, `${p} × ${R * (k - 1)} = ${p * R * (k - 1)}`], 2, `${X(R, k - 1)} is ${copies(R, k - 1)}. That is ${all}, not ${R} × ${k - 1}.`],
        [[first, `jumps to the ${nth(k)} term: ${k - 1}`, `${p} × ${X(R, k - 1)} = ${X(p * R, k - 1)}`, `${X(p * R, k - 1)} = ${c((p * R) ** (k - 1))}`], 2, `Only the ${R} is repeated. Find ${X(R, k - 1)} first, and multiply by ${p} once.`],
      ]);
      return { kind: 'mistake', q: `Someone looks for the ${nth(k)} term of ${terms(p, n => n * R)}, … ${WHICH}`, lines, a: at, why, how: `There are ${k - 1} jumps. ${X(R, k - 1)} = ${all}, and ${p} × ${all} = ${c(p * all)}.`, steps: timesSteps(p, R, k) };
    },
  ],
  expgrow: [
    () => {
      const [p, R, k] = pick(GROWN), end = after(p, R, k), f = factor(R);
      return {
        q: `An amount of ${c(p)} ${R > 0 ? 'grows' : 'shrinks'} by ${Math.abs(R)}% each year. How much is there after ${k} years?`, a: end,
        miss: slips(end, [[p * (100 + k * R) / 100, `The amount changes each year. So take ${Math.abs(R)}% of the new amount each time.`], [after(p, R, 1), 'That is after 1 year. Keep going.'], [after(p, -R, k), `The amount ${R > 0 ? 'grows, so add to 100%' : 'shrinks, so take away from 100%'}.`]]),
        tip: `First find 100% ${sg(R)}%, and write it as a ${R === 100 ? 'number' : 'decimal'}. Multiply by it once for each year.`,
        how: `100% ${sg(R)}% is ${100 + R}%, so multiply by ${f} each year. ${Array.from({ length: k }, (_, t) => `${c(after(p, R, t))} × ${f} = ${c(after(p, R, t + 1))}.`).join(' ')}`,
        steps: [...factorSteps(R), ...yearSteps(p, R, k)],
      };
    },
    () => {
      const R = pick([-1, 1]) * rnd(2, 9), n = Math.abs(R), t = i('t'), p = 100 * rnd(3, 90), f = factor(R), tell = R > 0 ? pick([['A town has # people. Each year there are % more.', 'people'], ['A forest has # trees. Each year there are % more.', 'trees']]) : pick([['A lake has # fish. Each year there are % fewer.', 'fish'], ['A village has # people. Each year there are % fewer.', 'people']]);
      const y1 = (rest: Html) => `${y} = ${c(p)} × ${rest}`, wrong: [Html, Html][] = R > 0 ? [
        [y1(X(`0.0${n}`, t)), `0.0${n} is only the ${n}% that is new. The 100% that is there stays, so multiply by ${f}.`],
        [y1(X(`1.${n}`, t)), `1.${n} is ${100 + 10 * n}%. For ${n}% more you need ${100 + n}%, and that is ${f}.`],
        [y1(`${f} × ${t}`), `Each year multiplies by ${f} again. So the years are an exponent.`],
      ] : [
        [y1(X(`0.0${n}`, t)), `0.0${n} is the ${n}% that goes away. ${100 - n}% stays, so multiply by ${f}.`],
        [y1(X(`1.0${n}`, t)), `1.0${n} is more than 1, so the number would grow. It gets smaller, so multiply by ${f}.`],
        [y1(`${f} × ${t}`), `Each year multiplies by ${f} again. So the years are an exponent.`],
      ];
      return {
        q: `${tell[0].replace('#', c(p)).replace('%', `${n}%`)} Which equation gives the number of ${tell[1]} after ${t} years?`, ...choose(y1(X(f, t)), wrong),
        how: `100% ${sg(R)}% is ${100 + R}%, so each year multiplies by ${f}. After ${t} years it was multiplied ${t} times: ${y1(X(f, t))}.`,
        steps: [...factorSteps(R), { say: `Start with ${c(p)}. Each year multiplies by ${f}, and there are ${t} years. So ${t} is the exponent.`, line: y1(X(f, t)) }],
      };
    },
    () => {
      const R = pick([2, 3, 4, 5, 6, 8, 9, 12, 15, 20, 25, 30, -3, -4, -5, -6, -8, -10, -12, -15, -20, -25, -30]), n = Math.abs(R), f = factor(R), p = 100 * rnd(2, 20);
      return {
        q: `${y} = ${c(p)} × ${X(f, i('t'))} gives an amount after ${i('t')} years. By how many percent does it ${R > 0 ? 'grow' : 'shrink'} each year?`, a: n, unit: '%',
        miss: slips(n, [[100 + R, R > 0 ? `${100 + R}% is what there is after a year. 100% of it was there before.` : `${100 + R}% is what stays each year. How much goes away?`], [f, `${f} is what the amount is multiplied by. Write it as a percent, and compare it with 100%.`], [n / 100, `Write it as a percent. ${n / 100} is ${n} out of 100.`]]),
        tip: `Write ${f} as a percent. Is it more or less than 100%?`,
        how: `${f} is ${100 + R}%. ${R > 0 ? `That is ${n}% more than 100%.` : `The rest of the 100% is lost, and that is ${n}%.`}`,
        steps: [
          { say: `Each year the amount is multiplied by ${f}. Write that as a percent.`, line: `${f} × 100 = <b>${100 + R}</b>` },
          R > 0 ? { say: `So after a year there is ${100 + R}% of the amount. 100% was there before.`, line: `${100 + R}% − 100% = <b>${n}%</b>` } : { say: `So ${100 + R}% stays each year. The rest of the 100% is lost.`, line: `100% − ${100 + R}% = <b>${n}%</b>` },
        ],
      };
    },
    () => {
      const [p, R, k] = pick([[100, 100, 3], [50, 100, 4], [25, 100, 4], [800, -50, 3], [1600, -50, 4], [320, -50, 5], [1000, 10, 3], [100, 20, 2], [1000, -10, 3], [200, 50, 2], [80, 50, 3], [500, -20, 3], [3, 100, 5], [100, -20, 2]]), end = after(p, R, k), n = Math.abs(R);
      return {
        q: `An amount of ${c(p)} ${R > 0 ? 'grows' : 'shrinks'} by ${n}% each year. After how many years is it ${c(end)}?`, a: k, unit: 'years',
        miss: slips(k, [[(end - p) * 100 / p / R, `The amount changes each year. So take ${n}% of the new amount each time.`], [k - 1, 'You need one more year. Count each time you multiply.'], [k + 1, 'That is one year too many. Do not count the start as a year.']]),
        tip: `Multiply by ${factor(R)} for each year, and count the years.`,
        how: `100% ${sg(R)}% is ${100 + R}%, so multiply by ${factor(R)} each year: ${Array.from({ length: k + 1 }, (_, t) => c(after(p, R, t))).join(' → ')}. That is ${k} years.`,
        steps: [...factorSteps(R), ...yearSteps(p, R, k).map((s, t) => t === k - 1 ? { ...s, say: `${s.say} So it takes ${k} years.` } : s)],
      };
    },
    () => {
      const [R, k] = pick([[5, 2], [10, 2], [20, 2], [10, 3]]), p = 100 * rnd(2, 8), first = `${c(p)}, ${R}% more each year, ${k} years`, d = R / 100, part = p * R / 100, repeat = (f: number) => copies(f, k), r4 = (n: number) => +n.toFixed(6), low = 100 - R, down = `${c(p)}, ${R}% less each year, 2 years`, one1 = after(p, -R, 1);
      const [lines, at, why, how, steps]: Worked = pick<Worked>([
        [[first, `${R}% = ${d}`, `${c(p)} × ${repeat(d)} = ${r4(p * d ** k)}`], 2, `That keeps only ${R}% each year. The 100% stays too, so multiply by ${factor(R)}.`, `Multiply by ${factor(R)} each year. After ${k} years it is ${c(after(p, R, k))}.`, [...factorSteps(R), ...yearSteps(p, R, k)]],
        [[first, `${R}% of ${c(p)} is ${part}`, `${k} × ${part} = ${k * part}`, `${c(p)} + ${k * part} = ${c(p + k * part)}`], 2, `Each year takes ${R}% of the new amount. After 1 year that is ${R}% of ${c(p + part)}, so more than ${part}.`, `Multiply by ${factor(R)} each year. After ${k} years it is ${c(after(p, R, k))}.`, [...factorSteps(R), ...yearSteps(p, R, k)]],
        [[down, `100% − ${R}% = ${low}%`, `year 1: ${c(p)} × ${low / 100} = ${c(one1)}`, `year 2: ${c(one1)} − ${part} = ${c(one1 - part)}`], 3, `In year 2, take ${R}% of ${c(one1)}, not of ${c(p)}. So multiply by ${low / 100} again.`, `Multiply by ${low / 100} each year. After 2 years it is ${c(after(p, -R, 2))}.`, [...factorSteps(-R), ...yearSteps(p, -R, 2)]],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a: at, why, how, steps };
    },
  ],
  ratexp: [
    () => {
      const [B, R, P] = pick(RATIONAL), end = B ** P;
      return {
        q: `${ratio(B, R, P)} = ?`, a: end,
        miss: slips(end, [[B, `That is the ${rootName(R)}. The top number says to raise it to the power ${P}.`], ...B ** R * P * 10 % R ? [] : [[B ** R * P / R, `Don’t multiply by the fraction. The bottom number, ${R}, says which root to take.`] satisfies [number, Html]], [B * P, `The top number is a power. ${X(B, P)} is ${copies(B, P)}.`]]),
        tip: `First take the ${rootName(R)}. ${R === 2 ? 'Which number times itself is' : `Put the same number in every spot: ${copies('?', R)} =`} ${c(B ** R)}${R === 2 ? '?' : '.'}`,
        how: `The bottom is ${R}, so take the ${rootName(R)}: ${copies(B, R)} = ${c(B ** R)}, so it is ${B}. The top is ${P}${P > 1 ? `: ${X(B, P)} = ${copies(B, P)} = ${c(end)}` : `, so it stays ${B}`}.`,
        steps: ratioSteps(B, R, P),
      };
    },
    () => {
      const [R, P] = pick([[3, 2], [2, 3]]), v = pick([x, y, '5', '6', '7', '10', '11', '20']), exact = `(${root(v, R)})<sup>${P}</sup>`, wrong: [Html, Html][] = [
        [`(${root(v, P)})<sup>${R}</sup>`, `The root and the power have changed places. The bottom, ${R}, is the root.`],
        [`${F(X(v, P), R)}`, `This divides by ${R}. The bottom of the exponent is a root, not a division.`],
        [`${F(P, R)} · ${v}`, `An exponent does not multiply. It says which root and which power to take.`],
      ];
      return {
        q: `Which is the same as ${X(v, `${P}/${R}`)}?`, ...choose(exact, wrong),
        how: `The bottom, ${R}, says to take the ${rootName(R)} of ${v}. The top, ${P}, is the power.`,
        steps: [
          { say: `Look at the bottom of the exponent. It is ${R}, so take the ${rootName(R)}.`, line: `${X(v, `1/${R}`)} = ${root(v, R)}` },
          { say: `The top is ${P}. So raise the root to the power ${P}.`, line: `${X(v, `${P}/${R}`)} = ${exact}` },
        ],
      };
    },
    () => {
      const [B, R, P] = pick(RATIONAL.filter(([, , P]) => P > 1)), n = c(B ** R), end = c(B ** P), top = pick([true, false]);
      return top ? {
        q: `${X(n, `?/${R}`)} = ${end}<small>Which number is missing?</small>`, a: P,
        miss: slips(P, [[B, `That is the ${rootName(R)} of ${n}. Which power of ${B} is ${end}?`], [B ** P / B, `${end} is a power of ${B}. Count how many times ${B} is multiplied.`]]),
        tip: `Take the ${rootName(R)} of ${n} first. Then see which power of it is ${end}.`,
        how: `The ${rootName(R)} of ${n} is ${B}, and ${copies(B, P)} = ${end}. That is ${X(B, P)}, so the top is ${P}.`,
        steps: [
          { say: `The bottom is ${R}, so take the ${rootName(R)} of ${n}. ${copies(B, R)} is ${n}.`, line: `${X(n, `1/${R}`)} = <b>${B}</b>` },
          { say: `How many times do you multiply ${B} to get ${end}? It takes ${P}.`, line: `${copies(B, P)} = <b>${end}</b>` },
          { say: `So the top number is ${P}.`, line: `${X(n, `<b>${P}</b>/${R}`)} = ${end}` },
        ],
      } : {
        q: `${X(n, `${P}/?`)} = ${end}<small>Which number is missing?</small>`, a: R,
        miss: slips(R, [[B, `${B} to the power ${P} is ${end}. So ${B} is the root. Which root of ${n} is ${B}?`], [P, `Then the exponent is 1, and ${X(n, 1)} is ${n}.`]]),
        tip: `The top is ${P}. Which number to the power ${P} is ${end}?`,
        how: `${copies(B, P)} = ${end}, so the root is ${B}. And ${copies(B, R)} = ${n}, so it is the ${rootName(R)}.`,
        steps: [
          { say: `The top is ${P}. So something to the power ${P} makes ${end}. It is ${B}.`, line: `${copies(B, P)} = <b>${end}</b>` },
          { say: `So the root of ${n} is ${B}. How many times do you multiply ${B} to get ${n}? It takes ${R}.`, line: `${copies(B, R)} = <b>${n}</b>` },
          { say: `So it is the ${rootName(R)}, and the bottom number is ${R}.`, line: `${X(n, `${P}/<b>${R}</b>`)} = ${end}` },
        ],
      };
    },
    () => {
      const [B, R, P] = pick([[3, 3, 2], [2, 4, 3], [4, 3, 2], [3, 2, 3], [4, 2, 3], [5, 3, 2], [10, 3, 2]] as const), n = B ** R, first = ratio(B, R, P), inner = root(c(n), R), right = `= (${inner})<sup>${P}</sup>`;
      const [lines, at, why]: Slip = pick<Slip>([
        ...n * P % R ? [] : [[[first, `= ${c(n)} × ${F(P, R)}`, `= ${c(n * P / R)}`], 1, `An exponent does not multiply. The bottom, ${R}, says to take the ${rootName(R)}.`]] satisfies Slip[],
        ...n % R ? [] : [[[first, right, `= ${X(c(n / R), P)}`, `= ${c((n / R) ** P)}`], 2, `The ${rootName(R)} is not ${c(n)} ÷ ${R}. ${copies(B, R)} is ${c(n)}, so it is ${B}.`]] satisfies Slip[],
        ...B * P === B ** P ? [] : [[[first, right, `= ${X(B, P)}`, `= ${B * P}`], 3, `${X(B, P)} is ${copies(B, P)}. That is ${c(B ** P)}, not ${B} × ${P}.`]] satisfies Slip[],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a: at, why, how: `The ${rootName(R)} of ${c(n)} is ${B}, and ${X(B, P)} is ${c(B ** P)}.`, steps: ratioSteps(B, R, P) };
    },
    () => {
      const v = pick([4, 8, 9, 16, 27]), pool = [[2, 3, 2], [4, 2, 1], [4, 3, 1], [2, 5, 2], [2, 2, 3], [2, 4, 3], [8, 2, 1], [2, 5, 3], [3, 3, 2], [9, 2, 1], [2, 3, 4], [4, 3, 2], [16, 2, 1], [3, 2, 3], [3, 4, 3], [3, 3, 1], [2, 4, 1], [3, 4, 1], [5, 2, 1], [6, 2, 1], [5, 3, 2]];
      const option = ([B, R, P]: number[]): Option => [ratio(B, R, P), `The ${rootName(R)} of ${B ** R} is ${B}. ${P > 1 ? `${X(B, P)} is ${B ** P}.` : 'The top is 1, so it stays.'}`, P > 1 ? `${ratio(B, R, P)} = ${X(B, P)} = <b>${B ** P}</b>` : `${ratio(B, R, P)} = <b>${B}</b>`];
      return {
        kind: 'all', q: `Which are equal to ${v}?`, how: `The bottom of the exponent is the root, and the top is the power. Work out each one and see if it is ${v}.`,
        ...sift(pool.filter(([B, , P]) => B ** P === v).map(option), pool.filter(([B, , P]) => B ** P !== v).map(option)),
      };
    },
  ],
};
