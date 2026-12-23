import { box, dot, each, line, polar, px, range, say, shape } from '../draw';
import type { Point } from '../draw';
import { pick, rnd, shuffle, slips } from '../helpers';
import type { AllProblem, Html, Make, Stop } from '../types';
import { digits, one } from './parts';

/** Someone's work: its lines, the index of the wrong one, and what went wrong. */
export type Work = [lines: Html[], a: number, why: Html];

const sum = (ns: number[]) => ns.reduce((s, n) => s + n, 0);
/** The n numbers that are said after `from` when counting. */
const after = (from: number, n: number) => range(n).map(k => from + k + 1).join(', ');
const are = (n: number) => n === 1 ? '1 is' : `${n} are`;
/** "1 dime", "2 dimes". */
const things = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
/** "2 + 8, 5 + 5 and 9 + 1" */
export const list = (xs: (string | number)[]) => xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : `${xs[0]}`;
const isOdd = (n: number) => n % 2 === 1, parity = (n: number) => isOdd(n) ? 'odd' : 'even';

/** A figure that figures.ts does not have. */
export const drawing = (h: number, words: string, inside: Html) => `<svg class="les wk" viewBox="0 0 320 ${h}" role="img" aria-label="${words}">${inside}</svg>`;
/** n blocks in rows of 5, u wide. empty: the class of the boxes that are left in the frame of 10. */
const tenFrame = (n: number, x: number, u: number, full = 'k1', empty = '') => each(10, i => i < n || empty ? box(x + u * (i % 5), 8 + u * Math.floor(i / 5), u, u, i < n ? full : empty) : '');

/** Something to pick or not, and the line that shows if it fits. */
export interface Option { x: Html; fits: boolean; why: Html; line: Html }
/** Shows 4 or 5 of them. Up to 3 fit. how: what to say about the ones that fit. lead: a step that comes before looking at them. */
export function pickAll(q: Html, good: Option[], bad: Option[], how: (fitting: Option[]) => Html, lead?: Stop): AllProblem {
  const fits = rnd(1, Math.min(3, good.length)), all = shuffle([...shuffle(good).slice(0, fits), ...shuffle(bad).slice(0, rnd(4, 5) - fits)]);
  return {
    kind: 'all', q, how: how(all.filter(o => o.fits)),
    all: all.map(({ x, fits, why }) => ({ x, fits, why })),
    steps: [...lead ? [lead] : [], ...all.map(({ fits, why, line }) => ({ say: `${why} ${fits ? 'It fits.' : 'It does not fit.'}`, line }))],
  };
}
/** "Only 2 + 8 makes 10.", "Only 14 and 52 are even." */
export const only = (fitting: Option[], one: string, more: string) => `Only ${list(fitting.map(o => o.x))} ${fitting.length > 1 ? more : one}`;
/** A sum as something to pick. */
export const sumOption = (x: Html, is: number, want: number): Option => ({ x, fits: is === want, why: `${x} is ${is}.`, line: `${x} = <b>${is}</b>` });

/** Adds numbers from left to right. */
function addUp(ns: number[], first: Html, next: (n: number, total: number) => Html): Stop[] {
  return ns.map((n, k) => {
    const total = sum(ns.slice(0, k + 1)), made = k ? `<b>${total}</b>` : `${total}`, rest = ns.slice(k + 2).map(z => ` + ${z}`).join('');
    return { say: k ? next(n, total) : first, line: `${k ? '= ' : ''}${k + 1 < ns.length ? `<u>${made} + ${ns[k + 1]}</u>${rest}` : made}` };
  });
}

/** What goes with k to make 10. */
const tenSlips = (k: number): [number, string][] => slips(10 - k, [[10, `10 is all of them. What goes with ${k}?`], [10 + k, 'That is more than 10. But both together make 10.'], [11 - k, `Count up from ${k}, but do not count the ${k}. Start with ${k + 1}.`]]);
/** last: the missing number comes last. */
const tenSteps = (k: number, last = true, all = `Hold up 10 fingers. Fold ${k} down.`, rest = `${are(10 - k)} still up.`): Stop[] => [
  { say: all, line: last ? `${k} + <u>?</u> = 10` : `<u>?</u> + ${k} = 10` },
  { say: `${rest} So ${k} and ${10 - k} make 10.`, line: last ? `${k} + <b>${10 - k}</b> = 10` : `<b>${10 - k}</b> + ${k} = 10` },
];
const TEN_STORIES = [
  (k: number) => `There are 10 seats. ${k} are full. How many are empty?`,
  (k: number) => `A box holds 10 eggs. ${k} are in it. How many more fit?`,
  (k: number) => `You want 10 shells. You have ${k}. How many more do you need?`,
  (k: number) => `10 kids play. ${k} are boys. How many are girls?`,
  (k: number) => `You have 10 crayons. ${k} are red. How many are not red?`,
];

const teenSlips = (k: number): [number, string][] => slips(10 + k, [[1 + k, `That is 1 + ${k}. But this is 10, and not 1.`], [100 + k, `That is more than 100. Put the ${k} on top of the 0.`], [k, `That is only the ${k}. Put the ten with it.`], [11 + k, 'That is one too many. Do not count the 10. The next number is 11.']]);
const teenSteps = (k: number, say: Html): Stop[] => [{ say, line: `<u>10 + ${k}</u>` }, { say: `Put the ${k} on top of the 0. It is ${10 + k}.`, line: `= <b>${10 + k}</b>` }];


/** One more or one less than k. */
const nextSteps = (k: number, up: boolean): Stop[] => [
  { say: up ? 'One more means + 1.' : 'One less means − 1.', line: `<u>${k} ${up ? '+' : '−'} 1</u>` },
  { say: up ? `Say the number after ${k}. It is ${k + 1}.` : `Say the number before ${k}. It is ${k - 1}.`, line: `= <b>${up ? k + 1 : k - 1}</b>` },
];
const nextSlips = (k: number, up: boolean): [number, string][] => [[up ? k - 1 : k + 1, up ? 'That is one less. Say the number that comes next.' : 'That is one more. Say the number that comes before.'], [k, `${k} is where you start. Go one ${up ? 'more' : 'back'}.`]];
const ONE_STORIES: [up: boolean, ask: (k: number) => string][] = [
  [true, k => `${k} birds sit on a wire. One more comes. How many now?`],
  [true, k => `A boy is ${k} years old. How old will he be in one year?`],
  [true, k => `You read ${k} books. You read one more. How many now?`],
  [false, k => `${k} kids are on a bus. One gets off. How many now?`],
  [false, k => `You have ${k} grapes. You eat one. How many are left?`],
];

const zeroSlips = (k: number, sign = '+'): [number, string][] => [[0, `0 is what you ${sign === '+' ? 'add' : 'take away'}. You still have the ${k}.`], [sign === '+' ? k + 1 : k - 1, `That is ${k} ${sign} 1. But 0 means nothing.`]];
const zeroSteps = (k: number, sum = `${k} + 0`): Stop[] => [
  { say: `0 means nothing. So nothing ${sum.includes('−') ? 'goes away' : 'comes to it'}.`, line: `<u>${sum}</u>` },
  { say: `It is still ${k}.`, line: `= <b>${k}</b>` },
];
const ZERO_STORIES: [sign: string, ask: (k: number) => string][] = [
  ['+', k => `${k} birds are in a tree. 0 more come. How many now?`],
  ['+', k => `You have ${k} toys. You get 0 more. How many now?`],
  ['−', k => `You have ${k} apples. You eat 0. How many are left?`],
  ['−', k => `${k} kids are on a bus. No one gets off. How many now?`],
];

// Shapes, with how many sides they have. They fit in a circle around (x, y).
const SIDES = { triangle: 3, square: 4, rectangle: 4, hexagon: 6 };
type Shape = keyof typeof SIDES;
type Outline = Shape | 'pentagon';
const NAMES: Shape[] = ['triangle', 'square', 'rectangle', 'hexagon'];
const placed = (ps: Point[], x: number, y: number, r: number): Point[] => ps.map(([a, b]) => [x + r * a, y + r * b]);
const regular = (n: number): Point[] => range(n).map(i => polar(0, 0, 1, 90 + (n % 2 ? 0 : 180 / n) + 360 / n * i));
const outline = (name: Outline): Point[] => name === 'rectangle' ? [[-1, -.5], [1, -.5], [1, .5], [-1, .5]] : regular(name === 'pentagon' ? 5 : SIDES[name]);
/** Shapes without a name to know, and words that tell their sides. */
const ODD_ONES: [ps: Point[], words: string][] = [
  [[[-.9, .7], [.9, .7], [-.9, -.7]], 'A shape like a slide. It has a floor, a wall and a slope'],
  [[[-.35, .9], [.75, .3], [-.2, -.95]], 'A thin, pointed shape. It has two long sides and a short one'],
  [[[0, -.75], [.6, -.2], [0, .95], [-.6, -.2]], 'A kite. It has two short sides at the top and two long sides at the bottom'],
  [[[-.5, -.55], [.5, -.55], [.95, .55], [-.95, .55]], 'A shape like a lamp. It has a short top, a long bottom and two slanted sides'],
  [[[0, -.95], [.8, -.25], [.8, .8], [-.8, .8], [-.8, -.25]], 'A shape like a house. It has a floor, two walls and two sides of a roof'],
  [[[-.95, -.6], [.35, -.6], [.95, 0], [.35, .6], [-.95, .6]], 'A shape like a sign that points. It has a long top, a long bottom, one straight end, and two sides that make the tip'],
  [[[-.7, -.9], [-.05, -.9], [-.05, .25], [.75, .25], [.75, .9], [-.7, .9]], 'A thick letter L'],
  [[[-.95, -.3], [.1, -.3], [.1, -.75], [.95, 0], [.1, .75], [.1, .3], [-.95, .3]], 'A thick arrow'],
  [regular(8), 'A stop sign'],
];
/** The sides of a shape, counted. The numbers are outside of it. */
function countSides(ps: Point[]): Html {
  const next = (i: number) => ps[(i + 1) % ps.length], way = Math.sign(sum(ps.map(([x, y], i) => x * next(i)[1] - next(i)[0] * y)));
  return drawing(180, 'The shape with a number at each side', shape(ps, 'k0') + ps.map(([x, y], i) => {
    const [x2, y2] = next(i), long = Math.hypot(x2 - x, y2 - y);
    return line(`M${px(x)} ${px(y)}L${px(x2)} ${px(y2)}`, 'w1 w9', 'stroke-linecap="round"') + say((x + x2) / 2 + way * 16 * (y2 - y) / long, (y + y2) / 2 - way * 16 * (x2 - x) / long + 7, i + 1, 'big2 t1');
  }).join(''));
}
const sideSlips = (n: number): [number, string][] => [[n - 1, 'That is one too few. Put a finger on the side where you start. Then go all the way around.'], [n + 1, 'That is one too many. Put a finger on the side where you start, and stop there.']];

/** p and a bigger number q. */
const countOn = (q: number, p: number) => `Start at ${q} and count ${p} more: ${after(q, p)}.`;
const flipSteps = (p: number, q: number): Stop[] => [
  { say: `${q} is bigger than ${p}. So turn the numbers around.`, line: `<u>${p} + ${q}</u>` },
  { say: `Start at ${q}. Then you count only ${p} more.`, line: `= <u><b>${q} + ${p}</b></u>` },
  { say: `Count: ${after(q, p)}.`, line: `= <b>${p + q}</b>` },
];
const flipSlips = (p: number, q: number): [number, string][] => [[p + q - 1, `Do not count the ${q}. The first number you say is ${q + 1}.`]];
const littleAndBig = (least = 1) => { const p = rnd(least, 4), q = rnd(6, 9); return { p, q, a: p + q }; };
const MORE_STORIES = [
  (p: number, q: number) => `${p} cats are in the yard. ${q} more come. How many now?`,
  (p: number, q: number) => `You have ${p} red pens and ${q} blue pens. How many in all?`,
  (p: number, q: number) => `You find ${p} shells. Then you find ${q} more. How many in all?`,
  (p: number, q: number) => `${p} kids play. ${q} more kids come. How many play now?`,
];

