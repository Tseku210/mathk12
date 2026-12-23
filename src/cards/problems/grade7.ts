import { arc, box, each, line, polar, px, say } from '../draw';
import { bars, circle, crossing, inCorner, onLine, plane, twoTriangles } from '../figures';
import type { Size } from '../figures';
import { F, X, c, gcd, i, neg, par, pick, rnd, shuffle, slips } from '../helpers';
import type { AllProblem, Html, Make, MistakeProblem, NumberProblem, Stop } from '../types';
import { fr, one } from './parts';

const x = i('x'), y = i('y'), k = i('k'), LESS = '&lt;', MORE = '&gt;';

type Slip = [answer: number, why: Html];
/** A mistake problem in parts: the lines, which one is wrong, and why. */
type Wrong = Pick<MistakeProblem, 'lines' | 'a' | 'why'>;
type Option = AllProblem['all'][number];
/** Something to tap, with the steps that show if it fits. */
type Tried = Option & { steps: Stop[] };

/** Picks until it finds one that fits. */
function find<T>(make: () => T, ok: (t: T) => boolean): T { for (;;) { const t = make(); if (ok(t)) return t; } }
/** Some that fit and some that do not, in a new order. No two look the same. */
function mixed<T extends Option>(fit: () => T, not: () => T, total = rnd(4, 5)): T[] {
  const fits = rnd(1, total - 2), all = new Map<Html, T>();
  while (all.size < fits) { const o = fit(); all.set(o.x, o); }
  while (all.size < total) { const o = not(); if (!all.has(o.x)) all.set(o.x, o); }
  return shuffle([...all.values()]);
}
const tapAll = (q: Html, how: Html, all: Tried[], first: Stop[] = []): AllProblem => ({ kind: 'all', q, how, all, steps: [...first, ...all.flatMap(o => o.steps)] });
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const round = (n: number, places = 4) => +n.toFixed(places);

// ---- Signs

const sameSign = (a: number, b: number) => a > 0 === b > 0;
const signRule = (a: number, b: number) => sameSign(a, b) ? 'Same signs give a positive' : 'Different signs give a negative';
/** Two numbers that are not both positive. */
const twoSigned = (): [number, number] => { const [a, b] = pick([[-1, -1], [-1, 1], [1, -1]]); return [a * rnd(3, 12), b * rnd(3, 12)]; };
/** First the number, then the sign. */
const signSteps = (u: number, sign: '×' | '÷', w: number, z: number, unit = ''): Stop[] => [
  { say: 'First work it out without the signs.', line: `${Math.abs(u)} ${sign} ${Math.abs(w)} = <b>${Math.abs(z)}</b>` },
  { say: `Now the sign. ${sameSign(u, w) ? 'Both numbers are negative' : 'One number is negative and one is positive'}. ${signRule(u, w)}.`, line: `${par(u)} ${sign} ${par(w)} = <b>${neg(z)}${unit}</b>` },
];
/** Which of the two is farther from 0 decides the sign. */
const addSteps = (a: number, b: number, unit = ''): Stop[] => {
  const [far, near] = Math.abs(a) > Math.abs(b) ? [a, b] : [b, a];
  return [
    { say: 'One number is negative and one is positive, so they pull in different directions. Leave the signs out and subtract.', line: `${Math.abs(far)} − ${Math.abs(near)} = <b>${Math.abs(a + b)}</b>` },
    { say: `${neg(far)} is farther from 0 than ${neg(near)}. So the answer is ${far > 0 ? 'positive' : 'negative'}.`, line: `${neg(a)} + ${par(b)} = <b>${neg(a + b)}${unit}</b>` },
  ];
};
/** a − (−b): the two signs turn into a plus. */
const minusSteps = (a: number, b: number, unit = ''): Stop[] => [
  { say: `Two minus signs meet: − (−${b}). Taking away a negative is the same as adding.`, line: `${neg(a)} <u>− (−${b})</u>` },
  { say: `So − (−${b}) turns into + ${b}.`, line: `= <u>${neg(a)} <b>+ ${b}</b></u>` },
  { say: `${a < 0 ? `Start at ${neg(a)} and go up ${b}` : `Now add`}. That makes ${neg(a + b)}.`, line: `= <b>${neg(a + b)}${unit}</b>` },
];

// ---- Sums of 1, 2, 3 and of 1, 3, 5

const sumSlips = (n: number): Slip[] => [
  [n * (n + 1), 'That counts every number twice. Take half of it.'],
  [n * n / 2, `Multiply ${n} by the next number, ${n + 1}. You multiplied it by itself.`],
  [n * (n - 1) / 2, `Multiply ${n} by the next number, ${n + 1}. You used ${n - 1}.`],
];
const sumSteps = (n: number): Stop[] => [
  { say: `The last number is ${n}, and the next one is ${n + 1}. Multiply them.`, line: `${n} × ${n + 1} = <b>${c(n * (n + 1))}</b>` },
  { say: 'That counts every number twice. So take half.', line: `${c(n * (n + 1))} ÷ 2 = <b>${c(n * (n + 1) / 2)}</b>` },
];
const sumHow = (n: number) => `${n} × ${n + 1} = ${c(n * (n + 1))}, and half of that is ${c(n * (n + 1) / 2)}.`;
/** A staircase of squares: 1, then 2, then 3, up to n. */
function staircase(n: number): Html {
  const u = Math.min(24, 180 / n), left = 160 - n * u / 2, floor = n * u + 6;
  return `<svg class="les wk" viewBox="0 0 320 ${px(floor + 28)}" role="img" aria-label="A staircase of squares with ${n} steps. The first step is 1 square high, the next one is 2 high, and so on up to ${n}.">`
    + each(n, j => each(j + 1, h => box(left + j * u, floor - (h + 1) * u, u, u, 'k1')) + say(left + (j + .5) * u, floor + 19, `<tspan class="tiny">${j + 1}</tspan>`)) + '</svg>';
}

const oddSum = (last: number) => `1 + 3 + 5 + … + ${last}`;
const oddCount = (n: number): Stop => ({ say: `Count the numbers. The next number after ${2 * n - 1} is ${2 * n}, and half of the numbers up to ${2 * n} are odd.`, line: `${2 * n} ÷ 2 = <b>${n}</b>` });
const oddSquare = (n: number): Stop => ({ say: `${n} odd numbers make a square with ${n} on each side. So multiply ${n} by itself.`, line: `${n} × ${n} = <b>${n * n}</b>` });

// ---- Equal fractions

/** a/b = c/d. */
type Four = [a: number, b: number, c: number, d: number];
/** The place of x. 0 and 2 are on top. */
type Place = 0 | 1 | 2 | 3;
const equal = (all: (number | Html)[]) => `${F(all[0], all[1])} = ${F(all[2], all[3])}`;
const withX = (all: Four, at: Place) => all.map((n, j) => j === at ? x : n);
/** What x is multiplied by, and the two numbers on the other diagonal. */
const diagonals = ([a, b, c, d]: Four, at: Place) => ({ partner: [d, c, b, a][at], other: at === 0 || at === 3 ? [b, c] : [a, d] });
const crossSlips = (all: Four, at: Place): Slip[] => {
  const { partner, other: [p, q] } = diagonals(all, at), sums = [all[2] + all[1] - all[3], all[0] + all[3] - all[2], all[0] + all[3] - all[1], all[1] + all[2] - all[0]];
  return slips(all[at], [
    [sums[at], `Adding the same number to the top and the bottom changes the fraction. Multiply across the X: ${partner} × ${x} = ${p} × ${q}.`],
    [p * q, `That is ${p} × ${q}, and it is the same as ${partner} × ${x}. Now divide by ${partner}.`],
  ]);
};
const crossTip = (all: Four, at: Place) => { const { partner, other: [p, q] } = diagonals(all, at); return `Multiply across the X: ${partner} × ${x} = ${p} × ${q}. Then divide by ${partner}.`; };
const crossHow = (all: Four, at: Place) => { const { partner, other: [p, q] } = diagonals(all, at); return `Multiply across the X: ${partner} × ${x} = ${p} × ${q} = ${p * q}. Then ${x} = ${p * q} ÷ ${partner} = ${all[at]}.`; };
const crossSteps = (all: Four, at: Place, start = 'The two fractions are equal. So you can multiply across, like an X.'): Stop[] => {
  const { partner, other: [p, q] } = diagonals(all, at);
  return [
    { say: start, line: `<u>${equal(withX(all, at))}</u>` },
    { say: `Each top goes with the other bottom. ${x} goes with ${partner}, and ${p} goes with ${q}.`, line: `<b>${partner} × ${x} = <u>${p} × ${q}</u></b>` },
    { say: `${p} × ${q} is ${p * q}.`, line: `<u>${partner} × ${x}</u> = <u><b>${p * q}</b></u>` },
    { say: `To get ${x} alone, divide both sides by ${partner}.`, line: `<b>${x}</b> = <u><b>${p * q} ÷ ${partner}</b></u>` },
    { say: `${p * q} ÷ ${partner} is ${all[at]}.`, line: `${x} = <b>${all[at]}</b>` },
  ];
};
type Tell = (all: Four, at: 2 | 3) => [question: string, unit: string];
/** Things that stay in the same ratio: small pairs, the names of top and bottom, and the question about one of them. */
const RATIOS: [base: [number, number][], top: string, bottom: string, tell: Tell][] = [
  [[[1, 6], [1, 5], [1, 8], [2, 9]], 'cups', 'pancakes', ([a, b, c, d], at) => at === 3 ? [`${a} cups of flour make ${b} pancakes. How many pancakes do ${c} cups make?`, 'pancakes'] : [`${a} cups of flour make ${b} pancakes. How many cups do you need for ${d} pancakes?`, 'cups']],
  [[[1, 4], [2, 5], [1, 5], [2, 3]], 'centimeters', 'kilometers', ([a, b, c, d], at) => at === 3 ? [`On a map, ${a} cm stand for ${b} km. Two towns are ${c} cm apart on the map. How far apart are they really?`, 'km'] : [`On a map, ${a} cm stand for ${b} km. Two towns are ${d} km apart. How far apart are they on the map?`, 'cm']],
  [[[2, 3], [3, 4], [3, 5], [1, 2]], 'blue', 'yellow', ([a, b, c, d], at) => at === 3 ? [`${a} liters of blue paint and ${b} liters of yellow paint make a green. How much yellow goes with ${c} liters of blue for the same green?`, 'liters'] : [`${a} liters of blue paint and ${b} liters of yellow paint make a green. How much blue goes with ${d} liters of yellow for the same green?`, 'liters']],
];
/** One fraction made bigger in two ways. The second one is not a whole number of times the first. */
const twoWays = (base: readonly [number, number][]): Four => { const [p, q] = pick(base), [m, n] = pick([[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3], [3, 5], [5, 3], [4, 5], [5, 4]]); return [p * m, q * m, p * n, q * n]; };

// ---- Percents

const changeOf = (from: number, to: number) => { const change = to - from, part = change / from; return { change, part: round(part), percent: round(100 * Math.abs(part)), up: change > 0 }; };
/** what: the thing that changed, such as "price". */
const changeSteps = (from: number, to: number, what: string): Stop[] => {
  const { change, part, percent, up } = changeOf(from, to);
  return [
    { say: 'First find the change. It is new minus old.', line: `${c(to)} − ${c(from)} = <b>${neg(change)}</b>` },
    { say: `Compare the change with the old ${what}, where it started. So divide by ${c(from)}.`, line: `${neg(change)} ÷ ${c(from)} = <b>${neg(part)}</b>` },
    { say: `Multiply by 100% to write it as a percent.${up ? '' : ` The minus says that it went down. So it is a ${percent}% decrease.`}`, line: `${neg(part)} × 100% = <b>${up ? '' : '−'}${percent}%</b>` },
  ];
};
const changeSlips = (from: number, to: number, what: string, unit: string): Slip[] => {
  const { change, percent, up } = changeOf(from, to), byNew = 100 * Math.abs(change) / to;
  return slips(percent, [
    [Math.abs(change), `That is the change ${unit}. Divide it by the old ${what}, ${c(from)}.`],
    ...[byNew, round(byNew, 1), Math.round(byNew)].map((n): Slip => [n, `You divided by the new ${what}. Divide by the old one, ${c(from)}.`]),
    [percent / 100, 'Now multiply by 100% to get a percent.'],
    [100 * to / from, `That compares the new ${what} with the old one. Use only the change, ${Math.abs(change)}.`],
    [-percent, up ? 'The number is right, but it went up. Do new minus old.' : 'The number is right. The question already says that it goes down, so leave out the minus.'],
  ]);
};
const changeHow = (from: number, to: number) => { const { change, part, percent, up } = changeOf(from, to); return `${c(to)} − ${c(from)} = ${neg(change)}. ${neg(change)} ÷ ${c(from)} = ${neg(part)}, and that is ${up ? `${percent}%` : `−${percent}%, so a ${percent}% decrease`}.`; };
const changeTip = (from: number, to: number, what: string) => `Start with new minus old: ${c(to)} − ${c(from)}. Then divide by the old ${what}.`;

/** What changes, in which unit, and with which numbers it can start. ways: 1 when it can only go up, −1 when it can only go down. */
const CHANGES: { story: (from: number, to: number) => Html; what: string; unit: string; from: number[]; ways: number[] }[] = [
  { story: (a, b) => `A plant was ${a} cm tall last month. Now it is ${b} cm tall.`, what: 'height', unit: 'in centimeters', from: [20, 40, 50, 60, 80], ways: [1] },
  { story: (a, b) => `A sports club had ${a} members last year. This year it has ${b}.`, what: 'number', unit: 'in members', from: [40, 50, 60, 80, 120, 200], ways: [1, -1] },
  { story: (a, b) => `A runner needed ${a} minutes for a route in spring. Now the same route takes ${b} minutes.`, what: 'time', unit: 'in minutes', from: [40, 50, 60, 80], ways: [-1] },
  { story: (a, b) => `A tank held ${a} liters of water in the morning. In the evening it holds ${b} liters.`, what: 'amount', unit: 'in liters', from: [40, 50, 80, 120, 200, 400], ways: [1, -1] },
  { story: (a, b) => `A museum had ${a} visitors on Saturday and ${b} on Sunday.`, what: 'number', unit: 'in visitors', from: [150, 200, 250, 300, 400], ways: [1, -1] },
];
/** Two amounts with a whole number of percent between them. The percent is never the same number as the change. */
const change = (from: number[], ways: number[] = [1, -1]) => find(() => { const old = pick(from), percent = pick([5, 10, 20, 25, 30, 40, 50, 60, 75]), way = pick(ways); return { old, percent, way, now: old + way * old * percent / 100 }; }, t => Number.isInteger(t.now) && t.old !== 100);

/** How much of the old price there is now, and that as a decimal. */
const multiplierSteps = (p: number, up: boolean): Stop[] => {
  const all = up ? 100 + p : 100 - p;
  return [
    { say: up ? `The old price is 100%. Add ${p}% to it.` : `The old price is 100%. Take ${p}% off, and you pay the rest.`, line: `100% ${up ? '+' : '−'} ${p}% = <b>${all}%</b>` },
    { say: `Write it as a decimal. ${all}% is ${all} out of 100.`, line: `${all}% = <b>${all / 100}</b>` },
  ];
};

/** Money that earns the same amount every year. */
const interestSteps = (money: number, rate: number, years: number): Stop[] => [
  { say: `Write the yearly rate as a decimal. ${rate}% is ${rate} out of 100.`, line: `${rate}% = <b>${rate / 100}</b>` },
  { say: `Multiply the $${money} by it. That is the interest for one year.`, line: `${money} × ${rate / 100} = <b>$${money * rate / 100}</b>` },
  { say: `Every year pays the same, and there are ${years} years.`, line: `${money * rate / 100} × ${years} = <b>$${money * rate / 100 * years}</b>` },
];
const loan = () => { const money = 100 * rnd(1, 9), rate = rnd(2, 8), years = rnd(2, 5), year = money * rate / 100; return { money, rate, years, year, all: year * years }; };

// ---- Circles

/** With 3.14 for π. */
const pi = (n: number) => round(3.14 * n, 2);
const circSteps = (r: number, across: boolean): Stop[] => across
  ? [{ say: `The distance around is π × the diameter. The diameter is ${2 * r}.`, line: `<u>π × ${2 * r}</u>` }, { say: `We write the number first. So it is ${2 * r}π.`, line: `= <b>${2 * r}π</b>` }]
  : [{ say: `The distance around is 2 × π × the radius. The radius is ${r}.`, line: `<u>2 × π × ${r}</u>` }, { say: `2 × ${r} is ${2 * r}. So it is ${2 * r}π.`, line: `= <b>${2 * r}π</b>` }];
const circSlips = (r: number, across: boolean): Slip[] => slips(2 * r, across
  ? [[4 * r, `That doubles the diameter. ${2 * r} is already the whole way across.`], [r, 'That is the radius. Use the whole diameter.'], [r * r, 'That is for the area. The circumference is the distance around.']]
  : [[r, 'The diameter is twice the radius. Use the whole way across.'], [r * r, 'That is for the area. The circumference is the distance around.'], [4 * r, `Double the radius one time only: 2 × ${r}.`]]);
const circTip = (across: boolean) => across ? 'The circumference is π × the diameter.' : 'First find the diameter. It is 2 × the radius.';
const circHow = (r: number, across: boolean) => across ? `The circumference is π × the diameter, so it is ${2 * r}π.` : `The diameter is 2 × ${r} = ${2 * r}, so the circumference is ${2 * r}π.`;
const aRadius = () => pick([3, rnd(5, 9), rnd(10, 15)]);

const halfAcross = (r: number): Stop => ({ say: `${2 * r} is the diameter, all the way across. The radius is half of it.`, line: `${2 * r} ÷ 2 = <b>${r}</b>` });
const acircSteps = (r: number, across: boolean): Stop[] => [
  ...across ? [halfAcross(r)] : [],
  { say: `The area is π × radius². The radius is ${r}.`, line: `area = π × <u>${X(r, 2)}</u>` },
  { say: `${X(r, 2)} is ${r} × ${r}. That is ${r * r}.`, line: `area = <u>π × <b>${r * r}</b></u>` },
  { say: `We write the number first. So it is ${r * r}π.`, line: `area = <b>${r * r}π</b>` },
];
const acircSlips = (r: number, across: boolean): Slip[] => slips(r * r, [
  [2 * r, across ? `The radius is ${r}. Multiply it by itself: ${r} × ${r}.` : 'That is for the distance around. For the area, multiply the radius by itself.'],
  [4 * r * r, across ? `That uses the diameter. The radius is half of ${2 * r}.` : `Double the radius for the distance around only. For the area, it is ${r} × ${r}.`],
  [r, `Now multiply the radius by itself: ${r} × ${r}.`],
]);
const acircTip = (r: number, across: boolean) => across ? `First find the radius. It is half of ${2 * r}.` : `${X(r, 2)} means ${r} × ${r}.`;
const acircHow = (r: number, across: boolean) => `${across ? `The radius is half of ${2 * r}, so it is ${r}. ` : ''}${X(r, 2)} = ${r} × ${r} = ${r * r}, so the area is ${r * r}π.`;

// ---- Bigger shapes

