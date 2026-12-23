import { arc, polar, px, say, shape } from '../draw';
import type { Point } from '../draw';
import { angles, ball, cone, cylinder, parallels, plane, rectangle, rightTriangle, solidBox } from '../figures';
import type { Size } from '../figures';
import { F, X, c, gcd, i, neg, par, pick, rnd, shuffle, slips } from '../helpers';
import type { AllProblem, Html, Make, NumberProblem, Stop } from '../types';
import { TRIPLES, fr, isPrime, one, sg } from './parts';

const x = i('x'), y = i('y');
const WHICH = 'Which line has the mistake?';

type Miss = NonNullable<NumberProblem['miss']>;
/** Someone's work: its lines, which one is wrong, and what went wrong there. */
type Slip = [lines: Html[], a: number, why: Html];
/** The same, with its own solution. */
type Worked = [lines: Html[], a: number, why: Html, steps: Stop[]];
/** Something to pick or to leave: what it says, why it fits or does not, and the math that shows it. */
type Option = [x: Html, why: Html, line: Html];

/** 4 or 5 of these, and 1 to 3 of them fit. The solution goes through them one by one. */
function sift(fit: Option[], not: Option[]): Pick<AllProblem, 'all' | 'steps'> {
  const n = rnd(4, 5), k = rnd(1, Math.min(3, fit.length)), take = (from: Option[], many: number, fits: boolean) => shuffle(from).slice(0, many).map(([x, why, line]) => ({ x, why, line, fits }));
  const picked = shuffle([...take(fit, k, true), ...take(not, n - k, false)]);
  return { all: picked.map(({ x, why, fits }) => ({ x, fits, why })), steps: picked.map(({ why, line }) => ({ say: why, line })) };
}