/** Two numbers that go over 10. need: what the bigger one needs to make 10. left: what is left of the smaller one. */
function overTen() {
  const p = rnd(7, 9), q = rnd(12 - p, 9), big = Math.max(p, q), small = Math.min(p, q), need = 10 - big;
  return { p, q, big, small, need, left: small - need, a: p + q, other: `the ${p === q ? 'other ' : ''}${small}` };
}
type OverTen = ReturnType<typeof overTen>;
/** The first steps of p + q, until one part is 10. next: the 10 is worked on after them. */
const fillTen = ({ p, big, small, need, left, other }: OverTen, next = true): Stop[] => {
  const ten = (s: Html) => next ? `= <u>${s}</u>` : `= ${s}`, first = p === big;
  return [
    { say: `${big} is close to 10. It needs ${need} more.`, line: first ? `${big} + <u>${small}</u>` : `<u>${small}</u> + ${big}` },
    { say: `Take ${need} from ${other}. That leaves ${left}.`, line: first ? `= <u>${big} + <b>${need}</b></u><b> + ${left}</b>` : `= <b>${left} + </b><u><b>${need}</b> + ${big}</u>` },
    { say: `${big} and ${need} make 10.`, line: ten(first ? `<b>10</b> + ${left}` : `${left} + <b>10</b>`) },
  ];
};
const makeTen = (v: OverTen): Stop[] => [...fillTen(v), { say: `10 and ${v.left} more is ${v.a}.`, line: `= <b>${v.a}</b>` }];
const makeTenHow = ({ big, need, left, a, other }: OverTen) => `${big} needs ${need} to make 10. Take ${need} from ${other}. That leaves ${left}. 10 + ${left} = ${a}.`;
const makeTenSlips = ({ big, small, need, other }: OverTen): [number, string][] => [[10 + small, `You gave ${need} to the ${big}. So take ${need} from ${other} too.`]];

const doubleSteps = (p: number, first = true): Stop[] => first ? [
  { say: `${p + 1} is ${p} and 1 more.`, line: `${p} + <u>${p + 1}</u>` },
  { say: `Now you see ${p} two times. That is a double.`, line: `= <u>${p} + <b>${p}</b></u><b> + 1</b>` },
  { say: `${p} and ${p} make ${2 * p}.`, line: `= <u><b>${2 * p}</b> + 1</u>` },
  { say: `Add the 1. It is ${2 * p + 1}.`, line: `= <b>${2 * p + 1}</b>` },
] : [
  { say: `${p + 1} is 1 and ${p}.`, line: `<u>${p + 1}</u> + ${p}` },
  { say: `Now you see ${p} two times. That is a double.`, line: `= <b>1 + </b><u><b>${p}</b> + ${p}</u>` },
  { say: `${p} and ${p} make ${2 * p}.`, line: `= <u>1 + <b>${2 * p}</b></u>` },
  { say: `Add the 1. It is ${2 * p + 1}.`, line: `= <b>${2 * p + 1}</b>` },
];
const doubleSlips = (p: number): [number, string][] => [[2 * p, `That is ${p} + ${p}. The other number is 1 more. So add 1.`], [2 * p + 2, `That is ${p + 1} + ${p + 1}. One of the numbers is only ${p}. So take 1 away.`]];
const NEIGHBOR_STORIES = [
  (p: number, q: number) => `${p} boys and ${q} girls play. How many kids play?`,
  (p: number, q: number) => `You pick ${p} apples. Then you pick ${q} more. How many in all?`,
  (p: number, q: number) => `One bag has ${p} balls. One has ${q}. How many in all?`,
  (p: number, q: number) => `You read ${p} pages. Then you read ${q} more. How many in all?`,
];

/** p + q − p. */
function apart() { const p = rnd(6, 9), q = rnd(2, 9); return { p, q, all: p + q }; }
const upSlips = (p: number, q: number): [number, string][] => slips(q, [[q + 1, `Do not count the ${p}. The first number you count is ${p + 1}.`], [2 * p + q, `You added ${p} and ${p + q}. But ${p + q} is all of it.`]]);
const countUp = (p: number, q: number) => `Start at ${p} and count up: ${after(p, q)}. That is ${q} more.`;
const upSteps = (p: number, q: number, end: Html): Stop[] => [
  { say: `${p} and how many more make ${p + q}?`, line: `${p} + <u>?</u> = ${p + q}` },
  { say: `${countUp(p, q)}${end}`, line: `${p} + <b>${q}</b> = ${p + q}` },
];
const minusSteps = (p: number, q: number): Stop[] => [...upSteps(p, q, ''), { say: `So when you take ${p} away from ${p + q}, you have ${q} left.`, line: `${p + q} − ${p} = <b>${q}</b>` }];
const GAP_STORIES = [
  (p: number, all: number) => `You have ${p} stars. You need ${all}. How many more is that?`,
  (p: number, all: number) => `${all} kids play. ${p} go home. How many still play?`,
  (p: number, all: number) => `A book has ${all} pages. You read ${p}. How many are left?`,
  (p: number, all: number) => `A cat is ${p} years old. A dog is ${all}. How much older is the dog?`,
];

const tenMoreSlips = (k: number, up: number): [number, string][] => [[k - 10 * up, up > 0 ? 'You add a ten. So the tens go up.' : 'You take a ten away. So the tens go down.'], [k + up, `That is only 1 ${up > 0 ? 'more' : 'less'}. 10 is one whole ten.`]];
function tenMoreSteps(k: number, up: number): Stop[] {
  const t = Math.floor(k / 10), o = k % 10, a = k + 10 * up;
  return [
    { say: `Look at the tens. ${k} has ${things(t, 'ten')}. ${up > 0 ? 'Add one more.' : 'Take one away.'}`, line: `${t} ${up > 0 ? '+' : '−'} 1 = <b>${t + up}</b>` },
    { say: t + up ? `The ${o} stays. So it is ${a}.` : `No tens are left. You have only the ${o}.`, line: `${k} ${up > 0 ? '+' : '−'} 10 = <b>${a}</b>` },
  ];
}
/** A piece of the 100 chart: a row around k, and one box above or below it. */
function chartPiece(k: number, up: number) {
  const u = 56, y = up > 0 ? 8 : 8 + u;
  return drawing(2 * u + 16, `A piece of a chart with the numbers from 1 to 100. One row has ${k - 1}, ${k} and ${k + 1}. The question mark is right ${up > 0 ? 'below' : 'above'} ${k}`,
    each(6, i => { const col = i % 3, home = Math.floor(i / 3) === (up > 0 ? 0 : 1), x = 160 + u * (col - 1.5), ask = !home && col === 1; return box(x, 8 + u * Math.floor(i / 3), u, u, home ? 'k1' : ask ? 'k2' : 'k0') + (home || ask ? say(x + u / 2, (home ? y : 8 + u * Math.floor(i / 3)) + u / 2 + 9, home ? k + col - 1 : '?', `big ${ask ? 't2' : ''}`) : ''); }));
}
const TEN_MORE: [up: number, ask: (k: number) => string][] = [
  [1, k => `A shop has ${k} balls. It gets 10 more. How many now?`],
  [1, k => `A tree is ${k} years old. How old will it be in 10 years?`],
  [-1, k => `A bus has ${k} seats. 10 are full. How many are empty?`],
  [-1, k => `You have ${k} beads. You use 10. How many are left?`],
];

/** p + q = s + a. */
function balance() { let p, q, s; do { p = rnd(3, 9); q = rnd(2, 8); s = rnd(1, p + q - 1); } while (s === p || s === q); return { p, q, s, all: p + q, a: p + q - s }; }
const balanceSlips = ({ p, q, s, all, a }: ReturnType<typeof balance>): [number, string][] => slips(a, [[all, `That is ${p} + ${q}. But ${s} is on the other side too.`], [all + s, 'You added all the numbers. Both sides have to be the same.']]);
/** flip: the missing number is on the left. */
const balanceSteps = ({ p, q, s, all, a }: ReturnType<typeof balance>, flip = false): Stop[] => [
  { say: `Look at the side with no gap. What is ${p} + ${q}?`, line: flip ? `? + ${s} = <u>${p} + ${q}</u>` : `<u>${p} + ${q}</u> = ${s} + ?` },
  { say: `It is ${all}. So the other side has to be ${all} too.`, line: flip ? `<u>?</u> + ${s} = <b>${all}</b>` : `<b>${all}</b> = ${s} + <u>?</u>` },
  { say: `${s} and ${a} make ${all}. So ? is ${a}.`, line: flip ? `<b>${a}</b> + ${s} = ${all}` : `${all} = ${s} + <b>${a}</b>` },
];
/** A level scale with two boxes on each side. */
const levelScale = (left: number[], right: (number | string)[]) => drawing(134, `A level scale. On the left are two boxes: ${left.join(' and ')}. On the right are two boxes: ${right.map(n => n === '?' ? 'an unknown number' : n).join(' and ')}`,
  [left, right].map((side, i) => { const x = i ? 184 : 16; return line(`M${x} 66h120M${x + 60} 66v18`, 'w0') + side.map((n, k) => box(x + 12 + 48 * k, 18, 48, 48, n === '?' ? 'gone' : i ? 'k2' : 'k1', 'rx="6"') + say(x + 36 + 48 * k, 51, n, `big ${n === '?' ? 't2' : ''}`)).join(''); }).join('')
  + line('M70 86H250', 'w0 w9', 'stroke-linecap="round"') + shape([[160, 88], [142, 124], [178, 124]], 'k0') + line('M110 124H210', 'w0'));

/** Why a number is even or odd. */
const lastDigit = (n: number) => `${n} ends in ${n % 10}, so it is ${parity(n)}.`;
const paritySteps = (n: number, first = 'Look only at the last digit.'): Stop[] => [
  { say: `${first} ${n} ends in ${n % 10}.`, line: `${n} <b>→ <u>${n % 10}</u></b>` },
  { say: isOdd(n) ? `${n % 10} is odd. So ${n} is odd too.` : `${n % 10} is even. So ${n} is even too.`, line: `${n} → <b>${parity(n)}</b>` },
];
/** Stories about pairs, and what half of the number is in them. */
const PAIR_STORIES: [ask: (n: number) => string, half: string][] = [
  [n => `${n} kids make pairs. How many kids are left alone?`, 'That is how many pairs they make.'],
  [n => `You put ${n} socks in pairs. How many are left over?`, 'That is how many pairs you get.'],
  [n => `2 kids share ${n} grapes. Each gets the same. How many are left over?`, 'That is how many grapes each kid gets.'],
];

/** Different numbers from 11 to 89, all odd or all even. */
const twoDigits = (n: number, odd: boolean) => shuffle(range(79).map(i => i + 11).filter(x => isOdd(x) === odd)).slice(0, n);

/** Is a sum even or odd? */
const same = (p: number, q: number) => isOdd(p) === isOdd(q);
const sameRule = (p: number, q: number) => same(p, q) ? 'Two alike make even.' : 'One of each makes odd.';
const oddRule = (p: number, q: number) => same(p, q) ? `Both are ${parity(p)}. Two alike make even.` : 'One is even and one is odd. That makes odd.';
const leftOvers = (p: number, q: number) => !same(p, q) ? 'One of them has one left over. It has no partner.' : isOdd(p) ? 'Each has one left over. Those two make a pair.' : 'Both are all pairs. Nothing is left over.';
const oddSteps = (p: number, q: number): Stop[] => [
  { say: `Look at the last digits. ${p} ends in ${p % 10}.`, line: `<u>${p}</u> + ${q}` },
  { say: `So ${p} is ${parity(p)}. And ${q} ends in ${q % 10}.`, line: `<b>${parity(p)}</b> + <u>${q}</u>` },
  { say: `So ${q} is ${parity(q)}.`, line: `<u>${parity(p)} + <b>${parity(q)}</b></u>` },
  { say: `${leftOvers(p, q)} So it is ${parity(p + q)}.`, line: `= <b>${parity(p + q)}</b>` },
];

