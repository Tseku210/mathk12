import { arc, dot, each, line, polar, say } from '../draw';
import { F, X, c, gcd, i, neg, par, pick, rnd, shuffle, slips } from '../helpers';
import type { AllProblem, Html, Make, NumberProblem, Stop } from '../types';
import { TRIPLES, fact, fr, one, sg } from './parts';

const x = i('x'), y = i('y'), I = i('i'), k_ = i('k');
const WHICH = 'Which line has the mistake?';

type Miss = NonNullable<NumberProblem['miss']>;
/** Someone's work: its lines, which one is wrong, what went wrong there, and the right solution, all of it and in short. */
type Worked = [lines: Html[], a: number, why: Html, steps: Stop[], how?: Html];
/** Something to pick or to leave: what it says, why it fits or does not, and the math that shows it. */
type Option = [x: Html, why: Html, line: Html];

/** 4 or 5 of these, and 1 to 3 of them fit. The solution goes through them one by one. */
function sift(fit: Option[], not: Option[]): Pick<AllProblem, 'all' | 'steps'> {
  const n = rnd(4, 5), k = rnd(1, Math.min(3, fit.length)), take = (from: Option[], many: number, fits: boolean) => shuffle(from).slice(0, many).map(([x, why, line]) => ({ x, why, line, fits }));
  const picked = shuffle([...take(fit, k, true), ...take(not, n - k, false)]);
  return { all: picked.map(({ x, why, fits }) => ({ x, fits, why })), steps: picked.map(({ why, line }) => ({ say: why, line })) };
}

const copies = (v: number, e: number) => Array<number>(e).fill(v).join(' × ');
/** 5 × 4 × 3, and the 3 numbers in it. */
const falling = (n: number, r: number) => Array.from({ length: r }, (_, k) => n - k);

// ---- Logarithms