const list = (all: (Html | number)[]) => all.length < 2 ? `${all[0]}` : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`;
/** x³, and x for x¹. */
const pw = (v: Html | number, e: number) => e === 1 ? `${v}` : X(v, e);
const copies = (v: number, e: number) => Array<number>(e).fill(v).join(' × ');
const point = (px: number | Html, py: number | Html) => `(${typeof px === 'number' ? neg(px) : px},\u00a0${typeof py === 'number' ? neg(py) : py})`;
const deg = (n: number): Size => [n, `${n}°`];

// ---- Primes and factors

const primesBelow = (n: number) => [2, 3, 5, 7, 11, 13, 17, 19].filter(k => k < n);
/** The first number whose square is above n. */
const stopAt = (n: number) => Math.floor(Math.sqrt(n)) + 1;
/** Divides n by k, which does not go into it, and says what is left. */
function tryPrime(n: number, k: number): Stop {
  const q = Math.floor(n / k), left = n % k;
  return { say: `Try ${k}. ${k} × ${q} is ${k * q}, so ${left} ${left === 1 ? 'is' : 'are'} left over.`, line: `${n} = ${k} × ${q} + ${left}` };
}
const stopStep = (n: number): Stop => { const up = stopAt(n); return { say: `${up} × ${up} is more than ${n}. So if two numbers multiply to ${n}, one of them is below ${up}. Try only the primes below ${up}.`, line: `${up} × ${up} = <b>${up * up}</b>` }; };

/** From the exponents to the number of factors. */
const countSteps = (p: number, a: number, q: number, b: number): Stop[] => [
  { say: `The exponent of ${p} is ${a}, so a factor can use ${a === 1 ? '0 or 1 copy' : `0 to ${a} copies`} of ${p}. That is 1 choice more than the exponent.`, clear: true, line: `<u>(${a} + 1)</u> × (${b} + 1)` },
  { say: `There are ${a + 1} choices for the ${p}s. The ${q}s get 1 more too.`, line: `= <b>${a + 1}</b> × <u>(${b} + 1)</u>` },
  { say: `There are ${b + 1} choices for the ${q}s. Each choice for one prime goes with each choice for the other, so multiply.`, line: `= <u>${a + 1} × <b>${b + 1}</b></u>` },
  { say: `So there are ${(a + 1) * (b + 1)} factors.`, line: `= <b>${(a + 1) * (b + 1)}</b>` },
];
/** Numbers up to 200, with their prime factors and how many factors they have. */
const BUILT = [[1, 1], [2, 1], [1, 2], [5], [6], [3, 1], [1, 3], [7], [1, 1, 1], [2, 2], [4, 1], [3, 2], [2, 3], [5, 1], [2, 1, 1], [1, 2, 1]].flatMap(es => [[2, 3, 5], [2, 5, 7], [3, 5, 7], [2, 7, 11]].map(ps => ({
  n: es.reduce((n, e, k) => n * ps[k] ** e, 1), as: es.map((e, k) => X(ps[k], e)).join(' × '), sum: es.length > 1 ? es.map(e => `(${e} + 1)`).join(' × ') : `${es[0]} + 1`, count: es.reduce((n, e) => n * (e + 1), 1),
}))).filter(({ n }, k, all) => n <= 200 && all.findIndex(b => b.n === n) === k);

/** 28 × 32, by way of 30 × 30. */
const middleSteps = (m: number, d: number, what = ''): Stop[] => [
  { say: `Find the middle first. ${m - d} and ${m + d} are both ${d} away from ${m}.`, line: `${m - d} × ${m + d}` },
  { say: `Square the middle number. ${m} × ${m} is ${c(m * m)}.`, line: `${m} × ${m} = <b>${c(m * m)}</b>` },
  { say: `Square the distance too. ${d} × ${d} is ${d * d}.`, line: `${d} × ${d} = <b>${d * d}</b>` },
  { say: `The answer is ${d * d} less than ${c(m * m)}.${what && ` So it is ${c(m * m - d * d)} ${what}.`}`, line: `${c(m * m)} − ${d * d} = <b>${c(m * m - d * d)}</b>` },
];
const middleSlips = (m: number, d: number): Miss => slips(m * m - d * d, [[m * m + d * d, `The answer is less than ${c(m * m)}, so subtract.`], [m * m, `That is ${m} × ${m}. Now subtract the distance squared.`], [m * m - d, 'Square the distance before you subtract it.'], [m * m - 2 * d, `${X(d, 2)} is ${d} × ${d}, not ${d} × 2.`]]);

// ---- Powers

/** From x³ · x⁴ to x⁷. */
const joinSteps = (v: Html | number, es: number[]): Stop[] => [
  { say: `An exponent counts how many times ${v} is multiplied. ${es.includes(1) ? `${v} alone counts once. ` : ''}Count them all.`, line: `<u>${es.map(e => pw(v, e)).join(' · ')}</u>` },
  { say: 'The base stays the same. Add the exponents.', line: `= <b>${X(v, `<u>${es.join(' + ')}</u>`)}</b>` },
  { say: `${es.join(' + ')} is ${es.reduce((p, q) => p + q)}.`, line: `= ${X(v, `<b>${es.reduce((p, q) => p + q)}</b>`)}` },
];
/** From x⁷ over x³ to x⁴. */
const cancelSteps = (v: Html | number, a: number, b: number): Stop[] => [
  { say: `The top has ${a} copies of ${v}, and the bottom has ${b}. Each one on the bottom cancels one on the top.`, line: `<u>${F(X(v, a), pw(v, b))}</u>` },
  { say: 'The base stays the same. Subtract the exponents.', line: `= <b>${X(v, `<u>${a} − ${b}</u>`)}</b>` },
  { say: `${a} − ${b} is ${a - b}.`, line: `= ${X(v, `<b>${a - b}</b>`)}` },
];
/** From (x²)³ to x⁶. */
const groupSteps = (v: Html | number, a: number, b: number): Stop[] => [
  { say: `The ${b} outside means ${b} groups of ${X(v, a)}. Each group has ${a} copies of ${v}.`, line: `<u>(${X(v, a)})<sup>${b}</sup></u>` },
  { say: 'Groups of the same size are counted by multiplying. So multiply the exponents.', line: `= <b>${X(v, `<u>${a} × ${b}</u>`)}</b>` },
  { say: `${a} × ${b} is ${a * b}.`, line: `= ${X(v, `<b>${a * b}</b>`)}` },
];
/** The same steps, and then what the power is worth. */
const andValue = (steps: Stop[], v: number, e: number): Stop[] => [
  ...steps.slice(0, -1), { ...steps[steps.length - 1], line: `= <u>${X(v, `<b>${e}</b>`)}</u>` },
  { say: e === 1 ? `${X(v, 1)} is one ${v} alone.` : v === 10 ? `${X(10, e)} is a 1 with ${e} zeros.` : `${X(v, e)} is ${copies(v, e)}. That is ${c(v ** e)}.`, line: `= <b>${c(v ** e)}</b>` },
];
/** The missing number in 3 + ? = 8, in the exponents. */
const missing = (first: Html, sum: Html, why: Html, line: Html, a: number): Stop[] => [{ say: first, line: sum }, { say: why, line: `? = <u>${line}</u>` }, { say: `The missing exponent is ${a}.`, line: `? = <b>${a}</b>` }];

/** From 2⁻³ to ⅛. */
const underOne = (b: number, e: number): Stop[] => [
  { say: 'The minus in the exponent means “one over”.', line: `<u>${X(b, `−${e}`)}</u>` },
  { say: `So put ${X(b, e)} under a 1. The minus is gone now.`, line: `= <b>${F(1, `<u>${X(b, e)}</u>`)}</b>` },
  { say: e === 1 ? `${X(b, 1)} is one ${b} alone.` : `${X(b, e)} is ${copies(b, e)}. That is ${c(b ** e)}.`, line: `= ${F(1, `<b>${c(b ** e)}</b>`)}` },
];
/** From (2x)³ to 8x³. */
const shareSteps = (b: number, e: number): Stop[] => [
  { say: `There are ${e} copies of ${b}${x}. Each copy brings one ${b} and one ${x}.`, line: `<u>(${b}${x})<sup>${e}</sup></u>` },
  { say: `So the ${b} gets the exponent, and the ${x} gets it too.`, line: `= <b><u>${X(b, e)}</u> · ${X(x, e)}</b>` },
  { say: `${X(b, e)} is ${copies(b, e)}. That is ${c(b ** e)}.`, line: `= <b>${c(b ** e)}</b> · ${X(x, e)}` },
];
const SHARED = [[2, 3], [3, 2], [5, 2], [2, 4], [4, 2], [3, 3], [10, 3], [6, 2], [7, 2], [10, 2], [2, 5], [4, 3], [5, 3], [9, 2]] as const;
const shareSlips = (b: number, e: number): Miss => slips(b ** e, [[b, `The ${b} gets the exponent too.`], [b * e, `${X(b, e)} is not ${b} × ${e}. It is ${copies(b, e)}.`]]);

// ---- Lines and points

/** y = 3x − 4 */
const equation = (m: number, b: number) => `${y} = ${m === 1 ? '' : m === -1 ? '−' : neg(m)}${x}${b ? ` ${sg(b)}` : ''}`;
/** Rise over run, from the left point to the right one. */
const slopeSteps = ([x1, y1]: Point, [x2, y2]: Point): Stop[] => {
  const run = x2 - x1, rise = y2 - y1, { a, show = neg(a) } = fr(rise, run), whole = Number.isInteger(a), k = gcd(rise, run);
  return [
    { say: `First find the run. ${x} goes from ${neg(x1)} to ${neg(x2)}.`, line: `run: ${neg(x2)} − ${par(x1)} = <b>${run}</b>` },
    { say: `Then find the rise. ${y} goes from ${neg(y1)} to ${neg(y2)}${rise < 0 ? ', so it goes down' : ''}.`, line: `rise: ${neg(y2)} − ${par(y1)} = <b>${neg(rise)}</b>` },
    whole ? { say: `Divide the rise by the run. Each step to the right goes ${rise < 0 ? 'down' : 'up'} ${Math.abs(a)}.`, line: `slope: ${neg(rise)} ÷ ${run} = <b>${neg(a)}</b>` }
      : { say: `Put the rise over the run.${k > 1 ? ` Both can be divided by ${k}.` : ` The slope is ${show}.`}`, line: `slope: ${rise < 0 ? '−' : ''}${F(Math.abs(rise), run)}${k > 1 ? ` = <b>${show}</b>` : ''}` },
  ];
};
const slopeSlips = (rise: number, run: number): Miss => slips(rise / run, [[run / rise, 'That is run over rise. Put the rise on top.'], [-rise / run, 'The number is right, but the sign is not. Does the line go up or down from left to right?'], [rise, 'That is the rise. Now divide it by the run.'], [run, 'That is the run. Divide the rise by it.']]);
const SLOPES = { up: 'It is positive', down: 'It is negative', flat: 'It is 0', steep: 'There is no number for it' } as const;

// ---- Right triangles

/** What p² + q² or p² − q² makes. */
const squareSteps = (first: Html, p: number, q: number, op: '+' | '−'): Stop[] => {
  const all = op === '+' ? p * p + q * q : p * p - q * q;
  return [
    { say: first, clear: true, line: `<u>${X(p, 2)}</u> ${op} ${X(q, 2)}` },
    { say: `${X(p, 2)} is ${p} × ${p}. That is ${c(p * p)}.`, line: `= <b>${c(p * p)}</b> ${op} <u>${X(q, 2)}</u>` },
    { say: `${X(q, 2)} is ${q} × ${q}. That is ${c(q * q)}.`, line: `= <u>${c(p * p)} ${op} <b>${c(q * q)}</b></u>` },
    { say: `${op === '+' ? 'Add them' : 'Subtract'}. That makes ${c(all)}.`, line: `= <b>${c(all)}</b>` },
  ];
};
/** The same, and its root. last: what the root is. */
const rootSteps = (first: Html, p: number, q: number, op: '+' | '−', last: Html): Stop[] => {
  const all = op === '+' ? p * p + q * q : p * p - q * q, r = Math.sqrt(all);
  return [...squareSteps(first, p, q, op), { say: `Which number times itself is ${c(all)}? It is ${r}. ${last}`, line: `√${c(all)} = <b>${r}</b>` }];
};
const hypSteps = (a: number, b: number, last = 'That is the hypotenuse.') => rootSteps('The longest side, the hypotenuse, is missing. Square the two legs and add.', a, b, '+', last);
const legSteps = (h: number, b: number, last = 'That is the other leg.') => rootSteps('The longest side, the hypotenuse, is known. Square it, and take the square of the leg away.', h, b, '−', last);
const hypSlips = (a: number, b: number, h: number, added = 'That is the two legs added. Square them first.'): Miss => [[a + b, added], [h * h, 'That is the hypotenuse squared. Now take the square root.'], [2 * a + 2 * b, 'Square means times itself, not times 2.']];
const legSlips = (a: number, b: number, h: number): Miss => slips(a, [[h - b, 'That is one side minus the other. Square them first.'], [a * a, 'That is the leg squared. Now take the square root.'], [h * h + b * b, `Do not add here. ${h} is the hypotenuse, so take ${X(b, 2)} away from ${X(h, 2)}.`]]);
/** The legs in any order, and the hypotenuse. */
function right(most = 4): [a: number, b: number, h: number] {
  const [a, b, h] = pick(TRIPLES.slice(0, 3)), k = h === 5 ? rnd(1, most) : 1, legs = shuffle([a * k, b * k]);
  return [legs[0], legs[1], h * k];
}
/** Two points that fit on plane(6), with whole numbers between them. */
function apart(): { p: Point; q: Point; across: number; up: number; far: number } {
  const [a, b, far] = pick([[3, 4, 5], [3, 4, 5], [6, 8, 10], [6, 8, 10], [5, 12, 13]]), [across, up] = shuffle([a, b]), down = pick([true, false]), x0 = rnd(-6, 6 - across), y0 = rnd(-6, 6 - up);
  return { p: [x0, down ? y0 + up : y0], q: [x0 + across, down ? y0 : y0 + up], across, up, far };
}
const gapSteps = ([x1, y1]: Point, [x2, y2]: Point): Stop[] => {
  const across = Math.abs(x2 - x1), up = Math.abs(y2 - y1);
  return [
    { say: `First find the gap across. ${x} goes from ${neg(x1)} to ${neg(x2)}.`, line: `across: ${neg(Math.max(x1, x2))} − ${par(Math.min(x1, x2))} = <b>${across}</b>` },
    { say: `Then find the gap ${y2 > y1 ? 'up' : 'down'}. ${y} goes from ${neg(y1)} to ${neg(y2)}.`, line: `${y2 > y1 ? 'up' : 'down'}: ${neg(Math.max(y1, y2))} − ${par(Math.min(y1, y2))} = <b>${up}</b>` },
    ...rootSteps('The two gaps are the short sides of a right triangle. Square both and add.', across, up, '+', 'That is the distance.'),
  ];
};
const gapSlips = (across: number, up: number, far: number): Miss => [[across + up, 'That is the two gaps added. Square them first.'], [far * far, 'That is the distance squared. Now take the square root.'], [2 * across + 2 * up, 'Square means times itself, not times 2.']];
/** What helps with side m of a right triangle that is k times one of the triples. */
function tripleHelp(T: number[], k: number, m: number): Required<Pick<NumberProblem, 'miss' | 'tip' | 'steps'>> {
  const s = T.map(side => side * k), name = T.join('-'), [u, v] = [0, 1, 2].filter(j => j !== m), [p, q, op] = m === 2 ? [T[0], T[1], '+'] as const : [T[2], T[1 - m], '−'] as const, squares = `${X(p, 2)} ${op} ${X(q, 2)} = ${p * p} ${op} ${q * q} = ${T[m] ** 2}. Which number times itself is ${T[m] ** 2}?${k > 1 ? ` Then multiply it by ${k}.` : ''}`;
  return {
    miss: slips(s[m], [[T[m], `That is the side in ${name}. Multiply it by ${k}.`], [m === 2 ? s[0] + s[1] : s[2] - s[1 - m], `${m === 2 ? 'Adding' : 'Subtracting'} the sides does not work. ${k > 1 ? `Divide them by ${k}, then square them` : 'Square them first'}: ${squares}`]]),
    tip: `${k > 1 ? `Divide both sides by ${k}. ` : ''}Which triple has ${T[u]} and ${T[v]}? If you forgot it: ${squares}`,
    steps: k === 1 ? rootSteps(`The triple with ${T[u]} and ${T[v]} is ${name}. To check it, square ${m === 2 ? 'the two short sides and add.' : 'the longest side, and take the square of the other one away.'}`, p, q, op, 'That is the missing side.') : [
      { say: `Both sides can be divided by ${k}. ${s[u]} ÷ ${k} is ${T[u]}.`, line: `${s[u]} ÷ ${k} = <b>${T[u]}</b>` },
      { say: `${s[v]} ÷ ${k} is ${T[v]}.`, line: `${s[v]} ÷ ${k} = <b>${T[v]}</b>` },
      { say: `The triple with ${T[u]} and ${T[v]} is ${name}. So the missing side is ${T[m]} there.`, line: `${X(T[0], 2)} + ${X(T[1], 2)} = ${X(T[2], 2)}` },
      { say: `Here every side is ${k} times as long.`, line: `${T[m]} × ${k} = <b>${s[m]}</b>` },
    ],
  };
}

// ---- Angles

const thirdSlips = (a: number, b: number): Miss => slips(180 - a - b, [[360 - a - b, 'A triangle has 180°, not 360°.'], [a + b, 'That is the two angles together. Now take that away from 180°.'], [180 - a, `You took away ${a}°. Take away ${b}° too.`], [180 - b, `You took away ${b}°. Take away ${a}° too.`]]);
const thirdSteps = (a: number, b: number): Stop[] => [
  { say: 'The three angles make 180° together. First add the two that you know.', line: `${a}° + ${b}° = <b>${a + b}°</b>` },
  { say: `The third angle is what is left of 180°.`, line: `180° − ${a + b}° = <b>${180 - a - b}°</b>` },
];

/** Two angles of a triangle, and the third one, which touches the angle outside. */
function outer(): [far: number, top: number, touching: number] {
  let a: number, b: number; do { a = rnd(32, 80); b = rnd(32, 85); } while (a + b < 75 || a + b > 135 || a + b === 90);
  return [a, b, 180 - a - b];
}
/** A triangle with one angle outside. The angle that touches it has a label only when it is given one. */
const withOutside = (left: Size, touching: Size, top: Size, outside: Size) => angles(left, touching, top, outside).replace(' Right: .', '');
const outsideSlips = (a: number, b: number): Miss => slips(a + b, [[180 - a - b, 'That is the inside angle next to it. The one outside is as big as the two angles that it does not touch, together.'], [360 - a - b, 'Add the two angles. They are the ones that do not touch the angle outside.'], [180 - a, `You used only the ${a}° angle. Add the two angles that do not touch the one outside.`], [180 - b, `You used only the ${b}° angle. Add the two angles that do not touch the one outside.`]]);

/** The angles of a four-sided shape without a corner that goes inward. */
function fourAngles(): number[] { let A: number[]; do { A = [rnd(60, 125), rnd(60, 125), rnd(60, 125)]; A.push(360 - A[0] - A[1] - A[2]); } while (A[3] < 55 || A[3] > 130); return A; }
const fourthSlips = (a: number, b: number, d: number): Miss => slips(360 - a - b - d, [[a + b + d, 'That is the three angles together. Take it away from 360°.'], [360 - a - b, `Take away ${d}° too.`], [360 - a - d, `Take away ${b}° too.`], [360 - b - d, `Take away ${a}° too.`]]);
const fourthSteps = (a: number, b: number, d: number): Stop[] => [
  { say: 'The four angles make 360° together. Add the ones that you know. Start with two.', line: `${a}° + ${b}° = <b>${a + b}°</b>` },
  { say: 'Add the third one.', line: `${a + b}° + ${d}° = <b>${a + b + d}°</b>` },
  { say: 'The fourth angle is what is left of 360°.', line: `360° − ${a + b + d}° = <b>${360 - a - b - d}°</b>` },
];

type Spot = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
const SPOTS: Spot[] = [1, 2, 3, 4, 5, 6, 7, 8];
/** How big the angle in spot k is, when the line leans a degrees. */
const inSpot = (a: number, k: number) => k % 2 ? a : 180 - a;
/** Two angles at different crossings, and how far apart their spots are: 0 is the same spot, 2 is across from it, and 1 and 3 are next to it. */
function twoSpots(apart: number[]): { p: Spot; q: Spot; apart: number } {
  const p = pick(SPOTS), far = pick(apart), base = p < 5 ? 5 : 1;
  return { p, q: SPOTS[base - 1 + (p - 1 + far) % 4], apart: far };
}
/** From an angle of v degrees to the one marked ? at the other crossing. */
const crossSteps = (v: number, apart: number): Stop[] => [
  { say: `The lines are parallel, so both crossings look the same. The angle in the same spot at the other crossing is ${v}° too.${apart ? '' : ' That is the one marked ?.'}`, line: `${apart ? 'same spot' : '?'} = <b>${v}°</b>` },
  ...(apart === 0 ? [] : apart === 2 ? [{ say: 'The angle marked ? is across from that one. Two angles across from each other are equal.', line: `? = <b>${v}°</b>` }] : [{ say: 'The angle marked ? is next to that one, on a straight line. They make 180° together.', line: `180° − ${v}° = <b>${180 - v}°</b>` }]),
];

/** A four-sided shape, drawn from its angles. They go around it, starting at the bottom left. */
function quadrilateral(all: Size[]) {
  const size = all.map(s => Array.isArray(s) ? s[0] : s), label = all.map(s => Array.isArray(s) ? s[1] : `${s}°`);
  // Each side goes on from the one before it. The first is 1 long, and the last two have to be as long as it takes to come back.
  const ways = [0, 180 - size[1], 360 - size[1] - size[2], 180 + size[0]], [ab, bc, cd, da] = ways.map(d => polar(0, 0, 1, d)), det = cd[0] * da[1] - cd[1] * da[0];
  const sides = [.6, .7, .8, .9, 1, 1.1, 1.2, 1.35].map(s => { const u = -ab[0] - s * bc[0], v = -ab[1] - s * bc[1]; return [s, (u * da[1] - v * da[0]) / det, (cd[0] * v - cd[1] * u) / det]; });
  const even = (s: number[]) => Math.min(1, ...s) / Math.max(1, ...s), [s, t] = sides.reduce((best, now) => even(now) > even(best) ? now : best);
  const raw: Point[] = [[0, 0], ab]; for (const [way, long] of [[bc, s], [cd, t]] as const) { const [u, v] = raw[raw.length - 1]; raw.push([u + long * way[0], v + long * way[1]]); }
  const [xs, ys] = [0, 1].map(k => raw.map(p => p[k])), [left, top] = [xs, ys].map(n => Math.min(...n)), wide = Math.max(...xs) - left, tall = Math.max(...ys) - top, k = Math.min(250 / wide, 170 / tall), corners = raw.map(([u, v]): Point => [160 + k * (u - left - wide / 2), 14 + k * (v - top)]);
  return `<svg class="les wk" viewBox="0 0 320 ${px(k * tall + 28)}" role="img" aria-label="A shape with four sides. Its angles, going around: ${label.map(s => s === '?' ? 'unknown' : s).join(', ')}.">${shape(corners, 'k0')}${corners.map(([u, v], at) => { const [lx, ly] = polar(u, v, size[at] < 60 ? 46 : 42, ways[at] + size[at] / 2), asked = label[at] === '?'; return arc(u, v, 22, ways[at], ways[at] + size[at], asked ? 'w2' : 'w1') + say(lx, ly + 6, label[at], asked ? 'sm t2' : 'sm'); }).join('')}</svg>`;
}

// ---- Solids

/** The circle at the bottom, and then the height. */
const canSteps = (r: number, h: number, last = 'That is the volume.'): Stop[] => [
  { say: `First find the circle at the bottom. Its area is π × radius × radius.`, line: `π × ${r} × ${r} = <b>${r * r}π</b>` },
  { say: `The height is ${h}. Multiply the circle by it. ${last}`, line: `${r * r}π × ${h} = <b>${c(r * r * h)}π</b>` },
];
const canSlips = (r: number, h: number): Miss => slips(r * r * h, [[2 * r * h, `${X(r, 2)} is ${r} × ${r}, not ${r} × 2.`], [r * h, 'Square the radius first.'], [4 * r * r * h, `You used the whole width, ${2 * r}. The radius is half of it.`], [r * r, 'That is the circle at the bottom. Now multiply it by the height.'], [r * r * h / 3, 'Taking a third is for a cone.']]);
const half = (d: number): Stop => ({ say: 'The width goes all the way across. The radius is half of it.', line: `${d} ÷ 2 = <b>${d / 2}</b>` });
const coneSteps = (r: number, h: number, last = 'A cone is a third of the can around it.'): Stop[] => [
  { say: 'Think of a can with the same circle and the same height. First find the circle.', line: `π × ${r} × ${r} = <b>${r * r}π</b>` },
  { say: `Multiply by the height, ${h}. That is what the can holds.`, line: `${r * r}π × ${h} = <b>${r * r * h}π</b>` },
  { say: last, line: `${r * r * h}π ÷ 3 = <b>${r * r * h / 3}π</b>` },
];
const coneSlips = (r: number, h: number): Miss => slips(r * r * h / 3, [[r * r * h, 'That is the whole can. The cone is a third of it.'], [r * r * h / 2, 'A cone is a third of the can, not half.'], [r * h / 3, 'Square the radius first.'], [2 * r * h / 3, `${X(r, 2)} is ${r} × ${r}, not ${r} × 2.`]]);
const ballOf = (r: number) => 4 * r ** 3 / 3;
const ballSteps = (r: number, last = ''): Stop[] => [
  { say: `First find the radius cubed. Start with ${r} × ${r}.`, line: `${r} × ${r} = <b>${r * r}</b>` },
  { say: `Multiply by ${r} once more.`, line: `${r * r} × ${r} = <b>${c(r ** 3)}</b>` },
  { say: `Now times ${F(4, 3)}. First multiply by 4.`, line: `${c(r ** 3)} × 4 = <b>${c(4 * r ** 3)}</b>` },
  { say: `Then divide by 3. With π, the volume is ${c(ballOf(r))}π.${last}`, line: `${c(4 * r ** 3)} ÷ 3 = <b>${c(ballOf(r))}</b>` },
];
const ballSlips = (r: number): Miss => slips(ballOf(r), [[r ** 3, `That is the radius cubed. Now multiply it by ${F(4, 3)}.`], [4 * r ** 3, 'You multiplied by 4. Now divide by 3.'], [ballOf(2 * r), `You used the whole width, ${2 * r}. The radius is half of it.`], [4 * r * r / 3, `Volume has three directions. Use ${r} × ${r} × ${r}.`], [r ** 3 / 3, 'You divided by 3. Multiply by 4 too.'], [4 * r, `${X(r, 3)} is ${r} × ${r} × ${r}, not ${r} × 3.`]]);
/** Two circles and the side of a can, or one circle when it is open. */
const skinSteps = (r: number, h: number, circles: 1 | 2, last = 'That is the surface area.'): Stop[] => [
  { say: 'First find one circle. Its area is π × radius × radius.', line: `π × ${r} × ${r} = <b>${r * r}π</b>` },
  ...(circles === 2 ? [{ say: 'There are two circles, one on top and one below.', line: `2 × ${r * r}π = <b>${2 * r * r}π</b>` }] : []),
  { say: 'The side unrolls into a rectangle. It is as wide as the way around the circle, and that is 2 × π × radius.', line: `2 × π × ${r} = <b>${2 * r}π</b>` },
  { say: `The rectangle is ${h} high. Multiply its width by its height.`, line: `${2 * r}π × ${h} = <b>${2 * r * h}π</b>` },
  { say: `Add ${circles === 2 ? 'the two circles' : 'the circle'} and the side. ${last}`, line: `${circles * r * r}π + ${2 * r * h}π = <b>${circles * r * r + 2 * r * h}π</b>` },
];
const skinSlips = (r: number, h: number): Miss => slips(2 * r * r + 2 * r * h, [[2 * r * h, 'That is only the side. Add the two circles.'], [2 * r * r, 'That is only the two circles. Add the side.'], [r * r * h, 'That is the volume. The surface area is the outside.'], [r * r + 2 * r * h, 'There are two circles, one on top and one below.'], [2 * r * r + r * h, 'The side unrolls into a rectangle. It is as wide as the circumference, 2πr.'], [8 * r * r + 4 * r * h, `You used the whole width, ${2 * r}. The radius is half of it.`]]);
/** A radius and a height for which no mistake gives the right surface area. */
function canSize(): [r: number, h: number] { let r: number, h: number; do { r = rnd(3, 8); h = rnd(2, 12); } while (h === 2 || h === r || h === 2 * r || r === 2 * h); return [r, h]; }

// ---- Scientific notation

/** 45,000 as 4.5 × 10⁴, one place at a time. */
const sciSteps = (n: string, m: number, e: number): Stop[] => [
  { say: `The first number has to be at least 1 and less than 10. So the point goes behind the ${`${m}`[0]}.`, line: `${m}` },
  { say: `The point moves ${Math.abs(e)} places to the ${e > 0 ? 'left' : 'right'}. Each place ${e > 0 ? 'divides' : 'multiplies'} by 10.`, line: e > 0 ? `${n} ÷ ${c(10 ** e)} = <b>${m}</b>` : `${n} × ${c(10 ** -e)} = <b>${m}</b>` },
  { say: e > 0 ? `To get back, multiply ${m} by 10, ${e} times. So the exponent is ${e}.` : `The number is less than 1, so the exponent is negative. It is −${-e}.`, line: `${n} = ${m} × <b>${X(10, neg(e))}</b>` },
];
/** A number written out: 0.0045 for 4.5 and −3. */
const written = (m: number, e: number) => e < 0 ? (m / 10 ** -e).toFixed(-e + (m % 1 ? `${m}`.length - 2 : 0)) : c(Math.round(m * 10 ** e));

// ---- Cubes

const cubeSteps = (n: number): Stop[] => [
  { say: `${X(n, 3)} means that ${n} is used 3 times: ${copies(n, 3)}. Start with the first two.`, line: `${n} × ${n} = <b>${n * n}</b>` },
  { say: `Multiply by ${n} once more.`, line: `${n * n} × ${n} = <b>${c(n ** 3)}</b>` },
];
const CUBES = [1, 2, 3, 4, 5, 10];

export const GRADE8: Record<string, Make[]> = {
  prime: [
    () => {
      let p: number; do p = rnd(50, 168); while (!isPrime(p));
      const up = stopAt(p), tried = primesBelow(up), no: Record<string, Html> = {};
      while (Object.keys(no).length < 3) { const y = pick([7, 11, 13, 7, 3]), z = pick([7, 11, 13, 17, 19, 23]); if (y * z > 48 && y * z < 170) no[y * z] = `${y * z} is ${Math.min(y, z)} × ${Math.max(y, z)}, so it is not prime.`; }
      return {
        q: 'Which number is prime?', ...one(p, Object.keys(no)), no,
        how: `${up} × ${up} = ${up * up}, too big. So try the primes below ${up}: ${list(tried)}. None of them divides ${p}.`,
        steps: [stopStep(p), ...tried.map(k => tryPrime(p, k)), { say: `Every prime below ${up} leaves something over. So ${p} is prime.`, line: `${p} = 1 × ${p}` }],
      };
    },
    () => {
      const y = pick([3, 7, 7, 11, 13]), z = pick([7, 11, 13, 17, 19, 23].filter(k => k >= y && k * y > 40)), n = y * z;
      return {
        q: `What is the smallest number above 1 that goes into ${n} with nothing left over?`, a: y,
        miss: slips(y, [[z, `${z} goes into ${n} too. But look at its partner: ${z} × ? = ${n}.`], [1, 'Look for a number above 1.'], [n, `${n} goes into itself, but there is a smaller one.`]]),
        tip: 'Try the primes in order: 2, 3, 5, 7 and so on.',
        how: `${y} × ${z} = ${n}, and no smaller prime goes into ${n}.`,
        steps: [...primesBelow(y).map(k => tryPrime(n, k)), { say: `Try ${y}. ${y} × ${z} is ${n}, and nothing is left over. So the smallest one is ${y}.`, line: `${n} = <b>${y}</b> × ${z}` }],
      };
    },
    () => {
      let n: number; do n = rnd(50, 360); while (!isPrime(n));
      const below = primesBelow(stopAt(n)), last = below[below.length - 1], next = [11, 13, 17, 19, 23][below.length - 4], root = stopAt(n) - 1;
      return {
        q: `You want to know if ${n} is prime. What is the biggest prime that you have to try?`, a: last,
        miss: slips(last, [[next, `${next} × ${next} is ${next * next}. That is more than ${n}, so you can stop before ${next}.`], [below[below.length - 2], `${below[below.length - 2]} × ${below[below.length - 2]} is only ${below[below.length - 2] ** 2}. That is still below ${n}, so try the next prime too.`], [root, `You stopped in the right place, but ${root} is not a prime. Which prime comes before it?`]]),
        tip: `Multiply primes by themselves: 5 × 5, 7 × 7, 11 × 11. Stop before you get more than ${n}.`,
        how: `${last} × ${last} = ${last * last}, and that is below ${n}. ${next} × ${next} = ${next * next}, and that is too big.`,
        steps: [
          { say: `Two numbers that multiply to ${n} cannot both be big. So multiply primes by themselves, until you get more than ${n}.`, line: `${below[below.length - 2]} × ${below[below.length - 2]} = <b>${below[below.length - 2] ** 2}</b>` },
          { say: `${below[below.length - 2] ** 2} is below ${n}. Go on with the next prime, ${last}.`, line: `${last} × ${last} = <b>${last * last}</b>` },
          { say: `${last * last} is below ${n} too, but ${next} × ${next} is more. So the biggest prime to try is ${last}.`, line: `${next} × ${next} = <b>${next * next}</b>` },
        ],
      };
    },
    () => ({
      kind: 'all', q: 'Which numbers are prime?', how: 'A prime has exactly two factors: 1 and itself.',
      ...sift(
        [[`2`, '2 is prime. Only 1 and 2 go into it. It is the only even prime.', '2 = 1 × 2'], ...[11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97].map((n): Option => [`${n}`, `Try ${list(primesBelow(stopAt(n)))}. None of them goes into ${n}.`, `${n} = 1 × ${n}`])],
        [['1', 'A prime has exactly two factors. 1 has only one, and that is 1.', '1 = 1 × 1'], ...[[3, 9], [3, 11], [3, 13], [3, 17], [3, 19], [3, 29], [5, 7], [5, 13], [7, 7], [7, 11], [7, 13], [7, 17], [11, 11], [11, 13]].map(([y, z]): Option => [`${y * z}`, `${y} goes into ${y * z}, so it is not prime.`, `${y * z} = ${y} × ${z}`])],
      ),
    }),
    () => {
      const early = pick([true, false]), y = early ? 7 : pick([3, 7]), z = pick(early ? [7, 11, 13, 17, 19, 23] : [17, 19, 23, 29]), n = y * z, tried = primesBelow(stopAt(n));
      const [tries, a, why] = early ? ['Try only 2, 3 and 5', 1, `7 × 7 is 49. That is not more than ${n}, so you have to try 7 too. And 7 goes into ${n}.`] as const : [`Try ${list(tried)}`, 2, `${y} goes into ${n}. ${y} × ${z} is ${n}.`] as const;
      return {
        kind: 'mistake', q: WHICH, lines: [`Is ${n} prime?`, tries, `None of them goes into ${n}`, `So ${n} is prime`], a, why,
        how: `${y} × ${z} = ${n}, so ${n} is not prime.`,
        steps: [stopStep(n), ...primesBelow(y).map(k => tryPrime(n, k)), { say: `Try ${y}. ${y} × ${z} is ${n}, and nothing is left over. So ${n} is not prime.`, line: `${n} = <b>${y}</b> × ${z}` }],
      };
    },
  ],
  nfactors: [
    () => {
      const [p, q] = pick([[2, 3], [2, 5], [3, 5], [2, 7]]);
      let a: number, b: number; do { a = rnd(1, 4); b = rnd(1, 3); } while (a * b === a + b + 2);   /* two mistakes would give the same answer */
      const all = (a + 1) * (b + 1);
      return {
        q: `How many factors does ${X(p, a)} × ${X(q, b)} have?`, a: all,
        miss: slips(all, [[a * b, 'Add 1 to each exponent first. A prime can also be used zero times.'], [a + b + 2, `You added ${a + 1} and ${b + 1}. Multiply them instead.`], [a + b, 'Add 1 to each exponent, then multiply.']]),
        tip: `How many copies of ${p} can a factor use? Any number from 0 to ${a}. Count these choices first.`,
        how: `(${a} + 1) × (${b} + 1) = ${a + 1} × ${b + 1} = ${all}.`,
        steps: countSteps(p, a, q, b),
      };
    },
    () => {
      const [p, a, q, b] = pick([[2, 2, 3, 1], [2, 1, 3, 2], [2, 2, 5, 1], [2, 3, 3, 1], [2, 2, 7, 1], [2, 2, 3, 2], [2, 3, 5, 1], [3, 2, 5, 1], [2, 1, 5, 2], [2, 1, 3, 3], [2, 3, 7, 1], [3, 2, 7, 1], [3, 1, 5, 2], [2, 1, 7, 2], [2, 2, 5, 2]]), n = p ** a * q ** b, all = (a + 1) * (b + 1), primes = [...Array<number>(a).fill(p), ...Array<number>(b).fill(q)].slice(0, -1);
      let left = n;
      return {
        q: `How many factors does ${n} have?`, a: all,
        miss: slips(all, [[all - 2, `Did you count 1 and ${n} too? Both are factors.`], [all - 1, `One is missing. Did you count 1 and ${n}?`], [a * b, 'Add 1 to each exponent first. A prime can also be used zero times.'], [a + b, `That is how many primes make ${n}. Count all its factors.`]]),
        tip: `Write ${n} with its prime factors first.`,
        how: `${n} = ${X(p, a)} × ${X(q, b)}. (${a} + 1) × (${b} + 1) = ${all}.`,
        steps: [
          ...primes.map((k, at): Stop => { const from = left; left /= k; return { say: at === 0 ? `First find the primes in ${n}. Start with ${k}.` : `${k} goes into ${from}${k === primes[at - 1] ? ' again' : ''}.${left === q ? ` ${q} is left, and that is a prime.` : ''}`, line: `${from} ÷ ${k} = <b>${left}</b>` }; }),
          { say: 'Write it with exponents. An exponent tells how many times a prime is used.', line: `${n} = ${X(p, a)} × ${X(q, b)}` },
          ...countSteps(p, a, q, b),
        ],
      };
    },
    () => {
      const [p, q] = pick([[2, 3], [2, 5], [3, 5], [5, 7]]), a = rnd(1, 6), b = rnd(1, 3), all = (a + 1) * (b + 1);
      return {
        q: `${X(p, '?')} × ${X(q, b)} has ${all} factors. What is the missing exponent?`, a,
        miss: slips(a, [[a + 1, `That is how many choices there are for the ${p}s. The exponent is 1 less.`], [all / b, `You divided ${all} by ${b}. First add 1 to the exponent ${b}.`], [all / b - 1, `You divided ${all} by ${b}. First add 1 to the exponent ${b}.`]]),
        tip: `Go back. ${all} is (? + 1) × (${b} + 1).`,
        how: `${b} + 1 = ${b + 1}, and ${all} ÷ ${b + 1} = ${a + 1}. The exponent is 1 less than ${a + 1}, so it is ${a}.`,
        steps: [
          { say: `Add 1 to each exponent and multiply. That has to make ${all}.`, line: `(? + 1) × <u>(${b} + 1)</u> = ${all}` },
          { say: `${b} + 1 is ${b + 1}.`, line: `(? + 1) × <b>${b + 1}</b> = ${all}` },
          { say: `Go back from ${all}. Divide it by ${b + 1}.`, line: `? + 1 = <u>${all} ÷ ${b + 1}</u>` },
          { say: `${all} ÷ ${b + 1} is ${a + 1}.`, line: `? + 1 = <b>${a + 1}</b>` },
          { say: `Take the 1 away again. The missing exponent is ${a}.`, line: `? = <b>${a}</b>` },
        ],
      };
    },
    () => {
      const n = pick([6, 8, 12]), option = (b: typeof BUILT[number]): Option => [`${b.n}`, `${b.n} is ${b.as}. Add 1 to each exponent, and you get ${b.count} factors.`, `${b.sum} = <b>${b.count}</b>`];
      return { kind: 'all', q: `Which numbers have exactly ${n} factors?`, how: 'Write each number with its prime factors. Add 1 to each exponent, then multiply.', ...sift(BUILT.filter(b => b.count === n).map(option), BUILT.filter(b => b.count !== n).map(option)) };
    },
    () => {
      const [p, a, q, b] = pick([[2, 3, 3, 2], [2, 3, 3, 1], [2, 2, 5, 1], [2, 4, 3, 1], [2, 2, 7, 1], [2, 3, 5, 1], [2, 4, 5, 1], [3, 3, 5, 1], [2, 5, 3, 1]]), n = p ** a * q ** b, first = `${n} = ${X(p, a)} × ${X(q, b)}`;
      const [lines, at, why]: Slip = pick<Slip>([
        [[first, `${a} × ${b}`, `${a * b} factors`], 1, 'Add 1 to each exponent before you multiply. A prime can also be used zero times.'],
        [[first, `${a} + 1 = ${a + 1} and ${b} + 1 = ${b + 1}`, `${a + 1} + ${b + 1}`, `${a + b + 2} factors`], 2, `Multiply the choices. Each choice for the ${p}s goes with each choice for the ${q}s.`],
        [[first, `(${a} + 1) × ${b}`, `${a + 1} × ${b}`, `${(a + 1) * b} factors`], 1, `Both exponents get 1 more. There are ${b + 1} choices for the ${q}s too.`],
      ]);
      return { kind: 'mistake', q: `Someone counts the factors of ${n}. ${WHICH}`, lines, a: at, why, how: `(${a} + 1) × (${b} + 1) = ${(a + 1) * (b + 1)}.`, steps: countSteps(p, a, q, b) };
    },
  ],
  nbrs: [
    () => {
      let m: number, d: number; do { m = 10 * rnd(2, 10); d = rnd(1, 4); } while (m === 100 && d === 1);   // 99 has a trick of its own
      return {
        q: `${m - d} × ${m + d} = ?`, a: m * m - d * d,
        miss: middleSlips(m, d),
        tip: `Count up from ${m - d} and down from ${m + d} until you meet. That is the middle number. Square it first.`,
        how: `The middle is ${m} and the distance is ${d}. ${m} × ${m} = ${c(m * m)}, and ${d} × ${d} = ${d * d}. ${c(m * m)} − ${d * d} = ${c(m * m - d * d)}.`,
        steps: middleSteps(m, d),
      };
    },
    () => {
      const m = 10 * rnd(2, 9), d = rnd(1, 6), low = pick([true, false]), [known, a] = low ? [m - d, m + d] : [m + d, m - d];
      return {
        q: `${low ? `${known} × ?` : `? × ${known}`} = ${X(m, 2)} − ${X(d, 2)}`, a,
        miss: slips(a, [[m, `${m} is the middle. The two numbers are ${d} away from it, one on each side.`], [known, `The two numbers are on different sides of ${m}.`], [d, `${d} is the distance from the middle.`]]),
        tip: `${m} is the middle number. How far is ${known} from it?`,
        how: `The middle is ${m}, and ${known} is ${d} ${low ? 'below' : 'above'} it. The other number is ${d} ${low ? 'above' : 'below'} it: ${a}.`,
        steps: [
          { say: `The big square tells the middle number, ${m}. The small one tells the distance, ${d}.`, line: `${low ? `${known} × ?` : `? × ${known}`} = ${X(m, 2)} − ${X(d, 2)}` },
          { say: `One number is ${d} ${low ? 'below' : 'above'} the middle. That is ${known}.`, line: `${m} ${low ? '−' : '+'} ${d} = <b>${known}</b>` },
          { say: `The other one is ${d} ${low ? 'above' : 'below'} the middle.`, line: `${m} ${low ? '+' : '−'} ${d} = <b>${a}</b>` },
        ],
      };
    },
    () => {
      const m = 10 * rnd(2, 6), d = rnd(1, 4), [p, q] = shuffle([m - d, m + d]);
      const [story, what] = pick([[`A hall has ${p} rows with ${q} seats in each. How many seats are there?`, 'seats'], [`A floor is ${p} tiles long and ${q} tiles wide. How many tiles are there?`, 'tiles'], [`A printer makes ${p} pages in one minute. How many pages does it make in ${q} minutes?`, 'pages'], [`A shop gets ${p} boxes with ${q} pens in each. How many pens is that?`, 'pens']]);
      return {
        q: story, a: m * m - d * d, unit: what,
        miss: middleSlips(m, d),
        tip: `${p} and ${q} are the same distance from ${m}. Square ${m} first.`,
        how: `The middle of ${p} and ${q} is ${m}, and the distance is ${d}. ${c(m * m)} − ${d * d} = ${c(m * m - d * d)}.`,
        steps: middleSteps(m, d, what),
      };
    },
    () => {
      const m = 10 * rnd(2, 9), d = rnd(3, 6), mm = c(m * m), first = `${m - d} × ${m + d}`;
      const [lines, a, why]: Slip = pick<Slip>([
        [[first, `= ${X(m, 2)} + ${X(d, 2)}`, `= ${mm} + ${d * d}`, `= ${c(m * m + d * d)}`], 1, `The answer is less than ${m} × ${m}. So subtract the distance squared.`],
        [[first, `= ${X(m, 2)} − ${X(d, 2)}`, `= ${mm} − ${2 * d}`, `= ${c(m * m - 2 * d)}`], 2, `${X(d, 2)} is ${d} × ${d}. That is ${d * d}, not ${2 * d}.`],
        [[first, `= ${X(m, 2)} − ${X(d, 2)}`, `= ${m * m / 10} − ${d * d}`, `= ${neg(m * m / 10 - d * d)}`], 2, `${m} × ${m} is ${mm}. Multiply ${m / 10} × ${m / 10}, then write two zeros.`],
        [[first, `= ${X(m, 2)} − ${d}`, `= ${mm} − ${d}`, `= ${c(m * m - d)}`], 1, `Square the distance too. Take away ${X(d, 2)}, not ${d}.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `${m} × ${m} = ${mm}, and ${d} × ${d} = ${d * d}. ${mm} − ${d * d} = ${c(m * m - d * d)}.`, steps: middleSteps(m, d) };
    },
  ],
  eprod: [
    () => {
      const v = pick([x, y, 2, 5]), a = rnd(2, 9), b = rnd(2, 9);
      return {
        q: `${X(v, a)} · ${X(v, b)} = ${X(v, '?')}`, a: a + b,
        miss: slips(a + b, [[a * b, `The exponent counts how many times you multiply by ${v}. First ${a} times, then ${b} more. How many is that?`], [Math.abs(a - b), 'Subtracting is for dividing powers. Here you multiply.']]),
        tip: `There are ${a} copies of ${v}, and then ${b} more. Count them all.`,
        how: `${a} + ${b} = ${a + b}.`,
        steps: joinSteps(v, [a, b]),
      };
    },
    () => {
      const [v, a, b] = pick([[2, 2, 2], [2, 3, 2], [2, 1, 4], [2, 3, 3], [2, 2, 4], [2, 1, 5], [3, 2, 2], [3, 1, 3], [4, 1, 2], [5, 1, 2], [10, 1, 2], [10, 2, 2], [10, 3, 2], [10, 2, 4]]), e = a + b, [p, q] = shuffle([a, b]);
      return {
        q: `${pw(v, p)} · ${pw(v, q)} = ?`, a: v ** e,
        miss: slips(v ** e, [[(v * v) ** e, `You multiplied the bases too. The base stays ${v}.`], a === 1 ? [v ** b, `The ${v} alone counts too. It is ${X(v, 1)}.`] : [v ** (a * b), `You multiplied the exponents. ${a} copies and ${b} more make ${e} copies.`], [v * e, `${X(v, e)} is ${copies(v, e)}, not ${v} × ${e}.`], [e, 'That is the new exponent. Now find what the power is worth.']]),
        tip: `Write it as one power of ${v} first.`,
        how: `${p} + ${q} = ${e}, so it is ${X(v, e)}. That is ${c(v ** e)}.`,
        steps: andValue(joinSteps(v, [p, q]), v, e),
      };
    },
    () => {
      const v = pick([x, y, i('n'), 3, 10]), b = rnd(2, 9), a = rnd(2, 9), s = a + b, front = pick([true, false]);
      return {
        q: `${front ? `${X(v, '?')} · ${X(v, b)}` : `${X(v, b)} · ${X(v, '?')}`} = ${X(v, s)}<small>What is the missing exponent?</small>`, a,
        miss: slips(a, [[s + b, `The answer has ${s} copies of ${v} in all, and ${b} of them are known. How many are missing?`], ...(s % b ? [] : [[s / b, `The exponents are added, not multiplied. Which number and ${b} make ${s}?`]] satisfies Miss)]),
        tip: `${b} copies of ${v} are there. How many more make ${s}?`,
        how: `${a} + ${b} = ${s}, so the missing exponent is ${a}.`,
        steps: missing(`The base is the same, so the exponents add up to ${s}.`, front ? `? + ${b} = ${s}` : `${b} + ? = ${s}`, `Take the ${b} away from ${s}.`, `${s} − ${b}`, a),
      };
    },
    () => {
      const [v, a, b] = pick([[2, 3, 2], [2, 2, 3], [2, 4, 2], [3, 2, 3], [10, 2, 3], [10, 3, 2]]), e = a + b, k = rnd(3, 7), n = rnd(2, 6), first = `${X(v, a)} · ${X(v, b)}`;
      const [lines, at, why, steps]: Worked = pick<Worked>([
        [[first, `= ${X(v, `${a} × ${b}`)}`, `= ${X(v, a * b)}`, `= ${c(v ** (a * b))}`], 1, `Add the exponents. ${a} copies of ${v} and ${b} more make ${e} copies.`, andValue(joinSteps(v, [a, b]), v, e)],
        [[first, `= ${X(v * v, `${a} + ${b}`)}`, `= ${X(v * v, e)}`], 1, `The base stays ${v}. Only the exponents are added.`, andValue(joinSteps(v, [a, b]), v, e)],
        [[first, `= ${X(v, `${a} + ${b}`)}`, `= ${X(v, e)}`, `= ${v * e}`], 3, `${X(v, e)} is ${copies(v, e)}. That is ${c(v ** e)}, not ${v} × ${e}.`, andValue(joinSteps(v, [a, b]), v, e)],
        [[`${X(x, k)} · ${x} · ${X(x, n)}`, `= ${X(x, `${k} + 0 + ${n}`)}`, `= ${X(x, k + n)}`], 1, `${x} alone is ${X(x, 1)}. It counts once, so add 1 for it.`, joinSteps(x, [k, 1, n])],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a: at, why, how: 'The base stays the same, and the exponents are added. A base alone counts once.', steps };
    },
    () => {
      const n = pick([6, 8, 10, 12]), h = n / 2, k = rnd(2, h - 1), made = (es: number[], why: Html): Option => { const ex = es.map(e => pw(x, e)).join(' · '), s = es.reduce((p, q) => p + q); return [ex, `${why} ${es.join(' + ')} is ${s}.`, `${ex} = ${X(x, s)}`]; };
      return {
        kind: 'all', q: `Which are equal to ${X(x, n)}?`, how: `When powers of ${x} are multiplied, their exponents are added. ${x} alone counts once.`,
        ...sift(
          [made([k, n - k], 'Add the exponents.'), made([1, n - 1], `${x} alone counts once.`), made([h, h], 'Add the exponents.'), made([2, 1, n - 3], `Add all three. ${x} alone counts once.`)],
          [made([2, h], 'Add the exponents. Do not multiply them.'), made([n, 1], `${x} alone counts once.`), [`${X(x, h)} + ${X(x, h)}`, `This is a sum of two equal things. It is 2 times ${X(x, h)}.`, `${X(x, h)} + ${X(x, h)} = 2${X(x, h)}`], made([n - 2, 1], `${x} alone counts once.`)],
        ),
      };
    },
  ],
  equot: [
    () => {
      const v = pick([x, i('n'), 3, 10]), b = rnd(2, 7), a = b + rnd(1, 7);
      return {
        q: `${F(X(v, a), X(v, b))} = ${X(v, '?')}`, a: a - b,
        miss: slips(a - b, [[a / b, `Each ${v} on the bottom cancels one on top, so subtract.`], [a + b, 'Adding is for multiplying powers. Here you divide.'], [b - a, `Start with the exponent on top, ${a}.`]]),
        tip: `Each ${v} on the bottom cancels one on the top. How many are left on top?`,
        how: `${a} − ${b} = ${a - b}.`,
        steps: cancelSteps(v, a, b),
      };
    },
    () => {
      const [v, e] = pick([[2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [5, 2], [10, 2], [10, 3], [10, 4], [4, 2]]);
      let b: number; do b = rnd(2, 6); while ([e, v * e].includes(v ** ((b + e) / b)));   // two mistakes would give the same answer
      const a = b + e;
      return {
        q: `${F(X(v, a), X(v, b))} = ?`, a: v ** e,
        miss: slips(v ** e, [[1, `The base stays ${v}. ${b} copies cancel, and ${e} are left on top.`], [v ** (a / b), `You divided the exponents. ${b} of the ${a} copies cancel, so subtract.`], [v * e, `${X(v, e)} is ${copies(v, e)}, not ${v} × ${e}.`], [e, 'That is the new exponent. Now find what the power is worth.']]),
        tip: `Write it as one power of ${v} first.`,
        how: `${a} − ${b} = ${e}, so it is ${X(v, e)}. That is ${c(v ** e)}.`,
        steps: andValue(cancelSteps(v, a, b), v, e),
      };
    },
    () => {
      const v = pick([x, y, 5, 10]), b = rnd(2, 7), r = rnd(2, 8), a = b + r;
      return pick([true, false]) ? {
        q: `${F(X(v, '?'), X(v, b))} = ${X(v, r)}<small>What is the missing exponent?</small>`, a,
        miss: slips(a, [[Math.abs(r - b), `The top has more copies of ${v} than the answer. ${b} were cancelled, so add them back.`], [r * b, `The exponents are subtracted, not divided. Which number minus ${b} is ${r}?`]]),
        tip: `${b} copies were cancelled, and ${r} are left. How many were on top?`,
        how: `${a} − ${b} = ${r}, so the missing exponent is ${a}.`,
        steps: missing('The base is the same, so the exponents are subtracted.', `? − ${b} = ${r}`, `${b} copies were cancelled. Add them back.`, `${r} + ${b}`, a),
      } : {
        q: `${F(X(v, a), X(v, '?'))} = ${X(v, r)}<small>What is the missing exponent?</small>`, a: b,
        miss: slips(b, [[a + r, `The bottom cancels some of the ${a} copies, and ${r} are left. How many were cancelled?`], [a / r, `The exponents are subtracted, not divided. ${a} minus which number is ${r}?`]]),
        tip: `There were ${a} copies on top, and ${r} are left. How many were cancelled?`,
        how: `${a} − ${b} = ${r}, so the missing exponent is ${b}.`,
        steps: missing('The base is the same, so the exponents are subtracted.', `${a} − ? = ${r}`, `${r} of the ${a} copies are left. The rest was cancelled.`, `${a} − ${r}`, b),
      };
    },
    () => {
      const [v, a, b] = pick([[2, 6, 2], [2, 6, 3], [2, 8, 4], [3, 6, 3], [5, 6, 3], [10, 8, 4], [10, 6, 2], [3, 6, 2]]), e = a - b, [p, q, r] = pick([[5, 4, 3], [2, 4, 3], [7, 3, 2], [6, 2, 4], [9, 3, 4], [4, 6, 5], [8, 7, 3]]), first = F(X(v, a), X(v, b)), two = F(`${X(x, p)} · ${X(x, q)}`, X(x, r));
      const [lines, at, why, steps]: Worked = pick<Worked>([
        [[first, `= ${X(v, `${a} ÷ ${b}`)}`, `= ${X(v, a / b)}`, `= ${v ** (a / b)}`], 1, `Each ${v} on the bottom cancels one on the top. So subtract the exponents.`, andValue(cancelSteps(v, a, b), v, e)],
        [[first, `= ${X(1, `${a} − ${b}`)}`, `= ${X(1, e)}`, '= 1'], 1, `The base stays ${v}. ${v} ÷ ${v} is 1 for each pair that cancels, but ${e} copies of ${v} are left on top.`, andValue(cancelSteps(v, a, b), v, e)],
        [[first, `= ${X(v, `${a} − ${b}`)}`, `= ${X(v, e)}`, `= ${v * e}`], 3, `${X(v, e)} is ${copies(v, e)}. That is ${c(v ** e)}, not ${v} × ${e}.`, andValue(cancelSteps(v, a, b), v, e)],
        [[two, `= ${F(X(x, p + q), X(x, r))}`, `= ${X(x, `${p + q} ÷ ${r}`)}`, `= ${X(x, (p + q) / r)}`], 2, `Each ${x} on the bottom cancels one on the top. So subtract ${r} from ${p + q}.`, [
          { say: 'Start with the top. Two powers are multiplied there, so add the exponents.', line: F(`<u>${X(x, p)} · ${X(x, q)}</u>`, X(x, r)) },
          { say: `${p} + ${q} is ${p + q}.`, line: `= <u>${F(`<b>${X(x, p + q)}</b>`, X(x, r))}</u>` },
          { say: 'Now it is a division. Subtract the exponents.', line: `= <b>${X(x, `<u>${p + q} − ${r}</u>`)}</b>` },
          { say: `${p + q} − ${r} is ${p + q - r}.`, line: `= ${X(x, `<b>${p + q - r}</b>`)}` },
        ]],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a: at, why, how: 'The base stays the same. Take the exponent on the bottom away from the one on the top.', steps };
    },
    () => {
      const n = rnd(3, 6), k = pick([2, 3, 4].filter(k => k !== n)), made = (a: number, b: number, why: Html): Option => { const ex = F(pw(x, a), pw(x, b)); return [ex, `${why} ${a} − ${b} is ${a - b}.`, `${ex} = ${X(x, a - b)}`]; };
      return {
        kind: 'all', q: `Which are equal to ${X(x, n)}?`, how: `When powers of ${x} are divided, their exponents are subtracted. ${x} alone counts once.`,
        ...sift(
          [made(n + k, k, 'Subtract the exponents.'), made(n + 1, 1, `${x} alone counts once.`), made(2 * n, n, 'Subtract the exponents.'), made(n + 7, 7, 'Subtract the exponents.')],
          [made(2 * n, 2, 'Subtract the exponents. Do not divide them.'), made(3 * n, 3, 'Subtract the exponents. Do not divide them.'), made(n, 1, `${x} alone counts once.`), [F(X(x, k), X(x, n + k)), `Here more copies are on the bottom. All ${k} on top cancel, and ${n} are left below.`, `${F(X(x, k), X(x, n + k))} = ${F(1, X(x, n))}`]],
        ),
      };
    },
  ],
  epow: [
    () => {
      const a = rnd(2, 8), b = rnd(2, 6), v = pick([x, y, 2]);
      return {
        q: `(${X(v, a)})<sup>${b}</sup> = ${X(v, '?')}`, a: a * b,
        miss: slips(a * b, [[a + b, `There are ${b} groups of ${X(v, a)}. Multiply the exponents. Do not add them.`], [a ** b, `There are ${b} groups with ${a} copies in each. That is ${a} × ${b}.`]]),
        tip: `There are ${b} groups, and each group has ${a} copies of ${v}. How many copies is that?`,
        how: `${a} × ${b} = ${a * b}.`,
        steps: groupSteps(v, a, b),
      };
    },
    () => {
      const [v, a, b] = pick([[2, 2, 3], [2, 3, 2], [2, 2, 4], [3, 2, 2], [4, 2, 2], [5, 2, 2], [10, 2, 2], [10, 2, 3], [10, 3, 2]]), e = a * b;
      return {
        q: `(${X(v, a)})<sup>${b}</sup> = ?`, a: v ** e,
        miss: slips(v ** e, [[v ** (a + b), `You added the exponents. There are ${b} groups of ${a}, so multiply them.`], [(v * a) ** b, `${X(v, a)} is ${copies(v, a)}, not ${v} × ${a}.`], [v ** a * b, `The ${b} is an exponent. Multiply ${X(v, a)} by itself, not by ${b}.`], [v ** a, `That is only ${X(v, a)}. There are ${b} groups of it.`], [e, 'That is the new exponent. Now find what the power is worth.']]),
        tip: `Write it as one power of ${v} first.`,
        how: `${a} × ${b} = ${e}, so it is ${X(v, e)}. That is ${c(v ** e)}.`,
        steps: andValue(groupSteps(v, a, b), v, e),
      };
    },
    () => {
      const v = pick([x, y, 3, 10]), a = rnd(2, 9), b = rnd(2, 6), n = a * b, inside = pick([true, false]);
      return {
        q: `(${X(v, inside ? '?' : b)})<sup>${inside ? b : '?'}</sup> = ${X(v, n)}<small>What is the missing exponent?</small>`, a,
        miss: slips(a, [[n - b, `The exponents are multiplied, not added. Which number times ${b} is ${n}?`], [n * b, `The answer has ${n} copies of ${v} in all. So divide ${n} by ${b}.`]]),
        tip: `The two exponents multiply to ${n}.`,
        how: `${a} × ${b} = ${n}, so the missing exponent is ${a}.`,
        steps: missing(`A power of a power multiplies the exponents. They make ${n}.`, inside ? `? × ${b} = ${n}` : `${b} × ? = ${n}`, `Go back: divide ${n} by ${b}.`, `${n} ÷ ${b}`, a),
      };
    },
    () => {
      const [v, a, b] = pick([[2, 3, 2], [2, 2, 3], [2, 4, 2], [10, 2, 3], [10, 3, 2]]), e = a * b, p = rnd(3, 5), q = rnd(2, 4), r = rnd(2, 6), first = `(${X(v, a)})<sup>${b}</sup>`, two = `(${X(x, p)})<sup>${q}</sup> · ${X(x, r)}`;
      const long: Stop[] = [
        { say: `Start with the power of a power. It has ${q} groups with ${p} copies in each, so multiply.`, line: `<u>(${X(x, p)})<sup>${q}</sup></u> · ${X(x, r)}` },
        { say: `${p} × ${q} is ${p * q}.`, line: `= <u><b>${X(x, p * q)}</b> · ${X(x, r)}</u>` },
        { say: 'Now two powers are multiplied. Add the exponents.', line: `= <b>${X(x, `<u>${p * q} + ${r}</u>`)}</b>` },
        { say: `${p * q} + ${r} is ${p * q + r}.`, line: `= ${X(x, `<b>${p * q + r}</b>`)}` },
      ];
      const [lines, at, why, steps]: Worked = pick<Worked>([
        [[first, `= ${X(v, `${a} + ${b}`)}`, `= ${X(v, a + b)}`, `= ${c(v ** (a + b))}`], 1, `There are ${b} groups with ${a} copies in each. So multiply the exponents.`, andValue(groupSteps(v, a, b), v, e)],
        [[first, `= ${X(v, `${a} × ${b}`)}`, `= ${X(v, e)}`, `= ${v * e}`], 3, `${X(v, e)} is ${copies(v, e)}. That is ${c(v ** e)}, not ${v} × ${e}.`, andValue(groupSteps(v, a, b), v, e)],
        [[two, `= ${X(x, p * q)} · ${X(x, r)}`, `= ${X(x, `${p * q} × ${r}`)}`, `= ${X(x, p * q * r)}`], 2, `Here two powers stand side by side. ${p * q} copies and ${r} more: add the exponents.`, long],
        [[two, `= ${X(x, p + q)} · ${X(x, r)}`, `= ${X(x, `${p + q} + ${r}`)}`, `= ${X(x, p + q + r)}`], 1, `(${X(x, p)})<sup>${q}</sup> has ${q} groups with ${p} copies in each. So multiply ${p} and ${q}.`, long],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a: at, why, how: 'A power of a power multiplies the exponents. Two powers side by side add them.', steps };
    },
    () => {
      const [n, ds] = pick<[number, number[]]>([[12, [2, 3, 4, 6]], [16, [2, 4, 8]], [18, [2, 3, 6, 9]], [20, [2, 4, 5, 10]], [24, [2, 3, 4, 6, 8]]]), group = (a: number, b: number, why: Html): Option => [`(${X(x, a)})<sup>${b}</sup>`, `${why} ${a} × ${b} is ${a * b}.`, `(${X(x, a)})<sup>${b}</sup> = ${X(x, a * b)}`];
      return {
        kind: 'all', q: `Which are equal to ${X(x, n)}?`, how: 'A power of a power multiplies the exponents.',
        ...sift(
          ds.map(d => group(d, n / d, 'Multiply the exponents.')),
          [group(n - 2, 2, 'Multiply the exponents. Do not add them.'), group(n - 3, 3, 'Multiply the exponents. Do not add them.'), ...ds.slice(0, 2).map((d): Option => [`${X(x, d)} · ${X(x, n / d)}`, `These two stand side by side, so add. ${d} + ${n / d} is ${d + n / d}.`, `${X(x, d)} · ${X(x, n / d)} = ${X(x, d + n / d)}`])],
        ),
      };
    },
  ],
  ezero: [
    () => {
      const a = rnd(3, 90), k = rnd(2, 9), one0 = X(a, 0), first = 'Every number except 0 makes 1 when its exponent is 0.';
      return pick<NumberProblem>([
        {
          q: `${one0} + ${k} = ?`, a: k + 1,
          miss: [[k, `${one0} is 1, not 0.`], [a + k, `${one0} is 1, not ${a}.`], [1, `That is only ${one0}. Now add ${k}.`]],
          tip: `Write 1 in place of ${one0}.`, how: `${one0} = 1, so 1 + ${k} = ${k + 1}.`,
          steps: [{ say: first, line: `<u>${one0}</u> + ${k}` }, { say: `${one0} turns into 1.`, line: `= <u><b>1</b> + ${k}</u>` }, { say: `1 + ${k} is ${k + 1}.`, line: `= <b>${k + 1}</b>` }],
        },
        {
          q: `${k} × ${one0} = ?`, a: k,
          miss: [[0, `${one0} is 1, not 0.`], [k * a, `${one0} is 1, not ${a}.`], [1, `That is only ${one0}. Now multiply it by ${k}.`]],
          tip: `Write 1 in place of ${one0}.`, how: `${one0} = 1, so ${k} × 1 = ${k}.`,
          steps: [{ say: first, line: `${k} × <u>${one0}</u>` }, { say: `${one0} turns into 1.`, line: `= <u>${k} × <b>1</b></u>` }, { say: `${k} × 1 is ${k}.`, line: `= <b>${k}</b>` }],
        },
      ]);
    },
    () => {
      const b = rnd(2, 9), k = rnd(2, 9), all = pick([true, false]), power = all ? `(${b}${x})<sup>0</sup>` : `${b}${X(x, 0)}`, a = (all ? 1 : b) + k;
      return {
        q: `${x} is not 0. What is ${power} + ${k}?`, a,
        miss: slips(a, [all ? [b + k, `The exponent is on the whole group (${b}${x}). So all of it turns into 1.`] : [1 + k, `The exponent is only on ${x}. The ${b} stays.`], [k, `${all ? power : X(x, 0)} is 1, not 0.`]]),
        tip: `What does the exponent 0 belong to: only ${x}, or ${b}${x} together?`,
        how: all ? `The exponent is on the whole group, so ${power} = 1. Then 1 + ${k} = ${a}.` : `The exponent is only on ${x}, so ${b}${X(x, 0)} is ${b} × 1. Then ${b} + ${k} = ${a}.`,
        steps: all ? [
          { say: `The exponent 0 is on the whole group (${b}${x}).`, line: `<u>${power}</u> + ${k}` },
          { say: 'So the whole group turns into 1.', line: `= <u><b>1</b> + ${k}</u>` },
          { say: `1 + ${k} is ${a}.`, line: `= <b>${a}</b>` },
        ] : [
          { say: `${b}${X(x, 0)} is ${b} times ${X(x, 0)}. The exponent 0 is only on ${x}.`, line: `${b} × <u>${X(x, 0)}</u> + ${k}` },
          { say: `${X(x, 0)} turns into 1.`, line: `= <u>${b} × <b>1</b></u> + ${k}` },
          { say: `${b} × 1 is ${b}.`, line: `= <u><b>${b}</b> + ${k}</u>` },
          { say: `${b} + ${k} is ${a}.`, line: `= <b>${a}</b>` },
        ],
      };
    },
    () => {
      const b = rnd(3, 12), n = rnd(4, 20);
      return pick<NumberProblem>([
        {
          q: `${X(b, '?')} = 1<small>What is the missing exponent?</small>`, a: 0,
          miss: [[1, `${X(b, 1)} is one ${b} alone. That is ${b}, not 1.`], [-1, `${X(b, '−1')} is 1 over ${b}. That is less than 1.`]],
          tip: `Start with ${X(b, 1)} = ${b}. What do you do to ${b} to get 1?`,
          how: `Each step down in the exponent divides by ${b}. ${X(b, 1)} is ${b}, and ${b} ÷ ${b} = 1, so ${X(b, 0)} = 1.`,
          steps: [
            { say: `Start with ${X(b, 2)}. It is ${b} × ${b}.`, line: `${X(b, 2)} = <b>${b * b}</b>` },
            { say: `One step down in the exponent divides by ${b}. ${b * b} ÷ ${b} is ${b}.`, line: `${X(b, 1)} = <b>${b}</b>` },
            { say: `One more step down divides by ${b} again. ${b} ÷ ${b} is 1, so the missing exponent is 0.`, line: `${X(b, 0)} = <b>1</b>` },
          ],
        },
        {
          q: `? + ${X(b, 0)} = ${n}`, a: n - 1,
          miss: slips(n - 1, [[n, `${X(b, 0)} is 1, not 0.`], [n - b, `${X(b, 0)} is 1, not ${b}.`], [n + 1, `? and ${X(b, 0)} together make ${n}. So take the 1 away.`]]),
          tip: `Write 1 in place of ${X(b, 0)}.`, how: `${X(b, 0)} = 1, and ${n - 1} + 1 = ${n}.`,
          steps: [
            { say: 'Every number except 0 makes 1 when its exponent is 0.', line: `? + <u>${X(b, 0)}</u> = ${n}` },
            { say: `${X(b, 0)} turns into 1.`, line: `? + <b>1</b> = ${n}` },
            { say: `Take 1 away from ${n}.`, line: `? = <u>${n} − 1</u>` },
            { say: `${n} − 1 is ${n - 1}.`, line: `? = <b>${n - 1}</b>` },
          ],
        },
      ]);
    },
    () => {
      const b = rnd(4, 15), k = rnd(2, 6), p = rnd(2, 9), s = rnd(3, 9), q = rnd(2, 9);
      const [lines, at, why, steps]: Worked = pick<Worked>([
        [[`${k} × ${X(b, 0)} + ${p}`, `= ${k} × 0 + ${p}`, `= 0 + ${p}`, `= ${p}`], 1, `${X(b, 0)} is 1, not 0.`, [
          { say: 'The exponent comes first.', line: `${k} × <u>${X(b, 0)}</u> + ${p}` },
          { say: `${X(b, 0)} is 1.`, line: `= <u>${k} × <b>1</b></u> + ${p}` },
          { say: `${k} × 1 is ${k}.`, line: `= <u><b>${k}</b> + ${p}</u>` },
          { say: `${k} + ${p} is ${k + p}.`, line: `= <b>${k + p}</b>` },
        ]],
        [[`${X(s, 2)} + ${X(b, 0)}`, `= ${s * s} + ${X(b, 0)}`, `= ${s * s} + ${b}`, `= ${s * s + b}`], 2, `${X(b, 0)} is 1. It is ${X(b, 1)} that is ${b}.`, [
          { say: `Start with ${X(s, 2)}. It is ${s} × ${s}.`, line: `<u>${X(s, 2)}</u> + ${X(b, 0)}` },
          { say: `That is ${s * s}. Now the other power.`, line: `= <b>${s * s}</b> + <u>${X(b, 0)}</u>` },
          { say: `${X(b, 0)} is 1.`, line: `= <u>${s * s} + <b>1</b></u>` },
          { say: 'Add them.', line: `= <b>${s * s + 1}</b>` },
        ]],
        [[`(${p} + ${q})<sup>0</sup> + ${k}`, `= ${X(p + q, 0)} + ${k}`, `= 0 + ${k}`, `= ${k}`], 2, `${X(p + q, 0)} is 1, not 0.`, [
          { say: 'The parentheses come first.', line: `<u>(${p} + ${q})</u><sup>0</sup> + ${k}` },
          { say: `${p} + ${q} is ${p + q}.`, line: `= <u><b>${p + q}</b><sup>0</sup></u> + ${k}` },
          { say: `${X(p + q, 0)} is 1.`, line: `= <u><b>1</b> + ${k}</u>` },
          { say: `1 + ${k} is ${k + 1}.`, line: `= <b>${k + 1}</b>` },
        ]],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a: at, why, how: 'Every number except 0 makes 1 when its exponent is 0.', steps };
    },
    () => {
      const a = rnd(3, 90), b = rnd(2, 30), k = rnd(2, 9), e = rnd(2, 6), top = pick([[1, 2], [3, 4], [2, 5], [5, 8]]);
      return {
        kind: 'all', q: 'Which are equal to 1?', how: 'Every number except 0 makes 1 when its exponent is 0.',
        ...sift(
          [[X(a, 0), `The exponent is 0, so ${X(a, 0)} is 1.`, `${X(a, 0)} = 1`], [`(−${b})<sup>0</sup>`, 'A negative number with the exponent 0 makes 1 too.', `(−${b})<sup>0</sup> = 1`], [X(`(${F(top[0], top[1])})`, 0), 'A fraction with the exponent 0 makes 1 too.', `${X(`(${F(top[0], top[1])})`, 0)} = 1`], [X(1, e), `1 × 1 is always 1, so ${X(1, e)} is 1.`, `${X(1, e)} = 1`], [F(X(k, e), X(k, e)), `The top and the bottom are the same. Subtract the exponents, and it is ${X(k, 0)}.`, `${F(X(k, e), X(k, e))} = 1`]],
          [[X(a, 1), `The exponent is 1, not 0. ${X(a, 1)} is one ${a} alone.`, `${X(a, 1)} = ${a}`], [X(0, e), 'This is 0 times 0. That is 0.', `${X(0, e)} = 0`], [`${k} × ${X(b, 0)}`, `${X(b, 0)} is 1. So this is ${k} × 1, and that is ${k}.`, `${k} × 1 = ${k}`], [`${X(k, 0)} − 1`, `${X(k, 0)} is 1. So this is 1 − 1, and that is 0.`, '1 − 1 = 0'], [`${X(b, 0)} + ${X(k, 0)}`, 'Each of them is 1. Together they are 2.', '1 + 1 = 2']],
        ),
      };
    },
  ],
  eneg: [
    () => {
      const [b, e] = pick([[2, 3], [2, 4], [3, 2], [5, 2], [4, 2], [2, 5], [10, 3], [6, 2], [10, 2], [3, 3], [7, 2], [8, 2], [2, 2], [4, 3], [5, 1], [9, 1]]), v = b ** e;
      return {
        q: `${X(b, `−${e}`)} = ?`, a: 1 / v, show: F(1, v), frac: 1,
        miss: slips(1 / v, [[v, `That is ${X(b, e)}. The minus means one over that.`], [-v, `The answer is not negative. Find ${X(b, e)}, then put it under a 1.`], [-1 / v, 'The minus in the exponent does not make the answer negative.'], [-b * e, `That is ${b} × (−${e}). An exponent works differently. First find ${X(b, e)}, then put it under a 1.`], [1 / (b * e), `The bottom is ${X(b, e)}. That is ${copies(b, e)}, not ${b} × ${e}.`]]),
        tip: `First find ${X(b, e)}. Then put it under a 1.`,
        how: `${X(b, e)} = ${c(v)}. Put it under a 1: ${F(1, c(v))}.`,
        steps: underOne(b, e),
      };
    },
    () => {
      const [b, e] = pick([[2, 2], [2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [10, 3], [10, 4]]), v = b ** e;
      return {
        q: `${F(1, c(v))} = ${X(b, '?')}<small>What is the missing exponent?</small>`, a: -e,
        miss: slips(-e, [[e, `${X(b, e)} is ${c(v)}. But here ${c(v)} is on the bottom, so the exponent is negative.`], [-v / b, `Do not divide ${c(v)} by ${b}. How many times do you multiply by ${b} to get ${c(v)}?`], [v / b, `Do not divide ${c(v)} by ${b}. How many times do you multiply by ${b} to get ${c(v)}?`]]),
        tip: `First write ${c(v)} as a power of ${b}.`,
        how: `${c(v)} = ${X(b, e)}. It is on the bottom, so the exponent is negative: −${e}.`,
        steps: [
          { say: `Write the bottom as a power of ${b}. ${copies(b, e)} is ${c(v)}.`, line: F(1, `<u>${c(v)}</u>`) },
          { say: `That is ${e} copies of ${b}, so it is ${X(b, e)}.`, line: `= <u>${F(1, `<b>${X(b, e)}</b>`)}</u>` },
          { say: `“One over” turns into a minus in the exponent. So the missing exponent is −${e}.`, line: `= <b>${X(b, `−${e}`)}</b>` },
        ],
      };
    },
    () => {
      const [b, e] = pick([[2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [4, 1], [5, 1], [6, 1], [8, 1], [10, 1]]), v = b ** e;
      return {
        kind: 'place', q: `Where is ${X(b, `−${e}`)} on the line?`, from: -1, to: 1, snap: 1 / v, every: 1 / v, marks: [[-1, '−1'], [0, '0'], [1, '1']], a: 1 / v, show: F(1, v),
        miss: [[-1 / v, 'The minus is in the exponent. It means “one over”, so the number is above 0.'], [-1, 'The minus is in the exponent. It means “one over”, so the number is above 0.']],
        tip: `First write ${X(b, `−${e}`)} as a fraction. It is one over ${X(b, e)}.`,
        how: `${X(b, `−${e}`)} is ${F(1, v)}. It is above 0. The line from 0 to 1 is cut into ${v} equal parts, and ${F(1, v)} is after the first one.`,
        steps: [...underOne(b, e), { say: `The line from 0 to 1 is cut into ${v} equal parts. Go 1 part to the right of 0.`, line: `0 + ${F(1, v)} = <b>${F(1, v)}</b>` }],
      };
    },
    () => {
      const [b, e] = pick([[2, 3], [3, 2], [5, 2], [2, 4], [4, 2], [10, 2], [6, 2], [7, 2], [2, 5]]), v = b ** e, unit = F(1, v), turned = e ** b;
      return {
        kind: 'all', q: `Which are equal to ${unit}?`, how: 'A minus in the exponent means “one over”. It does not make the number negative.',
        ...sift(
          [[X(b, `−${e}`), `The minus means “one over”. One over ${X(b, e)} is ${unit}.`, `${X(b, `−${e}`)} = ${unit}`], [X(v, '−1'), `The minus means “one over”. This is one over ${v}.`, `${X(v, '−1')} = ${unit}`], [F(1, X(b, e)), `${X(b, e)} is ${v}, and it is on the bottom.`, `${F(1, X(b, e))} = ${unit}`], [`1 ÷ ${v}`, `A fraction is a division. The top divided by the bottom is 1 ÷ ${v}.`, `1 ÷ ${v} = ${unit}`]],
          [[X(b, e), `There is no minus, so this is not one over anything. It is ${v}.`, `${X(b, e)} = ${v}`], [`−${X(b, e)}`, 'The minus is in front, not in the exponent. So this number is below 0.', `−${X(b, e)} = −${v}`], [`${b} × (−${e})`, 'This is a multiplication, not a power.', `${b} × (−${e}) = −${b * e}`], [F(1, `${b} × ${e}`), `The bottom has to be ${X(b, e)}, and that is ${v}.`, `${F(1, `${b} × ${e}`)} = ${F(1, b * e)}`], ...(turned === v ? [] : [[X(e, `−${b}`), `The base and the exponent have changed places. This is one over ${X(e, b)}.`, `${X(e, `−${b}`)} = ${F(1, turned)}`] satisfies Option])],
        ),
      };
    },
    () => {
      const [b, e] = pick([[2, 3], [3, 2], [5, 2], [2, 4], [4, 2], [6, 2], [7, 2], [3, 3]]), v = b ** e, first = X(b, `−${e}`), ten = pick([2, 3]);
      const [lines, at, why, steps]: Worked = pick<Worked>([
        [[first, `= −${X(b, e)}`, `= −${v}`], 1, `The minus in the exponent means “one over”. It does not go in front of the ${b}.`, underOne(b, e)],
        [[first, `= ${F(1, X(b, e))}`, `= ${F(1, b * e)}`], 2, `${X(b, e)} is ${copies(b, e)}. That is ${v}, not ${b * e}.`, underOne(b, e)],
        [[first, `= ${b} × (−${e})`, `= −${b * e}`], 1, `An exponent is not a multiplication. The minus in it means “one over”.`, underOne(b, e)],
        [[X(10, `−${ten}`), `= ${F(1, X(10, ten))}`, `= ${F(1, c(10 ** ten))}`, `= ${(10 / 10 ** ten).toFixed(ten - 1)}`], 3, `${F(1, c(10 ** ten))} is ${(1 / 10 ** ten).toFixed(ten)}. It needs ${ten} places after the point.`, [
          ...underOne(10, ten).slice(0, 2), { say: `${X(10, ten)} is a 1 with ${ten} zeros.`, line: `= <u>${F(1, `<b>${c(10 ** ten)}</b>`)}</u>` },
          { say: `One ${ten === 2 ? 'hundredth' : 'thousandth'} has ${ten} places after the point.`, line: `= <b>${(1 / 10 ** ten).toFixed(ten)}</b>` },
        ]],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a: at, why, how: 'A minus in the exponent means “one over”. It does not make the number negative.', steps };
    },
  ],
  eprodpow: [
    () => {
      const [b, e] = pick(SHARED), v = b ** e;
      return {
        q: `(${b}${x})<sup>${e}</sup> = ? · ${X(x, e)}`, a: v,
        miss: shareSlips(b, e),
        tip: `The exponent ${e} goes to both factors. So how much is ${X(b, e)}?`,
        how: `The ${b} gets the exponent too. ${X(b, e)} = ${copies(b, e)} = ${c(v)}.`,
        steps: shareSteps(b, e),
      };
    },
    () => {
      const cube = pick([true, false]), b = cube ? rnd(2, 5) : rnd(2, 12), e = cube ? 3 : 2, side: Size = [1, `${b}${x}`];
      return {
        q: `${cube ? 'This is a cube. Its volume' : 'This is a square. Its area'} is ? · ${X(x, e)}.<small>What is the missing number?</small>`, a: b ** e,
        pic: cube ? solidBox(side, side, side) : rectangle(side, side),
        miss: slips(b ** e, [[b, `The ${b} is there ${e === 2 ? 'twice' : '3 times'} too, once in each side. Multiply it by itself.`], ...(cube ? [[b * 3, `Multiply the three sides. ${b} × ${b} × ${b} is not ${b} × 3.`]] satisfies Miss : [[b * 4, 'That is the way around. The area is side × side.'], [b * 2, `Multiply the two sides. ${b} × ${b} is not ${b} × 2.`]] satisfies Miss)]),
        tip: cube ? `The volume is ${b}${x} × ${b}${x} × ${b}${x}.` : `The area is ${b}${x} × ${b}${x}.`,
        how: `It is (${b}${x})<sup>${e}</sup>. The ${b} gets the exponent too, and ${X(b, e)} = ${b ** e}.`,
        steps: [
          { say: cube ? 'The volume is side × side × side.' : 'The area is side × side.', line: `<u>${Array(e).fill(`${b}${x}`).join(' × ')}</u>` },
          { say: `Those are ${e} copies of ${b}${x}. Each copy brings one ${b} and one ${x}.`, line: `= <u><b>(${b}${x})<sup>${e}</sup></b></u>` },
          ...shareSteps(b, e).slice(1),
        ],
      };
    },
    () => {
      const [b, e] = pick([[2, 3], [3, 2], [5, 2], [2, 4], [4, 2], [3, 3], [10, 3], [6, 2], [7, 2], [2, 5], [4, 3], [5, 3], [9, 2], [8, 2]]), v = b ** e;
      return {
        q: `(?${x})<sup>${e}</sup> = ${c(v)}${X(x, e)}<small>${e % 2 ? 'What is the missing number?' : 'The missing number is above 0. What is it?'}</small>`, a: b,
        miss: slips(b, [[v, `The missing number gets the exponent too. Which number, used ${e} times, makes ${c(v)}?`], [v / e, `Do not divide by ${e}. Which number, used ${e} times, makes ${c(v)}?`]]),
        tip: `Which number, used ${e} times, makes ${c(v)}?`,
        how: `The missing number gets the exponent too, so ?<sup>${e}</sup> = ${c(v)}. ${copies(b, e)} = ${c(v)}, so it is ${b}.`,
        steps: [
          { say: `Every factor gets the exponent. So the missing number gets the ${e} too.`, line: `(?${x})<sup>${e}</sup> = ?<sup>${e}</sup> · ${X(x, e)}` },
          { say: `The number in front of ${X(x, e)} is ${c(v)}. So ?<sup>${e}</sup> has to make ${c(v)}.`, line: `?<sup>${e}</sup> = ${c(v)}` },
          { say: `${copies(b, e)} is ${c(v)}. So the missing number is ${b}.`, line: `${X(b, e)} = <b>${c(v)}</b>` },
        ],
      };
    },
    () => {
      const [p, q, e] = pick([[2, 5, 3], [2, 5, 4], [2, 5, 5], [4, 25, 2], [5, 20, 2], [2, 50, 2], [5, 4, 2], [15, 2, 2], [6, 5, 2], [4, 5, 3], [2, 5, 6], [25, 4, 3], [5, 8, 2], [5, 12, 2]]), v = (p * q) ** e;
      return {
        q: `${X(p, e)} · ${X(q, e)} = ?`, a: v,
        miss: slips(v, [[(p + q) ** e, `Multiply ${p} and ${q}. Do not add them.`], [p * q, `That is ${p} × ${q}. It still needs the exponent ${e}.`], [p * q * e, `${X(p * q, e)} is ${copies(p * q, e)}, not ${p * q} × ${e}.`], [(p * q) ** (2 * e), `Keep the exponent ${e}. There are ${e} pairs of ${p} × ${q}.`]]),
        tip: `Both have the exponent ${e}. So multiply ${p} × ${q} first.`,
        how: `${p} × ${q} = ${p * q}, and both have the exponent ${e}. ${X(p * q, e)} = ${c(v)}.`,
        steps: [
          { say: `There are ${e} copies of ${p} and ${e} copies of ${q}. Make ${e} pairs of ${p} × ${q}.`, line: `<u>${X(p, e)} · ${X(q, e)}</u>` },
          { say: `So the exponent ${e} goes on the whole pair.`, line: `= <b><u>(${p} × ${q})</u><sup>${e}</sup></b>` },
          { say: `${p} × ${q} is ${p * q}.`, line: `= <u><b>${p * q}</b><sup>${e}</sup></u>` },
          { say: `${X(p * q, e)} is ${copies(p * q, e)}. That is ${c(v)}.`, line: `= <b>${c(v)}</b>` },
        ],
      };
    },
    () => {
      const [b, e] = pick([[2, 3], [3, 2], [5, 2], [2, 4], [4, 2], [3, 3], [6, 2], [7, 2]]), v = b ** e, k = rnd(3, 6), first = `(${b}${x})<sup>${e}</sup>`, sq = rnd(3, 9);
      const [lines, at, why, steps]: Worked = pick<Worked>([
        [[first, `= ${b} · ${X(x, e)}`, `= ${b}${X(x, e)}`], 1, `The ${b} gets the exponent too. It has to be ${X(b, e)}.`, shareSteps(b, e)],
        [[first, `= ${X(b, e)} · ${X(x, e)}`, `= ${b * e} · ${X(x, e)}`], 2, `${X(b, e)} is ${copies(b, e)}. That is ${v}, not ${b * e}.`, shareSteps(b, e)],
        [[`(${sq}${x})<sup>2</sup>`, `= ${sq}${x} · ${sq}${x}`, `= ${2 * sq}${X(x, 2)}`], 2, `Multiply the two ${sq}s. ${sq} × ${sq} is ${sq * sq}, not ${2 * sq}.`, shareSteps(sq, 2)],
        [[`(${b}${X(x, k)})<sup>2</sup>`, `= ${X(b, 2)} · (${X(x, k)})<sup>2</sup>`, `= ${b * b} · (${X(x, k)})<sup>2</sup>`, `= ${b * b}${X(x, k + 2)}`], 3, `(${X(x, k)})<sup>2</sup> has 2 groups with ${k} copies in each. That is ${k} × 2 = ${2 * k} copies.`, [
          { say: `Both factors get the exponent 2.`, line: `<u>(${b}${X(x, k)})<sup>2</sup></u>` },
          { say: `The ${b} gets it, and ${X(x, k)} gets it too.`, line: `= <b><u>${X(b, 2)}</u> · (${X(x, k)})<sup>2</sup></b>` },
          { say: `${X(b, 2)} is ${b} × ${b}. That is ${b * b}.`, line: `= <b>${b * b}</b> · <u>(${X(x, k)})<sup>2</sup></u>` },
          { say: `Two groups of ${k} copies are ${2 * k} copies.`, line: `= ${b * b} · <b>${X(x, 2 * k)}</b>` },
        ]],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a: at, why, how: 'Every factor in the parentheses gets the exponent.', steps };
    },
  ],
  slope: [
    () => {
      const m = pick([-4, -3, -2, 2, 3, 4, 5]), x0 = rnd(-3, 4), y0 = rnd(-5, 6), d = pick([2, 3, 4].filter(k => k !== -m)), p: Point = [x0, y0], q: Point = [x0 + d, y0 + m * d];
      return {
        q: `What is the slope of the line through ${point(...p)} and ${point(...q)}?`, a: m,
        miss: slopeSlips(m * d, d),
        tip: `The run is ${neg(q[0])} − ${par(x0)}. The rise is ${neg(q[1])} − ${par(y0)}. Work out both first.`,
        how: `Run: ${neg(q[0])} − ${par(x0)} = ${d}. Rise: ${neg(q[1])} − ${par(y0)} = ${neg(m * d)}. Slope: ${neg(m * d)} ÷ ${d} = ${neg(m)}.`,
        steps: slopeSteps(p, q),
      };
    },
    () => {
      const [rise, run] = pick([[1, 2], [1, 3], [2, 3], [3, 2], [1, 4], [3, 4], [2, 1], [3, 1], [4, 3], [5, 2], [1, 1]]), k = run < 3 && rise < 4 ? 2 : 1, up = pick([1, -1]) * rise * k, across = run * k, x0 = rnd(-5, 5 - across), y0 = up > 0 ? rnd(-5, 5 - up) : rnd(-5 - up, 5), p: Point = [x0, y0], q: Point = [x0 + across, y0 + up], { a, show, frac } = fr(up, across);
      return {
        q: 'What is the slope of this line?', a, show, frac,
        pic: plane(6, { lines: [[up / across, y0 - up / across * x0]], points: [p, q] }),
        miss: slopeSlips(up, across),
        tip: 'Start at the left dot. How far to the right is the other dot, and how far up or down?',
        how: `From ${point(...p)} to ${point(...q)}, the run is ${across} and the rise is ${neg(up)}. The slope is ${show ?? neg(a)}.`,
        steps: [{ say: 'Read the two dots. Start with the one on the left.', line: `${point(...p)} and ${point(...q)}` }, ...slopeSteps(p, q)],
      };
    },
    () => {
      const type = pick(['up', 'down', 'flat', 'steep'] as const), run = type === 'steep' ? 0 : rnd(1, 6), rise = type === 'flat' ? 0 : type === 'down' ? -rnd(1, 7) : rnd(1, 7), x0 = rnd(-5, 4), y0 = rnd(-4, 5), x2 = x0 + run, y2 = y0 + rise, [p, q] = shuffle<Point>([[x0, y0], [x2, y2]]);
      const seen = { up: `From left to right, ${y} goes from ${neg(y0)} up to ${neg(y2)}.`, down: `From left to right, ${y} goes from ${neg(y0)} down to ${neg(y2)}.`, flat: `${y} is ${neg(y0)} at both points, so the line is flat.`, steep: `${x} is ${neg(x0)} at both points, so the line goes straight up.` }[type];
      const no = { up: `A positive slope goes up from left to right. ${seen}`, down: `A negative slope goes down from left to right. ${seen}`, flat: `The slope is 0 only when the line is flat. ${seen}`, steep: `That is so only for a line that goes straight up, because its run is 0. ${seen}` };
      return {
        q: `A line goes through ${point(...p)} and ${point(...q)}. What is true about its slope?`, a: SLOPES[type], choices: Object.values(SLOPES),
        no: Object.fromEntries((['up', 'down', 'flat', 'steep'] as const).filter(k => k !== type).map(k => [SLOPES[k], no[k]])),
        how: `${seen} ${{ up: 'The line goes up, so the slope is positive.', down: 'The line goes down, so the slope is negative.', flat: `The rise is 0, and 0 divided by ${run} is 0.`, steep: 'The run is 0, and nothing can be divided by 0. People say that such a slope is not defined.' }[type]}`,
        steps: [
          { say: `Find the run. ${type === 'steep' ? `${x} is ${neg(x0)} at both points.` : `${x} goes from ${neg(x0)} to ${neg(x2)}.`}`, line: `run: ${neg(x2)} − ${par(x0)} = <b>${run}</b>` },
          { say: `Find the rise. ${type === 'flat' ? `${y} is ${neg(y0)} at both points.` : `${y} goes from ${neg(y0)} to ${neg(y2)}.`}`, line: `rise: ${neg(y2)} − ${par(y0)} = <b>${neg(rise)}</b>` },
          { up: { say: `The slope is rise ÷ run. Both are positive, so the slope is positive.`, line: `slope: ${rise} ÷ ${run}` }, down: { say: 'The slope is rise ÷ run. The line goes down, so the rise is negative. That makes the slope negative too.', line: `slope: ${neg(rise)} ÷ ${run}` }, flat: { say: `The slope is rise ÷ run. ${SLOPES.flat}.`, line: `slope: 0 ÷ ${run} = <b>0</b>` }, steep: { say: `The slope is rise ÷ run. But you cannot divide by 0. ${SLOPES.steep}.`, line: `slope: ${rise} ÷ 0` } }[type],
        ],
      };
    },
    () => {
      const t = rnd(2, 4), run = rnd(2, 5), t2 = t + run;
      const { a, from, unit, time, story } = pick([
        { a: rnd(2, 6), from: rnd(3, 9), unit: 'cm', time: 'weeks', story: (p: number, q: number) => `A plant is ${p} cm tall after ${t} weeks and ${q} cm tall after ${t2} weeks. It grows the same amount every week. How much does it grow in one week?` },
        { a: 10 * rnd(2, 6), from: 10 * rnd(1, 6), unit: 'liters', time: 'minutes', story: (p: number, q: number) => `A pool holds ${p} liters after ${t} minutes and ${q} liters after ${t2} minutes. The water runs in at a steady speed. How much runs in every minute?` },
        { a: 5 * rnd(2, 6), from: 5 * rnd(1, 8), unit: 'dollars', time: 'weeks', story: (p: number, q: number) => `A student has $${p} after ${t} weeks and $${q} after ${t2} weeks. The student saves the same amount every week. How much is that?` },
        { a: 10 * rnd(5, 9), from: 10 * rnd(1, 4), unit: 'km', time: 'hours', story: (p: number, q: number) => `A train is ${p} km from the city after ${t} hours and ${q} km after ${t2} hours. Its speed stays the same. How far does it go every hour?` },
      ]), y1 = from + a * t, y2 = y1 + a * run;
      return {
        q: story(y1, y2), a, unit,
        miss: slips(a, [[y2 - y1, `That was added in ${run} ${time} together. Divide it by ${run}.`], [y2 / t2, `You divided the whole ${y2} by ${t2}. Some of it was there at the start, so use only what was added.`], [y1 / t, `You divided the whole ${y1} by ${t}. Some of it was there at the start, so use only what was added.`], [run, 'That is how much time went by. Divide the change by it.']]),
        tip: 'First find how much was added between the two times. Then find how much time went by.',
        how: `${y2} − ${y1} = ${y2 - y1} was added, and ${t2} − ${t} = ${run}. ${y2 - y1} ÷ ${run} = ${a}.`,
        steps: [
          { say: `First find how much time went by. It is ${run} ${time}.`, line: `${t2} − ${t} = <b>${run}</b>` },
          { say: 'Then find how much was added in that time.', line: `${y2} − ${y1} = <b>${y2 - y1}</b>` },
          { say: `Divide what was added by the time. That is ${a} ${unit} for each of the ${run} ${time}.`, line: `${y2 - y1} ÷ ${run} = <b>${a}</b>` },
        ],
      };
    },
    () => {
      const m = rnd(2, 4), type = pick([1, 2, 3]), [x0, run] = type === 1 ? pick([[-1, 3], [-1, 4], [-2, 3], [-2, 5], [-2, 6], [-3, 5]]) : [rnd(1, 4), rnd(2, 5)], y0 = rnd(1, 5), rise = m * run, p: Point = [x0, y0], q: Point = [x0 + run, y0 + rise], points = `${point(...p)} and ${point(...q)}`, off = q[0] + x0;
      const riseLine = `rise: ${q[1]} − ${y0} = ${rise}`, runLine = `run: ${q[0]} − ${x0} = ${run}`;
      const [lines, a, why]: Slip = type === 1 ? [[points, `run: ${q[0]} − ${-x0} = ${neg(off)}`, riseLine, `slope: ${rise} ÷ ${par(off)} = ${neg(rise / off)}`], 1, `The first ${x} is ${neg(x0)}. So the run is ${q[0]} − (${neg(x0)}), and that is ${run}.`]
        : type === 2 ? [[points, riseLine, `run: ${x0} − ${q[0]} = −${run}`, `slope: ${rise} ÷ (−${run}) = −${m}`], 2, `Take the points in the same order both times. The rise starts with the second point, so the run does too: ${q[0]} − ${x0} = ${run}.`]
          : [[points, runLine, riseLine, `slope: ${run} ÷ ${rise} = ${F(1, m)}`], 3, `The slope is rise ÷ run. Here the run was divided by the rise.`];
      return { kind: 'mistake', q: `Someone finds the slope of a line through two points. ${WHICH}`, lines, a, why, how: `The run is ${run} and the rise is ${rise}. ${rise} ÷ ${run} = ${m}.`, steps: slopeSteps(p, q) };
    },
  ],
  ymxb: [
    () => {
      const m = pick([-5, -3, -2, 2, 3, 6]), b = pick([-7, -4, -1, 1, 4, 9]), slope = pick([true, false]), turned = rnd(1, 4) === 1, op = m < 0 ? '−' : '+';
      const part = turned ? `${op} ${Math.abs(m)}${x}` : `${neg(m)}${x}`, eq = turned ? `${neg(b)} ${op} ${Math.abs(m)}${x}` : `${neg(m)}${x} ${sg(b)}`;
      return {
        q: `${y} = ${eq}. What is the ${slope ? 'slope' : `${y}-intercept`}?`, a: slope ? m : b,
        miss: slips(slope ? m : b, [slope ? [b, `That number stands alone. The slope is the number with ${x}.`] : [m, `That number is with ${x}, so it is the slope. The ${y}-intercept stands alone.`], [slope ? -m : -b, `Look at the sign in front of ${Math.abs(slope ? m : b)}.`]]),
        tip: slope ? `The slope is the number in front of ${x}.` : `The ${y}-intercept is the number without an ${x}.`,
        how: slope ? `The slope is the number multiplied by ${x}. Here that is ${neg(m)}, so the line goes ${m > 0 ? 'up' : 'down'} ${Math.abs(m)} for each step to the right.` : `The ${y}-intercept is the number that stands alone. Here that is ${neg(b)}. When ${x} is 0, ${y} is ${neg(b)}.`,
        steps: slope ? [
          { say: `The slope tells how much ${y} changes when ${x} goes up by 1. Look at the part with ${x}. That is ${part}.`, line: `${y} = ${eq}` },
          { say: `When ${x} goes up by 1, there is one more ${neg(m)}. So ${y} changes by ${neg(m)}, and that is the slope.`, line: `slope: <b>${neg(m)}</b>` },
        ] : [
          { say: `The ${y}-intercept is where the line crosses the ${y}-axis. There ${x} is 0.`, line: `${y} = ${turned ? `${neg(b)} ${op} <u>${Math.abs(m)} × 0</u>` : `<u>${neg(m)} × 0</u> ${sg(b)}`}` },
          { say: `${Math.abs(m)} times 0 is 0. So the part with ${x} is gone.`, line: `${y} = <u>${turned ? `${neg(b)} ${op} <b>0</b>` : `<b>0</b> ${sg(b)}`}</u>` },
          { say: `Only ${neg(b)} is left. That is the ${y}-intercept.`, line: `${y} = <b>${neg(b)}</b>` },
        ],
      };
    },
    () => {
      let m: number, b: number; do { m = pick([-3, -2, -1, 1, 2, 3]); b = pick([-4, -3, -2, -1, 1, 2, 3, 4]); } while (Math.abs(m) === Math.abs(b) || Math.abs(m + b) > 6);
      const no = { [equation(b, m)]: `The two numbers have changed places. This line crosses the ${y}-axis at ${neg(b)}, so ${neg(b)} stands alone.`, [equation(-m, b)]: `Look at the slope. From left to right, this line goes ${m > 0 ? 'up' : 'down'}, so the slope is ${m > 0 ? 'positive' : 'negative'}.`, [equation(m, -b)]: `Look where the line crosses the ${y}-axis. That is at ${neg(b)}, not at ${neg(-b)}.` };
      return {
        q: 'Which equation belongs to this line?', ...one(equation(m, b), Object.keys(no)), no,
        pic: plane(6, { lines: [[m, b]] }),
        how: `The line crosses the ${y}-axis at ${neg(b)}. One step to the right goes ${m > 0 ? 'up' : 'down'} ${Math.abs(m)}. So it is ${equation(m, b)}.`,
        steps: [
          { say: `Look where the line crosses the ${y}-axis. That number stands alone in the equation.`, line: `${i('b')} = <b>${neg(b)}</b>` },
          { say: `Go 1 step to the right. ${y} goes from ${neg(b)} to ${neg(b + m)}. That change is the slope.`, line: `${neg(b + m)} − ${par(b)} = <b>${neg(m)}</b>` },
          { say: `The slope goes in front of ${x}.${Math.abs(m) === 1 ? ` The 1 is not written.` : ''}`, line: equation(m, b) },
        ],
      };
    },
    () => {
      const { m, b, story, xs, ys, plus, start } = pick([
        { m: rnd(2, 4), b: rnd(5, 9), xs: 'kilometers', ys: 'the price in dollars', story: (m: number, b: number) => `A taxi costs $${b} at the start and $${m} for each kilometer.`, plus: 'Each kilometer adds', start: 'At 0 kilometers the price is' },
        { m: 5 * rnd(3, 6), b: 5 * rnd(7, 12), xs: 'months', ys: 'the price in dollars', story: (m: number, b: number) => `A sports club costs $${b} to join and $${m} for each month.`, plus: 'Each month adds', start: 'At 0 months the price is' },
        { m: -rnd(2, 3), b: 2 * rnd(8, 12), xs: 'hours', ys: 'the height in centimeters', story: (m: number, b: number) => `A candle is ${b} cm tall. It gets ${-m} cm shorter every hour.`, plus: 'Each hour takes away', start: 'At 0 hours the height is' },
        { m: -5 * rnd(2, 5), b: 100 * rnd(3, 8), xs: 'minutes', ys: 'the water in liters', story: (m: number, b: number) => `A tank holds ${b} liters. ${-m} liters run out every minute.`, plus: 'Each minute takes away', start: 'At 0 minutes the water is' },
      ]);
      const no = { [equation(b, m)]: `The two numbers have changed places. ${neg(m)} happens again and again, so it goes with ${x}.`, [equation(-m, b)]: `${y} gets ${m > 0 ? 'bigger' : 'smaller'} when ${x} goes up. So the slope is ${m > 0 ? 'positive' : 'negative'}.`, [equation(m, -b)]: `The start number is ${b}, not ${neg(-b)}. When ${x} is 0, ${y} is ${b}.` };
      return {
        q: `${story(m, b)} ${x} is the number of ${xs}, and ${y} is ${ys}. Which equation fits?`, ...one(equation(m, b), Object.keys(no)), no,
        how: `${plus} ${Math.abs(m)}, so the slope is ${neg(m)}. ${start} ${b}, so ${b} stands alone.`,
        steps: [
          { say: `${plus} ${Math.abs(m)}. That happens again and again, so it is the slope.`, line: `${i('m')} = <b>${neg(m)}</b>` },
          { say: `${start} ${b}. That is where the line crosses the ${y}-axis.`, line: `${i('b')} = <b>${b}</b>` },
          { say: `The slope goes in front of ${x}, and ${b} stands alone.`, line: equation(m, b) },
        ],
      };
    },
    () => {
      const m = pick([-3, -2, 2, 3, 4]), b = pick([-5, -4, -1, 1, 4, 5]), at = (k: number) => m * k + b, sum = (k: number) => `${neg(m)} × ${par(k)} ${sg(b)}`;
      const near = ([[b, 0], [m, b], [0, m], [at(2), 2], [1, m], [3, at(3) + 1], [2, at(2) - 1], [-1, m + b]] satisfies Point[]).filter(([p, q], k, all) => at(p) !== q && all.findIndex(([r, s]) => r === p && s === q) === k);
      return {
        kind: 'all', q: `Which points are on the line ${equation(m, b)}?`, how: `Put the first number in place of ${x}. The point is on the line when you get the second number.`,
        ...sift(
          [-2, -1, 0, 1, 2, 3].map(k => [point(k, at(k)), `When ${x} is ${neg(k)}, ${y} is ${neg(at(k))}. So the point is on the line.`, `${sum(k)} = <b>${neg(at(k))}</b>`]),
          near.map(([p, q]) => [point(p, q), `When ${x} is ${neg(p)}, ${y} has to be ${neg(at(p))}, not ${neg(q)}.`, `${sum(p)} = <b>${neg(at(p))}</b>`]),
        ),
      };
    },
    () => {
      const m = rnd(2, 6), b = pick([3, 4, 5, 6, 7, 8, 9].filter(k => k !== m)), eq = `${y} = ${m}${x} + ${b}`, down = `${y} = ${b} − ${m}${x}`, minus = `${y} = ${m}${x} − ${b}`;
      const [lines, a, why, s, t] = pick<[lines: Html[], a: number, why: Html, slope: number, start: number]>([
        [[eq, `slope: ${m}`, `${y}-intercept: ${b}`, `The line goes through ${point(b, 0)}`], 3, `On the ${y}-axis, ${x} is 0. So the point is ${point(0, b)}.`, m, b],
        [[down, `slope: ${b}`, `${y}-intercept: −${m}`], 1, `The slope is the number with ${x}, also when it comes last. Here that is −${m}.`, -m, b],
        [[down, `slope: ${m}`, `The line goes up from left to right`], 1, `The minus in front of ${m}${x} belongs to the slope. It is −${m}, so the line goes down.`, -m, b],
        [[minus, `slope: ${m}`, `${y}-intercept: ${b}`, `The line goes through ${point(0, b)}`], 2, `The minus in front of ${b} belongs to it. The ${y}-intercept is −${b}.`, m, -b],
      ]);
      return {
        kind: 'mistake', q: `Someone reads the equation of a line. ${WHICH}`, lines, a, why,
        how: `The slope is ${neg(s)}, and the line crosses the ${y}-axis at ${neg(t)}.`,
        steps: [
          { say: `The slope is the number with ${x}. Its sign belongs to it.`, line: `slope: <b>${neg(s)}</b>` },
          { say: `For the ${y}-intercept, put 0 in place of ${x}. Only ${neg(t)} is left.`, line: `${neg(s)} × 0 ${sg(t)} = <b>${neg(t)}</b>` },
          { say: `So the line goes through the point with ${x} = 0 and ${y} = ${neg(t)}.`, line: point(0, t) },
        ],
      };
    },
  ],
  distf: [
    () => {
      const [across, up, far] = right(2), x0 = rnd(-6, 3), y0 = rnd(-6, 3), down = pick([true, false]), [p, q] = shuffle<Point>([[x0, down ? y0 + up : y0], [x0 + across, down ? y0 : y0 + up]]);
      return {
        q: `How far is it from ${point(...p)} to ${point(...q)}?`, a: far,
        miss: gapSlips(across, up, far),
        tip: `First find the two gaps: how far apart are ${neg(p[0])} and ${neg(q[0])}, and how far apart are ${neg(p[1])} and ${neg(q[1])}?`,
        how: `The gaps are ${across} and ${up}. ${across * across} + ${up * up} = ${far * far}, and that is ${far} × ${far}. So the distance is ${far}.`,
        steps: gapSteps(p, q),
      };
    },
    () => {
      const { p, q, across, up, far } = apart();
      return {
        q: 'How far apart are the two points?', a: far,
        pic: plane(6, { points: [p, q] }),
        miss: gapSlips(across, up, far),
        tip: 'Start at one point. How far is the other one across, and how far up or down?',
        how: `The gaps are ${across} and ${up}. ${across * across} + ${up * up} = ${far * far}, and that is ${far} × ${far}. So the distance is ${far}.`,
        steps: [{ say: 'Read the two points.', line: `${point(...p)} and ${point(...q)}` }, ...gapSteps(p, q)],
      };
    },
    () => {
      const [across, up, far] = right(3), [from, to] = shuffle(['the school', 'the lake', 'the farm', 'the bridge', 'the station']), p: Point = [rnd(1, 9), rnd(1, 9)], q: Point = [p[0] + across, p[1] + up];
      return {
        q: `The squares on a map are 1 km wide. ${from.replace('t', 'T')} is at ${point(...p)}, and ${to} is at ${point(...q)}. How far apart are they in a straight line?`, a: far, unit: 'km',
        miss: [[across + up, 'That is the way along the squares. The straight line is shorter.'], ...gapSlips(across, up, far).slice(1)],
        tip: 'How far is it across, and how far up? Find these two gaps first.',
        how: `The gaps are ${across} km and ${up} km. ${across * across} + ${up * up} = ${far * far}, and that is ${far} × ${far}. So it is ${far} km.`,
        steps: [...gapSteps(p, q).slice(0, -1), { say: `Which number times itself is ${c(far * far)}? It is ${far}. So they are ${far} km apart.`, line: `√${c(far * far)} = <b>${far}</b>` }],
      };
    },
    () => {
      const [across, up, far] = right(2), x0 = rnd(1, 9), y0 = rnd(-3, 6), a = x0 + across;
      return {
        q: `The distance from ${point(x0, y0)} to ${point('?', y0 + up)} is ${far}. The missing number is more than ${x0}. What is it?`, a,
        miss: slips(a, [[across, `That is the gap across. Now go ${across} to the right of ${x0}.`], [x0 + far, `The ${far} goes straight from point to point. The gap across is shorter.`], [far - up, 'Do not subtract the lengths. Square them first.'], [x0 + far - up, 'Do not subtract the lengths. Square them first.']]),
        tip: `First find the gap up: ${neg(y0 + up)} − ${par(y0)}. Then find the gap across.`,
        how: `The gap up is ${up}. ${far * far} − ${up * up} = ${across * across}, so the gap across is ${across}. ${x0} + ${across} = ${a}.`,
        steps: [
          { say: `First find the gap up. ${y} goes from ${neg(y0)} to ${neg(y0 + up)}.`, line: `up: ${neg(y0 + up)} − ${par(y0)} = <b>${up}</b>` },
          ...rootSteps(`The distance ${far} is the longest side of a right triangle. Square it, and take the square of ${up} away.`, far, up, '−', 'That is the gap across.'),
          { say: `Go ${across} to the right of ${x0}.`, line: `${x0} + ${across} = <b>${a}</b>` },
        ],
      };
    },
    () => {
      const [across, up, far] = right(2), n = pick([1, 2].filter(k => 2 * k !== across)), p: Point = [-n, rnd(1, 4)], q: Point = [across - n, p[1] + up], first = `${point(...p)} and ${point(...q)}`, off = Math.abs(across - 2 * n), all = off * off + up * up;
      const [lines, a, why]: Slip = pick<Slip>([
        [[first, `gaps: ${across} and ${up}`, `${X(across, 2)} + ${X(up, 2)} = ${far * far}`, `distance: ${far * far}`], 3, `${far * far} is the distance squared. Take the square root: √${far * far} = ${far}.`],
        [[first, `gaps: ${across} and ${up}`, `${across} + ${up} = ${across + up}`, `distance: ${across + up}`], 2, 'Square the gaps before you add them, and take the root after that. The straight way is shorter than the two gaps together.'],
        [[first, `gaps: ${off} and ${up}`, `${X(off, 2)} + ${X(up, 2)} = ${all}`, `distance: √${all}`], 1, `From −${n} to ${q[0]} is ${q[0]} − (−${n}) = ${across} steps, because you go past 0.`],
      ]);
      return { kind: 'mistake', q: `Someone finds the distance between two points. ${WHICH}`, lines, a, why, how: `The gaps are ${across} and ${up}. ${across * across} + ${up * up} = ${far * far}, so the distance is ${far}.`, steps: gapSteps(p, q) };
    },
  ],
  pyth: [
    () => {
      const [a, b, h] = right();
      return {
        q: `A right triangle has legs ${a} and ${b}. How long is the hypotenuse?`, a: h,
        miss: hypSlips(a, b, h),
        tip: `First find ${X(a, 2)} and ${X(b, 2)}. Then add them.`,
        how: `${a * a} + ${b * b} = ${h * h}, and that is ${h} × ${h}. So it is ${h}.`,
        steps: hypSteps(a, b),
      };
    },
    () => {
      const [a, b, h] = right();
      return {
        q: `A right triangle has hypotenuse ${h} and one leg ${b}. How long is the other leg?`, a,
        miss: legSlips(a, b, h),
        tip: `First find ${X(h, 2)} and ${X(b, 2)}. Then subtract.`,
        how: `${h * h} − ${b * b} = ${a * a}, and that is ${a} × ${a}. So it is ${a}.`,
        steps: legSteps(h, b),
      };
    },
    () => {
      const [a, b, h] = right(), hyp = pick([true, false]);
      return {
        q: 'How long is the side marked ?', a: hyp ? h : a,
        pic: hyp ? rightTriangle(a, b, [h, '?']) : pick([rightTriangle([a, '?'], b, h), rightTriangle(b, [a, '?'], h)]),
        miss: hyp ? hypSlips(a, b, h) : legSlips(a, b, h),
        tip: 'Which side is the longest one? It is across from the square corner. Is it the one that is missing?',
        how: hyp ? `The longest side is missing. ${a * a} + ${b * b} = ${h * h}, and that is ${h} × ${h}.` : `The longest side is ${h}. ${h * h} − ${b * b} = ${a * a}, and that is ${a} × ${a}.`,
        steps: hyp ? hypSteps(a, b) : legSteps(h, b),
      };
    },
    () => {
      const field = pick([[30, 40, 50], [60, 80, 100], [50, 120, 130], [90, 120, 150]]), boat = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]), screen = pick([[8, 15, 17], [12, 16, 20], [36, 48, 60]]), wire = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]]);
      const [q, [s, l, h], unit, leg] = pick<[story: Html, sides: number[], unit: string, leg?: true]>([
        [`A field is ${field[1]} m long and ${field[0]} m wide. A path goes from one corner to the corner across from it. How long is the path?`, field, 'm'],
        [`A boat goes ${boat[1]} km east and then ${boat[0]} km north. How far is it from the start, in a straight line?`, boat, 'km'],
        [`A screen is ${screen[1]} cm on one side and ${screen[0]} cm on the other. How long is it from one corner to the corner across from it?`, screen, 'cm'],
        [`A wire is ${wire[2]} m long. It goes from the top of a pole to a spot on the ground, ${wire[0]} m from the foot of the pole. How tall is the pole?`, wire, 'm', true],
      ]), a = leg ? l : h;
      return {
        q, a, unit,
        miss: leg ? legSlips(l, s, h) : hypSlips(l, s, h, 'That is the way around the corner. The straight line is shorter. Square both lengths, then add.'),
        tip: 'Draw it. Where is the square corner, and which side is across from it? That side is the longest.',
        how: leg ? `The wire is the longest side. ${c(h * h)} − ${s * s} = ${c(l * l)}, and that is ${l} × ${l}. So the pole is ${l} m tall.` : `The longest side is missing. ${c(l * l)} + ${c(s * s)} = ${c(h * h)}, and that is ${h} × ${h}. So it is ${h} ${unit}.`,
        steps: leg ? legSteps(h, s, `So the pole is ${l} m tall.`) : hypSteps(l, s, `So it is ${h} ${unit}.`),
      };
    },
    () => {
      const [a, b, h] = right(2), yes = pick([true, false]), [p, q] = [Math.min(a, b), Math.max(a, b)], far = yes ? h : h + pick(h - 1 > q ? [-1, 1] : [1]), all = a * a + b * b;
      return {
        q: `A triangle has sides ${p}, ${q} and ${far}. Does it have a right angle?`, a: yes ? 'Yes' : 'No', choices: ['Yes', 'No'],
        no: { [yes ? 'No' : 'Yes']: `Square the sides. ${p * p} + ${q * q} is ${all}, ${yes ? 'and' : 'but'} ${far} × ${far} is ${far * far}${yes ? ' too' : ''}.` },
        how: `${p * p} + ${q * q} = ${all}, and ${X(far, 2)} = ${far * far}. ${yes ? 'They are the same, so it has a right angle.' : 'They are not the same, so it has no right angle.'}`,
        steps: [
          ...squareSteps('In a right triangle, the squares of the two short sides add up to the square of the longest one. Check that.', p, q, '+'),
          { say: `Now square the longest side. ${far} × ${far} is ${far * far}.`, line: `${X(far, 2)} = <b>${far * far}</b>` },
          { say: yes ? `Both are ${all}. Yes, it has a right angle.` : `${all} and ${far * far} are not the same. No, it has no right angle.`, line: yes ? `${all} = ${far * far}` : `${all} ≠ ${far * far}` },
        ],
      };
    },
    () => {
      const [a, b, h] = right(), s = i('c'), all = a * a + b * b;
      const [lines, at, why, steps]: Worked = pick<Worked>([
        [[`legs ${b} and ?, hypotenuse ${h}`, `${X('?', 2)} = ${X(h, 2)} + ${X(b, 2)}`, `${X('?', 2)} = ${h * h + b * b}`, `? = √${h * h + b * b}`], 1, `The hypotenuse is known, and it is the longest side. So take ${X(b, 2)} away from ${X(h, 2)}.`, legSteps(h, b)],
        [[`legs ${a} and ${b}`, `${s}² = ${X(a, 2)} + ${X(b, 2)}`, `${s}² = ${2 * a} + ${2 * b}`, `${s}² = ${2 * a + 2 * b}`], 2, `${X(a, 2)} is ${a} × ${a}. That is ${a * a}, not ${2 * a}.`, hypSteps(a, b)],
        [[`legs ${a} and ${b}`, `${s}² = ${a * a} + ${b * b}`, `${s}² = ${all}`, `${s} = ${all}`], 3, `${all} is the side squared. Take the square root: √${all} = ${h}.`, hypSteps(a, b)],
        [[`legs ${a} and ${b}`, `${s} = ${a} + ${b}`, `${s} = ${a + b}`], 1, 'Square the legs before you add them. A straight line is shorter than the way around the corner.', hypSteps(a, b)],
      ]);
      return { kind: 'mistake', q: `Someone finds a side of a right triangle. ${WHICH}`, lines, a: at, why, how: 'The squares of the two legs add up to the square of the hypotenuse.', steps };
    },
  ],
  triples: [
    () => {
      const T = pick(TRIPLES), m = rnd(0, 2), k = T[2] === 5 ? pick([2, 3, 4, 5, 6].filter(k => k !== 3 - m)) : T[2] === 13 ? rnd(1, 2) : 1, s = T.map(side => side * k), two = (sides: number[]) => sides.filter((_, j) => j !== m).join(' and ');
      return {
        q: `The sides of a right triangle are ${list(s.map((side, j) => j === m ? '?' : side))}.<small>The longest side is last.</small>`, a: s[m],
        ...tripleHelp(T, k, m),
        how: k > 1 ? `${two(s)} are ${two(T)}, each times ${k}. The triple is ${T.join('-')}. So the missing side is ${T[m]} × ${k} = ${s[m]}.` : `The triple with ${two(T)} is ${T.join('-')}. So the missing side is ${s[m]}.`,
      };
    },
    () => {
      const [T, k] = pick<[number[], number]>([[TRIPLES[0], 5], [TRIPLES[0], 6], [TRIPLES[0], 7], [TRIPLES[0], 8], [TRIPLES[0], 9], [TRIPLES[0], 10], [TRIPLES[0], 20], [TRIPLES[1], 2], [TRIPLES[1], 3], [TRIPLES[1], 10], [TRIPLES[2], 2], [TRIPLES[2], 10], [TRIPLES[3], 1], [TRIPLES[3], 2]]), m = rnd(0, 2), [p, q, r] = T.map((side, j): Size => j === m ? [side * k, '?'] : side * k), flat = pick([true, false]);
      return {
        q: 'How long is the side marked ?', a: T[m] * k,
        pic: flat ? rightTriangle(q, p, r) : rightTriangle(p, q, r),
        ...tripleHelp(T, k, m),
        how: `The sides are ${T.join('-')}${k > 1 ? `, each times ${k}. ${T[m]} × ${k} = ${T[m] * k}` : ''}. So the missing side is ${T[m] * k}.`,
      };
    },
    () => {
      const T = pick(TRIPLES), k = T[2] === 5 ? rnd(3, 12) : pick([2, 3, 4, 10]), [from, to] = pick([[0, 2], [2, 0], [0, 1], [1, 2]]), names = ['shortest', 'middle', 'longest'], wrong = 3 - from - to;
      return {
        q: `A right triangle has the same shape as the one with sides ${list(T)}, but it is bigger. Its ${names[from]} side is ${T[from] * k}. How long is its ${names[to]} side?`, a: T[to] * k,
        miss: slips(T[to] * k, [[T[from] * k + T[to] - T[from], `You ${to > from ? 'added' : 'took away'} ${Math.abs(T[to] - T[from])}. But each side is multiplied by the same number.`], [T[wrong] * k, `That is the ${names[wrong]} side.`], [k, `That is how many times longer the sides are. Now multiply ${T[to]} by it.`]]),
        tip: `How many times ${T[from]} is ${T[from] * k}?`,
        how: `${T[from] * k} ÷ ${T[from]} = ${k}, so each side is ${k} times as long. ${T[to]} × ${k} = ${T[to] * k}.`,
        steps: [
          { say: `The ${names[from]} side was ${T[from]}, and now it is ${T[from] * k}. Divide to find how many times longer that is.`, line: `${T[from] * k} ÷ ${T[from]} = <b>${k}</b>` },
          { say: `Every side is ${k} times as long. The ${names[to]} side was ${T[to]}.`, line: `${T[to]} × ${k} = <b>${T[to] * k}</b>` },
        ],
      };
    },
    () => ({
      kind: 'all', q: 'Which sides make a right triangle?', how: 'Every multiple of 3-4-5, 5-12-13, 8-15-17 and 7-24-25 is a right triangle. For other sides, check the squares.',
      ...sift(
        ([[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 10], [1, 1], [1, 2], [2, 1], [3, 1]]).map(([t, k]) => { const [p, q, r] = TRIPLES[t].map(side => side * k); return [`${p}, ${q}, ${r}`, `${k > 1 ? `This is ${TRIPLES[t].join('-')}, each side times ${k}.` : `This is the triple ${TRIPLES[t].join('-')}.`} ${c(p * p)} + ${c(q * q)} is ${c(r * r)}, and so is ${r} × ${r}.`, `${X(p, 2)} + ${X(q, 2)} = ${X(r, 2)}`]; }),
        ([[4, 5, 6], [2, 3, 4], [5, 6, 7], [6, 7, 8], [6, 9, 12], [8, 10, 12], [5, 10, 12], [7, 8, 10], [8, 12, 15], [10, 12, 15], [6, 8, 11], [9, 12, 14]]).map(([p, q, r]) => [`${p}, ${q}, ${r}`, `${p * p} + ${q * q} is ${p * p + q * q}, but ${r} × ${r} is ${r * r}.`, `${X(p, 2)} + ${X(q, 2)} ≠ ${X(r, 2)}`]),
      ),
    }),
    () => {
      const [T, k] = pick<[number[], number]>([[TRIPLES[0], 3], [TRIPLES[0], 4], [TRIPLES[0], 5], [TRIPLES[0], 6], [TRIPLES[1], 2], [TRIPLES[1], 3]]), [p, q, r] = T.map(side => side * k), name = T.join('-');
      const [lines, a, why, m] = pick<[lines: Html[], a: number, why: Html, m: number]>([
        [[`${p}, ${q} and ?`, `${p} ÷ ${k} = ${T[0]} and ${q} ÷ ${k} = ${T[1]}`, `The triple is ${name}`, `? = ${T[2]}`], 3, `${T[2]} is the side in ${name}. Multiply it by ${k} again: ${T[2]} × ${k} = ${r}.`, 2],
        [[`${p}, ${q} and ?`, `${p} + ${q} = ${p + q}`, `? = ${p + q}`], 1, `The sides do not add up. ${p}, ${q} and ${r} are ${name}, each times ${k}.`, 2],
        [[`${p}, ? and ${r}`, `${p} ÷ ${k} = ${T[0]} and ${r} ÷ ${k} = ${T[2]}`, `${T[2]} − ${T[0]} = ${T[2] - T[0]}`, `? = ${T[2] - T[0]} × ${k} = ${(T[2] - T[0]) * k}`], 2, `Do not subtract the sides. The triple with ${T[0]} and ${T[2]} is ${name}, so the missing one is ${T[1]}.`, 1],
        [[`${p}, ${q} and ?`, `${p} ÷ ${k} = ${T[0]} and ${q} ÷ ${k} = ${T[1]}`, `The triple is ${name}`, `? = ${T[2]} + ${k} = ${T[2] + k}`], 3, `The sides were divided by ${k}. So multiply by ${k} to go back: ${T[2]} × ${k} = ${r}.`, 2],
      ]);
      return { kind: 'mistake', q: `Someone finds a side of a right triangle. The longest side is last. ${WHICH}`, lines, a, why, how: `The sides are ${name}, each times ${k}. That makes ${p}, ${q} and ${r}.`, steps: tripleHelp(T, k, m).steps };
    },
  ],
  trisum: [
    () => {
      const a = rnd(25, 90); let b = rnd(25, 150 - a); if (a + b === 90) b++;   /* or adding the two, a mistake, would give the right answer */
      return {
        q: `Two angles of a triangle are ${a}° and ${b}°. What is the third?`, a: 180 - a - b, unit: '°',
        miss: thirdSlips(a, b),
        tip: `First add ${a} and ${b}. The third angle is what is left of 180°.`,
        how: `${a}° + ${b}° = ${a + b}°, and 180° − ${a + b}° = ${180 - a - b}°.`,
        steps: thirdSteps(a, b),
      };
    },
    () => {
      let A: number[]; do { const a = rnd(32, 84), b = rnd(32, 84); A = [a, b, 180 - a - b]; } while (A[2] < 32 || A[2] > 105 || A.includes(90));
      const m = rnd(0, 2), [p, q] = A.filter((_, k) => k !== m), [l, r, t] = A.map((s, k): Size => k === m ? [s, '?'] : deg(s));
      return {
        q: 'How big is the angle marked ?', a: A[m], unit: '°',
        pic: angles(l, r, t),
        miss: thirdSlips(p, q),
        tip: `First add ${p} and ${q}. The third angle is what is left of 180°.`,
        how: `${p}° + ${q}° = ${p + q}°, and 180° − ${p + q}° = ${A[m]}°.`,
        steps: thirdSteps(p, q),
      };
    },
    () => {
      const a = pick([25, 30, 35, 40, 50, 55, 65, 70, 75, 80]), t = 180 - 2 * a;
      return {
        q: `A triangle has two equal angles. The third angle is ${t}°. How big is each of the two equal ones?`, a, unit: '°',
        miss: slips(a, [[2 * a, 'That is the two equal angles together. Share it between them.'], [t, `${t}° is the third angle. The other two share what is left of 180°.`], [t / 2, `Do not halve ${t}°. First take it away from 180°, then halve what is left.`], [(360 - t) / 2, 'A triangle has 180°, not 360°.']]),
        tip: `How much is left of 180° when you take ${t}° away? The two equal angles share that.`,
        how: `180° − ${t}° = ${2 * a}°. Two equal angles share it: ${2 * a}° ÷ 2 = ${a}°.`,
        steps: [
          { say: `The three angles make 180° together. Take the ${t}° away.`, line: `180° − ${t}° = <b>${2 * a}°</b>` },
          { say: `The two equal angles share ${2 * a}°. So divide by 2.`, line: `${2 * a}° ÷ 2 = <b>${a}°</b>` },
        ],
      };
    },
    () => {
      const [z, k] = pick([[33, 2], [35, 2], [37, 2], [38, 2], [40, 2], [42, 2], [44, 2], [25, 3], [26, 3], [28, 3], [32, 3]]), t = 180 - z * (k + 1), rest = z * (k + 1);
      return {
        q: `What is ${x}?`, a: z,
        pic: angles([z, x], [t, `${t}°`], [z * k, `${k}${x}`]),
        miss: slips(z, [[rest, `That is ${x} and ${k}${x} together. They are ${k + 1}${x}, so divide by ${k + 1}.`], [z * k, `That is the angle ${k}${x}. The question asks for ${x}.`], [rest / k, `${x} and ${k}${x} together are ${k + 1}${x}. So divide by ${k + 1}, not by ${k}.`], [t, `${t}° is the third angle. Take it away from 180° first.`]]),
        tip: `${x} and ${k}${x} together are ${k + 1}${x}. How much is left of 180° for them?`,
        how: `${k + 1}${x} + ${t} = 180, so ${k + 1}${x} = ${rest}. ${rest} ÷ ${k + 1} = ${z}.`,
        steps: [
          { say: 'The three angles make 180° together.', line: `<u>${x} + ${k}${x}</u> + ${t} = 180` },
          { say: `One ${x} and ${k} more make ${k + 1}${x}.`, line: `<b>${k + 1}${x}</b> + ${t} = 180` },
          { say: `Take ${t} away from both sides.`, line: `${k + 1}${x} = <u>180 − ${t}</u>` },
          { say: `180 − ${t} is ${rest}.`, line: `${k + 1}${x} = <b>${rest}</b>` },
          { say: `Divide both sides by ${k + 1}.`, line: `${x} = <u>${rest} ÷ ${k + 1}</u>` },
          { say: `${rest} ÷ ${k + 1} is ${z}.`, line: `${x} = <b>${z}</b>` },
        ],
      };
    },
    () => {
      const p = 10 * rnd(3, 7) + rnd(5, 9), q = 10 * rnd(2, 4) + rnd(5, 9), sum = p + q, a = pick([25, 35, 40, 50, 55, 70, 75]), t = 180 - 2 * a, first = `${p}°, ${q}° and ?`;
      const [lines, at, why, steps]: Worked = pick<Worked>([
        [[first, `${p}° + ${q}° = ${sum}°`, `360° − ${sum}° = ${360 - sum}°`, `? = ${360 - sum}°`], 2, 'The three angles of a triangle make 180°, not 360°.', thirdSteps(p, q)],
        [[first, `180° − ${p}° = ${180 - p}°`, `? = ${180 - p}°`], 2, `Take away ${q}° too. ${180 - p}° is what the other two angles have together.`, thirdSteps(p, q)],
        [[first, `${p}° + ${q}° = ${sum - 10}°`, `180° − ${sum - 10}° = ${190 - sum}°`, `? = ${190 - sum}°`], 1, `${p % 10} + ${q % 10} is ${p % 10 + q % 10}. So there is one more ten, and ${p} + ${q} is ${sum}.`, thirdSteps(p, q)],
        [[`Two equal angles and one of ${t}°`, `180° − ${t}° = ${2 * a}°`, `Each one is ${2 * a}°`], 2, `${2 * a}° is for both equal angles together. Each one is half of it, ${a}°.`, [{ say: `The three angles make 180° together. Take the ${t}° away.`, line: `180° − ${t}° = <b>${2 * a}°</b>` }, { say: 'The two equal angles share that.', line: `${2 * a}° ÷ 2 = <b>${a}°</b>` }]],
      ]);
      return { kind: 'mistake', q: `Someone finds an angle of a triangle. ${WHICH}`, lines, a: at, why, how: 'The three angles make 180° together. Take the known ones away. What is left belongs to the others.', steps };
    },
  ],
  extang: [
    () => {
      let a: number, b: number; do { a = rnd(25, 80); b = rnd(25, 80); } while (a + b === 90);   // the angle inside would be the same
      return {
        q: `In a triangle, angles A and B are ${a}° and ${b}°. What is the exterior angle at C?<small>The exterior angle is outside, where one side goes on past C.</small>`, a: a + b, unit: '°',
        miss: outsideSlips(a, b),
        tip: 'The outside angle at C does not touch A or B. Add those two angles.',
        how: `Angles A and B make 180° together with the inside angle at C. The outside angle does too. So it is as big as A and B together: ${a} + ${b} = ${a + b}.`,
        steps: [
          { say: 'The angles A, B and the inside angle at C make 180° together.', line: 'A + B + inside = 180°' },
          { say: 'The outside and the inside angle at C lie on a straight line. They make 180° too.', line: 'outside + inside = 180°' },
          { say: 'The inside angle is in both. So the outside angle is as big as A and B together.', line: 'outside = A + B' },
          { say: 'Add the two angles.', line: `${a}° + ${b}° = <b>${a + b}°</b>` },
        ],
      };
    },
    () => {
      const [a, b, far] = outer();
      return {
        q: 'How big is the angle marked ?', a: a + b, unit: '°',
        pic: withOutside(deg(a), [far, ''], deg(b), [a + b, '?']),
        miss: outsideSlips(a, b),
        tip: 'Two angles of the triangle do not touch the one outside. Add them.',
        how: `The two angles that do not touch it are ${a}° and ${b}°. ${a} + ${b} = ${a + b}.`,
        steps: [{ say: `The angle marked ? is outside. The two angles that do not touch it are ${a}° and ${b}°.`, line: `? = <u>${a}° + ${b}°</u>` }, { say: 'The outside angle is as big as those two together.', line: `? = <b>${a + b}°</b>` }],
      };
    },
    () => {
      const [a, b, far] = outer(), left = pick([true, false]), out = a + b;
      return {
        q: 'How big is the angle marked ?', a, unit: '°',
        pic: left ? withOutside([a, '?'], [far, ''], deg(b), deg(out)) : withOutside(deg(b), [far, ''], [a, '?'], deg(out)),
        miss: slips(a, [[out + b, `The outside angle, ${out}°, is already the two far angles together. So subtract.`], [180 - out, 'That is the inside angle next to the outside one.'], [180 - b, `Use the angle outside. ${out}° is the two far angles together.`]]),
        tip: `The outside angle, ${out}°, is as big as the two angles that do not touch it.`,
        how: `${b}° and ? make the outside angle, ${out}°. ${out} − ${b} = ${a}.`,
        steps: [
          { say: 'The outside angle is as big as the two angles that do not touch it.', line: `? + ${b}° = ${out}°` },
          { say: `Take ${b}° away from both sides.`, line: `? = <u>${out}° − ${b}°</u>` },
          { say: `${out} − ${b} is ${a}.`, line: `? = <b>${a}°</b>` },
        ],
      };
    },
    () => {
      const [z, k] = pick([[32, 2], [33, 2], [35, 2], [37, 2], [38, 2], [40, 2], [42, 2], [44, 2], [25, 3], [26, 3], [28, 3], [32, 3]]), out = z * (k + 1);
      return {
        q: `What is ${x}?`, a: z,
        pic: withOutside([z, x], [180 - out, ''], [z * k, `${k}${x}`], deg(out)),
        miss: slips(z, [[z * k, `That is the angle ${k}${x}. The question asks for ${x}.`], [out / k, `${x} and ${k}${x} together are ${k + 1}${x}. So divide by ${k + 1}, not by ${k}.`], [(180 - out) / (k + 1), `The two far angles make ${out}° together. They do not make the angle inside, ${180 - out}°.`]]),
        tip: `${x} and ${k}${x} together are as big as the outside angle.`,
        how: `${x} + ${k}${x} = ${k + 1}${x}, and that is ${out}. ${out} ÷ ${k + 1} = ${z}.`,
        steps: [
          { say: 'The two angles that do not touch the outside angle are as big as it together.', line: `<u>${x} + ${k}${x}</u> = ${out}` },
          { say: `One ${x} and ${k} more make ${k + 1}${x}.`, line: `<b>${k + 1}${x}</b> = ${out}` },
          { say: `Divide both sides by ${k + 1}.`, line: `${x} = <u>${out} ÷ ${k + 1}</u>` },
          { say: `${out} ÷ ${k + 1} is ${z}.`, line: `${x} = <b>${z}</b>` },
        ],
      };
    },
    () => {
      const [a, b, far] = outer(), touch = pick([true, false]);
      const [lines, at, why]: Slip = touch
        ? [['Find the angle marked ?', `Take the angles ${a}° and ${far}°`, `${a}° + ${far}° = ${a + far}°`, `? = ${a + far}°`], 1, `The ${far}° angle touches the one outside. Take the two that do not touch it: ${a}° and ${b}°.`]
        : [['Find the angle marked ?', `${a}° + ${b}° = ${a + b}°`, `180° − ${a + b}° = ${far}°`, `? = ${far}°`], 3, `${far}° is the angle inside, next to the one marked ?. The angle outside is ${a + b}°.`];
      return {
        kind: 'mistake', q: WHICH, lines, a: at, why,
        pic: withOutside(deg(a), touch ? deg(far) : [far, ''], deg(b), [a + b, '?']),
        how: `The two angles that do not touch it are ${a}° and ${b}°. ${a} + ${b} = ${a + b}.`,
        steps: [{ say: `The two angles that do not touch the one outside are ${a}° and ${b}°.`, line: `? = <u>${a}° + ${b}°</u>` }, { say: 'The outside angle is as big as those two together.', line: `? = <b>${a + b}°</b>` }],
      };
    },
  ],
  parl: [
    () => {
      const a = rnd(30, 85), s = pick(['corresponding', 'alternate interior']), where = s === 'corresponding' ? 'They are in the same spot at each crossing' : 'They sit in the two corners of a Z';
      return {
        q: `A line crosses two parallel lines. One angle is ${a}°. What is its ${s} angle?`, a, unit: '°',
        miss: slips(a, [[180 - a, 'That is the angle next to it on the straight line. This pair is equal.'], [90 - a, 'There is no square corner here. This pair is equal.']]),
        tip: `${where}. How do two such angles compare?`,
        how: `${where}, and the lines are parallel. So they are equal: ${a}°.`,
        steps: [
          { say: `Look at where ${s} angles are. ${where}.`, line: `${a}° and ?` },
          { say: `The lines are parallel, so ${s === 'corresponding' ? 'you can slide one crossing onto the other. The two angles fit on each other' : 'both corners of the Z open the same way'}. They are equal.`, line: `? = <b>${a}°</b>` },
        ],
      };
    },
    () => {
      const small = pick([rnd(40, 80), rnd(100, 140)]), { p, q, apart } = twoSpots([0, 1, 2, 3]), v = inSpot(small, p), a = inSpot(small, q);
      return {
        q: 'The two lines with arrows are parallel. How big is the angle marked ?', a, unit: '°',
        pic: parallels(small, { [p]: `${v}°`, [q]: '?' }),
        miss: [[180 - a, apart % 2 ? 'These two are not equal. One is smaller than a square corner, and the other is bigger.' : apart ? 'Look at their size. The two angles are equal, because the angle in the same spot is across from the one marked ?.' : 'The two angles are in the same spot at each crossing. So they are equal.']],
        tip: `Slide one crossing onto the other. Where does the ${v}° angle land?`,
        how: apart % 2 ? `The angle in the same spot is ${v}° too. The one marked ? is next to it on a straight line, and 180° − ${v}° = ${a}°.` : apart ? `The angle in the same spot is ${v}° too. The one marked ? is across from it, so it is ${a}°.` : `The two angles are in the same spot at each crossing. So they are equal: ${a}°.`,
        steps: crossSteps(v, apart),
      };
    },
    () => {
      const k = rnd(2, 5), { p, q, apart } = twoSpots([0, 2]), z = pick([...Array(40).keys()].filter(n => n > 9 && (k * n >= 42 && k * n <= 80 || k * n >= 100 && k * n <= 138))), v = k * z;
      return {
        q: `The two lines with arrows are parallel. What is ${x}?`, a: z,
        pic: parallels(inSpot(v, p), { [p]: `${v}°`, [q]: `${k}${x}°` }),
        miss: slips(z, [[v, `That is the whole angle, ${k}${x}. Divide by ${k} to get ${x}.`], [(180 - v) / k, 'They do not add up to 180° here. This pair is equal.'], [v - k, `${k}${x} is ${k} times ${x}. So divide by ${k}. Do not subtract.`]]),
        tip: `The two angles are equal. So ${k}${x} = ${v}.`,
        how: `The two angles are equal, so ${k}${x} = ${v}. Divide by ${k}: ${x} = ${z}.`,
        steps: [
          { say: apart ? 'Slide one crossing onto the other. Then the two angles are across from each other, so they are equal.' : 'The two angles are in the same spot at each crossing. So they are equal.', line: `${k}${x} = ${v}` },
          { say: `Divide both sides by ${k}.`, line: `${x} = <u>${v} ÷ ${k}</u>` },
          { say: `${v} ÷ ${k} is ${z}.`, line: `${x} = <b>${z}</b>` },
        ],
      };
    },
    () => {
      const lean = pick([rnd(50, 75), rnd(105, 130)]), n = pick(SPOTS), twin = n < 5 ? n + 4 : n - 4, option = (k: Spot): Option => {
        const near = n < 5 === k < 5, d = (k - n + 8) % 4;
        const why = d === 0 ? `Angles ${n} and ${k} are in the same spot at each crossing. They are equal.` : d === 2 ? near ? `Angles ${n} and ${k} are across from each other. They are equal.` : `Angle ${twin} is in the same spot as ${n}, and ${k} is across from ${twin}. So they are equal.`
          : near ? `Angles ${n} and ${k} are next to each other on a straight line. They make 180° together.` : `Angle ${twin} is in the same spot as ${n}, and ${k} is next to ${twin} on a straight line. So ${n} and ${k} make 180° together.`;
        return [`angle ${k}`, why, d % 2 ? `angle ${n} + angle ${k} = 180°` : `angle ${n} = angle ${k}`];
      };
      return {
        kind: 'all', q: `The two lines with arrows are parallel. Which angles are as big as angle ${n}?`, how: 'Two angles in the same spot are equal, and two angles across from each other are equal. Two angles side by side make 180°.',
        pic: parallels(lean, Object.fromEntries(SPOTS.map(k => [k, `${k}`]))),
        ...sift(SPOTS.filter(k => k !== n && (k - n) % 2 === 0).map(option), SPOTS.filter(k => (k - n) % 2).map(option)),
      };
    },
    () => {
      const a = rnd(50, 80), k = pick([3, 4, 5]), z = pick([15, 16, 18, 20, 21, 24].filter(n => k * n < 88 && k * n !== 45 && (180 - k * n) % k === 0)), v = k * z, up = 180 - a;
      const equal: Stop[] = [{ say: 'The two angles are in the same spot at each crossing. So they are equal.', line: `${k}${x} = ${v}` }, { say: `Divide both sides by ${k}.`, line: `${x} = <u>${v} ÷ ${k}</u>` }, { say: `${v} ÷ ${k} is ${z}.`, line: `${x} = <b>${z}</b>` }];
      const [lines, at, why, steps]: Worked = pick<Worked>([
        [[`Corresponding angles: ${a}° and ?`, `${a}° + ? = 180°`, `? = ${up}°`], 1, 'Corresponding angles are in the same spot at each crossing. They are equal. They do not make 180°.', crossSteps(a, 0)],
        [[`Corresponding angles: ${v}° and ${k}${x}°`, `${k}${x} + ${v} = 180`, `${k}${x} = ${180 - v}`, `${x} = ${(180 - v) / k}`], 1, `Corresponding angles are equal. So ${k}${x} = ${v}.`, equal],
        [[`Corresponding angles: ${v}° and ${k}${x}°`, `${k}${x} = ${v}`, `${x} = ${v} − ${k}`, `${x} = ${v - k}`], 2, `${k}${x} is ${k} times ${x}. So divide both sides by ${k}.`, equal],
      ]);
      return { kind: 'mistake', q: `A line crosses two parallel lines. ${WHICH}`, lines, a: at, why, how: 'Corresponding angles are in the same spot at each crossing, and they are equal.', steps };
    },
  ],
  vcyl: [
    () => {
      const r = pick([2, 3, 4, 5, 6, 7, 8, 10]), h = rnd(3, 10);
      return {
        q: `A cylinder has radius ${r} and height ${h}. Its volume is ? π`, a: r * r * h, unit: 'π',
        miss: canSlips(r, h),
        tip: `First find the circle at the bottom: π × ${r} × ${r}.`,
        how: `The circle is π × ${r} × ${r} = ${r * r}π. The cylinder is ${h} high, and ${r * r}π × ${h} = ${r * r * h}π.`,
        steps: canSteps(r, h),
      };
    },
    () => {
      const r = rnd(2, 8), h = rnd(2, 10), across = pick([true, false]);
      return {
        q: 'The volume of this cylinder is ? π', a: r * r * h, unit: 'π',
        pic: cylinder(across ? 2 * r : r, h, across),
        miss: canSlips(r, h),
        tip: across ? `The ${2 * r} goes all the way across. Find the radius first.` : `First find the circle: π × ${r} × ${r}.`,
        how: `${across ? `The radius is half of ${2 * r}, and that is ${r}. ` : ''}The circle is π × ${r} × ${r} = ${r * r}π, and ${r * r}π × ${h} = ${r * r * h}π.`,
        steps: [...(across ? [half(2 * r)] : []), ...canSteps(r, h)],
      };
    },
    () => {
      const r = rnd(2, 6), h = pick([3, 4, 5, 7, 8, 10].filter(n => n !== r)), V = r * r * h, tall = pick([true, false]);
      return tall ? {
        q: `A cylinder has radius ${r} and volume ${V}π. How high is it?`, a: h,
        miss: slips(h, [[V / r, `The circle is π × ${r} × ${r}. Divide by ${r} once more.`], [V / 2 / r, `The circle is π × ${r} × ${r}. That is ${r * r}π, not ${2 * r}π.`]]),
        tip: `First find the circle at the bottom: π × ${r} × ${r}.`,
        how: `The circle is ${r * r}π. ${V}π ÷ ${r * r}π = ${h}.`,
        steps: [canSteps(r, h)[0], { say: 'The volume is the circle times the height. So divide the volume by the circle. Both have π, so π cancels.', line: `${V} ÷ ${r * r} = <b>${h}</b>` }],
      } : {
        q: `A cylinder is ${h} high and has volume ${V}π. What is its radius?`, a: r,
        miss: slips(r, [[r * r, 'That is radius × radius. Which number times itself makes it?'], [r * r / 2, `Do not halve ${r * r}. Which number times itself is ${r * r}?`]]),
        tip: `The volume is the circle times the height. So divide ${V} by ${h} first.`,
        how: `${V}π ÷ ${h} = ${r * r}π, so radius × radius is ${r * r}. ${r} × ${r} = ${r * r}, so the radius is ${r}.`,
        steps: [
          { say: 'The volume is the circle times the height. So divide it by the height to get the circle.', line: `${V}π ÷ ${h} = <b>${r * r}π</b>` },
          { say: `The circle is π × radius × radius. Which number times itself is ${r * r}? It is ${r}.`, line: `√${r * r} = <b>${r}</b>` },
        ],
      };
    },
    () => {
      const r = rnd(2, 5), tall = rnd(8, 15), deep = rnd(1, 2), high = rnd(3, 8);
      const [story, wide, h, unit] = pick<[Html, number, number, string]>([
        [`A round pool is ${2 * r} m wide and ${deep} m deep. How much water does it hold?`, 2 * r, deep, 'π m³'],
        [`A can is ${tall} cm high. Its top is ${2 * r} cm wide. How much does it hold?`, 2 * r, tall, 'π cm³'],
        [`A round water tank is ${high} m high, and its radius is ${r} m. How much water does it hold?`, r, high, 'π m³'],
        [`A candle is ${tall} cm high, and its radius is ${r} cm. How much wax is in it?`, r, tall, 'π cm³'],
      ]), V = r * r * h;
      return {
        q: story, a: V, unit,
        miss: canSlips(r, h),
        tip: wide > r ? `It is ${wide} wide. Halve that to get the radius first.` : `First find the circle at the bottom: π × ${r} × ${r}.`,
        how: `The radius is ${r}. The circle is π × ${r} × ${r} = ${r * r}π, and ${r * r}π × ${h} = ${V}π.`,
        steps: [...(wide > r ? [half(wide)] : []), ...canSteps(r, h, `The volume is ${V}${unit}.`)],
      };
    },
    () => {
      const r = rnd(3, 7), h = pick([4, 5, 8, 9, 10]), all = `π × ${X(r, 2)} × ${h}`, wide = rnd(0, 3) === 0;
      const [lines, a, why]: Slip = wide ? [['Find the volume of this can', `circle: π × ${2 * r} × ${2 * r} = ${4 * r * r}π`, `${4 * r * r}π × ${h} = ${4 * r * r * h}π`, `volume: ${4 * r * r * h}π`], 1, `The ${2 * r} goes all the way across. The radius is half of it, ${r}.`] : pick<Slip>([
        [[all, `= π × ${2 * r} × ${h}`, `= π × ${2 * r * h}`, `= ${2 * r * h}π`], 1, `${X(r, 2)} is ${r} × ${r}. That is ${r * r}, not ${2 * r}.`],
        [[all, `= ${r * r}π × ${h}`, `= (${r * r} + ${h})π`, `= ${r * r + h}π`], 2, `The circle is multiplied by the height. ${r * r} × ${h} is ${r * r * h}.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, pic: wide ? cylinder(2 * r, h, true) : undefined, how: `The circle is π × ${r} × ${r} = ${r * r}π, and ${r * r}π × ${h} = ${r * r * h}π.`, steps: [...(wide ? [half(2 * r)] : []), ...canSteps(r, h)] };
    },
  ],
  vcone: [
    () => {
      const r = rnd(3, 6), h = 3 * rnd(1, 4);
      return {
        q: `A cone has radius ${r} and height ${h}. Its volume is ? π`, a: r * r * h / 3, unit: 'π',
        miss: coneSlips(r, h),
        tip: `First find what a can of the same size holds: π × ${r} × ${r} × ${h}.`,
        how: `The can holds π × ${r} × ${r} × ${h} = ${r * r * h}π. The cone holds a third of that: ${r * r * h / 3}π.`,
        steps: coneSteps(r, h),
      };
    },
    () => {
      const [r, h, side] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [8, 15, 17], [9, 12, 15], [6, 7], [3, 7], [3, 8], [2, 6], [4, 9], [6, 5], [3, 10]]);
      return {
        q: 'The volume of this cone is ? π', a: r * r * h / 3, unit: 'π',
        pic: cone(r, h, side),
        miss: [...slips(r * r * h / 3, side ? [[r * r * side / 3, `You used the slanted side, ${side}. The height goes straight up, and it is ${h}.`], [r * r * side, `You used the slanted side, ${side}. The height goes straight up, and it is ${h}.`]] : []), ...coneSlips(r, h)],
        tip: `Which number goes straight up from the bottom to the tip? That is the height.`,
        how: `A can of this size holds π × ${r} × ${r} × ${h} = ${r * r * h}π. The cone holds a third of that: ${r * r * h / 3}π.`,
        steps: coneSteps(r, h),
      };
    },
    () => {
      const r = rnd(2, 6), h = 3 * rnd(1, 5), V = r * r * h / 3;
      return {
        q: `A cone has radius ${r} and volume ${V}π. How high is it?`, a: h,
        miss: slips(h, [[h / 3, 'You left out the third. A can of the same size holds 3 times as much as the cone, so multiply by 3 first.'], [h / 9, 'Multiply the volume by 3. Do not divide it.'], [3 * V / r, `The circle is π × ${r} × ${r}. Divide by ${r} once more.`], [3 * V / 2 / r, `The circle is π × ${r} × ${r}. That is ${r * r}π, not ${2 * r}π.`]]),
        tip: 'How much does a can of the same size hold? It is 3 times as much as the cone.',
        how: `The can around it holds ${V}π × 3 = ${3 * V}π. The circle is ${r * r}π, and ${3 * V} ÷ ${r * r} = ${h}.`,
        steps: [
          { say: 'A can with the same circle and the same height holds 3 times as much.', line: `${V}π × 3 = <b>${3 * V}π</b>` },
          { say: 'Find the circle at the bottom.', line: `π × ${r} × ${r} = <b>${r * r}π</b>` },
          { say: 'The can is the circle times the height. So divide by the circle. Both have π, so π cancels.', line: `${3 * V} ÷ ${r * r} = <b>${h}</b>` },
        ],
      };
    },
    () => {
      const full = 30 * rnd(6, 20), part = full / 3, small = pick([true, false]);
      return {
        q: `A paper cone and a can have the same round top, and they are the same height. ${small ? `The can holds ${full} mL. How much does the cone hold?` : `The cone holds ${part} mL. How much does the can hold?`}`, a: small ? part : full, unit: 'mL',
        miss: small ? [[full / 2, 'A cone is a third of the can, not half.'], [3 * full, 'The cone holds less than the can. Divide by 3.'], [full, 'The cone gets thin at one end. It holds less than the can.']] : [[2 * part, 'The can holds 3 times as much as the cone, not twice as much.'], [part / 3, 'The can holds more than the cone. Multiply by 3.'], [part, 'The cone gets thin at one end. The can holds more.']],
        tip: 'How many full cones of water fill the can?',
        how: `Three full cones fill the can. ${small ? `${full} ÷ 3 = ${part}` : `${part} × 3 = ${full}`}, so the ${small ? 'cone' : 'can'} holds ${small ? part : full} mL.`,
        steps: [
          { say: 'Three full cones of water fill the can.', line: 'can = 3 × cone' },
          { say: small ? `So the cone holds a third of the can. That is ${part} mL.` : `So the can holds 3 times as much as the cone. That is ${full} mL.`, line: small ? `${full} ÷ 3 = <b>${part}</b>` : `${part} × 3 = <b>${full}</b>` },
        ],
      };
    },
    () => {
      const [r, h, side] = pick([[3, 4, 5], [6, 8, 10], [4, 3, 5], [8, 6, 10], [9, 12, 15]]), can = r * r * h, lean = pick([true, false]), R = rnd(3, 6), H = 6 * rnd(1, 2), whole = R * R * H;
      const [lines, a, why]: Slip = lean ? [['Find the volume of this cone', `circle: π × ${r} × ${r} = ${r * r}π`, `can: ${r * r}π × ${side} = ${r * r * side}π`, `cone: ${r * r * side}π ÷ 3 = ${+(r * r * side / 3).toFixed(1)}π`], 2, `The ${side} is the slanted side. The height goes straight up, and it is ${h}.`] : pick<Slip>([
        [[`radius ${R}, height ${H}`, `circle: π × ${R} × ${R} = ${R * R}π`, `can: ${R * R}π × ${H} = ${whole}π`, `cone: ${whole}π ÷ 2 = ${whole / 2}π`], 3, 'A cone is a third of the can. Divide by 3, not by 2.'],
        [[`radius ${R}, height ${H}`, `circle: π × ${R} × 2 = ${2 * R}π`, `can: ${2 * R}π × ${H} = ${2 * R * H}π`, `cone: ${2 * R * H}π ÷ 3 = ${2 * R * H / 3}π`], 1, `The circle is π × ${R} × ${R}. That is ${R * R}π, not ${2 * R}π.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, pic: lean ? cone(r, h, side) : undefined, how: lean ? `The can holds ${r * r}π × ${h} = ${can}π. The cone holds a third: ${can / 3}π.` : `The can holds ${R * R}π × ${H} = ${whole}π. The cone holds a third: ${whole / 3}π.`, steps: lean ? coneSteps(r, h) : coneSteps(R, H) };
    },
  ],
  vsph: [
    () => {
      const r = pick([3, 6, 9, 12, 15, 30]);
      return {
        q: `A sphere has radius ${r}. Its volume is ? π`, a: ballOf(r), unit: 'π',
        miss: ballSlips(r),
        tip: `First find ${X(r, 3)}. Then multiply by 4 and divide by 3.`,
        how: `${r} × ${r} × ${r} = ${c(r ** 3)}. ${c(r ** 3)} × 4 = ${c(4 * r ** 3)}, and ${c(4 * r ** 3)} ÷ 3 = ${c(ballOf(r))}. So it is ${c(ballOf(r))}π.`,
        steps: ballSteps(r),
      };
    },
    () => {
      const r = pick([3, 6, 9, 12, 15]), across = rnd(0, 2) > 0;
      return {
        q: 'The volume of this ball is ? π', a: ballOf(r), unit: 'π',
        pic: ball(across ? 2 * r : r, across),
        miss: ballSlips(r),
        tip: across ? `The ${2 * r} goes all the way across. Find the radius first.` : `First find ${X(r, 3)}. Then multiply by 4 and divide by 3.`,
        how: `${across ? `The radius is half of ${2 * r}, and that is ${r}. ` : ''}${X(r, 3)} = ${c(r ** 3)}, and ${F(4, 3)} of that is ${c(ballOf(r))}.`,
        steps: [...(across ? [half(2 * r)] : []), ...ballSteps(r)],
      };
    },
    () => {
      const r = pick([3, 6, 9, 30]), V = ballOf(r), wide = pick([true, false]);
      return {
        q: `A ball has a volume of ${c(V)}π. ${wide ? 'How wide is it, all the way across?' : 'What is its radius?'}`, a: wide ? 2 * r : r,
        miss: slips(wide ? 2 * r : r, [[wide ? r : 2 * r, wide ? 'That is the radius. The width goes all the way across, so it is twice as much.' : 'That is the whole width. The radius is half of it.'], [r ** 3, `That is the radius cubed. Which number, used 3 times, makes ${c(r ** 3)}?`], [r ** 3 / 3, `Do not divide by 3 to undo a cube. Which number, used 3 times, makes ${c(r ** 3)}?`]]),
        tip: `Go back: multiply ${c(V)} by 3, then divide by 4. That gives the radius cubed.`,
        how: `${c(V)} × 3 = ${c(3 * V)}, and ${c(3 * V)} ÷ 4 = ${c(r ** 3)}. ${copies(r, 3)} = ${c(r ** 3)}, so the radius is ${r}${wide ? ` and the width is ${2 * r}` : ''}.`,
        steps: [
          { say: `The volume is ${F(4, 3)} × π × radius³. Go back from the end. First undo the ÷ 3.`, line: `${c(V)} × 3 = <b>${c(3 * V)}</b>` },
          { say: 'Then undo the × 4.', line: `${c(3 * V)} ÷ 4 = <b>${c(r ** 3)}</b>` },
          { say: `That is the radius cubed. Which number, used 3 times, makes ${c(r ** 3)}? It is ${r}.`, line: `∛${c(r ** 3)} = <b>${r}</b>` },
          ...(wide ? [{ say: 'The width is twice the radius.', line: `2 × ${r} = <b>${2 * r}</b>` }] : []),
        ],
      };
    },
    () => {
      const bowl = pick([true, false]), r = bowl ? pick([6, 9, 12, 15]) : 3, n = rnd(2, 6), V = ballOf(r), a = bowl ? V / 2 : n * V;
      return {
        q: bowl ? `A bowl is half of a ball with a radius of ${r} cm. How much does it hold?` : `A tube holds ${n} balls. Each ball has a radius of ${r} cm. How much space do the balls take up together?`, a, unit: 'π cm³',
        miss: slips(a, [[V, bowl ? 'That is a whole ball. The bowl is half of it.' : `That is one ball. There are ${n}.`], ...(bowl ? [[2 * V, 'The bowl is half of a ball. Divide by 2.']] satisfies Miss : []), ...ballSlips(r).map(([slip, why]): Miss[number] => [bowl ? slip / 2 : n * slip, why])]),
        tip: `First find one whole ball: ${F(4, 3)} × π × ${X(r, 3)}.`,
        how: `One ball is ${F(4, 3)} × π × ${c(r ** 3)} = ${c(V)}π. ${bowl ? `Half of it is ${c(a)}π` : `${n} balls are ${n} × ${c(V)}π = ${c(a)}π`}.`,
        steps: [...ballSteps(r, ' That is one ball.'), bowl ? { say: `The bowl is half of the ball. It holds ${c(a)}π cm³.`, line: `${c(V)}π ÷ 2 = <b>${c(a)}π</b>` } : { say: `There are ${n} balls. Together they take up ${c(a)}π cm³.`, line: `${n} × ${c(V)}π = <b>${c(a)}π</b>` }],
      };
    },
    () => {
      const r = pick([3, 6, 9]), V = ballOf(r), r3 = r ** 3, wide = rnd(0, 3) === 0;
      const [lines, a, why]: Slip = wide ? [['Find the volume of this ball', `${X(2 * r, 3)} = ${c(8 * r3)}`, `${c(8 * r3)} × 4 ÷ 3 = ${c(8 * V)}`, `volume: ${c(8 * V)}π`], 1, `The ${2 * r} goes all the way across. The radius is half of it, ${r}.`] : pick<Slip>([
        [[`radius ${r}`, `${X(r, 3)} = ${c(r3)}`, `${c(r3)} × 4 = ${c(4 * r3)}`, `volume: ${c(4 * r3)}π`], 3, `The rule has ${F(4, 3)}. After × 4 you divide by 3: ${c(4 * r3)} ÷ 3 = ${c(V)}.`],
        [[`radius ${r}`, `${X(r, 3)} = ${3 * r}`, `${3 * r} × 4 ÷ 3 = ${4 * r}`, `volume: ${4 * r}π`], 1, `${X(r, 3)} is ${copies(r, 3)}. That is ${c(r3)}, not ${3 * r}.`],
        [[`radius ${r}`, `${X(r, 3)} = ${c(r3)}`, `${c(r3)} × 3 ÷ 4 = ${r3 * 3 / 4}`, `volume: ${r3 * 3 / 4}π`], 2, `The rule has ${F(4, 3)}. So multiply by 4 and divide by 3.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, pic: wide ? ball(2 * r, true) : undefined, how: `${X(r, 3)} = ${c(r3)}, and ${c(r3)} × 4 ÷ 3 = ${c(V)}. So the volume is ${c(V)}π.`, steps: [...(wide ? [half(2 * r)] : []), ...ballSteps(r)] };
    },
  ],
  sci: [
    () => {
      const m = rnd(11, 99) / 10, e = rnd(3, 6), big = pick([true, false]), n = written(m, big ? e : -e);
      return big ? {
        q: `${n} = ${m} × ${X(10, '?')}`, a: e,
        miss: [[-e, 'This number is bigger than 10, so the exponent is positive.'], [e + 1, 'Count the places the point moves, not the digits.'], [e - 1, 'Count again how many places the point moves.']],
        tip: `The point is at the end. Count how many places it moves to get ${m}.`,
        how: `The point moves ${e} places left to get ${m}. So the exponent is ${e}.`,
        steps: sciSteps(n, m, e),
      } : {
        q: `${n} = ${m} × ${X(10, '?')}`, a: -e,
        miss: [[e, 'This number is less than 1, so the exponent is negative.'], [1 - e, 'Count again how many places the point moves.'], [-e - 1, 'Count the places again. The point stops after the first digit that is not 0.']],
        tip: `Count how many places the point moves to get ${m}. It moves right, so the exponent is negative.`,
        how: `The point moves ${e} places right to get ${m}. So the exponent is −${e}.`,
        steps: sciSteps(n, m, -e),
      };
    },
    () => {
      const [m, e, fact, unit] = pick<[number, number, (n: Html) => Html, string]>([
        [3, 5, n => `Light goes about ${n} km in one second.`, 'km'], [3.8, 5, n => `The Moon is about ${n} km away.`, 'km'], [1.5, 8, n => `The Sun is about ${n} km away.`, 'km'], [4, 4, n => `The way around the Earth is about ${n} km.`, 'km'], [1.4, 6, n => `The Sun is about ${n} km wide.`, 'km'], [8.8, 3, n => `The highest mountain is about ${n} m high.`, 'm'], [6.4, 3, n => `From the middle of the Earth to its edge it is about ${n} km.`, 'km'],
        [7, -2, n => `A hair is about ${n} mm thick.`, 'mm'], [8, -3, n => `A red blood cell is about ${n} mm wide.`, 'mm'], [3, -3, n => `An ant weighs about ${n} g.`, 'g'], [2.5, -2, n => `A grain of rice weighs about ${n} g.`, 'g'], [5, -4, n => `A soap bubble is about ${n} mm thick.`, 'mm'],
      ]), n = written(m, e), a = +n.replace(/,/g, ''), up = Math.abs(e), ten = c(10 ** up);
      return {
        q: `${fact(`${m} × ${X(10, neg(e))}`)} Write that number without a power of 10.`, a, unit,
        miss: slips(a, [[+(m * 10 ** -e).toFixed(8), e > 0 ? 'The exponent is positive, so the number is big. Move the point to the right.' : 'The minus in the exponent makes the number small. Move the point to the left.'], ...(m % 1 && e > 0 ? [[a * 10, `Do not write ${e} zeros behind the ${m}. Move the point ${e} places.`]] satisfies Miss : []), [m * 10 * e, `${X(10, neg(e))} is not 10 × ${par(e)}. ${e > 0 ? `It is ${ten}.` : `It is one over ${ten}.`}`], [e > 0 ? a / 10 : a * 10, 'Count again. The point moves one place more.']]),
        tip: e > 0 ? `${X(10, e)} is a 1 with ${e} zeros. Multiply ${m} by it.` : `The point moves ${up} places to the left. Put zeros in the empty places.`,
        how: e > 0 ? `${X(10, e)} = ${ten}. ${m} × ${ten} = ${n}.` : `${X(10, neg(e))} is one over ${ten}. ${m} ÷ ${ten} = ${n}.`,
        steps: e > 0 ? [
          { say: `${X(10, e)} is a 1 with ${e} zeros.`, line: `${m} × <u>${X(10, e)}</u>` },
          { say: `That is ${ten}. Multiply ${m} by it.`, line: `= <u>${m} × <b>${ten}</b></u>` },
          { say: `The point moves ${e} places to the right. Put a 0 in each empty place.`, line: `= <b>${n}</b>` },
        ] : [
          { say: `The minus means “one over”. So ${X(10, neg(e))} divides by ${X(10, up)}.`, line: `${m} <u>× ${X(10, neg(e))}</u>` },
          { say: `${X(10, up)} is ${ten}. Divide ${m} by it.`, line: `= <u>${m} <b>÷ ${ten}</b></u>` },
          { say: `The point moves ${up} places to the left. Put a 0 in each empty place.`, line: `= <b>${n}</b>` },
        ],
      };
    },
    () => {
      const m = () => rnd(11, 99) / 10, e = () => rnd(2, 8), show = (n: number | string, k: number) => `${n} × ${X(10, neg(k))}`, [a, b, d, f] = [m(), m(), m(), m()], [p, q, t] = [e(), e(), e()], two = rnd(11, 99), small = rnd(2, 9), five = pick([2, 3, 5]);
      const right = (n: number, k: number): Option => [show(n, k), `${n} is at least 1 and less than 10, and the rest is a power of 10.`, `1 ≤ ${n} &lt; 10`];
      return {
        kind: 'all', q: 'Which are in scientific notation?', how: 'The first number has to be at least 1 and less than 10. Then comes a power of 10.',
        ...sift(
          [right(a, p), right(b, -q), right(rnd(1, 9), p + 1), right(d, 1 - q)],
          [[show(two, t), `${two} is not less than 10. Move the point one more place.`, `${show(two, t)} = ${show(two / 10, t + 1)}`], [show(`0.${small}`, p), `0.${small} is less than 1. The first number has to be at least 1.`, `${show(`0.${small}`, p)} = ${show(small, p - 1)}`], [`${f} × ${X(five, 4)}`, `This is a power of ${five}. It has to be a power of 10.`, `${X(five, 4)} = ${five ** 4}`], [show(10, q), '10 is not less than 10. Move the point one more place.', `${show(10, q)} = ${show(1, q + 1)}`]],
        ),
      };
    },
    () => {
      const top = rnd(4, 6), lead = rnd(26, 60), best: [number, number] = [lead / 10, top], show = ([m, e]: [number, number]) => `${m} × ${X(10, neg(e))}`;
      const others: [number, number][] = [pick([true, false]) ? [(lead - rnd(5, 15)) / 10, top] : [rnd(61, 99) / 10, top - 2], [rnd(61, 99) / 10, top - 1], [rnd(61, 99) / 10, 1 - top]];
      const no = Object.fromEntries(others.map(([m, e]) => [show([m, e]), e < 0 ? 'The exponent is negative, so this number is less than 1.' : e === top ? `Another number here has ${X(10, top)} too, and its first number is bigger than ${m}.` : `Look at the exponents first. This one is ${e}, and there is a bigger one.`]));
      return {
        q: 'Which number is the biggest?', ...one(show(best), Object.keys(no)), no,
        how: `Compare the exponents first. The biggest exponent is ${top}. When two are the same, the bigger first number wins. So it is ${show(best)}.`,
        steps: [
          ...shuffle([best, ...others]).map(([m, e]): Stop => ({ say: e < 0 ? `The exponent is negative. The point moves ${-e} places to the left.` : `The point moves ${e} places to the right.`, line: `${show([m, e])} = <b>${written(m, e)}</b>` })),
          { say: `The biggest number is ${show(best)}. You can see it from the exponents, without writing the numbers out.`, line: show(best) },
        ],
      };
    },
    () => {
      const [p, q] = [rnd(2, 9), rnd(1, 9)], m = +`${p}.${q}`, e = rnd(3, 6), big = written(m, e), small = written(m, -e);
      const [lines, a, why, steps]: Worked = pick<Worked>([
        [[small, `The point moves ${e} places right: ${m}`, `${small} = ${m} × ${X(10, e)}`], 2, `The number is less than 1. So the exponent is negative: −${e}.`, sciSteps(small, m, -e)],
        [[big, `It has ${e - 1} zero${e === 2 ? '' : 's'} at the end`, `${big} = ${m} × ${X(10, e - 1)}`], 2, `Do not count the zeros. The point moves ${e} places to get ${m}.`, sciSteps(big, m, e)],
        [[big, `The point moves ${e - 1} places left: ${p}${q}`, `${big} = ${p}${q} × ${X(10, e - 1)}`], 1, `${p}${q} is not less than 10. The point has to move one more place, to ${m}.`, sciSteps(big, m, e)],
      ]);
      return { kind: 'mistake', q: `Someone writes a number in scientific notation. ${WHICH}`, lines, a, why, how: `The first number is ${m}, because it has to be at least 1 and less than 10. The exponent counts how many places the point moves.`, steps };
    },
  ],
  quadsum: [
    () => {
      const [a, b, d, e] = fourAngles();
      return {
        q: `Three angles of a four-sided shape are ${a}°, ${b}° and ${d}°. What is the fourth?`, a: e, unit: '°',
        miss: fourthSlips(a, b, d),
        tip: 'First add the three angles. The fourth one is what is left of 360°.',
        how: `${a} + ${b} + ${d} = ${a + b + d}, and 360 − ${a + b + d} = ${e}.`,
        steps: fourthSteps(a, b, d),
      };
    },
    () => {
      const all = fourAngles(), m = rnd(0, 3), [a, b, d] = all.filter((_, k) => k !== m);
      return {
        q: 'How big is the angle marked ?', a: all[m], unit: '°',
        pic: quadrilateral(all.map((s, k): Size => k === m ? [s, '?'] : s)),
        miss: fourthSlips(a, b, d),
        tip: 'First add the three angles. The fourth one is what is left of 360°.',
        how: `${a} + ${b} + ${d} = ${a + b + d}, and 360 − ${a + b + d} = ${all[m]}.`,
        steps: fourthSteps(a, b, d),
      };
    },
    () => {
      let a: number, b: number; do { a = 5 * rnd(10, 26); b = 5 * rnd(10, 26); } while ((a + b) % 2 || a + b === 180 || a + b < 120 || a + b > 240 || a === b);
      const left = 360 - a - b, e = left / 2;
      return {
        q: `A four-sided shape has an angle of ${a}° and an angle of ${b}°. The other two angles are equal. How big is each of them?`, a: e, unit: '°',
        miss: slips(e, [[left, 'That is both of them together. Share it between the two.'], [a + b, 'That is the two known angles together. Take it away from 360° first.'], [(a + b) / 2, `Do not halve ${a + b}°. Take it away from 360° first, then halve what is left.`]]),
        tip: `First add ${a} and ${b}. The two equal angles share what is left of 360°.`,
        how: `${a}° + ${b}° = ${a + b}°, and 360° − ${a + b}° = ${left}°. Two equal angles share it: ${e}° each.`,
        steps: [
          { say: 'The four angles make 360° together. First add the two that you know.', line: `${a}° + ${b}° = <b>${a + b}°</b>` },
          { say: 'The other two have what is left of 360°.', line: `360° − ${a + b}° = <b>${left}°</b>` },
          { say: 'They are equal, so divide by 2.', line: `${left}° ÷ 2 = <b>${e}°</b>` },
        ],
      };
    },
    () => {
      const made = (sum: number): Option => {
        let A: number[]; do { A = [10 * rnd(5, 14), 10 * rnd(5, 14), 10 * rnd(5, 14)]; A.push(sum - A[0] - A[1] - A[2]); } while (A[3] < 40 || A[3] > 150);
        return [A.map(n => `${n}°`).join(', '), sum === 360 ? 'Together they make 360°.' : `Together they make ${sum}°. That is ${sum > 360 ? 'more' : 'less'} than 360°.`, `${A.join(' + ')} = <b>${sum}</b>`];
      };
      const unlike = (sums: number[]) => { const all = new Map<Html, Option>(); for (const s of sums) { let o = made(s); while (all.has(o[0])) o = made(s); all.set(o[0], o); } return [...all.values()]; };
      return { kind: 'all', q: 'Which could be the four angles of a four-sided shape?', how: 'The four angles of a four-sided shape make 360° together.', ...sift(unlike([360, 360, 360]), unlike([350, 370, 340, 380, 300])) };
    },
    () => {
      const [a, b, d, e] = fourAngles(), sum = a + b + d, p = 10 * rnd(6, 9), q = 10 * rnd(10, 13), left = 360 - p - q, first = `${a}°, ${b}°, ${d}° and ?`;
      const [lines, at, why, steps]: Worked = pick<Worked>([
        [[first, `${a} + ${b} + ${d} = ${sum - 10}`, `360 − ${sum - 10} = ${370 - sum}`, `? = ${370 - sum}°`], 1, `Add once more. ${a} + ${b} is ${a + b}, and ${a + b} + ${d} is ${sum}.`, fourthSteps(a, b, d)],
        [[first, `${a} + ${b} + ${d} = ${sum}`, `? = ${sum}°`], 2, `${sum}° is the three known angles together. The fourth one is what is left of 360°.`, fourthSteps(a, b, d)],
        [[first, `${a} + ${b} = ${a + b}`, `360 − ${a + b} = ${360 - a - b}`, `? = ${360 - a - b}°`], 3, `${360 - a - b}° is what the other two angles have together. Take away ${d}° too.`, fourthSteps(a, b, d)],
        [[`${p}°, ${q}° and two equal angles`, `${p} + ${q} = ${p + q}`, `360 − ${p + q} = ${left}`, `Each one is ${left}°`], 3, `The two equal angles share ${left}°. Each one is ${left / 2}°.`, [{ say: 'Add the two angles that you know.', line: `${p}° + ${q}° = <b>${p + q}°</b>` }, { say: 'The other two have what is left of 360°.', line: `360° − ${p + q}° = <b>${left}°</b>` }, { say: 'They are equal, so divide by 2.', line: `${left}° ÷ 2 = <b>${left / 2}°</b>` }]],
      ]);
      return { kind: 'mistake', q: `Someone finds an angle of a four-sided shape. ${WHICH}`, lines, a: at, why, how: `The four angles make 360° together. ${at === 3 && lines[0] !== first ? `${left}° is left for two equal angles.` : `${sum}° is known, so ${e}° is left.`}`, steps };
    },
  ],
  sacyl: [
    () => {
      const [r, h] = canSize(), all = 2 * r * r + 2 * r * h;
      return {
        q: `A cylinder has radius ${r} and height ${h}. Its surface area is ? π`, a: all, unit: 'π',
        miss: skinSlips(r, h),
        tip: 'First find the two circles. Then find the side.',
        how: `One circle is π × ${r} × ${r} = ${r * r}π, so two are ${2 * r * r}π. The side is 2 × π × ${r} × ${h} = ${2 * r * h}π. ${2 * r * r}π + ${2 * r * h}π = ${all}π.`,
        steps: skinSteps(r, h, 2),
      };
    },
    () => {
      const [r, h] = canSize(), all = 2 * r * r + 2 * r * h, across = pick([true, false]);
      return {
        q: 'The surface area of this cylinder is ? π', a: all, unit: 'π',
        pic: cylinder(across ? 2 * r : r, h, across),
        miss: skinSlips(r, h),
        tip: across ? `The ${2 * r} goes all the way across. Find the radius first.` : 'First find the two circles. Then find the side.',
        how: `${across ? `The radius is half of ${2 * r}, and that is ${r}. ` : ''}The two circles are ${2 * r * r}π, and the side is ${2 * r}π × ${h} = ${2 * r * h}π. Together that is ${all}π.`,
        steps: [...(across ? [half(2 * r)] : []), ...skinSteps(r, h, 2)],
      };
    },
    () => {
      const r = rnd(3, 6), h = pick([8, 9, 10, 11, 12, 14, 15].filter(n => n !== 2 * r)), side = 2 * r * h;
      return pick<NumberProblem>([
        {
          q: `A paper label goes once around a can. The can is ${h} cm high, and its top has a radius of ${r} cm. How big is the label?`, a: side, unit: 'π cm²',
          miss: slips(side, [[side + 2 * r * r, 'The label does not cover the top and the bottom. Leave out the circles.'], [r * h, 'The label is as long as the way around the circle. That is 2 × π × radius.'], [r * r * h, 'That is how much the can holds. The label covers only the side.'], [2 * r, 'That is how long the label is. Multiply it by its height.']]),
          tip: 'Take the label off and lay it flat. It is a rectangle. How long is it?',
          how: `The label is a rectangle. It is 2 × π × ${r} = ${2 * r}π cm long and ${h} cm high, so ${side}π cm².`,
          steps: [
            { say: 'Lay the label flat. It is a rectangle, as long as the way around the can. That is 2 × π × radius.', line: `2 × π × ${r} = <b>${2 * r}π</b>` },
            { say: `It is ${h} cm high. So the label is ${side}π cm².`, line: `${2 * r}π × ${h} = <b>${side}π</b>` },
          ],
        },
        {
          q: `A round pot has no lid. It is ${h} cm high, and its bottom has a radius of ${r} cm. How big is the outside of the pot?`, a: r * r + side, unit: 'π cm²',
          miss: slips(r * r + side, [[2 * r * r + side, 'The pot has no lid. So it has only one circle, the bottom.'], [side, 'That is only the side. Add the bottom.'], [r * r * h, 'That is how much the pot holds. Find the bottom and the side.'], [r * r + r * h, 'The side is as wide as the way around the circle. That is 2 × π × radius.']]),
          tip: 'The pot has a bottom and a side. Find each of them, then add.',
          how: `The bottom is ${r * r}π, and the side is ${2 * r}π × ${h} = ${side}π. Together that is ${r * r + side}π cm².`,
          steps: skinSteps(r, h, 1, `The outside is ${r * r + side}π cm².`),
        },
      ]);
    },
    () => {
      const [r, h] = canSize(), all = 2 * r * r + 2 * r * h, side = 2 * r * h;
      return {
        q: `A cylinder has radius ${r} and surface area ${all}π. How high is it?`, a: h,
        miss: slips(h, [[side, 'That is the area of the side. Divide it by the way around the circle.'], [2 * h, `The way around is 2 × π × ${r}. Divide by ${2 * r}, not by ${r}.`], [(all - r * r) / 2 / r, 'Take away two circles, one on top and one below.'], [all / 2 / r, 'First take the two circles away. What is left is the side.']]),
        tip: 'First take the two circles away. Then the side is left.',
        how: `The two circles are ${2 * r * r}π. ${all} − ${2 * r * r} = ${side}, and ${side} ÷ ${2 * r} = ${h}.`,
        steps: [
          ...skinSteps(r, h, 2).slice(0, 2),
          { say: 'Take the two circles away. The side is left.', line: `${all}π − ${2 * r * r}π = <b>${side}π</b>` },
          { say: 'The side is a rectangle. It is as wide as the way around the circle.', line: `2 × π × ${r} = <b>${2 * r}π</b>` },
          { say: 'Divide the side by its width to get the height. Both have π, so π cancels.', line: `${side} ÷ ${2 * r} = <b>${h}</b>` },
        ],
      };
    },
    () => {
      const [r, h] = canSize(), [round, side] = [2 * r * r, 2 * r * h], first = `radius ${r}, height ${h}`;
      const [lines, a, why]: Slip = pick<Slip>([
        [[first, `circles: 2 × ${r * r}π = ${round}π`, `side: ${2 * r}π × ${h} = ${side}π`, `surface: ${side}π − ${round}π = ${neg(side - round)}π`], 3, 'The circles and the side are all on the outside. Add them.'],
        [[first, `circles: 2 × ${r * r}π = ${round}π`, `side: ${r}π × ${h} = ${r * h}π`, `surface: ${round}π + ${r * h}π = ${round + r * h}π`], 2, `The side is as wide as the way around the circle. That is 2 × π × ${r} = ${2 * r}π, not ${r}π.`],
        [[first, `circle: π × ${r} × ${r} = ${r * r}π`, `side: ${2 * r}π × ${h} = ${side}π`, `surface: ${r * r}π + ${side}π = ${r * r + side}π`], 3, `There are two circles, one on top and one below. They are ${round}π together.`],
        [[first, `circles: 2 × ${2 * r}π = ${4 * r}π`, `side: ${2 * r}π × ${h} = ${side}π`, `surface: ${4 * r}π + ${side}π = ${4 * r + side}π`], 1, `${2 * r}π is the way around the circle. Its area is π × ${r} × ${r} = ${r * r}π.`],
      ]);
      return { kind: 'mistake', q: `Someone finds the surface area of a cylinder. ${WHICH}`, lines, a, why, how: `The two circles are ${round}π, and the side is ${side}π. Together that is ${round + side}π.`, steps: skinSteps(r, h, 2) };
    },
  ],
  pcubes: [
    () => {
      const n = pick(CUBES.slice(1));
      return {
        q: `What is ${X(n, 3)}?`, a: n ** 3,
        miss: slips(n ** 3, [[n * 3, `${X(n, 3)} is ${copies(n, 3)}, not ${n} × 3.`], [n * n, `That is ${n} × ${n}. Multiply by ${n} once more.`]]),
        tip: `First find ${n} × ${n}. Then multiply by ${n} once more.`,
        how: `${copies(n, 3)} = ${c(n ** 3)}.`,
        steps: cubeSteps(n),
      };
    },
    () => {
      const n = pick(CUBES), v = c(n ** 3);
      return {
        q: `What is ∛${v}?`, a: n,
        miss: slips(n, [[n ** 3 / 3, `Do not divide by 3. Put the same number in all three spots: ? × ? × ? = ${v}.`], [n ** 3, `Put the same number in all three spots: ? × ? × ? = ${v}.`]]),
        tip: `Put the same number in all three spots: ? × ? × ? = ${v}.`,
        how: `${copies(n, 3)} = ${v}, so ∛${v} = ${n}.`,
        steps: [
          { say: `∛ asks: which number, used 3 times, makes ${v}?`, line: `? × ? × ? = ${v}` },
          { say: n === 1 ? '1 × 1 × 1 is 1.' : `Try ${n}. ${n} × ${n} is ${n * n}, and ${n * n} × ${n} is ${v}.`, line: `${n} × ${n} × ${n} = <b>${v}</b>` },
          { say: `So the number is ${n}.`, line: `∛${v} = <b>${n}</b>` },
        ],
      };
    },
    () => {
      const n = pick([2, 3, 4, 5, 10]), v = c(n ** 3), blocks = pick([true, false]);
      return blocks ? {
        q: 'This cube is built from small cubes that are 1\u00a0cm long. How many small cubes is that?', a: n ** 3,
        pic: solidBox([n, `${n} cm`], [n, `${n} cm`], [n, `${n} cm`]),
        miss: slips(n ** 3, [[n * n, `That is one layer. There are ${n} layers.`], [n * 3, `Multiply the three sides. Do not add them.`], [6 * n * n, 'That is the outside of the cube. Count the small cubes inside too.']]),
        tip: `How many small cubes are in the bottom layer? Then count the layers.`,
        how: `One layer has ${n} × ${n} = ${n * n}. There are ${n} layers, and ${n * n} × ${n} = ${v}.`,
        steps: [{ say: `One layer has ${n} rows with ${n} small cubes in each.`, line: `${n} × ${n} = <b>${n * n}</b>` }, { say: `There are ${n} layers.`, line: `${n * n} × ${n} = <b>${v}</b>` }],
      } : {
        q: `A box is a cube, and it holds ${v} cm³. How long is each side?`, a: n, unit: 'cm',
        miss: slips(n, [[n ** 3 / 3, `Do not divide by 3. The three sides are multiplied: ? × ? × ? = ${v}.`], [n ** 3 / 6, `A cube has 6 faces, but here the inside is known. The three sides are multiplied: ? × ? × ? = ${v}.`], [n * n, `That is ${n} × ${n}, one face of the cube. Which number, used 3 times, makes ${v}?`]]),
        tip: `All sides are the same. ? × ? × ? = ${v}.`,
        how: `${copies(n, 3)} = ${v}, so each side is ${n} cm long.`,
        steps: [
          { say: `The volume is side × side × side, and all sides are the same.`, line: `? × ? × ? = ${v}` },
          { say: `Try ${n}. ${n} × ${n} is ${n * n}, and ${n * n} × ${n} is ${v}. So each side is ${n} cm.`, line: `${n} × ${n} × ${n} = <b>${v}</b>` },
        ],
      };
    },
    () => {
      const v = pick([4, 13, 15, 16, 17, 18, 38, 40, 42, 45, 48, 50, 85, 90, 95, 100]), a = Math.cbrt(v), n = Math.floor(a);
      return {
        kind: 'place', q: `Where is ∛${v} on the line? You do not need the exact spot.`, from: 0, to: 6, snap: .1, every: 1, marks: [0, 1, 2, 3, 4, 5, 6].map(k => [k, `${k}`]), a, near: .3, show: `${a.toFixed(1)}`,
        miss: [[n, `${X(n, 3)} is ${n ** 3}, and ${v} is much more than that. Go further to the right.`], [n + 1, `${X(n + 1, 3)} is ${(n + 1) ** 3}, and ${v} is much less than that. Go back to the left.`], [n - .6, `${X(n, 3)} is ${n ** 3}, and ${v} is more than that. So go past ${n}.`], [n + 1.6, `${X(n + 1, 3)} is ${(n + 1) ** 3}, and ${v} is less than that. So stay before ${n + 1}.`]],
        tip: `Find ${X(1, 3)}, ${X(2, 3)}, ${X(3, 3)}, ${X(4, 3)} and ${X(5, 3)}. Which two are on both sides of ${v}?`,
        how: `${X(n, 3)} = ${n ** 3} and ${X(n + 1, 3)} = ${(n + 1) ** 3}. ${v} is between them, so ∛${v} is between ${n} and ${n + 1}, at about ${a.toFixed(1)}.`,
        steps: [
          { say: `Find the cubes on both sides of ${v}. ${n} × ${n} × ${n} is ${n ** 3}. That is too small.`, line: `${X(n, 3)} = <b>${n ** 3}</b>` },
          { say: `${n + 1} × ${n + 1} × ${n + 1} is ${(n + 1) ** 3}. That is too big.`, line: `${X(n + 1, 3)} = <b>${(n + 1) ** 3}</b>` },
          { say: `So ∛${v} is between ${n} and ${n + 1}. It is about ${a.toFixed(1)}.`, line: `${n} &lt; ∛${v} &lt; ${n + 1}` },
        ],
      };
    },
    () => ({
      kind: 'all', q: 'Which numbers are perfect cubes?', how: 'A perfect cube is a whole number used 3 times: 1, 8, 27, 64, 125 and 1,000.',
      ...sift(
        CUBES.map(n => [c(n ** 3), `${copies(n, 3)} is ${c(n ** 3)}.`, `${X(n, 3)} = <b>${c(n ** 3)}</b>`]),
        [['9', '9 is 3 × 3. That is a square.', `${X(3, 2)} = 9`], ['100', '100 is 10 × 10. That is a square.', `${X(10, 2)} = 100`], ['25', '25 is 5 × 5. That is a square.', `${X(5, 2)} = 25`], ['30', '3 × 3 × 3 is 27, and 4 × 4 × 4 is 64. 30 is between them.', '27 &lt; 30 &lt; 64'], ['15', '15 is 5 × 3. But 5 × 5 × 5 is 125.', `${X(5, 3)} = 125`], ['12', '12 is 4 × 3. But 4 × 4 × 4 is 64.', `${X(4, 3)} = 64`], ['81', '3 × 3 × 3 × 3 is 81. That uses 3 four times.', `${X(3, 4)} = 81`], ['16', '16 is 4 × 4. That is a square.', `${X(4, 2)} = 16`]],
      ),
    }),
    () => {
      const n = pick([2, 3, 4, 5, 10]), v = n ** 3, k = rnd(2, 9), less = pick([true, false]), all = less ? v * 2 - k : v * 2 + k, first = `2 × ${X(n, 3)} ${less ? '−' : '+'} ${k}`, end = less ? `− ${k}` : `+ ${k}`, m = pick([3, 4, 5]), after = (p: number) => less ? p - k : p + k;
      const [lines, a, why, steps]: Worked = pick<Worked>([
        [[first, `= 2 × ${3 * n} ${end}`, `= ${6 * n} ${end}`, `= ${neg(after(6 * n))}`], 1, `${X(n, 3)} is ${copies(n, 3)}. That is ${c(v)}, not ${3 * n}.`, [
          { say: `The exponent comes first. ${X(n, 3)} is ${copies(n, 3)}.`, line: `2 × <u>${X(n, 3)}</u> ${end}` },
          { say: `${n} × ${n} is ${n * n}, and ${n * n} × ${n} is ${c(v)}.`, line: `= <u>2 × <b>${c(v)}</b></u> ${end}` },
          { say: `2 × ${c(v)} is ${c(2 * v)}.`, line: `= <u><b>${c(2 * v)}</b> ${end}</u>` },
          { say: `${c(2 * v)} ${end} is ${c(all)}.`, line: `= <b>${c(all)}</b>` },
        ]],
        [[X(m, 3), `= ${m} × ${m} × ${m}`, `= ${m * m} × ${m}`, `= ${m * m + m}`], 3, `Multiply once more. ${m * m} × ${m} is ${m ** 3}. ${m * m + m} is ${m * m} + ${m}.`, cubeSteps(m)],
        [[`∛${c(m ** 3)}`, `Which number times 3 is ${c(m ** 3)}?`, `${m ** 3} ÷ 3 = ${+(m ** 3 / 3).toFixed(1)}`, `∛${c(m ** 3)} = ${+(m ** 3 / 3).toFixed(1)}`], 1, `∛ asks which number, used 3 times, makes ${m ** 3}. ${copies(m, 3)} is ${m ** 3}, so it is ${m}.`, [...cubeSteps(m), { say: `So ∛${m ** 3} is ${m}.`, line: `∛${m ** 3} = <b>${m}</b>` }]],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: 'A cube is a number used 3 times, such as 4 × 4 × 4.', steps };
    },
  ],
};