const nineSteps = (k: number, first = false): Stop[] => [
  { say: '9 is almost 10. It is 10 less 1.', line: first ? `<u>9</u> + ${k}` : `${k} + <u>9</u>` },
  first ? { say: 'So add 10 first. Then take 1 away.', line: `= <u><b>10</b> + ${k}</u><b> − 1</b>` } : { say: 'So add 10 first. Then take 1 away.', line: `= <u>${k} + <b>10</b></u><b> − 1</b>` },
  { say: `${k} and 10 is ${k + 10}.`, line: `= <u><b>${k + 10}</b> − 1</u>` },
  { say: `Take 1 away. It is ${k + 9}.`, line: `= <b>${k + 9}</b>` },
];
const nineSlips = (k: number): [number, string][] => [[k + 10, 'That is 10 more. You want only 9 more. So take 1 away.'], [k + 11, 'You added 10, and then 1 more. Take the 1 away instead.']];
const NINE_STORIES: [ask: (k: number) => string, pre?: string][] = [
  [k => `A shirt is $${k}. A hat is $9. How much do both cost?`, '$'],
  [k => `A bus has ${k} people. 9 more get on. How many now?`],
  [k => `You read ${k} pages. Then you read 9 more. How many in all?`],
  [k => `A plant is ${k} inches tall. It grows 9 more. How tall is it now?`],
];

// Coins: name, worth in cents, and radius in millimeters.
const COINS: [name: string, worth: number, r: number][] = [['quarter', 25, 12.1], ['dime', 10, 9], ['nickel', 5, 10.6], ['penny', 1, 9.5]];
/** How many quarters, dimes, nickels and pennies. */
type Purse = number[];
const worth = (purse: Purse) => sum(purse.map((n, i) => n * COINS[i][1]));
const inPurse = (purse: Purse) => list(purse.flatMap((n, i) => n ? [things(n, COINS[i][0], COINS[i][0] === 'penny' ? 'pennies' : undefined)] : []));
/** What each coin is worth, from the most to the least. */
const values = (purse: Purse) => purse.flatMap((n, i) => range(n).map(() => COINS[i][1]));
const countCoins = (purse: Purse) => values(purse).map((_, k, all) => sum(all.slice(0, k + 1))).join(', ');
const nameOf = (cents: number) => COINS.find(([, worth]) => worth === cents)?.[0] ?? '';
const coinSteps = (purse: Purse): Stop[] => addUp(values(purse), `Start with the coins that are worth the most. ${COINS.filter((_, i) => purse[i]).map(([name, worth]) => `A ${name} is ${worth}¢.`).join(' ')}`, (n, total) => `Add the ${nameOf(n)}. That makes ${total}¢.`);
/** 3 to 5 coins of two or three kinds. */
function somePurse(): Purse { for (;;) { const purse = [rnd(0, 2), rnd(0, 3), rnd(0, 3), rnd(0, 2)], kinds = purse.filter(Boolean).length, n = sum(purse); if (n > 2 && n < 6 && (kinds === 2 || kinds === 3) && purse[1] + purse[2]) return purse; } }
const coinSlips = (purse: Purse) => slips(worth(purse), [[worth([purse[0], purse[2], purse[1], purse[3]]), 'You mixed up two coins. A dime is 10¢, and a nickel is 5¢.'], [sum(purse), 'That is how many coins there are. How much is each one worth?']]);
const coinTip = 'A quarter is 25¢, a dime is 10¢, a nickel is 5¢ and a penny is 1¢. Start with the most.';
function coinFigure(purse: Purse) {
  const all = purse.flatMap((n, i) => range(n).map(() => COINS[i])), u = 2.5, gap = 8, wide = sum(all.map(([, , r]) => 2 * u * r)) + gap * (all.length - 1);
  let x = 160 - wide / 2;
  return drawing(92, `Coins: ${all.map(([name]) => `a ${name}`).join(', ')}`, all.map(([name, , r]) => { const at = x + u * r; x += 2 * u * r + gap; return dot(at, 68 - u * r, name === 'penny' ? 'k2' : 'k0', u * r) + dot(at, 68 - u * r, 'none', u * r - 3) + say(at, 87, name, 'sm'); }).join(''));
}
/** All purses with at most 5 coins of one or two kinds, without pennies. */
const PURSES: Purse[] = range(3).flatMap(q => range(6).flatMap(d => range(6).map(n => [q, d, n, 0]))).filter(p => sum(p) > 0 && sum(p) < 6 && p.filter(Boolean).length < 3);
const purseOption = (purse: Purse, want: number): Option => {
  const is = worth(purse), all = values(purse);
  return { x: inPurse(purse).replace(' and ', ' + '), fits: is === want, why: `${all.length > 1 ? `Count ${countCoins(purse)}. ` : ''}That is ${is}¢.`, line: all.length > 1 ? `${all.join(' + ')} = <b>${is}</b>` : `${inPurse(purse)} = <b>${is}</b>¢` };
};

const fives = (k: number) => range(k).map(i => 5 * i + 5).join(', ');
const clockSteps = (k: number): Stop[] => [
  { say: 'Start at the 12. Each number is 5 more minutes.', line: 'at 1: 5 minutes' },
  { say: k === 1 ? 'The hand is at 1. So it is 5 minutes.' : `Count by fives to the ${k}: ${fives(k)}.`, line: `at ${k}: <b>${5 * k}</b> minutes` },
];
const minuteSlip = (k: number): [number, string] => [k, `The ${k} is a number on the clock. From one number to the next is 5 minutes.`];
/** A clock with both hands. The long one points at the number k. */
function clockFace(hour: number, k: number) {
  const x = 160, y = 84, spot = (r: number, minute: number) => polar(x, y, r, 90 - 6 * minute), ray = (from: number, to: number, minute: number) => { const [a, b] = [spot(from, minute), spot(to, minute)].map(p => p.map(px).join(' ')); return `M${a}L${b}`; };
  return drawing(168, `A clock. The short hand is between ${hour} and ${hour % 12 + 1}. The long hand points at ${k}`,
    dot(x, y, 'k0', 76) + each(60, m => line(ray(m % 5 ? 70 : 66, 75, m), m % 5 ? 'thin2' : 'w0')) + each(12, i => { const [a, b] = spot(55, 5 * i + 5); return say(a, b + 5.5, i + 1, 'sm'); })
    + line(ray(0, 28, 5 * hour + k * 5 / 12), 'w0 w9', 'stroke-linecap="round"') + line(ray(0, 43, 5 * k), 'w1 w9', 'stroke-linecap="round"') + dot(x, y, 'ink', 5));
}
/** Where the minute hand is, and why. h: the hour that people say. */
const PARTS_OF_HOUR = [
  { name: 'half past', at: 6, why: () => 'Half past means half of an hour is over. An hour is 60 minutes.', line: 'half of 60 = <b>30</b>' },
  { name: 'a quarter past', at: 3, why: () => 'A quarter is one of 4 equal parts. A quarter of an hour is over.', line: 'a quarter of 60 = <b>15</b>' },
  { name: 'a quarter to', at: 9, why: (h: number) => `A quarter of an hour is 15 minutes. It is still 15 minutes to ${h}.`, line: '60 − 15 = <b>45</b>' },
];

/** Feet and inches, or meters and centimeters. */
const LENGTHS = [
  { big: 'foot', bigs: 'feet', small: 'inches', each: 12, wrong: 10, most: 5 },
  { big: 'meter', bigs: 'meters', small: 'centimeters', each: 100, wrong: 10, most: 9 },
];
type Length = typeof LENGTHS[number];
const lengthSlip = ({ big, each, small, wrong }: Length, k: number): [number, string] => [wrong * k, `A ${big} has ${each} ${small}, not ${wrong}.`];
/** From k feet to inches, or from k meters to centimeters. */
const toSmall = ({ big, bigs, small, each }: Length, k: number): Stop[] => each === 12
  ? addUp(Array<number>(k).fill(12), `One foot is 12 inches. So add 12 for each foot. You need ${k} of them.`, (_, total) => `Add 12 more. That makes ${total}.`)
  : [{ say: `One ${big} is ${each} ${small}. So ${k} ${bigs} are ${k} hundreds.`, line: `${k} meters = <u>${k} hundreds</u>` }, { say: `${k} hundreds is ${k * each}.`, line: `${k} meters = <b>${k * each} cm</b>` }];
const byTwelve = (k: number) => range(k).map(i => 12 * i + 12).join(', ');
/** How long or tall things are. The wrong lengths say what is that long, and what is wrong with it. */
const MEASURED: [q: string, right: string, wrong: [length: string, why: string, too: string][]][] = [
  ['How long is a new pencil?', '7 inches', [['7 feet', '7 feet is as tall as a door.', 'long'], ['7 meters', '7 meters is longer than a car.', 'long']]],
  ['How long is a bed?', '2 meters', [['2 inches', '2 inches is as short as your thumb.', 'short'], ['2 centimeters', '2 centimeters is as short as a bean.', 'short']]],
  ['How tall is a door?', '7 feet', [['7 inches', '7 inches is as short as a pencil.', 'short'], ['7 centimeters', '7 centimeters is as short as a finger.', 'short']]],
  ['How long is a car?', '15 feet', [['15 inches', '15 inches is only a little more than 1 foot.', 'short'], ['15 centimeters', '15 centimeters is as short as a pencil.', 'short']]],
  ['How long is a bus?', '12 meters', [['12 inches', '12 inches is only 1 foot. That is one ruler.', 'short'], ['12 centimeters', '12 centimeters is as short as a pen.', 'short']]],
  ['How long is a paper clip?', '3 centimeters', [['3 feet', '3 feet is as long as a baseball bat.', 'long'], ['3 meters', '3 meters is longer than a bed.', 'long']]],
  ['How wide is your finger?', '1 centimeter', [['1 foot', '1 foot is as long as a ruler.', 'long'], ['1 meter', '1 meter is as long as a guitar.', 'long']]],
  ['How tall is a grown man?', '6 feet', [['6 inches', '6 inches is as short as a pencil.', 'short'], ['6 meters', '6 meters is as tall as a house.', 'long']]],
  ['How long is a school room?', '9 meters', [['9 inches', '9 inches is as short as a shoe.', 'short'], ['9 centimeters', '9 centimeters is as short as a finger.', 'short']]],
  ['How long is a baseball bat?', '30 inches', [['30 feet', '30 feet is as long as a bus.', 'long'], ['30 meters', '30 meters is as long as a big pool.', 'long']]],
];

export const MISTAKE = 'Which line has the mistake?';