const log = (b: Html | number, n: Html | number) => `log<sub>${b}</sub>\u00a0${n}`;
/** A base and an exponent. */
const POWERS = [[2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [5, 2], [5, 3], [10, 2], [10, 3], [4, 2], [4, 3], [7, 2], [6, 2], [8, 2]];
/** Which power of b is n? */
const powerSteps = (b: number, e: number): Stop[] => [
  { say: `A log asks for an exponent. Here it asks: ${b} to which power is ${c(b ** e)}?`, line: `${X(b, '?')} = ${c(b ** e)}` },
  { say: `Multiply by ${b} until you get ${c(b ** e)}. That takes ${e} copies of ${b}.`, line: `${copies(b, e)} = ${c(b ** e)}` },
  { say: `So the exponent is ${e}.`, line: `${X(b, `<b>${e}</b>`)} = ${c(b ** e)}` },
];
/** Two logs with one base. The second number is negative when its log is taken away. */
const PAIRS = [[6, 4, 9, 2], [6, 2, 18, 2], [6, 3, 12, 2], [10, 4, 25, 2], [10, 2, 5, 1], [10, 8, 125, 3], [12, 3, 48, 2], [2, 48, -3, 4], [3, 54, -2, 3], [5, 50, -2, 2], [2, 40, -5, 3], [10, 20, 5, 2], [4, 8, 2, 2], [9, 27, 3, 2], [8, 32, 2, 2], [2, 80, -5, 4], [6, 72, -2, 2], [3, 63, -7, 2], [10, 300, -3, 2], [2, 28, -7, 2]];
const joinSay = (up: boolean) => up ? 'Adding the logs multiplies the numbers in them.' : 'Subtracting the logs divides the numbers in them.';
/** From log 4 + log 9 to log 36, and what it is. */
const joinSteps = (b: number, p: number, q: number, z: number): Stop[] => {
  const up = q > 0, t = b ** z, sum = `(${p} ${up ? '×' : '÷'} ${Math.abs(q)})`;
  return [
    { say: `Both logs have the base ${b}, so they can become one log.`, line: `<u>${log(b, p)} ${up ? '+' : '−'} ${log(b, Math.abs(q))}</u>` },
    { say: joinSay(up), line: `= <b>${log(b, `<u>${sum}</u>`)}</b>` },
    { say: `${p} ${up ? '×' : '÷'} ${Math.abs(q)} is ${c(t)}. Now ask: ${b} to which power is ${c(t)}?`, line: `= <u>${log(b, `<b>${c(t)}</b>`)}</u>` },
    { say: `${X(b, z)} is ${c(t)}, so the log is ${z}.`, line: `= <b>${z}</b>` },
  ];
};
/** From log₂ (8⁵) to 15. */
const downSteps = (b: number, e: number, k: number): Stop[] => [
  { say: `${X(b ** e, k)} is ${b ** e} multiplied ${k} times. So its log is ${log(b, b ** e)} added ${k} times.`, line: `<u>${log(b, `(${X(b ** e, k)})`)}</u>` },
  { say: `The ${k} comes down in front. Now ask: ${b} to which power is ${b ** e}?`, line: `= <b>${k} × <u>${log(b, b ** e)}</u></b>` },
  { say: `${X(b, e)} is ${b ** e}, so this log is ${e}.`, line: `= <u>${k} × <b>${e}</b></u>` },
  { say: `${k} × ${e} is ${k * e}.`, line: `= <b>${k * e}</b>` },
];
const INSIDE = [[2, 2], [2, 3], [3, 2], [5, 2], [2, 4], [10, 2], [2, 5], [3, 3]];
const outside = (b: number, e: number) => pick([3, 4, 5, 6, 7, 8, 9].filter(t => ![b, e, b ** e].includes(t)));
/** A small base, and two exponents that do not divide evenly. */
const CHANGES = [[2, 6], [3, 4], [5, 3], [10, 3]].flatMap(([b, most]) => falling(most, most).flatMap(p => falling(most, most - 1).filter(q => p % q).map(q => [b, p, q])));
const changeSteps = (b: number, p: number, q: number): Stop[] => {
  const top = b ** p, low = b ** q, k = gcd(p, q), end = F(p / k, q / k);
  return [
    { say: `${c(top)} is not a whole power of ${c(low)}. But both are powers of ${b}, so change to base ${b}.`, line: `<u>${log(c(low), c(top))}</u>` },
    { say: `The log of ${c(top)} goes on top. The log of the old base, ${c(low)}, goes on the bottom.`, line: `= <b>${F(`<u>${log(b, c(top))}</u>`, log(b, c(low)))}</b>` },
    { say: `${X(b, p)} is ${c(top)}, so the top is ${p}.`, line: `= ${F(`<b>${p}</b>`, `<u>${log(b, c(low))}</u>`)}` },
    { say: `${X(b, q)} is ${c(low)}, so the bottom is ${q}.${k > 1 ? '' : ` The answer is ${end}.`}`, line: k > 1 ? `= <u>${F(p, `<b>${q}</b>`)}</u>` : `= ${F(p, `<b>${q}</b>`)}` },
    ...(k > 1 ? [{ say: `Divide the top and the bottom by ${k}.`, line: `= <b>${end}</b>` }] : []),
  ];
};

// ---- Powers of i

const TURNS = ['1', I, '−1', `−${I}`];
/** iᵏ, and plain i for k = 1. */
const iTo = (k: number) => k === 1 ? I : X(I, k);
const iWhy = (k: number) => k % 4 ? `${k} is ${k - k % 4} + ${k % 4}, and ${X(I, k - k % 4)} is 1. So this is ${k % 4 === 1 ? I : `${iTo(k % 4)}, and that is ${TURNS[k % 4]}`}.` : `${k} is 4 × ${k / 4}, so nothing is left over. This is 1.`;
const iSteps = (k: number): Stop[] => {
  const m = k % 4, w = (k - m) / 4, first = `${X(I, k)} = `;
  return [
    { say: `${X(I, 4)} is 1, so every 4 powers you are back at 1. The biggest multiple of 4 in ${k} is ${k - m}.`, line: `4 × ${w} = <b>${k - m}</b>` },
    { say: m ? `Take it away. ${m} ${m === 1 ? 'is' : 'are'} left.` : 'Take it away. Nothing is left.', line: `${k} − ${k - m} = <b>${m}</b>` },
    ...(m === 0 ? [{ say: 'Nothing is left, so you are back at 1.', line: `${first}<b>1</b>` }] : [{ say: `So ${X(I, k)} is the same as ${iTo(m)}.`, line: `${first}<u>${iTo(m)}</u>` }]),
    ...(m === 2 ? [{ say: `${I}² is −1.`, line: `${first}<b>−1</b>` }] : []),
    ...(m === 3 ? [{ say: `${I}³ is ${I}² · ${I}, and ${I}² is −1.`, line: `${first}<b><u>−1 · ${I}</u></b>` }, { say: `−1 · ${I} is −${I}.`, line: `${first}<b>−${I}</b>` }] : []),
  ];
};

// ---- Polynomials

/** x³ − 7x + 6 */
const cubic = (s: number, q: number) => `${x}³ ${sg(s)}${x} ${sg(q)}`;
/** What to divide by, so that v makes it 0. */
const less = (v: number) => `${x} ${sg(-v)}`;
const zeroAt = (v: number) => `${less(v)} is 0 when ${x} is ${neg(v)}.`;
/** Puts v in for x in x³ + sx + q. */
const putSteps = (v: number, s: number, q: number, first: Html, last: Html): Stop[] => {
  const mid = s * v, at = v ** 3 + mid;
  return [
    { say: first, line: `<u>${X(par(v), 3)}</u> ${sg(s)} · ${par(v)} ${sg(q)}` },
    { say: `${X(par(v), 3)} is ${neg(v)} · ${par(v)} · ${par(v)}. That is ${neg(v ** 3)}.`, line: `= <b>${neg(v ** 3)}</b> <u>${sg(s)} · ${par(v)}</u> ${sg(q)}` },
    { say: v > 0 ? `${Math.abs(s)} · ${v} is ${Math.abs(mid)}.` : `${Math.abs(s)} · ${par(v)} is −${Math.abs(mid)}. ${s < 0 ? 'Subtracting a negative number is adding.' : 'Adding a negative number is subtracting.'}`, line: `= <u>${neg(v ** 3)} <b>${sg(mid)}</b></u> ${sg(q)}` },
    { say: `${neg(v ** 3)} ${sg(mid)} is ${neg(at)}.`, line: `= <u><b>${neg(at)}</b> ${sg(q)}</u>` },
    { say: last, line: `= <b>${neg(at + q)}</b>` },
  ];
};
/** Three numbers that make x³ + sx + q equal to 0. */
const ROOTS = [[1, 2, -3], [-1, -2, 3], [1, 3, -4], [-1, -3, 4], [2, 3, -5], [-2, -3, 5], [1, 4, -5], [-1, -4, 5], [1, 1, -2], [-1, -1, 2], [2, 2, -4], [-2, -2, 4]];

/** 2x, and x for 1. */
const lead = (m: number) => `${m === 1 ? '' : m}${x}`;
/** The first factor of (mx)³ + k³, and what the second one is. s is the sign between the cubes. */
const cubeParts = (k: number, s: number, m = 1) => ({ all: `${lead(m ** 3)}³ ${sg(s * k ** 3)}`, short: `(${lead(m)} ${sg(s * k)})`, long: `(${lead(m * m)}² ${sg(-s * m * k)}${x} + ${k * k})` });
const cubeSteps = (k: number, s: number): Stop[] => {
  const { short, long } = cubeParts(k, s);
  return [
    { say: `Write ${k ** 3} as a cube. ${k} · ${k} · ${k} is ${k ** 3}.`, line: `${x}³ ${s > 0 ? '+' : '−'} <u>${k ** 3}</u>` },
    { say: `So ${x} and ${k} are the two numbers that are cubed.`, line: `= ${x}³ ${s > 0 ? '+' : '−'} <b>${X(k, 3)}</b>` },
    { say: 'The first factor has these two numbers, with the same sign between them.', clear: true, line: short },
    { say: `The second factor starts with ${x}² and ends with ${X(k, 2)}. ${k} · ${k} is ${k * k}.`, line: `${X(k, 2)} = <b>${k * k}</b>` },
    { say: `Its middle part is ${x} times ${k}. The sign is the opposite one.`, line: `${s > 0 ? '−' : '+'} ${x} · ${k} = <b>${s > 0 ? '−' : ''}${k}${x}</b>` },
    { say: 'Put the parts together. The last sign is always plus.', line: `${short}${long}` },
  ];
};

// ---- Series

/** Adds n terms, by pairs. what: the unit of the sum. */
const pairSteps = (n: number, first: number, last: number, what = ''): Stop[] => [
  { say: `Pair the first with the last, the second with the one before the last, and so on. ${n} terms make ${n / 2} pairs.`, line: `${n} ÷ 2 = <b>${n / 2}</b>` },
  { say: `Every pair has the same sum. Take the first and the last: ${first} + ${last}.`, line: `${first} + ${last} = <b>${first + last}</b>` },
  { say: `${n / 2} pairs of ${first + last} make ${c(n / 2 * (first + last))}${what}.`, line: `${n / 2} × ${first + last} = <b>${c(n / 2 * (first + last))}</b>` },
];
const pairSlips = (n: number, first: number, last: number): Miss => slips(n / 2 * (first + last), [[n * (first + last), `Two terms make one pair. So ${n} terms make only ${n / 2} pairs.`], [first + last, `That is only one pair. There are ${n / 2} pairs.`]]);
/** A ratio, and how many terms keep the numbers small. */
const RATIOS = [[2, 5], [2, 6], [2, 7], [2, 8], [3, 4], [3, 5], [4, 3], [4, 4], [5, 3], [5, 4]];
const series = (p: number, r: number, n: number) => Array.from({ length: n }, (_, k) => c(p * r ** k)).join(' + ');
/** (rⁿ − 1) ÷ (r − 1): the sum of a series that starts with 1. */
const growth = (r: number, n: number) => (r ** n - 1) / (r - 1);
const growthRule = (r: number, n: number) => F(`${X(r, n)} − 1`, `${r} − 1`);
/** From the rule to the sum. what: the unit of the sum. */
const growthSteps = (p: number, r: number, n: number, what = ''): Stop[] => {
  const top = r ** n, g = growth(r, n);
  return [
    { say: `The first term is ${p}, and every term is ${r} times the one before. There are ${n} terms. Put these numbers into the rule.`, clear: true, line: `${p} × ${F(`<u>${X(r, n)}</u> − 1`, `${r} − 1`)}` },
    { say: `${X(r, n)} is ${copies(r, n)}. That is ${c(top)}.`, line: `= ${p} × ${F(`<u><b>${c(top)}</b> − 1</u>`, `${r} − 1`)}` },
    { say: `The top is ${c(top)} − 1. That is ${c(top - 1)}.`, line: `= ${p} × ${F(`<b>${c(top - 1)}</b>`, `<u>${r} − 1</u>`)}` },
    { say: `The bottom is ${r} − 1. That is ${r - 1}.`, line: `= ${p} × <u>${F(c(top - 1), `<b>${r - 1}</b>`)}</u>` },
    { say: r === 2 ? 'Dividing by 1 changes nothing.' : `${c(top - 1)} ÷ ${r - 1} is ${c(g)}.`, line: `= <u>${p} × <b>${c(g)}</b></u>` },
    { say: `${p} × ${c(g)} is ${c(p * g)}${what}.`, line: `= <b>${c(p * g)}</b>` },
  ];
};

// ---- Angles

/** Degrees, and the same angle as p/q of π. */
const ANGLES = [[30, 1, 6], [45, 1, 4], [60, 1, 3], [90, 1, 2], [120, 2, 3], [135, 3, 4], [150, 5, 6], [270, 3, 2], [210, 7, 6], [300, 5, 3], [225, 5, 4], [240, 4, 3], [315, 7, 4], [330, 11, 6], [36, 1, 5], [72, 2, 5], [20, 1, 9], [18, 1, 10], [15, 1, 12], [75, 5, 12]];
const piOver = (p: number, q: number) => F(p === 1 ? 'π' : `${p}π`, q);
/** The answer n/d · π. */
const inPi = (n: number, d: number): Pick<NumberProblem, 'a' | 'show' | 'frac' | 'unit'> => { const { show, ...rest } = fr(n, d); return { ...rest, unit: 'π', ...(show && { show: `${show} π` }) }; };
const toPi = (d: number, p: number, q: number): Stop[] => [
  { say: `Half a turn, 180°, is π radians. ${d}° is ${d} parts of these 180.`, line: `<u>${F(d, 180)}</u> π` },
  { say: `Divide the top and the bottom by ${180 / q}.`, line: `= <b>${F(p, q)}</b> π` },
];
const toDegrees = (p: number, q: number, d: number): Stop[] => [
  { say: 'π radians are half a turn, 180°. So put in 180° for π.', line: `<u>${piOver(p, q)} radians</u>` },
  ...(p === 1 ? [] : [{ say: `${p}π turns into ${p} · 180°.`, line: `= <b>${F(`<u>${p} · 180°</u>`, q)}</b>` }]),
  { say: `${p === 1 ? '' : `${p} · 180 is ${c(p * 180)}. `}The fraction bar means divide.`, line: p === 1 ? `= <b><u>${F('180°', q)}</u></b>` : `= <u>${F(`<b>${c(p * 180)}°</b>`, q)}</u>` },
  { say: `${c(p * 180)} ÷ ${q} is ${d}.`, line: `= <b>${d}°</b>` },
];
/** k of n parts of a whole turn. */
const turnSteps = (k: number, n: number, first: Html, what: string): Stop[] => {
  const g = gcd(k, n), [p, q] = [k / g, n / g], end = inPi(2 * k, n), cut = gcd(2 * p, q);
  return [
    { say: first, line: g > 1 ? `<u>${F(k, n)}</u> · 2π` : `<u>${F(k, n)} · 2</u>π` },
    ...(g > 1 ? [{ say: `Divide the top and the bottom by ${g}.`, line: `= <u><b>${F(p, q)}</b> · 2</u>π` }] : []),
    { say: `Multiply the top by 2.${cut > 1 ? '' : ` So ${what} ${end.show ?? `${neg(end.a)}π`}.`}`, line: cut > 1 ? `= <b><u>${F(2 * p, q)}</u></b>π` : `= <b>${F(2 * p, q)}</b>π` },
    ...(cut > 1 ? [{ say: `Divide the top and the bottom by ${cut}. So ${what} ${end.show}.`, line: `= <b>${fr(2 * p, q).show}</b>π` }] : []),
  ];
};
/** A circle cut into n equal slices, with k of them blue. */
const pie = (n: number, k: number) => `<svg class="les wk" viewBox="0 0 320 156" role="img" aria-label="A circle cut into ${n} equal slices. ${k} of them are blue.">${dot(160, 78, 'k0', 70)}${arc(160, 78, 70, 0, 360 * k / n, 'k1 hi', '', true)}${line(each(n, j => `M160 78L${polar(160, 78, 70, 360 * j / n).map(v => v.toFixed(2)).join(' ')}`), 'thin2')}</svg>`;

/** From one of sin and cos to the other. p² + q² = z². */
const otherSteps = (have: string, want: string, p: number, q: number, z: number): Stop[] => [
  { say: `sin² θ + cos² θ is always 1. So first square ${F(p, z)}. Square the top and the bottom.`, line: `${have}² θ = <b>${F(p * p, z * z)}</b>` },
  { say: `${want}² θ is what is left of 1.`, line: `${want}² θ = <u>1</u> − ${F(p * p, z * z)}` },
  { say: `Write 1 with the bottom ${z * z}.`, line: `${want}² θ = <u><b>${F(z * z, z * z)}</b> − ${F(p * p, z * z)}</u>` },
  { say: `Subtract the tops. ${z * z} − ${p * p} is ${q * q}.`, line: `${want}² θ = <b>${F(q * q, z * z)}</b>` },
  { say: `This is the square. Which fraction times itself is ${F(q * q, z * z)}? It is ${F(q, z)}.`, line: `${want} θ = <b>${F(q, z)}</b>` },
];
/** A circle with radius 1 and a point on it. The labels are its coordinates. */
function onCircle(cos: number, sin: number, [across, up]: [Html, Html]) {
  const o = 104, X = 160 + 84 * cos, Y = o - 84 * sin;
  return `<svg class="les wk" viewBox="0 0 320 208" role="img" aria-label="A circle with radius 1 around the middle of the coordinate plane. The point on it has ${x.replace(/<.*?>/g, '')} = ${across} and ${y.replace(/<.*?>/g, '')} = ${up}.">`
    + line(`M48 ${o}H272M160 4V204`, 'thin2') + `<circle cx="160" cy="${o}" r="84" class="w0"/>` + line(`M160 ${o}L${X.toFixed(2)} ${Y.toFixed(2)}`, 'w1') + line(`M160 ${o}H${X.toFixed(2)}V${Y.toFixed(2)}`, 'w2 dash') + dot(X, Y, 'dot2', 6)
    + say(160 + 46 * cos - 12 * Math.sign(cos), o - 46 * sin - 12, '1', 't1 halo') + say(cos > 0 ? 252 : 68, sin > 0 ? 22 : 200, `(${across}, ${up})`, 'halo') + '</svg>';
}

// ---- Counting ways

/** Multiplies n × (n − 1) × …, r numbers in all. last: what comes out. */
function countSteps(n: number, r: number, first: Html, last: Html): Stop[] {
  const all = falling(n, r), rest = (from: number) => all.slice(from).map(k => ` × ${k}`).join(''), steps: Stop[] = [{ say: first, line: `<u>${n} × ${n - 1}</u>${rest(2)}` }];
  let made = n;
  for (let k = 1; k < r; k++) {
    const before = made; made *= all[k];
    steps.push(k < r - 1 ? { say: `${c(before)} × ${all[k]} is ${c(made)}.`, line: `= <u><b>${c(made)}</b> × ${all[k + 1]}</u>${rest(k + 2)}` } : { say: `${c(before)} × ${all[k]} is ${c(made)}. ${last}`, line: `= <b>${c(made)}</b>` });
  }
  return steps;
}
/** How many people can take each place. */
const placesSay = (n: number, r: number) => `There are ${n} choices for the first place. Each place after it has one choice fewer: ${falling(n, r).slice(1).join(', then ')}.`;
const ORDERS: Record<number, Html> = { 2: '2 × 1 = 2', 3: '3 × 2 × 1 = 6', 4: '4 × 3 × 2 × 1 = 24' };
/** Counts with order, then divides by the orders of one group. */
const groupSteps = (n: number, r: number, last: Html): Stop[] => {
  const ways = fact(n) / fact(n - r);
  return [
    ...countSteps(n, r, `First count as if the order matters. There are ${n} choices, then ${falling(n, r).slice(1).join(', then ')}.`, 'But this counts every group more than once.'),
    { say: `The same ${r} can be put in order in ${fact(r)} ways.`, line: ORDERS[r].replace(/(\d+)$/, '<b>$1</b>') },
    { say: `So every group was counted ${fact(r)} times. Divide by ${fact(r)}. ${last}`, line: `${c(ways)} ÷ ${fact(r)} = <b>${c(ways / fact(r))}</b>` },
  ];
};
/** Does another order count as another way? */
const ORDERED: Option[] = [
  ['Gold, silver and bronze in a race', 'Gold for A and silver for B is not the same as gold for B and silver for A. The order matters.', '1st A, 2nd B ≠ 1st B, 2nd A'],
  ['A code with 4 different digits', '1234 opens the lock, and 4321 does not. The order matters.', '1234 ≠ 4321'],
  ['A president and a secretary of a club', 'The two jobs are different, so it matters who gets which. The order matters.', 'A, B ≠ B, A'],
  ['5 books in a row on a shelf', 'The same books in another order make another row. The order matters.', 'A B C ≠ C B A'],
  ['A first and a second song to play', 'It matters which song comes first. The order matters.', 'song 1, song 2 ≠ song 2, song 1'],
  ['Who sits in which of 4 seats', 'When two people change seats, that is another way to sit. The order matters.', 'A B C D ≠ B A C D'],
];
const UNORDERED: Option[] = [
  ['A team of 3 people', 'The same 3 people are one team, however you name them. The order does not matter.', 'A, B, C = C, B, A'],
  ['2 toppings for a pizza', 'Cheese and corn make the same pizza as corn and cheese. The order does not matter.', 'A, B = B, A'],
  ['3 books to take on a trip', 'The same 3 books are in the bag, in any order. The order does not matter.', 'A, B, C = B, C, A'],
  ['2 people who shake hands', 'A with B is the same handshake as B with A. The order does not matter.', 'A, B = B, A'],
  ['5 cards in your hand', 'You hold the same cards, however you turn them around. The order does not matter.', 'A, B = B, A'],
  ['4 questions to answer out of 6', 'The same 4 questions are the same choice. The order does not matter.', '1, 2, 3, 4 = 4, 3, 2, 1'],
];
/** n points on a circle, all joined with each other. */
const web = (n: number) => { const at = Array.from({ length: n }, (_, k) => polar(160, 88, 74, 90 + 360 * k / n)); return `<svg class="les wk" viewBox="0 0 320 176" role="img" aria-label="${n} points on a circle. Every two of them are joined by a line."><circle cx="160" cy="88" r="74" class="thin2"/>${line(at.flatMap(([a, b], k) => at.slice(k + 1).map(([p, q]) => `M${a.toFixed(1)} ${b.toFixed(1)}L${p.toFixed(1)} ${q.toFixed(1)}`)).join(''), 'w1', 'style="stroke-width:1.5"')}${at.map(([a, b]) => dot(a, b, 'dot2', 5)).join('')}</svg>`; };

export const GRADE11: Record<string, Make[]> = {
  logdef: [
    () => {
      const [b, e] = pick(POWERS), under = pick([false, false, true]), n = b ** e, power = `${X(b, e)} = ${c(n)}`, first = log(b, under ? F(1, c(n)) : c(n));
      return {
        q: `${first} = ?`, a: under ? -e : e,
        miss: slips(under ? -e : e, under ? [[e, `${power}. For ${F(1, c(n))} you divide, so the exponent is negative.`]] : [[n / b, `That is ${c(n)} ÷ ${b}. Count how many times you multiply by ${b} to get from 1 to ${c(n)}.`]]),
        tip: `Ask: ${b} to which power is ${under ? F(1, c(n)) : c(n)}?`,
        how: under ? `${power}. For ${F(1, c(n))} you divide, and that makes the exponent negative: ${X(b, neg(-e))} = ${F(1, c(n))}.` : `${power}, so the log is ${e}.`,
        steps: [
          ...powerSteps(b, e),
          ...(under ? [{ say: `${F(1, c(n))} is one over that. So the exponent gets a minus.`, line: `${X(b, `<b>−${e}</b>`)} = ${F(1, c(n))}` }] : []),
          { say: 'The log is this exponent.', line: `${first} = <b>${under ? '−' : ''}${e}</b>` },
        ],
      };
    },
    () => {
      const [b, e] = pick([...POWERS, [9, 2], [2, 7]]), n = b ** e;
      return pick([{
        q: `${log(b, x)} = ${e}. What is ${x}?`, a: n,
        miss: slips(n, [[b * e, `That is ${b} × ${e}. The log is an exponent, so work out ${X(b, e)}.`], [e ** b, `That is ${X(e, b)}. The small number ${b} is the base, and the log is the exponent.`]]),
        tip: 'The log is an exponent. Which number is the base?',
        how: `The small number ${b} is the base, and the log\u00a0${e} is the exponent. ${X(b, e)} = ${c(n)}.`,
        steps: [
          { say: `The small number is the base, so the base is ${b}. The log is the exponent, so the exponent is ${e}.`, line: `${x} = <u>${X(b, e)}</u>` },
          { say: `${X(b, e)} is ${copies(b, e)}. That is ${c(n)}.`, line: `${x} = <b>${c(n)}</b>` },
        ],
      }, {
        q: `${log(x, c(n))} = ${e}. What is ${x}?`, a: b,
        miss: slips(b, [[n / e, `That is ${c(n)} ÷ ${e}. But the log is an exponent, so ${X(x, e)} is ${c(n)}, not ${e} times ${x}.`]]),
        tip: `Write it as a power first: ${X(x, e)} = ${c(n)}.`,
        how: `The log is the exponent, so ${X(x, e)} = ${c(n)}. ${copies(b, e)} is ${c(n)}, so ${x} is ${b}.`,
        steps: [
          { say: `The small ${x} is the base, and the log\u00a0${e} is the exponent.`, line: `${X(x, e)} = ${c(n)}` },
          { say: `Which number, used ${e} times, makes ${c(n)}? Try small numbers. ${b} works.`, line: `${copies(b, e)} = ${c(n)}` },
          { say: `So the base is ${b}.`, line: `${x} = <b>${b}</b>` },
        ],
      }]);
    },
    () => {
      const b = rnd(2, 9), [m, n] = shuffle([2, 3, 4, 5, 6, 7, 8, 9].filter(k => k !== b)), big = pick([20, 30, 40, 50, 60, 70, 90]), [base, num, e] = pick<[Html | number, Html | number, Html | number]>([[b, x, m], [b, big, x], [x, big, n]]);
      const no: Record<string, Html> = {
        [`${X(e, base)} = ${num}`]: `Here ${e} is the base. The small number in the log is the base, and that is ${base}.`,
        [`${X(base, num)} = ${e}`]: `Here ${num} is the exponent. The exponent is what the log is equal to, and that is ${e}.`,
        [`${X(num, e)} = ${base}`]: `Here ${num} is the base. The small number in the log is the base, and that is ${base}.`,
      };
      return {
        q: `Which equation says the same as ${log(base, num)} = ${e}?`, ...one(`${X(base, e)} = ${num}`, Object.keys(no)), no,
        how: `The small number ${base} is the base. The log is the exponent, and it is ${e}. So ${X(base, e)} = ${num}.`,
        steps: [
          { say: `The small number in the log is the base. Here it is ${base}.`, line: `base: <b>${base}</b>` },
          { say: `The log is an exponent. It is equal to ${e}.`, line: `exponent: <b>${e}</b>` },
          { say: `So ${base} to the power ${e} makes ${num}.`, line: `${X(base, e)} = ${num}` },
        ],
      };
    },
    () => {
      const [b, n] = pick([[2, 3], [2, 5], [2, 6], [2, 10], [2, 12], [2, 20], [2, 24], [2, 40], [3, 5], [3, 6], [3, 15], [3, 16], [3, 45], [3, 50], [5, 12], [5, 60], [5, 300], [4, 10], [4, 30], [4, 40], [10, 30], [10, 50], [10, 300], [10, 500]]), z = Math.log(n) / Math.log(b), a = +z.toFixed(1), low = Math.floor(z), up = low + 1;
      return {
        kind: 'place', q: `Between which two whole numbers is ${log(b, n)}? Put the mark between them.`, from: 0, to: 6, snap: .5, every: 1, marks: [0, 1, 2, 3, 4, 5, 6].map(k => [k, `${k}`]), a, near: .25, show: `${log(b, n)} ≈ ${a}`,
        miss: [[low, `${X(b, low)} is exactly ${b ** low}, and ${n} is more than that. So go past ${low}.`], [up, `${X(b, up)} is exactly ${b ** up}, and ${n} is less than that. So stay before ${up}.`]],
        tip: `Work out ${X(b, 1)}, ${X(b, 2)}, ${X(b, 3)} and so on. Which two powers are on both sides of ${n}?`,
        how: `${X(b, low)} = ${b ** low} and ${X(b, up)} = ${b ** up}. ${n} is between them, so the log is between ${low} and ${up}.`,
        steps: [
          { say: `Find the powers of ${b} on both sides of ${n}. ${X(b, low)} is ${b ** low}. That is too small.`, line: `${X(b, low)} = <b>${b ** low}</b>` },
          { say: `${X(b, up)} is ${b ** up}. That is too big.`, line: `${X(b, up)} = <b>${b ** up}</b>` },
          { say: `So the exponent for ${n} is between ${low} and ${up}. It is about ${a}.`, line: `${low} &lt; ${log(b, n)} &lt; ${up}` },
        ],
      };
    },
    () => {
      const [[p, e], [q, d]] = pick([[[2, 4], [3, 2]], [[2, 5], [10, 2]], [[3, 3], [2, 3]], [[5, 2], [2, 5]], [[10, 3], [3, 2]], [[2, 6], [5, 2]], [[4, 2], [3, 3]], [[3, 4], [2, 4]], [[2, 3], [7, 2]]]), m = p ** e, n = q ** d, first = `${log(p, c(m))} + ${log(q, n)}`, minus = `${log(p, F(1, c(m)))} + ${log(q, n)}`;
      const short = (start: Html, z: number): Html => `${start} is ${neg(z)}, because ${X(p, neg(z))} is ${z < 0 ? F(1, c(m)) : c(m)}. ${log(q, n)} is ${d}, because ${X(q, d)} is ${n}. Together they make ${neg(z + d)}.`;
      const solve = (start: Html, z: number): Stop[] => [
        { say: `Find each log. The first one asks: ${p} to which power is ${z < 0 ? F(1, c(m)) : c(m)}?`, line: `<u>${start}</u> + ${log(q, n)}` },
        { say: `${X(p, neg(z))} is ${z < 0 ? F(1, c(m)) : c(m)}, so it is ${neg(z)}. The other one asks: ${q} to which power is ${n}?`, line: `= <b>${neg(z)}</b> + <u>${log(q, n)}</u>` },
        { say: `${X(q, d)} is ${n}, so it is ${d}.`, line: `= <u>${neg(z)} + <b>${d}</b></u>` },
        { say: 'Add them.', line: `= <b>${neg(z + d)}</b>` },
      ];
      const [lines, a, why, steps, how = ''] = pick<Worked>([
        [[first, `= ${e} + ${log(q, n)}`, `= ${e} + ${n / q}`, `= ${e + n / q}`], 2, `${n / q} is ${n} ÷ ${q}. A log asks for an exponent: ${X(q, d)} = ${n}, so ${log(q, n)} is ${d}.`, solve(log(p, c(m)), e), short(log(p, c(m)), e)],
        [[first, `= ${c(m / p)} + ${log(q, n)}`, `= ${c(m / p)} + ${d}`, `= ${c(m / p + d)}`], 1, `${c(m / p)} is ${c(m)} ÷ ${p}. A log asks for an exponent: ${X(p, e)} = ${c(m)}, so ${log(p, c(m))} is ${e}.`, solve(log(p, c(m)), e), short(log(p, c(m)), e)],
        [[minus, `= ${e} + ${log(q, n)}`, `= ${e} + ${d}`, `= ${e + d}`], 1, `${X(p, e)} is ${c(m)}, not ${F(1, c(m))}. For one over ${c(m)}, the exponent is negative: −${e}.`, solve(log(p, F(1, c(m))), -e), short(log(p, F(1, c(m))), -e)],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how, steps };
    },
  ],
  logprod: [
    () => {
      const [b, p, q, z] = pick(PAIRS), up = q > 0, t = b ** z;
      return {
        q: `${log(b, p)} ${up ? '+' : '−'} ${log(b, Math.abs(q))} = ?`, a: z,
        miss: slips(z, [[t, `That is the number inside the log. Now ask: ${b} to which power is ${c(t)}?`], [p + q, `${joinSay(up).slice(0, -1)}. So do not ${up ? 'add' : 'subtract'} the numbers.`]]),
        tip: `${joinSay(up)} What is ${p} ${up ? '×' : '÷'} ${Math.abs(q)}?`,
        how: `${joinSay(up)} ${p} ${up ? '×' : '÷'} ${Math.abs(q)} = ${c(t)}. And ${X(b, z)} = ${c(t)}, so the answer is ${z}.`, steps: joinSteps(b, p, q, z),
      };
    },
    () => {
      const n = pick([12, 18, 20, 24, 30, 36, 40]), l = (v: number) => `log\u00a0${v}`, products = [2, 3, 4, 5, 6].filter(k => n % k === 0 && k * k <= n), away = pick([2, 5]);
      return {
        kind: 'all', q: `Which are equal to ${l(n)}?`, how: `Adding logs multiplies the numbers, and subtracting logs divides them. So look for what makes ${n}.`,
        ...sift(
          [...products.map<Option>(k => [`${l(k)} + ${l(n / k)}`, `Adding the logs multiplies the numbers. ${k} × ${n / k} is ${n}.`, `${k} × ${n / k} = <b>${n}</b>`]), ...[2, 3, 5].map<Option>(k => [`${l(n * k)} − ${l(k)}`, `Subtracting the logs divides the numbers. ${n * k} ÷ ${k} is ${n}.`, `${n * k} ÷ ${k} = <b>${n}</b>`])],
          [
            ...[2, 5].map<Option>(k => [`${l(n - k)} + ${l(k)}`, `Adding the logs multiplies the numbers. ${n - k} × ${k} is ${(n - k) * k}, not ${n}.`, `${n - k} × ${k} = <b>${(n - k) * k}</b>`]),
            [`${l(n + away * 5)} − ${l(away * 5)}`, `Subtracting the logs divides the numbers. ${n + away * 5} − ${away * 5} is ${n}, but you have to divide.`, `${l(n * away * 5)} − ${l(away * 5)} = ${l(n)}`],
            [`${l(products[0])} × ${l(n / products[0])}`, 'Here the logs are multiplied. To multiply the numbers inside, you add the logs.', `${l(products[0])} + ${l(n / products[0])} = ${l(n)}`],
            [`${l(n * 2)} ÷ ${l(2)}`, 'Here the logs are divided. To divide the numbers inside, you subtract the logs.', `${l(n * 2)} − ${l(2)} = ${l(n)}`],
          ],
        ),
      };
    },
    () => {
      const v = pick([x, y]), k = rnd(3, 9), b = pick([2, 3, 5, 6].filter(t => t !== k)), up = pick([true, false]), l = (s: Html | number) => log(b, s), first = `${l(v)} ${up ? '+' : '−'} ${l(k)}`, a = up ? l(`(${k}${v})`) : l(F(v, k));
      const no: Record<string, Html> = up ? {
        [l(`(${v} + ${k})`)]: `Adding the logs multiplies ${v} and ${k}. It does not add them.`,
        [`${l(v)} · ${l(k)}`]: 'This multiplies the logs. They are added here, and that multiplies the numbers inside.',
        [l(`(${X(v, k)})`)]: `This is ${k} · ${l(v)}. Adding ${l(k)} multiplies ${v} by ${k} inside the log.`,
      } : {
        [l(`(${v} − ${k})`)]: `Subtracting the logs divides ${v} by ${k}. It does not subtract them.`,
        [F(l(v), l(k))]: 'This divides the logs. They are subtracted here, and that divides the numbers inside.',
        [l(F(k, v))]: `This is the other way around. The log with the minus belongs to the ${k}, so ${k} goes on the bottom.`,
      };
      return {
        q: `Which is the same as ${first}?`, ...one(a, Object.keys(no)), no, how: `${joinSay(up)} So it is ${a}.`,
        steps: up ? [
          { say: `Both logs have the base ${b}, so they can become one log.`, line: `<u>${first}</u>` },
          { say: joinSay(up), line: `= <b>${l(`<u>(${v} · ${k})</u>`)}</b>` },
          { say: `Write ${v} · ${k} with the number first.`, line: `= ${l(`<b>(${k}${v})</b>`)}` },
        ] : [
          { say: `Both logs have the base ${b}, so they can become one log.`, line: `<u>${first}</u>` },
          { say: `${joinSay(up)} The one with the minus goes on the bottom.`, line: `= <b>${l(F(v, k))}</b>` },
        ],
      };
    },
    () => {
      const [b, p, q, z] = pick(PAIRS), up = q > 0, t = b ** z, k = up ? p : -q, a = up ? q : p, both = up ? `${log(b, k)} + ${log(b, x)}` : `${log(b, x)} − ${log(b, k)}`;
      return {
        q: `${both} = ${z}. What is ${x}?`, a,
        miss: slips(a, up ? [[t - k, `That is ${c(t)} − ${k}. Adding the logs multiplies the numbers, so divide by ${k}.`], [t, `That is ${k} times ${x}. Divide it by ${k}.`]] : [[t + k, `That is ${c(t)} + ${k}. Subtracting the logs divides the numbers, so multiply by ${k}.`], [t, `That is ${x} ÷ ${k}. Multiply it by ${k}.`]]),
        tip: `First write the two logs as one. ${joinSay(up)}`,
        how: up ? `${joinSay(up)} So ${log(b, `(${k}${x})`)} = ${z}, and ${k}${x} = ${X(b, z)} = ${c(t)}. Then ${x} = ${c(t)} ÷ ${k} = ${a}.` : `${joinSay(up)} So ${x} ÷ ${k} = ${X(b, z)} = ${c(t)}. Then ${x} = ${c(t)} × ${k} = ${a}.`,
        steps: [
          { say: `Both logs have the base ${b}, so they can become one log.`, line: `<u>${both}</u> = ${z}` },
          { say: joinSay(up), line: `<b>${log(b, up ? `(${k}${x})` : F(x, k))}</b> = ${z}` },
          { say: `The log is the exponent on ${b}.`, line: `${up ? `${k}${x}` : F(x, k)} = <u>${X(b, z)}</u>` },
          { say: `${X(b, z)} is ${c(t)}.`, line: `${up ? `${k}${x}` : F(x, k)} = <b>${c(t)}</b>` },
          { say: up ? `Divide both sides by ${k}.` : `Multiply both sides by ${k}.`, line: `${x} = <u>${c(t)} ${up ? '÷' : '×'} ${k}</u>` },
          { say: `${c(t)} ${up ? '÷' : '×'} ${k} is ${a}.`, line: `${x} = <b>${a}</b>` },
        ],
      };
    },
    () => {
      const [b, p, q, z] = pick(PAIRS), up = q > 0, t = b ** z, w = Math.abs(q), first = `${log(b, p)} ${up ? '+' : '−'} ${log(b, w)}`, [[s, m, n]] = shuffle([[2, 3, 2], [2, 4, 3], [3, 2, 3], [2, 5, 2], [5, 2, 2], [2, 3, 4]]), whole = log(s, `(${s ** m} × ${s ** n})`);
      const [lines, a, why, steps, how = `${joinSay(up)} ${p} ${up ? '×' : '÷'} ${w} = ${c(t)}, and ${X(b, z)} = ${c(t)}. So the answer is ${z}.`] = pick<Worked>([
        [[first, `= ${log(b, `(${p} ${up ? '+' : '−'} ${w})`)}`, `= ${log(b, p + q)}`], 1, `${joinSay(up)} It does not ${up ? 'add' : 'subtract'} them.`, joinSteps(b, p, q, z)],
        [[first, `= ${log(b, `(${p} ${up ? '×' : '÷'} ${w})`)}`, `= ${log(b, c(t))}`, `= ${c(t / b)}`], 3, `${c(t / b)} is ${c(t)} ÷ ${b}. The log asks for the exponent: ${X(b, z)} = ${c(t)}, so it is ${z}.`, joinSteps(b, p, q, z)],
        [[whole, `= ${log(s, s ** m)} × ${log(s, s ** n)}`, `= ${m} × ${n}`, `= ${m * n}`], 1, 'The log of a product is the sum of the two logs. So there has to be a plus between them.', [
          { say: 'Inside the log, two numbers are multiplied. So the log is the sum of two logs.', line: `<u>${whole}</u>` },
          { say: `Now find each one. ${X(s, m)} is ${s ** m}.`, line: `= <b><u>${log(s, s ** m)}</u> + ${log(s, s ** n)}</b>` },
          { say: `So the first one is ${m}. And ${X(s, n)} is ${s ** n}.`, line: `= <b>${m}</b> + <u>${log(s, s ** n)}</u>` },
          { say: `So the second one is ${n}.`, line: `= <u>${m} + <b>${n}</b></u>` },
          { say: 'Add them.', line: `= <b>${m + n}</b>` },
        ], `The log of a product is the sum of the logs: ${log(s, s ** m)} + ${log(s, s ** n)} = ${m} + ${n} = ${m + n}.`],
      ].filter(([, at]) => at !== 3 || t / b !== z) as Worked[]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how, steps };
    },
  ],
  logpow: [
    () => {
      const [b, e] = pick(INSIDE), k = outside(b, e), inner = log(b, b ** e);
      return {
        q: `${log(b, `(${X(b ** e, k)})`)} = ?`, a: e * k,
        miss: slips(e * k, [[e + k, `Multiply ${inner} by ${k}. Do not add.`], [e, `That is only ${inner}. Now multiply it by the exponent.`], [b ** e * k, `That is ${b ** e} × ${k}. First find ${inner}, then multiply it by ${k}.`]]),
        tip: `Bring the ${k} down in front: ${k} × ${inner}.`,
        how: `Bring the ${k} down in front: ${k} × ${inner}. ${X(b, e)} = ${b ** e}, so ${inner} is ${e}. And ${k} × ${e} = ${e * k}.`, steps: downSteps(b, e, k),
      };
    },
    () => {
      const [n, right, wrong] = pick<[number, number[][], number[][]]>([[64, [[6, 2], [3, 4], [2, 8]], [[2, 32], [4, 16], [8, 8], [32, 2]]], [81, [[4, 3], [2, 9]], [[27, 3], [3, 27], [9, 9]]], [16, [[4, 2], [2, 4]], [[8, 2], [2, 8], [4, 4]]], [729, [[6, 3], [3, 9], [2, 27]], [[3, 243], [243, 3], [9, 81]]], [256, [[8, 2], [4, 4], [2, 16]], [[2, 128], [4, 64], [128, 2]]]]), l = (v: number | string) => `log\u00a0${v}`, square = right[right.length - 1][1];
      return {
        kind: 'all', q: `Which are equal to ${l(n)}?`, how: 'A number in front of a log can go up as an exponent. Then look at what the power makes.',
        ...sift(
          right.map(([k, v]) => [`${k} · ${l(v)}`, `The ${k} can go up as an exponent. ${X(v, k)} is ${n}, so this is ${l(n)}.`, `${X(v, k)} = <b>${n}</b>`]),
          [
            ...wrong.map<Option>(([k, v]) => [`${k} · ${l(v)}`, `${k} × ${v} is ${n}. But the ${k} goes up as an exponent, and ${X(v, k)} is not ${n}.`, k * Math.log10(v) < 5 ? `${X(v, k)} = <b>${c(v ** k)}</b>` : `${k} · ${l(v)} = ${l(`(${X(v, k)})`)}`]),
            [`(${l(square)})²`, `Here the whole log is squared. Only an exponent on ${square} can come down in front.`, `${l(`(${X(square, 2)})`)} = 2 · ${l(square)}`],
            [`${right[0][0]} + ${l(right[0][1])}`, `The ${right[0][0]} is added here. A number in front of a log has to be multiplied by it.`, `${right[0][0]} · ${l(right[0][1])} = ${l(n)}`],
          ],
        ),
      };
    },
    () => {
      const v = pick([x, y]), k = rnd(3, 9), root = pick([true, false, false]), b = pick([2, 3, 5, 7].filter(t => t !== k)), l = (s: Html | number) => log(b, s), half = F(1, 2), first = root ? l(`√${v}`) : l(`(${X(v, k)})`), a = root ? `${half} · ${l(v)}` : `${k} · ${l(v)}`;
      const no: Record<string, Html> = root ? {
        [`2 · ${l(v)}`]: `That is ${l(`(${v}²)`)}. A square root is the power ${half}, so ${half} comes down in front.`,
        [`√(${l(v)})`]: `This is the root of the log. The root is on ${v} only, and it comes down as ${half}.`,
        [`${l(v)} − ${l(2)}`]: `That is ${l(F(v, 2))}. A root is a power, not a division by 2.`,
      } : {
        [`(${l(v)})<sup>${k}</sup>`]: `This is the log multiplied by itself. The exponent is on ${v} only, and it comes down in front.`,
        [`${l(`(${k}${v})`)}`]: `This is ${l(k)} + ${l(v)}. The ${k} comes down in front of the log, not in front of ${v}.`,
        [`${k} + ${l(v)}`]: `The log of ${v} is added ${k} times. That is ${k} times the log, not ${k} more.`,
      };
      return {
        q: `Which is the same as ${first}?`, ...one(a, Object.keys(no)), no, how: root ? `A square root is the power ${half}. The exponent comes down in front: ${a}.` : `The exponent comes down in front: ${a}.`,
        steps: root ? [
          { say: `There is a square root in the log. Write it as a power of ${v}.`, line: l(`<u>√${v}</u>`) },
          { say: `A square root is the power ${half}.`, line: `= <u>${l(`<b>(${X(v, '1/2')})</b>`)}</u>` },
          { say: `The exponent comes down in front. So the log of ${v} is multiplied by ${half}.`, line: `= <b>${a}</b>` },
        ] : [
          { say: `${X(v, k)} is ${v} multiplied ${k} times. So its log is ${l(v)} added ${k} times.`, line: `<u>${first}</u>` },
          { say: `Adding it ${k} times is the same as multiplying it by ${k}.`, line: `= <b>${a}</b>` },
        ],
      };
    },
    () => {
      const [b, e] = pick(INSIDE), k = outside(b, e), z = e * k, inner = log(b, b ** e);
      return {
        q: `${log(b, `(${X(b ** e, k_)})`)} = ${z}. What is ${k_}?`, a: k,
        miss: slips(k, [[z - e, `That is ${z} − ${e}. The exponent is multiplied by the log, so divide.`], [z, `That is ${k_} times ${inner}. Divide it by ${inner}.`]]),
        tip: `Bring ${k_} down in front of the log. What is ${inner}?`,
        how: `Bring ${k_} down in front: ${k_} · ${inner} = ${z}. ${inner} is ${e}, so ${k_} is ${z} ÷ ${e} = ${k}.`,
        steps: [
          { say: `The exponent ${k_} can come down in front of the log.`, line: `<u>${log(b, `(${X(b ** e, k_)})`)}</u> = ${z}` },
          { say: `Now ask: ${b} to which power is ${b ** e}?`, line: `<b>${k_} · <u>${inner}</u></b> = ${z}` },
          { say: `${X(b, e)} is ${b ** e}, so this log is ${e}.`, line: `${k_} · <b>${e}</b> = ${z}` },
          { say: `Divide both sides by ${e}.`, line: `${k_} = <u>${z} ÷ ${e}</u>` },
          { say: `${z} ÷ ${e} is ${k}.`, line: `${k_} = <b>${k}</b>` },
        ],
      };
    },
    () => {
      const [b, e] = pick(INSIDE.filter(([b, e]) => b ** (e - 1) !== e)), k = pick([3, 4, 6].filter(t => ![b, e, b ** e].includes(t))), inner = log(b, b ** e), first = log(b, `(${X(b ** e, k)})`);
      const [lines, a, why] = pick<[Html[], number, Html]>([
        [[first, `= ${k} + ${inner}`, `= ${k} + ${e}`, `= ${k + e}`], 1, `The log of ${b ** e} is added ${k} times. So multiply it by ${k}. Do not add ${k}.`],
        [[first, `= ${k} × ${inner}`, `= ${k} × ${b ** e / b}`, `= ${k * b ** e / b}`], 2, `${b ** e / b} is ${b ** e} ÷ ${b}. The log asks for the exponent: ${X(b, e)} = ${b ** e}, so it is ${e}.`],
        [[first, `= (${inner})<sup>${k}</sup>`, `= ${X(e, k)}`, `= ${c(e ** k)}`], 1, `The exponent belongs to ${b ** e}, not to the whole log. It comes down in front: ${k} × ${inner}.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `The exponent comes down in front: ${k} × ${inner} = ${k} × ${e} = ${k * e}.`, steps: downSteps(b, e, k) };
    },
  ],
  chbase: [
    () => {
      const [b, p, q] = pick(CHANGES), top = b ** p, low = b ** q;
      return {
        q: `${log(c(low), c(top))} = ?`, ...fr(p, q),
        miss: slips(p / q, [[q / p, `Turn it around. The log of ${c(top)} goes on top, and the log of the old base goes on the bottom.`], [top / low, `That is ${c(top)} divided by ${c(low)}. Divide the two logs, not the numbers.`], [p - q, `Divide ${p} by ${q}. Do not subtract.`]]),
        tip: `${c(low)} and ${c(top)} are both powers of ${b}. So use base ${b}.`,
        how: `Use base ${b}: ${log(b, c(top))} = ${p} and ${log(b, c(low))} = ${q}. Divide them: ${F(p, q)}${gcd(p, q) > 1 ? ` = ${fr(p, q).show}` : ''}.`, steps: changeSteps(b, p, q),
      };
    },
    () => {
      const n = pick([20, 40, 50, 60, 70, 90]), b = pick([6, 7, 8, 11, 12]), good = F(`log\u00a0${n}`, `log\u00a0${b}`);
      const no: Record<string, Html> = {
        [F(`log\u00a0${b}`, `log\u00a0${n}`)]: `This is upside down. The log of ${n} goes on top, and the log of the old base goes on the bottom.`,
        [`log\u00a0${F(n, b)}`]: 'This divides the numbers first. You have to divide the two logs.',
        [`log\u00a0${n} − log\u00a0${b}`]: `This is the log of ${n} ÷ ${b}. You have to divide the two logs, not subtract them.`,
      };
      return {
        q: `A calculator has only a key for log with base 10. Which of these gives ${log(b, n)}?`, ...one(good, Object.keys(no)), no,
        how: `The log of ${n} goes on top, and the log of the old base ${b} goes on the bottom: ${good}.`,
        steps: [
          { say: `The calculator can do base 10. So change from base ${b} to base 10.`, line: `<u>${log(b, n)}</u>` },
          { say: `The log of ${n} goes on top. The log of the old base, ${b}, goes on the bottom.`, line: `= <b>${good}</b>` },
        ],
      };
    },
    () => {
      const [p, q] = pick([2, 3, 4, 5, 6, 7, 8, 9].flatMap(p => [2, 3, 4, 5, 6, 7, 8, 9].filter(q => p % q).map(q => [p, q]))), B = i('b'), k = gcd(p, q), end = F(p / k, q / k);
      return {
        q: `${log(B, x)} = ${p} and ${log(B, y)} = ${q}. What is ${log(y, x)}?`, ...fr(p, q),
        miss: slips(p / q, [[q / p, `That is ${log(x, y)}. The log of the new base ${y} goes on the bottom.`], [p - q, `That is the log of ${x} ÷ ${y}. Divide the two logs instead.`], [p * q, 'That is one log times the other. Divide them instead.']]),
        tip: `Write ${log(y, x)} with the base ${B}. Which log goes on top?`,
        how: `With the base ${B}, the log of ${x} goes on top and the log of ${y} goes on the bottom: ${F(p, q)}${k > 1 ? ` = ${end}` : ''}.`,
        steps: [
          { say: `You know the logs with the base ${B}. So change from base ${y} to base ${B}.`, line: `<u>${log(y, x)}</u>` },
          { say: `The log of ${x} goes on top. The log of the old base, ${y}, goes on the bottom.`, line: `= <b><u>${F(log(B, x), log(B, y))}</u></b>` },
          { say: `Put in the numbers. The top is ${p}, and the bottom is ${q}.`, line: k > 1 ? `= <b><u>${F(p, q)}</u></b>` : `= <b>${F(p, q)}</b>` },
          ...(k > 1 ? [{ say: `Divide the top and the bottom by ${k}.`, line: `= <b>${end}</b>` }] : []),
        ],
      };
    },
    () => {
      const n = pick([20, 40, 50, 60, 70, 90]), b = pick([6, 7, 8, 11, 12]), l = (k: number, s: number) => log(k, s), goal = l(b, n), over = (k: number) => F(l(k, n), l(k, b)), same = 'Both logs have the same base, and the old base is on the bottom.';
      return {
        kind: 'all', q: `Which are equal to ${goal}?`, how: 'Any new base works, as long as it is the same on top and bottom. The log of the old base goes on the bottom.',
        ...sift(
          [[F(`log\u00a0${n}`, `log\u00a0${b}`), `Both logs have the base 10, and the log of the old base ${b} is on the bottom.`, `${F(`log\u00a0${n}`, `log\u00a0${b}`)} = ${goal}`], ...[2, 3, 5].map<Option>(k => [over(k), same, `${over(k)} = ${goal}`])],
          [
            [F(l(2, b), l(2, n)), `This is upside down. The log of the old base, ${b}, goes on the bottom.`, `${F(l(2, b), l(2, n))} = ${l(n, b)}`],
            [F(l(2, n), l(3, b)), 'The two logs have different bases. The base has to be the same on top and bottom.', `${over(2)} = ${goal}`],
            [F(l(5, n), l(2, b)), 'The two logs have different bases. The base has to be the same on top and bottom.', `${over(5)} = ${goal}`],
            [`log\u00a0${F(n, b)}`, `This is log\u00a0${n} − log\u00a0${b}. You have to divide the logs, not the numbers.`, `log\u00a0${F(n, b)} = log\u00a0${n} − log\u00a0${b}`],
            [`log\u00a0${n} − log\u00a0${b}`, `This is the log of ${n} ÷ ${b}. You have to divide the logs.`, `log\u00a0${n} − log\u00a0${b} = log\u00a0${F(n, b)}`],
          ],
        ),
      };
    },
    () => {
      const [b, p, q] = pick(CHANGES.filter(([b, p, q]) => p > q && q > 1 && b ** (p - 1) % q === 0 && gcd(p, q) === 1 && b < 10)), top = b ** p, low = b ** q, first = log(low, top), right = `= ${F(log(b, top), log(b, low))}`;
      const [lines, a, why] = pick<[Html[], number, Html]>([
        [[first, `= ${F(log(b, low), log(b, top))}`, `= ${F(q, p)}`], 1, `The fraction is upside down. The log of the old base, ${low}, goes on the bottom.`],
        [[first, right, `= ${F(b ** (p - 1), q)}`, `= ${b ** (p - 1) / q}`], 2, `${b ** (p - 1)} is ${top} ÷ ${b}. The log asks for the exponent: ${X(b, p)} = ${top}, so the top is ${p}.`],
        [[first, `= ${log(b, top)} − ${log(b, low)}`, `= ${p} − ${q}`, `= ${p - q}`], 1, 'The two logs are divided, not subtracted. Subtracting them gives the log of a fraction.'],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `Change to base ${b}. The log of ${top} is ${p}, and the log of ${low} is ${q}. So it is ${F(p, q)}.`, steps: changeSteps(b, p, q) };
    },
  ],
  ipow: [
    () => {
      const k = rnd(5, 60), m = k % 4;
      return {
        q: `${X(I, k)} = ?`, a: TURNS[m], choices: [I, '−1', `−${I}`, '1'],
        no: Object.fromEntries(TURNS.flatMap((t, j) => j === m ? [] : [[t, `You get that when ${j || 'no'} quarter turn${j === 1 ? ' is' : 's are'} left over. Here it is ${m || 'none'}. Every 4 turns bring you back to 1.`]])),
        how: m ? `${k - m} is ${(k - m) / 4} × 4, so ${m} of the ${k} quarter turns ${m > 1 ? 'are' : 'is'} left. ${X(I, k)} is the same as ${iTo(m)}${m > 1 ? `, and that is ${TURNS[m]}` : ''}.` : `${k} is ${k / 4} × 4, so no quarter turns are left. You stay at 1.`, steps: iSteps(k),
      };
    },
    () => {
      const t = rnd(0, 3), all = shuffle(Array.from({ length: 40 }, (_, k) => k + 4)), option = (k: number): Option => [X(I, k), iWhy(k), k % 4 > 1 ? `${X(I, k)} = ${iTo(k % 4)} = <b>${TURNS[k % 4]}</b>` : `${X(I, k)} = <b>${TURNS[k % 4]}</b>`];
      return { kind: 'all', q: `Which are equal to ${TURNS[t]}?`, how: `Divide the exponent by 4 and look at what is left. Here it has to be ${t || 'nothing'}.`, ...sift(all.filter(k => k % 4 === t).map(option), all.filter(k => k % 4 !== t).map(option)) };
    },
    () => {
      const [m, n] = shuffle(pick([[0, 2], [0, 2], [2, 2]])), [j, k] = shuffle([1, 2, 3, 4, 5, 6, 7]).map((w, at) => 4 * w + [m, n][at]), a = rnd(2, 9), b = rnd(2, 9), worth = (r: number) => r ? -1 : 1, [u, v] = [worth(m), worth(n)], z = a * u + b * v;
      return {
        q: `${a}${X(I, j)} + ${b}${X(I, k)} = ?`, a: z,
        miss: slips(z, [[a + b, `You counted both powers as 1. But a power of ${I} is −1 when 2 is left over after dividing by 4.`], [-a - b, `You counted both powers as −1. But a power of ${I} is 1 when nothing is left over after dividing by 4.`], [-z, 'You mixed up 1 and −1. When 2 is left over, it is −1. When nothing is left over, it is 1.']]),
        tip: `First find ${X(I, j)} and ${X(I, k)}. Each one is 1 or −1.`,
        how: `${X(I, j)} = ${neg(u)} and ${X(I, k)} = ${neg(v)}. So it is ${neg(a * u)} ${sg(b * v)} = ${neg(z)}.`,
        steps: [
          { say: iWhy(j), line: `${X(I, j)} = <b>${neg(u)}</b>` },
          { say: iWhy(k), line: `${X(I, k)} = <b>${neg(v)}</b>` },
          { say: 'Put them in.', clear: true, line: `<u>${a} · ${par(u)}</u> + ${b} · ${par(v)}` },
          { say: `${a} · ${par(u)} is ${neg(a * u)}.`, line: `= <b>${neg(a * u)}</b> + <u>${b} · ${par(v)}</u>` },
          { say: `${b} · ${par(v)} is ${neg(b * v)}.`, line: `= <u>${neg(a * u)} + <b>${par(b * v)}</b></u>` },
          { say: 'Add them.', line: `= <b>${neg(z)}</b>` },
        ],
      };
    },
    () => {
      const a = rnd(2, 9) * pick([1, 1, -1]), b = rnd(2, 9);
      return {
        q: `${neg(a)}${I} · ${b}${I} = ?`, a: -a * b,
        miss: [[a * b, `The numbers are right. But ${I} · ${I} is −1, so the sign changes.`], [a + b, `Multiply the numbers: ${neg(a)} · ${b}. Do not add them.`]],
        tip: `Multiply the numbers first. Then ask what ${I} · ${I} is.`,
        how: `${neg(a)} · ${b} = ${neg(a * b)}, and ${I} · ${I} = −1. So it is ${neg(a * b)} · (−1) = ${neg(-a * b)}.`,
        steps: [
          { say: `Two numbers and two ${I}'s are multiplied. You may multiply them in any order.`, line: `<u>${neg(a)}${I} · ${b}${I}</u>` },
          { say: `So put the numbers together, and the two ${I}'s.`, line: `= <b><u>${neg(a)} · ${b}</u> · ${I} · ${I}</b>` },
          { say: `${neg(a)} · ${b} is ${neg(a * b)}.`, line: `= <b>${neg(a * b)}</b> · <u>${I} · ${I}</u>` },
          { say: `${I} · ${I} is ${I}², and that is −1.`, line: `= <u>${neg(a * b)} · <b>(−1)</b></u>` },
          { say: `Times −1 changes the sign. So it is ${neg(-a * b)}.`, line: `= <b>${neg(-a * b)}</b>` },
        ],
      };
    },
    () => {
      const m = pick([2, 3]), w = 4 * rnd(2, 12), k = w + m, first = X(I, k), split = `= ${X(I, w)} · ${iTo(m)}`, unit = TURNS[(m + 2) % 4];
      const [lines, a, why] = pick<[Html[], number, Html]>([
        [[first, split, `= 1 · ${iTo(m)}`, `= ${unit}`], 3, m === 2 ? `${I}² is −1, not 1.` : `${I}³ is ${I}² · ${I}. That is −1 · ${I}, so it is −${I}.`],
        [[first, split, `= −1 · ${iTo(m)}`, `= ${unit}`], 2, `${X(I, 4)} is 1. So every power with a multiple of 4 is 1, and ${X(I, w)} is 1.`],
        [[first, `= ${X(I, w)} · ${iTo(m - 1)}`, `= 1 · ${iTo(m - 1)}`, `= ${TURNS[m - 1]}`], 1, `The two exponents have to add up to ${k}. But ${w} + ${m - 1} is ${k - 1}.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `${k} is ${w} + ${m}. ${X(I, w)} is 1, so this is ${iTo(m)}, and that is ${TURNS[m]}.`, steps: iSteps(k) };
    },
  ],
  remain: [
    () => {
      const v = pick([1, 2, 3, 4, 2, 3, -1, -2, -3]), s = rnd(2, 6) * pick([1, -1, -1]), q = rnd(1, 9), z = v ** 3 + s * v + q, put = `${zeroAt(v)} So put in ${neg(v)} for ${x}`;
      return {
        q: `What is the remainder when ${cubic(s, q)} is divided by ${less(v)}?`, a: z,
        miss: slips(z, [[-(v ** 3) - s * v + q, `You put in ${neg(-v)}. But ${zeroAt(v)}`], [q, `You put in 0. But ${zeroAt(v)}`]]),
        tip: `${put}.`, how: `${put}: ${neg(v ** 3)} ${sg(s * v)} ${sg(q)} = ${neg(z)}.`,
        steps: putSteps(v, s, q, `${put}. Then only the remainder is left.`, `The remainder is ${neg(z)}.`),
      };
    },
    () => {
      const roots = pick(ROOTS), [a, b, d] = roots, s = a * b + d * (a + b), q = -a * b * d, r = pick(roots), wrong = shuffle([1, -1, 2, -2, 3, -3, 4, -4, 5, -5].filter(v => !roots.includes(v))), others = [...(roots.includes(-r) ? [] : [-r]), ...wrong.filter(v => v !== -r)].slice(0, 3), worth = (v: number) => v ** 3 + s * v + q;
      return {
        q: `Which of these is a factor of ${cubic(s, q)}?`, ...one(less(r), others.map(less)),
        no: Object.fromEntries(others.map(v => [less(v), `${zeroAt(v)} Put in ${neg(v)}: ${neg(v ** 3)} ${sg(s * v)} ${sg(q)} = ${neg(worth(v))}. A factor gives 0.`])),
        how: `${zeroAt(r)} Put in ${neg(r)}: ${neg(r ** 3)} ${sg(s * r)} ${sg(q)} = 0. Nothing is left over, so ${less(r)} is a factor.`,
        steps: [
          { say: `A factor leaves no remainder. ${zeroAt(r)} So put in ${neg(r)} and look for 0.`, line: `${x} = ${neg(r)}` },
          ...putSteps(r, s, q, `Put in ${neg(r)} for every ${x}.`, `The remainder is 0, so ${less(r)} is a factor. The other choices do not give 0.`).map((step, k) => k ? step : { ...step, clear: true as const }),
        ],
      };
    },
    () => {
      const v = pick([1, 2, 3, 4, 5, -1, -2, -3, -4, -5]), s = pick([2, 3, 4, 5, 6, 7, -2, -3, -4, -5, -6].filter(t => v * v + t * v)), left = pick([0, 0, rnd(1, 9)]), sum = v * v + s * v, a = left - sum, poly = `${x}² ${sg(s)}${x} + ${k_}`;
      return {
        q: left ? `When ${poly} is divided by ${less(v)}, the remainder is ${left}. What is ${k_}?` : `${less(v)} is a factor of ${poly}. What is ${k_}?`, a,
        miss: slips(a, [[-a, `The number is right, but the sign is not. ${neg(sum)} + ${k_} has to be ${left}.`], [left - v * v + s * v, `You put in ${neg(-v)}. But ${zeroAt(v)}`], [-sum, `That makes the remainder 0. Here it has to be ${left}.`]]),
        tip: `${zeroAt(v)} Put that in. ${left ? `What comes out is the remainder, ${left}.` : 'A factor leaves no remainder, so 0 comes out.'}`,
        how: `Put in ${neg(v)}: ${v * v} ${sg(s * v)} + ${k_} = ${left}. So ${neg(sum)} + ${k_} = ${left}, and ${k_} is ${neg(a)}.`,
        steps: [
          { say: `${zeroAt(v)} Put that in, and the remainder comes out. ${left ? `It is ${left}.` : 'A factor leaves no remainder, so it is 0.'}`, line: `<u>${par(v)}²</u> ${sg(s)} · ${par(v)} + ${k_} = ${left}` },
          { say: `${par(v)}² is ${neg(v)} · ${par(v)}. That is ${v * v}.`, line: `<b>${v * v}</b> <u>${sg(s)} · ${par(v)}</u> + ${k_} = ${left}` },
          { say: `${Math.abs(s)} · ${par(v)} is ${neg(Math.abs(s) * v)}.${v < 0 ? s < 0 ? ' Subtracting a negative number is adding.' : ' Adding a negative number is subtracting.' : ''}`, line: `<u>${v * v} <b>${sg(s * v)}</b></u> + ${k_} = ${left}` },
          { say: `${v * v} ${sg(s * v)} is ${neg(sum)}.`, line: `<b>${neg(sum)}</b> + ${k_} = ${left}` },
          { say: sum > 0 ? `Subtract ${sum} on both sides.` : `Add ${-sum} on both sides.`, line: `${k_} = <u>${left} ${sg(-sum)}</u>` },
          { say: `So ${k_} is ${neg(a)}.`, line: `${k_} = <b>${neg(a)}</b>` },
        ],
      };
    },
    () => {
      const v = pick([2, 3, 4, 5, 6, -2, -3, -4]), r = rnd(1, 9), P = i('p'), Q = i('q');
      return {
        q: `${P}(${x}) = (${less(v)}) · ${Q}(${x}) + ${r}. What is ${P}(${neg(v)})?`, a: r,
        miss: slips(r, [[0, `${less(v)} is 0, so the first part is 0. But the ${r} is still added.`], [v + r, `Do not add ${neg(v)}. Put it in for ${x}. What is ${neg(v)} ${sg(-v)}?`]]),
        tip: `Put in ${neg(v)} for ${x}. What happens to the part in parentheses?`,
        how: `Put in ${neg(v)}: the part in parentheses is ${neg(v)} ${sg(-v)} = 0. Zero times anything is 0, so only the ${r} is left.`,
        steps: [
          { say: `Put in ${neg(v)} for every ${x}.`, line: `<u>(${neg(v)} ${sg(-v)})</u> · ${Q}(${neg(v)}) + ${r}` },
          { say: `${neg(v)} ${sg(-v)} is 0.`, line: `= <u><b>0</b> · ${Q}(${neg(v)})</u> + ${r}` },
          { say: `You do not know ${Q}(${neg(v)}). But 0 times any number is 0.`, line: `= <u><b>0</b> + ${r}</u>` },
          { say: `Only the remainder is left. So ${P}(${neg(v)}) is ${r}.`, line: `= <b>${r}</b>` },
        ],
      };
    },
    () => {
      const v = pick([-2, -3, -1, -2]), w = -v, s = -rnd(2, 6), q = rnd(1, 9), z = v ** 3 + s * v + q, first = `${cubic(s, q)} divided by ${less(v)}`, put = `= ${X(par(v), 3)} ${sg(s)} · ${par(v)} ${sg(q)}`;
      const [lines, a, why] = pick<[Html[], number, Html]>([
        [[first, `= ${X(w, 3)} ${sg(s)} · ${w} ${sg(q)}`, `= ${w ** 3} ${sg(s * w)} ${sg(q)}`, `= ${neg(w ** 3 + s * w + q)}`], 1, `${zeroAt(v)} So put in ${neg(v)}, not ${w}.`],
        [[first, put, `= ${neg(v ** 3)} − ${s * v} ${sg(q)}`, `= ${neg(v ** 3 - s * v + q)}`], 2, `${-s} · ${par(v)} is −${s * v}. Subtracting a negative number is adding, so it has to be + ${s * v}.`],
        [[first, put, `= ${w ** 3} ${sg(s * v)} ${sg(q)}`, `= ${neg(w ** 3 + s * v + q)}`], 2, `${X(par(v), 3)} is ${neg(v)} · ${par(v)} · ${par(v)}. Three negative numbers make a negative one: ${neg(v ** 3)}.`],
      ]);
      return { kind: 'mistake', q: 'Someone looks for a remainder. Which line has the mistake?', lines, a, why, how: `${zeroAt(v)} Put in ${neg(v)}: ${neg(v ** 3)} ${sg(s * v)} ${sg(q)} = ${neg(z)}.`, steps: putSteps(v, s, q, `${zeroAt(v)} So put in ${neg(v)} for ${x}.`, `The remainder is ${neg(z)}.`) };
    },
  ],
  cubes: [
    () => {
      const k = rnd(2, 6), s = pick([1, -1]), { all, short, long } = cubeParts(k, s), end = long.slice(1, -1);
      const no: Record<string, Html> = {
        [`${x}² ${sg(s * k)}${x} + ${k * k}`]: `The sign in the middle is the opposite of the first one. The first one is ${s > 0 ? '+' : '−'}.`,
        [`${x}² ${sg(-2 * s * k)}${x} + ${k * k}`]: `The middle part is ${x} times ${k}. Do not double it.`,
        [`${x}² + ${k * k}`]: `The middle part is missing. It is ${x} times ${k}.`,
      };
      return { q: `${all} = ${short}( ? )<small>What goes in the second pair of parentheses?</small>`, ...one(end, Object.keys(no)), no, how: `${k ** 3} is ${X(k, 3)}. The signs go same, opposite, always positive: ${short}${long}.`, steps: cubeSteps(k, s) };
    },
    () => {
      const m = pick([1, 1, 2, 3, 5]), mid = pick([true, false]), k = pick([1, 2, 3, 4, 5, 6].filter(t => (t > 1 || (mid && m > 1)) && gcd(m, t) === 1)), s = pick([1, -1]), { all, short } = cubeParts(k, s, m), start = `${lead(m * m)}²`, a = mid ? -s * m * k : k * k, L = lead(m);
      return {
        q: `${all} = ${short}(${start} ${mid ? `+ ?${x} + ${k * k}` : `${sg(-s * m * k)}${x} + ?`})<small>Which number is missing?${mid ? ' Use a negative number if you need one.' : ''}</small>`, a,
        miss: slips(a, mid ? [[-a, 'The sign in the middle is the opposite of the first one.'], [2 * a, `The middle part is ${L} times ${k}. Do not double it.`], [-2 * a, `The middle part is ${L} times ${k}, not double. And its sign is the opposite of the first one.`]] : [[-k * k, 'The last sign is always positive.'], [k, `The last number is ${k} times ${k}.`]]),
        tip: mid ? `The middle part is ${L} times ${k}. Its sign is the opposite of the first one.` : `Which number is cubed to make ${k ** 3}? The last number is that number squared.`,
        how: mid ? `The middle part is ${L} times ${k}, and its sign is the opposite of the first one. So the missing number is ${neg(a)}.` : `The last number is ${k} squared: ${k} · ${k} = ${k * k}.`,
        steps: [
          { say: `Find the two numbers that are cubed.${m > 1 ? ` ${m ** 3}${x}³ is ${L} · ${L} · ${L}.` : ''} ${k ** 3} is ${k} · ${k} · ${k}.`, line: `${m > 1 ? `(${L})` : x}³ ${s > 0 ? '+' : '−'} <b>${X(k, 3)}</b>` },
          ...(mid ? [
            { say: `The middle part is one times the other: ${L} times ${k}.`, line: `${L} · ${k} = <b>${m * k}${x}</b>` },
            { say: `The first sign is ${s > 0 ? '+, so this one is −' : '−, so this one is +'}. The missing number is ${neg(a)}.`, line: `${short}(${start} <b>${sg(a)}</b>${x} + ${k * k})` },
          ] : [
            { say: `The last part is ${k} squared. ${k} · ${k} is ${k * k}.`, line: `${X(k, 2)} = <b>${k * k}</b>` },
            { say: `The last sign is always plus. The missing number is ${k * k}.`, line: `${short}(${start} ${sg(-s * m * k)}${x} + <b>${k * k}</b>)` },
          ]),
        ],
      };
    },
    () => {
      const [n, k] = pick([[10, 1], [10, 2], [10, 3], [10, 4], [20, 1], [20, 2], [20, 3], [30, 1], [100, 1], [100, 2]]), s = pick([1, -1]), op = s > 0 ? '+' : '−', back = s > 0 ? '−' : '+', sq = n * n, mid = n * k, a = sq - s * mid + k * k;
      return {
        q: `${X(n, 3)} ${op} ${X(k, 3)} = ${n + s * k} × ?<small>Find the number without working out the cubes.</small>`, a,
        miss: slips(a, [[sq + k * k, `The middle part is missing: ${n} · ${k}.`], [sq + s * mid + k * k, `The sign in the middle is the opposite of the first one. So ${s > 0 ? 'subtract' : 'add'} ${n} · ${k}.`], [sq - 2 * s * mid + k * k, `The middle part is ${n} · ${k}. Do not double it.`]]),
        tip: `${n + s * k} is ${n} ${op} ${k}. That is the first factor. The other one starts with ${n}².`,
        how: `${n + s * k} is ${n} ${op} ${k}. So the other factor is ${n}² ${back} ${n} · ${k} + ${k}² = ${c(sq)} ${back} ${mid} + ${k * k} = ${c(a)}.`,
        steps: [
          { say: `${n + s * k} is ${n} ${op} ${k}. So that is the first factor, and the second one follows from the pattern. The sign in the middle is the opposite one.`, line: `<u>${n}²</u> ${back} ${n} · ${k} + ${k}²` },
          { say: `${n} · ${n} is ${c(sq)}.`, line: `= <b>${c(sq)}</b> ${back} <u>${n} · ${k}</u> + ${k}²` },
          { say: `${n} · ${k} is ${mid}.`, line: `= ${c(sq)} ${back} <b>${mid}</b> + <u>${k}²</u>` },
          { say: `${k} · ${k} is ${k * k}.`, line: `= <u>${c(sq)} ${back} ${mid}</u> + <b>${k * k}</b>` },
          { say: `${c(sq)} ${back} ${mid} is ${c(sq - s * mid)}.`, line: `= <u><b>${c(sq - s * mid)}</b> + ${k * k}</u>` },
          { say: `The missing number is ${c(a)}.`, line: `= <b>${c(a)}</b>` },
        ],
      };
    },
    () => {
      const good = (m: number, k: number, s: number): Option => { const { all } = cubeParts(k, s, m), split = `${m > 1 ? `(${lead(m)})` : x}³ ${s > 0 ? '+' : '−'} ${X(k, 3)}`; return [all, `${m > 1 ? `${m ** 3}${x}³ is ${lead(m)} cubed, and ` : ''}${k ** 3} is ${k} · ${k} · ${k}. So both parts are cubes.`, `${all} = ${split}`]; };
      return {
        kind: 'all', q: 'Which of these are one cube plus or minus another cube?', how: 'The numbers 1, 8, 27, 64 and 125 are cubes. The letter needs the exponent 3 too.',
        ...sift(
          [good(1, 2, 1), good(1, 3, -1), good(1, 1, 1), good(1, 4, 1), good(1, 5, -1), good(2, 3, -1), good(2, 1, 1), good(3, 1, -1), good(3, 2, 1), good(2, 5, 1)],
          [
            [`${x}² − 9`, `These are squares: ${x} · ${x} and 3 · 3.`, `${x}² − 9 = ${x}² − 3²`], [`${x}³ + 9`, '9 is 3 · 3. That is a square, not a cube.', '9 = 3²'], [`${x}³ − 16`, '16 is not a cube. 2 · 2 · 2 is 8, and 3 · 3 · 3 is 27.', '8 &lt; 16 &lt; 27'],
            [`${x}² + 8`, `8 is a cube, but ${x}² is a square.`, `${x}² = ${x} · ${x}`], [`4${x}³ + 27`, '27 is a cube, but 4 is not. 1 · 1 · 1 is 1, and 2 · 2 · 2 is 8.', '1 &lt; 4 &lt; 8'], [`${x}³ + 100`, '100 is 10 · 10. That is a square, not a cube.', '100 = 10²'], [`9${x}³ − 1`, '1 is a cube, but 9 is not. It is 3 · 3.', '9 = 3²'], [`${x}² − 64`, `64 is a cube, but ${x}² is a square.`, `${x}² = ${x} · ${x}`],
          ],
        ),
      };
    },
    () => {
      const k = pick([2, 3, 4, 5]), s = pick([1, -1]), op = s > 0 ? '+' : '−', { all, short } = cubeParts(k, s), split = `= ${x}³ ${op} ${X(k, 3)}`, bad = ({ 2: 4, 3: 9, 4: 8, 5: 25 } as Record<number, number>)[k];
      const [lines, a, why] = pick<[Html[], number, Html]>([
        [[all, split, `= ${short}(${x}² ${sg(s * k)}${x} + ${k * k})`], 2, `The sign in the middle has to be the opposite of the first one. The first one is ${op}.`],
        [[all, split, `= ${short}(${x}² ${sg(-2 * s * k)}${x} + ${k * k})`], 2, `The middle part is ${x} times ${k}. It is not doubled.`],
        [[all, split, `= ${short}³`], 2, `${short}³ has more parts when you multiply it out. The first factor is ${short}, and the second one has three parts.`],
        [[all, `= ${x}³ ${op} ${X(bad, 3)}`, `= (${x} ${op} ${bad})(${x}² ${sg(-s * bad)}${x} + ${bad * bad})`], 1, `${X(bad, 3)} is ${c(bad ** 3)}. ${k} · ${k} · ${k} is ${k ** 3}, so it is ${X(k, 3)}.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `${k ** 3} is ${X(k, 3)}. The signs go same, opposite, always positive: ${short}${cubeParts(k, s).long}.`, steps: cubeSteps(k, s) };
    },
  ],
  asum: [
    () => {
      const n = 2 * rnd(4, 10), first = rnd(1, 9), last = first + (n - 1) * rnd(2, 5), z = n / 2 * (first + last);
      return {
        q: `Each term of a series is the same amount more than the one before. The first of its ${n} terms is ${first}, and the last is ${last}. What do they add up to?`, a: z,
        miss: pairSlips(n, first, last), tip: `How many pairs do ${n} terms make? What does each pair add up to?`,
        how: `${n} terms make ${n / 2} pairs. Each pair is ${first} + ${last} = ${first + last}. And ${n / 2} × ${first + last} = ${c(z)}.`, steps: pairSteps(n, first, last),
      };
    },
    () => {
      const n = 2 * rnd(3, 8), first = rnd(1, 9), d = 2 * rnd(1, 3), last = first + (n - 1) * d, z = n / 2 * (first + last);
      return {
        q: `${first} + ${first + d} + ${first + 2 * d} + … + ${last} = ?`, a: z,
        miss: slips(z, [[(n - 1) * (first + last) / 2, `There are ${n - 1} steps from ${first} to ${last}. That makes ${n} terms, one more.`], [n * (first + last), `Two terms make one pair. So ${n} terms make only ${n / 2} pairs.`]]),
        tip: `First find how many terms there are. How many steps of ${d} go from ${first} to ${last}?`,
        how: `From ${first} to ${last} there are ${last - first} ÷ ${d} = ${n - 1} steps, so there are ${n} terms. They make ${n / 2} pairs of ${first + last}. And ${n / 2} × ${first + last} = ${c(z)}.`,
        steps: [
          { say: 'First find how many terms there are. How far is it from the first to the last?', line: `${last} − ${first} = <b>${last - first}</b>` },
          { say: `Each step is ${d}. So there are ${n - 1} steps.`, line: `${last - first} ÷ ${d} = <b>${n - 1}</b>` },
          { say: `There is one more term than there are steps. So there are ${n} terms.`, line: `${n - 1} + 1 = <b>${n}</b>` },
          ...pairSteps(n, first, last),
        ],
      };
    },
    () => {
      const n = 2 * rnd(3, 8), first = rnd(1, 9), last = first + (n - 1) * rnd(2, 5), pair = first + last, z = n / 2 * pair;
      return {
        q: `Each term of a series is the same amount more than the one before. There are ${n} terms, and the first is ${first}. They add up to ${c(z)}. What is the last term?`, a: last,
        miss: slips(last, [[pair, `That is the first and the last term together. Take away ${first}.`], [z / n - first, `You divided ${c(z)} by ${n}. But ${n} terms make only ${n / 2} pairs.`]]),
        tip: `${n} terms make ${n / 2} pairs, and all pairs have the same sum. What is the sum of one pair?`,
        how: `${n} terms make ${n / 2} pairs. One pair is ${c(z)} ÷ ${n / 2} = ${pair}. That is the first and the last together, so the last is ${pair} − ${first} = ${last}.`,
        steps: [
          { say: `Pair the first with the last, and so on. ${n} terms make ${n / 2} pairs.`, line: `${n} ÷ 2 = <b>${n / 2}</b>` },
          { say: `All pairs have the same sum. So divide ${c(z)} by ${n / 2}.`, line: `${c(z)} ÷ ${n / 2} = <b>${pair}</b>` },
          { say: `That is the first and the last term together. Take the first one away.`, line: `${pair} − ${first} = <b>${last}</b>` },
        ],
      };
    },
    () => {
      const [n, first, d, q, what, unit] = pick<() => [number, number, number, Html, string, Pick<NumberProblem, 'pre' | 'unit'>]>([
        () => { const n = 2 * rnd(5, 10), a = 2 * rnd(5, 10); return [n, a, 2, `A theater has ${n} rows. The first row has ${a} seats, and each row has 2 more seats than the row before it. How many seats are there?`, ' seats', {}]; },
        () => { const n = 2 * rnd(3, 6), a = rnd(5, 12), d = rnd(2, 4); return [n, a, d, `Someone saves $${a} in the first week. In each week after that they save $${d} more than in the week before. How much is it after ${n} weeks?`, ' dollars', { pre: '$' }]; },
        () => { const n = 2 * rnd(3, 5), a = rnd(2, 5); return [n, a, 1, `A runner runs ${a} km on the first day. On each day after that it is 1 km more than on the day before. How many kilometers is that in ${n} days?`, ' kilometers', { unit: 'km' }]; },
        () => { const n = 2 * rnd(3, 5), a = rnd(11, 16); return [n, a, -1, `Cans are piled up in ${n} rows. The bottom row has ${a} cans, and each row has 1 can fewer than the row below it. How many cans are there?`, ' cans', {}]; },
      ])(), last = first + (n - 1) * d, z = n / 2 * (first + last), up = d > 0, D = Math.abs(d);
      return {
        q, a: z, ...unit,
        miss: slips(z, [[last, 'That is only the last one. Add up all of them.'], [n * (2 * first + n * d) / 2, `From the first to the last there are only ${n - 1} steps, not ${n}.`], [n * first, `That is ${n} times the first one. But each one is ${D} ${up ? 'more' : 'less'} than the one before.`], [n * (first + last), `Two of them make one pair. So there are only ${n / 2} pairs.`]]),
        tip: `First find the last one. There are ${n - 1} steps of ${D} from the first to the last.`,
        how: `The last one is ${first} ${up ? '+' : '−'} ${n - 1} × ${D} = ${last}. That makes ${n / 2} pairs of ${first + last}, and ${n / 2} × ${first + last} = ${c(z)}.`,
        steps: [
          { say: `First find the last one. From the first to the last there are ${n - 1} steps of ${D}.`, line: `${n - 1} × ${D} = <b>${(n - 1) * D}</b>` },
          { say: `So the last one is ${last}.`, line: `${first} ${up ? '+' : '−'} ${(n - 1) * D} = <b>${last}</b>` },
          ...pairSteps(n, first, last, what),
        ],
      };
    },
    () => {
      const n = 2 * rnd(3, 6), first = rnd(1, 9), d = 2 * rnd(1, 3), last = first + (n - 1) * d, pair = first + last, z = n / 2 * pair, terms = `${n} terms, from ${first} to ${last}`, sum = `${first} + ${first + d} + ${first + 2 * d} + … + ${last}`;
      const [lines, a, why, steps] = pick<Worked>([
        [[sum, `(${last} − ${first}) ÷ ${d} = ${n - 1} terms`, `pair: ${first} + ${last} = ${pair}`, `${n - 1} × ${pair} ÷ 2 = ${(n - 1) * pair / 2}`], 1, `${n - 1} is the number of steps. There is one more term than there are steps, so there are ${n} terms.`, [
          { say: `From ${first} to ${last} it is ${last - first}.`, line: `${last} − ${first} = <b>${last - first}</b>` },
          { say: `Each step is ${d}, so there are ${n - 1} steps.`, line: `${last - first} ÷ ${d} = <b>${n - 1}</b>` },
          { say: `There is one more term than there are steps.`, line: `${n - 1} + 1 = <b>${n}</b>` }, ...pairSteps(n, first, last),
        ]],
        [[terms, `pair: ${first} + ${last} = ${pair}`, `${n} pairs: ${n} × ${pair}`, `sum: ${c(n * pair)}`], 2, `Two terms make one pair. So ${n} terms make only ${n / 2} pairs.`, pairSteps(n, first, last)],
        [[terms, `${n} ÷ 2 = ${n / 2} pairs`, `pair: ${last} − ${first} = ${last - first}`, `${n / 2} × ${last - first} = ${c(n / 2 * (last - first))}`], 2, `A pair is the first and the last term together. So add them: ${first} + ${last} = ${pair}.`, pairSteps(n, first, last)],
      ]);
      return { kind: 'mistake', q: 'Someone adds up a series. Which line has the mistake?', lines, a, why, how: `${n} terms make ${n / 2} pairs. Each pair is ${first} + ${last} = ${pair}. So the sum is ${n / 2} × ${pair} = ${c(z)}.`, steps };
    },
  ],
  gsum: [
    () => {
      const [r, n] = pick(RATIOS), p = pick([1, 2, 3, 4, 5].filter(t => t !== r)), g = growth(r, n), z = p * g, last = p * r ** (n - 1);
      return {
        q: `What do the first ${n} terms of ${p}, ${c(p * r)}, ${c(p * r * r)}, … add up to?`, a: z,
        miss: slips(z, [[last, `That is only the last term. Add up all ${n} terms.`], [z * (r - 1), `Now divide by ${i('r')} − 1. That is ${r - 1}.`], [p * growth(r, n - 1), `That is the sum of only ${n - 1} terms. There are ${n}.`]]),
        tip: `The first term is ${p}, and each time you multiply by ${r}. Put them into the rule.`,
        how: `${i('r')} is ${r}, and there are ${n} terms. ${X(r, n)} − 1 = ${c(r ** n - 1)}, and ${c(r ** n - 1)} ÷ ${r - 1} = ${c(g)}. Then ${p} × ${c(g)} = ${c(z)}.`,
        steps: [{ say: `First find the ratio ${i('r')}. Divide a term by the one before it.`, line: `${i('r')} = ${p * r} ÷ ${p} = <b>${r}</b>` }, ...growthSteps(p, r, n)],
      };
    },
    () => {
      const [p, r, n, q, what] = pick<() => [number, number, number, Html, string]>([
        () => { const p = rnd(3, 9), n = rnd(5, 7); return [p, 2, n, `A video gets ${p} views on the first day. Each day it gets 2 times as many views as on the day before. How many views does it get in ${n} days?`, ' views']; },
        () => { const n = rnd(6, 9); return [1, 2, n, `You put 1 coin in a jar on the first day. Each day you put in 2 times as many coins as on the day before. How many coins are in the jar after ${n} days?`, ' coins']; },
        () => { const p = rnd(2, 6), n = rnd(4, 5); return [p, 3, n, `${p} people hear some news in the first hour. In each hour after that, 3 times as many people hear it as in the hour before. How many people have heard it after ${n} hours?`, ' people']; },
        () => { const n = rnd(4, 7); return [2, 2, n, `You have 2 parents, 4 grandparents, 8 parents of your grandparents, and so on. How many people are that if you go back ${n} generations?`, ' people']; },
      ])(), g = growth(r, n), z = p * g, last = p * r ** (n - 1);
      return {
        q, a: z, miss: slips(z, [[last, 'That is only the last number. Add up all of them.'], [p * r ** n, `That is ${p} × ${X(r, n)}. The rule needs ${X(r, n)} − 1 on top${r > 2 ? `, divided by ${r - 1}` : ''}.`], [p * r * n, `That is ${p} × ${r} × ${n}. But you multiply by ${r} again and again.`]]),
        tip: `The numbers are ${p}, ${p * r}, ${p * r * r} and so on. The first is ${p}, the ratio is ${r}, and there are ${n} of them.`,
        how: `Add up ${n} numbers that start with ${p} and get ${r} times as big each time: ${p} × ${growthRule(r, n)} = ${p} × ${c(g)} = ${c(z)}.`, steps: growthSteps(p, r, n, what),
      };
    },
    () => {
      const [r, n] = pick(RATIOS), g = growth(r, n), p = rnd(2, 9), z = p * g;
      return {
        q: `Each term of a series is ${r} times the one before. The first ${n} terms add up to ${c(z)}. What is the first term?`, a: p,
        miss: slips(p, [[g, `That is the sum when the first term is 1. Divide ${c(z)} by it.`], [z / n, `The terms are not all the same. The first one is the smallest.`]]),
        tip: `What would the sum be if the first term were 1? Then compare it with ${c(z)}.`,
        how: `If the first term were 1, the sum would be ${growthRule(r, n)} = ${c(g)}. ${c(z)} ÷ ${c(g)} = ${p}, so the first term is ${p}.`,
        steps: [
          { say: `What would the sum be if the first term were 1? There are ${n} terms, and the ratio is ${r}.`, line: F(`<u>${X(r, n)}</u> − 1`, `${r} − 1`) },
          { say: `${X(r, n)} is ${c(r ** n)}.`, line: `= ${F(`<u><b>${c(r ** n)}</b> − 1</u>`, `${r} − 1`)}` },
          { say: `The top is ${c(r ** n)} − 1. That is ${c(r ** n - 1)}.`, line: `= ${F(`<b>${c(r ** n - 1)}</b>`, `<u>${r} − 1</u>`)}` },
          { say: `The bottom is ${r} − 1. That is ${r - 1}.`, line: `= <u>${F(c(r ** n - 1), `<b>${r - 1}</b>`)}</u>` },
          { say: `So the sum would be ${c(g)}.`, line: `= <b>${c(g)}</b>` },
          { say: `The real sum is ${c(z)}. Divide to see how many times as big it is. That is the first term.`, line: `${c(z)} ÷ ${c(g)} = <b>${p}</b>` },
        ],
      };
    },
    () => {
      const [r, n] = pick(RATIOS.filter(([, n]) => n < 6)), p = pick([2, 3, 4, 5, 6, 7].filter(t => t !== r)), rule = (first: number, top: Html, ratio: number) => `${first} · ${F(top, `${ratio} − 1`)}`, a = rule(p, `${X(r, n)} − 1`, r);
      const no: Record<string, Html> = {
        [rule(p, `${X(r, n - 1)} − 1`, r)]: `The exponent counts the terms. Here there are ${n}, not ${n - 1}.`,
        [rule(r, `${X(p, n)} − 1`, p)]: `The first term and the ratio have changed places. The first term is ${p}, and each term is ${r} times the one before.`,
        [rule(p, X(r, n), r)]: 'The top has to be one less than the power.',
      };
      return {
        q: `Which of these gives ${series(p, r, n)}?`, ...one(a, Object.keys(no)), no, how: `The first term is ${p}, the ratio is ${r}, and there are ${n} terms. So it is ${a}.`,
        steps: [
          { say: 'The first term goes in front.', line: `first term: <b>${p}</b>` },
          { say: `Divide a term by the one before it. That is the ratio.`, line: `ratio: ${p * r} ÷ ${p} = <b>${r}</b>` },
          { say: 'Count the terms. That is the exponent.', line: `terms: <b>${n}</b>` },
          { say: 'Put the three numbers into the rule.', line: a },
        ],
      };
    },
    () => {
      const [r, n] = pick(RATIOS.filter(([r, n]) => n < 6 && r < 4)), p = pick([2, 3, 4, 5].filter(t => t !== r)), first = series(p, r, n), g = growth(r, n), top = r ** n, short = growth(r, n - 1), less = r ** (n - 1), rule = (t: Html | number, low: Html | number) => `= ${p} × ${F(t, low)}`;
      const [lines, a, why] = pick<[Html[], number, Html]>([
        [[first, rule(`${X(r, n - 1)} − 1`, `${r} − 1`), rule(less - 1, r - 1), `= ${p * short}`], 1, `The exponent counts the terms. There are ${n} terms, so it has to be ${X(r, n)}.`],
        ...(r === 2 ? [
          [[first, rule(X(r, n), `${r} − 1`), rule(top, r - 1), `= ${p * top}`], 1, `The top has to be ${X(r, n)} − 1. The minus 1 is missing.`],
          [[first, rule(`${X(r, n)} − 1`, `${r} − 1`), rule(r * n - 1, r - 1), `= ${p * (r * n - 1)}`], 2, `${X(r, n)} is ${copies(r, n)}. That is ${top}, not ${r} × ${n}.`],
        ] satisfies [Html[], number, Html][] : [
          [[first, rule(`${X(r, n)} − 1`, `${r} − 1`), rule(top - 1, r - 1), `= ${p} × ${top - 1}`], 3, `The bottom is ${r - 1}. ${top - 1} has to be divided by it: ${top - 1} ÷ ${r - 1} = ${g}.`],
        ] satisfies [Html[], number, Html][]),
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `There are ${n} terms, so it is ${p} × ${growthRule(r, n)} = ${p} × ${g} = ${c(p * g)}.`, steps: growthSteps(p, r, n) };
    },
  ],
  radian: [
    () => {
      const [d, p, q] = pick(ANGLES);
      return pick([{
        q: `${d}° = ? π radians`, ...inPi(p, q),
        miss: [[q / p, `Turn it around. ${d} goes on top, and 180 goes on the bottom.`], [Math.PI * p / q, 'The π is there already. Type only the number in front of it.'], [p / q / 2, 'You divided by 360. But π radians is only half a turn, 180°.']],
        tip: `180° is π radians. So put ${d} over 180.`,
        how: `180° is π radians. So ${d}° is ${F(d, 180)} of π. Divide top and bottom by ${180 / q}: ${F(p, q)}.`, steps: toPi(d, p, q),
      }, {
        q: `${piOver(p, q)} radians is how many degrees?`, a: d, unit: '°',
        miss: [[2 * d, 'You put in 360° for π. But π radians is only half a turn, 180°.']], tip: 'Put in 180° for π.',
        how: `Put in 180° for π. ${p === 1 ? '' : `${p} × 180 = ${c(p * 180)}, and `}${c(p * 180)} ÷ ${q} = ${d}.`, steps: toDegrees(p, q, d),
      }]);
    },
    () => {
      const n = pick([5, 6, 8, 9, 10, 12]), k = pick(falling(n - 1, n - 1).filter(k => 2 * k !== n));
      return {
        q: 'The circle is cut into equal slices. How big is the angle of the blue part, in radians?', pic: pie(n, k), ...inPi(2 * k, n),
        miss: [[k / n, 'That is the part of the whole circle. A whole turn is 2π, so multiply by 2.'], [360 * k / n, 'That is the angle in degrees. Half a turn, 180°, is π radians.'], [2 * (n - k) / n, 'That is the part that is not blue.']],
        tip: 'A whole turn is 2π radians. Which part of the circle is blue?',
        how: `${k} of ${n} slices ${k === 1 ? 'is' : 'are'} blue. A whole turn is 2π, so the angle is ${F(k, n)} of 2π. That is ${inPi(2 * k, n).show ?? `${2 * k / n}π`}.`,
        steps: turnSteps(k, n, `${k} of the ${n} slices ${k === 1 ? 'is' : 'are'} blue. A whole turn is 2π radians.`, 'the angle'),
      };
    },
    () => {
      const m = pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
      return {
        q: `The long hand of a clock goes around once in 60 minutes. How far does it turn in ${m} minutes, in radians?`, ...inPi(2 * m, 60),
        miss: [[m / 60, 'That is the part of a whole turn. A whole turn is 2π, so multiply by 2.'], [6 * m, 'That is the angle in degrees. Half a turn, 180°, is π radians.']],
        tip: `Which part of a whole turn is ${m} minutes? A whole turn is 2π radians.`,
        how: `${m} minutes are ${F(m, 60)} of a whole turn. A whole turn is 2π, so the hand turns ${inPi(2 * m, 60).show ?? ''}.`,
        steps: turnSteps(m, 60, `${m} of the 60 minutes go by. A whole turn is 2π radians.`, 'the hand turns'),
      };
    },
    () => {
      const all = shuffle(ANGLES), worth = (p: number, q: number) => 180 * p / q, say = (p: number, q: number) => `Put in 180° for π. ${piOver(p, q)} is ${p === 1 ? '180' : c(p * 180)}° ÷ ${q} = ${worth(p, q)}°`, option = (d: number, p: number, q: number): Option => [`${d}° and ${piOver(p, q)}`, `${say(p, q)}${worth(p, q) === d ? '. They are the same.' : `, not ${d}°.`}`, `${c(p * 180)}° ÷ ${q} = <b>${worth(p, q)}°</b>`];
      return {
        kind: 'all', q: 'Which pairs are the same angle?', how: 'Put in 180° for π. Then the radians turn into degrees.',
        ...sift(all.slice(0, 6).map(([d, p, q]) => option(d, p, q)), all.slice(6).flatMap(([d, p, q]) => { const [m, n] = pick([[p, 2 * q], [2 * p, q], [q, p]].filter(([m, n]) => n > 1 && gcd(m, n) === 1 && Number.isInteger(worth(m, n)) && worth(m, n) < 720).concat([[p, 2 * q]])); return gcd(m, n) === 1 && Number.isInteger(worth(m, n)) ? [option(d, m, n)] : []; })),
      };
    },
    () => {
      const [d, p, q] = pick(ANGLES.filter(([, p, q]) => p > 1 && q > 2)), radians = `${piOver(p, q)} radians, in degrees`;
      const [lines, a, why, steps] = pick<Worked>([
        [[radians, `= ${F(`${p} · 360°`, q)}`, `= ${F(`${c(p * 360)}°`, q)}`, `= ${c(2 * d)}°`], 1, 'π radians is half a turn. So put in 180° for π, not 360°.', toDegrees(p, q, d)],
        [[radians, `= ${F(`${p} · 180°`, q)}`, `= ${F(`${c(p * 180)}°`, q)}`, `= ${c(p * 180 - 180 * p / q)}°`], 3, `${c(p * 180)} ÷ ${q} is ${d}.`, toDegrees(p, q, d)],
        [[`${d}°, in radians`, `= ${F(180, d)} · π`, `= ${F(q, p)} · π`], 1, `The fraction is upside down. ${d}° is ${d} parts of 180°, so ${d} goes on top.`, toPi(d, p, q)],
        [[`${d}°, in radians`, `= ${F(d, 360)} · π`, `= ${fr(d, 360).show} · π`], 1, 'π radians is half a turn, and that is 180°. So 180 goes on the bottom, not 360.', toPi(d, p, q)],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `180° is π radians. So ${d}° and ${piOver(p, q)} are the same angle.`, steps };
    },
  ],
  sin2: [
    () => {
      const [a, b, z] = pick(TRIPLES), [p, q] = shuffle([a, b]), [have, want] = shuffle(['sin', 'cos']);
      return {
        q: `θ is an acute angle and ${have} θ = ${F(p, z)}. What is ${want} θ?`, ...fr(q, z),
        miss: slips(q / z, [[q * q / (z * z), `That is ${want}² θ. Now take the square root.`], [1 - p / z, `Square ${F(p, z)} first. Then take it away from 1.`]]),
        tip: `Square ${F(p, z)} first. Then take it away from 1.`,
        how: `${have}² θ is ${F(p * p, z * z)}. So ${want}² θ is 1 − ${F(p * p, z * z)} = ${F(q * q, z * z)}. Take the square root: ${F(q, z)}.`, steps: otherSteps(have, want, p, q, z),
      };
    },
    () => {
      const [a, b, z] = pick(TRIPLES), [p, q] = shuffle([a, b]), right = pick([1, -1]), up = pick([1, -1]), up_ = up > 0 ? 'above' : 'below', side = right > 0 ? 'right' : 'left', know = pick([true, false]), minus = (know ? up : right) < 0, text = (n: number, sign: number) => `${sign < 0 ? '−' : ''}${n}/${z}`, sign = minus ? -1 : 1;
      return {
        q: `The circle has radius 1. What is the ${know ? y : x} of the point?`, pic: onCircle((know ? p : q) / z * right, (know ? q : p) / z * up, know ? [text(p, right), '?'] : ['?', text(p, up)]), ...fr(sign * q, z),
        miss: slips(sign * q / z, [[-sign * q / z, know ? `The number is right, but look at the sign. The point is ${up_} the middle.` : `The number is right, but look at the sign. The point is on the ${side}.`], [q * q / (z * z), 'That is the square. Now take the square root.'], [-q * q / (z * z), 'That is the square, with a minus. Take the square root first.']]),
        tip: `The two dashed lines and the radius make a right triangle. Its longest side is 1. So the squares of ${x} and ${y} add up to 1.`,
        how: `${x}² + ${y}² = 1, so ${know ? y : x}² is 1 − ${F(p * p, z * z)} = ${F(q * q, z * z)}. The root is ${F(q, z)}. The point is ${know ? up_ + ' the middle' : `on the ${side}`}, so it is ${fr(sign * q, z).show}.`,
        steps: [
          { say: `The radius is 1, so ${x}² + ${y}² = 1. First square the number that you know. A square is never negative.`, line: `${know ? x : y}² = <b>${F(p * p, z * z)}</b>` },
          { say: `${know ? y : x}² is what is left of 1. Write 1 as ${F(z * z, z * z)}.`, line: `${know ? y : x}² = <u>${F(z * z, z * z)} − ${F(p * p, z * z)}</u>` },
          { say: `Subtract the tops. ${z * z} − ${p * p} is ${q * q}.`, line: `${know ? y : x}² = <b>${F(q * q, z * z)}</b>` },
          { say: `Which fraction times itself is ${F(q * q, z * z)}? It is ${F(q, z)}.`, line: `√${F(q * q, z * z)} = <b>${F(q, z)}</b>` },
          { say: `The point is ${know ? `${up_} the middle` : `on the ${side}`}, so ${know ? y : x} is ${minus ? 'negative' : 'positive'}.`, line: `${know ? y : x} = <b>${fr(sign * q, z).show}</b>` },
        ],
      };
    },
    () => {
      const [a, b, z] = pick(TRIPLES), [p, q] = shuffle([a, b]), sine = pick([true, false]), [have, want] = sine ? ['sin', 'cos'] : ['cos', 'sin'], [top, low] = sine ? [p, q] : [q, p];
      return {
        q: `θ is an acute angle and ${have} θ = ${F(p, z)}. What is tan θ?`, ...fr(top, low),
        miss: slips(top / low, [[low / top, `That is cos θ ÷ sin θ. The sine goes on top.`], [q / z, `That is ${want} θ. Now divide sin θ by cos θ.`], [top * low / (z * z), 'That is sin θ times cos θ. Divide them instead.']]),
        tip: `tan θ is sin θ ÷ cos θ. So first find ${want} θ.`,
        how: `${want}² θ is 1 − ${F(p * p, z * z)} = ${F(q * q, z * z)}, so ${want} θ is ${F(q, z)}. tan θ is sin θ ÷ cos θ: ${F(top, z)} ÷ ${F(low, z)} = ${F(top, low)}.`,
        steps: [
          ...otherSteps(have, want, p, q, z),
          { say: 'The tangent is the sine divided by the cosine.', clear: true, line: `tan θ = <u>${F(top, z)} ÷ ${F(low, z)}</u>` },
          { say: `Both have the bottom ${z}. So only the tops count: ${top} ÷ ${low}.`, line: `tan θ = <b>${F(top, low)}</b>` },
        ],
      };
    },
    () => {
      const d = pick([20, 35, 40, 50, 65, 70]), [f, g] = shuffle(['sin', 'cos']), sq = (n: string, a: Html) => `${n}² ${a}`, part = `${f}² θ`;
      return pick<() => AllProblem>([
        () => ({
          kind: 'all', q: `Which are equal to ${sq(g, 'θ')} for every angle θ?`, how: `sin² θ + cos² θ = 1. Take ${part} away on both sides: ${sq(g, 'θ')} = 1 − ${part}.`,
          ...sift(
            [[`1 − ${part}`, `The two squares make 1. Take away ${part}, and ${g}² θ is left.`, `1 − ${part} = ${g}² θ`], [`(${g} θ)²`, `${g}² θ is a short way to write (${g} θ)².`, `(${g} θ)² = ${g}² θ`], [`(1 − ${f} θ)(1 + ${f} θ)`, `This is a difference of two squares: 1 − ${part}. And that is ${g}² θ.`, `1² − ${part} = ${g}² θ`]],
            [[`1 − ${f} θ`, `The ${f === 'sin' ? 'sine' : 'cosine'} has to be squared: 1 − ${part}.`, `1 − ${part} = ${g}² θ`], [`${part} − 1`, `This is the wrong way around. It is −${g}² θ.`, `${part} − 1 = −${g}² θ`], [`(1 − ${f} θ)²`, `This squares the whole difference. Only ${f} θ is squared.`, `1 − ${part} = ${g}² θ`], [`1 + ${part}`, `This is 1 or more. Take ${part} away from 1 instead.`, `1 − ${part} = ${g}² θ`], [`${g} (θ²)`, 'Here the angle is squared, not the number that comes out.', `(${g} θ)² = ${g}² θ`]],
          ),
        }),
        () => ({
          kind: 'all', q: 'Which are equal to 1?', how: 'sin² + cos² is 1 when both have the same angle and both are squared.',
          ...sift(
            [[`${sq(f, `${d}°`)} + ${sq(g, `${d}°`)}`, 'Both have the same angle, and both are squared. So they add up to 1.', `sin² ${d}° + cos² ${d}° = 1`], [`${sq('sin', '3θ')} + ${sq('cos', '3θ')}`, 'Both have the same angle, 3θ, and both are squared. So they add up to 1.', 'sin² 3θ + cos² 3θ = 1'], [`(sin ${d + 5}°)² + (cos ${d + 5}°)²`, 'This is another way to write the two squares. The angle is the same.', `sin² ${d + 5}° + cos² ${d + 5}° = 1`]],
            [[`sin ${d}° + cos ${d}°`, 'The squares are missing. For an acute angle, this is more than 1.', `sin ${d}° + cos ${d}° > 1`], [`sin² ${d}° + cos² ${d + 10}°`, 'The two angles are different. It has to be the same angle.', `${d}° ≠ ${d + 10}°`], [`sin² ${d}° − cos² ${d}°`, 'The two squares have to be added, not subtracted.', `sin² ${d}° + cos² ${d}° = 1`], [`(sin ${d}° + cos ${d}°)²`, 'Square each one first, and then add. Here they are added first.', `sin ${d}° + cos ${d}° > 1`]],
          ),
        }),
      ])();
    },
    () => {
      const [a_, b, z] = pick(TRIPLES), [p, q] = shuffle([a_, b]), [have, want] = shuffle(['sin', 'cos']), first = `${have} θ = ${F(p, z)}, and θ is acute`, Z = z * z, square = `${have}² θ = ${F(p * p, Z)}`, rest = `${want}² θ = ${F(q * q, Z)}`;
      const [lines, a, why] = pick<[Html[], number, Html]>([
        [[first, square, rest, `${want} θ = ${F(q * q, Z)}`], 3, `${F(q * q, Z)} is ${want}² θ. Take the square root to get ${want} θ: ${F(q, z)}.`],
        [[first, `${want} θ = 1 − ${F(p, z)}`, `${want} θ = ${F(z - p, z)}`], 1, `Only the squares add up to 1. So square ${F(p, z)} first.`],
        [[first, `${have}² θ = ${F(p * p, z)}`, `${want}² θ = 1 − ${F(p * p, z)}`], 1, `The bottom has to be squared too: ${z} · ${z} = ${Z}.`],
        [[first, square, `${want}² θ = 1 + ${F(p * p, Z)}`, `${want}² θ = ${F(Z + p * p, Z)}`], 2, `The two squares make 1 together. So take ${F(p * p, Z)} away from 1.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `${want}² θ = 1 − ${F(p * p, Z)} = ${F(q * q, Z)}. The square root is ${F(q, z)}.`, steps: otherSteps(have, want, p, q, z) };
    },
  ],
  perm: [
    () => {
      const n = rnd(5, 9), r = pick([2, 3, 3, ...(n < 8 ? [4] : [])]), left = falling(n, r), z = fact(n) / fact(n - r);
      return {
        q: `${n} people run a race. How many ways can the top ${r} places be filled?`, a: z,
        miss: slips(z, [[n ** r, 'Nobody can get two places. So there is one person fewer for the next place.'], [z / fact(r), 'Here the order matters. First and second place are not the same.'], [fact(n), `That fills all ${n} places. Stop after the top ${r}.`], [left.reduce((s, k) => s + k), 'Multiply the choices. Do not add them.']]),
        tip: 'How many people can come first? How many are left for second place?',
        how: `${n} people can come first, then ${n - 1} are left for second place, and so on. Multiply: ${left.join(' × ')} = ${c(z)}.`,
        steps: countSteps(n, r, placesSay(n, r), `So there are ${c(z)} ways.`),
      };
    },
    () => {
      const [n, r, q, thing] = pick<() => [number, number, Html, string]>([
        () => { const r = rnd(2, 4); return [10, r, `A lock has a code of ${r} different digits from 0 to 9. How many codes are there?`, 'codes']; },
        () => { const n = rnd(6, 15); return [n, 2, `A club has ${n} members. It needs a president and a secretary. How many ways are there to give these two jobs to two members?`, 'ways']; },
        () => { const n = rnd(4, 6); return [n, n, `How many ways can ${n} books stand in a row on a shelf?`, 'ways']; },
        () => { const w = pick(['SUN', 'MATH', 'LAMP', 'LIGHT', 'PLANT', 'ORANGE']); return [w.length, w.length, `How many ways can you put the letters of ${w} in a row?`, 'ways']; },
        () => { const n = rnd(7, 12); return [n, 3, `A class has ${n} songs for a concert. It plays 3 of them, one after the other. How many programs are possible?`, 'programs']; },
      ])(), z = fact(n) / fact(n - r), left = falling(n, r);
      return {
        q, a: z,
        miss: slips(z, [[n ** r, `Nothing can be used twice here. So each place has one choice fewer than the one before.`], [z / fact(r), 'Here the order matters. The same ones in another order count as another way.'], [n * r, 'Multiply the choices for each place.'], [left.reduce((s, k) => s + k), 'Multiply the choices. Do not add them.']]),
        tip: 'How many choices are there for the first place? How many are left for the second one?',
        how: `There are ${n} choices first, and one fewer each time: ${left.join(' × ')} = ${c(z)}.`, steps: countSteps(n, r, placesSay(n, r), `So there are ${c(z)} ${thing}.`),
      };
    },
    () => ({ kind: 'all', q: 'In which of these does the order matter?', how: 'Change the order of two of them. If something else comes out, the order matters.', ...sift(ORDERED, UNORDERED) }),
    () => {
      const n = rnd(4, 13), z = n * (n - 1);
      return {
        q: `There are ${z} ways to give first and second prize to people in a group. Nobody gets both. How many people are in the group?`, a: n,
        miss: slips(n, [[n - 1, 'That is how many are left for second prize. There is one more person in the group.'], [z / 2, `Do not divide ${z} by 2. Look for two numbers that multiply to ${z}.`]]),
        tip: `The choices for first and second prize are two numbers next to each other. They multiply to ${z}.`,
        how: `${n} people can get first prize, and ${n - 1} are left for second prize. ${n} × ${n - 1} = ${z}, so there are ${n} people.`,
        steps: [
          { say: `Call the number of people ${i('n')}. First prize has ${i('n')} choices, and second prize has one fewer.`, line: `${i('n')} × (${i('n')} − 1) = ${z}` },
          { say: `So two numbers next to each other multiply to ${z}. Try some. ${n} and ${n - 1} work.`, line: `${n} × ${n - 1} = <b>${z}</b>` },
          { say: `The bigger one is the number of people. There are ${n}.`, line: `${i('n')} = <b>${n}</b>` },
        ],
      };
    },
    () => {
      const n = rnd(5, 9), z = n * (n - 1) * (n - 2);
      const [lines, a, why] = pick<[Html[], number, Html]>([
        [[`${n} runners, first 3 places`, `1st place: ${n} choices`, `2nd place: ${n} choices`, `3rd place: ${n} choices`], 2, `The runner in first place cannot be second too. So only ${n - 1} are left for 2nd place.`],
        [[`${n} runners, first 3 places`, `choices: ${n}, ${n - 1} and ${n - 2}`, `${n} + ${n - 1} + ${n - 2} = ${3 * n - 3} ways`], 2, `Every choice for first place goes with every choice for second place. So multiply: ${n} × ${n - 1} × ${n - 2}.`],
        [[`${n} runners, first 3 places`, `choices: ${n}, ${n - 1} and ${n - 2}`, `${n} × ${n - 1} × ${n - 2} = ${z}`, `${z} ÷ 6 = ${z / 6} ways`], 3, 'In a race the order matters. The same 3 runners in another order are another result. So do not divide.'],
      ]);
      return { kind: 'mistake', q: 'Someone counts the ways to fill the places. Which line has the mistake?', lines, a, why, how: `${n} runners can be first, then ${n - 1} second and ${n - 2} third. ${n} × ${n - 1} × ${n - 2} = ${z}.`, steps: countSteps(n, 3, placesSay(n, 3), `So there are ${z} ways.`) };
    },
  ],
  comb: [
    () => {
      const n = rnd(5, 10), r = rnd(2, 3), ways = fact(n) / fact(n - r), z = ways / fact(r);
      return {
        q: `How many ways can you choose a team of ${r} from ${n} people?`, a: z,
        miss: slips(z, [[ways, `That counts every team ${fact(r)} times, once for each order. Divide by ${fact(r)}.`], [ways / r, `You divided by ${r}. But ${r} people can be put in order in ${ORDERS[r]} ways.`]]),
        tip: 'First count the ways as if the order matters. Then divide by the orders of one team.',
        how: `If the order matters, there are ${falling(n, r).join(' × ')} = ${ways} ways. Each team has ${ORDERS[r]} orders. So divide: ${ways} ÷ ${fact(r)} = ${z}.`, steps: groupSteps(n, r, `There are ${z} teams.`),
      };
    },
    () => {
      const [n, r, q, thing] = pick<() => [number, number, Html, string]>([
        () => { const n = rnd(5, 12); return [n, 2, `${n} people meet. Everyone shakes hands once with everyone else. How many handshakes are there?`, 'handshakes']; },
        () => { const n = rnd(5, 9); return [n, 3, `A pizza shop has ${n} toppings. You choose 3 different ones. How many pizzas are possible?`, 'pizzas']; },
        () => { const n = rnd(5, 10); return [n, 2, `${n} teams play in a league. Every team plays once against every other team. How many games are there?`, 'games']; },
        () => { const n = rnd(6, 9), r = pick([3, 4]); return [n, r, `A test has ${n} questions. You choose ${r} of them to answer. How many ways are there?`, 'ways']; },
      ])(), ways = fact(n) / fact(n - r), z = ways / fact(r);
      return {
        q, a: z,
        miss: slips(z, [[ways, `That counts each group ${fact(r)} times, once for each order. Divide by ${fact(r)}.`], [ways / r, `You divided by ${r}. But ${r} things can be put in order in ${ORDERS[r]} ways.`], [n * r, 'First multiply the choices, one fewer each time. Then divide by the number of orders.']]),
        tip: 'First count as if the order matters. How many times is each group counted then?',
        how: `If the order matters, there are ${falling(n, r).join(' × ')} = ${c(ways)} ways. Each group is counted ${fact(r)} times. ${c(ways)} ÷ ${fact(r)} = ${z}.`, steps: groupSteps(n, r, `There are ${z} ${thing}.`),
      };
    },
    () => {
      const n = rnd(4, 10), ways = n * (n - 1), z = ways / 2;
      return {
        q: `Each of the ${n} points on the circle is joined to all the others. How many lines are there?`, pic: web(n), a: z,
        miss: slips(z, [[ways, 'That counts every line twice, once from each end. Divide by 2.'], [n, `Each point has more than one line. How many lines start at one point?`], [n - 1, 'That is how many lines start at one point. Now do it for all the points.']]),
        tip: 'A line needs 2 points. How many ways are there to choose 2 points?',
        how: `Each of the ${n} points has ${n - 1} lines. ${n} × ${n - 1} = ${ways} counts every line twice, once from each end. ${ways} ÷ 2 = ${z}.`,
        steps: [
          { say: `Each point is joined to all the others. That is ${n - 1} lines for each of the ${n} points.`, line: `${n} × ${n - 1} = <b>${ways}</b>` },
          { say: `Every line has 2 ends, so it was counted twice. Divide by 2. There are ${z} lines.`, line: `${ways} ÷ 2 = <b>${z}</b>` },
        ],
      };
    },
    () => {
      const n = rnd(5, 13), z = n * (n - 1) / 2;
      return {
        q: `${z} different pairs can be made from the people in a group. How many people are in the group?`, a: n,
        miss: slips(n, [[2 * z, 'That is two times the pairs. Now look for two numbers next to each other that multiply to it.'], [n - 1, 'There is one more person. Each person can be paired with all the others.'], [z / 2, `Do not divide ${z} by 2. Every pair was counted once. Double it to count both orders.`]]),
        tip: `If the order matters, there are 2 times as many: ${2 * z}. Which two numbers next to each other multiply to that?`,
        how: `With both orders there are 2 × ${z} = ${2 * z} ways. ${n} × ${n - 1} = ${2 * z}, so there are ${n} people.`,
        steps: [
          { say: 'Each pair has 2 orders. So if the order matters, there are twice as many ways.', line: `${z} × 2 = <b>${2 * z}</b>` },
          { say: `For ${i('n')} people that is ${i('n')} choices, and then one fewer.`, line: `${i('n')} × (${i('n')} − 1) = ${2 * z}` },
          { say: `Look for two numbers next to each other that multiply to ${2 * z}. ${n} and ${n - 1} work.`, line: `${n} × ${n - 1} = <b>${2 * z}</b>` },
          { say: `The bigger one is the number of people. There are ${n}.`, line: `${i('n')} = <b>${n}</b>` },
        ],
      };
    },
    () => ({ kind: 'all', q: 'In which of these does the order not matter?', how: 'Change the order of two of them. If the same thing comes out, the order does not matter.', ...sift(UNORDERED, ORDERED) }),
    () => {
      const n = rnd(5, 10), three = n * (n - 1) * (n - 2), two = n * (n - 1);
      const [lines, a, why, r] = pick<[Html[], number, Html, number]>([
        [[`Teams of 3 from ${n} people`, `${n} × ${n - 1} × ${n - 2} = ${three}`, `${three} ÷ 3 = ${three / 3} teams`], 2, `3 people can be put in order in 3 × 2 × 1 = 6 ways. So every team was counted 6 times. Divide by 6.`, 3],
        [[`Teams of 2 from ${n} people`, `${n} × ${n - 1} = ${two}`, `${two} teams`], 2, 'This counts every team twice, once for each order. Divide by 2.', 2],
        [[`Teams of 2 from ${n} people`, `${n} + ${n - 1} = ${2 * n - 1}`, `${2 * n - 1} teams`], 1, `Every first person goes with every second person. So multiply: ${n} × ${n - 1}.`, 2],
        [[`Teams of 2 from ${2 * n} people`, `${2 * n} × ${2 * n} = ${4 * n * n}`, `${4 * n * n} ÷ 2 = ${2 * n * n} teams`], 1, `Nobody can be on the team twice. So for the second person there are only ${2 * n - 1} choices.`, 0],
      ]), N = r ? n : 2 * n, R = r || 2, z = fact(N) / fact(N - R) / fact(R);
      return { kind: 'mistake', q: 'Someone counts the teams. Which line has the mistake?', lines, a, why, how: `${falling(N, R).join(' × ')} = ${c(fact(N) / fact(N - R))} counts every team ${fact(R)} times. So divide by ${fact(R)}: ${z}.`, steps: groupSteps(N, R, `There are ${z} teams.`) };
    },
  ],
};