const scaleSteps = (area: number, times: number, unit = '', pre = ''): Stop[] => [
  { say: `It gets ${times} times as long and ${times} times as wide. So ${times} rows of ${times} copies fit in it.`, line: `${times} × ${times} = <b>${times * times}</b>` },
  { say: `It is ${times * times} times as big. Multiply ${pre}${area} by that.`, line: `${area} × ${times * times} = <b>${pre}${area * times * times}${unit}</b>` },
];
const scaleSlips = (area: number, times: number): Slip[] => slips(area * times * times, [
  [area * times, `The shape grows in two directions. Multiply by ${times} twice.`],
  [area * 2 * times, `The shape grows in two directions. Multiply by ${times}, then by ${times} again.`],
  [times * times, `That is how many times as big it gets. Now multiply ${area} by it.`],
]);
const scaleTip = (times: number) => `It grows ${times} times in two directions. So multiply by ${times} twice.`;
const scaleHow = (area: number, times: number, pre = '') => `It is ${X(times, 2)} = ${times * times} times as big, and ${area} × ${times * times} = ${pre}${area * times * times}.`;
/** A rectangle and a bigger copy of it. The small one shows its area. */
function grown(w: number, h: number, times: number): Html {
  const u = Math.min(230 / (w * (times + 1)), 150 / (h * times)), W = w * u, H = h * u, floor = H * times + 10, left = 160 - (W * (times + 1) + 56) / 2, right = left + W + 56;
  return `<svg class="les wk" viewBox="0 0 320 ${px(floor + 30)}" role="img" aria-label="A rectangle and a bigger copy of it. Bottom of the small one: ${w}. Area of the small one: ${w * h}. Bottom of the big one: ${w * times}. Area of the big one: unknown.">`
    + box(left, floor - H, W, H, 'k2') + say(left + W / 2, floor - H - 9, `area ${w * h}`, 'sm') + say(left + W / 2, floor + 23, w)
    + box(right, floor - H * times, W * times, H * times, 'k1') + say(right + W * times / 2, floor - H * times / 2 + 6, 'area ?', 't2') + say(right + W * times / 2, floor + 23, w * times) + '</svg>';
}

// ---- Angles

/** Two angles that make a straight line or a square corner. */
const PAIR = {
  180: { what: 'A straight line is half of a full turn, so it is 180°.', whole: 'a straight line is 180°', draw: onLine },
  90: { what: 'A square corner is 90°.', whole: 'a square corner is 90°', draw: inCorner },
};
type Whole = keyof typeof PAIR;
const restSteps = (whole: Whole, a: number): Stop[] => [
  { say: `${PAIR[whole].what} The two angles make it together.`, line: `${a} + ? = ${whole}` },
  { say: 'Take away the angle you know. The rest is the other one.', line: `${whole} − ${a} = <b>${whole - a}°</b>` },
];
const third = (whole: Whole, a: number, b: number): NumberProblem => ({
  q: 'How big is the angle with the question mark?', pic: PAIR[whole].draw(...shuffle<Size>([[a, `${a}°`], [b, `${b}°`], [whole - a - b, '?']])), a: whole - a - b, unit: '°',
  miss: slips(whole - a - b, [[a + b, `Those are the two you know, together. Take them away from ${whole}.`], [whole - a, `Take away the ${b}° too.`], [whole - b, `Take away the ${a}° too.`], [2 * whole - a - b, whole === 90 ? 'That is for a straight line. A square corner is 90°.' : 'That is for a full turn. A straight line is half of it.']]),
  tip: 'First add the two angles you know.', how: `${a} + ${b} = ${a + b}, and ${whole} − ${a + b} = ${whole - a - b}.`,
  steps: [
    { say: 'Add the two angles you know.', line: `${a} + ${b} = <b>${a + b}</b>` },
    { say: `${PAIR[whole].what} All three make it together. So take the ${a + b} away.`, line: `${whole} − ${a + b} = <b>${whole - a - b}°</b>` },
  ],
});
/** One angle is x. The other one is a few times x, or a few degrees more. */
function xAngles(whole: Whole): NumberProblem {
  if (pick([true, false])) {
    const times = pick(whole === 180 ? [2, 3, 4, 5, 8] : [2, 4, 5]), a = whole / (times + 1), [first, second] = shuffle<Size>([[a, x], [times * a, `${times}${x}`]]);
    return {
      q: `What is ${x}?`, pic: PAIR[whole].draw(first, second), a, unit: '°',
      miss: slips(a, [[whole / times, `The two angles together make ${whole}°. ${x} + ${times}${x} is ${times + 1}${x}, not ${times}${x}.`], [times * a, `That is the big angle, ${times}${x}. This asks for ${x}.`]]),
      tip: `Together they make ${whole}°: ${x} + ${times}${x} = ${whole}.`, how: `${x} + ${times}${x} = ${times + 1}${x}. That is ${whole}°, so ${x} = ${whole} ÷ ${times + 1} = ${a}.`,
      steps: [
        { say: `${PAIR[whole].what} The two angles make it together.`, line: `<u>${x} + ${times}${x}</u> = ${whole}` },
        { say: `One ${x} and ${times} more make ${times + 1}${x}.`, line: `<u><b>${times + 1}${x}</b></u> = <u>${whole}</u>` },
        { say: `Divide both sides by ${times + 1} to get ${x} alone.`, line: `<b>${x}</b> = <u><b>${whole} ÷ ${times + 1}</b></u>` },
        { say: `So ${x} is ${a}°.`, line: `${x} = <b>${a}°</b>` },
      ],
    };
  }
  const more = 10 * rnd(1, whole === 180 ? 8 : 4), a = (whole - more) / 2;
  return {
    q: `What is ${x}?`, pic: PAIR[whole].draw(...shuffle<Size>([[a, x], [a + more, `${x} + ${more}°`]])), a, unit: '°',
    miss: slips(a, [[whole - more, `That is ${x} + ${x}. Now take half of it.`], [whole / 2, `The angles are not equal. Take away the ${more} first.`], [a + more, `That is the big angle, ${x} + ${more}. This asks for ${x}.`]]),
    tip: `Together they make ${whole}°. Take away the extra ${more} first.`, how: `${whole} − ${more} = ${whole - more}. That is two times ${x}, so ${x} = ${whole - more} ÷ 2 = ${a}.`,
    steps: [
      { say: `${PAIR[whole].what} The two angles make it together.`, line: `<u>${x} + ${x}</u> + ${more} = ${whole}` },
      { say: `${x} + ${x} is 2${x}.`, line: `<b>2${x}</b> <u>+ ${more}</u> = <u>${whole}</u>` },
      { say: `Take ${more} away from both sides.`, line: `2${x} = <u><b>${whole} − ${more}</b></u>` },
      { say: `${whole} − ${more} is ${whole - more}.`, line: `<u>2${x}</u> = <u><b>${whole - more}</b></u>` },
      { say: `Divide both sides by 2 to get ${x} alone.`, line: `<b>${x}</b> = <u><b>${whole - more} ÷ 2</b></u>` },
      { say: `So ${x} is ${a}°.`, line: `${x} = <b>${a}°</b>` },
    ],
  };
}
/** name: the word for two angles that make the whole together. */
function anglePairs(whole: Whole, name: string): AllProblem {
  const two = (total: number): Tried => {
    const a = rnd(3, total / 5 - 3) * 5 + pick([0, 0, 1, 2]), [big, small] = [Math.max(a, total - a), Math.min(a, total - a)], fits = total === whole;
    return {
      x: `${big}° and ${small}°`, fits, why: `${big} + ${small} = ${total}${fits ? '' : `, but ${name} angles make ${whole}°`}.`,
      steps: [{ say: fits ? `They make ${whole}° together, so they are ${name}.` : `They do not make ${whole}° together.`, line: `${big} + ${small} = <b>${total}°</b>` }],
    };
  };
  return tapAll(`Which two angles are ${name}?`, `${cap(name)} angles make ${whole}° together. Add the two each time.`, mixed(() => two(whole), () => two(pick(whole === 180 ? [170, 190, 90, 100] : [80, 100, 180]))));
}
const pairMistake = (whole: Whole, start: (a: number) => Html): MistakeProblem => {
  const other = pick(whole === 180 ? [360, 90] : [180, 360]), slip = pick([true, false]), a = slip ? find(() => rnd(13, whole - 13), n => n % 10 > 0) : rnd(15, Math.min(whole, other) - 15), off = whole - a + 10;
  const { lines, a: at, why }: Wrong = slip
    ? { lines: [start(a), `Together they make ${whole}°.`, `${whole} − ${a} = ${off}`, `The other one is ${off}°.`], a: 2, why: `Check it: ${a} + ${off} is ${whole + 10}, not ${whole}. ${whole} − ${a} is ${whole - a}.` }
    : { lines: [start(a), `Together they make ${other}°.`, `${other} − ${a} = ${other - a}`, `The other one is ${other - a}°.`], a: 1, why: `${other}° is ${other === 360 ? 'a full turn' : other === 90 ? 'a square corner' : 'a straight line'}. Here ${PAIR[whole].whole}.` };
  return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: at, why, how: `${whole} − ${a} = ${whole - a}.`, steps: restSteps(whole, a) };
};

const letters = (s: Html) => s.replace(/<i>(.*?)<\/i>/g, '<tspan class="v">$1</tspan>');
/** Three lines through one point, so six angles. The first angle starts at `turn`, and the names go around from there. */
function threeLines(sizes: number[], names: (Html | undefined)[], turn: number): Html {
  const all = [...sizes, ...sizes], starts = all.map((_, j) => all.slice(0, j).reduce((a, b) => a + b, turn)), heard = (s?: Html) => s === undefined ? 'no label' : s === '?' ? 'unknown' : s.replace(/<[^>]+>/g, '');
  const end = (d: number) => polar(160, 104, 100, d).map(px).join(' ');
  return `<svg class="les wk" viewBox="0 0 320 208" role="img" aria-label="Three lines that cross in one point and make six angles. All the way around: ${names.map(heard).join(', ')}.">`
    + starts.slice(0, 3).map(d => line(`M${end(d)}L${end(d + 180)}`, 'w0')).join('')
    + names.map((s, j) => {
      if (s === undefined) return '';
      const [lx, ly] = polar(160, 104, all[j] < 45 ? 74 : 60, starts[j] + all[j] / 2);
      return arc(160, 104, 32, starts[j], starts[j] + all[j], s === '?' ? 'w2' : 'w1') + say(lx, ly + 7, letters(s), s === '?' ? 't2' : '');
    }).join('') + '</svg>';
}
/** Three angles that make a straight line. They are all different, and big enough for a label. */
const threeAngles = () => find((): [number, number, number] => { const a = rnd(38, 80), b = rnd(38, 80); return [a, b, 180 - a - b]; }, ([a, b, d]) => d >= 38 && new Set([a, b, d]).size === 3);

/** Why the angle across is the same: both make 180° with the angle between them. */
const acrossSteps = (a: number): Stop[] => [
  { say: 'Look at the angle between them. Together with the first one it makes a straight line.', line: `180 − ${a} = <b>${180 - a}°</b>` },
  { say: `The angle across makes a straight line with that same angle. So it is ${a}° again.`, line: `180 − ${180 - a} = <b>${a}°</b>` },
];

// ---- Chances

/** n out of all, and then in lowest terms. */
const outOf = (n: number, all: number, say: Html): Stop[] => {
  const by = gcd(n, all);
  return by === 1 ? [{ say, line: `chance = <b>${F(n, all)}</b>` }]
    : [{ say, line: `chance = <u>${F(n, all)}</u>` }, { say: `Make it simpler. Divide the top and the bottom by ${by}.`, line: `chance = <b>${F(n / by, all / by)}</b>` }];
};
/** What a die can show, by how many numbers it is. */
const DIE: [name: string, on: number[]][] = [
  ['a 6', [6]], ['less than 2', [1]], ['more than 5', [6]], ['more than 4', [5, 6]], ['less than 3', [1, 2]], ['a 3 or a 4', [3, 4]], ['a multiple of 3', [3, 6]],
  ['an even number', [2, 4, 6]], ['an odd number', [1, 3, 5]], ['less than 4', [1, 2, 3]], ['more than 3', [4, 5, 6]], ['more than 2', [3, 4, 5, 6]], ['less than 5', [1, 2, 3, 4]],
];
/** What a card from 1 to 20 can show. */
const CARDS20: [name: string, on: number[]][] = [
  ['less than 5', [1, 2, 3, 4]], ['less than 6', [1, 2, 3, 4, 5]], ['more than 15', [16, 17, 18, 19, 20]], ['more than 17', [18, 19, 20]], ['a multiple of 5', [5, 10, 15, 20]], ['a multiple of 4', [4, 8, 12, 16, 20]], ['a multiple of 3', [3, 6, 9, 12, 15, 18]], ['a multiple of 6', [6, 12, 18]], ['a multiple of 10', [10, 20]],
];
const listed = (xs: number[]) => xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : `${xs[0]}`;

/** Something that happens or does not. no: how a sentence about the opposite goes on after "The chance". */
const OPPOSITES = [
  { is: 'The chance of rain', ask: 'What is the chance of no rain?', both: 'Rain and no rain', no: 'of no rain' },
  { is: 'The chance that a bus is late', ask: 'What is the chance that it is not late?', both: 'Late and not late', no: 'that it is not late' },
  { is: 'The chance that a seed grows', ask: 'What is the chance that it does not grow?', both: 'Growing and not growing', no: 'that it does not grow' },
  { is: 'The chance that a player misses a shot', ask: 'What is the chance that the shot goes in?', both: 'Missing and going in', no: 'that it goes in' },
  { is: 'The chance that a package does not arrive today', ask: 'What is the chance that it arrives today?', both: 'Arriving and not arriving', no: 'that it arrives today' },
];
const tried = (x: Html, fits: boolean, why: Html, say: Html, line?: Html): Tried => ({ x, fits, why, steps: [{ say, line }] });
/** Two things that can happen, and their chances together. */
const PAIRS: Tried[] = [
  tried('It rains / it stays dry', true, 'One of the two has to happen, and never both.', 'Either it rains or it stays dry. There is nothing else.', 'rain + dry = <b>100%</b>'),
  tried('A coin shows heads / it shows tails', true, 'A coin has only these two sides.', 'A coin has only two sides.', `${F(1, 2)} + ${F(1, 2)} = <b>1</b>`),
  tried('A die shows an even number / an odd number', true, 'Every number is even or odd, and never both.', 'Every number is even or odd.', `${F(3, 6)} + ${F(3, 6)} = <b>1</b>`),
  tried('A die shows a 6 / it does not show a 6', true, 'It is a 6 or it is not. There is nothing else.', 'One number is a 6, and five are not.', `${F(1, 6)} + ${F(5, 6)} = <b>1</b>`),
  tried('A die shows less than 3 / it shows 3 or more', true, 'All six numbers are in one of the two.', '1 and 2 are less than 3. The other four are 3 or more.', `${F(2, 6)} + ${F(4, 6)} = <b>1</b>`),
  tried('A soccer team wins / it loses', false, 'It can also tie. So these two do not have to make 100%.', 'The game can also end in a tie. That chance is missing here.', 'win + lose + tie = <b>100%</b>'),
  tried('A die shows a 1 / it shows a 6', false, 'The numbers 2, 3, 4 and 5 are missing.', 'The die has four other numbers too.', `${F(1, 6)} + ${F(1, 6)} = <b>${F(2, 6)}</b>`),
  tried('A die shows less than 3 / it shows more than 3', false, 'The 3 itself is missing.', '1 and 2 are less. 4, 5 and 6 are more. The 3 is in neither.', `${F(2, 6)} + ${F(3, 6)} = <b>${F(5, 6)}</b>`),
  tried('A traffic light is red / it is green', false, 'It can also be yellow.', 'The light can also be yellow. That chance is missing here.', 'red + green + yellow = <b>100%</b>'),
  tried('A die shows an even number / it shows a 6', false, '6 is even, so it counts twice, and the odd numbers are missing.', '6 is even too, so both can happen. And the odd numbers are missing.', `${F(3, 6)} + ${F(1, 6)} = <b>${F(4, 6)}</b>`),
];
/** Two things, one after the other. They fit when the first does not change the chance of the second. */
const TWICE: Tried[] = [
  tried('Roll a die / roll it again', true, 'The die has the same 6 numbers every time.', 'The second roll has the same 6 numbers as the first one.', `a 6: ${F(1, 6)}, then <b>${F(1, 6)}</b>`),
  tried('Flip a coin / roll a die', true, 'The coin does nothing to the die.', 'Heads or tails does nothing to the die.', `a 6: <b>${F(1, 6)}</b>`),
  tried('Pick 1 of 10 cards and put it back / pick again', true, 'The card goes back, so there are the same 10 cards.', 'The card is back, so there are 10 cards again.', `one card: ${F(1, 10)}, then <b>${F(1, 10)}</b>`),
  tried('Spin a wheel / spin it again', true, 'The wheel has the same parts every time.', 'The wheel does not change. With 4 parts, each part has the same chance again.', `one part: ${F(1, 4)}, then <b>${F(1, 4)}</b>`),
  tried('Pick 1 of 10 cards and keep it / pick another one', false, 'The first card is gone, so only 9 are left.', 'The first card is gone. Only 9 cards are left.', `one card: ${F(1, 10)}, then <b>${F(1, 9)}</b>`),
  tried('Take a red marble from a bag and keep it / take another red one', false, 'One red marble is missing now, so red is less likely.', 'One red marble is gone. With 3 red ones among 8, only 2 among 7 are left.', `red: ${F(3, 8)}, then <b>${F(2, 7)}</b>`),
  tried('Take a sock from a drawer and put it on / take another one', false, 'The first sock is out of the drawer, so there is one less.', 'One sock is gone. With 8 socks before, only 7 are left.', `one sock: ${F(1, 8)}, then <b>${F(1, 7)}</b>`),
  tried('Choose 1 of 20 students as captain / choose another one as goalkeeper', false, 'The captain cannot be chosen again, so only 19 are left.', 'The captain is not chosen again. Only 19 students are left.', `one student: ${F(1, 20)}, then <b>${F(1, 19)}</b>`),
];

/** Something with equal chances. Only one thing of `all` is wanted. */
interface Event { act: string; get: string; all: number; of: string }
const aNumber = (n: number) => `${n === 8 ? 'an' : 'a'} ${n}`;
const coin = (): Event => ({ act: 'flip a coin', get: pick(['heads', 'tails']), all: 2, of: 'A coin has 2 sides' });
const die = (): Event => ({ act: 'roll a die', get: aNumber(rnd(1, 6)), all: 6, of: 'A die has 6 numbers' });
const wheel = (): Event => { const all = pick([3, 4, 5, 8]), color = pick(['red', 'blue', 'green']); return { act: `spin a wheel with ${all} equal parts, one of them ${color}`, get: color, all, of: `The wheel has ${all} equal parts` }; };
const card = (): Event => ({ act: 'pick one of 10 cards, numbered 1 to 10', get: aNumber(rnd(1, 10)), all: 10, of: 'There are 10 cards' });
/** Two different things, or one thing again and again. */
function bothEvents() {
  if (pick([true, true, false])) {
    const [a, b] = pick([[coin, die], [coin, card], [coin, wheel], [die, coin], [die, wheel]]).map(make => make());
    return { q: `You ${a.act} and ${b.act}. What is the chance of ${a.get} and ${b.get}?`, all: [a.all, b.all], each: [a, b] };
  }
  const n = rnd(2, 4), e = n > 2 ? coin() : pick([coin, die])();
  return { q: `You ${e.act} ${n === 2 ? 'twice' : `${n} times`}. What is the chance of ${e.get} ${n === 2 ? 'both times' : 'every time'}?`, all: Array.from({ length: n }, () => e.all), each: [e] };
}

// ---- Pairs of x and y

