import { box, line, say } from '../draw';
import { halfLine, parallelogram, parts, solidBox, trapezoid, triangle } from '../figures';
import { F, X, c, gcd, i, neg, pick, rnd, shuffle, slips } from '../helpers';
import { metric } from './metric';
import type { ChoiceProblem, Make, NumberProblem, Stop } from '../types';
import { PARTS, digits, divQ, dsum, one } from './parts';

const x = i('x');

const trapSlips = (a: number, b: number, h: number): [number, string][] => [[(a + b) * h, 'That is the area of two trapezoids. Take half for one.'], [a * b * h / 2, 'Add the top and the bottom. Do not multiply them.'], [a * h, `Use both the top and the bottom. Add ${a} and ${b} first.`], [b * h, `Use both the top and the bottom. Add ${a} and ${b} first.`]];
const trapSteps = (a: number, b: number, h: number): Stop[] => [
  { say: 'Put the three numbers into the rule. The parentheses come first.', line: `½ × <u>(${a} + ${b})</u> × ${h}` },
  { say: `The top and the bottom together are ${a + b}.`, line: `= <u>½ × <b>${a + b}</b></u> × ${h}` },
  { say: `Half of ${a + b} is ${(a + b) / 2}. A rectangle this long has the same area.`, line: `= <u><b>${(a + b) / 2}</b> × ${h}</u>` },
  { say: `Times the height, it is ${(a + b) / 2 * h}.`, line: `= <b>${(a + b) / 2 * h}</b>` },
];

const SIGNS = ['&lt;', '&gt;', '≤', '≥'];
/** The picture of an inequality: a circle at n, and an arrow to one side. */
const ray = (n: number, open: boolean, right?: boolean) => halfLine(n - 5, n + 5, n, open, right);

/** Someone's work: its lines, the index of the wrong one, and what went wrong. */
type Work = [lines: string[], a: number, why: string];

/** As many different things as asked for. */
const some = <T,>(n: number, make: () => T): T[] => { const all = new Set<T>(); while (all.size < n) all.add(make()); return [...all]; };
/** Of 4 or 5 things, how many fit and how many do not. */
const mix = (): [fits: number, not: number] => { const fits = rnd(1, 3); return [fits, rnd(4, 5) - fits]; };
/** "2, 2 and 3" */
const list = (xs: (string | number)[]) => xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : `${xs[0]}`;

const eightTest = (n: number) => { const t = n % 1000; return t ? `The last three digits make ${t}. ${t} ÷ 8 = ${Math.floor(t / 8)}, with ${t % 8 ? `${t % 8} left over` : 'nothing left over'}.` : `${c(n)} is only thousands, and 8 goes into every thousand.`; };
const eightQ = (): ChoiceProblem => {
  const p = divQ(8, eightTest, n => n > 1000 && n % 1000 > 99 && n % 4 === 0), t = Number(p.a.slice(-3));
  return {
    ...p,
    steps: [
      { say: '8 goes into every thousand. So look only at the last three digits.', line: `${p.a.slice(0, -3)}<b>${t}</b>` },
      { say: `Divide them by 8. That is the same as halving three times. Half of ${t} is ${t / 2}.`, line: `${t} ÷ 2 = <b>${t / 2}</b>` },
      { say: 'Halve it again.', line: `${t / 2} ÷ 2 = <b>${t / 4}</b>` },
      { say: `Halve it once more. Nothing is left over, so ${p.a} is divisible by 8.`, line: `${t / 4} ÷ 2 = <b>${t / 8}</b>` },
    ],
  };
};

/** Every other digit from the first one on, the rest, and the two sums. */
function everyOther(n: number) {
  const d = digits(n), [first, rest] = [0, 1].map(odd => d.filter((_, k) => k % 2 === odd)), [one, two] = [first, rest].map(xs => xs.reduce((s, x) => s + x, 0));
  return { first, rest, one, two, big: Math.max(one, two), small: Math.min(one, two), left: Math.abs(one - two) };
}
const elevenTest = (n: number) => { const { first, rest, one, two, big, small, left } = everyOther(n); return `${first.join(' + ')} = ${one}${rest.length > 1 ? `, and ${rest.join(' + ')} = ${two}` : `, and the other digit is ${two}`}. Then ${big} − ${small} = ${left}, ${left % 11 ? 'and that is not 0 or a multiple of 11' : left ? 'and that is a multiple of 11' : 'so nothing is left over'}.`; };
function elevenSteps(n: number, start = ''): Stop[] {
  const { first, rest, one, two, big, small, left } = everyOther(n), end = `The result is ${left}. ${left % 11 ? `That is not 0 or a multiple of 11, so 11 does not go into ${c(n)}` : `So ${c(n)} is divisible by 11`}.`;
  return [
    { say: `${start}Start at the first digit and take every other one. Add them.`, line: `${first.join(' + ')} = <b>${one}</b>` },
    ...rest.length > 1 ? [{ say: 'Add the other digits too.', line: `${rest.join(' + ')} = <b>${two}</b>` }] : [],
    { say: `${rest.length > 1 ? '' : `Only the ${two} in the middle is left. `}Subtract the smaller one from the bigger one. ${end}`, line: `${big} − ${small} = <b>${left}</b>` },
  ];
}

/** Two numbers, their GCF and their LCM. */
function pairOf() {
  const [m, n] = shuffle(pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]])), g = rnd(2, Math.floor(20 / Math.max(m, n)));
  return { a: g * m, b: g * n, g, lcm: g * m * n, product: g * m * g * n };
}

const squareSteps = (a: number): Stop[] => [
  { say: `${10 * a + 5} ends in 5. Its tens digit is ${a}, and the next number up is ${a + 1}. Multiply them.`, line: `${a} × ${a + 1} = <b>${a * (a + 1)}</b>` },
  { say: `Write 25 after the ${a * (a + 1)}.`, line: `${X(10 * a + 5, 2)} = <b>${c((10 * a + 5) ** 2)}</b>` },
];

/** a% of b, where b% is easy. part: how much b% is. by: divide by it to get that. */
function easyPercent(bs = [25, 50, 10]) {
  let a, b; do { b = pick(bs); a = b === 25 ? 4 * rnd(2, 22) : b === 50 ? 2 * rnd(4, 44) : 10 * rnd(2, 9) + pick([0, 0, 4, 6, 8]); } while (a === 50 || a + b === 100);
  const [part, by] = b === 25 ? ['a quarter', 4] : b === 50 ? ['half', 2] : ['a tenth', 10];
  return { a, b, part, by, is: a * b / 100 };
}
const swapSteps = ({ a, b, part, by, is }: ReturnType<typeof easyPercent>): Stop[] => [
  { say: 'Is there an easier way? The two numbers can trade places.', line: `<u>${a}% of ${b}</u>` },
  { say: `${b}% of ${a} has the same answer, and it is easier.`, line: `= <u><b>${b}% of ${a}</b></u>` },
  { say: `${b}% is ${part}. So divide ${a} by ${by}.`, line: `= <u><b>${a} ÷ ${by}</b></u>` },
  { say: `${a} ÷ ${by} is ${is}.`, line: `= <b>${is}</b>` },
];

/** n/d, or the number n when d is 1. */
const over = (n: number, d: number) => d === 1 ? `${n}` : F(n, d);
/** a/b ÷ p/q, one calculation at a time. A whole number has b = 1. */
function divideSteps(a: number, b: number, p: number, q: number): Stop[] {
  const top = a * q, bottom = b * p, g = gcd(top, bottom), first = over(a, b), flipped = over(q, p), next = (s: string) => g > 1 && bottom > 1 ? `<u>${s}</u>` : s;
  return [
    { say: `Dividing by ${F(p, q)} is the same as multiplying by its reciprocal. So flip ${F(p, q)}.`, line: `${first} <u>÷ ${F(p, q)}</u>` },
    { say: `${F(p, q)} becomes ${F(q, p)}${p === 1 ? `, and that is ${q}` : ''}. The ${first} stays as it is.`, line: `= <u>${first} <b>× ${flipped}</b></u>` },
    ...bottom === 1 ? [{ say: `${a} × ${q} is ${top}.`, line: `= <b>${top}</b>` }]
      : b > 1 && p > 1 ? [
        { say: `Multiply the tops. ${a} × ${q} is ${top}.`, line: `= <b>${F(top, `<u>${b} × ${p}</u>`)}</b>` },
        { say: `Multiply the bottoms. ${b} × ${p} is ${bottom}.`, line: `= ${next(F(top, `<b>${bottom}</b>`))}` },
      ] : [{ say: `Multiply the top. ${a} × ${q} is ${top}. The bottom stays ${bottom}.`, line: `= ${next(`<b>${F(top, bottom)}</b>`)}` }],
    ...g === 1 || bottom === 1 ? [] : [{ say: g === bottom ? `The line means divide. ${top} ÷ ${bottom} is ${top / bottom}.` : `Make it simpler. Divide the top and the bottom by ${g}.`, line: `= <b>${over(top / g, bottom / g)}</b>` }],
  ];
}
/** Stories that ask how many parts fit in n. Each one has the parts that make sense for it. */
const FITS = [
  { one: 'serving', unit: 'cup', parts: [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]], ask: (n: number, part: string) => `You have ${n} cups of rice. One serving is ${part} cup. How many servings do you have?` },
  { one: 'piece', unit: 'meter', parts: [[1, 2], [1, 4], [3, 4], [2, 5], [3, 5]], ask: (n: number, part: string) => `A ribbon is ${n} meters long. You cut it into pieces of ${part} meter. How many pieces do you get?` },
  { one: 'glass', unit: 'liter', parts: [[1, 3], [1, 4], [1, 5], [2, 5]], ask: (n: number, part: string) => `A jug holds ${n} liters. A glass holds ${part} liter. How many glasses can you fill from the jug?` },
  { one: 'lap', unit: 'mile', parts: [[1, 4], [1, 3], [2, 5], [2, 3], [3, 4]], ask: (n: number, part: string) => `A runner wants to run ${n} miles. One lap is ${part} mile. How many laps is that?` },
];

/** Stories about a part of n. most: the most that one eighth of it can be. */
const EIGHTHS = [
  { most: 12, unit: 'gallons', ask: (n: number, percent: string) => `A tank holds ${n} gallons. It is ${percent} full. How many gallons are in it?` },
  { most: 20, unit: 'minutes', ask: (n: number, percent: string) => `A movie is ${n} minutes long. You have watched ${percent} of it. How many minutes is that?` },
  { most: 12, unit: '', ask: (n: number, percent: string) => `${percent} of ${n} = ?` },
];
/** n × 12.5%, when there is more than one. */
const takeEighths = (n: number, say: string): Stop[] => n > 1 ? [{ say, line: `${n} × 12.5% = <b>${n * 12.5}%</b>` }] : [];

/** One third and two thirds, as a percent and in words. */
const THIRDS = [['33⅓%', 'one third'], ['66⅔%', 'two thirds']];
const thirdSteps = (n: number, two: number): Stop[] => [
  { say: `${THIRDS[two][0]} is the same as ${THIRDS[two][1]}.`, line: `<u>${THIRDS[two][0]}</u> of ${n}` },
  { say: `So you need ${THIRDS[two][1]} of ${n}.`, line: `= <b>${F(1 + two, 3)}</b> of ${n}` },
  { say: `Share ${n} equally between 3 parts. One part is ${n / 3}.`, line: `${n} ÷ 3 = <b>${n / 3}</b>` },
  ...two ? [{ say: 'Two thirds is two of those parts.', line: `2 × ${n / 3} = <b>${2 * n / 3}</b>` }] : [],
];

/** A figure that figures.ts does not have. */
const drawing = (h: number, words: string, inside: string) => `<svg class="les wk" viewBox="0 0 320 ${h}" role="img" aria-label="${words}">${inside}</svg>`;

const expandSteps = (a: number, b: number, s: string): Stop[] => [
  { say: `The ${a} multiplies each thing in the parentheses.`, line: `<u>${a}(${x} ${s} ${b})</u>` },
  { say: `So there are two products: ${a} × ${x} and ${a} × ${b}.`, line: `= <b><u>${a} × ${x}</u> ${s} ${a} × ${b}</b>` },
  { say: `${a} × ${x} is written ${a}${x}.`, line: `= <b>${a}${x}</b> ${s} <u>${a} × ${b}</u>` },
  { say: `${a} × ${b} is ${a * b}.`, line: `= ${a}${x} ${s} <b>${a * b}</b>` },
];
/** A rectangle a tall. It is cut into a part x wide and a part b wide. */
function splitRectangle(a: number, b: number) {
  const w = 40 + 9 * b, h = 50 + 7 * a, left = 160 - (140 + w) / 2;
  return drawing(h + 40, `A rectangle cut into two parts. Both parts are ${a} tall. One is x wide, and the other is ${b} wide.`,
    box(left, 32, 140, h, 'k1') + box(left + 140, 32, w, h, 'k2') + say(left + 70, 23, '<tspan class="v">x</tspan>') + say(left + 140 + w / 2, 23, b) + say(left - 10, 38 + h / 2, a, 'end'));
}

/** Who goes, how fast in miles an hour (slow to fast, times by), and for how many hours at most. */
const TRIPS = [
  { goes: 'A car goes', slow: 3, fast: 7, by: 10, most: 6 },
  { goes: 'A cyclist rides', slow: 8, fast: 15, by: 1, most: 5 },
  { goes: 'A train goes', slow: 6, fast: 12, by: 10, most: 6 },
  { goes: 'A hiker walks', slow: 2, fast: 4, by: 1, most: 7 },
  { goes: 'A plane flies', slow: 4, fast: 6, by: 100, most: 8 },
];
function trip() {
  const { goes, slow, fast, by, most } = pick(TRIPS); let r, t; do { r = by * rnd(slow, fast); t = rnd(2, most); } while (r === t);
  return { goes, r, t, d: r * t, far: c(r * t) };
}

const triangleSlips = (b: number, h: number) => slips(b * h / 2, [[b * h, 'That is the whole box. The triangle is half of it.'], [b + h, 'Multiply the base and the height. Do not add them.']]);
const triangleSteps = (b: number, h: number, unit = ''): Stop[] => [
  { say: 'Start with a box that has the same base and height. The triangle is half of it.', line: `½ × <u>${b} × ${h}</u>` },
  { say: `The box is ${b} × ${h}. That is ${b * h}.`, line: `= <u>½ × <b>${b * h}</b></u>` },
  { say: `Half of ${b * h} is ${b * h / 2}.${unit && ` The area is ${b * h / 2} ${unit}.`}`, line: `= <b>${b * h / 2}</b>` },
];
/** Triangles with whole sides: base, height, left side and right side. */
const SLANTED = [[14, 12, 13, 15], [25, 12, 15, 20], [28, 24, 26, 30], [17, 24, 25, 26], [36, 20, 25, 29], [50, 24, 30, 40]];

/** A parallelogram: base, height and slanted side. */
function leaning() { const h = rnd(3, 9); return { b: rnd(5, 14), h, s: h + rnd(1, 3) }; }
const leaningSlips = (b: number, h: number, s: number) => slips(b * h, [[b * s, 'That uses the slanted side. Use the height, which goes straight up.'], [2 * (b + s), 'That is the distance around. The area is the space inside.'], [b * h / 2, 'Halving is for triangles.']]);
const leaningSteps = (b: number, h: number): Stop[] => [
  { say: `Cut the triangle off one end and slide it to the other. Now it is a rectangle, ${b} wide and ${h} tall.`, line: `<u>${b} × ${h}</u>` },
  { say: `${b} × ${h} is ${b * h}. The slanted side is not needed.`, line: `= <b>${b * h}</b>` },
];

const boxSteps = (a: number, b: number, h: number): Stop[] => [
  { say: `The top is ${a} by ${b}.`, line: `${a} × ${b} = <b>${a * b}</b>` },
  { say: `The front is ${a} by ${h}.`, line: `${a} × ${h} = <b>${a * h}</b>` },
  { say: `One side is ${b} by ${h}.`, line: `${b} × ${h} = <b>${b * h}</b>` },
  { say: 'Add the three faces.', line: `${a * b} + ${a * h} + ${b * h} = <b>${a * b + a * h + b * h}</b>` },
  { say: 'Each face has a twin on the other side of the box. So double it.', line: `2 × ${a * b + a * h + b * h} = <b>${c(2 * (a * b + a * h + b * h))}</b>` },
];
const boxHow = (a: number, b: number, h: number) => { const half = a * b + a * h + b * h; return `The top is ${a} × ${b} = ${a * b}, the front is ${a} × ${h} = ${a * h}, and one side is ${b} × ${h} = ${b * h}. Add them: ${a * b} + ${a * h} + ${b * h} = ${half}. Each face has a twin, so double it: ${c(2 * half)}.`; };

const inOrder = (xs: number[]) => [...xs].sort((a, b) => a - b);
/** The middle of a list as it stands, or halfway between the two in the middle. */
const middle = (xs: number[]) => (xs[Math.floor((xs.length - 1) / 2)] + xs[Math.floor(xs.length / 2)]) / 2;
function medianSteps(xs: number[]): Stop[] {
  const o = inOrder(xs), rounds = Math.floor((o.length - 1) / 2), show = (k: number, more: boolean) => { const s = o.slice(k, o.length - k).join(', '); return more ? `<b><u>${s}</u></b>` : `<b>${s}</b>`; }, [low, high] = o.slice(rounds, o.length - rounds);
  return [
    { say: 'Put the numbers in order first, from small to big.', line: `<u>${xs.join(', ')}</u>` },
    { say: 'Now they are in order. Look for the middle.', line: show(0, rounds > 0) },
    ...Array.from({ length: rounds }, (_, k): Stop => ({ say: `${k ? 'Do it again.' : 'Cross off the smallest and the biggest number.'}${k + 1 < rounds ? '' : high === undefined ? ` Only ${low} is left. It is the median.` : ` Two numbers are left: ${low} and ${high}.`}`, line: show(k + 1, k + 1 < rounds) })),
    ...high === undefined ? [] : [
      { say: 'Go halfway between them. First add them.', line: `${low} + ${high} = <b>${low + high}</b>` },
      { say: 'Then divide by 2. That is the median.', line: `${low + high} ÷ 2 = <b>${(low + high) / 2}</b>` },
    ],
  ];
}
/** What is the median of n numbers? No common mistake gives the right answer. */
function findMedian(n: number): NumberProblem {
  let xs: number[], m: number, miss: [number, string][];
  do {
    xs = some(n, () => rnd(1, 30)); m = middle(inOrder(xs));
    miss = [
      [middle(xs), 'That is the middle of the list as it is. Put the numbers in order first.'],
      [xs.reduce((a, b) => a + b) / n, `That is the mean: add them all, then divide by ${n}. The median is the number in the middle.`],
      ...n % 2 ? [] : inOrder(xs).slice(n / 2 - 1, n / 2 + 1).map((z): [number, string] => [z, 'Two numbers are in the middle. Go halfway between them.']),
    ];
  } while (new Set([m, ...miss.map(([z]) => z)]).size <= miss.length);
  const o = inOrder(xs), [low, high] = o.slice(n / 2 - 1);
  return {
    q: `What is the median of ${xs.join(', ')}?`, a: m, miss, tip: 'First write the numbers in order, from small to big.',
    how: `In order: ${o.join(', ')}. ${n % 2 ? `The middle is ${m}.` : `Go halfway between ${low} and ${high}: ${low} + ${high} = ${2 * m}, and ${2 * m} ÷ 2 = ${m}.`}`, steps: medianSteps(xs),
  };
}