export const GRADEK2: Record<string, Make[]> = {
  ten: [
    () => {
      const k = rnd(1, 9), last = pick([true, true, false]);
      return {
        q: last ? `${k} + ? = 10` : `? + ${k} = 10`, a: 10 - k,
        miss: tenSlips(k), tip: `Hold up 10 fingers. Fold ${k} down. How many are still up?`,
        how: `${k} and ${10 - k} make 10.`,
        steps: tenSteps(k, last),
      };
    },
    () => {
      const k = rnd(1, 9);
      return {
        q: 'How many more blocks fill the frame?', a: 10 - k,
        pic: drawing(104, `A frame with 10 boxes. ${k === 1 ? '1 box has a block' : `${k} boxes have a block`}`, tenFrame(k, 50, 44, 'k1', 'k0') + line('M50 8h220v88h-220Z', 'w0')),
        miss: slips(10 - k, [[k, 'That is how many blocks are there. Count the empty boxes.'], [10, 'That is all the boxes. Count only the empty ones.']]), tip: 'Count the empty boxes.',
        how: `${k} and ${10 - k} make 10.`,
        steps: tenSteps(k, true, `The frame has 10 boxes. ${k} of them ${k === 1 ? 'is' : 'are'} full.`, `${are(10 - k)} empty.`),
      };
    },
    () => pickAll('Which make 10?',
      range(9).map(i => sumOption(`${i + 1} + ${9 - i}`, 10, 10)),
      [...range(8).map(i => sumOption(`${i + 1} + ${8 - i}`, 9, 10)), ...range(8).map(i => sumOption(`${i + 2} + ${9 - i}`, 11, 10))],
      fitting => only(fitting, 'makes 10.', 'make 10.')),
    () => {
      const k = rnd(2, 8);
      return {
        q: pick(TEN_STORIES)(k), a: 10 - k,
        miss: tenSlips(k), tip: `There are 10 in all. What goes with ${k} to make 10?`,
        how: `${k} and ${10 - k} make 10.`,
        steps: tenSteps(k, true, `10 is all of them. ${k} is one part.`, `Count up from ${k}: ${after(k, 10 - k)}. That is ${10 - k}.`),
      };
    },
    () => {
      const p = rnd(1, 5), q = rnd(1, 4), two = p + q;
      return {
        q: `${p} + ${q} + ? = 10`, a: 10 - two,
        miss: slips(10 - two, [[10 - p, `${p} and ${10 - p} make 10. But there is a ${q} too.`], [10 - q, `${q} and ${10 - q} make 10. But there is a ${p} too.`], [10, '10 is all of them together.']]), tip: `First put ${p} and ${q} together.`,
        how: `${p} and ${q} make ${two}. ${two} and ${10 - two} make 10.`,
        steps: [
          { say: `First put ${p} and ${q} together.`, line: `<u>${p} + ${q}</u> + ? = 10` },
          { say: `${p} and ${q} make ${two}. What goes with ${two}?`, line: `<b>${two}</b> + <u>?</u> = 10` },
          { say: `${two} and ${10 - two} make 10.`, line: `${two} + <b>${10 - two}</b> = 10` },
        ],
      };
    },
  ],
  teen: [
    () => {
      const k = rnd(1, 9);
      return {
        q: `10 + ${k} = ?`, a: 10 + k,
        miss: teenSlips(k), tip: `You have one ten. Put the ${k} on top of the 0.`,
        how: `One ten and ${k} more is ${10 + k}.`,
        steps: teenSteps(k, `You have one ten and ${k} more.`),
      };
    },
    () => {
      const k = rnd(1, 9);
      return {
        q: `${10 + k} is 10 and how many more?`, a: k,
        miss: slips(k, [[10 + k, `${10 + k} is all of it. Take the ten away.`], [1, 'The 1 is the ten. Look at the number behind it.']]), tip: 'The 1 in front is the ten. Look at the number behind it.',
        how: `${10 + k} is one ten and ${k} more.`,
        steps: [
          { say: `The 1 in ${10 + k} is one ten.`, line: `${10 + k} = 10 + <u>?</u>` },
          { say: `The ${k} says how many more.`, line: `${10 + k} = 10 + <b>${k}</b>` },
        ],
      };
    },
    () => {
      const k = rnd(1, 9);
      return {
        q: 'How many blocks are there?', a: 10 + k,
        pic: drawing(76, `A full frame of 10 blocks, and ${k} more next to it`, tenFrame(10, 8, 29) + tenFrame(k, 167, 29, 'k2')),
        miss: slips(10 + k, [[1 + k, 'The blue frame holds 10 blocks, not 1.'], [k, 'That is only the orange blocks. There are 10 blue ones too.'], [9 + k, 'That is one too few. Start at 10. Then count the orange blocks.'], [11 + k, 'That is one too many. Start at 10. Then count the orange blocks.']]), tip: 'The blue frame holds 10. Start at 10 and count the orange blocks.',
        how: `10 blue blocks and ${k} orange ${k === 1 ? 'one' : 'ones'} make ${10 + k}.`,
        steps: teenSteps(k, `The blue frame holds 10. There ${k === 1 ? 'is' : 'are'} ${k} more.`),
      };
    },
    () => {
      const k = rnd(2, 9), right = `${10 + k}`;
      return {
        q: `Which number is one ten and ${k} ones?`, ...one(right, [`${k}1`, `10${k}`, `${1 + k}`]),
        no: { [`${k}1`]: `That is ${k} tens and 1 one. The ten comes first.`, [`10${k}`]: `That is more than 100. Put the ${k} on top of the 0.`, [`${1 + k}`]: `That is 1 + ${k}. But one ten is 10.` },
        how: `One ten and ${k} ones is 10 + ${k}. That is ${right}.`,
        steps: teenSteps(k, `One ten is 10. ${k} ones is ${k}.`),
      };
    },
    () => {
      const k = rnd(1, 9);
      return {
        kind: 'place', q: `Where is ${10 + k}?`, from: 10, to: 20, snap: 1, every: 1, marks: [[10, '10'], [20, '20']], a: 10 + k, show: `${10 + k}`,
        miss: slips(10 + k, [[20 - k, 'You started at 20. Start at 10 and go up.'], [9 + k, 'That is one too few. The first small line after 10 is 11.']]), tip: 'Start at 10. Each small line is 1 more.',
        how: `${10 + k} is ${k} more than 10. So go ${things(k, 'step')} from 10.`,
        steps: [
          { say: `${10 + k} is 10 and how many more?`, line: `${10 + k} = 10 + <u>?</u>` },
          { say: `It is ${k} more. So start at 10 and go ${things(k, 'step')}.`, line: `${10 + k} = 10 + <b>${k}</b>` },
        ],
      };
    },
  ],
  onemore: [
    () => {
      const k = rnd(2, 19), up = pick([true, true, false]);
      return {
        q: `What is one ${up ? 'more' : 'less'} than ${k}?`, a: up ? k + 1 : k - 1,
        miss: nextSlips(k, up), tip: up ? 'Say the number that comes next.' : 'Say the number that comes before.',
        how: up ? `The number after ${k} is ${k + 1}.` : `The number before ${k} is ${k - 1}.`,
        steps: nextSteps(k, up),
      };
    },
    () => {
      const k = rnd(2, 28);
      return {
        q: `Which number is between ${k - 1} and ${k + 1}?`, a: k,
        miss: [[k - 1, `Between means in the middle. Say the number after ${k - 1}.`], [k + 1, `Between means in the middle. Say the number before ${k + 1}.`]], tip: `Start at ${k - 1}. Say the next number.`,
        how: `Count: ${k - 1}, ${k}, ${k + 1}.`,
        steps: [
          { say: `Start at ${k - 1}. Say the next number. It is ${k}.`, line: `${k - 1} + 1 = <b>${k}</b>` },
          { say: `After ${k} comes ${k + 1}. So ${k} is in the middle.`, line: `${k} + 1 = <b>${k + 1}</b>` },
        ],
      };
    },
    () => {
      const k = rnd(2, 8), up = pick([true, false]), a = up ? k + 1 : k - 1;
      return {
        kind: 'place', q: `Where is one ${up ? 'more' : 'less'} than ${k}?`, from: 0, to: 10, snap: 1, every: 1, marks: [[0, '0'], [k, `${k}`], [10, '10']], a, show: `${a}`,
        miss: [[up ? k - 1 : k + 1, up ? 'That is one less. Go the other way.' : 'That is one more. Go the other way.'], [k, `That is ${k}. Go one step ${up ? 'up' : 'back'}.`]], tip: `Find ${k}. Then go one step.`,
        how: up ? `The number after ${k} is ${k + 1}.` : `The number before ${k} is ${k - 1}.`,
        steps: nextSteps(k, up),
      };
    },
    () => {
      const ten = 10 * rnd(1, 9), up = pick([true, false]);
      return up ? {
        q: `What comes next? ${ten - 2}, ${ten - 1}, ?`, a: ten,
        miss: slips(ten, [[ten - 10, `After ${ten - 1}, the tens go up by 1.`], [ten + 1, 'That is one too many. Say only the next number.']]), tip: `Count on from ${ten - 1}.`,
        how: `The number after ${ten - 1} is ${ten}.`,
        steps: nextSteps(ten - 1, true),
      } : {
        q: `What comes before? ?, ${ten}, ${ten + 1}`, a: ten - 1,
        miss: [[ten + 9, `That is more than ${ten}. Go back one.`], [ten + 2, `That comes after ${ten + 1}. Look at the other end.`]], tip: `Go back one from ${ten}.`,
        how: `The number before ${ten} is ${ten - 1}.`,
        steps: nextSteps(ten, false),
      };
    },
    () => {
      const k = rnd(3, 15), [up, ask] = pick(ONE_STORIES);
      return {
        q: ask(k), a: up ? k + 1 : k - 1,
        miss: nextSlips(k, up), tip: `Is it more than ${k} now, or less?`,
        how: up ? `It is one more. The number after ${k} is ${k + 1}.` : `It is one less. The number before ${k} is ${k - 1}.`,
        steps: nextSteps(k, up),
      };
    },
  ],
  plus0: [
    () => {
      const k = rnd(1, 10), what = pick([`${k} + 0`, `0 + ${k}`]);
      return {
        q: `${what} = ?`, a: k,
        miss: zeroSlips(k), tip: 'How much is 0?',
        how: `0 is nothing. So it is still ${k}.`,
        steps: zeroSteps(k, what),
      };
    },
    () => {
      const k = rnd(2, 10), zero = pick([true, false]), [front, end] = zero ? [`${k} + `, ` = ${k}`] : pick([['', ` + 0 = ${k}`], ['0 + ', ` = ${k}`]]), a = zero ? 0 : k;
      return {
        q: `${front}?${end}`, a,
        miss: zero ? [[k, `${k} + ${k} is ${2 * k}. That is more than ${k}.`], [1, `${k} + 1 is ${k + 1}. That is more than ${k}.`]] : [[0, `0 + 0 is 0. But you want ${k}.`]], tip: 'Read it out loud. Is anything added?',
        how: `${front}${a}${end}. Adding 0 changes nothing.`,
        steps: zero ? [
          { say: `You start with ${k}. You end with ${k}.`, line: `${front}<u>?</u>${end}` },
          { say: 'So nothing is added. That is 0.', line: `${front}<b>0</b>${end}` },
        ] : [
          { say: '0 adds nothing.', line: `${front}<u>?</u>${end}` },
          { say: `So the ${k} was there from the start.`, line: `${front}<b>${k}</b>${end}` },
        ],
      };
    },
    () => {
      const k = rnd(3, 9);
      return pickAll(`Which make ${k}?`,
        [sumOption(`${k} + 0`, k, k), sumOption(`0 + ${k}`, k, k), sumOption(`${k} − 0`, k, k)],
        [sumOption(`${k} + 1`, k + 1, k), sumOption(`${k} − 1`, k - 1, k), sumOption(`1 + ${k}`, k + 1, k), sumOption('0 + 0', 0, k)],
        fitting => `0 changes nothing. ${only(fitting, `makes ${k}.`, `make ${k}.`)}`);
    },
    () => {
      const k = rnd(2, 10), [sign, ask] = pick(ZERO_STORIES);
      return {
        q: ask(k), a: k,
        miss: zeroSlips(k, sign), tip: 'Does the number change?',
        how: `0 is nothing. So it is still ${k}.`,
        steps: zeroSteps(k, `${k} ${sign} 0`),
      };
    },
  ],
  sides: [
    () => {
      const name = pick(NAMES), n = SIDES[name], ps = placed(outline(name), 160, 90, 66);
      return {
        q: `How many sides does a ${name} have?`, a: n,
        miss: sideSlips(n), tip: `Draw a ${name}. Then count its sides.`,
        how: `Count them: ${after(0, n)}. A ${name} has ${n} sides.`,
        steps: [
          { say: `Here is a ${name}. A side is one straight line.`, pic: drawing(180, `A ${name}`, shape(ps, 'k1')) },
          { say: `Go around and count: ${after(0, n)}.`, line: `${name}: <b>${n}</b> sides`, pic: countSides(ps) },
        ],
      };
    },
    () => {
      const [ps, words] = pick(ODD_ONES), n = ps.length, at = placed(ps, 160, 88, 74);
      return {
        q: 'How many sides does this shape have?', a: n, pic: drawing(172, words, shape(at, 'k1')),
        miss: sideSlips(n), tip: 'Put a finger on one side. Then go all the way around.',
        how: `Go around and count: ${after(0, n)}.`,
        steps: [{ say: `Start at one side. Go around and count: ${after(0, n)}.`, line: `this shape: <b>${n}</b> sides`, pic: countSides(at) }],
      };
    },
    () => {
      const name = pick(NAMES), n = SIDES[name], sides = (s: Outline) => outline(s).length;
      const others = shuffle<Outline>([...NAMES, 'pentagon']).filter(s => s !== name && !(name === 'rectangle' && s === 'square')).slice(0, 3), all = shuffle([name, ...others]);
      const letters = ['A', 'B', 'C', 'D'], a = letters[all.indexOf(name)];
      return {
        q: `Which one is a ${name}?`, a, choices: letters,
        pic: drawing(212, `Four shapes. ${all.map((s, i) => `${letters[i]} has ${sides(s)} sides${s === 'square' ? ', all the same length' : s === 'rectangle' ? ', 2 long and 2 short' : ''}.`).join(' ')}`,
          all.map((s, i) => { const x = i % 2 ? 236 : 96, y = i < 2 ? 50 : 156; return shape(placed(outline(s), x, y + (s === 'triangle' ? 8 : 0), 42), 'k1') + say(x - 66, y + 7, letters[i], 'big2'); }).join('')),
        no: Object.fromEntries(others.map(s => [letters[all.indexOf(s)], name === 'square' && s === 'rectangle' ? 'That one has 2 long sides and 2 short ones. The sides of a square are all the same.' : `That one has ${sides(s)} sides. A ${name} has ${n}.`])),
        how: `A ${name} has ${n} sides${name === 'square' ? ', all the same length' : ''}. That is ${a}.`,
        steps: [
          { say: `How many sides does a ${name} have?`, line: `${name}: <b>${n}</b> sides` },
          { say: `Count the sides of ${a}. There are ${n}${name === 'square' ? ', and they are all the same length' : ''}. So it is ${a}.`, line: `${a}: <b>${n}</b> sides` },
        ],
      };
    },
    () => {
      const [s, t] = shuffle(NAMES), [p, q] = [SIDES[s], SIDES[t]];
      return {
        q: `A ${s} and a ${t}. How many sides in all?`, a: p + q,
        miss: slips(p + q, [[2, 'That is how many shapes there are. Count their sides.'], [p, `That is only the ${s}. Add the sides of the ${t}.`], [q, `That is only the ${t}. Add the sides of the ${s}.`]]), tip: 'Draw both shapes. Count the sides of each one.',
        how: `A ${s} has ${p} sides and a ${t} has ${q}. ${p} + ${q} = ${p + q}.`,
        steps: [
          { say: `A ${s} has ${p} sides. A ${t} has ${q}. Put them together.`, line: `<u>${p} + ${q}</u>` },
          { say: `${p} and ${q} make ${p + q}.`, line: `= <b>${p + q}</b>` },
        ],
      };
    },
  ],
  flip: [
    () => {
      const { p, q, a } = littleAndBig();
      return {
        q: `${p} + ${q} = ?`, a,
        miss: flipSlips(p, q), tip: `${q} is bigger. Start there and count ${p} more.`,
        how: countOn(q, p),
        steps: flipSteps(p, q),
      };
    },
    () => {
      const { p, q, a } = littleAndBig(), first = pick([true, false]), [gap, there] = first ? [q, p] : [p, q], other = (x: Html) => first ? `${x} + ${there}` : `${there} + ${x}`;
      return {
        q: `${p} + ${q} = ${other('?')}`, a: gap,
        miss: slips(gap, [[a, `That is ${p} + ${q}. But there is a ${there} on the other side too.`], [there, `The ${there} is there already. Which number is missing?`]]), tip: 'Both sides have the same two numbers.',
        how: `${p} + ${q} is the same as ${other(`${gap}`)}. The numbers only changed places.`,
        steps: [
          { say: `Both sides have a ${there}.`, line: `${p} + ${q} = ${other('<u>?</u>')}` },
          { say: `The ${gap} is missing on this side. Put it there.`, line: `${p} + ${q} = ${other(`<b>${gap}</b>`)}` },
        ],
      };
    },
    () => {
      const { p, q, a } = littleAndBig(2), option = (x: number, y: number) => sumOption(`${x} + ${y}`, x + y, a);
      return pickAll(`Which are the same as ${p} + ${q}?`,
        [option(q, p), option(q + 1, p - 1), option(q - 1, p + 1)],
        [option(q, p + 1), option(q - 1, p), option(q, p - 1), option(q + 1, p), sumOption(`${q} − ${p}`, q - p, a)],
        fitting => `${p} + ${q} is ${a}. ${only(fitting, `makes ${a} too.`, `make ${a} too.`)}`, { say: `First do ${p} + ${q}. Start at the ${q}. It is ${a}.`, line: `${p} + ${q} = <b>${a}</b>` });
    },
    () => {
      const { p, q, a } = littleAndBig(), way = (from: number, n: number) => `Start at ${from}, count ${n}`;
      return {
        q: `Which is the quick way to do ${p} + ${q}?`, ...one(way(q, p), [way(p, q), way(q, q), way(p, p)]),
        no: { [way(p, q)]: `That is right, but it is slow. You have to count ${q} more.`, [way(q, q)]: `That is ${q} + ${q}. But you want ${p} + ${q}.`, [way(p, p)]: `That is ${p} + ${p}. But you want ${p} + ${q}.` },
        how: `Start at ${q}, the bigger number. Then you count only ${p} more: ${after(q, p)}.`,
        steps: [
          { say: `Turn the numbers around. ${q} is the bigger one.`, line: `<u>${p} + ${q}</u>` },
          { say: `${way(q, p)}.`, line: `= <u><b>${q} + ${p}</b></u>` },
          { say: `Count: ${after(q, p)}.`, line: `= <b>${a}</b>` },
        ],
      };
    },
    () => {
      const { p, q, a } = littleAndBig(2);
      return {
        q: pick(MORE_STORIES)(p, q), a,
        miss: [...flipSlips(p, q), [q - p, `You took ${p} away. But here you put them together.`]], tip: `Add them. Start at ${q}, and count ${p} more.`,
        how: countOn(q, p),
        steps: flipSteps(p, q),
      };
    },
  ],
  make10: [
    () => {
      const v = overTen(), { p, q, big, a, other } = v;
      return {
        q: `${p} + ${q} = ?`, a,
        miss: makeTenSlips(v), tip: `How many does ${big} need to make 10? Take them from ${other}.`,
        how: makeTenHow(v),
        steps: makeTen(v),
      };
    },
    () => {
      const v = overTen(), { p, q, big, need, small, left, a, other } = v;
      return {
        q: `${p} + ${q} = 10 + ?`, a: left,
        miss: slips(left, [[a, `That is ${p} + ${q}. How many more than 10 is it?`], [small, `${big} takes ${need} to make 10. So ${other} gets smaller.`], [need, `That is what ${big} needs to make 10. What is left of ${other}?`]]), tip: `How many does ${big} need to make 10? Take them from ${other}.`,
        how: `${big} needs ${need} to make 10. Take ${need} from ${other}. That leaves ${left}.`,
        steps: [...fillTen(v, false), { say: `So ${p} + ${q} is the same as 10 + ${left}.`, line: `${p} + ${q} = 10 + <b>${left}</b>` }],
      };
    },
    () => {
      const v = overTen(), { big, small, need, left, a, other } = v, start = `${big} + ${small}`, split = `= ${big} + ${need} + ${left}`;
      const [lines, wrong, why] = pick<Work>([
        [[start, `= ${big} + ${need} + ${small}`, `= 10 + ${small}`, `= ${10 + small}`], 1, `The ${big} got ${need}. But ${other} did not lose ${need}. It has only ${left} left.`],
        [[start, `= ${big} + ${need} + ${left + 1}`, `= 10 + ${left + 1}`, `= ${a + 1}`], 1, `${need} and ${left + 1} make ${small + 1}, not ${small}. Split ${other} into ${need} and ${left}.`],
        [[start, split, `= 9 + ${left}`, `= ${9 + left}`], 2, `${big} and ${need} make 10, not 9.`],
        [[start, split, `= 10 + ${left}`, `= ${a - 1}`], 3, `10 and ${left} more is ${a}.`],
      ]);
      return { kind: 'mistake', q: MISTAKE, lines, a: wrong, why, how: makeTenHow(v), steps: makeTen({ ...v, p: big, q: small }) };
    },
    () => {
      const p = rnd(1, 9), r = 10 - p, m = pick(range(9).map(i => i + 1).filter(n => n !== p && n !== r)), at = rnd(0, 2), a = 10 + m;
      const all = [[m, p, r], [p, m, r], [p, r, m]][at].join(' + ');
      return {
        q: `${all} = ?`, a,
        miss: [[10, `That is only ${p} + ${r}. Add the ${m} too.`]], tip: 'Two of the numbers make 10. Which ones?',
        how: `${p} and ${r} make 10. 10 and ${m} more is ${a}.`,
        steps: at === 1 ? [
          { say: `Two of the numbers make 10: ${p} and ${r}.`, line: `<u>${all}</u>` },
          { say: 'So put them next to each other.', line: `= <b><u>${p} + ${r}</u> + ${m}</b>` },
          { say: `${p} and ${r} make 10.`, line: `= <u><b>10</b> + ${m}</u>` },
          { say: `10 and ${m} more is ${a}.`, line: `= <b>${a}</b>` },
        ] : [
          { say: `Two of the numbers make 10: ${p} and ${r}.`, line: at ? `<u>${p} + ${r}</u> + ${m}` : `${m} + <u>${p} + ${r}</u>` },
          { say: `${p} and ${r} make 10.`, line: at ? `= <u><b>10</b> + ${m}</u>` : `= <u>${m} + <b>10</b></u>` },
          { say: `10 and ${m} more is ${a}.`, line: `= <b>${a}</b>` },
        ],
      };
    },
    () => {
      const v = overTen(), { p, q, big, a, other } = v;
      return {
        q: pick(MORE_STORIES)(p, q), a,
        miss: makeTenSlips(v), tip: `Add them. How many does ${big} need to make 10? Take them from ${other}.`,
        how: makeTenHow(v),
        steps: makeTen(v),
      };
    },
  ],
  dbl1: [
    () => {
      const p = rnd(3, 9), first = pick([true, true, false]);
      return {
        q: first ? `${p} + ${p + 1} = ?` : `${p + 1} + ${p} = ?`, a: 2 * p + 1,
        miss: doubleSlips(p), tip: `Start with ${p} + ${p}. Then add 1.`,
        how: `${p} + ${p} = ${2 * p}, and 1 more is ${2 * p + 1}.`,
        steps: doubleSteps(p, first),
      };
    },
    () => {
      const p = rnd(3, 9), q = p + 1, right = `${p} + ${p} + 1`;
      return {
        q: `Which is the same as ${p} + ${q}?`, ...one(right, [`${p} + ${p}`, `${q} + ${q} + 1`, `${p} + 1`]),
        no: { [`${p} + ${p}`]: `That is 1 too few. ${q} is ${p} and 1 more.`, [`${q} + ${q} + 1`]: `That is too much. ${q} + ${q} is more than ${p} + ${q} already.`, [`${p} + 1`]: `${p} + 1 is only ${q}. You need ${p} and ${q}.` },
        how: `${q} is ${p} and 1 more. So ${p} + ${q} is ${right}.`,
        steps: [
          { say: `${q} is ${p} and 1 more.`, line: `${p} + <u>${q}</u>` },
          { say: `So put ${p} and 1 there.`, line: `= ${p} + <b>${p} + 1</b>` },
        ],
      };
    },
    () => {
      const p = rnd(3, 9);
      return {
        q: `${p} + ${p + 1} = ? + 1`, a: 2 * p,
        miss: [[2 * p + 1, `That is ${p} + ${p + 1}. But the other side has 1 more.`], [p, `${p} + 1 is only ${p + 1}. The left side is more.`]], tip: `${p + 1} is ${p} and 1 more.`,
        how: `${p} + ${p + 1} is ${p} + ${p} + 1. And ${p} + ${p} = ${2 * p}.`,
        steps: [
          { say: `${p + 1} is ${p} and 1 more.`, line: `${p} + <u>${p + 1}</u> = ? + 1` },
          { say: `Now both sides have + 1. What is ${p} + ${p}?`, line: `<u>${p} + <b>${p}</b></u><b> + 1</b> = ? + 1` },
          { say: `It is ${2 * p}. So the other side needs ${2 * p} too.`, line: `<b>${2 * p}</b> + 1 = <u>?</u> + 1` },
          { say: `So ? is ${2 * p}.`, line: `${2 * p} + 1 = <b>${2 * p}</b> + 1` },
        ],
      };
    },
    () => {
      const p = rnd(4, 9), q = p + 1, two = 2 * p, start = `${p} + ${q}`;
      const [lines, a, why] = pick<Work>([
        [[start, `= ${p} + ${p}`, `= ${two}`], 1, `${q} is ${p} and 1 more. The 1 is gone.`],
        [[start, `= ${q} + ${q} + 1`, `= ${two + 2} + 1`, `= ${two + 3}`], 1, `The first number is ${p}, not ${q}. ${p} + ${q} is ${p} + ${p} + 1.`],
        [[start, `= ${p} + ${p} + 1`, `= ${two - 1} + 1`, `= ${two}`], 2, `${p} + ${p} is ${two}, not ${two - 1}.`],
        [[start, `= ${p} + ${p} + 1`, `= ${two} + 1`, `= ${two - 1}`], 3, `Add the 1. Do not take it away. ${two} + 1 is ${two + 1}.`],
      ]);
      return { kind: 'mistake', q: MISTAKE, lines, a, why, how: `${p} + ${p} = ${two}, and 1 more is ${two + 1}.`, steps: doubleSteps(p) };
    },
    () => {
      const p = rnd(4, 9);
      return {
        q: pick(NEIGHBOR_STORIES)(p, p + 1), a: 2 * p + 1,
        miss: doubleSlips(p), tip: `Add them. Start with ${p} + ${p}.`,
        how: `${p} + ${p} = ${2 * p}, and 1 more is ${2 * p + 1}.`,
        steps: doubleSteps(p),
      };
    },
  ],
  subadd: [
    () => {
      const { p, q, all } = apart();
      return {
        q: `${all} − ${p} = ?`, a: q,
        miss: upSlips(p, q), tip: `Start at ${p} and count up to ${all}. How many more is that?`,
        how: `${countUp(p, q)} So ${all} − ${p} = ${q}.`,
        steps: minusSteps(p, q),
      };
    },
    () => {
      const { p, q, all } = apart(), last = pick([true, false]), gap = (s: Html) => last ? `${p} + ${s} = ${all}` : `${s} + ${p} = ${all}`;
      return {
        q: gap('?'), a: q,
        miss: upSlips(p, q), tip: `Start at ${p} and count up to ${all}.`,
        how: countUp(p, q),
        steps: [
          { say: `${p} and how many more make ${all}?`, line: gap('<u>?</u>') },
          { say: countUp(p, q), line: gap(`<b>${q}</b>`) },
        ],
      };
    },
    () => {
      const { p, q, all } = apart(), right = `${p} + ? = ${all}`;
      return {
        q: `You want to know ${all} − ${p}. Which one helps?`, ...one(right, [`${all} + ${p} = ?`, `${all} + ? = ${p}`]),
        no: { [`${all} + ${p} = ?`]: `That gives more than ${all}. But you want to take ${p} away.`, [`${all} + ? = ${p}`]: `${all} is more than ${p} already. You cannot add to it and get ${p}.` },
        how: `${p} and the number you want make ${all}. So think ${right}.`,
        steps: [
          { say: `${all} is all of it. ${p} is one part. You want the other part.`, line: `${all} − ${p} = ?` },
          { say: `Both parts together make ${all}.`, line: `${p} + <u>?</u> = ${all}` },
          { say: countUp(p, q), line: `${p} + <b>${q}</b> = ${all}` },
        ],
      };
    },
    () => {
      const { p, q, all } = apart();
      return {
        q: pick(GAP_STORIES)(p, all), a: q,
        miss: upSlips(p, q), tip: `Start at ${p} and count up to ${all}.`,
        how: countUp(p, q),
        steps: minusSteps(p, q),
      };
    },
  ],
  plus10: [
    () => {
      const k = rnd(11, 88), up = pick([1, 1, -1]), [t, o] = digits(k);
      return {
        q: `${k} ${up > 0 ? '+' : '−'} 10 = ?`, a: k + 10 * up,
        miss: tenMoreSlips(k, up), tip: '10 is one ten and no ones. So only the tens change.',
        how: t + up ? `The tens go from ${t} to ${t + up}. The ${o} stays. That is ${k + 10 * up}.` : `${k} has only 1 ten. Take it away. The ${o} is left.`,
        steps: tenMoreSteps(k, up),
      };
    },
    () => {
      const a = rnd(31, 78), up = pick([1, -1]), sign = up > 0 ? '+' : '−', end = a + 10 * up, [t, o] = digits(a), left = t + up;
      return {
        q: `? ${sign} 10 = ${end}`, a,
        miss: [[end + 10 * up, `${end + 10 * up} ${sign} 10 is ${end + 20 * up}. Go the other way from ${end}.`], [a + 10 * up, `${end} is what you get at the end. What was it before?`]], tip: `${end} is the number with one ten ${up > 0 ? 'more' : 'less'}. Go back.`,
        how: up > 0 ? `One ten was added. Take it away again: ${end} − 10 = ${a}.` : `One ten was taken away. Put it back: ${end} + 10 = ${a}.`,
        steps: [
          { say: up > 0 ? 'One ten was added. So take it away again.' : 'One ten was taken away. So put it back.', line: `? ${sign} 10 = ${end}` },
          { say: `Look at the tens. ${end} has ${things(left, 'ten')}.`, line: `${left} ${up > 0 ? '−' : '+'} 1 = <b>${t}</b>` },
          { say: `The ${o} stays. So it was ${a}.`, line: `<b>${a}</b> ${sign} 10 = ${end}` },
        ],
      };
    },
    () => {
      const k = 10 * rnd(1, 8) + rnd(2, 9), up = pick([1, -1]);
      return {
        q: 'This is a piece of the 100 chart. Which number is the ?', a: k + 10 * up, pic: chartPiece(k, up),
        miss: tenMoreSlips(k, up), tip: `One row ${up > 0 ? 'down is 10 more' : 'up is 10 less'}.`,
        how: `One row ${up > 0 ? 'down is 10 more' : 'up is 10 less'}. ${k} ${up > 0 ? '+' : '−'} 10 = ${k + 10 * up}.`,
        steps: [{ say: `The chart has 10 numbers in a row. So one row ${up > 0 ? 'down is 10 more' : 'up is 10 less'}.`, line: `${k} ${up > 0 ? '+' : '−'} 10 = ?` }, ...tenMoreSteps(k, up)],
      };
    },
    () => {
      const t = rnd(2, 7), o = pick(range(8).map(i => i + 2).filter(n => n !== t + 1 && n !== t - 1)), k = 10 * t + o, up = pick([1, -1]), sign = up > 0 ? '+' : '−', to = 10 * (t + up), start = `${k} ${sign} 10`, split = `= ${10 * t} + ${o} ${sign} 10`;
      const [lines, a, why] = pick<Work>([
        [[start, `= ${10 * t} + ${o} ${sign} 1`, `= ${10 * t} + ${o + up}`, `= ${k + up}`], 1, `10 is one whole ten, not 1. So the ${o} stays, and the tens change.`],
        [[start, split, `= ${10 * (t - up)} + ${o}`, `= ${k - 10 * up}`], 2, up > 0 ? `You add 10. ${10 * t} and 10 is ${to}.` : `You take 10 away. ${10 * t} − 10 is ${to}.`],
        [[start, split, `= ${to} + ${o}`, `= ${10 * o + t + up}`], 3, `The digits changed places. ${to} and ${o} is ${to + o}.`],
      ]);
      return { kind: 'mistake', q: MISTAKE, lines, a, why, how: `Only the tens change. ${k} ${sign} 10 = ${k + 10 * up}.`, steps: tenMoreSteps(k, up) };
    },
    () => {
      const k = rnd(12, 88), [up, ask] = pick(TEN_MORE);
      return {
        q: ask(k), a: k + 10 * up,
        miss: tenMoreSlips(k, up), tip: `Is it 10 more than ${k}, or 10 less?`,
        how: `It is 10 ${up > 0 ? 'more' : 'less'}. ${k} ${up > 0 ? '+' : '−'} 10 = ${k + 10 * up}.`,
        steps: tenMoreSteps(k, up),
      };
    },
  ],
  equal: [
    () => {
      const v = balance(), { p, q, s, all, a } = v;
      return {
        q: `${p} + ${q} = ${s} + ?`, a,
        miss: balanceSlips(v), tip: `What is ${p} + ${q}? The other side has to be the same.`,
        how: `The left side is ${all}. And ${s} + ${a} = ${all} too.`,
        steps: balanceSteps(v),
      };
    },
    () => {
      const v = balance(), { p, q, s, all, a } = v;
      return {
        q: `? + ${s} = ${p} + ${q}`, a,
        miss: balanceSlips(v), tip: `What is ${p} + ${q}? The other side has to be the same.`,
        how: `The right side is ${all}. And ${a} + ${s} = ${all} too.`,
        steps: balanceSteps(v, true),
      };
    },
    () => {
      const p = rnd(3, 8), q = pick([2, 3, 4, 5].filter(n => n !== p && n !== p + 1)), all = p + q, more = rnd(1, 2);
      const sides = (x: string, left: number, y: string, right: number): Option => ({ x: `${x} ? ${y}`, fits: left === right, why: `The left side is ${left}. The right side is ${right}${left === right ? ' too' : ''}.`, line: `<b>${left}</b> and <b>${right}</b>` });
      return pickAll('Where can the ? be an = sign?',
        [sides(`${all}`, all, `${p} + ${q}`, all), sides(`${p} + ${q}`, all, `${p + 1} + ${q - 1}`, all), sides(`${p}`, p, `${p}`, p), sides(`${p} + ${q}`, all, `${q} + ${p}`, all)],
        [sides(`${p} + ${q}`, all, `${all} + ${more}`, all + more), sides(`${p}`, p, `${p} + ${q}`, all), sides(`${p} + ${q}`, all, `${p + 1} + ${q}`, all + 1), sides(`${all}`, all, `${all} + 1`, all + 1)],
        fitting => `Both sides are the same: ${list(fitting.map(o => o.x.replace('?', '=')))}.`);
    },
    () => {
      const v = balance(), { p, q, s, all, a } = v, start = `${p} + ${q} = ${s} + ?`;
      const [lines, wrong, why] = pick<Work>([
        [[start, `${all} = ${s} + ?`, `? = ${all}`], 2, `${s} + ${all} is ${s + all}. But both sides have to be ${all}.`],
        [[start, `${p} + ${q} + ${s} = ?`, `? = ${all + s}`], 1, `The ${s} is on the other side of the =. Do not add it to ${p} + ${q}.`],
        [[start, `${all + 1} = ${s} + ?`, `? = ${a + 1}`], 1, `${p} + ${q} is ${all}, not ${all + 1}.`],
        [[start, `${all} = ${s} + ?`, `? = ${a + 1}`], 2, `${s} + ${a + 1} is ${all + 1}. But both sides have to be ${all}.`],
      ]);
      return { kind: 'mistake', q: MISTAKE, lines, a: wrong, why, how: `The left side is ${all}. And ${s} + ${a} = ${all} too.`, steps: balanceSteps(v) };
    },
    () => {
      const v = balance(), { p, q, s, all, a } = v;
      return {
        q: 'The scale is level. Which number is the ?', a, pic: levelScale([p, q], [s, '?']),
        miss: balanceSlips(v), tip: 'Add the two boxes on the left. The right side has to be the same.',
        how: `The left side is ${all}. And ${s} + ${a} = ${all} too.`,
        steps: [{ say: 'The scale is level. So both sides are the same.', line: `${p} + ${q} = ${s} + ?` }, ...balanceSteps(v)],
      };
    },
  ],
  even: [
    () => {
      const odd = pick([0, 1]), number = (tens: number, ones: number) => 10 * (2 * rnd(1, 4) + tens) + 2 * rnd(0, 4) + ones, a = number(1 - odd, odd), others = new Set<number>(); while (others.size < 3) others.add(number(odd, 1 - odd));
      return {
        q: `Which number is ${odd ? 'odd' : 'even'}?`, ...one(a, others),
        no: Object.fromEntries([...others].map(n => [n, `${lastDigit(n)} The first digit does not matter.`])),
        how: lastDigit(a),
        steps: paritySteps(a, 'Look only at the last digits.'),
      };
    },
    () => {
      const odd = pick([true, false]), word = odd ? 'odd' : 'even', options = (n: number, odds: boolean) => twoDigits(n, odds).map((x): Option => ({ x: `${x}`, fits: odds === odd, why: lastDigit(x), line: `${x} → <b>${parity(x)}</b>` }));
      return pickAll(`Which numbers are ${word}?`, options(3, odd), options(4, !odd), fitting => `Look at the last digits. ${only(fitting, `is ${word}.`, `are ${word}.`)}`);
    },
    () => {
      const n = rnd(5, 19), [ask, half] = pick(PAIR_STORIES), a = n % 2;
      return {
        q: ask(n), a,
        miss: [[Math.floor(n / 2), half], [1 - a, `${lastDigit(n)} ${a ? 'So one has no partner.' : 'So each one has a partner.'}`]], tip: `Is ${n} even or odd?`,
        how: `${n} is ${parity(n)}. ${a ? 'So 1 is left over.' : 'So nothing is left over.'}`,
        steps: [
          { say: `${n} ends in ${n % 10}. So it is ${parity(n)}.`, line: `${n} → <b>${parity(n)}</b>` },
          { say: a ? 'With an odd number, one has no partner.' : 'With an even number, each one has a partner.', line: `left over: <b>${a}</b>` },
        ],
      };
    },
    () => {
      const n = rnd(11, 97), odd = pick([true, false]), word = odd ? 'odd' : 'even', skip = isOdd(n) === odd, a = n + (skip ? 2 : 1);
      return {
        q: `What is the next ${word} number after ${n}?`, a,
        miss: skip ? [[n + 1, lastDigit(n + 1)], [n, `That is ${n}. Go on from there.`]] : [[n + 2, lastDigit(n + 2)], [n, lastDigit(n)]], tip: `Count on from ${n}. Look at the last digits.`,
        how: skip ? `After ${n} comes ${n + 1}, and that is ${parity(n + 1)}. After that comes ${a}.` : `After ${n} comes ${a}. ${lastDigit(a)}`,
        steps: skip ? [
          { say: `Count on. ${lastDigit(n + 1)} Go on.`, line: `${n} + 1 = <b>${n + 1}</b>` },
          { say: lastDigit(a), line: `${n + 1} + 1 = <b>${a}</b>` },
        ] : [{ say: `Count on. ${lastDigit(a)}`, line: `${n} + 1 = <b>${a}</b>` }],
      };
    },
  ],
  evenadd: [
    () => {
      const p = rnd(11, 89), q = rnd(11, 89), a = parity(p + q);
      return {
        q: `Is ${p} + ${q} even or odd?`, a, choices: ['even', 'odd'],
        no: { [parity(p + q + 1)]: `${p} is ${parity(p)}, and ${q} is ${parity(q)}. ${leftOvers(p, q)}` },
        how: `${p} is ${parity(p)}, and ${q} is ${parity(q)}. ${sameRule(p, q)}`,
        steps: oddSteps(p, q),
      };
    },
    () => {
      const even = pick([true, false]), word = even ? 'even' : 'odd';
      const options = (n: number, evens: boolean) => shuffle(range(79)).slice(0, n).map((i): Option => {
        const p = i + 11, [q] = twoDigits(1, isOdd(p) === evens);
        return { x: `${p} + ${q}`, fits: evens === even, why: oddRule(p, q), line: `${parity(p)} + ${parity(q)} = <b>${parity(p + q)}</b>` };
      });
      return pickAll(`Which answers are ${word}?`, options(3, even), options(4, !even), fitting => `Look at the last digits. ${only(fitting, `is ${word}.`, `are ${word}.`)}`);
    },
    () => {
      const p = 10 * rnd(1, 8) + rnd(0, 9), q = rnd(11, 89), first = Math.floor(p / 10), start = `${p} + ${q}`;
      const works: Work[] = [[[start, `= ${parity(p)} + ${parity(q)}`, `= ${parity(p + q + 1)}`], 2, `${leftOvers(p, q)} So it is ${parity(p + q)}.`]];
      if (!same(first, p)) works.push([[start, `= ${parity(first)} + ${parity(q)}`, `= ${parity(first + q)}`], 1, `Look at the last digit, not the first one. ${lastDigit(p)}`]);
      const [lines, a, why] = pick(works);
      return { kind: 'mistake', q: MISTAKE, lines, a, why, how: `${p} is ${parity(p)}, and ${q} is ${parity(q)}. ${sameRule(p, q)}`, steps: oddSteps(p, q) };
    },
    () => {
      const p = rnd(6, 19), q = rnd(6, 19), alone = isOdd(p + q);
      return {
        q: `${p} boys and ${q} girls make pairs. Is one kid left alone?`, a: alone ? 'yes' : 'no', choices: ['yes', 'no'],
        no: { [alone ? 'no' : 'yes']: `${p} is ${parity(p)}, and ${q} is ${parity(q)}. ${leftOvers(p, q)}` },
        how: `${p} + ${q} is ${parity(p + q)}. So ${alone ? 'one kid is' : 'no kid is'} left alone.`,
        steps: [...oddSteps(p, q), { say: alone ? 'An odd number has one without a partner. So yes.' : 'An even number is all pairs. So no.', line: `left alone: <b>${alone ? 1 : 0}</b>` }],
      };
    },
    () => {
      const p = rnd(11, 89), even = pick([true, false]), word = even ? 'even' : 'odd', [a] = twoDigits(1, isOdd(p) === even), others = twoDigits(3, isOdd(p) !== even);
      return {
        q: `${p} + ? is ${word}. Which number fits?`, ...one(a, others),
        no: Object.fromEntries(others.map(n => [n, `${lastDigit(n)} Then ${p} + ${n} is ${parity(p + n)}.`])),
        how: `${p} is ${parity(p)}, and ${a} is ${parity(a)}. ${sameRule(p, a)}`,
        steps: oddSteps(p, a),
      };
    },
  ],
  add9: [
    () => {
      const k = rnd(14, 88), first = pick([false, false, true]);
      return {
        q: first ? `9 + ${k} = ?` : `${k} + 9 = ?`, a: k + 9,
        miss: nineSlips(k), tip: `Add 10 to ${k} first. Is that too many?`,
        how: `${k} + 10 = ${k + 10}, and 1 less is ${k + 9}.`,
        steps: nineSteps(k, first),
      };
    },
    () => {
      const k = rnd(14, 88);
      return {
        q: `${k} + 9 = ? − 1`, a: k + 10,
        miss: [[k + 9, `That is ${k} + 9. But the other side takes 1 away.`], [k + 8, 'Add 1. Do not take it away. The other side takes it away for you.']], tip: '9 is 10 less 1.',
        how: `9 is 10 less 1. So ${k} + 9 is ${k} + 10 − 1. And ${k} + 10 = ${k + 10}.`,
        steps: [
          { say: '9 is 10 less 1.', line: `${k} + <u>9</u> = ? − 1` },
          { say: `Now both sides have − 1. What is ${k} + 10?`, line: `<u>${k} + <b>10</b></u><b> − 1</b> = ? − 1` },
          { say: `It is ${k + 10}. So the other side needs ${k + 10} too.`, line: `<b>${k + 10}</b> − 1 = <u>?</u> − 1` },
          { say: `So ? is ${k + 10}.`, line: `${k + 10} − 1 = <b>${k + 10}</b> − 1` },
        ],
      };
    },
    () => {
      const a = rnd(14, 80), end = a + 9;
      return {
        q: `? + 9 = ${end}`, a,
        miss: [[end - 10, 'You took 10 away. That is 1 too many. Put 1 back.'], [end - 11, 'You took 10 away, and then 1 more. Put 1 back instead.'], [end + 9, `That is ${end} + 9. But ${end} is what you get at the end.`]], tip: `Take 9 away from ${end}.`,
        how: `Take 10 away: ${end} − 10 = ${end - 10}. That is 1 too many. Put 1 back: ${a}.`,
        steps: [
          { say: `Go back. Take 9 away from ${end}.`, line: `${end} − <u>9</u>` },
          { say: 'Take 10 away first. That is 1 too many, so put 1 back.', line: `= <u>${end} − <b>10</b></u><b> + 1</b>` },
          { say: `${end} − 10 is ${end - 10}.`, line: `= <u><b>${end - 10}</b> + 1</u>` },
          { say: `Put 1 back. It is ${a}.`, line: `= <b>${a}</b>` },
        ],
      };
    },
    () => {
      const k = rnd(14, 60), [ask, pre] = pick(NINE_STORIES);
      return {
        q: ask(k), a: k + 9, pre,
        miss: nineSlips(k), tip: `Add them. Add 10 to ${k} first.`,
        how: `${k} + 10 = ${k + 10}, and 1 less is ${k + 9}.`,
        steps: nineSteps(k),
      };
    },
    () => {
      const k = rnd(14, 88), start = `${k} + 9`, split = `= ${k} + 10 − 1`;
      const [lines, a, why] = pick<Work>([
        [[start, `= ${k} + 10 + 1`, `= ${k + 10} + 1`, `= ${k + 11}`], 1, '9 is 10 less 1. So take 1 away. Do not add it.'],
        [[start, `= ${k} + 10`, `= ${k + 10}`], 1, '10 is 1 more than 9. So take 1 away after it.'],
        [[start, split, `= ${k + 1} − 1`, `= ${k}`], 2, `${k} + 10 is ${k + 10}. You added only 1.`],
        [[start, split, `= ${k + 10} − 1`, `= ${k + 11}`], 3, `Take 1 away from ${k + 10}. That is ${k + 9}.`],
      ]);
      return { kind: 'mistake', q: MISTAKE, lines, a, why, how: `${k} + 10 = ${k + 10}, and 1 less is ${k + 9}.`, steps: nineSteps(k) };
    },
  ],
  coins: [
    () => {
      const purse = somePurse(), a = worth(purse);
      return {
        q: `How many cents are ${inPurse(purse)}?`, a, unit: '¢',
        miss: coinSlips(purse), tip: coinTip,
        how: `Count the coins that are worth the most first: ${countCoins(purse)}. That is ${a}¢.`,
        steps: coinSteps(purse),
      };
    },
    () => {
      const purse = somePurse(), a = worth(purse);
      return {
        q: 'How much money is this?', a, unit: '¢', pic: coinFigure(purse),
        miss: coinSlips(purse), tip: coinTip,
        how: `Count: ${countCoins(purse)}. That is ${a}¢.`,
        steps: coinSteps(purse),
      };
    },
    () => {
      const [name, worth] = pick(COINS.slice(0, 3)), n = rnd(2, worth === 25 ? 4 : 7), all = n * worth;
      const more: [number, string][] = worth === 5 && n % 2 === 0 ? [[n / 2, 'That is how many dimes. A nickel is 5¢, so you need more.']] : worth === 10 ? [[2 * n, 'That is how many nickels. A dime is 10¢, so you need fewer.']] : [];
      return {
        q: `How many ${name}s make ${all}¢?`, a: n,
        miss: slips(n, [[all, `That is how many pennies make ${all}¢. A ${name} is ${worth}¢.`], ...more]), tip: `A ${name} is ${worth}¢. Count up until you get to ${all}.`,
        how: `Count: ${range(n).map(i => worth * (i + 1)).join(', ')}. That is ${n} ${name}s.`,
        steps: [
          { say: `A ${name} is ${worth}¢. Count up to ${all}.`, line: range(n).map(i => worth * (i + 1)).join(', ') },
          { say: `You said ${n} numbers. So it is ${n} ${name}s.`, line: `<b>${n}</b> ${name}s = ${all}¢` },
        ],
      };
    },
    () => {
      const want = pick([10, 15, 20, 25, 30, 50]), options = PURSES.map(purse => ({ is: worth(purse), option: purseOption(purse, want) }));
      return pickAll(`Which make ${want}¢?`, options.filter(o => o.is === want).map(o => o.option), options.filter(o => o.is !== want && Math.abs(o.is - want) < 16).map(o => o.option), fitting => `${list(fitting.map(o => o.line.replace(/<\/?b>/g, '')))}.`);
    },
    () => {
      const quarter = rnd(0, 1), purse = [quarter, rnd(2, 3) - quarter, 1, 0], right = values(purse), a = worth(purse);
      const show = (all: number[], end = sum(all)): Html[] => [inPurse(purse), all.join(' + '), `= ${sum(all.slice(0, -1))} + ${all[all.length - 1]}`, `= ${end}`];
      const [lines, wrong, why] = pick<Work>([
        [show([...right.slice(0, -1), 1]), 1, 'A nickel is 5¢, not 1¢. A penny is 1¢.'],
        [show(right.map(v => v === 10 ? 5 : v)), 1, 'A dime is 10¢, not 5¢. It is small, but it is worth more than a nickel.'],
        [show([...right.slice(0, -1), 10]), 1, 'A nickel is 5¢, not 10¢. A dime is 10¢.'],
        [show(right, a + 5), 3, `${a - 5} and 5 is ${a}. A nickel is only 5¢.`],
      ]);
      return { kind: 'mistake', q: MISTAKE, lines, a: wrong, why, how: `Count: ${countCoins(purse)}. That is ${a}¢.`, steps: coinSteps(purse) };
    },
  ],
  clock: [
    () => {
      const k = rnd(1, 11);
      return {
        q: `The minute hand is at the ${k}. How many minutes is that?`, a: 5 * k,
        miss: [minuteSlip(k)], tip: 'Say 5 at the 1 and 10 at the 2. Go on like this.',
        how: k === 1 ? 'From the 12 to the 1 is 5 minutes.' : `Count by fives from the 12: ${fives(k)}.`,
        steps: clockSteps(k),
      };
    },
    () => {
      const hour = rnd(1, 12), k = rnd(1, 11), minutes = `${5 * k}`.padStart(2, '0');
      return {
        q: 'What time is it?', a: 5 * k, pre: `${hour}:`, show: `${hour}:${minutes}`, pic: clockFace(hour, k),
        miss: [minuteSlip(k)], tip: 'Look at the long hand. Count by fives from the 12.',
        how: `The long hand is at the ${k}. ${k === 1 ? 'That is 5 minutes' : `Count by fives: ${fives(k)}`}. It is ${hour}:${minutes}.`,
        steps: [...clockSteps(k), { say: `The short hand is after the ${hour}. So it is ${hour}:${minutes}.`, line: `${hour}:<b>${minutes}</b>` }],
      };
    },
    () => {
      const hour = rnd(1, 12), k = rnd(1, 11), minutes = `${5 * k}`.padStart(2, '0');
      return {
        q: `It is ${hour}:${minutes}. Which number is the minute hand at?`, a: k,
        miss: slips(k, [[5 * k, `${5 * k} is how many minutes it is. At which number is that?`], [hour, 'That is the hour. The short hand shows it.']]), tip: `Start at the 12. Count by fives to ${5 * k}.`,
        how: k === 1 ? 'From the 12 to the 1 is 5 minutes.' : `Count by fives: ${fives(k)}. That is ${k} numbers, so it is at the ${k}.`,
        steps: [
          { say: 'Start at the 12. Each number is 5 more minutes.', line: 'at 1: 5 minutes' },
          { say: k === 1 ? 'You need 5 minutes. So it is at the 1.' : `Count by fives: ${fives(k)}. That is ${k} numbers.`, line: `at <b>${k}</b>: ${5 * k} minutes` },
        ],
      };
    },
    () => {
      const hour = pick([1, 2, 4, 5, 7, 8, 10, 11]), { name, at, why, line } = pick(PARTS_OF_HOUR), others = PARTS_OF_HOUR.filter(p => p.at !== at);
      return {
        q: `It is ${name} ${hour}. Which number is the minute hand at?`, ...one(at, [...others.map(p => p.at), hour]),
        no: { ...Object.fromEntries(others.map(p => [p.at, `At the ${p.at}, it is ${p.name} the ${p.at === 9 ? 'next ' : ''}hour.`])), [hour]: 'The short hand shows the hour. The minute hand shows the minutes.' },
        how: `${name[0].toUpperCase()}${name.slice(1)} means ${5 * at} minutes${at === 9 ? ' of the hour are over' : ''}. That is at the ${at}.`,
        steps: [
          { say: why(hour), line },
          { say: `Count by fives to ${5 * at}: ${fives(at)}. That is at the ${at}.`, line: `at <b>${at}</b>: ${5 * at} minutes` },
        ],
      };
    },
  ],
  feet: [
    () => {
      const unit = pick(LENGTHS), k = rnd(2, unit.most), a = k * unit.each;
      return {
        q: `How many ${unit.small} are in ${k} ${unit.bigs}?`, a,
        miss: [lengthSlip(unit, k)], tip: `One ${unit.big} is ${unit.each} ${unit.small}. You need ${k} of them.`,
        how: unit.each === 12 ? `Each foot is 12 inches. Count: ${byTwelve(k)}.` : `Each meter is 100 centimeters. So ${k} meters is ${k} hundreds, and that is ${a}.`,
        steps: toSmall(unit, k),
      };
    },
    () => {
      const { big, bigs, small, each, most } = pick(LENGTHS), k = rnd(2, most), all = k * each;
      return {
        q: `${all} ${small} is how many ${bigs}?`, a: k,
        miss: slips(k, [[all - each, `You took ${each} away one time. How many times does ${each} fit in ${all}?`], [10 * k, `That is ${10 * k} ${bigs}. It is much longer. One ${big} is ${each} ${small}.`]]), tip: `One ${big} is ${each} ${small}. How many times does ${each} fit in ${all}?`,
        how: each === 12 ? `Count by twelves: ${byTwelve(k)}. That is ${k} feet.` : `${all} is ${k} hundreds. Each hundred is 1 meter. So it is ${k} meters.`,
        steps: each === 12 ? [
          { say: `One foot is 12 inches. Count by twelves to ${all}.`, line: byTwelve(k) },
          { say: `You said ${k} numbers. So it is ${k} feet.`, line: `${all} inches = <b>${k}</b> feet` },
        ] : [
          { say: `One meter is 100 centimeters. ${all} is ${k} hundreds.`, line: `${all} cm = <u>${k} hundreds</u>` },
          { say: `Each hundred is 1 meter. So it is ${k} meters.`, line: `${all} cm = <b>${k} meters</b>` },
        ],
      };
    },
    () => {
      const unit = pick(LENGTHS), { bigs, small, each } = unit, k = rnd(2, 4), is = k * each, n = pick(each === 12 ? [10 * k, is - 2, is, is + 1, is + 5] : [10 * k, is - 50, is, is + 20, is + 100]), SAME = 'They are the same';
      const [x, y] = [`${k} ${bigs}`, `${n} ${small}`], a = n === is ? SAME : is > n ? x : y, now = `${k} ${bigs} is ${is} ${small}.`;
      return {
        q: 'Which is longer?', a, choices: [x, y, SAME],
        no: Object.fromEntries([x, y, SAME].filter(s => s !== a).map(s => [s, `${now} Now compare ${is} and ${n}.`])),
        how: `${now} ${n === is ? 'So they are the same.' : `${Math.max(is, n)} is more than ${Math.min(is, n)}. So ${a} is longer.`}`,
        steps: [...toSmall(unit, k), { say: `Now compare ${is} and ${n} ${small}. ${n === is ? 'They are the same.' : `${a} is longer.`}`, line: `${is} ${n === is ? '=' : is > n ? '&gt;' : '&lt;'} ${n}` }],
      };
    },
    () => {
      const [q, a, wrong] = pick(MEASURED);
      return {
        q, ...one(a, wrong.map(([length]) => length)),
        no: Object.fromEntries(wrong.map(([length, why, too]) => [length, `${why} That is too ${too}.`])),
        how: `${a} is right. ${wrong.map(([, why]) => why).join(' ')}`,
        steps: [...wrong.map(([length, why, too]) => ({ say: why, line: `${length}: too ${too}` })), { say: `Those two do not fit. So it is ${a}.`, line: `<b>${a}</b>: it fits` }],
      };
    },
    () => {
      const unit = pick(LENGTHS), { bigs, small, each } = unit, k = rnd(2, 3), is = k * each, cut = each === 12 ? rnd(2, 11) : 10 * rnd(1, 9);
      return {
        q: `A rope is ${k} ${bigs} long. You cut off ${cut} ${small}. How many ${small} are left?`, a: is - cut,
        miss: slips(is - cut, [[is, `That is the whole rope. Now take the ${cut} ${small} away.`], ...each === 12 ? [lengthSlip(unit, k)].map(([n, why]): [number, string] => [n - cut, why]) : [], [is + cut, 'You added. But a piece is cut off.']]), tip: `First turn ${k} ${bigs} into ${small}.`,
        how: `${k} ${bigs} is ${is} ${small}. ${is} − ${cut} = ${is - cut}.`,
        steps: [...toSmall(unit, k), { say: `The rope is ${is} ${small} long. Take ${cut} away.`, line: `${is} − ${cut} = <b>${is - cut}</b>` }],
      };
    },
  ],
};