/** A table of pairs. '?' is the missing number. */
function table(pairs: [Html | number, Html | number][]): Html {
  const w = Math.min(64, 230 / pairs.length), read = (s: Html | number) => s === '?' ? 'unknown' : s;
  return `<svg class="les wk" viewBox="0 0 320 112" role="img" aria-label="A table. ${pairs.map(([a, b]) => `x is ${read(a)} and y is ${read(b)}`).join('. ')}.">`
    + ['x', 'y'].map((s, r) => say(46, 40 + 46 * r, `<tspan class="v">${s}</tspan>`)).join('') + line(`M74 14V98M22 56H${px(96 + w * pairs.length)}`, 'thin2')
    + pairs.map((pair, j) => pair.map((s, r) => say(92 + w * (j + .5), 40 + 46 * r, s, s === '?' ? 't2' : '')).join('')).join('') + '</svg>';
}
const kSteps = (from: [number, number], to: number): Stop[] => {
  const n = from[1] / from[0];
  return [
    { say: `Take the pair you know. ${y} ÷ ${x} is the same number for every pair. We call it ${k}.`, line: `${from[1]} ÷ ${from[0]} = <b>${n}</b>` },
    { say: `So ${y} is always ${n} times ${x}. Now ${x} is ${to}.`, line: `${y} = <u>${n} × ${to}</u>` },
    { say: `${n} × ${to} is ${n * to}.`, line: `${y} = <b>${n * to}</b>` },
  ];
};

// ---- Inequalities

type Sign = typeof LESS | typeof MORE;
const flip = (s: Sign): Sign => s === LESS ? MORE : LESS;
const says = (s: Sign) => s === LESS ? 'less than' : 'more than';
/** −2x, or −x when it is −1. */
const times = (n: number) => `${n === -1 ? '−' : neg(n)}${x}`;
const than = (s: Sign, n: number) => `${x} ${s} ${neg(n)}`;
/** The four answers to an inequality. sum: how to get the number. why: what makes the sign flip. */
const solved = (right: Sign, z: number, sum: Html, why: Html) => ({
  a: than(right, z), choices: shuffle([than(LESS, z), than(MORE, z), than(LESS, -z), than(MORE, -z)]),
  no: { [than(flip(right), z)]: `The number is right. But ${why}, so the sign flips.`, [than(LESS, -z)]: `Check the number: ${sum}.`, [than(MORE, -z)]: `Check the number: ${sum}.` },
});
const holds = (a: number, s: Sign, b: number) => s === LESS ? a < b : a > b;
/** From kx < r to x alone. The line above it has to mark kx, r and, when k is negative, the sign. */
const divideSteps = (n: number, s: Sign, r: number): Stop[] => n < 0
  ? [
    { say: `Divide both sides by ${neg(n)}. The sign has to wait.`, line: `<b>${x}</b> <b>?</b> <u><b>${neg(r)} ÷ (${neg(n)})</b></u>` },
    { say: `${neg(r)} ÷ (${neg(n)}) is ${neg(r / n)}. Now the sign.`, line: `${x} <u>?</u> <b>${neg(r / n)}</b>` },
    { say: `You divided by ${neg(n)}, a negative number. So the sign flips.`, line: `${x} <b>${flip(s)}</b> ${neg(r / n)}` },
  ]
  : [
    { say: `Divide both sides by ${n}. It is positive, so the sign stays as it is.`, line: `<b>${x}</b> ${s} <u><b>${neg(r)} ÷ ${n}</b></u>` },
    { say: `${neg(r)} ÷ ${n} is ${neg(r / n)}.`, line: `${x} ${s} <b>${neg(r / n)}</b>` },
  ];
const divideFrom = (n: number, s: Sign, r: number, say = `To get ${x} alone, undo the “times ${neg(n)}”.`): Stop[] => [{ say, line: `<u>${times(n)}</u> ${n < 0 ? `<u>${s}</u>` : s} <u>${neg(r)}</u>` }, ...divideSteps(n, s, r)];
/** A number from −9 to 9, but not 0 or 1 away from it. */
const far = () => pick([-1, 1]) * rnd(2, 9);

// ---- Shapes that are zoomed

const similarSteps = (from: number, to: number, side: number, unit = ''): Stop[] => [
  { say: `First find the scale factor. The ${from} became ${to}, so divide.`, line: `${to} ÷ ${from} = <b>${to / from}</b>` },
  { say: `Every side is multiplied by the same number. So multiply ${side} by ${to / from} too.`, line: `${side} × ${to / from} = <b>${side * to / from}${unit}</b>` },
];
const similarSlips = (from: number, to: number, side: number): Slip[] => slips(side * to / from, [[side + to - from, `You added ${to - from}. Everything is multiplied by the same number: ${to} ÷ ${from}.`], [to / from, `That is the scale factor. Now multiply ${side} by it.`]]);
const similarHow = (from: number, to: number, side: number) => `The scale factor is ${to} ÷ ${from} = ${to / from}, and ${side} × ${to / from} = ${side * to / from}.`;