/** Things to buy: many, one, and what one costs. */
const BUYS: [string, string, number, number][] = [['notebooks', 'notebook', 2, 6], ['tickets', 'ticket', 5, 12], ['sandwiches', 'sandwich', 4, 9], ['T-shirts', 'T-shirt', 7, 12], ['pounds of apples', 'pound of apples', 2, 5], ['plants', 'plant', 3, 9]];
/** k things for total dollars. */
function buy() { const [many, one, low, high] = pick(BUYS), k = rnd(3, 8), u = rnd(low, high); return { many, one, k, u, total: k * u }; }

/** The four one-step equations. did: what happened to x. step and undo: how to get x alone, in short and in full. undoes: what that step is the opposite of. */
const OPS = [
  { op: '+', back: '−', did: (k: number) => `${k} was added to ${x}`, step: 'Subtract', undo: (k: number) => `Subtract ${k} from both sides`, undoes: 'adding' },
  { op: '−', back: '+', did: (k: number) => `${k} was taken away from ${x}`, step: 'Add', undo: (k: number) => `Add ${k} to both sides`, undoes: 'taking away' },
  { op: '×', back: '÷', did: (k: number) => `${x} was multiplied by ${k}`, step: 'Divide by', undo: (k: number) => `Divide both sides by ${k}`, undoes: 'multiplying' },
  { op: '÷', back: '×', did: (k: number) => `${x} was divided by ${k}`, step: 'Multiply by', undo: (k: number) => `Multiply both sides by ${k}`, undoes: 'dividing' },
];
/** x and k with one of the operations between them. */
const leftSide = (n: number, k: number) => n === 2 ? `${k}${x}` : `${x} ${OPS[n].op} ${k}`;
/** What x + k, x − k, kx and x ÷ k are for a number x. */
const apply = (n: number, a: number, k: number) => [a + k, a - k, a * k, a / k][n];
function oneStep(n = rnd(0, 3)) {
  let k, small; do { k = rnd(3, 12); small = rnd(2, 15); } while (k === small);
  const a = [small, small + k, small, small * k][n], right = apply(n, a, k), { op, back, did, undo } = OPS[n];
  return { n, k, a, right, op, back, did: did(k), undo: undo(k), equation: `${leftSide(n, k)} = ${right}`, sum: `${right} ${back} ${k}` };
}
const undoSteps = ({ n, k, a, right, op, back, did, undo, equation, sum }: ReturnType<typeof oneStep>): Stop[] => [
  { say: `Look at what happened to ${x}: ${did}.`, line: equation },
  { say: `${undo}. That is the opposite.`, line: `${n === 2 ? `<u>${k}${x} <b>${back} ${k}</b></u>` : `${x} <u>${op} ${k} <b>${back} ${k}</b></u>`} = ${right} <b>${back} ${k}</b>` },
  { say: `On the left the two undo each other. Now ${x} is alone.`, line: `${x} = <u>${sum}</u>` },
  { say: `${sum} is ${a}.`, line: `${x} = <b>${a}</b>` },
];

/** Part, whole and percent. ask: which of the three is missing. */
type Missing = 'percent' | 'whole' | 'part';
function share(most = 90) { const p = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 65, 70, 75, 80, 85, 90].filter(p => p <= most)), w = 20 * rnd(1, 4); return { p, w, a: p * w / 100 }; }
/** Everything but the question, for the missing one of the three. */
function findShare(ask: Missing, { p, w, a }: ReturnType<typeof share>): Omit<NumberProblem, 'q'> {
  if (ask === 'percent') return {
    a: p, unit: '%', miss: [[p / 100, 'That is the decimal. Multiply it by 100 to get the percent.'], [100 * w / a, `Put the part, ${a}, over the whole, ${w}.`], [a, `${a} is the part. It is out of ${w}, and a percent is out of 100.`]],
    tip: 'Divide the part by the whole. Then multiply by 100.', how: `${F('?', 100)} = ${F(a, w)}. ${a} ÷ ${w} = ${p / 100}, and ${p / 100} × 100 = ${p}. So it is ${p}%.`,
    steps: [
      { say: `The whole is ${w}, and the part is ${a}. How many out of 100 is the same share?`, line: `${F('?', 100)} = ${F(a, w)}` },
      { say: 'A fraction is a division. Divide the part by the whole.', line: `${a} ÷ ${w} = <b>${p / 100}</b>` },
      { say: `Take that share of 100. So it is ${p}%.`, line: `${p / 100} × 100 = <b>${p}</b>` },
    ],
  };
  if (ask === 'whole') return {
    a: w, miss: slips(w, [[w / 100, 'That is 1%. The whole is 100%.'], [a * p / 100, `That is ${p}% of ${a}. Here ${a} is the part, so the whole is bigger.`]]),
    tip: `First find 1%. ${a} is ${p}%, so divide it by ${p}.`, how: `${a} is ${p}%, so 1% is ${a} ÷ ${p} = ${w / 100}. The whole is 100%: ${w / 100} × 100 = ${w}.`,
    steps: [
      { say: `The part is ${a}, and it is ${p}%. The whole is missing.`, line: `${F(p, 100)} = ${F(a, '?')}` },
      { say: `Find 1% first. ${a} is ${p}%, so divide by ${p}.`, line: `${a} ÷ ${p} = <b>${w / 100}</b>` },
      { say: `The whole is 100%, so take 100 of those. It is ${w}.`, line: `${w / 100} × 100 = <b>${w}</b>` },
    ],
  };
  return {
    a, miss: slips(a, [[w / 100, `That is 1%. Take ${p} of those.`], [w * p, `That is ${w} × ${p}. A percent is out of 100, so divide by 100.`], [100 * w / p, `Here ${w} is the whole, so the part is smaller.`]]),
    tip: `First find 1%. ${w} is 100%, so divide it by 100.`, how: `${w} is 100%, so 1% is ${w} ÷ 100 = ${w / 100}. ${p}% is ${p} of those: ${w / 100} × ${p} = ${a}.`,
    steps: [
      { say: `The whole is ${w}. You need ${p}% of it, and that is the part.`, line: `${F(p, 100)} = ${F('?', w)}` },
      { say: `Find 1% first. ${w} is 100%, so divide by 100.`, line: `${w} ÷ 100 = <b>${w / 100}</b>` },
      { say: `${p}% is ${p} of those. The part is ${a}.`, line: `${w / 100} × ${p} = <b>${a}</b>` },
    ],
  };
}
/** A bar with numbers above it and percents below it. filled: how many percent of it are filled. */
function percentBar(part: string, whole: string, percent: string, filled: number) {
  const w = 2.8 * filled, at = (px: number, y: number, s: string, k: string) => say(px, y, s, s === '?' ? `${k} t2` : k);
  return drawing(126, `A bar that is partly filled. Numbers are above it and percents below it. The whole bar is ${whole === '?' ? 'an unknown number' : whole}, or 100%. The filled part is ${part === '?' ? 'an unknown number' : part}, or ${percent === '?' ? 'an unknown percent' : percent}.`,
    box(20, 40, 280, 44, 'k0') + box(20, 40, w, 44, 'k1 hi') + say(20, 28, '0', 'st mute') + at(300, 28, whole, 'end') + at(20 + w, 28, part, '') + say(20, 110, '0%', 'st mute') + say(300, 110, '100%', 'end') + at(20 + w, 110, percent, ''));
}

/** The numbers on the side of a ladder for two numbers, and the pairs from top to bottom. */
function ladderOf(gs: number[]) {
  const g = pick(gs); let m, n; do { m = rnd(2, 7); n = rnd(2, 7); } while (gcd(m, n) > 1 || g * Math.max(m, n) > 30 || g === m * n);
  const side: number[] = [], rows = [[g * m, g * n]];
  for (let left = g, z = 2; left > 1;) if (left % z) z++; else { side.push(z); left /= z; rows.push(rows[rows.length - 1].map(k => k / z)); }
  return { m, n, g, side, rows, a: g * m, b: g * n, lcm: g * m * n };
}
/** The ladder: the numbers on the left divide the pair next to them, and what comes out is below. */
const ladderFigure = (side: number[], rows: (number | string)[][]) => drawing(50 * rows.length + 8, `A ladder. The ${side.length > 1 ? 'numbers on its side are' : 'number on its side is'} ${list(side)}. The pairs from top to bottom are ${rows.map(row => row.join(' and ')).join(', ')}.`,
  rows.map(([a, b], k) => (k < side.length ? line(`M116 ${12 + 50 * k}v38h140`, 'w0') + say(88, 40 + 50 * k, side[k], 'big t1') : '') + say(158, 40 + 50 * k, a, `big ${a === '?' ? 't2' : ''}`) + say(224, 40 + 50 * k, b, `big ${b === '?' ? 't2' : ''}`)).join(''));
/** Multiplies some numbers, two at a time. */
function multiply(all: number[], why: string, end: string): Stop[] {
  return all.map((next, k) => {
    const made = all.slice(0, k + 1).reduce((s, z) => s * z, 1), left = all.slice(k + 1), before = made / next, tail = left.slice(1).map(z => ` × ${z}`).join('');
    if (!k) return { say: why, line: `<u>${made} × ${left[0]}</u>${tail}` };
    return { say: `${before} × ${next} is ${c(made)}.${left.length ? '' : ` ${end}`}`, line: left.length ? `= <u><b>${made}</b> × ${left[0]}</u>${tail}` : `= <b>${c(made)}</b>` };
  });
}
function ladderSteps({ side, rows, m, n, g }: ReturnType<typeof ladderOf>, lcm: boolean): Stop[] {
  return [
    ...side.map((z, k): Stop => ({
      say: `${k ? '' : 'Write the two numbers next to each other. '}${z} divides both ${rows[k][0]} and ${rows[k][1]}. Write ${z} on the side, and ${list(rows[k + 1])} below.`, pic: ladderFigure(side.slice(0, k + 1), rows.slice(0, k + 2)),
    })),
    { say: `Only 1 divides both ${m} and ${n}. So the ladder is finished.` },
    ...lcm ? multiply([...side, m, n], 'The LCM needs the side and the bottom. Multiply them all.', 'That is the LCM.')
      : side.length > 1 ? multiply(side, 'The GCF is the side. Multiply it.', 'That is the GCF.') : [{ say: `Only ${g} is on the side. So it is the GCF.`, line: `GCF = <b>${g}</b>` }],
  ];
}