export const GRADE7: Record<string, Make[]> = {
  negneg: [
    () => {
      const [a, b] = twoSigned(), times = pick([true, true, false]), [u, w, z] = times ? [a, b, a * b] : [a * b, a, b], sign = times ? '×' : '÷', slip = `The number is right, but the sign is not. ${signRule(u, w)}.`;
      return {
        q: `${par(u)} ${sign} ${par(w)} = ?`, a: z,
        miss: times ? [[-z, slip], [a + b, 'That is adding. This one is ×.']] : [[-z, slip]],
        tip: `First do ${Math.abs(u)} ${sign} ${Math.abs(w)}. Then choose the sign.`,
        how: `${Math.abs(u)} ${sign} ${Math.abs(w)} = ${Math.abs(z)}. ${signRule(u, w)}: ${neg(z)}.`,
        steps: signSteps(u, sign, w, z),
      };
    },
    () => {
      const [a, z] = twoSigned(), all = a * z;
      return {
        q: `${par(a)} × ? = ${neg(all)}. What is the missing number?`, a: z,
        miss: [[-z, `The number is right. Check the sign: ${par(a)} × ${par(-z)} is ${neg(-all)}.`], [all - a, `That is what you add to ${neg(a)}. This one is ×, so divide ${neg(all)} by ${neg(a)}.`]],
        tip: `Go backward. Divide ${neg(all)} by ${neg(a)}.`,
        how: `${par(all)} ÷ ${par(a)} = ${neg(z)}. ${signRule(all, a)}.`,
        steps: [{ say: `Go backward. To undo “times ${neg(a)}”, divide by ${neg(a)}.`, line: `? = ${par(all)} ÷ ${par(a)}` }, ...signSteps(all, '÷', a, z)],
      };
    },
    () => {
      const r = rnd(2, 6), t = rnd(3, 9), [q, back, unit, slip] = pick<[Html, boolean, string, Html]>([
        [`The temperature falls ${r}° every hour. It is 0° now. What will it be in ${t} hours?`, false, '°', 'The number is right. But it gets colder than 0°, so the answer is negative.'],
        [`The temperature falls ${r}° every hour. It is 0° now. What was it ${t} hours ago?`, true, '°', 'The number is right. But it was warmer before, so the answer is positive.'],
        [`The top of the water is at 0 meters. A submarine starts there and sinks ${r} meters every minute. At what height is it after ${t} minutes?`, false, 'm', 'The number is right. But it is under the water, so the answer is negative.'],
      ]), time = back ? -t : t, z = -r * time, span = unit === 'm' ? 'minute' : 'hour';
      return {
        q, a: z, unit,
        miss: [[-z, slip], [-r + time, `That is adding. The same change comes ${t} times, so multiply.`]],
        tip: `It goes down by ${r} each ${span}. Write that as −${r}.${back ? ` Write ${t} hours ago as −${t}.` : ''}`,
        how: `(−${r}) × ${par(time)} = ${neg(z)}. ${signRule(-r, time)}.`,
        steps: [
          { say: `It goes down, so the change is −${r} each ${span}. ${back ? `${t} hours ago is back in time, so it is −${t} hours.` : `It goes on for ${t} ${span}s.`}`, line: `(−${r}) × ${par(time)}` },
          ...signSteps(-r, '×', time, z, unit === '°' ? '°' : ' m'),
        ],
      };
    },
    () => {
      if (pick([true, false, false])) {
        const a = rnd(2, 6), b = rnd(2, 6), d = rnd(2, 9), z = -a * b - d;
        return {
          kind: 'mistake', q: 'Which line has the mistake?', lines: [`(−${a}) × ${b} + (−${d})`, `= −${a * b} + (−${d})`, `= ${-z}`], a: 2,
          why: `“Same signs give a positive” is only for × and ÷. Adding −${d} to −${a * b} goes further down: ${neg(z)}.`, how: `(−${a}) × ${b} = −${a * b}, and −${a * b} + (−${d}) = ${neg(z)}.`,
          steps: [
            { say: '× comes before +. The signs are different, so it is negative.', line: `<u>(−${a}) × ${b}</u> + (−${d})` },
            { say: `Now add. ${neg(-a * b)} goes down by ${d} more.`, line: `= <u><b>−${a * b}</b> + (−${d})</u>` },
            { say: `${a * b} and ${d} make ${-z}, and both are negative.`, line: `= <b>${neg(z)}</b>` },
          ],
        };
      }
      const p = rnd(2, 4), q = rnd(2, 5), r = rnd(2, 4), d = pick([2, 3, 4].filter(n => p * q * r % n === 0)), right = [-p * q, p * q * r, -p * q * r / d], at = rnd(1, 3), shown = right.map((n, j) => j + 1 < at ? n : -n);
      return {
        kind: 'mistake', q: 'Which line has the mistake?', lines: [`(−${p}) × ${q} × (−${r}) ÷ (−${d})`, `= ${par(shown[0])} × (−${r}) ÷ (−${d})`, `= ${par(shown[1])} ÷ (−${d})`, `= ${neg(shown[2])}`], a: at,
        why: [`(−${p}) × ${q} has different signs, so it is negative: ${neg(right[0])}.`, `${par(right[0])} × (−${r}) has the same signs, so it is positive: ${right[1]}.`, `${right[1]} ÷ (−${d}) has different signs, so it is negative: ${neg(right[2])}.`][at - 1],
        how: `(−${p}) × ${q} = ${neg(right[0])}, then ${par(right[0])} × (−${r}) = ${right[1]}, and ${right[1]} ÷ (−${d}) = ${neg(right[2])}.`,
        steps: [
          { say: `Go from left to right. ${signRule(-p, q)}.`, line: `<u>(−${p}) × ${q}</u> × (−${r}) ÷ (−${d})` },
          { say: `${p} × ${q} is ${p * q}, so this is ${neg(right[0])}. Next come two negatives.`, line: `= <u><b>${par(right[0])}</b> × (−${r})</u> ÷ (−${d})` },
          { say: `${signRule(-1, -1)}: ${right[1]}. Then divide.`, line: `= <u><b>${right[1]}</b> ÷ (−${d})</u>` },
          { say: `${signRule(1, -1)}: ${neg(right[2])}.`, line: `= <b>${neg(right[2])}</b>` },
        ],
      };
    },
    () => {
      const item = (u: number, sign: '×' | '÷', w: number, z: number): Tried => ({ x: `${par(u)} ${sign} ${par(w)}`, fits: z > 0, why: `${signRule(u, w)}: ${neg(z)}.`, steps: [{ say: `${signRule(u, w)}.`, line: `${par(u)} ${sign} ${par(w)} = <b>${neg(z)}</b>` }] });
      const times = (a: number, b: number) => item(a, '×', b, a * b), divide = (by: number, z: number) => item(by * z, '÷', by, z), n = () => rnd(2, 9);
      const added = (a: number, b: number): Tried => ({ x: `−${a} + (−${b})`, fits: false, why: `This is adding. It goes below 0 and then further down: −${a + b}.`, steps: [{ say: 'This is adding, so the sign rule does not count. It goes below 0, and then further down.', line: `−${a} + (−${b}) = <b>−${a + b}</b>` }] });
      return tapAll('Which of these are positive?', 'With × and ÷, two negatives give a positive, and one negative gives a negative.', mixed(
        () => pick([() => times(-n(), -n()), () => divide(-n(), n())])(),
        () => pick([() => times(-n(), n()), () => times(n(), -n()), () => divide(-n(), -n()), () => divide(n(), -n()), () => added(n(), n())])(),
      ));
    },
  ],
  sum1n: [
    () => {
      const n = pick([10, 12, 15, 19, 20, 24, 25, 29, 30, 39, 40, 49, 50, 60, 80, 99, 100]);
      return {
        q: `1 + 2 + 3 + … + ${n} = ?`, a: n * (n + 1) / 2, miss: sumSlips(n),
        tip: `The last number is ${n}, and the next one is ${n + 1}. Multiply them, then take half.`, how: sumHow(n), steps: sumSteps(n),
      };
    },
    () => {
      const n = rnd(6, 20), all = n * (n + 1) / 2;
      return {
        q: `1 + 2 + 3 + … + ? = ${all}. What is the last number?`, a: n,
        miss: [[n + 1, `${n} × ${n + 1} is twice the sum. The last number is the smaller of the two.`], [2 * all, 'That is twice the sum. Which number times the next one makes that?'], [n - 1, `Check it: ${n - 1} × ${n} is ${n * (n - 1)}, and half of that is ${n * (n - 1) / 2}. That is too small.`]],
        tip: `The last number times the next one is twice the sum. So start with 2 × ${all}.`,
        how: `2 × ${all} = ${2 * all}, and ${n} × ${n + 1} = ${2 * all}. So the last number is ${n}.`,
        steps: [
          { say: 'The last number times the next number is twice the sum. So double the sum.', line: `2 × ${all} = <b>${2 * all}</b>` },
          { say: `Now find a number that makes ${2 * all} when you multiply it by the next one. Try ${n}.`, line: `${n} × ${n + 1} = <b>${2 * all}</b>` },
          { say: `It fits. So the last number is ${n}.`, line: `1 + 2 + 3 + … + <b>${n}</b> = ${all}` },
        ],
      };
    },
    () => {
      const n = rnd(8, 20), [q, does, unit] = pick([
        [`A pile of logs has 1 log in the top row, 2 in the next row, then 3, and so on. It has ${n} rows. How many logs are in the pile?`, `Row ${n} has ${n} logs. So add all the numbers from 1 to ${n}.`, 'logs'],
        [`You save $1 in the first week, $2 in the second, $3 in the third, and so on. How much do you have after ${n} weeks?`, `In week ${n} you save $${n}. So add all the numbers from 1 to ${n}.`, '$'],
        [`In a game, level 1 gives 1 star, level 2 gives 2 stars, and so on. How many stars do you get for levels 1 to ${n} together?`, `Level ${n} gives ${n} stars. So add all the numbers from 1 to ${n}.`, 'stars'],
      ]);
      return {
        q, a: n * (n + 1) / 2, ...unit === '$' ? { pre: unit } : { unit },
        miss: [...sumSlips(n), [n, 'That is only the last one. Add all of them.']],
        tip: `Add 1 + 2 + 3 and so on, up to ${n}. Start with ${n} × ${n + 1}.`, how: sumHow(n), steps: [{ say: does, line: `1 + 2 + 3 + … + ${n}` }, ...sumSteps(n)],
      };
    },
    () => {
      const n = rnd(7, 12);
      return {
        q: 'How many squares are in this staircase?', pic: staircase(n), a: n * (n + 1) / 2, miss: sumSlips(n),
        tip: `The steps are 1, 2, 3 and so on, up to ${n} squares high. Start with ${n} × ${n + 1}.`, how: sumHow(n),
        steps: [{ say: `Each step is one square higher than the one before. The last one is ${n} high.`, line: `1 + 2 + 3 + … + ${n}` }, ...sumSteps(n)],
      };
    },
    () => {
      const n = pick([10, 12, 14, 18, 20, 30, 40, 50]), start = `1 + 2 + 3 + … + ${n}`, all = n * (n + 1), use = `The next number after ${n} is ${n + 1}. So it is ${n} × ${n + 1} = ${c(all)}, and half of that is ${c(all / 2)}.`;
      const { lines, a, why }: Wrong = pick([
        { lines: [start, `${n} × ${n + 1} = ${c(all)}`, `The sum is ${c(all)}.`], a: 2, why: `${n} × ${n + 1} counts every number twice. The sum is half of it: ${c(all / 2)}.` },
        { lines: [start, `${n} × ${n} = ${c(n * n)}`, `${c(n * n)} ÷ 2 = ${c(n * n / 2)}`, `The sum is ${c(n * n / 2)}.`], a: 1, why: use },
        { lines: [start, `${n} × ${n - 1} = ${c(n * (n - 1))}`, `${c(n * (n - 1))} ÷ 2 = ${c(n * (n - 1) / 2)}`, `The sum is ${c(n * (n - 1) / 2)}.`], a: 1, why: use },
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: sumHow(n), steps: sumSteps(n) };
    },
  ],
  sumodd: [
    () => {
      const n = rnd(5, 15), last = 2 * n - 1;
      return {
        q: `${oddSum(last)} = ?<small>That is the first ${n} odd numbers.</small>`, a: n * n,
        miss: [[last * last, `That is the last number times itself. Use how many numbers there are: ${n}.`], [2 * n, `Multiply ${n} by itself, not by 2.`], [n * (n + 1) / 2, 'That is for 1 + 2 + 3 and so on, with the even numbers too.']],
        tip: `${n} odd numbers make a square with ${n} on each side.`, how: `There are ${n} odd numbers, so the sum is ${X(n, 2)}. That is ${n} × ${n} = ${n * n}.`,
        steps: [
          { say: `There are ${n} odd numbers. They make a square with ${n} on each side. So the sum is ${n} squared.`, line: `${oddSum(last)} = <u>${X(n, 2)}</u>` },
          { say: `${X(n, 2)} is ${n} × ${n}. That is ${n * n}.`, line: `${oddSum(last)} = <b>${n * n}</b>` },
        ],
      };
    },
    () => {
      const n = rnd(5, 15), last = 2 * n - 1;
      return {
        q: `${oddSum(last)} = ?<small>Add all the odd numbers up to ${last}.</small>`, a: n * n,
        miss: [[last * last, `That is the last number times itself. First count how many numbers there are.`], [last * n, 'That adds the even numbers too. Only the odd numbers count here.'], [(n - 1) ** 2, `Count again. The first number is 1 and the last one is ${last}, so there are ${n}.`], [n, `That is how many numbers there are. Now multiply ${n} by itself.`]],
        tip: `First count the odd numbers. Up to ${2 * n}, every second number is odd.`, how: `${2 * n} ÷ 2 = ${n}, so there are ${n} odd numbers. ${n} × ${n} = ${n * n}.`, steps: [oddCount(n), oddSquare(n)],
      };
    },
    () => {
      const n = rnd(5, 15), all = n * n;
      return {
        q: `You add odd numbers, starting with 1 + 3 + 5. After some numbers the sum is ${all}. How many numbers did you add?`, a: n,
        miss: [[2 * n - 1, 'That is the last number you added. The question asks how many numbers there are.'], [all / 2, `That is half of ${all}. Which number times itself makes ${all}?`]],
        tip: `A number times itself makes ${all}. Which one?`, how: `${n} odd numbers add up to ${n} × ${n}, and that is ${all}. So it was ${n} numbers.`,
        steps: [
          { say: 'The sum of odd numbers makes a square. How many numbers there are is the side of the square.', line: `<u>?</u> × <u>?</u> = ${all}` },
          { say: `Which number times itself makes ${all}? It is ${n}. So you added ${n} numbers.`, line: `<b>${n}</b> × <b>${n}</b> = ${all}` },
        ],
      };
    },
    () => {
      const n = rnd(6, 12), [q, unit] = pick([
        [`A shop builds a wall of cans. The top row has 1 can, the next one has 3, then 5, and so on. The wall has ${n} rows. How many cans is that?`, 'cans'],
        [`You save $1 in the first week, $3 in the second, $5 in the third, and so on. How much do you have after ${n} weeks?`, '$'],
        [`A garden has 1 flower in the first row, 3 in the second, 5 in the third, and so on. It has ${n} rows. How many flowers are there?`, 'flowers'],
      ]), group = unit === '$' ? 'week' : 'row';
      return {
        q, a: n * n, ...unit === '$' ? { pre: unit } : { unit },
        miss: [[2 * n - 1, `That is only the last ${group}. Add all of them.`], [2 * n, `Multiply ${n} by itself, not by 2.`], [n * (n + 1) / 2, `That is for 1 + 2 + 3 and so on. Here each ${group} has 2 more than the one before.`]],
        tip: `Each ${group} adds the next odd number. ${n} odd numbers make a square.`, how: `You add the first ${n} odd numbers. That is ${n} × ${n} = ${n * n}.`,
        steps: [{ say: `Each ${group} adds the next odd number: 1, 3, 5 and so on. There are ${n} ${group}s, so there are ${n} odd numbers.`, line: `1 + 3 + 5 + …` }, oddSquare(n)],
      };
    },
    () => {
      const n = rnd(5, 12), last = 2 * n - 1, start = oddSum(last);
      const { lines, a, why }: Wrong = pick([
        { lines: [start, `The last number is ${last}, so there are ${last} numbers.`, `${last} × ${last} = ${last * last}`], a: 1, why: `The even numbers are not in the sum. Up to ${2 * n}, half of the numbers are odd. That is ${n} numbers.` },
        { lines: [start, `There are ${n} numbers.`, `${n} × 2 = ${2 * n}`, `The sum is ${2 * n}.`], a: 2, why: `${n} odd numbers make a square with ${n} on each side. So it is ${n} × ${n} = ${n * n}.` },
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `There are ${n} odd numbers, and ${n} × ${n} = ${n * n}.`, steps: [oddCount(n), oddSquare(n)] };
    },
  ],
  cross: [
    () => {
      const p = rnd(2, 7), q = p + rnd(1, 4), times = rnd(2, 8), all: Four = [p, q, p * times, q * times];
      return {
        q: `${equal(withX(all, 2))}. What is ${x}?`, a: p * times,
        miss: [...crossSlips(all, 2), [times, `That is how many times as big the bottom is. Multiply the top, ${p}, by it.`]],
        tip: crossTip(all, 2), how: crossHow(all, 2), steps: crossSteps(all, 2),
      };
    },
    () => {
      const all = twoWays([[1, 2], [2, 3], [3, 4], [3, 5], [2, 5], [4, 5], [1, 3], [1, 4], [3, 2], [5, 2], [4, 3]]), at = pick<Place>([0, 1, 2, 3, 3, 1]);
      return { q: `${equal(withX(all, at))}. What is ${x}?`, a: all[at], miss: crossSlips(all, at), tip: crossTip(all, at), how: crossHow(all, at), steps: crossSteps(all, at) };
    },
    () => {
      const [base, top, bottom, tell] = pick(RATIOS), all = twoWays(base), at = pick<2 | 3>([2, 3]), [q, unit] = tell(all, at), [a, b, p, r] = withX(all, at);
      return {
        q, a: all[at], unit, miss: crossSlips(all, at),
        tip: `Write two equal fractions, with ${top} on top and ${bottom} below: ${F(a, b)} and ${F(p, r)}.`, how: crossHow(all, at),
        steps: crossSteps(all, at, `Write each pair as a fraction, with ${top} on top and ${bottom} below. The missing number is ${x}.`),
      };
    },
    () => {
      const all = find(() => twoWays([[2, 3], [3, 4], [3, 5], [2, 5], [1, 3], [1, 4]]), ([a, , , d]) => a !== d), [a, b, , d] = all, start = equal(withX(all, 2)), top = a * d, bigger = d - b;
      const { lines, a: at, why }: Wrong = pick([
        { lines: [start, `${a} × ${x} = ${b} × ${d}`, `${a} × ${x} = ${b * d}`], a: 1, why: `Go across the X, from the top of one side to the bottom of the other. ${x} goes with ${b}, and ${a} goes with ${d}.` },
        { lines: [start, `${b} × ${x} = ${a} × ${d}`, `${b} × ${x} = ${top}`, `${x} = ${top} − ${b}`, `${x} = ${top - b}`], a: 3, why: `${b} × ${x} means ${b} times ${x}. To undo ×, divide: ${top} ÷ ${b} = ${all[2]}.` },
        { lines: [start, bigger > 0 ? `${d} is ${bigger} more than ${b}.` : `${d} is ${-bigger} less than ${b}.`, `So ${x} is ${Math.abs(bigger)} ${bigger > 0 ? 'more' : 'less'} than ${a}.`, `${x} = ${a + bigger}`], a: 2, why: 'Adding the same number to the top and the bottom changes the fraction. Multiply across the X.' },
      ].filter(w => a + bigger > 0 || w.a !== 2));
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: at, why, how: crossHow(all, 2), steps: crossSteps(all, 2) };
    },
    () => {
      const [p, q] = pick([[2, 3], [3, 4], [3, 5], [2, 5], [4, 5], [5, 6]]), by = rnd(2, 3), a = p * by, b = q * by;
      const item = (c: number, d: number): Tried => {
        const fits = a * d === b * c;
        return {
          x: F(c, d), fits, why: `${a} × ${d} = ${a * d}, and ${b} × ${c} = ${b * c}.${fits ? '' : ' They are not the same.'}`,
          steps: [{ say: `Multiply across for ${F(c, d)}. First ${a} and ${d}.`, line: `${a} × ${d} = <b>${a * d}</b>` }, { say: `Then ${b} and ${c}. ${fits ? 'It is the same, so the fractions are equal.' : 'It is not the same, so they are not equal.'}`, line: `${b} × ${c} = <b>${b * c}</b>` }],
        };
      };
      return tapAll(`Which of these are equal to ${F(a, b)}?`, `Multiply across the X each time. Two fractions are equal when both products are the same.`, mixed(
        () => { const n = pick([1, 2, 3, 4, 5, 6].filter(n => n !== by)); return item(p * n, q * n); },
        () => { const n = rnd(1, 3); return pick([() => item(a + n, b + n), () => item(b, a), () => item(a - 1, b), () => item(p * (by + 1), q * (by + 1) + 1)])(); }, 4,
      ));
    },
  ],
  pchange: [
    () => {
      const { old, percent, way, now } = change([20, 40, 50, 60, 80, 120, 150, 200, 300, 400]);
      return {
        q: `A price goes from $${old} to $${now}. What is the percent ${way > 0 ? 'increase' : 'decrease'}?`, a: percent, unit: '%',
        miss: changeSlips(old, now, 'price', 'in dollars'), tip: changeTip(old, now, 'price'), how: changeHow(old, now), steps: changeSteps(old, now, 'price'),
      };
    },
    () => {
      const { story, what, unit, from, ways } = pick(CHANGES), { old, percent, way, now } = change(from, ways);
      return {
        q: `${story(old, now)} What is the percent ${way > 0 ? 'increase' : 'decrease'}?`, a: percent, unit: '%',
        miss: changeSlips(old, now, what, unit), tip: changeTip(old, now, what), how: changeHow(old, now), steps: changeSteps(old, now, what),
      };
    },
    () => {
      const { old, percent, way, now } = find(() => change([20, 40, 50, 60, 80]), t => t.now < 100);   // The longest bar has room for two digits after it.
      return {
        q: `The bars show a price before and now. By how many percent did it go ${way > 0 ? 'up' : 'down'}?`, pic: bars([['before', old, `$${old}`], ['now', now, `$${now}`]]), a: percent, unit: '%',
        miss: changeSlips(old, now, 'price', 'in dollars'), tip: changeTip(old, now, 'price'), how: changeHow(old, now), steps: changeSteps(old, now, 'price'),
      };
    },
    () => {
      const { old, percent, way, now } = change([20, 40, 50, 60, 80, 200, 400]), d = Math.abs(now - old), part = d / old, start = `A price goes from $${old} to $${now}.`, diff = `${now} − ${old} = ${neg(now - old)}`, kind = way > 0 ? 'increase' : 'decrease';
      const wrong: Wrong[] = [
        { lines: [start, diff, `The ${kind} is ${d}%.`], a: 2, why: `${d} is the change in dollars, not in percent. Divide it by the old price: ${d} ÷ ${old} = ${part}. That is ${percent}%.` },
        { lines: [start, diff, `${d} ÷ ${old} = ${part}`, `${part} = ${round(part * 10)}%`], a: 3, why: `Multiply by 100% to get a percent, not by 10%. ${part} × 100% = ${percent}%.` },
      ], byNew = d / now;
      if (Number.isInteger(byNew * 100)) wrong.push({ lines: [start, diff, `${d} ÷ ${now} = ${byNew}`, `The ${kind} is ${byNew * 100}%.`], a: 2, why: `Divide by the old price, where it started. ${d} ÷ ${old} = ${part}, so it is ${percent}%.` });
      return { kind: 'mistake', q: 'Which line has the mistake?', ...pick(wrong), how: changeHow(old, now), steps: changeSteps(old, now, 'price') };
    },
    () => {
      const p = pick([10, 20, 25, 50]), olds = [20, 30, 40, 50, 60, 80, 90, 120, 160, 200], fitting = olds.filter(n => n * p % 100 === 0);
      const item = (old: number, now: number): Tried => {
        const part = round((now - old) / old, 2), fits = part === p / 100 && now > old, exact = (now - old) / old === part;
        return {
          x: `$${old} to $${now}`, fits, why: now < old ? 'This price went down.' : `The change is $${now - old}. ${now - old} ÷ ${old} ${exact ? '=' : '≈'} ${part}, so it went up by ${exact ? '' : 'about '}${round(part * 100)}%.`,
          steps: now < old ? [{ say: 'This price went down. It does not fit.', line: `${now} − ${old} = <b>${neg(now - old)}</b>` }] : [
            { say: `$${old} to $${now}: find the change.`, line: `${now} − ${old} = <b>${now - old}</b>` },
            { say: `Divide it by the old price. That is ${exact ? '' : 'about '}${round(part * 100)}%, so it ${fits ? 'fits' : 'does not fit'}.`, line: `${now - old} ÷ ${old} ${exact ? '=' : '≈'} <b>${part}</b>` },
          ],
        };
      };
      return tapAll(`Which prices went up by ${p}%?`, `Divide each change by the old price. It has to be ${p / 100}.`, mixed(
        () => { const old = pick(fitting); return item(old, old + old * p / 100); },
        () => { const old = pick(olds), high = pick(fitting); return pick([() => item(old, old + p), () => item(high + high * p / 100, high), () => item(high - high * p / 100, high)])(); }, 4,
      ));
    },
  ],
  pmult: [
    () => {
      const old = pick([20, 40, 60, 80, 120, 140, 160, 180, 200, 300, 400]), p = pick([5, 10, 15, 20, 25, 30, 40]), up = pick([true, false]), all = up ? 100 + p : 100 - p, off = old * p / 100;
      return {
        q: `What is $${old} after a ${p}% ${up ? 'increase' : 'discount'}?`, a: old * all / 100, pre: '$',
        miss: slips(old * all / 100, [[off, `That is only the ${p}%. Now ${up ? 'add it to' : 'take it away from'} the $${old}.`], [up ? old - off : old + off, up ? 'An increase makes the price bigger.' : 'A discount makes the price smaller.'], [up ? old + p : old - p, `${p}% is not $${p}. Find ${p}% of $${old} first.`]]),
        tip: `The whole price is 100%. ${up ? 'Add' : 'Take away'} ${p}%, write that as a decimal, and multiply.`, how: `100% ${up ? '+' : '−'} ${p}% = ${all}%, and ${all}% is ${all / 100}. So ${old} × ${all / 100} = $${old * all / 100}.`,
        steps: [...multiplierSteps(p, up), { say: `Multiply the old price by ${all / 100}. That gives the new price in one step.`, line: `${old} × ${all / 100} = <b>$${old * all / 100}</b>` }],
      };
    },
    () => {
      const old = pick([20, 40, 60, 80, 120, 150, 250]), p = pick([3, 4, 5, 8, 15, 20, 30]), up = pick([true, false]), all = (up ? 100 + p : 100 - p) / 100, sign = up ? '+' : '−', slip = up ? 1 + (p < 10 ? p / 10 : p / 1000) : 1 - (p < 10 ? p / 10 : p / 1000);
      const [only, shifted, flat, right] = [`${old} × ${p / 100}`, `${old} × ${round(slip)}`, `${old} ${sign} ${p}`, `${old} × ${all}`];
      return {
        q: `A $${old} jacket ${up ? `gets ${p}% more expensive` : `is ${p}% off`}. Which of these gives the new price?`, ...one(right, [only, shifted, flat]),
        no: { [only]: `That gives only the ${p}%, not the whole new price.`, [shifted]: `${p}% as a decimal is ${p / 100}. ${up ? 'Add it to' : 'Take it away from'} 1.`, [flat]: `${p}% is not $${p}. It is ${p} out of every 100.` },
        tip: `The old price is 100%. What percent is the new one?`, how: `The new price is 100% ${sign} ${p}% = ${round(100 * all)}% of the old one. That is ${old} × ${all}.`,
        steps: [...multiplierSteps(p, up), { say: `Multiply the old price by ${all}.`, line: `<b>${old} × ${all}</b>` }],
      };
    },
    () => {
      const p = pick([10, 20, 25, 30, 40, 50]), up = pick([true, false]), all = (up ? 100 + p : 100 - p) / 100, old = pick([20, 40, 50, 60, 80, 90, 120, 150, 200].filter(n => Number.isInteger(n * all))), now = round(old * all);
      return {
        q: `After a ${p}% ${up ? 'increase' : 'discount'}, a ticket costs $${now}. What did it cost before?`, a: old, pre: '$',
        miss: slips(old, [[round(up ? now * (1 - p / 100) : now * (1 + p / 100)), `The ${p}% is a part of the old price, not of $${now}. Divide $${now} by ${all}.`], [round(now * all), `That ${up ? 'adds' : 'takes off'} ${p}% again. Go backward: divide by ${all}.`], [up ? now - p : now + p, `${p}% is not $${p}. It is ${p} out of every 100.`]]),
        tip: `What percent of the old price is $${now}? Write it as a decimal.`, how: `$${now} is ${round(100 * all)}% of the old price. So the old price is ${now} ÷ ${all} = $${old}.`,
        steps: [...multiplierSteps(p, up), { say: `The old price times ${all} is the new price.`, line: `<u>? × ${all}</u> = <u>${now}</u>` }, { say: `To undo ×, divide by ${all}.`, line: `<b>?</b> = <u><b>${now} ÷ ${all}</b></u>` }, { say: `That is the old price.`, line: `? = <b>$${old}</b>` }],
      };
    },
    () => {
      const old = pick([100, 200, 300, 400, 500]), p = pick([10, 20, 30, 50]), up = pick([true, false]), first = up ? 100 + p : 100 - p, then = 200 - first, mid = old * first / 100, end = mid * then / 100;
      return {
        q: `A $${old} ticket goes ${up ? 'up' : 'down'} by ${p}%. Then the new price goes ${up ? 'down' : 'up'} by ${p}%. What does it cost at the end?`, a: end, pre: '$',
        miss: [[old, `The second ${p}% is a part of the new price, $${mid}. So it is not the same amount as the first one.`], [mid, `That is after the first change. Now change $${mid} by ${p}% too.`]],
        tip: `Do one change after the other. First find the price after the ${up ? 'increase' : 'decrease'}.`, how: `${old} × ${first / 100} = $${mid}, and ${mid} × ${then / 100} = $${end}.`,
        steps: [
          ...multiplierSteps(p, up), { say: 'Multiply the old price by it. That is the price after the first change.', line: `${old} × ${first / 100} = <b>$${mid}</b>` },
          { say: `Now $${mid} is the whole price, so it is 100%. ${up ? `Take ${p}% off.` : `Add ${p}% to it.`}`, line: `100% ${up ? '−' : '+'} ${p}% = <b>${then}%</b>` }, { say: `${then}% is ${then} out of 100.`, line: `${then}% = <b>${then / 100}</b>` },
          { say: `Multiply $${mid} by it. That is the price at the end.`, line: `${mid} × ${then / 100} = <b>$${end}</b>` },
        ],
      };
    },
    () => {
      const old = pick([40, 60, 80, 120, 160, 200]), small = pick([true, false]), p = small ? 5 : pick([10, 20, 30, 40]), up = small || pick([true, false]), all = up ? 100 + p : 100 - p, now = old * all / 100, money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
      const start = `A $${old} coat ${up ? `gets ${p}% more expensive` : `is ${p}% off`}.`, rest = `100% ${up ? '+' : '−'} ${p}% = ${all}%`;
      const { lines, a, why }: Wrong = pick([
        small ? { lines: [start, rest, '105% = 1.5', `${old} × 1.5 = $${old * 1.5}`], a: 2, why: `105% is 105 out of 100. That is 1.05, and ${old} × 1.05 = $${now}.` }
          : { lines: [start, rest, `${all}% = ${all / 100}`, `${old} ${up ? '+' : '−'} ${all / 100} = ${money(up ? old + all / 100 : old - all / 100)}`], a: 3, why: `${all}% of the price means times ${all / 100}. ${old} × ${all / 100} = $${now}.` },
        { lines: [start, `${p}% = ${p / 100}`, `${old} × ${p / 100} = $${old * p / 100}`, `The new price is $${old * p / 100}.`], a: 3, why: `$${old * p / 100} is only the ${p}%. ${up ? 'Add it to' : 'Take it away from'} $${old}. The new price is $${now}.` },
      ]);
      return {
        kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `${all}% is ${all / 100}, and ${old} × ${all / 100} = $${now}.`,
        steps: [...multiplierSteps(p, up), { say: `Multiply the old price by ${all / 100}.`, line: `${old} × ${all / 100} = <b>$${now}</b>` }],
      };
    },
  ],
  interest: [
    () => {
      const { money, rate, years, year, all } = loan();
      return {
        q: `How much simple interest does $${money} earn at ${rate}% a year for ${years} years?`, a: all, pre: '$',
        miss: [[money * rate * years, `${rate}% is ${rate / 100}, not ${rate}.`], [year, `That is for one year. Multiply it by ${years}, for ${years} years.`], [money + all, 'That is all the money at the end. This one asks only for the interest.']],
        tip: `First find ${rate}% of $${money}. That is the interest for one year.`, how: `One year: ${money} × ${rate / 100} = $${year}. Then ${years} years: ${year} × ${years} = $${all}.`, steps: interestSteps(money, rate, years),
      };
    },
    () => {
      const { money, rate, years, year, all } = loan();
      return {
        q: `You put $${money} in the bank. It earns ${rate}% simple interest a year. How much money is there after ${years} years?`, a: money + all, pre: '$',
        miss: [[all, `That is only the interest. The $${money} is still there too, so add it.`], [money + year, `That is after one year. The interest comes ${years} times.`]],
        tip: `First find the interest for one year: ${rate}% of $${money}.`, how: `One year earns ${money} × ${rate / 100} = $${year}, so ${years} years earn $${all}. With the $${money}, that is $${c(money + all)}.`,
        steps: [...interestSteps(money, rate, years), { say: `The $${money} is still there. Add the interest to it.`, line: `${money} + ${all} = <b>$${c(money + all)}</b>` }],
      };
    },
    () => {
      const { money, rate, years, year, all } = loan();
      return pick([{
        q: `$${money} earns $${all} of simple interest in ${years} years. What is the yearly rate?`, a: rate, unit: '%',
        miss: [[rate * years, `That is the percent for all ${years} years together. Divide by ${years}.`], [rate / 100, 'Now multiply by 100% to get a percent.']],
        tip: `First find the interest for one year: $${all} ÷ ${years}.`, how: `One year earns ${all} ÷ ${years} = $${year}. ${year} ÷ ${money} = ${rate / 100}, and that is ${rate}%.`,
        steps: [
          { say: `Every year earns the same. So share the $${all} between ${years} years.`, line: `${all} ÷ ${years} = <b>$${year}</b>` },
          { say: `Which part of the $${money} is that? Divide.`, line: `${year} ÷ ${money} = <b>${rate / 100}</b>` },
          { say: 'Multiply by 100% to write it as a percent.', line: `${rate / 100} × 100% = <b>${rate}%</b>` },
        ],
      }, {
        q: `$${money} earns ${rate}% simple interest a year. After how many years is the interest $${all}?`, a: years, unit: 'years',
        miss: slips(years, [[round(all / rate), `You divided by the rate, ${rate}. Divide by the interest for one year, $${year}.`], [year, `That is how many dollars one year earns. How many times does it go into $${all}?`]]),
        tip: `First find the interest for one year: ${rate}% of $${money}.`, how: `One year earns ${money} × ${rate / 100} = $${year}, and ${all} ÷ ${year} = ${years}.`,
        steps: [...interestSteps(money, rate, years).slice(0, 2), { say: `Every year adds $${year}. How many times does it go into $${all}?`, line: `${all} ÷ ${year} = <b>${years} years</b>` }],
      }]);
    },
    () => {
      const { money, rate, year } = find(loan, l => l.year % 4 === 0), months = pick([3, 6, 9, 18]), part = months / 12;
      return {
        q: `$${money} earns ${rate}% simple interest a year. How much interest does it earn in ${months} months?`, a: year * part, pre: '$',
        miss: [[year * months, `The rate is for a year, not for a month. ${months} months are ${part} years.`], [year, `That is for a whole year. ${months} months are ${part} years.`]],
        tip: `A year has 12 months. How many years are ${months} months?`, how: `One year earns ${money} × ${rate / 100} = $${year}. ${months} months are ${months} ÷ 12 = ${part} years, and ${year} × ${part} = $${year * part}.`,
        steps: [...interestSteps(money, rate, 1).slice(0, 2), { say: 'The rate is for a year, so write the months as years. A year has 12 months.', line: `${months} ÷ 12 = <b>${part}</b>` }, { say: `Multiply the interest for one year by ${part} years.`, line: `${year} × ${part} = <b>$${year * part}</b>` }],
      };
    },
    () => {
      const { money, rate, years, year, all } = loan(), start = `$${money} at ${rate}% a year, for ${years} years`, tenth = rate / 10;
      const { lines, a, why }: Wrong = pick([
        { lines: [start, `${rate}% = ${tenth}`, `${money} × ${tenth} = $${money * rate / 10}`, `${money * rate / 10} × ${years} = $${money * rate / 10 * years}`], a: 1, why: `${rate}% is ${rate} out of 100. That is ${rate / 100}, not ${tenth}.` },
        { lines: [start, `${rate}% = ${rate / 100}`, `${money} × ${rate / 100} = $${year}`, `${year} + ${years} = $${year + years}`], a: 3, why: `The $${year} comes again every year. So multiply by ${years}: ${year} × ${years} = $${all}.` },
        { lines: [start, `${rate}% = ${rate / 100}`, `${money} × ${rate / 100} = $${year}`, `The interest is $${year}.`], a: 3, why: `$${year} is for one year only. ${years} years earn ${year} × ${years} = $${all}.` },
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake in the simple interest?', lines, a, why, how: `${money} × ${rate / 100} = $${year} a year, and ${year} × ${years} = $${all}.`, steps: interestSteps(money, rate, years) };
    },
  ],
  circ: [
    () => {
      const r = aRadius(), across = pick([true, false]);
      return {
        q: `A circle has ${across ? `diameter ${2 * r}` : `radius ${r}`}. Its circumference is ? π`, a: 2 * r, unit: 'π',
        miss: circSlips(r, across), tip: circTip(across), how: circHow(r, across), steps: circSteps(r, across),
      };
    },
    () => {
      const r = aRadius(), across = pick([true, false]);
      return {
        q: 'The circumference of this circle is ? π', pic: circle(across ? 2 * r : r, across), a: 2 * r, unit: 'π',
        miss: circSlips(r, across), tip: circTip(across), how: circHow(r, across), steps: circSteps(r, across),
      };
    },
    () => {
      const r = rnd(3, 15);
      return {
        q: `The circumference of a circle is ${2 * r}π. What is its radius?`, a: r,
        miss: [[2 * r, 'That is the diameter. The radius is half of it.'], [4 * r, `Go backward: the circumference is 2 × π × the radius. So divide ${2 * r} by 2.`]],
        tip: 'The circumference is π × the diameter. So first find the diameter.', how: `${2 * r}π is π × the diameter, so the diameter is ${2 * r}. The radius is half of it: ${2 * r} ÷ 2 = ${r}.`,
        steps: [
          { say: `The circumference is π × the diameter. Here it is π × ${2 * r}, so the diameter is ${2 * r}.`, line: `π × <b>${2 * r}</b> = ${2 * r}π` },
          { say: 'The radius is half of the diameter.', line: `${2 * r} ÷ 2 = <b>${r}</b>` },
        ],
      };
    },
    () => {
      const [thing, ask, unit, across, sizes] = pick<[string, string, string, boolean, number[]]>([
        ['A bicycle wheel has a diameter of', 'How far does it roll in one full turn?', 'cm', true, [50, 60, 70]],
        ['A round pond has a radius of', 'How long is one walk around its edge?', 'm', false, [5, 10, 15, 20, 25]],
        ['A round tablecloth has a diameter of', 'How long is the ribbon that goes around its edge?', 'm', true, [2, 3]],
        ['A round running path has a radius of', 'How long is one lap?', 'm', false, [30, 40, 50]],
      ]), size = pick(sizes), r = across ? size / 2 : size, a = pi(2 * r);
      return {
        q: `${thing} ${size} ${unit}. ${ask} Use 3.14 for π.`, a, unit,
        miss: slips(a, [[pi(r * r), 'That is for the area. This one asks for the distance around.'], across ? [pi(4 * r), `${size} is already the whole way across. Do not double it.`] : [pi(r), 'Use the whole way across. The diameter is twice the radius.'], ...across ? [] : [[pi(4 * r), `Double the radius one time only: 2 × ${r}.`]] satisfies Slip[]]),
        tip: circTip(across), how: `${across ? '' : `The diameter is 2 × ${r} = ${2 * r}. `}3.14 × ${2 * r} = ${a}.`,
        steps: [
          ...across ? [] : [{ say: 'First find the diameter, all the way across. It is twice the radius.', line: `2 × ${r} = <b>${2 * r}</b>` }],
          { say: `The distance around is π × the diameter. Use 3.14 for π.`, line: `3.14 × ${2 * r} = <b>${a} ${unit}</b>` },
        ],
      };
    },
    () => {
      const r = pick([3, 5, 6, 7, 8, 9, 10]), across = pick([true, false, false]), start = `A circle has ${across ? `diameter ${2 * r}` : `radius ${r}`}.`;
      const { lines, a, why }: Wrong = across
        ? { lines: [start, `The circumference is 2 × π × ${2 * r}.`, `That is ${4 * r}π.`], a: 1, why: `${2 * r} is the diameter, and 2 × π goes with the radius. It is 2 × π × ${r} = ${2 * r}π.` }
        : pick([
          { lines: [start, `The circumference is π × ${X(r, 2)}.`, `That is ${r * r}π.`], a: 1, why: `π × radius² is the area. The distance around is 2 × π × ${r} = ${2 * r}π.` },
          { lines: [start, `The circumference is 2 × π × ${r}.`, `That is ${r + 2}π.`], a: 2, why: `Multiply 2 and ${r}. Do not add them. 2 × ${r} = ${2 * r}, so it is ${2 * r}π.` },
        ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: circHow(r, across), steps: circSteps(r, across) };
    },
  ],
  acirc: [
    () => {
      const r = rnd(2, 12), across = pick([true, false]);
      return {
        q: `A circle has ${across ? `diameter ${2 * r}` : `radius ${r}`}. Its area is ? π`, a: r * r, unit: 'π',
        miss: acircSlips(r, across), tip: acircTip(r, across), how: acircHow(r, across), steps: acircSteps(r, across),
      };
    },
    () => {
      const r = rnd(3, 12), across = pick([true, true, false]);
      return {
        q: 'The area of this circle is ? π', pic: circle(across ? 2 * r : r, across), a: r * r, unit: 'π',
        miss: acircSlips(r, across), tip: acircTip(r, across), how: acircHow(r, across), steps: acircSteps(r, across),
      };
    },
    () => {
      const r = rnd(3, 12), all = r * r;
      return {
        q: `The area of a circle is ${all}π. What is its radius?`, a: r,
        miss: slips(r, [[all / 2, `That is half of ${all}. Which number times itself makes ${all}?`], [2 * r, 'That is the diameter. The radius is half of it.'], [all, `That is the radius times itself. Which number times itself makes ${all}?`]]),
        tip: `The area is π × radius². So radius² is ${all}.`, how: `${r} × ${r} = ${all}, so the radius is ${r}.`,
        steps: [
          { say: `The area is π × radius². So the radius times itself is ${all}.`, line: `<u>?</u> × <u>?</u> = ${all}` },
          { say: `Which number times itself makes ${all}? It is ${r}. That is the radius.`, line: `<b>${r}</b> × <b>${r}</b> = ${all}` },
        ],
      };
    },
    () => {
      const [thing, ask, across, sizes] = pick<[string, string, boolean, number[]]>([
        ['A sprinkler waters a circle with a radius of', 'How big is the wet area?', false, [2, 3, 5, 10]],
        ['A round rug has a diameter of', 'What is its area?', true, [2, 4, 6]],
        ['A round pond has a diameter of', 'How big is its surface?', true, [10, 20, 40]],
        ['A lamp lights a circle with a radius of', 'How big is the bright area?', false, [2, 3, 4, 5]],
      ]), size = pick(sizes), r = across ? size / 2 : size, a = pi(r * r);
      return {
        q: `${thing} ${size} m. ${ask} Use 3.14 for π.`, a, unit: 'm²',
        miss: slips(a, [[pi(2 * r), 'That is the distance around. For the area, multiply the radius by itself first.'], [pi(4 * r * r), across ? `That uses the diameter. The radius is half of ${size}.` : `Do not double the radius. It is ${r} × ${r}.`]]),
        tip: acircTip(r, across), how: `${across ? `The radius is half of ${size}, so it is ${r}. ` : ''}${X(r, 2)} = ${r * r}, and 3.14 × ${r * r} = ${a}.`,
        steps: [
          ...across ? [halfAcross(r)] : [], { say: `The area is π × radius². The radius is ${r}, and we use 3.14 for π.`, line: `area = 3.14 × <u>${X(r, 2)}</u>` },
          { say: `${X(r, 2)} is ${r} × ${r}. That is ${r * r}.`, line: `area = <u>3.14 × <b>${r * r}</b></u>` }, { say: `Multiply. The area is in square meters.`, line: `area = <b>${a} m²</b>` },
        ],
      };
    },
    () => {
      const r = rnd(3, 12), across = pick([true, false, false]), start = `A circle has ${across ? `diameter ${2 * r}` : `radius ${r}`}.`;
      const { lines, a, why }: Wrong = across
        ? { lines: [start, `The area is π × ${X(2 * r, 2)}.`, `${X(2 * r, 2)} = ${4 * r * r}`, `So the area is ${4 * r * r}π.`], a: 1, why: `${2 * r} is the diameter. The radius is half of it, so it is π × ${X(r, 2)} = ${r * r}π.` }
        : pick([
          { lines: [start, `The area is π × ${X(r, 2)}.`, `${X(r, 2)} = ${2 * r}`, `So the area is ${2 * r}π.`], a: 2, why: `${X(r, 2)} is ${r} × ${r}, not ${r} × 2. That is ${r * r}, so the area is ${r * r}π.` },
          { lines: [start, `The area is 2 × π × ${r}.`, `So the area is ${2 * r}π.`], a: 1, why: `2 × π × ${r} is the distance around. The area is π × ${X(r, 2)} = ${r * r}π.` },
        ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: acircHow(r, across), steps: acircSteps(r, across) };
    },
  ],
  scale: [
    () => {
      const times = rnd(2, 6), area = find(() => rnd(2, 12), n => n !== times && 2 * n !== times);
      return {
        q: `A shape has area ${area}. Every side is made ${times} times as long. What is the new area?`, a: area * times * times,
        miss: scaleSlips(area, times), tip: scaleTip(times), how: scaleHow(area, times), steps: scaleSteps(area, times),
      };
    },
    () => {
      const times = rnd(2, 6), area = rnd(2, 9), more = times * times;
      return {
        q: `A shape has area ${area}. A bigger copy of it has area ${area * more}. How many times as long is each side?`, a: times,
        miss: slips(times, [[more, `That is how many times as big the area is. It grew in two directions, so which number times itself makes ${more}?`], [more / 2, `That is half of ${more}. Which number times itself makes ${more}?`]]),
        tip: `First find how many times as big the area is: ${area * more} ÷ ${area}.`, how: `${area * more} ÷ ${area} = ${more}, and ${times} × ${times} = ${more}. So each side is ${times} times as long.`,
        steps: [
          { say: 'First find how many times as big the area is.', line: `${area * more} ÷ ${area} = <b>${more}</b>` },
          { say: `The length and the width grew by the same number. That number times itself makes ${more}.`, line: `<u>?</u> × <u>?</u> = ${more}` },
          { say: `${times} times itself makes ${more}. So each side is ${times} times as long.`, line: `<b>${times}</b> × <b>${times}</b> = ${more}` },
        ],
      };
    },
    () => {
      const times = pick([2, 3, 4]), w = rnd(2, 6), h = find(() => rnd(2, 5), n => n !== w), area = w * h;
      return {
        q: 'The big rectangle is a bigger copy of the small one. What is its area?', pic: grown(w, h, times), a: area * times * times,
        miss: scaleSlips(area, times), tip: `How many times as long is the bottom? Compare ${w} and ${w * times}.`, how: `The bottom is ${w * times} ÷ ${w} = ${times} times as long. ${scaleHow(area, times)}`,
        steps: [{ say: 'Compare the two bottom sides. How many times as long did it get?', line: `${w * times} ÷ ${w} = <b>${times}</b>` }, ...scaleSteps(area, times)],
      };
    },
    () => {
      const times = pick([2, 3, 4]), [base, unit, tell] = pick<[number[], string, (n: number) => string]>([
        [[15, 20, 25, 30], '$', n => `A small carpet costs $${n}. A big one is made of the same material. It is ${times} times as long and ${times} times as wide. What does it cost?`],
        [[2, 3, 5], 'm²', n => `A flag needs ${n} m² of cloth. How much cloth does a flag need that is ${times} times as long and ${times} times as wide?`],
        [[5, 6, 8, 10], 'minutes', n => `It takes ${n} minutes to mow a small lawn. Another lawn is ${times} times as long and ${times} times as wide. How long does it take at the same speed?`],
        [[2, 3, 4], 'cans', n => `It takes ${n} cans of paint to paint a small wall. Another wall is ${times} times as long and ${times} times as high. How many cans does it take?`],
      ]), n = pick(base), pre = unit === '$' ? unit : '';
      return {
        q: tell(n), a: n * times * times, ...pre ? { pre } : { unit },
        miss: scaleSlips(n, times), tip: scaleTip(times), how: scaleHow(n, times, pre), steps: scaleSteps(n, times, pre ? '' : ` ${unit}`, pre),
      };
    },
    () => {
      const times = rnd(3, 6), area = rnd(2, 9), more = times * times, start = `A shape has area ${area}. Its sides get ${times} times as long.`;
      const { lines, a, why }: Wrong = pick([
        { lines: [start, `The area gets ${times} times as big.`, `${area} × ${times} = ${area * times}`], a: 1, why: `It gets ${times} times as long and ${times} times as wide. So the area gets ${times} × ${times} = ${more} times as big.` },
        { lines: [start, `The area gets ${times} × 2 = ${2 * times} times as big.`, `${area} × ${2 * times} = ${area * 2 * times}`], a: 1, why: `Multiply by ${times} for the length and by ${times} for the width. That is ${times} × ${times} = ${more}, not ${times} × 2.` },
        { lines: [start, `${times} × ${times} = ${more}`, `${area} + ${more} = ${area + more}`], a: 2, why: `The new area is ${more} times as big. So multiply: ${area} × ${more} = ${area * more}.` },
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: scaleHow(area, times), steps: scaleSteps(area, times) };
    },
  ],
  suppl: [
    () => {
      const a = rnd(25, 155);
      return {
        q: `Two angles sit next to each other on a straight line. One is ${a}°. What is the other?`, a: 180 - a, unit: '°',
        miss: slips(180 - a, [[360 - a, 'That is for a full turn. A straight line is half of it.'], [90 - a, 'That is for a square corner. A straight line is 180°.'], [a, 'The two angles share the line. Together they make 180°.']]),
        tip: 'How many degrees is a straight line? Take the angle away from that.', how: `180 − ${a} = ${180 - a}.`, steps: restSteps(180, a),
      };
    },
    () => third(180, ...find((): [number, number] => [rnd(6, 20) * 5, rnd(30, 100)], ([a, b]) => a !== b && 180 - a - b >= 30)),
    () => xAngles(180),
    () => {
      const a = pick([35, 40, 48, 55, 62, 65, 70, 75, 105, 112, 120, 135]);
      return {
        q: `A side street meets a straight road. On one side it makes an angle of ${a}° with the road. What is the angle on the other side?`, a: 180 - a, unit: '°',
        miss: slips(180 - a, [[a, `The two sides are only equal when both are 90°. Here one is ${a}°.`], [90 - a, 'That is for a square corner. The road is straight, and that is 180°.'], [360 - a, 'That is for a full turn. The road is a straight line, and that is 180°.']]),
        tip: 'The road is a straight line. How many degrees is that?', how: `180 − ${a} = ${180 - a}.`, steps: restSteps(180, a),
      };
    },
    () => pairMistake(180, a => `Two angles make a straight line. One is ${a}°.`),
    () => anglePairs(180, 'supplementary'),
  ],
  vert: [
    () => {
      const a = find(() => rnd(20, 160), n => n !== 45 && n !== 90 && n !== 135);
      return {
        q: `Two lines cross, and one angle is ${a}°. What is the angle directly across from it?`, a, unit: '°',
        miss: slips(a, [[180 - a, 'That is the angle next to it. This one is across from it.'], [90 - a, 'That is for a square corner. An angle across is the same size.'], [360 - a, 'That is all the rest of the full turn. An angle across is the same size.']]),
        tip: 'The same two lines make both angles.', how: `Angles across from each other are equal, so it is ${a}° too.`, steps: acrossSteps(a),
      };
    },
    () => {
      const sizes = threeAngles(), at = rnd(0, 2), other = (at + pick([1, 2])) % 3, a = sizes[at], b = sizes[other], names: (Html | undefined)[] = Array.from({ length: 6 }, () => undefined), up = pick([0, 3]);
      names[at + up] = '?'; names[(at + up + 3) % 6] = `${a}°`; names[other + pick([0, 3])] = `${b}°`;
      return {
        q: 'Three lines cross in one point. How big is the angle with the question mark?', pic: threeLines(sizes, names, pick([0, 12, 25])), a, unit: '°',
        miss: [[b, 'That angle is not across from it. Find the one on the other side of the point.'], [180 - a - b, `That is the third angle on a straight line with ${a}° and ${b}°. This one is across from the ${a}°.`], [180 - a, 'Angles across from each other are equal. They do not have to make 180°.']],
        tip: 'Go through the point to the other side. Which angle is there?', how: `It is across from the ${a}° angle, so it is ${a}° too.`,
        steps: [{ say: `Follow the two sides of the angle through the point. They go on as the two sides of the ${a}° angle.` }, { say: 'Angles across from each other are equal.', line: `? = <b>${a}°</b>` }],
      };
    },
    () => {
      const times = pick([true, false]), n = times ? rnd(2, 5) : 5 * rnd(1, 6), a = times ? find(() => 5 * rnd(3, 30), m => n * m > 25 && n * m < 155 && n * m !== 90) : 5 * rnd(6, 20), all = times ? n * a : a + n, text = times ? `${n}${x}` : `${x} + ${n}°`, top = pick([true, false]);
      return {
        q: `What is ${x}?`, pic: crossing(top ? 180 - all : all, top ? [undefined, text, undefined, `${all}°`] : [text, undefined, `${all}°`]), a, unit: '°',
        miss: slips(a, times ? [[all, `That is the whole angle, ${text}. Now divide by ${n}.`], [round((180 - all) / n), 'These angles are across from each other, so they are equal. They do not make 180° together.'], [all - n, `${text} means ${n} times ${x}. Divide by ${n}.`]]
          : [[all, `That is the whole angle, ${text}. Now take ${n} away.`], [180 - all - n, 'These angles are across from each other, so they are equal. They do not make 180° together.'], [all + n, `${x} is smaller than ${all}. Take ${n} away.`]]),
        tip: `The two angles are across from each other. So ${text} is the same as ${all}°.`, how: `${text} = ${all}°, because they are across from each other. So ${x} = ${times ? `${all} ÷ ${n}` : `${all} − ${n}`} = ${a}.`,
        steps: [
          { say: 'The two angles are across from each other, so they are equal.', line: times ? `<u>${n}${x}</u> = <u>${all}</u>` : `${x} <u>+ ${n}</u> = <u>${all}</u>` },
          times ? { say: `Divide both sides by ${n} to get ${x} alone.`, line: `<b>${x}</b> = <u><b>${all} ÷ ${n}</b></u>` } : { say: `Take ${n} away from both sides to get ${x} alone.`, line: `${x} = <u><b>${all} − ${n}</b></u>` },
          { say: `So ${x} is ${a}°.`, line: `${x} = <b>${a}°</b>` },
        ],
      };
    },
    () => {
      const names = 'abcdef'.split(''), item = (p: number, q: number): Tried => {
        const [a, b] = [Math.min(p, q), Math.max(p, q)].map(n => i(names[n])), gap = Math.abs(p - q), fits = gap === 3, near = gap === 1 || gap === 5;
        return { x: `${a} and ${b}`, fits, why: fits ? `${a} and ${b} are across from each other.` : near ? `${a} and ${b} are next to each other, not across.` : `One angle is between ${a} and ${b}. They are not across from each other.`, steps: [{ say: fits ? 'They are across from each other, so they are equal.' : near ? 'They are next to each other, not across.' : 'There is only one angle between them on one side. Across means two on each side.', line: `${a} ${fits ? '=' : '≠'} ${b}` }] };
      };
      return { ...tapAll('Three lines cross in one point. Which angles are equal?', 'Two angles are equal when they are directly across from each other. Then there are two other angles between them on each side.', mixed(
        () => { const n = rnd(0, 2); return item(n, n + 3); }, () => { const n = rnd(0, 5); return item(n, (n + pick([1, 2])) % 6); },
      )), pic: threeLines(threeAngles(), names.map(i), pick([0, 12, 25])) };
    },
    () => {
      const a = find(() => rnd(25, 80), n => n !== 45), start = `Two lines cross. One angle is ${a}°.`;
      const { lines, a: at, why }: Wrong = pick([
        { lines: [start, 'The angle across and this one make 180°.', `180 − ${a} = ${180 - a}`, `The angle across is ${180 - a}°.`], a: 1, why: `Neighbors make 180°. Angles across from each other are equal, so it is ${a}°.` },
        { lines: [start, `The angle across is ${a}° too.`, 'The angle next to it and this one make 90°.', `90 − ${a} = ${90 - a}`], a: 2, why: `Neighbors make a straight line, and that is 180°. 180 − ${a} = ${180 - a}.` },
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: at, why, how: `Angles across from each other are equal: ${a}°. Neighbors make 180°: 180 − ${a} = ${180 - a}.`, steps: acrossSteps(a) };
    },
  ],
  prob: [
    () => {
      const [r, b, g] = find(() => [rnd(2, 8), rnd(2, 8), rnd(2, 5)], ([r, b, g]) => 2 * r !== b + g), all = r + b + g;
      return {
        q: `A bag has ${r} red, ${b} blue and ${g} green marbles. What is the chance of picking red?`, ...fr(r, all),
        miss: [[r / (b + g), 'The bottom counts all the marbles, the red ones too.'], [r, 'That is how many are red. Put it over all the marbles.'], [1 / 3, 'There are three colors, but not the same number of each.']],
        tip: 'Count the red marbles for the top. Count all the marbles for the bottom.', how: `There are ${r} + ${b} + ${g} = ${all} marbles, and ${r} are red. That is ${F(r, all)}${gcd(r, all) > 1 ? ` = ${fr(r, all).show}` : ''}.`,
        steps: [{ say: 'Count everything that can happen. Every marble can come out, so count them all.', line: `${r} + ${b} + ${g} = <b>${all}</b>` }, ...outOf(r, all, `${r} of the ${all} marbles are red. Put the red ones on top and all of them below.`)],
      };
    },
    () => {
      const cards = pick([true, false]), [name, on] = pick(cards ? CARDS20 : DIE), all = cards ? 20 : 6, n = on.length;
      return {
        q: cards ? `You pick one of 20 cards, numbered 1 to 20, without looking. What is the chance that the number is ${name}?` : `You roll a die. What is the chance that you get ${name}?`, ...fr(n, all),
        miss: slips(n / all, [[n, `That is how many numbers fit. Put it over all ${all}.`], [n / (all - n), `The bottom counts all ${all} numbers, also the ones that fit.`], [1 / all, `That is the chance of one number. Count all the numbers that fit.`]]),
        tip: `Which of the numbers from 1 to ${all} fit? Count them for the top.`, how: `${listed(on)} ${n > 1 ? 'fit' : 'fits'}. That is ${n} of ${all}: ${F(n, all)}${gcd(n, all) > 1 ? ` = ${fr(n, all).show}` : ''}.`,
        steps: outOf(n, all, `${n > 1 ? `The numbers that fit are ${listed(on)}` : `Only ${on[0]} fits`}. That is ${n} of the ${all} numbers.`),
      };
    },
    () => {
      const [n, d] = pick([[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [3, 4], [2, 5], [3, 5]]), one = rnd(3, 8), all = d * one, red = n * one;
      return {
        q: `A bag has ${all} marbles. The chance of picking red is ${F(n, d)}. How many marbles are red?`, a: red, unit: 'marbles',
        miss: slips(red, [[all - red, 'That is how many are not red.'], [one, `That is ${F(1, d)} of them. You need ${n} of those parts.`], [n, `The fraction is in lowest terms. ${F(n, d)} of all ${all} marbles are red.`]]),
        tip: `${F(n, d)} of the ${all} marbles are red. First divide ${all} by ${d}.`, how: `${F(1, d)} of ${all} is ${all} ÷ ${d} = ${one}.${n > 1 ? ` ${F(n, d)} is ${n} times that: ${red}.` : ''}`,
        steps: [
          { say: `The chance is ${F(n, d)}, so ${F(n, d)} of all the marbles are red. Divide by ${d} to get ${F(1, d)} of them.`, line: `${all} ÷ ${d} = <b>${one}</b>` },
          ...n > 1 ? [{ say: `You need ${n} of these parts.`, line: `${one} × ${n} = <b>${red}</b>` }] : [],
        ],
      };
    },
    () => {
      const n = pick([1, 2, 3, 4]), want = fr(n, 6).show;
      const item = ([name, on]: [string, number[]]): Tried => ({ x: cap(name), fits: on.length === n, why: `${on.length > 1 ? `${listed(on)} fit, and that is` : `Only ${on[0]} fits, and that is`} ${on.length} of 6 numbers.`, steps: [{ say: `${cap(name)}: ${on.length > 1 ? `${listed(on)} fit` : `only ${on[0]} fits`}.`, line: on.length > 1 ? `${F(on.length, 6)} = <b>${fr(on.length, 6).show}</b>` : `<b>${F(1, 6)}</b>` }] });
      return tapAll(`You roll a die. Which of these have a chance of ${want}?`, `The die has 6 numbers. ${want} of them ${n > 1 ? 'are' : 'is'} ${n} ${n > 1 ? 'numbers' : 'number'}.`, mixed(() => item(pick(DIE.filter(([, on]) => on.length === n))), () => item(pick(DIE.filter(([, on]) => on.length !== n))), n === 4 ? 4 : rnd(4, 5)));
    },
    () => {
      const [r, b, g] = find(() => [rnd(2, 8), rnd(2, 8), rnd(2, 8)], ([r, b, g]) => 2 * r !== b + g && r !== b + g), all = r + b + g, start = `A bag has ${r} red, ${b} blue and ${g} green marbles.`, right = `There are ${r} + ${b} + ${g} = ${all} marbles, and ${r} are red. The chance is ${F(r, all)}.`;
      const { lines, a, why }: Wrong = pick([
        { lines: [start, `${b} + ${g} = ${b + g}`, `So ${b + g} marbles are not red.`, `The chance of red is ${F(r, b + g)}.`], a: 3, why: `The bottom has to count the red ones too. ${right}` },
        { lines: [start, 'There are 3 colors.', `The chance of red is ${F(1, 3)}.`], a: 2, why: `The colors do not have the same number of marbles. ${right}` },
        { lines: [start, `${r} + ${b} + ${g} = ${all}`, `The chance of red is ${F(all, r)}.`], a: 2, why: `A chance is never more than 1. The red ones go on top, and all of them go below: ${F(r, all)}.` },
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: right, steps: [{ say: 'Count all the marbles.', line: `${r} + ${b} + ${g} = <b>${all}</b>` }, ...outOf(r, all, `${r} of them are red.`)] };
    },
  ],
  comp: [
    () => {
      const p = 5 * find(() => rnd(1, 19), n => n !== 10), { is, ask, both } = pick(OPPOSITES);
      return {
        q: `${is} is ${p}%. ${ask}`, a: 100 - p, unit: '%', miss: [[p, 'That is the chance you know. This one asks for the opposite.']],
        tip: `${both} make 100% together.`, how: `${both} make 100% together, and 100% − ${p}% = ${100 - p}%.`,
        steps: [{ say: `One of the two has to happen. So ${both.toLowerCase()} make 100% together.`, line: `${p}% + ? = 100%` }, { say: 'Take away the chance you know.', line: `100% − ${p}% = <b>${100 - p}%</b>` }],
      };
    },
    () => {
      const { is, ask, both } = pick(OPPOSITES);
      if (pick([true, false])) {
        const p = find(() => rnd(1, 19) * 5 + pick([0, 0, 1, 3]), n => n !== 50), a = round(1 - p / 100);
        return {
          q: `${is} is ${p / 100}. ${ask}`, a,
          miss: slips(a, [[p / 100, 'That is the chance you know. This one asks for the opposite.'], [round(100 - p / 100), 'The chance is a decimal here, so all of it is 1. Take it away from 1, not from 100.'], [round(a + .1), `Check it: ${p / 100} and ${round(a + .1)} make more than 1.`]]),
          tip: `${both} make 1 together.`, how: `${both} make 1 together, and 1 − ${p / 100} = ${a}.`,
          steps: [{ say: 'The chance is a decimal. Then all the chances together make 1.', line: `${p / 100} + ? = 1` }, { say: 'Take away the chance you know.', line: `1 − ${p / 100} = <b>${a}</b>` }],
        };
      }
      const [n, d] = pick([[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 6], [5, 6], [3, 8], [5, 8], [3, 10], [7, 10]]);
      return {
        q: `${is} is ${F(n, d)}. ${ask}`, ...fr(d - n, d), miss: [[n / d, 'That is the chance you know. This one asks for the opposite.'], [d / n, `Do not flip the fraction. Take ${F(n, d)} away from 1.`]],
        tip: `${both} make 1 together. Write 1 as ${F(d, d)}.`, how: `1 is ${F(d, d)}, and ${F(d, d)} − ${F(n, d)} = ${F(d - n, d)}.`,
        steps: [
          { say: `${both} make 1 together. Take away the chance you know.`, line: `<u>1</u> − ${F(n, d)}` },
          { say: `Write 1 with the same bottom number. 1 is ${F(d, d)}.`, line: `= <u><b>${F(d, d)}</b> − ${F(n, d)}</u>` },
          { say: `Subtract the tops: ${d} − ${n} is ${d - n}.`, line: `= <b>${F(d - n, d)}</b>` },
        ],
      };
    },
    () => {
      const [a, b] = find(() => [5 * rnd(4, 12), 5 * rnd(2, 7)], ([a, b]) => a !== b && a + b < 95 && a + b !== 50), rest = 100 - a - b, q = pick([
        `A team wins with a chance of ${a}% and ties with a chance of ${b}%. What is the chance that it loses?`,
        `A traffic light is red with a chance of ${a}% and yellow with a chance of ${b}%. What is the chance that it is green?`,
        `Tomorrow is sunny with a chance of ${a}% and cloudy but dry with a chance of ${b}%. What is the chance of rain?`,
      ]);
      return {
        q, a: rest, unit: '%', miss: slips(rest, [[a + b, 'That is the chance of the two you know, together. Take it away from 100%.'], [100 - a, `Take away the ${b}% too.`], [100 - b, `Take away the ${a}% too.`]]),
        tip: 'One of the three has to happen. So all three make 100% together.', how: `${a}% + ${b}% = ${a + b}%, and 100% − ${a + b}% = ${rest}%.`,
        steps: [{ say: 'Add the two chances you know.', line: `${a}% + ${b}% = <b>${a + b}%</b>` }, { say: 'One of the three has to happen, so all three make 100%. Take the two away.', line: `100% − ${a + b}% = <b>${rest}%</b>` }],
      };
    },
    () => {
      const all = mixed(() => pick(PAIRS.filter(o => o.fits)), () => pick(PAIRS.filter(o => !o.fits)));
      return tapAll('In which pairs do the two chances always make 100% together?', 'One of the two has to happen, and never both. Then the chances make 100% together.', all);
    },
    () => {
      const { is, both, no } = pick(OPPOSITES), small = pick([true, false]), p = small ? rnd(2, 9) : 5 * pick([3, 5, 7, 9, 13, 15, 17]), d = p / 100, right = round(1 - d), start = `${is} is ${p}%.`;
      const { lines, a, why }: Wrong = small
        ? { lines: [start, `${p}% = 0.${p}`, `1 − 0.${p} = ${round(1 - p / 10)}`, `The chance ${no} is ${round(1 - p / 10)}.`], a: 1, why: `${p}% is ${p} out of 100. That is ${d}, so the answer is 1 − ${d} = ${right}.` }
        : { lines: [start, `${both} make 100% together.`, `100% − ${p}% = ${110 - p}%`, `The chance ${no} is ${110 - p}%.`], a: 2, why: `Check it: ${p}% + ${110 - p}% is 110%, not 100%. 100% − ${p}% is ${100 - p}%.` };
      return {
        kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `${both} make 100% together: 100% − ${p}% = ${100 - p}%.`,
        steps: [{ say: 'One of the two has to happen. So they make 100% together. Take away the chance you know.', line: `100% − ${p}% = <b>${100 - p}%</b>` }, ...small ? [{ say: 'As a decimal, that is out of 1.', line: `${100 - p}% = <b>${right}</b>` }] : []],
      };
    },
  ],
  indep: [
    () => {
      const { q, all, each } = bothEvents(), n = all.reduce((a, b) => a * b), sum = all.map(d => F(1, d));
      return {
        q, ...fr(1, n), miss: slips(1 / n, [[all.reduce((a, d) => a + 1 / d, 0), 'That adds the chances. You need a part of a part, so multiply.'], [1 / all.reduce((a, b) => a + b), 'Multiply the bottom numbers. Do not add them.']]),
        tip: 'Write the chance of each one as a fraction. Then multiply them.', how: `${cap(each.map(e => `${e.get} is ${F(1, e.all)}`).join(', and '))}. ${sum.join(' × ')} = ${F(1, n)}.`,
        steps: [
          ...each.map(e => ({ say: `${e.of}, and 1 of them is ${e.get}.${each.length > 1 ? '' : ' That is the same every time.'}`, line: `${e.get}: <b>${F(1, e.all)}</b>` })),
          { say: 'What comes first does not change what comes next. So take a part of a part: multiply.', line: `<u>${sum.join(' × ')}</u>` }, { say: 'Multiply the tops, and multiply the bottoms.', line: `= <b>${F(1, n)}</b>` },
        ],
      };
    },
    () => {
      const story = rnd(0, 2), p = 10 * rnd(4, 9), r = story ? 10 * find(() => rnd(3, 9), n => 10 * n !== p) : p, a = p * r / 100;
      return {
        q: [`A player makes ${p}% of all free throws. Each throw has the same chance. What is the chance that the next two both go in?`, `A house has two smoke alarms. In a fire, one works with a chance of ${p}%, and the other one with ${r}%. They do not change each other. What is the chance that both work?`, `One bus is on time with a chance of ${p}%. A train in another city is on time with a chance of ${r}%. What is the chance that both are on time?`][story],
        a, unit: '%', miss: slips(a, [[p + r, `That adds them.${p + r > 100 ? ' A chance is never more than 100%.' : ' But both together happen less often than one alone.'} Multiply.`], [p, 'That is the chance of one alone. Both have to happen, and that is less likely.'], [r, 'That is the chance of one alone. Both have to happen, and that is less likely.'], [(p + r) / 2, 'That is the average. Both together happen less often than one alone. Multiply.'], [p * r, `Write the percents as decimals first: ${p / 100} × ${r / 100}.`], [a / 100, 'That is the decimal. Multiply it by 100% to get a percent.']]),
        tip: `Write both chances as decimals. Then multiply them.`, how: `${p / 100} × ${r / 100} = ${round(a / 100)}, and that is ${a}%.`,
        steps: [
          ...p === r ? [{ say: `Write the chance as a decimal. It is the same both times.`, line: `${p}% = <b>${p / 100}</b>` }] : [{ say: 'Write the first chance as a decimal.', line: `${p}% = <b>${p / 100}</b>` }, { say: 'Write the second one as a decimal.', line: `${r}% = <b>${r / 100}</b>` }],
          { say: 'One does not change the other. So take a part of a part: multiply.', line: `${p / 100} × ${r / 100} = <b>${round(a / 100)}</b>` }, { say: 'Multiply by 100% to write it as a percent.', line: `${round(a / 100)} × 100% = <b>${a}%</b>` },
        ],
      };
    },
    () => {
      const [r, b] = find(() => [rnd(2, 6), rnd(2, 7)], ([r, b]) => r + b < 11 && gcd(r, b) === 1), n = r + b, part = F(r, n);
      return {
        q: `A bag has ${r} red and ${b} blue marbles. You pick one, put it back, and pick again. What is the chance of red both times?`, ...fr(r * r, n * n),
        miss: slips(r * r / n ** 2, [[r * (r - 1) / (n * (n - 1)), `The first marble goes back in. So the second time it is ${part} again.`], [2 * r / n, `That adds the two chances. You need a part of a part, so multiply.`], [r / n, 'That is the chance for one pick. Red has to come both times.']]),
        tip: `The marble goes back, so the chance of red is the same both times.`, how: `Red is ${part} each time. ${part} × ${part} = ${F(r * r, n * n)}.`,
        steps: [
          { say: 'Count all the marbles.', line: `${r} + ${b} = <b>${n}</b>` }, { say: `${r} of the ${n} are red. The marble goes back, so it is the same the second time.`, line: `red: <b>${part}</b>` },
          { say: 'Red has to come both times. So multiply.', line: `chance = <u>${part} × ${part}</u>` }, { say: `Multiply the tops, and multiply the bottoms.`, line: `chance = <b>${F(r * r, n * n)}</b>` },
        ],
      };
    },
    () => tapAll('Which of these pairs are independent? That means: the first one does not change the chance of the second one.', 'Ask yourself: is everything the same as before when the second one starts? Then the two are independent.', mixed(() => pick(TWICE.filter(o => o.fits)), () => pick(TWICE.filter(o => !o.fits)))),
    () => {
      const g = rnd(2, 5), half = F(1, 2), sixth = F(1, 6), start = `Flip a coin and roll a die. You want heads and a ${g}.`, product = `${half} × ${sixth} = ${F(1, 12)}`;
      const two: Stop[] = [{ say: 'A coin has 2 sides, and 1 of them is heads.', line: `heads: <b>${half}</b>` }, { say: `A die has 6 numbers, and 1 of them is a ${g}.`, line: `a ${g}: <b>${sixth}</b>` }, { say: 'Both have to happen. So multiply.', line: `<u>${half} × ${sixth}</u>` }, { say: 'Multiply the tops, and multiply the bottoms.', line: `= <b>${F(1, 12)}</b>` }];
      const n = rnd(3, 5), side = pick(['heads', 'tails']), last = 2 ** n, powers = Array.from({ length: n }, () => half).join(' × ');
      const { lines, a, why, how, steps }: Wrong & Pick<MistakeProblem, 'how' | 'steps'> = pick([
        { lines: [start, `Heads is ${half}, and a ${g} is ${sixth}.`, `${half} + ${sixth} = ${F(4, 6)}`, `The chance is ${F(4, 6)}.`], a: 2, why: `Both have to happen, and that is less likely than heads alone. So multiply: ${product}.`, how: product, steps: two },
        { lines: [start, `Heads is ${half}, and a ${g} is ${F(g, 6)}.`, `${half} × ${F(g, 6)} = ${F(g, 12)}`, `The chance is ${F(g, 12)}.`], a: 1, why: `Only one of the 6 numbers is a ${g}. So the chance of a ${g} is ${sixth}.`, how: product, steps: two },
        { lines: [`Flip a coin ${n} times. You want ${side} every time.`, `Each flip is ${side} with a chance of ${half}.`, `${half} × ${n} = ${F(n, 2)}`], a: 2, why: `A chance is never more than 1. Multiply one ${half} for each flip: ${powers} = ${F(1, last)}.`, how: `${powers} = ${F(1, last)}.`, steps: [{ say: `A coin has 2 sides, and 1 of them is ${side}. That is the same every time.`, line: `${side}: <b>${half}</b>` }, { say: `There are ${n} flips. So multiply ${n} of them.`, line: `<u>${powers}</u>` }, { say: 'Multiply the tops, and multiply the bottoms.', line: `= <b>${F(1, last)}</b>` }] },
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how, steps };
    },
  ],
  subneg: [
    () => {
      const q = rnd(2, 12), p = find(() => rnd(-9, 9), n => n !== 0 && n !== -q);
      return {
        q: `${neg(p)} − (−${q}) = ?`, a: p + q, miss: [[p - q, `That takes away ${q}. But taking away a negative number is the same as adding.`], [-p - q, 'The number is right. Check the sign.']],
        tip: `Write + ${q} in place of − (−${q}).`, how: `− (−${q}) turns into + ${q}, and ${neg(p)} + ${q} = ${neg(p + q)}.`, steps: minusSteps(p, q),
      };
    },
    () => {
      const b = rnd(2, 12), a = find(() => rnd(-8, 15), n => n !== 0 && n > -b), up = Math.abs(a), low = rnd(3, 20) * 5, top = rnd(4, 40) * 5;
      const [q, hi, lo, unit] = pick<[Html, number, number, string]>([
        [`In the morning it is −${b}°. At noon it is ${neg(a)}°. How many degrees warmer is it at noon?`, a, b, '°'],
        [`The top of a hill is at ${top} meters. The bottom of a lake is at −${low} meters. How many meters higher is the top of the hill?`, top, low, 'm'],
        [`A bird is ${up} meters above the water. That is a height of ${up}. A fish right below it is at a height of −${b}. How many meters apart are they?`, up, b, 'm'],
      ]), [, ...rest] = minusSteps(hi, lo, unit === 'm' ? ' m' : unit);
      return {
        q, a: hi + lo, unit, miss: slips(hi + lo, [[hi - lo, `The lower number is −${lo}, not ${lo}. So take away −${lo}.`], [lo - hi, `The lower number is −${lo}, not ${lo}. So take away −${lo}.`], [-hi - lo, 'The number is right. But this asks how far apart they are, and a distance is not negative.']]),
        tip: `Take the lower number away from the higher one: ${neg(hi)} − (−${lo}).`, how: `${neg(hi)} − (−${lo}) = ${neg(hi)} + ${lo} = ${hi + lo}.`,
        steps: [{ say: 'Take the lower number away from the higher one. Now two minus signs meet, and that is the same as adding.', line: `${neg(hi)} <u>− (−${lo})</u>` }, ...rest],
      };
    },
    () => {
      const [p, q] = find(() => [rnd(-9, 6), rnd(2, 9)], ([p, q]) => p !== 0 && p + q !== 0 && Math.abs(p + q) < 10), a = p + q;
      return {
        kind: 'place', q: `Where is ${neg(p)} − (−${q})?`, from: -10, to: 10, snap: 1, marks: [[-10, '−10'], [0, '0'], [10, '10']], every: 1, a, show: neg(a),
        miss: slips(a, [[p - q, 'That goes to the left. Taking away a negative number goes to the right.'], [-a, 'The distance from 0 is right. Check the side.'], [p, `That is ${neg(p)}, where you start.`]]),
        tip: `Start at ${neg(p)}. Does − (−${q}) go to the left or to the right?`, how: `− (−${q}) turns into + ${q}. From ${neg(p)}, go ${q} to the right: ${neg(a)}.`, steps: minusSteps(p, q),
      };
    },
    () => {
      const n = find(() => rnd(-6, 6), n => n !== 0), q = (p: (q: number) => number) => find(() => rnd(2, 9), q => p(q) !== 0);
      const added = (p: number, q: number): Tried => ({ x: `${neg(p)} − (−${q})`, fits: p + q === n, why: `− (−${q}) turns into + ${q}: ${neg(p)} + ${q} = ${neg(p + q)}.`, steps: [{ say: `− (−${q}) turns into + ${q}.`, line: `${neg(p)} + ${q} = <b>${neg(p + q)}</b>` }] });
      const taken = (p: number, q: number): Tried => ({ x: `${neg(p)} − ${q}`, fits: false, why: `This takes away ${q}, not −${q}: ${neg(p - q)}.`, steps: [{ say: `Only one minus sign here. This really takes away ${q}.`, line: `${neg(p)} − ${q} = <b>${neg(p - q)}</b>` }] });
      return tapAll(`Which of these are equal to ${neg(n)}?`, 'Taking away a negative number is the same as adding. So two minus signs that meet turn into a plus.', mixed(
        () => { const w = q(q => n - q); return added(n - w, w); },
        () => { if (pick([true, false])) { const w = q(q => n + q); return added(n + w, w); } const w = q(q => n - q); return taken(n - w, w); },
      ));
    },
    () => {
      const [p, q, r] = find(() => [rnd(2, 9), rnd(2, 9), rnd(2, 6)], ([p, q]) => p !== q), v = q - p, at = rnd(1, 2), slip = pick([-p - q, -v]), start = `−${p} − (−${q}) − ${r}`;
      return {
        kind: 'mistake', q: 'Which line has the mistake?',
        lines: at === 1 ? [start, `= −${p} − ${q} − ${r}`, `= −${p + q} − ${r}`, `= −${p + q + r}`] : [start, `= −${p} + ${q} − ${r}`, `= ${neg(slip)} − ${r}`, `= ${neg(slip - r)}`], a: at,
        why: at === 1 ? `Taking away −${q} is the same as adding ${q}. So − (−${q}) turns into + ${q}.` : `Start at −${p} and go up ${q}. That makes ${neg(v)}, not ${neg(slip)}.`,
        how: `−${p} + ${q} − ${r} = ${neg(v)} − ${r} = ${neg(v - r)}.`,
        steps: [
          { say: 'Two minus signs meet. Taking away a negative is the same as adding.', line: `−${p} <u>− (−${q})</u> − ${r}` },
          { say: `So − (−${q}) turns into + ${q}. Now go from left to right.`, line: `= <u>−${p} <b>+ ${q}</b></u> − ${r}` },
          { say: `Start at −${p} and go up ${q}.`, line: `= <u><b>${neg(v)}</b> − ${r}</u>` },
          { say: `Go down ${r} more.`, line: `= <b>${neg(v - r)}</b>` },
        ],
      };
    },
  ],
  addneg: [
    () => {
      const [p, q] = find(() => [rnd(2, 15), rnd(2, 15)], ([p, q]) => p !== q), [a, b] = pick([[-p, q], [p, -q]]), z = a + b, big = Math.abs(a) > Math.abs(b) ? a : b, cancel = 'One is positive and one is negative, so they pull in different directions. Subtract. Do not add.';
      return {
        q: `${neg(a)} + ${par(b)} = ?`, a: z, miss: [[-p - q, cancel], [p + q, cancel], [-z, `The number is right. Check the sign: ${neg(big)} is farther from 0.`]],
        tip: `First subtract ${Math.max(p, q)} − ${Math.min(p, q)}. Then choose the sign.`, how: `${Math.max(p, q)} − ${Math.min(p, q)} = ${Math.abs(z)}, and ${neg(big)} is farther from 0. So the answer is ${z < 0 ? 'negative' : 'positive'}: ${neg(z)}.`, steps: addSteps(a, b),
      };
    },
    () => {
      const [p, q] = find(() => [rnd(3, 15), rnd(2, 15)], ([p, q]) => p !== q), deep = Math.max(p, q), rise = Math.min(p, q);
      const [q1, a, b, unit, move] = pick<[Html, number, number, string, Html]>([
        [`In the morning it is −${p}°. By noon it gets ${q}° warmer. What is the temperature at noon?`, -p, q, '°', `It gets warmer, so add ${q}.`],
        [`In the evening it is ${p}°. In the night it gets ${q}° colder. What is the temperature then?`, p, -q, '°', `It gets colder, so the change is −${q}. Add it.`],
        [`You have −${p} points in a game. Then you win ${q} points. How many points do you have now?`, -p, q, 'points', `You win points, so add ${q}.`],
        [`A diver is at a height of −${deep} meters. The diver swims up ${rise} meters. At what height is the diver now?`, -deep, rise, 'm', `The diver goes up, so add ${rise}.`],
      ]), z = a + b;
      return {
        q: q1, a: z, unit, miss: [[-z, `The number is right. Check the sign: ${neg(Math.abs(a) > Math.abs(b) ? a : b)} is farther from 0.`], [-p - q, b > 0 ? 'That goes down. It has to go up from there.' : 'It started above 0, not below.'], [p + q, b > 0 ? 'It started below 0, not above.' : 'That goes up. It has to go down from there.']],
        tip: `Start at ${neg(a)}. Does it go up or down?`, how: `${neg(a)} + ${par(b)} = ${neg(z)}.`,
        steps: [{ say: `Start at ${neg(a)}. ${move}`, line: `${neg(a)} + ${par(b)}` }, ...addSteps(a, b, unit === '°' ? unit : ` ${unit}`)],
      };
    },
    () => {
      const [p, q] = find(() => [rnd(2, 9), rnd(2, 9)], ([p, q]) => p !== q), [a, b] = pick([[-p, q], [p, -q]]), z = a + b;
      return {
        kind: 'place', q: `Where is ${neg(a)} + ${par(b)}?`, from: -10, to: 10, snap: 1, marks: [[-10, '−10'], [0, '0'], [10, '10']], every: 1, a: z, show: neg(z),
        miss: slips(z, [[-z, 'The distance from 0 is right. Check the side.'], [a - b, `That goes the wrong way. Adding ${b > 0 ? 'a positive number goes to the right' : 'a negative number goes to the left'}.`], [a, `That is ${neg(a)}, where you start.`]]),
        tip: `Start at ${neg(a)}. Does + ${par(b)} go to the left or to the right?`, how: `Start at ${neg(a)} and go ${q} to the ${b > 0 ? 'right' : 'left'}. That is ${neg(z)}.`, steps: addSteps(a, b),
      };
    },
    () => {
      const item = (a: number, b: number): Tried => {
        const both = a < 0 && b < 0, big = Math.abs(a) > Math.abs(b) ? a : b, why = both ? 'Both are negative, so the answer is negative too' : `${neg(big)} is farther from 0, so the answer is ${big < 0 ? 'negative' : 'positive'}`;
        return { x: `${neg(a)} + ${par(b)}`, fits: a + b < 0, why: `${why}: ${neg(a + b)}.`, steps: [{ say: `${why}.`, line: `${neg(a)} + ${par(b)} = <b>${neg(a + b)}</b>` }] };
      };
      const two = () => find(() => [rnd(5, 15), rnd(2, 14)], ([big, small]) => big > small), turn = (a: number, b: number) => pick([true, false]) ? item(a, b) : item(b, a);
      return tapAll('Which of these are negative?', 'Look for the number that is farther from 0. The answer has its sign.', mixed(
        () => { const [big, small] = two(); return pick([true, true, false]) ? turn(-big, small) : item(-small, -big); },
        () => { const [big, small] = two(); return turn(big, -small); },
      ));
    },
    () => {
      const [p, q, r] = find(() => [rnd(4, 15), rnd(2, 9), rnd(2, 9)], ([p, q, r]) => p > q && p !== q + r), first = q - p, z = first + r, at = rnd(1, 2);
      const bad = at === 1 ? pick([-p - q, -first]) : pick([first - r, -z]), shown = at === 1 ? bad : first, last = at === 1 ? bad + r : bad, [a, b, right] = at === 1 ? [-p, q, first] : [first, r, z], big = Math.abs(a) > b ? a : b;
      return {
        kind: 'mistake', q: 'Which line has the mistake?', lines: [`−${p} + ${q} + ${r}`, `= ${neg(shown)} + ${r}`, `= ${neg(last)}`], a: at,
        why: `${neg(a)} + ${b} pulls in two directions, so subtract: ${Math.max(-a, b)} − ${Math.min(-a, b)} = ${Math.abs(right)}. ${neg(big)} is farther from 0, so it is ${neg(right)}.`, how: `−${p} + ${q} = ${neg(first)}, and ${neg(first)} + ${r} = ${neg(z)}.`,
        steps: [
          { say: `Go from left to right. −${p} and ${q} pull in different directions.`, line: `<u>−${p} + ${q}</u> + ${r}` },
          { say: `${p} − ${q} is ${p - q}, and −${p} is farther from 0. So it is ${neg(first)}.`, line: `= <u><b>${neg(first)}</b> + ${r}</u>` },
          { say: `Now ${neg(first)} and ${r}. ${Math.max(-first, r)} − ${Math.min(-first, r)} is ${Math.abs(z)}, and ${neg(-first > r ? first : r)} is farther from 0.`, line: `= <b>${neg(z)}</b>` },
        ],
      };
    },
  ],
  ykx: [
    () => {
      const n = rnd(2, 9), p = rnd(2, 6), q = p + rnd(1, 5);
      return {
        q: `${y} is proportional to ${x}. When ${x} = ${p}, ${y} = ${n * p}. What is ${y} when ${x} = ${q}?`, a: n * q,
        miss: [[n, `That is ${k}. Now multiply it by the new ${x}.`], [n * p + q - p, `You added ${q - p}. Which number times ${p} makes ${n * p}? Multiply the new ${x} by it.`]],
        tip: `First find ${k}. Divide ${n * p} by ${p}.`, how: `${k} = ${n * p} ÷ ${p} = ${n}. Then ${y} = ${n} × ${q} = ${n * q}.`, steps: kSteps([p, n * p], q),
      };
    },
    () => {
      const n = pick([2, 3, 4, 5, 6, .5, 1.5, 2.5]), xs = find(() => [rnd(1, 4), rnd(5, 7), rnd(8, 12)].map(v => n % 1 ? 2 * v : v), ([a, b, d]) => b * 2 !== a + d), at = rnd(0, 2), up = pick([true, false]), from = at ? 0 : 1, [a, b] = [xs[from], n * xs[from]], [p, q] = [xs[at], n * xs[at]];
      return {
        q: `In this table, ${y} is proportional to ${x}. What is the missing number?`, pic: table(xs.map((v, j) => j !== at ? [v, n * v] : up ? [v, '?'] : ['?', n * v])), a: up ? q : p,
        miss: up ? slips(q, [[n, `That is ${k}. Now multiply it by ${p}.`], [b + p - a, `You added. ${y} is always the same number times ${x}. Divide ${b} by ${a} to find it.`]]) : slips(p, [[round(q * n), `You need ${x}, not ${y}. So divide ${q} by ${n}.`], [a + q - b, `You added. ${y} is always the same number times ${x}. Divide ${b} by ${a} to find it.`]]),
        tip: `Look at a full pair, ${a} and ${b}. What do you multiply ${a} by to get ${b}?`, how: `${b} ÷ ${a} = ${n}, so ${y} is always ${n} times ${x}. ${up ? `${n} × ${p} = ${q}.` : `${q} ÷ ${n} = ${p}.`}`,
        steps: up ? kSteps([a, b], p) : [kSteps([a, b], p)[0], { say: `So ${y} is always ${n} times ${x}. Here ${y} is ${q}. Go backward and divide.`, line: `${x} = <u>${q} ÷ ${n}</u>` }, { say: `${q} ÷ ${n} is ${p}.`, line: `${x} = <b>${p}</b>` }],
      };
    },
    () => {
      const [a, b] = pick([[2, 4], [1, 3], [2, 3], [4, 2], [4, 6], [2, 5], [3, 6], [2, 6], [1, 4], [6, 3]]), n = b / a, to = 2 * rnd(4, 10);
      return {
        q: `The graph shows that ${y} is proportional to ${x}. What is ${y} when ${x} = ${to}?`, pic: plane(6, { lines: [[n, 0]], points: [[a, b]] }, 'A line through (0, 0)'), a: n * to,
        miss: slips(n * to, [[n, `That is ${k}. Now multiply it by ${to}.`], [to / n, `${k} is ${y} ÷ ${x}, not ${x} ÷ ${y}.`], [b + to - a, `You added. ${y} is always the same number times ${x}.`]]),
        tip: `Read ${x} and ${y} at the marked point. What do you multiply ${x} by to get ${y}?`, how: `At the marked point ${x} = ${a} and ${y} = ${b}, so ${k} = ${b} ÷ ${a} = ${n}. Then ${y} = ${n} × ${to} = ${n * to}.`,
        steps: [{ say: 'Read the marked point. Go down to the numbers for x, and across to the numbers for y.', line: `${x} = ${a}, ${y} = ${b}` }, ...kSteps([a, b], to)],
      };
    },
    () => {
      const n = rnd(2, 6), a = rnd(2, 6), b = n * a, other = () => find(() => rnd(1, 10), v => v !== a);
      const pair = (p: number, q: number): Tried => ({ x: `${x} = ${p}, ${y} = ${q}`, fits: q === n * p, why: q === n * p ? `${n} × ${p} is ${q}.` : `${n} × ${p} is ${n * p}, not ${q}.`, steps: [{ say: `${x} is ${p}, so ${y} has to be ${n * p}. ${q === n * p ? 'It is, so this pair fits.' : `Here it is ${q}, so this pair does not fit.`}`, line: `${n} × ${p} = <b>${n * p}</b>` }] });
      return tapAll(`${y} is proportional to ${x}. When ${x} = ${a}, ${y} = ${b}. Which other pairs fit?`, `${b} ÷ ${a} = ${n}, so ${y} is always ${n} times ${x}.`, mixed(
        () => { const p = other(); return pair(p, n * p); },
        () => { const p = other(); return pick([() => pair(p, b + p - a), () => pair(p, n * p + pick([-1, 1])), () => pair(b, a)])(); },
      ), [{ say: `First find ${k} from the pair you know. It is the same for every pair.`, line: `${b} ÷ ${a} = <b>${n}</b>` }]);
    },
    () => {
      const [n, p] = [pick([2, 4, 5]), rnd(2, 5)], q = p + rnd(2, 5), [all, things, each] = [n * p, ...pick([['tickets', 'ticket'], ['notebooks', 'notebook'], ['rolls', 'roll']])], start = `${p} ${things} cost $${all}. Every ${each} costs the same.`;
      const { lines, a, why }: Wrong = pick([
        { lines: [start, `${q} is ${q - p} more than ${p}.`, `So ${q} ${things} cost $${q - p} more.`, `${all} + ${q - p} = ${all + q - p}, so they cost $${all + q - p}.`], a: 2, why: `Each ${each} costs $${n}, not $1. ${q} ${things} cost ${q} × $${n} = $${n * q}.` },
        { lines: [start, `${all} ÷ ${p} = ${n}, so one ${each} costs $${n}.`, `${n} + ${q} = ${n + q}, so ${q} ${things} cost $${n + q}.`], a: 2, why: `There are ${q} ${things} for $${n} each. That is ${q} × $${n} = $${n * q}.` },
        { lines: [start, `${p} ÷ ${all} = ${1 / n}, so one ${each} costs $${(1 / n).toFixed(2)}.`, `${q} ${things} cost ${q} × $${(1 / n).toFixed(2)} = $${(q / n).toFixed(2)}.`], a: 1, why: `Divide the money by the ${things}: $${all} ÷ ${p} = $${n} for one ${each}.` },
      ]);
      return {
        kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `One ${each} costs $${all} ÷ ${p} = $${n}. So ${q} ${things} cost ${q} × $${n} = $${n * q}.`,
        steps: [{ say: `Find the cost of one ${each}. It is the same for every ${each}.`, line: `$${all} ÷ ${p} = <b>$${n}</b>` }, { say: `Now there are ${q} ${things}. Multiply.`, line: `${q} × $${n} = <b>$${n * q}</b>` }],
      };
    },
  ],
  ineq: [
    () => {
      const n = -rnd(2, 6), z = far(), s = pick<Sign>([LESS, MORE]), sum = `${neg(n * z)} ÷ (${neg(n)}) = ${neg(z)}`, why = `you divide by ${neg(n)}, a negative number`;
      return { q: `Solve ${times(n)} ${s} ${neg(n * z)}.`, ...solved(flip(s), z, sum, why), how: `Divide both sides by ${neg(n)}: ${sum}. ${neg(n)} is negative, so the sign flips: ${than(flip(s), z)}.`, steps: divideFrom(n, s, n * z) };
    },
    () => {
      const n = -rnd(2, 5), r = far(), z = n * r, s = pick<Sign>([LESS, MORE]), sum = `${neg(r)} × (${neg(n)}) = ${neg(z)}`, why = `you multiply by ${neg(n)}, a negative number`;
      return {
        q: `Solve ${x} ÷ (${neg(n)}) ${s} ${neg(r)}.`, ...solved(flip(s), z, sum, why), how: `Multiply both sides by ${neg(n)}: ${sum}. ${neg(n)} is negative, so the sign flips: ${than(flip(s), z)}.`,
        steps: [
          { say: `To get ${x} alone, undo the “÷ (${neg(n)})”.`, line: `<u>${x} ÷ (${neg(n)})</u> <u>${s}</u> <u>${neg(r)}</u>` },
          { say: `Multiply both sides by ${neg(n)}. The sign has to wait.`, line: `<b>${x}</b> <b>?</b> <u><b>${neg(r)} × (${neg(n)})</b></u>` },
          { say: `${neg(r)} × (${neg(n)}) is ${neg(z)}. Now the sign.`, line: `${x} <u>?</u> <b>${neg(z)}</b>` },
          { say: `You multiplied by ${neg(n)}, a negative number. So the sign flips.`, line: `${x} <b>${flip(s)}</b> ${neg(z)}` },
        ],
      };
    },
    () => {
      const n = -rnd(2, 5), z = far(), b = rnd(2, 9), r = n * z, all = r + b, s = pick<Sign>([LESS, MORE]), sum = `${neg(r)} ÷ (${neg(n)}) = ${neg(z)}`;
      return {
        q: `Solve ${times(n)} + ${b} ${s} ${neg(all)}.`, ...solved(flip(s), z, sum, `you divide by ${neg(n)}, a negative number`),
        how: `Subtract ${b} from both sides: ${times(n)} ${s} ${neg(r)}. Then divide by ${neg(n)} and flip the sign: ${than(flip(s), z)}.`,
        steps: [
          { say: `First undo the “+ ${b}”.`, line: `<u>${times(n)} + ${b}</u> ${s} <u>${neg(all)}</u>` },
          { say: `Subtract ${b} from both sides. The sign stays as it is.`, line: `<b>${times(n)}</b> ${s} <u><b>${neg(all)} − ${b}</b></u>` },
          { say: `${neg(all)} − ${b} is ${neg(r)}. Now undo the “times ${neg(n)}”.`, line: `<u>${times(n)}</u> <u>${s}</u> <u><b>${neg(r)}</b></u>` },
          ...divideSteps(n, s, r),
        ],
      };
    },
    () => {
      const item = (left: Html, s: Sign, r: number, z: number, flips: boolean, why: Html): Tried => ({ x: `${left} ${s} ${neg(r)}`, fits: flips, why: `${why}.`, steps: [{ say: `${why}. ${flips ? 'The sign flips.' : 'The sign stays.'}`, line: `<b>${than(flips ? flip(s) : s, z)}</b>` }] });
      const s = () => pick<Sign>([LESS, MORE]), plus = 'Only × and ÷ with a negative number flip the sign';
      return tapAll(`You solve for ${x}. In which of these does the sign flip?`, 'The sign flips when you multiply or divide both sides by a negative number. It does not flip when you add or subtract.', mixed(
        () => { const n = -rnd(2, 6), z = far(); return pick([() => item(times(n), s(), n * z, z, true, `You divide by ${neg(n)}, a negative number`), () => item(times(-1), s(), -z, z, true, `−${x} is −1 times ${x}, so you divide by −1`), () => item(`${x} ÷ (${neg(n)})`, s(), z, n * z, true, `You multiply by ${neg(n)}, a negative number`)])(); },
        () => { const n = rnd(2, 6), z = -rnd(2, 9); return pick([() => item(times(n), s(), n * z, z, false, `You divide by ${n}, and that is positive`), () => item(`${x} − ${n}`, s(), z, z + n, false, `You add ${n}. ${plus}`), () => item(`${x} + ${n}`, s(), z, z - n, false, `You subtract ${n}. ${plus}`), () => item(`${x} ÷ ${n}`, s(), z, n * z, false, `You multiply by ${n}, and that is positive`)])(); },
      ));
    },
    () => {
      const n = -rnd(2, 4), z = far(), r = n * z, s = pick<Sign>([LESS, MORE]), values = shuffle([...new Set([z, -z, ...pick([[z - 1, z + 2], [z - 2, z + 1]]), z + pick([-4, 4])])]);
      const all = values.map((v): Tried => { const p = n * v, fits = holds(p, s, r), why = `${neg(p)} is ${p === r ? `the same as ${neg(r)}, not ${s === LESS ? 'less' : 'more'}` : `${fits ? '' : 'not '}${says(s)} ${neg(r)}`}`; return { x: neg(v), fits, why: `${neg(n)} × ${par(v)} = ${neg(p)}. ${why}.`, steps: [{ say: `Put ${neg(v)} in place of ${x}. ${why}, so ${neg(v)} ${fits ? 'fits' : 'does not fit'}.`, line: `${neg(n)} × ${par(v)} = <b>${neg(p)}</b>` }] }; });
      return tapAll(`Which numbers for ${x} make ${times(n)} ${s} ${neg(r)} true?`, `Divide by ${neg(n)} and flip the sign: ${than(flip(s), z)}.`, all);
    },
    () => {
      const n = rnd(2, 5), z = far(), b = rnd(2, 9), s = pick<Sign>([LESS, MORE]), f = flip(s), minus = `${times(-n)} ${s} ${neg(-n * z)}`, over = (m: number, sign: Sign) => `${times(m)} ÷ ${par(m)} ${sign} ${neg(m * z)} ÷ ${par(m)}`, long = `${times(-n)} + ${b} ${s} ${neg(b - n * z)}`;
      const flips = `Dividing by −${n} flips the sign, because −${n} is negative.`, how = `Divide by −${n} and flip the sign: ${than(f, z)}.`;
      const longSteps: Stop[] = [
        { say: `First undo the “+ ${b}”.`, line: `<u>${times(-n)} + ${b}</u> ${s} <u>${neg(b - n * z)}</u>` }, { say: `Subtract ${b} from both sides. The sign stays as it is.`, line: `<b>${times(-n)}</b> ${s} <u><b>${neg(b - n * z)} − ${b}</b></u>` },
        { say: `${neg(b - n * z)} − ${b} is ${neg(-n * z)}. Now undo the “times −${n}”.`, line: `<u>${times(-n)}</u> <u>${s}</u> <u><b>${neg(-n * z)}</b></u>` }, ...divideSteps(-n, s, -n * z),
      ];
      const { lines, a, why, how: right, steps }: Wrong & Pick<MistakeProblem, 'how' | 'steps'> = pick([
        { lines: [minus, over(-n, s), than(s, z)], a: 1, why: `The sign has to flip here. ${flips}`, how, steps: divideFrom(-n, s, -n * z) },
        { lines: [minus, over(-n, f), than(f, -z)], a: 2, why: `The sign is right, but ${neg(-n * z)} ÷ (−${n}) is ${neg(z)}, not ${neg(-z)}.`, how, steps: divideFrom(-n, s, -n * z) },
        { lines: [`${times(n)} ${s} ${neg(n * z)}`, over(n, f), than(f, z)], a: 1, why: `The sign stays here. ${n} is positive, and only a negative number flips the sign.`, how: `Divide by ${n}. It is positive, so the sign stays: ${than(s, z)}.`, steps: divideFrom(n, s, n * z) },
        { lines: [long, `${times(-n)} ${f} ${neg(-n * z)}`, than(s, z)], a: 1, why: `Here ${b} is subtracted from both sides, and that does not flip the sign. It is ${times(-n)} ${s} ${neg(-n * z)}.`, how: `Subtract ${b}, and the sign stays. Then divide by −${n}, and the sign flips: ${than(f, z)}.`, steps: longSteps },
        { lines: [long, minus, than(s, z)], a: 2, why: `The sign has to flip here. ${flips}`, how: `Subtract ${b}, and the sign stays. Then divide by −${n}, and the sign flips: ${than(f, z)}.`, steps: longSteps },
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: right, steps };
    },
  ],
  compl: [
    () => {
      const a = rnd(8, 82);
      return {
        q: `Two angles make a square corner together. One is ${a}°. What is the other?`, a: 90 - a, unit: '°',
        miss: slips(90 - a, [[180 - a, 'That is for a straight line. A square corner is 90°.'], [a, 'The two angles share a square corner. Together they make 90°.']]),
        tip: 'How many degrees is a square corner? Take the angle away from that.', how: `90 − ${a} = ${90 - a}.`, steps: restSteps(90, a),
      };
    },
    () => third(90, ...find((): [number, number] => [rnd(4, 9) * 5, rnd(20, 45)], ([a, b]) => a !== b && 90 - a - b >= 20)),
    () => xAngles(90),
    () => {
      const a = rnd(12, 78), [q, tip] = pick([
        [`A sheet of paper has square corners. A fold through one corner makes an angle of ${a}° with one edge. What angle does it make with the other edge?`, 'The fold cuts the square corner into two angles. How many degrees is the whole corner?'],
        [`A square tile is cut in two, starting at a corner. One piece has an angle of ${a}° at that corner. What angle does the other piece have there?`, 'The cut makes two angles from the square corner. How many degrees is the whole corner?'],
      ]);
      return {
        q, a: 90 - a, unit: '°', miss: slips(90 - a, [[180 - a, 'That is for a straight line. A square corner is 90°.'], [a, 'The two parts are only equal at 45°. Together they make 90°.']]),
        tip, how: `A square corner is 90°, and 90 − ${a} = ${90 - a}.`, steps: restSteps(90, a),
      };
    },
    () => pairMistake(90, a => `Two angles make a square corner. One is ${a}°.`),
    () => anglePairs(90, 'complementary'),
  ],
  similar: [
    () => {
      const [a, b, n] = find(() => [rnd(2, 9), rnd(3, 12), pick([2, 3, 4, 5, 1.5, 2.5])], ([a, b, n]) => a !== b && a * n % 1 === 0 && b * n % 1 === 0);
      return {
        q: `Two rectangles are similar. The small one is ${a} by ${b}. On the big one, the side of ${a} becomes ${a * n}. What does the side of ${b} become?`, a: b * n, miss: similarSlips(a, a * n, b),
        tip: `How many times ${a} is ${a * n}? Do the same to the other side.`, how: similarHow(a, a * n, b), steps: similarSteps(a, a * n, b),
      };
    },
    () => {
      const [a, b, n] = find(() => [rnd(4, 12), rnd(4, 14), pick([1.5, 2, 3])], ([a, b, n]) => a !== b && Math.abs(b / a - 1) <= .35 && a * n % 1 === 0 && b * n % 1 === 0), first = pick([true, false]), grow = pick([true, false]), [from, side] = first ? [a, b] : [b, a], to = from * n, big = side * n;
      const inOrder = (known: Size, other: Size): [Size, Size] => first ? [known, other] : [other, known];
      return {
        q: 'These two triangles have the same shape. How long is the side with the question mark?', pic: twoTriangles(inOrder(from, grow ? side : [side, '?']), inOrder(to, grow ? [big, '?'] : big)), a: grow ? big : side,
        miss: grow ? similarSlips(from, to, side) : slips(side, [[big - to + from, `You took away ${to - from}. Every side is divided by the same number: ${to} ÷ ${from}.`], [n, `That is how many times longer the big sides are. Now divide ${big} by it.`], [big * n, 'This side is on the small triangle, so it is shorter. Divide.']]),
        tip: 'Find the two sides that match and have a number. How many times longer is the big one?', how: grow ? similarHow(from, to, side) : `The big sides are ${to} ÷ ${from} = ${n} times longer. ${big} ÷ ${n} = ${side}.`,
        steps: [
          { say: `The sides ${from} and ${to} match. Divide to see how many times longer the big one is.`, line: `${to} ÷ ${from} = <b>${n}</b>` },
          grow ? { say: `Every side of the big one is ${n} times longer. So multiply ${side} by ${n} too.`, line: `${side} × ${n} = <b>${big}</b>` } : { say: `Every side is ${n} times longer on the big one. This one is on the small one, so divide.`, line: `${big} ÷ ${n} = <b>${side}</b>` },
        ],
      };
    },
    () => {
      const [a, b, n] = find(() => [rnd(2, 6), rnd(3, 10), pick([2, 3, 4, 1.5, 2.5])], ([a, b, n]) => a !== b && a * n % 1 === 0 && b * n % 1 === 0 && a * n !== b), to = a * n;
      const [q, unit, first] = pick<[Html, string, Html]>([
        [`A pole is ${b} m high, and its shadow is ${a} m long. At the same time, the shadow of a tree is ${to} m long. How high is the tree?`, 'm', `Compare the two shadows. How many times longer is the shadow of the tree?`],
        [`A photo is ${a} inches wide and ${b} inches high. A print of it is ${to} inches wide and has the same shape. How high is the print?`, 'inches', `Compare the two widths. How many times wider is the print?`],
        [`A model boat is ${a} cm high and ${b} cm long. A bigger model has the same shape and is ${to} cm high. How long is the bigger model?`, 'cm', `Compare the two heights. How many times higher is the bigger model?`],
      ]), [one, two] = similarSteps(a, to, b, ` ${unit}`);
      return { q, a: b * n, unit, miss: similarSlips(a, to, b), tip: `${to} matches ${a}. How many times ${a} is it?`, how: similarHow(a, to, b), steps: [{ ...one, say: first }, { ...two, say: `Everything is ${n} times as big. So multiply ${b} by ${n} too.` }] };
    },
    () => {
      const [a, b] = pick([[4, 6], [2, 3], [6, 8], [6, 10], [4, 10], [2, 6], [8, 10], [8, 12]]);
      const item = (w: number, h: number): Tried => { const f = w / a, fits = b * f === h; return { x: `${w} by ${h}`, fits, why: fits ? `Both sides are multiplied by ${f}.` : `${a} × ${f} = ${w}, but ${b} × ${f} = ${b * f}, not ${h}.`, steps: [{ say: `The side of ${a} is ${w} here. Divide to find the scale factor.`, line: `${w} ÷ ${a} = <b>${f}</b>` }, { say: `Then the side of ${b} has to be ${b * f}. ${fits ? 'It is, so this one is similar.' : `Here it is ${h}, so this one is not similar.`}`, line: `${b} × ${f} = <b>${b * f}</b>` }] }; };
      const f = () => pick([2, 3, 1.5, .5, 2.5].filter(n => a * n % 1 === 0 && b * n % 1 === 0));
      return tapAll(`Which rectangles are similar to one that is ${a} by ${b}?`, 'Similar means that every side is multiplied by the same number. Adding the same number to both sides changes the shape.', mixed(
        () => { const n = f(); return item(a * n, b * n); },
        () => { const n = f(); return pick([() => item(a * n, b + a * n - a), () => item(a * n, b), () => item(a, b * n), () => item(a * n, b * n + pick([-1, 1]))])(); },
        4,
      ));
    },
    () => {
      const [a, b, n] = find(() => [rnd(3, 6), rnd(5, 12), rnd(2, 5)], ([a, b, n]) => b > a && a * n !== b), to = a * n, right = `The scale factor is ${to} ÷ ${a} = ${n}. The long side is ${b} × ${n} = ${b * n}.`, start = [`A rectangle is ${a} by ${b}.`, `A bigger one has the same shape. Its short side is ${to}.`];
      const { lines, a: at, why }: Wrong = pick([
        { lines: [...start, `${to} − ${a} = ${to - a}, so every side is ${to - a} longer.`, `The long side is ${b} + ${to - a} = ${b + to - a}.`], a: 2, why: `The same shape means that every side is multiplied by the same number. ${right}` },
        { lines: [...start, `${to} ÷ ${a} = ${n}, so the scale factor is ${n}.`, `The long side is ${b} + ${n} = ${b + n}.`], a: 3, why: `A scale factor multiplies. The long side is ${b} × ${n} = ${b * n}.` },
        ...to % b ? [] : [{ lines: [...start, `${to} ÷ ${b} = ${to / b}, so the scale factor is ${to / b}.`, `The long side is ${b} × ${to / b} = ${to}.`], a: 2, why: `${to} is a short side, so compare it with the other short side, ${a}. ${right}` }],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: at, why, how: right, steps: similarSteps(a, to, b) };
    },
  ],
};