export const GRADE6: Record<string, Make[]> = {
  div8: [
    eightQ,
    () => {
      let t; do t = 10 * rnd(10, 99); while (t % 8 === 0);
      const n = `${rnd(1, 9)},${t / 10}?`, left = t % 8, a = 8 - left;
      return {
        q: `The number ${n} is divisible by 8. What is its last digit?`, a,
        miss: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => d !== a).map(d => [d, `Then the last three digits make ${t + d}, and ${t + d} ÷ 8 has ${(t + d) % 8} left over.`]),
        tip: `Only the last three digits matter. Put a 0 at the end first, and divide ${t} by 8.`,
        how: `${t} ÷ 8 is ${Math.floor(t / 8)}, with ${left} left over. ${a} more make another 8, so the number ends in ${t + a}.`,
        steps: [
          { say: '8 goes into every thousand. So only the last three digits matter. Put a 0 at the end for now.', line: `${t / 10}? → ${t}` },
          { say: `Divide ${t} by 8. You have ${left} left over.`, line: `${t} ÷ 8 = ${Math.floor(t / 8)}, ${left} left over` },
          { say: `${left} is not a full 8. How many more do you need?`, line: `8 − ${left} = <b>${a}</b>` },
          { say: `Add ${a}, and nothing is left over. So the last digit is ${a}.`, line: `${t} + ${a} = <b>${t + a}</b>` },
        ],
      };
    },
    () => {
      const [fits, not] = mix(), good = some(fits, () => pick([1000 * rnd(1, 9) + 8 * rnd(13, 124), 1000 * rnd(1, 9) + 8 * rnd(13, 124), 1000 * rnd(2, 9)]));
      // The last digit is an 8, or the last two digits make a multiple of 8, but it does not work.
      const bad = some(not, () => { let n; do n = 1000 * rnd(1, 9) + 100 * rnd(1, 9) + pick([10 * rnd(1, 9) + 8, 8 * rnd(2, 12)]); while (n % 8 === 0); return n; });
      const all = shuffle([...good, ...bad]);
      return {
        kind: 'all', q: 'Which numbers are divisible by 8?', all: all.map(n => ({ x: c(n), fits: n % 8 === 0, why: eightTest(n) })),
        how: 'Look at the last three digits of each number. They have to make a multiple of 8.',
        steps: all.map((n, k) => {
          const t = n % 1000;
          return { say: `${k ? '' : 'Look at the last three digits and divide them by 8. '}${c(n)}: ${t % 8 ? 'something is left over, so it does not fit.' : t ? 'nothing is left over, so it fits.' : 'only thousands, and 8 goes into 1,000. It fits.'}`, line: t ? `${t} ÷ 8 = ${Math.floor(t / 8)}${t % 8 ? `, ${t % 8} left over` : ''}` : '1,000 ÷ 8 = 125' };
        }),
      };
    },
    () => {
      const t = 200 * rnd(0, 4) + 100 + 8 * rnd(2, 12), n = 1000 * rnd(1, 9) + t, end = t % 100, times = Math.floor(t / 8);
      const [lines, a, why] = pick<Work>([
        [[`Is ${c(n)} divisible by 8?`, `The test for 8 uses the last two digits: ${end}.`, `${end} ÷ 8 = ${end / 8}, with nothing left over.`, `So ${c(n)} is divisible by 8.`], 1, `The last two digits are the test for 4. For 8 you need the last three: ${t}.`],
        [[`Is ${c(n)} divisible by 8?`, `The last three digits make ${t}.`, `${t} ÷ 8 = ${times}, with nothing left over.`, `So ${c(n)} is divisible by 8.`], 2, `8 × ${times} is ${8 * times}, not ${t}. So 4 is left over.`],
      ]);
      return {
        kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `${t} ÷ 8 is ${times}, with 4 left over. So 8 does not go into ${c(n)}.`,
        steps: [
          { say: '8 goes into every thousand. So look at the last three digits.', line: `${c(n).slice(0, 2)}<b>${t}</b>` },
          { say: 'Halve them three times. This is the first time.', line: `${t} ÷ 2 = <b>${t / 2}</b>` },
          { say: 'Halve it again.', line: `${t / 2} ÷ 2 = <b>${t / 4}</b>` },
          { say: `${t / 4} is odd, so you cannot halve it once more. 8 does not go into ${c(n)}.`, line: `${t / 4} ÷ 2 = ${(t / 4 - 1) / 2}, 1 left over` },
        ],
      };
    },
    () => ({ ...eightQ(), q: 'A factory puts 8 batteries in each pack. Which number of batteries fills the packs with none left over?' }),
  ],
  div11: [
    () => { const p = divQ(11, elevenTest); return { ...p, steps: elevenSteps(Number(p.a.replace(',', ''))) }; },
    () => {
      let p, r; do { p = rnd(1, 9); r = rnd(0, 9); } while (p + r === 10);
      const sum = p + r, big = sum > 10, a = big ? sum - 11 : sum;
      return {
        q: `The number ${p}?${r} is divisible by 11. What is the digit in the middle?`, a,
        miss: slips(a, [[sum, `${sum} is more than one digit. The two sums may also be 11 apart.`], [Math.abs(p - r), 'Add the first and the last digit. Then compare the sum with the middle one.']]),
        tip: `Add the first and the last digit: ${p} + ${r}. The middle digit has to match that sum, or be 11 away from it.`,
        how: big ? `${p} + ${r} = ${sum}. The middle digit has to be 11 less: ${sum} − 11 = ${a}.` : `${p} + ${r} = ${sum}. With ${sum} in the middle, ${sum} − ${sum} = 0.`,
        steps: [
          { say: 'Take every other digit, the first and the last. Add them.', line: `${p} + ${r} = <b>${sum}</b>` },
          ...big ? [
            { say: `Now subtract the middle digit. The result has to be 0 or 11. It cannot be 0, because ${sum} is not one digit.`, line: `${sum} − ? = 11` },
            { say: `So the middle digit is 11 less than ${sum}.`, line: `? = <u>${sum} − 11</u>` },
            { say: `It is ${a}. The number is ${p}${a}${r}.`, line: `? = <b>${a}</b>` },
          ] : [
            { say: 'Now subtract the middle digit. The result has to be 0 or 11. It cannot be 11, so it is 0.', line: `${sum} − ? = 0` },
            { say: `Then the middle digit is the same as the sum, ${a}. The number is ${p}${a}${r}.`, line: `? = <b>${a}</b>` },
          ],
        ],
      };
    },
    () => {
      const [fits, not] = mix(), good = some(fits, () => 11 * rnd(11, 900));
      // The same digit three times, one more or less than a multiple of 11, or digits that add up to 11.
      const bad = some(not, () => { let n; do n = pick([111 * rnd(1, 9), 11 * rnd(11, 900) + pick([-1, 1]), rnd(1001, 9999)]); while (n % 11 === 0 || n > 1000 && n % 11 !== 1 && n % 11 !== 10 && dsum(n) !== 11); return n; });
      return {
        kind: 'all', q: 'Which numbers are divisible by 11?', all: shuffle([...good, ...bad]).map(n => ({ x: c(n), fits: n % 11 === 0, why: elevenTest(n) })),
        how: `Add every other digit, add the rest, and subtract. ${c(good[0])} gives ${everyOther(good[0]).left}, so it fits. ${c(bad[0])} gives ${everyOther(bad[0]).left}, so it does not.`,
        steps: [...elevenSteps(good[0], `Test ${c(good[0])}. `), ...elevenSteps(bad[0], `Now test ${c(bad[0])}. `), { say: 'Test the others in the same way. The result has to be 0 or a multiple of 11.', line: '0, 11, 22, …' }],
      };
    },
    () => {
      let n, w; do { n = 11 * rnd(100, 900); w = everyOther(n); } while (w.left !== 11 || (w.big + w.small) % 11 === 0 || n % 10 === 0);
      const [p, q, r, s] = digits(n), sums = `${p} + ${r} = ${w.one} and ${q} + ${s} = ${w.two}`, [low, high] = [p + q, r + s].sort((u, v) => u - v);
      const [lines, a, why] = pick<Work>([
        [[`Is ${c(n)} divisible by 11?`, sums, `${w.big} + ${w.small} = ${w.big + w.small}`, `${w.big + w.small} is not a multiple of 11, so no.`], 2, `The smaller sum is subtracted, not added: ${w.big} − ${w.small} = 11.`],
        [[`Is ${c(n)} divisible by 11?`, sums, `${w.big} − ${w.small} = 11`, '11 is not 0, so no.'], 3, '11 is fine too. The result has to be 0 or a multiple of 11.'],
        ...(high - low) % 11 ? [[[`Is ${c(n)} divisible by 11?`, `${p} + ${q} = ${p + q} and ${r} + ${s} = ${r + s}`, `${high} − ${low} = ${high - low}`, `${high - low} is not a multiple of 11, so no.`], 1, `Those digits are next to each other. Take every other digit: ${p} + ${r} and ${q} + ${s}.`] satisfies Work] : [],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `${sums}. Then ${w.big} − ${w.small} = 11, so 11 goes into ${c(n)}.`, steps: elevenSteps(n) };
    },
    () => {
      const good = 11 * rnd(11, 60), bad = some(3, () => { let n; do n = rnd(121, 660); while (n % 11 === 0); return n; });
      return { q: 'A soccer team has 11 players. Which number of players makes full teams, with nobody left over?', ...one(good, bad), no: Object.fromEntries(bad.map(n => [n, elevenTest(n)])), how: elevenTest(good), steps: elevenSteps(good) };
    },
  ],
  pemdas: [
    () => {
      const b = rnd(2, 5), k = rnd(2, 6), e = rnd(3, 5), p = rnd(2, 9), s = e * e, sum = p + k * s;
      return {
        q: `${p} + ${b * k} ÷ ${b} × ${X(e, 2)} = ?`, a: sum,
        miss: [[(p + b * k) / b * s, 'Adding comes last, after ÷ and ×.'], [p + k * 2 * e, `${X(e, 2)} is ${e} × ${e}, not ${e} × 2.`], [p + k / s, 'Do ÷ and × from left to right. Here ÷ comes first.'], [p + (k * e) ** 2, `Only the ${e} is squared. Do that before you multiply.`]],
        tip: `First do the exponent: ${X(e, 2)}. Then ÷ and ×, and + last.`,
        how: `${X(e, 2)} = ${s}. Then ${b * k} ÷ ${b} = ${k}, and ${k} × ${s} = ${k * s}. Last, add ${p} to get ${sum}.`,
        steps: [
          { say: 'There are no parentheses, so the exponent comes first.', line: `${p} + ${b * k} ÷ ${b} × <u>${X(e, 2)}</u>` },
          { say: `${X(e, 2)} is ${e} × ${e}. It turns into ${s}.`, line: `= ${p} + <u>${b * k} ÷ ${b}</u> × <b>${s}</b>` },
          { say: `Now ÷ and ×, from left to right. The ÷ comes first here. ${b * k} ÷ ${b} is ${k}.`, line: `= ${p} + <u><b>${k}</b> × ${s}</u>` },
          { say: `${k} × ${s} is ${k * s}.`, line: `= <u>${p} + <b>${k * s}</b></u>` },
          { say: `The + comes last. ${p} + ${k * s} is ${sum}.`, line: `= <b>${sum}</b>` },
        ],
      };
    },
    () => {
      const x = rnd(2, 7), y = rnd(1, 7), a = rnd(3, 6), b = rnd(2, 9), t = a * (x + y);
      return {
        q: `${b + t} − ${a} × (${x} + ${y}) = ?`, a: b,
        miss: [[(b + t - a) * (x + y), '× comes before −. Subtract last.'], [b + t - a * x + y, `The parentheses come first. Add ${x} and ${y} before you multiply.`]],
        tip: `Start in the parentheses: ${x} + ${y}.`,
        how: `${x} + ${y} = ${x + y}. Then ${a} × ${x + y} = ${t}, and ${b + t} − ${t} = ${b}.`,
        steps: [
          { say: 'The parentheses come first.', line: `${b + t} − ${a} × <u>(${x} + ${y})</u>` },
          { say: `${x} + ${y} is ${x + y}.`, line: `= ${b + t} − <u>${a} × <b>${x + y}</b></u>` },
          { say: `× comes before −. ${a} × ${x + y} is ${t}.`, line: `= <u>${b + t} − <b>${t}</b></u>` },
          { say: `Subtract last. ${b + t} − ${t} is ${b}.`, line: `= <b>${b}</b>` },
        ],
      };
    },
    () => {
      const b = rnd(2, 4), c = rnd(2, 4), k = rnd(2, 5), p = rnd(2, 9), n = b * c * k, first = pick([true, false]);
      // Either the ÷ and the × are done in the wrong order, or the + comes too early.
      const [lines, a, why] = first
        ? [[`${p} + ${n} ÷ ${b} × ${c}`, `= ${p} + ${n} ÷ ${b * c}`, `= ${p} + ${k}`, `= ${p + k}`], 1, `÷ and × go from left to right. ${n} ÷ ${b} comes first, and that is ${c * k}.`] as const
        : [[`${p} + ${n} ÷ ${b} × ${c}`, `= ${p} + ${c * k} × ${c}`, `= ${p + c * k} × ${c}`, `= ${(p + c * k) * c}`], 2, `× comes before +. ${c * k} × ${c} is ${c * k * c}, and the ${p} is added last.`] as const;
      return {
        kind: 'mistake', q: 'Which line has the mistake?', lines: [...lines], a, why,
        how: `${n} ÷ ${b} = ${c * k}, then ${c * k} × ${c} = ${c * k * c}, and ${p} + ${c * k * c} = ${p + c * k * c}.`,
        steps: [
          { say: '÷ and × come before +. Go from left to right.', line: `${p} + <u>${n} ÷ ${b}</u> × ${c}` },
          { say: `${n} ÷ ${b} is ${c * k}.`, line: `= ${p} + <u><b>${c * k}</b> × ${c}</u>` },
          { say: `${c * k} × ${c} is ${c * k * c}.`, line: `= <u>${p} + <b>${c * k * c}</b></u>` },
          { say: 'The + comes last.', line: `= <b>${p + c * k * c}</b>` },
        ],
      };
    },
    () => {
      const a = rnd(2, 9), b = rnd(2, 5), d = rnd(2, 6), e = rnd(1, 5), c = b * (d + e), inside = pick([true, false]), one = `${a} + ${c}`, two = `${c} ÷ ${inside ? `(${d} + ${e})` : b}`, three = `${d} + ${e}`;
      return inside ? {
        q: `What do you work out first in ${a} + ${two}?`, a: three, choices: shuffle([one, `${c} ÷ ${d}`, three]), no: { [one]: 'Adding comes last here. Look for the parentheses.', [`${c} ÷ ${d}`]: `The ${d} is inside the parentheses. Finish those first.` },
        how: `Parentheses come first, so start with ${three} = ${d + e}.`,
        steps: [{ say: 'Look for parentheses first. They come before everything else.', line: `${a} + ${c} ÷ <u>(${three})</u>` }, { say: `So ${three} is first. It is ${d + e}.`, line: `= ${a} + ${c} ÷ <b>${d + e}</b>` }],
      } : {
        q: `What do you work out first in ${a} + ${two} − ${e}?`, a: two, choices: shuffle([one, two, `${b} − ${e}`]), no: { [one]: '÷ comes before +, even when the + is on the left.', [`${b} − ${e}`]: '÷ comes before −.' },
        how: `÷ comes before + and −, so start with ${two} = ${c / b}.`,
        steps: [{ say: 'There are no parentheses and no exponents. So look for × and ÷.', line: `${a} + <u>${two}</u> − ${e}` }, { say: `So ${two} is first. It is ${c / b}.`, line: `= ${a} + <b>${c / b}</b> − ${e}` }],
      };
    },
  ],
  gcflcm: [
    () => {
      const { a, b, g, lcm, product } = pairOf();
      return {
        q: `Two numbers are ${a} and ${b}. Their GCF is ${g}. What is their LCM?`, a: lcm,
        miss: [[product, 'That is the two numbers multiplied. Now divide it by the GCF.'], [g, `That is the GCF. Multiply ${a} and ${b}, then divide by it.`]],
        tip: `First multiply ${a} × ${b}. That is the same as GCF × LCM.`,
        how: `${a} × ${b} = ${c(product)}, and ${c(product)} ÷ ${g} = ${lcm}.`,
        steps: [
          { say: `GCF × LCM is the same as ${a} × ${b}. So multiply the two numbers first.`, line: `${a} × ${b} = <b>${c(product)}</b>` },
          { say: `So ${g} × LCM is ${c(product)}. Divide by ${g} to get the LCM. It is ${lcm}.`, line: `${c(product)} ÷ ${g} = <b>${lcm}</b>` },
        ],
      };
    },
    () => {
      const { a, b, g, lcm, product } = pairOf();
      return {
        q: `Two numbers have GCF ${g} and LCM ${lcm}. One of the numbers is ${a}. What is the other one?`, a: b,
        miss: slips(b, [[product, `That is GCF × LCM, or the two numbers multiplied. Now divide it by ${a}.`], [lcm / a, `That is ${lcm} ÷ ${a}. Multiply the LCM by the GCF first.`], [lcm - a, 'The two numbers are multiplied, not added. Start with GCF × LCM.']]),
        tip: `First multiply ${g} × ${lcm}. That is the same as the two numbers multiplied.`,
        how: `${g} × ${lcm} = ${c(product)}, and ${c(product)} ÷ ${a} = ${b}.`,
        steps: [
          { say: 'You know the GCF and the LCM. Multiply them.', line: `${g} × ${lcm} = <b>${c(product)}</b>` },
          { say: `The two numbers multiplied make ${c(product)} too. One of them is ${a}, so divide by ${a}. The other one is ${b}.`, line: `${c(product)} ÷ ${a} = <b>${b}</b>` },
        ],
      };
    },
    () => {
      const { a, b, g, lcm, product } = pairOf(), small = [1, 2, 3, 4, 5].filter(z => z < g && g % z === 0);
      return {
        q: `The LCM of ${a} and ${b} is ${lcm}. What is their GCF?`, a: g,
        miss: [[product, `That is ${a} × ${b}. Now divide it by the LCM.`], ...small.map((z): [number, string] => [z, `${z} goes into both numbers, but there is a bigger one.`])],
        tip: `First multiply ${a} × ${b}. That is the same as GCF × LCM.`,
        how: `${a} × ${b} = ${c(product)}, and ${c(product)} ÷ ${lcm} = ${g}.`,
        steps: [
          { say: `GCF × LCM is the same as ${a} × ${b}. So multiply the two numbers first.`, line: `${a} × ${b} = <b>${c(product)}</b>` },
          { say: `So GCF × ${lcm} is ${c(product)}. Divide by ${lcm} to get the GCF. It is ${g}.`, line: `${c(product)} ÷ ${lcm} = <b>${g}</b>` },
        ],
      };
    },
    () => {
      const { a, b, g, lcm, product } = pairOf(), first = `The GCF of ${a} and ${b} is ${g}. What is the LCM?`;
      const [lines, wrong, why] = pick<Work>([
        [[first, `${a} × ${b} = ${c(product)}`, `${c(product)} × ${g} = ${c(product * g)}`, `The LCM is ${c(product * g)}.`], 2, `${c(product)} is GCF × LCM. To get the LCM, divide by the GCF: ${c(product)} ÷ ${g} = ${lcm}.`],
        [[first, `${a} × ${b} = ${c(product)}`, `The LCM is ${c(product)}.`], 2, `${c(product)} is GCF × LCM. It still has to be divided by the GCF: ${c(product)} ÷ ${g} = ${lcm}.`],
        [[first, `${a} + ${b} = ${a + b}`, `${a + b} ÷ ${g} = ${(a + b) / g}`, `The LCM is ${(a + b) / g}.`], 1, `The two numbers are multiplied, not added: ${a} × ${b} = ${c(product)}.`],
      ]);
      return {
        kind: 'mistake', q: 'Which line has the mistake?', lines, a: wrong, why, how: `${a} × ${b} = ${c(product)}, and ${c(product)} ÷ ${g} = ${lcm}.`,
        steps: [
          { say: 'GCF × LCM is the same as the two numbers multiplied.', line: `${a} × ${b} = <b>${c(product)}</b>` },
          { say: `Divide by the GCF. The LCM is ${lcm}.`, line: `${c(product)} ÷ ${g} = <b>${lcm}</b>` },
        ],
      };
    },
  ],
  sq5: [
    () => {
      const a = rnd(1, 9), n = 10 * a + 5;
      return { q: `${X(n, 2)} = ?`, a: n * n, miss: [[100 * a * a + 25, `Multiply ${a} by the next number up, not by itself.`], [2 * n, `${X(n, 2)} is ${n} × ${n}, not ${n} × 2.`], [a * (a + 1) + 25, `Write the 25 after ${a * (a + 1)}. Do not add it.`]], tip: `Multiply the tens digit, ${a}, by the next number up.`, how: `${a} × ${a + 1} = ${a * (a + 1)}. Write 25 after it: ${c(n * n)}.`, steps: squareSteps(a) };
    },
    () => {
      const a = rnd(1, 9), n = 10 * a + 5, [what, unit] = pick([['garden', 'feet'], ['parking lot', 'meters'], ['field', 'meters'], ['courtyard', 'feet']]);
      return {
        q: `A square ${what} is ${n} ${unit} long on each side. What is its area?`, a: n * n, unit: `square ${unit}`,
        miss: [[4 * n, 'That is the distance around it. The area is side × side.'], [100 * a * a + 25, `Multiply ${a} by the next number up, not by itself.`], [2 * n, `The area is ${n} × ${n}, not ${n} + ${n}.`]],
        tip: `The area of a square is side × side, so ${n} × ${n}.`, how: `The area is ${n} × ${n}. ${a} × ${a + 1} = ${a * (a + 1)}, and with 25 after it that is ${c(n * n)}.`,
        steps: [{ say: 'The area of a square is side × side.', line: `${n} × ${n} = ${X(n, 2)}` }, ...squareSteps(a)],
      };
    },
    () => {
      const a = rnd(2, 9), n = 10 * a + 5, front = a * (a + 1);
      return {
        q: `${X('?', 2)} = ${c(n * n)}. What is the missing number?`, a: n,
        miss: [[n + 10, `${a} × ${a + 1} = ${front}. The smaller of the two is the tens digit.`], [a, 'That is only the tens digit. The number ends in 5.'], [n * n / 2, `The small 2 means “times itself”, not “times 2”.`]],
        tip: `${c(n * n)} ends in 25, so the missing number ends in 5. Now look at the ${front} in front of the 25.`,
        how: `${front} is ${a} × ${a + 1}. So the tens digit is ${a}, and the number is ${n}.`,
        steps: [
          { say: `${c(n * n)} ends in 25. So the missing number ends in 5. Cut off the 25, and look at what is in front.`, line: `<b>${front}</b> and 25` },
          { say: `Which two numbers next to each other make ${front}? They are ${a} and ${a + 1}.`, line: `${a} × ${a + 1} = <b>${front}</b>` },
          { say: `The smaller one, ${a}, is the tens digit. So the number is ${n}.`, line: `${X(`<b>${n}</b>`, 2)} = ${c(n * n)}` },
        ],
      };
    },
    () => {
      const a = rnd(2, 9), n = 10 * a + 5, up = a * (a + 1);
      const [lines, wrong, why] = pick<Work>([
        [[X(n, 2), `${a} × ${a} = ${a * a}`, 'Write 25 after it.', `The answer is ${c(100 * a * a + 25)}.`], 1, `Multiply ${a} by the next number up: ${a} × ${a + 1} = ${up}.`],
        [[X(n, 2), `${a} × ${a + 1} = ${up}`, `${up} + 25 = ${up + 25}`, `The answer is ${up + 25}.`], 2, `The 25 is written after the ${up}, not added to it. That makes ${c(n * n)}.`],
        [[X(n, 2), `The next number up from ${a} is ${a + 1}.`, `${a} + ${a + 1} = ${2 * a + 1}`, `Write 25 after it: ${c(100 * (2 * a + 1) + 25)}`], 2, `The two numbers are multiplied, not added: ${a} × ${a + 1} = ${up}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: wrong, why, how: `${a} × ${a + 1} = ${up}. Write 25 after it: ${c(n * n)}.`, steps: squareSteps(a) };
    },
  ],
  swap: [
    () => {
      const e = easyPercent(), { a, b, part, by, is } = e;
      return { q: `${a}% of ${b} = ?`, a: is, miss: [[a * b, `That is ${a} × ${b}. A percent is out of 100, so divide by 100.`], [a * b / 10, 'Divide by 100, not by 10.']], tip: `Swap it to ${b}% of ${a}. ${b}% is ${part}.`, how: `Swap it: ${b}% of ${a}. ${b}% is ${part}, and ${a} ÷ ${by} = ${is}.`, steps: swapSteps(e) };
    },
    () => {
      const { a, b } = easyPercent(), right = `${b}% of ${a}`;
      const no = { [`${a}% of 100`]: `${b} is missing here. Both numbers have to stay.`, [`${100 - a}% of ${b}`]: `${100 - a}% is what is left when you take away ${a}%. That is another part of ${b}.`, [`${b}% of ${100 - a}`]: `${100 - a} is not one of the two numbers. ${a} has to stay.` };
      return {
        q: `Which has the same answer as ${a}% of ${b}?`, ...one(right, Object.keys(no)), no, how: `${a} × ${b} ÷ 100 is the same as ${b} × ${a} ÷ 100. So the two numbers can trade places.`,
        steps: [
          { say: `Percent means “out of 100”. So write ${a}% of ${b} with × and ÷.`, line: `<u>${a}% of ${b}</u>` },
          { say: `It is ${a} × ${b} ÷ 100.`, line: `= <b><u>${a} × ${b}</u> ÷ 100</b>` },
          { say: 'The order does not matter when you multiply. So the two numbers can trade places.', line: `= <u><b>${b} × ${a}</b> ÷ 100</u>` },
          { say: `And that is ${b}% of ${a}.`, line: `= <b>${b}% of ${a}</b>` },
        ],
      };
    },
    () => {
      const e = easyPercent([25, 50]), { a, b, part, by, is } = e;
      const [lines, wrong, why] = pick<Work>([
        [[`${a}% of ${b}`, `= ${b}% of ${a}`, `= ${a} ÷ ${b}`, `= ${a / b}`], 2, `${b}% is ${part}. So divide by ${by}, not by ${b}.`],
        [[`${a}% of ${b}`, `= ${a} × ${b}`, `= ${c(a * b)}`], 1, `A percent is out of 100. So it is ${a} × ${b} ÷ 100.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: wrong, why, how: `Swap it: ${b}% of ${a}. ${b}% is ${part}, and ${a} ÷ ${by} = ${is}.`, steps: swapSteps(e) };
    },
    () => {
      const e = easyPercent([25, 50]), { a, b, part, by, is } = e;
      const q = b === 25 ? pick([`A class has 25 students. ${a}% of them walk to school. How many students is that?`, `A test has 25 questions. A student gets ${a}% of them right. How many questions is that?`]) : pick([`A bus has 50 seats, and ${a}% of them are taken. How many seats are taken?`, `A box has 50 beads, and ${a}% of them are red. How many beads are red?`]);
      return { q, a: is, miss: [[a, `${a} is the percent. It would be ${a} if there were 100 of them.`], [a * b, 'A percent is out of 100, so divide by 100.'], ...b - is === a ? [] : [[b - is, 'That is how many are left. The question asks for the others.'] satisfies [number, string]]], tip: `You need ${a}% of ${b}. ${b}% of ${a} has the same answer.`, how: `${a}% of ${b} is the same as ${b}% of ${a}. ${b}% is ${part}, and ${a} ÷ ${by} = ${is}.`, steps: swapSteps(e) };
    },
  ],
  fdiv: [
    () => {
      const whole = pick([true, false]), [p, q] = pick(PARTS), [a, b] = whole ? [rnd(2, 7), 1] : pick(PARTS.filter(z => z[0] * q !== z[1] * p));
      const first = over(a, b), top = a * q, bottom = b * p, g = gcd(top, bottom), show = over(top / g, bottom / g), stays = 'The first number stays as it is. Flip only the second one.';
      return {
        q: `${first} ÷ ${F(p, q)} = ?`, a: top / bottom, show, frac: 1,
        miss: [[a * p / (b * q), 'You multiplied, but you did not flip. Flip the second fraction first.'], [bottom / top, stays], [b * q / (a * p), stays]],
        tip: `Keep the first number. Flip ${F(p, q)}, then multiply.`,
        how: `Flip ${F(p, q)} to get ${F(q, p)}${p === 1 ? `, which is ${q}` : ''}. Then multiply: ${first} × ${over(q, p)} = ${over(top, bottom)}.${bottom === 1 || g === 1 ? '' : bottom === g ? ` That is ${top} ÷ ${bottom} = ${show}.` : ` Divide top and bottom by ${g}: ${show}.`}`,
        steps: divideSteps(a, b, p, q),
      };
    },
    () => {
      const { one, unit, parts, ask } = pick(FITS), [p, q] = pick(parts), n = p * rnd(Math.ceil(2 / p), Math.floor(12 / p)), a = n / p * q, part = F(p, q), [first, ...rest] = divideSteps(n, 1, p, q);
      return {
        q: ask(n, part), a,
        miss: slips(a, [[n * p / q, `That is ${n} × ${part}. One ${one} is less than 1 ${unit}, so the answer is more than ${n}.`], [n * q, `That is how many times ${F(1, q)} ${unit} fits. One ${one} is ${p} of those.`]]),
        tip: `How many times does ${part} fit in ${n}? That is ${n} ÷ ${part}.`,
        how: `${n} ÷ ${part} = ${n} × ${over(q, p)}, and that is ${p === 1 ? a : `${n * q} ÷ ${p} = ${a}`}.`,
        steps: [{ ...first, say: `How many times does ${part} fit in ${n}? That is a division. Flip ${part}, then multiply.` }, ...rest],
      };
    },
    () => {
      const FROM = PARTS.filter(([top]) => top > 1); let a, b, p, q; do { [a, b] = pick(FROM); [p, q] = pick(FROM); } while (a * q === b * p || (a + q) * b * p === (b + p) * a * q);
      const [one, two] = [F(a, b), F(p, q)];
      const [lines, wrong, why] = pick<Work>([
        [[`${one} ÷ ${two}`, `= ${one} × ${two}`, `= ${F(a * p, b * q)}`], 1, `The ÷ became ×, but ${two} was not flipped. It has to be ${one} × ${F(q, p)}.`],
        [[`${one} ÷ ${two}`, `= ${F(b, a)} × ${two}`, `= ${F(b * p, a * q)}`], 1, `The wrong fraction was flipped. Keep ${one} and flip ${two}.`],
        [[`${one} ÷ ${two}`, `= ${one} × ${F(q, p)}`, `= ${F(a + q, b + p)}`], 2, `The tops and the bottoms were added. Multiply them: ${a} × ${q} = ${a * q} and ${b} × ${p} = ${b * p}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: wrong, why, how: `Keep ${one}, flip ${two} and multiply: ${one} × ${F(q, p)} = ${F(a * q, b * p)}.`, steps: divideSteps(a, b, p, q) };
    },
    () => {
      let a, b, p, q; do { [a, b] = pick(PARTS); [p, q] = pick(PARTS); } while (a * q === b * p || a === 1 || p === 1);
      const [one, two] = [F(a, b), F(p, q)], right = `${one} × ${F(q, p)}`;
      const no = { [`${one} × ${two}`]: `Only the sign changed here. ${two} has to be flipped too.`, [`${F(b, a)} × ${two}`]: `The wrong fraction is flipped. ${one} stays as it is.`, [`${F(b, a)} × ${F(q, p)}`]: `Both fractions are flipped. ${one} stays as it is.` };
      return {
        q: `Which has the same answer as ${one} ÷ ${two}?`, a: right, choices: shuffle([right, ...Object.keys(no)]), no, how: `Dividing by ${two} is the same as multiplying by ${F(q, p)}. The ${one} stays.`,
        steps: divideSteps(a, b, p, q).slice(0, 2),
      };
    },
    () => {
      const less = pick([true, false]), [p, q] = less ? pick(PARTS) : pick([[3, 2], [4, 3], [5, 4], [5, 3], [5, 2]]), n = p * rnd(Math.ceil(3 / p), Math.floor(12 / p)), a = n / p * q, [more, fewer] = ['More', 'Less'];
      return {
        q: `Is ${n} ÷ ${F(p, q)} more or less than ${n}?`, a: less ? more : fewer, choices: [more, fewer],
        no: less ? { [fewer]: `${F(p, q)} is less than 1. So it fits in ${n} more than ${n} times.` } : { [more]: `${F(p, q)} is more than 1. So it fits in ${n} fewer than ${n} times.` },
        how: `${F(p, q)} is ${less ? 'less' : 'more'} than 1, so it fits in ${n} ${less ? 'more' : 'fewer'} than ${n} times. ${n} ÷ ${F(p, q)} = ${a}.`,
        steps: [...divideSteps(n, 1, p, q), { say: `${a} is ${less ? 'more' : 'less'} than ${n}. That is because ${F(p, q)} is ${less ? 'less' : 'more'} than 1.`, line: `${a} ${less ? '&gt;' : '&lt;'} ${n}` }],
      };
    },
  ],
  eighth: [
    () => {
      const n = pick([1, 3, 5, 7]), percent = n * 12.5, asDecimal = pick([true, false]);
      const [one, unit, a] = asDecimal ? [.125, '', n / 8] : [12.5, '%', percent];
      return {
        q: `${F(n, 8)} as a ${asDecimal ? 'decimal' : 'percent'} is ?`, a, unit,
        miss: asDecimal
          ? [[percent, 'That is the percent. Divide it by 100 to get the decimal.'], [n * 1.25, 'Move the point one more place to the left.'], [n + .8, `The line in a fraction means divide. ${F(n, 8)} is ${n} ÷ 8.`]]
          : [[n / 8, 'That is the decimal. Multiply it by 100 to get the percent.'], [n * 1.25, 'Move the point one more place to the right.'], [n * 12, `${F(1, 8)} is 12.5%, not 12%.`]],
        tip: n > 1 ? `${F(1, 8)} is ${one}${unit}. Take ${n} of them.` : `${F(1, 8)} is half of a quarter, and a quarter is ${2 * one}${unit}.`,
        how: `A quarter is ${2 * one}${unit}, and ${F(1, 8)} is half of that: ${one}${unit}.${n > 1 ? ` ${n} × ${one}${unit} = ${a}${unit}.` : ''}`,
        steps: [
          { say: `Start with a quarter. It is ${2 * one}${unit}.`, line: `${F(1, 4)} = ${2 * one}${unit}` },
          { say: 'An eighth is half of a quarter. So divide by 2.', line: `${2 * one}${unit} ÷ 2 = <b>${one}${unit}</b>` },
          ...n > 1 ? [{ say: `${F(n, 8)} is ${n} of those.`, line: `${n} × ${one}${unit} = <b>${a}${unit}</b>` }] : [],
        ],
      };
    },
    () => {
      const n = rnd(2, 7), percent = n * 12.5, [value, one] = pick([true, false]) ? [`${percent}%`, '12.5%'] : [`${n / 8}`, '0.125'];
      return {
        q: `${value} = ${F('?', 8)}. What is the missing number?`, a: n, miss: [[percent, `That is how many hundredths it is. The fraction is out of 8.`]],
        tip: `${F(1, 8)} is ${one}. How many times does it fit in ${value}?`, how: `${F(1, 8)} is ${one}. It fits ${n} times in ${value}, so the fraction is ${F(n, 8)}.`,
        steps: [
          { say: `The fraction is out of 8. So first think of one eighth. It is ${one}.`, line: `${F(1, 8)} = ${one}` },
          { say: `How many times does ${one} fit in ${value}? Divide to find it.`, line: `${value} ÷ ${one} = <b>${n}</b>` },
          { say: `So ${value} is ${n} eighths.`, line: `${value} = ${F(`<b>${n}</b>`, 8)}` },
        ],
      };
    },
    () => {
      const { most, unit, ask } = pick(EIGHTHS), n = pick([1, 3, 5, 7]), one = rnd(unit === 'minutes' ? 10 : 2, most), all = 8 * one, percent = `${n * 12.5}%`;
      return {
        q: ask(all, percent), a: n * one, unit,
        miss: n > 1 ? [[one, `That is one eighth. ${percent} is ${n} eighths.`]] : [[+(all / 12.5).toFixed(4), 'Divide by 8, because 12.5% is one eighth.']],
        tip: `${percent} is ${F(n, 8)}. First find one eighth of ${all}.`, how: `${percent} is ${F(n, 8)}. One eighth of ${all} is ${all} ÷ 8 = ${one}.${n > 1 ? ` ${n} × ${one} = ${n * one}.` : ''}`,
        steps: [
          { say: n > 1 ? `12.5% is one eighth. ${percent} is ${n} times as much.` : '12.5% is one eighth.', line: `${percent} = ${F(n, 8)}` },
          { say: `Find one eighth of ${all}. Divide by 8.`, line: `${all} ÷ 8 = <b>${one}</b>` },
          ...n > 1 ? [{ say: `Now take ${n} of those.`, line: `${n} × ${one} = <b>${n * one}</b>` }] : [],
        ],
      };
    },
    () => {
      const n = pick([1, 3, 5, 7]), percent = n * 12.5;
      return {
        q: 'What percent of the bar is filled?', pic: parts(8, n), a: percent, unit: '%',
        miss: [[n, `${n} of the 8 parts ${n > 1 ? 'are' : 'is'} filled. What percent is one part?`], [10 * n, 'The bar has 8 parts, not 10. One part is more than 10%.'], [100 - percent, 'That is the part that is not filled.'], [n / 8, 'That is the decimal. Multiply it by 100 to get the percent.']],
        tip: 'The bar is cut into 8 equal parts. The whole bar is 100%.', how: `One of 8 parts is 100% ÷ 8 = 12.5%.${n > 1 ? ` ${n} parts are ${n} × 12.5% = ${percent}%.` : ''}`,
        steps: [
          { say: `The whole bar is 100%. It is cut into 8 equal parts${n > 1 ? '' : ', and 1 of them is filled'}.`, line: '100% ÷ 8 = <b>12.5%</b>' },
          ...takeEighths(n, `${n} parts are filled. So take ${n} times 12.5%.`),
        ],
      };
    },
    () => {
      const n = pick([1, 3, 5, 7]), percent = n * 12.5;
      return {
        kind: 'place', q: `Where is ${F(n, 8)} on this line?`, from: 0, to: 100, snap: 12.5, every: 12.5, marks: [[0, '0%'], [50, '50%'], [100, '100%']], a: percent, show: `${percent}%`,
        miss: [[100 - percent, `Count from 0%. ${F(n, 8)} is ${n < 4 ? 'less' : 'more'} than half.`]], tip: `${F(4, 8)} is half, so it is at 50%. Is ${F(n, 8)} more or less?`,
        how: `The line has 8 equal parts from 0% to 100%. ${F(n, 8)} is ${n} part${n > 1 ? 's' : ''} from 0%, at ${percent}%.`,
        steps: [
          { say: `The line goes from 0% to 100% in 8 equal parts. So one part is an eighth${n > 1 ? '' : ', and you go 1 part to the right'}.`, line: '100% ÷ 8 = <b>12.5%</b>' },
          ...takeEighths(n, `Go ${n} parts to the right from 0%.`),
        ],
      };
    },
  ],
  third: [
    () => {
      const n = 3 * rnd(4, 33), two = rnd(0, 1), a = n / 3 * (1 + two), [percent, words] = THIRDS[two];
      return {
        q: `${percent} of ${n} = ?`, a,
        miss: [two ? [n / 3, 'That is one third. This one asks for two thirds.'] : [n / 3 * 2, 'That is two thirds. This one asks for one third.'], [+(n * (two ? .66 : .33)).toFixed(4), `${two ? '66% is a bit less than two thirds' : '33% is a bit less than one third'}. Divide by 3 to get it exactly.`], [n * 3, 'Divide by 3. A part is smaller than the whole.']],
        tip: `${percent} is ${words}. First find one third of ${n}.`, how: `${percent} is ${words}. ${n} ÷ 3 = ${n / 3}${two ? `, and 2 × ${n / 3} = ${a}` : ''}.`, steps: thirdSteps(n, two),
      };
    },
    () => {
      const group = rnd(1, 4), two = rnd(0, 1), n = 3 * group, filled = group * (1 + two), a = THIRDS[two][0], tens = `${10 * filled}%`, quarters = two ? '75%' : '25%';
      return {
        q: 'What percent of the bar is filled?', pic: parts(n, filled), ...one(a, [THIRDS[1 - two][0], tens, quarters]),
        no: { [THIRDS[1 - two][0]]: `That is ${THIRDS[1 - two][1]}. Look at how much of the bar is filled.`, [tens]: `The bar has ${n} parts, not 10.`, [quarters]: `${quarters} is ${two ? 'three quarters' : 'one quarter'}. Here it is ${THIRDS[two][1]}.` },
        how: `${filled} of ${n} parts is ${THIRDS[two][1]} of the bar. That is ${a}.`,
        steps: [
          { say: `${filled} of the ${n} parts ${filled > 1 ? 'are' : 'is'} filled.`, line: group > 1 ? `<u>${F(filled, n)}</u>` : F(filled, n) },
          ...group > 1 ? [{ say: `Divide the top and the bottom by ${group}. It is ${THIRDS[two][1]}.`, line: `= <b>${F(1 + two, 3)}</b>` }] : [],
          { say: 'The whole bar is 100%. A third of it is 33⅓%.', line: '100% ÷ 3 = <b>33⅓%</b>' },
          ...two ? [{ say: 'Two thirds is two of those.', line: '2 × 33⅓% = <b>66⅔%</b>' }] : [],
        ],
      };
    },
    () => {
      const third = rnd(4, 25), two = rnd(0, 1), known = third * (1 + two), a = 3 * third, [percent, words] = THIRDS[two];
      return {
        q: `${percent} of a number is ${known}. What is the number?`, a,
        miss: two ? [[3 * known, `${known} is two thirds, so it is two parts. Find one part first.`], [third, 'That is one third. The number has 3 of those.'], [2 * third * 2 / 3, `That is two thirds of ${known}. But ${known} is the part, so the number is bigger.`]] : [[known / 3, `That is a third of ${known}. But ${known} is the third, so the number is bigger.`], [2 * known, 'That is two thirds of the number. You need three.']],
        tip: `${percent} is ${words}. So ${known} is ${two ? '2 of 3' : '1 of 3'} equal parts.`, how: two ? `${known} is two thirds, so one third is ${known} ÷ 2 = ${third}. The number is 3 × ${third} = ${a}.` : `${known} is one third. The number is 3 × ${known} = ${a}.`,
        steps: [
          { say: `${percent} is ${words}. So ${known} is ${two ? '2 of 3' : '1 of 3'} equal parts of the number.`, line: `${F(1 + two, 3)} of ? = ${known}` },
          ...two ? [{ say: 'Find one part. Divide by 2.', line: `${known} ÷ 2 = <b>${third}</b>` }] : [],
          { say: `The whole number is 3 of those parts. It is ${a}.`, line: `3 × ${third} = <b>${a}</b>` },
        ],
      };
    },
    () => {
      const third = rnd(4, 30), n = 3 * third;
      const [lines, a, why] = pick<Work>([
        [[`66⅔% of ${n}`, `66⅔% is ${F(2, 3)}`, `${n} ÷ 3 = ${third}`, `The answer is ${third}.`], 3, `${third} is only one third. Two thirds are 2 × ${third} = ${2 * third}.`],
        [[`66⅔% of ${n}`, `66⅔% is ${F(2, 3)}`, `${n} ÷ 2 = ${n / 2}`, `The answer is ${n / 2}.`], 2, `Divide by 3 to get one third: ${n} ÷ 3 = ${third}. Then take two of those.`],
        [[`66⅔% of ${n}`, `66⅔% is ${F(1, 3)}`, `${n} ÷ 3 = ${third}`, `The answer is ${third}.`], 1, `33⅓% is ${F(1, 3)}. 66⅔% is two of those, so it is ${F(2, 3)}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `66⅔% is two thirds. ${n} ÷ 3 = ${third}, and 2 × ${third} = ${2 * third}.`, steps: thirdSteps(n, 1) };
    },
    () => {
      const [unit, low, high, ask] = pick<[string, number, number, (n: number, percent: string) => string]>([
        ['minutes', 30, 45, (n, percent) => `A movie is ${n} minutes long. You have watched ${percent} of it. How many minutes is that?`],
        ['gallons', 4, 20, (n, percent) => `A tank holds ${n} gallons. It is ${percent} full. How many gallons are in it?`],
        ['miles', 3, 12, (n, percent) => `A trail is ${n} miles long. A hiker has walked ${percent} of it. How many miles is that?`],
      ]), n = 3 * rnd(low, high), two = rnd(0, 1), a = n / 3 * (1 + two), [percent, words] = THIRDS[two];
      return {
        q: ask(n, percent), a, unit, miss: [two ? [n / 3, 'That is one third. Take two of those.'] : [n / 3 * 2, 'That is what is left. The question asks for one third.']],
        tip: `${percent} is ${words}. First find one third of ${n}.`, how: `${percent} is ${words}. ${n} ÷ 3 = ${n / 3}${two ? `, and 2 × ${n / 3} = ${a}` : ''}.`, steps: thirdSteps(n, two),
      };
    },
  ],
  dist: [
    () => {
      const a = rnd(2, 9), s = pick(['+', '−']); let b; do b = rnd(2, 9); while (b === a);
      return {
        q: `${a}(${x} ${s} ${b}) = ${a}${x} ${s} ?`, a: a * b, miss: [[b, `The ${a} multiplies the ${b} too.`], [a + b, `Multiply ${a} and ${b}. Do not add them.`]],
        tip: `The ${a} multiplies the ${x} and the ${b}. What is ${a} × ${b}?`, how: `The ${a} multiplies both parts: ${a} × ${x} = ${a}${x}, and ${a} × ${b} = ${a * b}. So ${a}(${x} ${s} ${b}) = ${a}${x} ${s} ${a * b}.`, steps: expandSteps(a, b, s),
      };
    },
    () => {
      const a = rnd(2, 9), s = pick(['+', '−']); let b; do b = rnd(2, 9); while (b === a);
      const all = a * b;
      return {
        q: `${a}${x} ${s} ${all} = ${a}(${x} ${s} ?)`, a: b,
        miss: [[all, `The ${a} multiplies what is in the parentheses. ${a} × ${all} is too much.`], [all - a, `The ${a} and the missing number are multiplied. Divide ${all} by ${a}.`]],
        tip: `${a} times the missing number has to make ${all}.`, how: `${a} × ? = ${all}, and ${all} ÷ ${a} = ${b}. So ${a}${x} ${s} ${all} = ${a}(${x} ${s} ${b}).`,
        steps: [
          { say: `The ${a} stands in front. It multiplies each thing in the parentheses.`, line: `${a} × ? = ${all}` },
          { say: `Divide ${all} by ${a} to find the missing number.`, line: `? = <u>${all} ÷ ${a}</u>` },
          { say: `It is ${b}.`, line: `? = <b>${b}</b>` },
          { say: `Check it: ${a} × ${x} is ${a}${x}, and ${a} × ${b} is ${all}.`, line: `${a}(${x} ${s} ${b}) = ${a}${x} ${s} ${all}` },
        ],
      };
    },
    () => {
      const a = rnd(2, 9); let b; do b = rnd(2, 9); while (b === a);
      const first = `${a}(${x} + ${b})`, right = `= ${a} × ${x} + ${a} × ${b}`;
      const [lines, wrong, why] = pick<Work>([
        [[first, `= ${a} × ${x} + ${b}`, `= ${a}${x} + ${b}`], 1, `The ${a} multiplies the ${b} too. It has to be ${a} × ${x} + ${a} × ${b}.`],
        [[first, right, `= ${a}${x} + ${a + b}`], 2, `${a} × ${b} is ${a * b}. Here ${a} and ${b} were added.`],
        [[first, right, `= ${a}${x} + ${a * b}`, `= ${a + a * b}${x}`], 3, `${a}${x} and ${a * b} cannot be put together. The ${a * b} has no ${x}, so it stays ${a}${x} + ${a * b}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: wrong, why, how: `${a} × ${x} = ${a}${x} and ${a} × ${b} = ${a * b}, so it is ${a}${x} + ${a * b}.`, steps: expandSteps(a, b, '+') };
    },
    () => {
      const a = rnd(2, 6); let b; do b = rnd(2, 9); while (b === a);
      const [fits, not] = mix(), ab = a * b;
      const good = shuffle([[`${a}${x} + ${ab}`, `${a} × ${x} is ${a}${x}, and ${a} × ${b} is ${ab}.`], [`${a} × ${x} + ${a} × ${b}`, `The ${a} multiplies the ${x} and the ${b}.`], [`${ab} + ${a}${x}`, `It is ${a}${x} + ${ab}. The order does not matter when you add.`], [`(${x} + ${b}) × ${a}`, 'The order does not matter when you multiply.']]).slice(0, fits);
      const bad = shuffle([[`${a}${x} + ${b}`, `Here the ${a} multiplies only the ${x}. It multiplies the ${b} too.`], [`${x} + ${ab}`, `Here the ${a} multiplies only the ${b}. It multiplies the ${x} too.`], [`${a}${x} + ${a + b}`, `Here ${a} and ${b} are added. ${a} × ${b} is ${ab}.`], [`${ab}${x}`, `The ${b} has no ${x}, so ${a} × ${b} stays a number on its own.`]]).slice(0, not);
      return {
        kind: 'all', q: `Which are equal to ${a}(${x} + ${b})?`, all: shuffle([...good.map(([s, why]) => ({ x: s, fits: true, why })), ...bad.map(([s, why]) => ({ x: s, fits: false, why }))]),
        how: `${a}(${x} + ${b}) is ${a} × ${x} + ${a} × ${b}, and that is ${a}${x} + ${ab}. The order does not matter.`, steps: [...expandSteps(a, b, '+'), { say: 'You can also turn the two parts around. The order does not matter when you add.', line: `${a}${x} + ${ab} = ${ab} + ${a}${x}` }],
      };
    },
    () => {
      const a = rnd(2, 8); let b; do b = rnd(2, 9); while (b === a);
      const no = { [`${a}${x} + ${b}`]: `The orange part is ${a} tall and ${b} wide. Its area is ${a} × ${b}, not ${b}.`, [`${x} + ${a * b}`]: `The blue part is ${a} tall and ${x} wide. Its area is ${a}${x}, not ${x}.`, [`${a}${x} + ${a + b}`]: `The orange part is ${a} tall and ${b} wide. Multiply them. Do not add them.` };
      return {
        q: 'What is the area of the whole rectangle?', pic: splitRectangle(a, b), ...one(`${a}${x} + ${a * b}`, Object.keys(no)), no, how: `The blue part is ${a} × ${x} = ${a}${x}. The orange part is ${a} × ${b} = ${a * b}. Together they are ${a}${x} + ${a * b}.`,
        steps: [
          { say: `The blue part is ${a} tall and ${x} wide. Its area is ${a} × ${x}. We write ${a}${x}.`, line: `${a} × ${x} = <b>${a}${x}</b>` },
          { say: `The orange part is ${a} tall and ${b} wide.`, line: `${a} × ${b} = <b>${a * b}</b>` },
          { say: 'The whole rectangle is both parts together.', line: `${a}(${x} + ${b}) = <b>${a}${x} + ${a * b}</b>` },
        ],
      };
    },
  ],
  drt: [
    () => {
      const { goes, r, t, d, far } = trip();
      return {
        q: `${goes} ${r} miles an hour for ${t} hours. How far is that?`, a: d, unit: 'miles', miss: [[r / t, `Every hour adds ${r} more miles, so multiply.`], [r + t, `Every hour adds ${r} more miles, so multiply.`]],
        tip: `Every hour adds ${r} miles. How many miles are ${t} hours?`, how: `Every hour adds ${r} miles. ${t} hours are ${r} × ${t} = ${far} miles.`,
        steps: [
          { say: `The rate is ${r} miles an hour. So every hour adds ${r} miles.`, line: 'distance = <u>rate × time</u>' },
          { say: `That happens ${t} times, so multiply by ${t}.`, line: `distance = <u><b>${r} × ${t}</b></u>` },
          { say: `It is ${far} miles.`, line: `distance = <b>${far} miles</b>` },
        ],
      };
    },
    () => {
      const { goes, r, t, d, far } = trip();
      return {
        q: `${goes} ${far} miles at ${r} miles an hour. How long does that take?`, a: t, unit: 'hours', miss: [[d * r, `Every hour covers ${r} miles. How many times does ${r} fit in ${far}?`], [d - r, `Every hour covers ${r} miles. How many times does ${r} fit in ${far}?`]],
        tip: `Every hour covers ${r} miles. How many ${r}s are in ${far}?`, how: `Every hour covers ${r} miles. Count the ${r}s in ${far}: ${far} ÷ ${r} = ${t} hours.`,
        steps: [
          { say: 'The distance is the rate times the time. Here the time is missing.', line: `${r} × ? = ${far}` },
          { say: `How many times does ${r} fit in ${far}? Divide to find it.`, line: `? = <u>${far} ÷ ${r}</u>` },
          { say: `It takes ${t} hours.`, line: `? = <b>${t} hours</b>` },
        ],
      };
    },
    () => {
      const { goes, r, t, d, far } = trip();
      return {
        q: `${goes} ${far} miles in ${t} hours, always at the same speed. How many miles is that each hour?`, a: r, unit: 'miles', miss: [[d * t, `${far} miles is the whole trip. One hour is only a part of it, so divide.`], [d - t, `Share the ${far} miles equally between the ${t} hours.`]],
        tip: `Share the ${far} miles equally between the ${t} hours.`, how: `${far} miles in ${t} hours is ${far} ÷ ${t} = ${r} miles each hour.`,
        steps: [
          { say: 'The distance is the rate times the time. Here the rate is missing.', line: `? × ${t} = ${far}` },
          { say: `Which number times ${t} makes ${far}? Divide to find it.`, line: `? = <u>${far} ÷ ${t}</u>` },
          { say: `It is ${r} miles each hour.`, line: `? = <b>${r} miles</b>` },
        ],
      };
    },
    () => {
      const { goes, r, t, d, far } = trip(), howLong = `${goes} ${far} miles at ${r} miles an hour. How long does it take?`, howFar = `${goes} ${r} miles an hour for ${t} hours. How far is that?`;
      const time = pick([true, false]), [lines, a, why] = time ? pick<Work>([
        [[howLong, `${r} × ? = ${far}`, `? = ${far} × ${r}`, `It takes ${c(d * r)} hours.`], 2, `Divide to find the time: ${far} ÷ ${r} = ${t} hours. ${c(d * r)} hours would be much too long.`],
        [[howLong, `${far} × ${r} = ${c(d * r)}`, `It takes ${c(d * r)} hours.`], 1, `Count how many times ${r} fits in ${far}. That is ${far} ÷ ${r} = ${t}.`],
      ]) : pick<Work>([
        [[howFar, `Every hour adds ${r} miles.`, `${r} + ${t} = ${r + t}`, `It is ${r + t} miles.`], 2, `Every hour adds ${r} miles, so ${t} hours add ${r} × ${t} = ${far} miles.`],
        [[howFar, `Every hour adds ${t} miles.`, `${t} × ${t} = ${t * t}`, `It is ${t * t} miles.`], 1, `Every hour adds ${r} miles. The ${t} is the number of hours.`],
      ]);
      return {
        kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: time ? `${far} ÷ ${r} = ${t}, so it takes ${t} hours.` : `${r} × ${t} = ${far}, so it is ${far} miles.`,
        steps: time ? [{ say: `Every hour covers ${r} miles. All the hours together cover ${far} miles.`, line: `${r} × ? = ${far}` }, { say: `Count how many times ${r} fits in ${far}. It takes ${t} hours.`, line: `${far} ÷ ${r} = <b>${t}</b> hours` }]
          : [{ say: `The distance is the rate times the time. Every hour adds ${r} miles.`, line: 'distance = rate × time' }, { say: `That happens ${t} times. It is ${far} miles.`, line: `${r} × ${t} = <b>${far}</b> miles` }],
      };
    },
    () => {
      const { goes, r, t, far } = trip(), k = rnd(0, 2);
      const [q, a, no, how] = ([
        [`${goes} ${r} miles an hour for ${t} hours. How do you find the distance?`, `${r} × ${t}`, { [`${r} ÷ ${t}`]: `Every hour adds ${r} more miles, so the distance grows.`, [`${r} + ${t}`]: 'Miles an hour and hours cannot be added.', [`${t} ÷ ${r}`]: `Every hour adds ${r} more miles, so the distance grows.` }, `Every hour adds ${r} miles, and there are ${t} hours. So it is ${r} × ${t}.`],
        [`${goes} ${far} miles at ${r} miles an hour. How do you find the time?`, `${far} ÷ ${r}`, { [`${far} × ${r}`]: `Every hour covers ${r} miles. Count how many times ${r} fits in ${far}.`, [`${far} − ${r}`]: `That takes away one hour. Count how many times ${r} fits in ${far}.`, [`${r} ÷ ${far}`]: `Turn it around. ${r} has to fit in ${far}.` }, `Every hour covers ${r} miles. Count how many times ${r} fits in ${far}: ${far} ÷ ${r}.`],
        [`${goes} ${far} miles in ${t} hours, always at the same speed. How do you find the speed?`, `${far} ÷ ${t}`, { [`${far} × ${t}`]: `${far} miles is the whole trip. One hour is only a part of it.`, [`${far} − ${t}`]: `Share the ${far} miles equally between the ${t} hours.`, [`${t} ÷ ${far}`]: 'Turn it around. The miles are shared between the hours.' }, `Share the ${far} miles equally between the ${t} hours: ${far} ÷ ${t}.`],
      ] satisfies [string, string, Record<string, string>, string][])[k];
      return {
        q, ...one(a, Object.keys(no)), no, how,
        steps: [
          { say: 'Start with the rule. The distance is the rate times the time.', line: 'distance = rate × time' },
          { say: 'Put in the numbers you know.', line: [`? = ${r} × ${t}`, `${far} = ${r} × ?`, `${far} = ? × ${t}`][k] },
          { say: k ? 'One of the two numbers that are multiplied is missing. So divide.' : 'The distance is missing. So multiply.', line: `? = ${a}` },
        ],
      };
    },
  ],
  atri: [
    () => {
      const b = 2 * rnd(2, 10), h = rnd(3, 12);
      return {
        q: `A triangle has base ${b} and height ${h}. What is its area?`, pic: triangle(b, h), a: b * h / 2, miss: triangleSlips(b, h),
        tip: `First find the box with the same base and height: ${b} × ${h}. Then take half.`, how: `The box is ${b} × ${h} = ${b * h}. The triangle is half of that: ${b * h / 2}.`, steps: triangleSteps(b, h),
      };
    },
    () => {
      const [b, h, left, right] = pick(SLANTED);
      return {
        q: 'What is the area?', pic: triangle(b, h, { left, right }), a: b * h / 2,
        miss: [...triangleSlips(b, h), [b + left + right, 'That is the distance around. The area is the space inside.'], ...[left, right].map((s): [number, string] => [b * s / 2, `${s} is a slanted side. Use the height, which goes straight up.`])],
        tip: 'You need only two of the four numbers: the base and the height.', how: `The base is ${b} and the height is ${h}. ${b} × ${h} = ${b * h}, and half of that is ${b * h / 2}.`,
        steps: [{ say: `You need the base and the height. The height goes straight up, so it is ${h}. The slanted sides do not count.`, line: '½ × base × height' }, ...triangleSteps(b, h)],
      };
    },
    () => {
      const b = 2 * rnd(2, 8), h = rnd(3, 12), area = b * h / 2, tall = pick([true, false]), [known, a, what, along] = tall ? [b, h, 'height', 'wide'] : [h, b, 'base', 'tall'];
      return {
        q: `The area of this triangle is ${area}. What is its ${what}?`, pic: tall ? triangle(b, [h, '?']) : triangle([b, '?'], h), a,
        miss: slips(a, [[area / known, `The triangle is only half of the box. Double ${area} before you divide.`], [2 * area, `That is the area of the box. Now divide it by ${known}.`], [area - known, 'The base and the height are multiplied, so divide to undo it.']]),
        tip: `The box around it is twice as big as the triangle. So it is 2 × ${area}.`, how: `The box is 2 × ${area} = ${2 * area}. It is ${known} ${along}, and ${2 * area} ÷ ${known} = ${a}.`,
        steps: [
          { say: `Half of the base times the height is ${area}.`, line: tall ? `½ × ${b} × ? = ${area}` : `½ × ? × ${h} = ${area}` },
          { say: 'The whole box is twice as big as the triangle.', line: `2 × ${area} = <b>${2 * area}</b>` },
          { say: `The box is ${known} ${along}. Divide by ${known} to get the ${what}. It is ${a}.`, line: `${2 * area} ÷ ${known} = <b>${a}</b>` },
        ],
      };
    },
    () => {
      const [b, h, left, right] = pick(SLANTED.slice(0, 5)), first = '½ × base × height', put = `= ½ × ${b} × ${h}`;
      const [lines, a, why] = pick<Work>([
        [[first, `= ½ × ${b} × ${right}`, `= ${b * right / 2}`], 1, `${right} is a slanted side. The height goes straight up, and it is ${h}.`],
        [[first, put, `= ½ × ${b + h}`, `= ${(b + h) / 2}`], 2, `${b} and ${h} were added. The box is ${b} × ${h} = ${b * h}.`],
        [[first, put, `= ${b * h}`], 2, `That is the whole box. The ½ got lost, and half of ${b * h} is ${b * h / 2}.`],
      ]);
      return { kind: 'mistake', q: 'Someone found the area of this triangle. Which line has the mistake?', pic: triangle(b, h, { left, right }), lines, a, why, how: `${b} × ${h} = ${b * h}, and half of that is ${b * h / 2}.`, steps: triangleSteps(b, h) };
    },
    () => {
      const [what, unit, [b1, b2], [h1, h2]] = pick<[string, string, [number, number], [number, number]]>([['A sail', 'feet', [4, 7], [10, 20]], ['A garden bed', 'feet', [2, 6], [4, 10]], ['A road sign', 'inches', [12, 18], [20, 30]], ['A flag', 'inches', [5, 10], [12, 30]]]), b = 2 * rnd(b1, b2), h = rnd(h1, h2);
      return {
        q: `${what} has the shape of a triangle. Its base is ${b} ${unit} and its height is ${h} ${unit}. What is its area?`, a: b * h / 2, unit: `square ${unit}`, miss: triangleSlips(b, h),
        tip: `First find the box with the same base and height: ${b} × ${h}. Then take half.`, how: `The box is ${b} × ${h} = ${b * h}. The triangle is half of that: ${b * h / 2} square ${unit}.`, steps: triangleSteps(b, h, `square ${unit}`),
      };
    },
  ],
  apar: [
    () => {
      const { b, h, s } = leaning();
      return {
        q: `A parallelogram has base ${b}, slanted side ${s} and height ${h}. What is its area?`, pic: parallelogram(b, h, s), a: b * h, miss: leaningSlips(b, h, s),
        tip: 'You need only two of the three numbers: the base and the height.', how: `${b} × ${h} = ${b * h}. The slanted side is not needed.`, steps: leaningSteps(b, h),
      };
    },
    () => {
      const { b, h, s } = leaning();
      return {
        q: 'What is the area?', pic: parallelogram(b, h, s), a: b * h, miss: leaningSlips(b, h, s), tip: 'Use the base and the height. The height goes straight up.', how: `The base is ${b} and the height is ${h}. ${b} × ${h} = ${b * h}. The slanted side is not needed.`,
        steps: [{ say: `You need the base and the height. The height goes straight up, so it is ${h}.`, line: 'base × height' }, ...leaningSteps(b, h)],
      };
    },
    () => {
      const { b, h } = leaning(), area = b * h, tall = pick([true, false]), [known, a, what] = tall ? [b, h, 'height'] : [h, b, 'base'];
      return {
        q: `The area of this parallelogram is ${area}. What is its ${what}?`, pic: tall ? parallelogram(b, [h, '?']) : parallelogram([b, '?'], h), a,
        miss: slips(a, [[2 * area / known, 'Doubling is for triangles. Here the area is base × height.'], [area - known, 'The base and the height are multiplied, so divide to undo it.']]),
        tip: `${known} times the ${what} is ${area}.`, how: `${known} × ${what} = ${area}, and ${area} ÷ ${known} = ${a}.`,
        steps: [
          { say: `The base times the height is ${area}.`, line: tall ? `${b} × ? = ${area}` : `? × ${h} = ${area}` },
          { say: `Which number times ${known} makes ${area}? Divide to find it.`, line: `? = <u>${area} ÷ ${known}</u>` },
          { say: `The ${what} is ${a}.`, line: `? = <b>${a}</b>` },
        ],
      };
    },
    () => {
      const { b, h, s } = leaning(), put = `= ${b} × ${h}`;
      const [lines, a, why] = pick<Work>([
        [['base × height', `= ${b} × ${s}`, `= ${b * s}`], 1, `${s} is the slanted side. The height goes straight up, and it is ${h}.`],
        [['base × height', put, `= ${b * h}`, `Half of ${b * h} is ${b * h / 2}.`], 3, `Halving is for triangles. The area is ${b * h}.`],
        [['base × height', put, `= ${b + h}`], 2, `${b} and ${h} were added. ${b} × ${h} is ${b * h}.`],
      ]);
      return { kind: 'mistake', q: 'Someone found the area of this parallelogram. Which line has the mistake?', pic: parallelogram(b, h, s), lines, a, why, how: `The base is ${b} and the height is ${h}, so the area is ${b} × ${h} = ${b * h}.`, steps: leaningSteps(b, h) };
    },
    () => {
      const { b, h, s } = leaning();
      return {
        q: `Four sticks make a rectangle, ${b} inches wide and ${s} inches tall. You push it so that it leans. Now it is only ${h} inches tall. What is its area now?`, a: b * h, unit: 'square inches',
        miss: slips(b * h, [[b * s, `That was the area before the push. Now it is ${h} inches tall.`], [2 * (b + s), 'That is the distance around. The area is the space inside.'], [b * h / 2, 'Halving is for triangles.']]),
        tip: `It is still ${b} inches wide. How tall is it now?`, how: `It is still ${b} inches wide, but only ${h} inches tall. ${b} × ${h} = ${b * h}.`,
        steps: [
          { say: `The bottom stick is still ${b} inches long. That is the base.`, line: 'base × height' },
          { say: `The ${s}-inch sticks lean now. The height goes straight up, so it is ${h} inches.`, line: `<u>${b} × ${h}</u>` },
          { say: `The area is ${b * h} square inches.`, line: `= <b>${b * h}</b>` },
        ],
      };
    },
  ],
  atrap: [
    () => {
      const a = rnd(3, 10), b = a + 2 * rnd(1, 5), h = rnd(3, 9), both = a + b, area = both / 2 * h;
      return {
        q: `A trapezoid is ${a} long at the top and ${b} at the bottom. Its height is ${h}. What is its area?`, pic: trapezoid(a, b, h), a: area,
        miss: trapSlips(a, b, h), tip: `First add the top and the bottom: ${a} + ${b}.`,
        how: `${a} + ${b} = ${both}. Half of that is ${both / 2}, and ${both / 2} × ${h} = ${area}.`, steps: trapSteps(a, b, h),
      };
    },
    () => {
      const b = rnd(3, 10), a = b + 2 * rnd(1, 5), h = rnd(3, 9), area = (a + b) / 2 * h;
      return { q: 'What is the area?', pic: trapezoid(a, b, h), a: area, miss: trapSlips(a, b, h), tip: 'Add the two sides that run the same way. Then take half.', how: `${a} + ${b} = ${a + b}. Half of that is ${(a + b) / 2}, and ${(a + b) / 2} × ${h} = ${area}.`, steps: trapSteps(a, b, h) };
    },
    () => {
      const a = rnd(3, 9), b = a + 2 * rnd(1, 4), h = rnd(3, 9), half = (a + b) / 2, area = half * h;
      return {
        q: `The area of this trapezoid is ${area}. What is its height?`, pic: trapezoid(a, b, [h, '?']), a: h,
        miss: [[area / (a + b), 'That is half of the height. Take half of the top and bottom together first.'], [area - a - b, 'The height was multiplied, so divide to undo it.']],
        tip: `Half of ${a} + ${b}, times the height, is ${area}.`,
        how: `Half of ${a} + ${b} is ${half}. So ${half} × height = ${area}, and ${area} ÷ ${half} = ${h}.`,
        steps: [
          { say: 'Put what you know into the rule. The height is missing.', line: `½ × <u>(${a} + ${b})</u> × ? = ${area}` },
          { say: `${a} + ${b} is ${a + b}.`, line: `<u>½ × <b>${a + b}</b></u> × ? = ${area}` },
          { say: `Half of ${a + b} is ${half}.`, line: `<b>${half}</b> × ? = ${area}` },
          { say: `Which number times ${half} makes ${area}? Divide to find it.`, line: `? = <u>${area} ÷ ${half}</u>` },
          { say: `The height is ${h}.`, line: `? = <b>${h}</b>` },
        ],
      };
    },
    () => {
      const a = rnd(3, 9), b = a + 2 * rnd(1, 4), h = rnd(3, 9), both = a + b, times = pick([true, false]);
      const [lines, wrong, why]: [string[], number, string] = times
        ? [[`½ × (${a} + ${b}) × ${h}`, `= ½ × ${a * b} × ${h}`, `= ${a * b / 2} × ${h}`, `= ${a * b / 2 * h}`], 1, `The top and the bottom are added: ${a} + ${b} = ${both}.`]
        : [[`½ × (${a} + ${b}) × ${h}`, `= ½ × ${both} × ${h}`, `= ${both} × ${h}`, `= ${both * h}`], 2, `The ½ got lost. Half of ${both} is ${both / 2}. Without it you get two trapezoids.`];
      return { kind: 'mistake', q: 'Someone found the area of this trapezoid. Which line has the mistake?', pic: trapezoid(a, b, h), lines, a: wrong, why, how: `Half of ${both} is ${both / 2}, and ${both / 2} × ${h} = ${both / 2 * h}.`, steps: trapSteps(a, b, h) };
    },
  ],
  sabox: [
    () => {
      const [a, b, h] = [rnd(2, 6), rnd(2, 6), rnd(2, 8)], half = a * b + a * h + b * h;
      return {
        q: `What is the surface area of a ${a} by ${b} by ${h} box?`, pic: solidBox(a, b, h), a: 2 * half, miss: slips(2 * half, [[a * b * h, 'That is the volume. The surface area is the six faces.'], [half, 'That is only three faces. A box has six, so double it.']]),
        tip: 'First find three faces: the top, the front and one side.', how: boxHow(a, b, h), steps: boxSteps(a, b, h),
      };
    },
    () => {
      const e = rnd(2, 10), face = e * e;
      return {
        q: 'What is the surface area of this cube?', pic: solidBox(e, e, e), a: 6 * face,
        miss: slips(6 * face, [[face, 'That is only one face. A cube has 6.'], [e * face, 'That is the volume. The surface area is the six faces.'], [4 * face, 'Count the top and the bottom too. A cube has 6 faces.']]),
        tip: `One face is a square. It is ${e} by ${e}.`, how: `One face is ${e} × ${e} = ${face}. A cube has 6 faces like that: 6 × ${face} = ${6 * face}.`,
        steps: [{ say: `Each face is a square. It is ${e} by ${e}.`, line: `${e} × ${e} = <b>${face}</b>` }, { say: 'A cube has 6 faces, and they are all the same.', line: `6 × ${face} = <b>${6 * face}</b>` }],
      };
    },
    () => {
      const e = rnd(2, 10), face = e * e;
      return {
        q: `The surface area of a cube is ${6 * face}. How long is one side?`, a: e, miss: slips(e, [[face, 'That is the area of one face. Which number times itself makes it?'], [6 * face / 4, 'A cube has 6 faces, not 4.'], [e * e * e, 'That is the volume. The question asks for the length of a side.']]),
        tip: `A cube has 6 equal faces. First find the area of one: ${6 * face} ÷ 6.`, how: `One face is ${6 * face} ÷ 6 = ${face}. And ${e} × ${e} = ${face}, so one side is ${e}.`,
        steps: [{ say: 'A cube has 6 equal faces. Divide by 6 to get one.', line: `${6 * face} ÷ 6 = <b>${face}</b>` }, { say: `The face is a square. Which number times itself makes ${face}?`, line: `? × ? = ${face}` }, { say: `It is ${e}. So one side is ${e} long.`, line: `<b>${e} × ${e}</b> = ${face}` }],
      };
    },
    () => {
      let a, b, h; do { a = rnd(3, 6); b = rnd(2, 5); h = rnd(3, 8); } while (new Set([a * b, a * h, b * h, b + h]).size < 4);
      const [p, q, r] = [a * b, a * h, b * h], half = p + q + r, first = `The box is ${a} by ${b} by ${h}.`;
      const [lines, wrong, why] = pick<Work>([
        [[first, `The faces are ${p}, ${q} and ${r}.`, `${p} + ${q} + ${r} = ${half}`, `The surface area is ${half}.`], 3, `That is only three of the six faces. Each one has a twin, so it is 2 × ${half} = ${2 * half}.`],
        [[first, `${a} × ${b} × ${h} = ${a * b * h}`, `The surface area is ${a * b * h}.`], 1, 'That is the volume, the space in the box. The surface area is its six faces.'],
        [[first, `The faces are ${p}, ${q} and ${b + h}.`, `${p} + ${q} + ${b + h} = ${p + q + b + h}`, `The surface area is 2 × ${p + q + b + h} = ${2 * (p + q + b + h)}.`], 1, `The side is ${b} by ${h}. Its area is ${b} × ${h} = ${r}, not ${b} + ${h}.`],
      ]);
      return { kind: 'mistake', q: 'Someone wants the surface area of this box. Which line has the mistake?', pic: solidBox(a, b, h), lines, a: wrong, why, how: boxHow(a, b, h), steps: boxSteps(a, b, h) };
    },
    () => {
      const [a, b, h] = inOrder(some(3, () => pick([5, 8, 10, 12, 15, 20]))).reverse(), half = a * b + a * h + b * h, [what, cover] = pick([['A gift box', 'How much paper covers all its faces?'], ['A wooden box', 'You paint every face of it. How big is the area you paint?']]);
      return {
        q: `${what} is ${a} cm long, ${b} cm wide and ${h} cm tall. ${cover}`, a: 2 * half, unit: 'square cm', miss: slips(2 * half, [[a * b * h, 'That is how much fits in the box. You need the area of its six faces.'], [half, 'That is only three faces. A box has six, so double it.']]),
        tip: 'First find three faces: the top, the front and one side.', how: boxHow(a, b, h), steps: boxSteps(a, b, h),
      };
    },
  ],
  mean: [
    () => {
      const m = rnd(5, 20), a = rnd(1, 4), b = rnd(1, 4), xs = shuffle([m - a, m + a + b, m - b, m]);
      return {
        q: `What is the mean of ${xs.join(', ')}?`, a: m, miss: [[4 * m, 'That is the total. Now divide it by how many numbers there are.']], tip: 'First add all 4 numbers.',
        how: `${xs.join(' + ')} = ${4 * m}. There are 4 numbers, so ${4 * m} ÷ 4 = ${m}.`,
        steps: [
          { say: 'Put everything together first. Add all the numbers.', line: `<u>${xs.join(' + ')}</u>` },
          { say: `The total is ${4 * m}.`, line: `= <b>${4 * m}</b>` },
          { say: 'Now share it equally. There are 4 numbers, so divide by 4.', line: `${4 * m} ÷ 4 = <b>${m}</b>` },
        ],
      };
    },
    () => {
      const m = rnd(6, 20), d = shuffle([-rnd(1, 4), rnd(1, 5), rnd(-3, 3)]), xs = d.map(k => m + k), known = 3 * m + d[0] + d[1] + d[2], last = 4 * m - known;
      return {
        q: `Four numbers have mean ${m}. Three of them are ${xs.join(', ')}. What is the fourth?`, a: last,
        miss: slips(last, [[4 * m, 'That is the total of all four. Take away the three you know.'], [m, 'That is the mean. Find the total of all four numbers first.']]), tip: `First find the total of all four numbers: 4 × ${m}.`,
        how: `The total is 4 × ${m} = ${4 * m}. The three you know: ${xs.join(' + ')} = ${known}. Then ${4 * m} − ${known} = ${last}.`,
        steps: [
          { say: `The mean is what each one gets when they share equally. So the total of all 4 is 4 × ${m}.`, line: `4 × ${m} = <b>${4 * m}</b>` },
          { say: 'Add the three numbers you know.', line: `${xs.join(' + ')} = <b>${known}</b>` },
          { say: 'What is left of the total is the fourth number.', line: `${4 * m} − ${known} = <b>${last}</b>` },
        ],
      };
    },
    () => {
      const n = rnd(3, 5), m = rnd(4, 12), more = rnd(1, 4), x = m + more * (n + 1);
      return {
        q: `${n} numbers have mean ${m}. Then the number ${x} is added to them. What is the mean now?`, a: m + more,
        miss: [[(m + x) / 2, `The old mean stands for ${n} numbers, so it counts ${n} times.`], [(n * m + x) / n, `Now there are ${n + 1} numbers, not ${n}.`]], tip: `Find the total first. It is ${n} × ${m}, and then ${x} more.`,
        how: `The old total is ${n} × ${m} = ${n * m}. With ${x} it is ${n * m + x}. Now there are ${n + 1} numbers: ${n * m + x} ÷ ${n + 1} = ${m + more}.`,
        steps: [
          { say: `Go back to the total. ${n} numbers with mean ${m} add up to ${n} × ${m}.`, line: `${n} × ${m} = <b>${n * m}</b>` },
          { say: 'Add the new number to the total.', line: `${n * m} + ${x} = <b>${n * m + x}</b>` },
          { say: `Now there are ${n + 1} numbers. Share the total between them.`, line: `${n * m + x} ÷ ${n + 1} = <b>${m + more}</b>` },
        ],
      };
    },
    () => {
      const m = rnd(4, 9), a = rnd(1, 3), xs = [m - a, m + a, m + 1, m - 1], forgot = pick([true, false]), total = 4 * m, off = total + pick([-2, 2, 4]);
      return {
        kind: 'mistake', q: `Someone wants the mean of ${xs.slice(0, 3).join(', ')} and ${xs[3]}. Which line has the mistake?`,
        lines: forgot ? [`Add them: ${xs.join(' + ')}`, `The total is ${total}.`, 'There are 4 numbers.', `The mean is ${total} ÷ 2 = ${total / 2}.`] : [`Add them: ${xs.join(' + ')}`, `The total is ${off}.`, 'There are 4 numbers.', `The mean is ${off} ÷ 4 = ${off / 4}.`],
        a: forgot ? 3 : 1, why: forgot ? 'There are 4 numbers, so the total is divided by 4, not by 2.' : `${xs.join(' + ')} is ${total}, not ${off}.`,
        how: `The total is ${total}, and ${total} ÷ 4 = ${m}.`,
        steps: [{ say: 'Add all the numbers.', line: `<u>${xs.join(' + ')}</u>` }, { say: `The total is ${total}.`, line: `= <b>${total}</b>` }, { say: 'There are 4 numbers, so divide by 4.', line: `${total} ÷ 4 = <b>${m}</b>` }],
      };
    },
  ],
  median: [
    () => findMedian(pick([5, 5, 7])),
    () => findMedian(pick([4, 6])),
    () => {
      const low = rnd(3, 15), gap = rnd(1, 5), m = low + gap, high = m + gap, before = low - rnd(1, 3), after = high + rnd(1, 9), left = pick([true, false]), [known, a] = left ? [high, low] : [low, high];
      return {
        q: `These numbers are in order: ${before}, ${left ? `?, ${high}` : `${low}, ?`}, ${after}. Their median is ${m}. What is the missing number?`, a,
        miss: [[m, `${m} is the median. It is halfway between ${left ? `the missing number and ${high}` : `${low} and the missing number`}.`]],
        tip: `Two numbers are in the middle: ${left ? `? and ${high}` : `${low} and ?`}. ${m} is halfway between them.`, how: `The two in the middle add up to 2 × ${m} = ${2 * m}. So the missing number is ${2 * m} − ${known} = ${a}.`,
        steps: [
          { say: 'There are 4 numbers. So the median is halfway between the two in the middle.', line: `(${left ? `? + ${high}` : `${low} + ?`}) ÷ 2 = ${m}` },
          { say: `Half of the two together is ${m}. So together they are twice as much.`, line: `2 × ${m} = <b>${2 * m}</b>` },
          { say: `One of them is ${known}. The other one is what is left.`, line: `${2 * m} − ${known} = <b>${a}</b>` },
        ],
      };
    },
    () => {
      const kind = rnd(0, 2); let xs: number[], o: number[];
      if (kind === 2) { const [p, q, r, s] = inOrder(some(4, () => rnd(1, 20))); do xs = shuffle([p, q, q, r, s]); while (`${xs}` === `${inOrder(xs)}`); }
      else do xs = some(5 - kind, () => rnd(1, 20)); while (middle(xs) === middle(inOrder(xs)));
      o = inOrder(xs);
      const first = `Find the median of ${xs.join(', ')}.`, m = middle(o), [low, high] = [o[1], o[2]], lost = [...new Set(o)];
      const [lines, a, why] = ([
        [[first, `There are ${xs.length} numbers.`, `The one in the middle is ${xs[2]}.`, `The median is ${xs[2]}.`], 2, `The numbers are not in order yet. In order they are ${o.join(', ')}, and ${m} is in the middle.`],
        [[first, `In order: ${o.join(', ')}`, `The one in the middle is ${high}.`, `The median is ${high}.`], 2, `Two numbers are in the middle, ${low} and ${high}. Go halfway between them. That is ${m}.`],
        [[first, `In order: ${lost.join(', ')}`, `${lost[1]} and ${lost[2]} are in the middle.`, `The median is ${middle(lost)}.`], 1, `${o[1]} is in the list twice. So write it twice: ${o.join(', ')}.`],
      ] satisfies Work[])[kind];
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `In order: ${o.join(', ')}. ${xs.length % 2 ? `The middle is ${m}.` : `Halfway between ${low} and ${high} is ${m}.`}`, steps: medianSteps(xs) };
    },
    () => {
      const o = inOrder(some(5, () => rnd(2, 20))), m = o[2], change = rnd(0, 2), [from, to] = [[o[4], o[4] + 10 * rnd(3, 8)], [o[4], 1], [o[0], o[4] + rnd(1, 9)]][change], xs = o.map(n => n === from ? to : n), now = middle(inOrder(xs));
      const all = ['Bigger', 'Smaller', 'The same'], a = all[now > m ? 0 : now < m ? 1 : 2];
      const why = `In order they are now ${inOrder(xs).join(', ')}. The middle is ${now}.`;
      return {
        q: `The median of ${o.join(', ')} is ${m}. The ${from} changes to ${to}. Is the new median bigger, smaller or the same?`, a, choices: all, no: Object.fromEntries(all.filter(s => s !== a).map(s => [s, why])),
        how: change ? why : `${to} is still the biggest number. ${m} is still in the middle, so the median stays ${m}.`,
        steps: [
          { say: `Write ${to} where ${from} was. Then put the numbers in order.`, line: `<u>${xs.join(', ')}</u>` },
          { say: change ? `${to} is the ${change === 1 ? 'smallest' : 'biggest'} number now.` : `${to} is still the biggest. The order stays the same.`, line: `<b>${inOrder(xs).join(', ')}</b>` },
          { say: change ? `The number in the middle was ${m}. Now it is ${now}, so the median gets ${now > m ? 'bigger' : 'smaller'}.` : `The number in the middle is still ${m}. So the median stays ${m}.`, line: `median = <b>${now}</b>` },
        ],
      };
    },
  ],
  abs: [
    () => {
      const p = rnd(2, 20);
      return { q: `|−${p}| = ?`, a: p, miss: [[-p, 'A distance is never negative.'], [0, `How far is −${p} from 0?`]], tip: `The bars ask how far −${p} is from 0.`, how: `−${p} is ${p} away from 0.`,
        steps: [{ say: `The bars ask one thing: how far is −${p} from 0?`, line: `<u>|−${p}|</u>` }, { say: `From −${p} to 0 it is ${p} steps. A distance has no minus sign.`, line: `= <b>${p}</b>` }] };
    },
    () => {
      const p = rnd(2, 20), q = rnd(1, 9), minus = p > q && pick([true, false]), a = minus ? p - q : p + q, s = minus ? '−' : '+';
      return { q: `|−${p}| ${s} |${q}| = ?`, a, miss: slips(a, [[minus ? -p - q : q - p, `|−${p}| is ${p}, not −${p}.`]]), tip: 'Work out each pair of bars first. How far is each number from 0?', how: `|−${p}| = ${p} and |${q}| = ${q}. Then ${p} ${s} ${q} = ${a}.`,
        steps: [{ say: `Do the bars first. −${p} is ${p} steps from 0.`, line: `<u>|−${p}|</u> ${s} |${q}|` }, { say: `${q} is ${q} ${q === 1 ? 'step' : 'steps'} from 0.`, line: `= <b>${p}</b> ${s} <u>|${q}|</u>` }, { say: 'Both bars are gone. Now it is a plain sum.', line: `= <u>${p} ${s} <b>${q}</b></u>` }, { say: `That makes ${a}.`, line: `= <b>${a}</b>` }] };
    },
    () => {
      const n = rnd(2, 9);
      return { kind: 'place', q: `${x} is negative, and |${x}| = ${n}. Where is ${x}?`, from: -10, to: 10, snap: 1, marks: [[-10, '−10'], [0, '0'], [10, '10']], every: 1, a: -n, show: `−${n}`, miss: [[n, `${n} is ${n} steps from 0 too, but ${x} is negative. Which side is that?`]], tip: `|${x}| = ${n} means that ${x} is ${n} steps from 0.`, how: `It is ${n} steps from 0. Negative numbers are on the left, so it is −${n}.`,
        steps: [{ say: `The bars tell how far ${x} is from 0. It is ${n} steps.`, line: `|${x}| = ${n}` }, { say: `Two numbers are ${n} steps from 0. One is on each side.`, line: `−${n} and ${n}` }, { say: 'Negative numbers are on the left of 0.', line: `${x} = <b>−${n}</b>` }] };
    },
    () => {
      const n = rnd(3, 9), near = n - rnd(1, 2), far = n + rnd(1, 4), all = shuffle([-far, far, -near, near, 0].slice(0, 4 + rnd(0, 1)));
      return { kind: 'all', q: `Which numbers are more than ${n} away from 0?`, all: all.map(k => ({ x: neg(k), fits: Math.abs(k) > n, why: `${neg(k)} is ${Math.abs(k)} away from 0${Math.abs(k) > n ? '' : `, and that is not more than ${n}`}.` })), how: `−${far} and ${far} are both ${far} away from 0. The side does not matter.`,
        steps: [{ say: 'Only the distance counts, not the side. Take the minus signs away.', line: `|−${far}| = <b>${far}</b>` }, { say: `${far} is more than ${n}. So both −${far} and ${far} fit.`, line: `${far} &gt; ${n}` }, { say: `${near} is less than ${n}. So −${near} and ${near} are too close.`, line: `${near} &lt; ${n}` }] };
    },
  ],
  unitrate: [
    () => {
      const { many, one, k, u, total } = buy();
      return {
        q: `${k} ${many} cost $${total}. How much is one ${one}?`, a: u, pre: '$', miss: [[k * total, 'One costs less than all of them. Divide.'], [total - k, `Share the $${total} equally. That is dividing.`], [k / total, `Turn it around. The money is shared, so it comes first: ${total} ÷ ${k}.`]],
        tip: `Share the $${total} equally between the ${k} ${many}.`, how: `$${total} ÷ ${k} = $${u}.`,
        steps: [{ say: `Share the $${total} equally between the ${k} ${many}. So divide the money by ${k}.`, line: `<u>$${total} ÷ ${k}</u>` }, { say: `One ${one} costs $${u}.`, line: `= <b>$${u}</b>` }],
      };
    },
    () => {
      const [first, ask, one, u, unit] = pick([
        () => { const { many, one, u } = buy(); return [(k: number) => `${k} ${many} cost $${k * u}.`, (n: number) => `How much do ${n} ${many} cost?`, `one ${one} costs`, u, '$'] as const; },
        () => { const u = rnd(6, 20); return [(k: number) => `A printer prints ${k * u} pages in ${k} minutes.`, (n: number) => `How many pages does it print in ${n} minutes?`, 'in 1 minute it prints', u, 'pages'] as const; },
        () => { const u = 5 * rnd(4, 8); return [(k: number) => `A car goes ${k * u} miles on ${k} gallons of gas.`, (n: number) => `How far does it go on ${n} gallons?`, 'on 1 gallon it goes', u, 'miles'] as const; },
      ])();
      const k = rnd(3, 6), total = k * u; let n; do n = rnd(2, 10); while (n === k);
      const amount = (x: number) => unit === '$' ? `$${x}` : `${x} ${unit}`, sum = (x: number) => unit === '$' ? `$${x}` : `${x}`;
      return {
        q: `${first(k)} ${ask(n)}`, a: n * u, ...unit === '$' ? { pre: '$' } : { unit },
        miss: slips(n * u, [[u, `That is for 1. The question asks for ${n}.`], [total + n - k, `For ${n > k ? `${n - k} more you add` : `${k - n} fewer you take away`} ${Math.abs(n - k)} times the amount for 1, not ${Math.abs(n - k)}.`], [total * n, `${amount(total)} is for ${k}. First find out how much it is for 1.`]]),
        tip: `First find out how much it is for 1. Divide by ${k}.`, how: `${sum(total)} ÷ ${k} = ${sum(u)}, so ${one} ${amount(u)}. Then ${n} × ${sum(u)} = ${sum(n * u)}.`,
        steps: [
          { say: `First find out how much it is for 1. Divide by ${k}.`, line: `<u>${sum(total)} ÷ ${k}</u>` },
          { say: `So ${one} ${amount(u)}.`, line: `= <b>${sum(u)}</b>` },
          { say: `Now you need ${n} times as much. That is ${amount(n * u)}.`, line: `${n} × ${sum(u)} = <b>${sum(n * u)}</b>` },
        ],
      };
    },
    () => {
      const { many, one, k, u, total } = buy(); let n; do n = rnd(2, 12); while (n === k);
      const money = n * u;
      return {
        q: `${k} ${many} cost $${total}. How many ${many} can you buy for $${money}?`, a: n,
        miss: slips(n, [[u, `That is the price of one ${one}. How many times does it fit in $${money}?`], [money / k, `Divide by the price of one ${one}, not by ${k}.`], [k + money - total, `$${Math.abs(money - total)} ${money > total ? 'more' : 'less'} does not mean ${Math.abs(money - total)} ${money > total ? 'more' : 'fewer'} ${many}. Find the price of one first.`]]),
        tip: `First find the price of one ${one}. Divide $${total} by ${k}.`, how: `One ${one} costs $${total} ÷ ${k} = $${u}. And $${money} ÷ $${u} = ${n}.`,
        steps: [
          { say: `Find the price of one ${one}. Divide the money by ${k}.`, line: `$${total} ÷ ${k} = <b>$${u}</b>` },
          { say: `How many times does $${u} fit in $${money}? Divide to find it. You can buy ${n}.`, line: `$${money} ÷ $${u} = <b>${n}</b>` },
        ],
      };
    },
    () => {
      const { many, one, k, u } = buy(), v = u + pick([-1, 0, 1]); let n; do n = rnd(3, 9); while (n === k);
      const [A, B, SAME] = ['Shop A', 'Shop B', 'Both cost the same'], a = u < v ? A : v < u ? B : SAME, each = `One ${one} costs $${u} in shop A and $${v} in shop B.`;
      return {
        q: `Shop A sells ${k} ${many} for $${k * u}. Shop B sells ${n} for $${n * v}. Where is one ${one} cheaper?`, a, choices: [A, B, SAME],
        no: Object.fromEntries([A, B, SAME].filter(s => s !== a).map(s => [s, `Compare the price of one. ${each}`])), how: `${k * u} ÷ ${k} = ${u}, and ${n * v} ÷ ${n} = ${v}. ${each}`,
        steps: [
          { say: 'The shops sell different amounts. So find the price of one. First shop A.', line: `$${k * u} ÷ ${k} = <b>$${u}</b>` },
          { say: 'Now shop B.', line: `$${n * v} ÷ ${n} = <b>$${v}</b>` },
          { say: a === SAME ? 'The two prices are equal. Both cost the same.' : `$${Math.min(u, v)} is less than $${Math.max(u, v)}. ${a} is cheaper.`, line: u === v ? `$${u} = $${v}` : `$${u} ${u < v ? '&lt;' : '&gt;'} $${v}` },
        ],
      };
    },
    () => {
      const { many, one, k } = buy(), u = pick([2, 4, 5, 10]), total = k * u, n = k + rnd(2, 4), first = `${k} ${many} cost $${total}.`;
      const [lines, a, why] = pick<Work>([
        [[`${first} How much is one ${one}?`, `${k} ÷ ${total} = ${1 / u}`, `One ${one} costs $${(1 / u).toFixed(2)}.`], 1, `The money is shared, so it comes first: $${total} ÷ ${k} = $${u}.`],
        [[`${first} How much do ${n} ${many} cost?`, `One costs $${total} ÷ ${k} = $${u}.`, `${u} + ${n} = ${u + n}`, `${n} ${many} cost $${u + n}.`], 2, `One costs $${u}, so ${n} cost ${n} times as much: ${n} × $${u} = $${n * u}.`],
        [[`${first} How much do ${n} ${many} cost?`, `${n} is ${n - k} more than ${k}.`, `${total} + ${n - k} = ${total + n - k}`, `${n} ${many} cost $${total + n - k}.`], 2, `Each extra ${one} adds $${u}, not $1.`],
      ]);
      return {
        kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `One ${one} costs $${total} ÷ ${k} = $${u}.${a === 1 ? '' : ` So ${n} cost ${n} × $${u} = $${n * u}.`}`,
        steps: [
          { say: `First find the price of one ${one}. Share the money equally.`, line: `<u>$${total} ÷ ${k}</u>` },
          { say: `One ${one} costs $${u}.`, line: `= <b>$${u}</b>` },
          ...a === 1 ? [] : [{ say: `So ${n} ${many} cost ${n} times as much.`, line: `${n} × $${u} = <b>$${n * u}</b>` }],
        ],
      };
    },
  ],
  inverse: [
    () => {
      const e = oneStep(), { n, k, a, right, did, undo, equation, sum } = e, times = `${k}${x} means ${k} times ${x}. Dividing undoes that.`, over = `${did}. Multiplying by ${k} undoes that.`;
      const miss = [
        [[right + k, `${did}. Subtracting ${k} undoes that.`]],
        [[right - k, `${did}. Adding ${k} undoes that.`]],
        [[right - k, times], [right * k, times]],
        [[right / k, over], [right + k, over]],
      ] satisfies [number, string][][];
      return { q: `${equation}. What is ${x}?`, a, miss: slips(a, miss[n]), tip: `${did}. Do the opposite to both sides.`, how: `${undo}: ${x} = ${sum} = ${a}.`, steps: undoSteps(e) };
    },
    () => {
      const e = oneStep(), { n, k, a, did, undo, equation } = e, steps = OPS.map(o => `${o.step}\u00a0${k}`);
      return {
        q: `You want ${x} alone in ${equation}. What do you do to both sides?`, ...one(steps[n], steps.filter((_, j) => j !== n)),
        no: Object.fromEntries(OPS.flatMap((o, j) => j === n ? [] : [[steps[j], `That is the opposite of ${o.undoes}. But here ${did}.`]])),
        how: `${did}. The opposite is: ${undo.toLowerCase()}. Then ${x} = ${a}.`, steps: undoSteps(e),
      };
    },
    () => {
      const e = oneStep(), { n, k, a, right, op, back, equation, sum } = e, same = apply(n, right, k), left = n === 2 ? `${k}${x}` : `${x} ${op} ${k}`;
      const off = a + pick([-1, 1, 2]);
      const [lines, wrong, why] = pick<Work>([
        [[equation, `${left} ${back} ${k} = ${right} ${op} ${k}`, `${x} = ${neg(+same.toFixed(2))}`], 1, `The left side has ${back} ${k}, and the right side has ${op} ${k}. Do the same to both sides.`],
        [[equation, `${left} ${back} ${k} = ${right} ${back} ${k}`, `${x} = ${off}`], 2, `${sum} is ${a}, not ${off}.`],
        [[equation, `${left} ${back} ${k} = ${right}`, `${x} = ${right}`], 1, `Only the left side changed. Do ${back} ${k} on the right side too.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: wrong, why, how: `Do ${back} ${k} on both sides: ${x} = ${sum} = ${a}.`, steps: undoSteps(e) };
    },
    () => {
      const e = oneStep(), { n, k, a, right, equation, undo, sum } = e;
      const [q, pre, start] = ([
        [`You have some stickers. You get ${k} more, and now you have ${right}. How many did you have at first?`, '', `Call the stickers at first ${x}. Then ${k} more came.`],
        [`You have some money. You spend $${k}, and $${right} is left. How much did you have at first?`, '$', `Call the money at first ${x}. Then $${k} was taken away.`],
        [`${k} boxes hold the same number of pencils. Together they hold ${right} pencils. How many are in one box?`, '', `Call the pencils in one box ${x}. There are ${k} boxes, so it is ${k} times ${x}.`],
        [`${k} players share some cards equally. Each player gets ${right} cards. How many cards are there?`, '', `Call the number of cards ${x}. They are shared between ${k} players.`],
      ] as const)[n];
      return {
        q, a, ...pre ? { pre } : {}, miss: slips(a, [[apply(n, right, k), ['The number at first was smaller. Take the new ones away again.', 'You had more before you spent something. Add it again.', 'One box holds fewer than all of them. Divide.', 'All the cards together are more than one player gets. Multiply.'][n]]]),
        tip: `Write it as an equation: ${equation}.`, how: `${equation}. ${undo}: ${x} = ${sum} = ${a}.`, steps: [{ say: start, line: equation }, ...undoSteps(e).slice(1)],
      };
    },
    () => {
      const v = rnd(4, 12), [fits, not] = mix(), make = (value: number) => { const n = rnd(0, 3), k = n === 3 ? pick([2, 3, 4, 5].filter(k => value % k === 0).concat(1)) : rnd(2, 9); return { n, k, value }; };
      const shown = ({ n, k, value }: ReturnType<typeof make>) => `${leftSide(n, k)} = ${neg(apply(n, value, k))}`, fine = ({ n, k, value }: ReturnType<typeof make>) => k > 1 && apply(n, value, k) > 0 && apply(n, v, k) >= 0 && Number.isInteger(apply(n, v, k));
      const draw = (count: number, value: () => number) => { const all = new Map<string, ReturnType<typeof make>>(); while (all.size < count) { const e = make(value()); if (fine(e)) all.set(shown(e), e); } return [...all.values()]; };
      const all = shuffle([...draw(fits, () => v), ...draw(not, () => { let w; do w = v + rnd(-4, 6); while (w === v || w < 1); return w; })]);
      const test = ({ n, k }: ReturnType<typeof make>) => `${n === 2 ? `${k} × ${v}` : `${v} ${OPS[n].op} ${k}`} = ${apply(n, v, k)}`;
      return {
        kind: 'all', q: `Which equations are true when ${x} is ${v}?`, all: all.map(e => ({ x: shown(e), fits: e.value === v, why: e.value === v ? `Put ${v} in for ${x}: ${test(e)}.` : `Put ${v} in for ${x}: ${test(e)}, not ${apply(e.n, e.value, e.k)}. It is true when ${x} is ${e.value}.` })),
        how: `Put ${v} in for ${x} and see if both sides are equal.`, steps: all.map((e, j) => ({ say: `${j ? '' : `Put ${v} in for ${x} each time. `}${shown(e)} ${e.value === v ? 'is true, so it fits.' : `is not true. ${apply(e.n, v, e.k)} is not ${apply(e.n, e.value, e.k)}.`}`, line: test(e) })),
      };
    },
  ],
  pctprop: [
    () => {
      const s = share(), { p, w, a } = s, ask = pick<Missing>(['percent', 'whole', 'part']);
      return { q: { percent: `${a} is what percent of ${w}?`, whole: `${a} is ${p}% of what number?`, part: `What is ${p}% of ${w}?` }[ask], ...findShare(ask, s) };
    },
    () => {
      const s = share(75), ask = pick<Missing>(['percent', 'whole', 'part']), show = (k: Missing, text: string) => k === ask ? '?' : text;
      return { q: 'What is the missing number?', pic: percentBar(show('part', `${s.a}`), show('whole', `${s.w}`), show('percent', `${s.p}%`), s.p), ...findShare(ask, s) };
    },
    () => {
      const s = share(), { p, w, a } = s, ask = pick<Missing>(['percent', 'whole', 'part']), were = a === 1 ? 'is' : 'are';
      const story = pick<Record<Missing, string>>([
        { percent: `A parking lot has ${w} spaces, and ${a} of them ${were} taken. What percent is that?`, whole: `${a} spaces in a parking lot are taken. That is ${p}% of them. How many spaces does the lot have?`, part: `A parking lot has ${w} spaces, and ${p}% of them are taken. How many spaces are taken?` },
        { percent: `A test has ${w} questions. A student gets ${a} right. What percent is that?`, whole: `A student gets ${a} questions right on a test. That is ${p}% of the test. How many questions does it have?`, part: `A test has ${w} questions. A student gets ${p}% of them right. How many questions is that?` },
        { percent: `A book has ${w} pages. You have read ${a} of them. What percent is that?`, whole: `You have read ${a} pages of a book. That is ${p}% of it. How many pages does the book have?`, part: `A book has ${w} pages. You have read ${p}% of them. How many pages is that?` },
      ]);
      return { q: story[ask], ...findShare(ask, s) };
    },
    () => {
      let s: ReturnType<typeof share>; do s = share(75); while (s.a < 4 || 100 % s.p && s.p !== 30 && s.p !== 40 && s.p !== 60);
      const { p, w, a } = s, find = `${a} is what percent of ${w}?`, times = +(w / a).toFixed(2), k = rnd(0, 2);
      const [lines, wrong, why, ask] = ([
        [[find, `${F('?', 100)} = ${F(w, a)}`, `${w} ÷ ${a} ${times === w / a ? '=' : '≈'} ${times}`, `It is ${times === w / a ? '' : 'about '}${Math.round(100 * times)}%.`], 1, `The part and the whole traded places. The whole is ${w}, and it goes at the bottom.`, 'percent'],
        [[find, `${F('?', 100)} = ${F(a, w)}`, `${a} ÷ ${w} = ${p / 100}`, `It is ${p / 100}%.`], 3, `${p / 100} is the decimal. ${p / 100} × 100 = ${p}, so it is ${p}%.`, 'percent'],
        [[`${a} is ${p}% of what number?`, `${F(p, 100)} = ${F('?', a)}`, `${a} ÷ 100 × ${p} = ${a * p / 100}`, `The number is ${a * p / 100}.`], 1, `${a} is the part, so it goes at the top. The whole comes after the word “of”, and it is missing.`, 'whole'],
      ] satisfies [...Work, Missing][])[k];
      const { how, steps } = findShare(ask, s);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: wrong, why, how, steps };
    },
    () => {
      const { p, w, a } = share(), ask = pick<Missing>(['percent', 'whole', 'part']);
      const right = { percent: `${F('?', 100)} = ${F(a, w)}`, whole: `${F(p, 100)} = ${F(a, '?')}`, part: `${F(p, 100)} = ${F('?', w)}` }[ask];
      const no = {
        percent: { [`${F('?', 100)} = ${F(w, a)}`]: `The whole goes at the bottom. It comes after the word “of”, so it is ${w}.`, [`${F(a, 100)} = ${F('?', w)}`]: `${a} is the part, not the percent. It goes over the whole.` },
        whole: { [`${F(p, 100)} = ${F('?', a)}`]: `${a} is ${p}% of something, so ${a} is the part. It goes at the top.`, [`${F(a, 100)} = ${F(p, '?')}`]: `The percent goes over 100. That is ${p}, because it has the % sign.` },
        part: { [`${F(p, 100)} = ${F(w, '?')}`]: `${w} comes after the word “of”, so it is the whole. It goes at the bottom.`, [`${F('?', 100)} = ${F(p, w)}`]: `The percent goes over 100. That is ${p}, because it has the % sign.` },
      }[ask];
      return {
        q: `${{ percent: `${a} is what percent of ${w}?`, whole: `${a} is ${p}% of what number?`, part: `What is ${p}% of ${w}?` }[ask]}<small>Which equation fits?</small>`, ...one(right, Object.keys(no)), no,
        how: `The percent goes over 100. The part goes over the whole, and the whole comes after the word “of”. So it is ${right}.`,
        steps: [
          { say: 'The percent goes over 100.', line: `${F(ask === 'percent' ? '?' : p, 100)}` },
          { say: `The part goes over the whole. The whole comes after the word “of”. ${{ percent: `It is ${w}, and the part is ${a}.`, whole: `It is missing, and the part is ${a}.`, part: `It is ${w}, and the part is missing.` }[ask]}`, line: right },
        ],
      };
    },
  ],
  fdp: [
    () => {
      const b = pick([4, 5, 10, 20, 25, 50]), n = rnd(1, b - 1), p = 100 * n / b;
      return {
        q: `Write ${F(n, b)} as a percent.`, a: p, unit: '%', miss: slips(p, [[p / 100, 'That is the decimal. Multiply it by 100 to get the percent.'], [100 * b / n, 'Divide the top by the bottom, not the other way.'], [n, `A percent is out of 100. This fraction is out of ${b}.`]]),
        tip: `First write it as a decimal. The line means divide: ${n} ÷ ${b}.`, how: `${n} ÷ ${b} = ${p / 100}, and ${p / 100} × 100 = ${p}. So it is ${p}%.`,
        steps: [
          { say: 'The line in a fraction means divide.', line: `<u>${F(n, b)}</u>` },
          { say: `So it is ${n} ÷ ${b}.`, line: `= <u><b>${n} ÷ ${b}</b></u>` },
          { say: 'That is the decimal.', line: `= <b>${p / 100}</b>` },
          { say: `Percent means “out of 100”. So multiply by 100. It is ${p}%.`, line: `${p / 100} × 100 = <b>${p}</b>` },
        ],
      };
    },
    () => {
      let p; do p = rnd(2, 98); while (p % 10 === 0 && p !== 50); const d = p / 100;
      return pick([true, false]) ? {
        q: `Write ${p}% as a decimal.`, a: d, miss: [[p / 10, p < 10 ? `${p / 10} is ${10 * p}%. Divide by 100, not by 10.` : 'Divide by 100, not by 10.'], [p, 'A percent is out of 100, so divide by 100.']], tip: 'Percent means “out of 100”.', how: `${p}% is ${p} out of 100, and ${p} ÷ 100 = ${d}.`,
        steps: [{ say: `Percent means “out of 100”. So ${p}% is ${p} out of 100.`, line: `${p}% = ${F(p, 100)}` }, { say: `Divide by 100. The point moves 2 places to the left.`, line: `${p} ÷ 100 = <b>${d}</b>` }],
      } : {
        q: `Write ${d} as a percent.`, a: p, unit: '%', miss: [[p / 10, 'Multiply by 100, not by 10.'], [d, 'That is the decimal. Percent means “out of 100”, so multiply by 100.']], tip: 'Percent means “out of 100”.', how: `${d} × 100 = ${p}, so it is ${p}%.`,
        steps: [{ say: `Percent means “out of 100”. How much is ${d} of 100?`, line: `<u>${d} × 100</u>` }, { say: `The point moves 2 places to the right. So it is ${p}%.`, line: `= <b>${p}</b>` }],
      };
    },
    () => {
      const [n, b] = pick([[1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [7, 10], [3, 20], [9, 20], [6, 25]]), p = 100 * n / b, d = p / 100, k = pick([2, 3]), [fits, not] = mix();
      const good = shuffle([[`${d}`, `${n} ÷ ${b} = ${d}.`], [`${p}%`, `${n} ÷ ${b} = ${d}, and ${d} × 100 = ${p}.`], [F(k * n, k * b), `Divide the top and the bottom by ${k}. You get ${F(n, b)}.`], [F(p, 100), `${p} out of 100 is ${p}%, and ${F(n, b)} is ${p}% too.`]]).slice(0, fits);
      const bad = shuffle([[`${n}.${b}`, `The line in a fraction means divide. ${n} ÷ ${b} is ${d}.`], [`${d}%`, `${d} is the decimal. As a percent it is ${p}%.`], [`${n * 10}%`, `${F(n, b)} is ${n} out of ${b}, not out of 10. It is ${p}%.`], [`${p / 1000}`, `That is ${p / 10}%. ${F(n, b)} is ${p}%.`], [F(b, n), `This one is upside down. It is more than 1, and ${F(n, b)} is less than 1.`]].filter(([s]) => s !== `${p}%`)).slice(0, not);
      return {
        kind: 'all', q: `Which are equal to ${F(n, b)}?`, all: shuffle([...good.map(([s, why]) => ({ x: s, fits: true, why })), ...bad.map(([s, why]) => ({ x: s, fits: false, why }))]), how: `${n} ÷ ${b} = ${d}, and ${d} × 100 = ${p}. So ${F(n, b)}, ${d} and ${p}% are the same.`,
        steps: [
          { say: `Find the decimal first. Divide ${n} by ${b}.`, line: `${n} ÷ ${b} = <b>${d}</b>` },
          { say: `Then the percent. Multiply by 100. It is ${p}%.`, line: `${d} × 100 = <b>${p}</b>` },
          { say: `And ${p}% means ${p} out of 100. Now compare each one.`, line: `${F(n, b)} = ${d} = ${p}% = ${F(p, 100)}` },
        ],
      };
    },
    () => {
      const [n, b] = pick([[1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10], [3, 20], [9, 20], [11, 20], [17, 20]]), d = n / b, p = 100 * n / b, inPercent = pick([true, false]), what = inPercent ? `${p}%` : F(n, b);
      return {
        kind: 'place', q: `Where is ${what} on this line?`, from: 0, to: 1, snap: .05, every: .1, marks: [[0, '0'], [.5, '0.5'], [1, '1']], a: d, show: `${d}`,
        miss: slips(d, [[1 - d, `Count from 0. ${what} is ${d < .5 ? 'less' : 'more'} than half.`]]), tip: `Write ${what} as a decimal first. ${inPercent ? 'Percent means “out of 100”.' : 'The line in a fraction means divide.'}`,
        how: `${inPercent ? `${p} ÷ 100` : `${n} ÷ ${b}`} = ${d}. That is ${d < .5 ? 'left' : 'right'} of 0.5.`,
        steps: [
          { say: inPercent ? `Percent means “out of 100”. So divide ${p} by 100.` : 'The line in a fraction means divide.', line: `${inPercent ? `${p} ÷ 100` : `${n} ÷ ${b}`} = <b>${d}</b>` },
          { say: `The small lines are 0.1 apart. ${d} is ${d < .5 ? 'left' : 'right'} of 0.5.`, line: `${d} ${d < .5 ? '&lt;' : '&gt;'} 0.5` },
        ],
      };
    },
    () => {
      const [n, b] = pick([[1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10]]), p = 100 * n / b; let q, r; do { q = p + pick([-15, -10, -5, 3, 5, 8, 12]); r = p + pick([-14, -8, -4, 4, 6, 9, 15]); } while (q === r || Math.max(q, r) > 97 || Math.min(q, r) < 5 || q % 10 === 0);
      const worth: [string, number][] = [[F(n, b), p], [`${q / 100}`, q], [`${r}%`, r]], big = pick([true, false]), best = (big ? Math.max : Math.min)(p, q, r), a = worth.find(([, z]) => z === best)?.[0] ?? '';
      return {
        q: `Which is the ${big ? 'biggest' : 'smallest'}?`, a, choices: shuffle(worth.map(([s]) => s)), no: Object.fromEntries(worth.filter(([s]) => s !== a).map(([s, z]) => [s, `As a percent it is ${z}%. The ${big ? 'biggest' : 'smallest'} is ${best}%.`])),
        how: `Write them all as percents: ${worth.map(([s, z]) => s === `${z}%` ? s : `${s} = ${z}%`).join(', ')}. The ${big ? 'biggest' : 'smallest'} is ${a}.`,
        steps: [
          { say: 'Write them all as percents. Start with the fraction. The line means divide.', line: `${n} ÷ ${b} = <b>${p / 100}</b>` },
          { say: `Multiply by 100. ${F(n, b)} is ${p}%.`, line: `${p / 100} × 100 = <b>${p}</b>` },
          { say: `Do the same with ${q / 100}. It is ${q}%.`, line: `${q / 100} × 100 = <b>${q}</b>` },
          { say: `Now compare. The ${big ? 'biggest' : 'smallest'} is ${best}%${a === `${best}%` ? '' : `, so it is ${a}`}.`, line: [p, q, r].sort((s, t) => s - t).map(z => `${z}%`).join(' &lt; ') },
        ],
      };
    },
  ],
  ladder: [
    () => {
      const l = ladderOf([4, 4, 5, 5, 6, 6, 8, 9, 10]), { m, n, g, side, rows, a, b, lcm } = l, both = pick([true, false]), gcf = side.length > 1 ? `${side.join(' × ')} = ${g}` : `${g}`;
      const down = side.map((z, k) => `${k ? 'Then by' : 'Divide both by'} ${z}: ${rows[k + 1].join(' and ')}.`).join(' ');
      return {
        q: `What is the ${both ? 'LCM' : 'GCF'} of ${a} and ${b}?`, a: both ? lcm : g,
        miss: both ? [[g, 'That is the GCF. The LCM needs the bottom of the ladder too.'], [a * b, 'That is the two numbers multiplied. It counts the shared part twice.'], [m * n, 'That is only the bottom of the ladder. The LCM needs the side too.']]
          : [[lcm, 'That is the LCM. The GCF is only the side of the ladder.'], ...[1, 2, 3, 4, 5, 6].filter(z => z < g && g % z === 0).map((z): [number, string] => [z, `${z} goes into both, but there is a bigger one.`])],
        tip: 'Divide both numbers by 2, 3 or 5, as long as it works.', how: `${down} ${both ? `The side makes ${gcf}. Times the bottom: ${g} × ${m} = ${a}, and ${a} × ${n} = ${c(lcm)}.` : side.length > 1 ? `Multiply the side: ${gcf}.` : `Only ${g} is on the side, so the GCF is ${g}.`}`, steps: ladderSteps(l, both),
      };
    },
    () => {
      const l = ladderOf([4, 6, 6, 9, 10]), { m, n, g, side, rows, a, b, lcm } = l, both = pick([true, false]);
      return {
        q: `This ladder is finished. What is the ${both ? 'LCM' : 'GCF'} of ${a} and ${b}?`, pic: ladderFigure(side, rows), a: both ? lcm : g,
        miss: both ? [[g, 'That is only the side. The LCM needs the bottom too.'], [m * n, 'That is only the bottom. The LCM needs the side too.'], [a * b, 'That is the two numbers multiplied. Use the side and the bottom.']] : slips(g, [[lcm, 'That is the LCM. The GCF is only the side.'], [m * n, 'What the two numbers share is on the side. Multiply the numbers there.'], [side[0] + side[1], 'Multiply the numbers on the side. Do not add them.']]),
        tip: both ? 'The LCM needs the side and the bottom.' : 'The side holds what both numbers share.', how: both ? `Multiply the side and the bottom: ${[...side, m, n].join(' × ')} = ${c(lcm)}.` : `Multiply the side: ${side.join(' × ')} = ${g}.`,
        steps: both ? multiply([...side, m, n], 'The LCM needs the side and the bottom. Multiply them all.', 'That is the LCM.') : multiply(side, 'The GCF is what both numbers share. That is the side. Multiply it.', 'That is the GCF.'),
      };
    },
    () => {
      const l = ladderOf([4, 6, 6, 9, 10]), { m, n, g, side: [y, z], rows, a, b, lcm } = l, k = rnd(0, 3), [one, two] = rows[1], all = `${y} × ${z} × ${m} × ${n}`;
      const ask = (what: string) => `Find the ${what} of ${a} and ${b}.`, first = `Divide both by ${y}: ${one} and ${two}`, second = `Divide both by ${z}: ${m} and ${n}`;
      const [lines, wrong, why, both] = ([
        [[ask('GCF'), first, `The ladder is finished. The GCF is ${y}.`], 2, `${one} and ${two} can both be divided by ${z}. So the ladder is not finished.`, false],
        [[ask('GCF'), first, second, `The GCF is ${all} = ${c(lcm)}.`], 3, `That is the LCM. The GCF is only the side: ${y} × ${z} = ${g}.`, false],
        [[ask('LCM'), first, second, `The LCM is ${m} × ${n} = ${m * n}.`], 3, `That is only the bottom. The LCM needs the side too: ${all} = ${c(lcm)}.`, true],
        [[ask('LCM'), first, `Divide both by ${z}: ${m} and ${two}`, `The LCM is ${y} × ${z} × ${m} × ${two} = ${c(lcm * z)}.`], 2, `Only one number was divided. ${two} ÷ ${z} is ${n}.`, true],
      ] satisfies [...Work, boolean][])[k];
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: wrong, why, how: both ? `Side and bottom: ${all} = ${c(lcm)}.` : `Side: ${y} × ${z} = ${g}.`, steps: ladderSteps(l, both) };
    },
    () => {
      const l = ladderOf([4, 6, 6, 9, 10]), { m, n, g, side, a, b, lcm } = l, [most, least] = [Math.max(m, n), Math.min(m, n)], big = Math.max(a, b);
      return {
        q: `A finished ladder has ${list(side)} on its side. At the bottom are ${m} and ${n}. What was the bigger of the two numbers at the top?`, a: big,
        miss: slips(big, [[g * least, 'That is the smaller one of the two.'], [g, `The number at the top is the side times ${most}. Multiply by ${most} too.`], [lcm, 'That is the LCM. One number is the side times one of the numbers at the bottom.'], [most * side[1], `Go up the whole ladder. Multiply by ${side[0]} too.`]]),
        tip: `Go back up from ${most}. Multiply it by each number on the side.`, how: `Go back up from ${most}: ${most} × ${side[1]} × ${side[0]} = ${big}.`,
        steps: multiply([most, side[1], side[0]], `The bigger number became ${most} at the bottom. The ladder divides on the way down, so multiply on the way up.`, 'That is the bigger number at the top.'),
      };
    },
    () => {
      const l = ladderOf([4, 5, 6, 6, 8, 9, 10]), { m, n, g, a, b, lcm } = l, both = pick([true, false]);
      return {
        q: both ? `Two buses leave a station together. One leaves every ${a} minutes, and the other leaves every ${b} minutes. After how many minutes do they leave together again?` : `You have ${a} apples and ${b} pears. You want to fill bags that are all the same, with nothing left over. How many bags can you fill at most?`,
        a: both ? lcm : g, ...both ? { unit: 'minutes' } : {},
        miss: both ? [[a * b, `They leave together then too, but not for the first time. ${a} and ${b} share a factor.`], [g, `That is the GCF. You need a number that both ${a} and ${b} go into.`], [m * n, 'That is only the bottom of the ladder. The LCM needs the side too.'], [a + b, 'The times are not added. You need the first number that both go into.']]
          : [[lcm, 'That is the LCM. The number of bags has to go into both numbers.'], ...[1, 2, 3, 4, 5, 6].filter(z => z < g && g % z === 0).map((z): [number, string] => [z, `${z === 1 ? '1 bag works' : `${z} bags work`}, but you can fill more.`])],
        tip: both ? `You need the smallest number that both ${a} and ${b} go into.` : `You need the biggest number that goes into both ${a} and ${b}.`, how: both ? `It is the LCM of ${a} and ${b}. That is ${c(lcm)}.` : `It is the GCF of ${a} and ${b}. That is ${g}.`,
        steps: [{ say: both ? `Both buses leave when both ${a} and ${b} go into the minutes. The first time is the LCM.` : `The number of bags has to go into both ${a} and ${b}. The biggest such number is the GCF.`, line: both ? `LCM of ${a} and ${b}` : `GCF of ${a} and ${b}` }, ...ladderSteps(l, both)],
      };
    },
  ],
  metric: [
    metric,
  ],
  graphineq: [
    () => {
      const n = rnd(-9, 9), k = rnd(0, 3), A = ['Open, arrow left', 'Open, arrow right', 'Closed, arrow left', 'Closed, arrow right'], sign = SIGNS[k], open = k < 2, right = k % 2 === 1;
      return { q: `How do you draw ${x} ${sign} ${neg(n)}?`, a: A[k], choices: A,
        no: Object.fromEntries(A.map((s, j) => [s, j % 2 !== k % 2 ? `${x} is ${right ? 'bigger' : 'smaller'} than ${neg(n)}. On which side are those numbers?` : `Look at the sign again. Can ${x} be ${neg(n)} itself?`])),
        how: `Can ${x} be ${neg(n)} itself? ${open ? 'No, so the circle is open' : 'Yes, so the circle is closed'}. ${x} is ${right ? 'bigger, so the arrow goes right' : 'smaller, so the arrow goes left'}.`,
        steps: [{ say: `Ask first: can ${x} be ${neg(n)} itself? ${open ? 'The sign has no line under it, so no. The circle stays open.' : 'The sign has a line under it. It means “or equal”, so yes. Fill the circle.'}`, line: `${x} ${sign} ${neg(n)}`, pic: ray(n, open) }, { say: `Then ask: are the numbers bigger or smaller? ${x} is ${right ? 'bigger. Bigger numbers are on the right' : 'smaller. Smaller numbers are on the left'}.`, pic: ray(n, open, right) }] };
    },
    () => {
      const n = rnd(-9, 9), k = rnd(0, 3), open = k < 2, right = k % 2 === 1, all = SIGNS.map(sign => `${x} ${sign} ${neg(n)}`);
      return { q: 'Which inequality is this?', pic: ray(n, open, right), a: all[k], choices: all,
        no: Object.fromEntries(all.map((s, j) => [s, j % 2 !== k % 2 ? `The arrow points to the ${right ? 'right, at bigger' : 'left, at smaller'} numbers.` : `The circle is ${open ? 'open, so' : 'filled, so'} ${neg(n)} itself ${open ? 'does not count' : 'counts too'}.`])),
        how: `The circle is ${open ? 'open, so it has no “or equal”' : 'filled, so it has “or equal”'}. The arrow goes ${right ? 'right, to bigger' : 'left, to smaller'} numbers. So it is ${all[k]}.`,
        steps: [{ say: `Follow the arrow. It goes to the ${right ? 'right, where the numbers get bigger' : 'left, where the numbers get smaller'}.`, line: `${x} <u>is ${right ? 'bigger' : 'smaller'} than</u> ${neg(n)}` }, { say: `Now the circle. It is ${open ? `open, so ${neg(n)} does not count` : `filled, so ${neg(n)} counts too`}.`, line: `${x} <b>${SIGNS[k]}</b> ${neg(n)}` }] };
    },
    () => {
      const n = rnd(-6, 6), k = rnd(0, 3), open = k < 2, right = k % 2 === 1, d = right ? 1 : -1, all = shuffle([n - 2 * d, n - d * rnd(3, 5), n, n + d, n + d * rnd(2, 5)]);
      return { kind: 'all', q: `Which numbers fit ${x} ${SIGNS[k]} ${neg(n)}?`, all: all.map(m => { const fits = m === n ? !open : (m - n) * d > 0; return { x: neg(m), fits, why: m === n ? `${neg(n)} itself ${open ? 'does not fit, because the sign has no “or equal”' : 'fits, because the sign says “or equal”'}.` : `${neg(m)} is ${m > n ? 'bigger' : 'smaller'} than ${neg(n)}${fits ? '' : `, and ${x} has to be ${right ? 'bigger' : 'smaller'}`}.` }; }), how: `Everything on the ${right ? 'right' : 'left'} of ${neg(n)} fits, and ${neg(n)} itself ${open ? 'does not' : 'does too'}.`,
        steps: [{ say: `Draw it. The numbers that fit are ${right ? 'bigger, so they are on the right' : 'smaller, so they are on the left'}.`, line: `${x} ${SIGNS[k]} ${neg(n)}`, pic: ray(n, open, right) }, { say: `The circle is ${open ? `open, so ${neg(n)} does not fit` : `filled, so ${neg(n)} fits too`}.` }] };
    },
  ],
};
