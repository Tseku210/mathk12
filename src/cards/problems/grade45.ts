import { arc, bar, dot, each, grid, line, polar, px, say } from '../draw';
import { inCorner, onLine, solidBox } from '../figures';
import { F, c, gcd, i, pick, rnd, shuffle, slips } from '../helpers';
import type { AllProblem, ChoiceProblem, Make, MistakeProblem, NumberProblem, Stop } from '../types';
import { by4, digits, divQ, dsum, fr, mult, one } from './parts';

const x = i('x'), y = i('y');

/** Someone's work: its lines, the index of the wrong one, and what went wrong. */
type Work = [lines: string[], a: number, why: string];

/** As many different things as asked for. */
const some = <T,>(n: number, make: () => T): T[] => { const all = new Set<T>(); while (all.size < n) all.add(make()); return [...all]; };
/** Makes things until one is all right. */
function find<T>(make: () => T, ok: (t: T) => boolean): T { for (;;) { const t = make(); if (ok(t)) return t; } }
/** Of 4 or 5 things, how many fit and how many do not. */
const mix = (): [fits: number, not: number] => { const fits = rnd(1, 3); return [fits, rnd(4, 5) - fits]; };
const plural = (n: number, one: string, many = `${one}s`) => `${c(n)} ${n === 1 ? one : many}`;
/** 1, 2, 3 and so on. */
const upTo = (n: number) => Array.from({ length: n }, (_, k) => k + 1);
/** A figure that figures.ts does not have. */
const drawing = (h: number, words: string, inside: string) => `<svg class="les wk" viewBox="0 0 320 ${h}" role="img" aria-label="${words}">${inside}</svg>`;

// ---- Divisible by

/** x with its last k digits marked. */
const lastDigits = (x: number, k: number) => `${c(x).slice(0, -k)}<b>${c(x).slice(-k)}</b>`;
const divide = (x: number, n: number) => x % n ? `${c(x)} ÷ ${n} = ${c(Math.floor(x / n))}, ${x % n} left over` : `${c(x)} ÷ ${n} = <b>${c(x / n)}</b>`;
const sumOf = (x: number) => `${digits(x).join(' + ')} = <b>${dsum(x)}</b>`;
const goes = (x: number, n: number) => `${n} ${x % n ? 'does not go' : 'goes'} into ${c(x)}`;
const parity = (d: number) => `${d} is ${d % 2 ? 'odd' : 'even'}`;

/** The test for one number. */
interface Test {
  n: number;
  /** What the test finds in x. */
  says: (x: number) => string;
  /** The line of math that shows it. */
  look: (x: number) => string;
  /** The whole test, for a number that passes or fails. */
  steps: (x: number) => Stop[];
  /** Numbers that are worth asking about. */
  near: (x: number) => boolean;
  /** A number that fails, and looks as if it passes. */
  bad: () => number;
  story: string;
}
/** The test for 10, 5 or 2. */
const byLast = (n: number, says: Test['says'], more: Pick<Test, 'near' | 'bad' | 'story'>): Test => ({
  n, says, look: x => lastDigits(x, 1), ...more,
  steps: x => [
    { say: `The digits in front count whole tens, and ${n} goes into every ten. So look only at the last digit.`, line: lastDigits(x, 1) },
    { say: `${says(x)} So ${goes(x, n)}.`, line: divide(x, n) },
  ],
});
/** The test for 3 or 9. */
const bySum = (n: number, more: Pick<Test, 'near' | 'bad' | 'story'>): Test => ({
  n, says: x => `${digits(x).join(' + ')} = ${mult(dsum(x), n)}`, look: sumOf, ...more,
  steps: x => [
    { say: 'Add all the digits.', line: sumOf(x) },
    { say: `Is ${dsum(x)} a multiple of ${n}? ${dsum(x) % n ? 'No, something is left over' : 'Yes, nothing is left over'}. So ${goes(x, n)}.`, line: divide(dsum(x), n) },
  ],
});
const large = () => rnd(110, 9900);
const TEN = byLast(10, x => `${c(x)} ends in ${x % 10}${x % 10 ? ', not in 0' : ''}.`, {
  near: x => x % 5 === 0 || x % 2 === 0, bad: () => pick([10 * rnd(11, 990) + 5, 1000 * rnd(1, 9) + 10 * rnd(1, 9) + rnd(1, 9), 100 * rnd(11, 99) + rnd(1, 9)]),
  story: 'A factory puts 10 pencils in each box. Which number of pencils fills the boxes with none left over?',
});
const FIVE = byLast(5, x => `${c(x)} ends in ${x % 10}${x % 5 ? ', not in 0 or 5' : ''}.`, {
  near: () => true, bad: () => find(() => pick([5000 + rnd(1, 999), 10 * rnd(11, 990) + rnd(1, 4), 100 * rnd(11, 99) + 50 + rnd(1, 9)]), x => x % 5 > 0),
  story: 'A bakery puts 5 rolls in each bag. Which number of rolls fills the bags with none left over?',
});
const TWO = byLast(2, x => `${c(x)} ends in ${x % 10}, which is ${x % 2 ? 'odd' : 'even'}.`, {
  near: () => true, bad: () => 1000 * pick([2, 4, 6, 8]) + 100 * rnd(0, 9) + 10 * pick([2, 4, 6, 8]) + pick([1, 3, 5, 7, 9]),
  story: 'A factory packs its socks in pairs. Which number of socks makes pairs with none left over?',
});
const THREE = bySum(3, {
  near: () => true, bad: () => find(() => 10 * rnd(11, 990) + pick([3, 6, 9]), x => x % 3 > 0),
  story: 'A factory puts 3 tennis balls in each can. Which number of balls fills the cans with none left over?',
});
const NINE = bySum(9, {
  near: x => x % 3 === 0, bad: () => find(() => pick([3 * rnd(40, 3000), 10 * rnd(11, 990) + 9]), x => x % 9 > 0),
  story: 'A factory puts 9 tiles in each box. Which number of tiles fills the boxes with none left over?',
});
const FOUR: Test = {
  n: 4, says: by4, look: x => lastDigits(x, 2), near: x => x % 2 === 0 && x % 100 > 9, bad: () => find(() => 100 * rnd(2, 98) + 10 * rnd(1, 9) + pick([4, 8, 4, 8, 2, 6]), x => x % 4 > 0),
  story: 'A factory puts 4 batteries in each pack. Which number of batteries fills the packs with none left over?',
  steps: x => [
    { say: '4 goes into every hundred. So look only at the last two digits.', line: lastDigits(x, 2) },
    { say: `Divide ${x % 100} by 4. ${x % 4 ? `${x % 4} is left over` : 'Nothing is left over'}, so ${goes(x, 4)}.`, line: divide(x % 100, 4) },
  ],
};
const SIX: Test = {
  n: 6, near: x => x % 2 === 0 || x % 3 === 0, bad: () => find(() => pick([10 * rnd(11, 990) + 6, 2 * rnd(60, 4900), 3 * rnd(40, 3200)]), x => x % 6 > 0),
  says: x => x % 2 ? `${c(x)} is odd, so 2 does not go into it.` : `${c(x)} is even. ${digits(x).join(' + ')} = ${mult(dsum(x), 3)}`,
  look: x => x % 2 ? lastDigits(x, 1) : sumOf(x),
  story: 'A farm puts 6 eggs in each box. Which number of eggs fills the boxes with none left over?',
  steps: x => [
    { say: `6 is 2 × 3, so there are two tests. The first one is for 2: look at the last digit. ${parity(x % 10)}, so ${goes(x, 2)}.`, line: lastDigits(x, 1) },
    ...x % 2 ? [{ say: 'The number has to pass both tests, and it fails the first one. So 6 does not go into it.', line: divide(x, 6) }] : [
      { say: 'The second test is for 3. Add all the digits.', line: sumOf(x) },
      { say: `${dsum(x)} is ${dsum(x) % 3 ? 'not ' : ''}a multiple of 3. So ${goes(x, 3)}, and ${goes(x, 6)}${x % 6 ? '' : ' too'}.`, line: divide(dsum(x), 3) },
    ],
  ],
};

/** Which one of four numbers is divisible? */
function whichOne(t: Test, q = `Which number is divisible by ${t.n}?`): ChoiceProblem {
  const p = divQ(t.n, t.says, t.near);
  return { ...p, q, steps: t.steps(Number(p.a.replace(',', ''))) };
}
function whichAll(t: Test): AllProblem {
  const [fits, not] = mix(), good = some(fits, () => find(large, x => x % t.n === 0 && (t.n !== 4 || x % 100 > 9))), all = shuffle([...good, ...some(not, t.bad)]);
  return {
    kind: 'all', q: `Which numbers are divisible by ${t.n}?`, all: all.map(x => ({ x: c(x), fits: x % t.n === 0, why: t.says(x) })),
    how: `${t.says(good[0])} So ${goes(good[0], t.n)}. Test the others in the same way.`,
    steps: all.map(x => ({ say: `${t.says(x)} So ${c(x)} ${x % t.n ? 'does not fit' : 'fits'}.`, line: t.look(x) })),
  };
}
/** Someone tested x. lines: what comes after the question. */
const wrongTest = (t: Test, x: number, [lines, a, why]: Work): MistakeProblem => ({
  kind: 'mistake', q: 'Which line has the mistake?', lines: [`Is ${c(x)} divisible by ${t.n}?`, ...lines], a, why, how: `${t.says(x)} So ${goes(x, t.n)}.`, steps: t.steps(x),
});
const yes = (x: number, n: number) => `So ${c(x)} is divisible by ${n}.`, no = (x: number, n: number) => `So ${c(x)} is not divisible by ${n}.`;
/** The test for 10, 5 or 2 with the sum of the digits, and that is the wrong test. */
const summed = (t: Test, x: number): Work => {
  const s = dsum(x), good = s % t.n === 0;
  return [[`The digits add up to ${s}, and that decides.`, `${goes(s, t.n)}.`, (good ? yes : no)(x, t.n)], 1, `Adding the digits is the test for 3 and for 9. For ${t.n}, only the last digit decides. It is ${x % 10}.`];
};

/** How many are left over when x things go into groups of n? */
function leftOver(t: Test, x: number, q: string, part: string, tip: string): NumberProblem {
  const a = x % t.n, times = Math.floor(x / t.n), end = x % (t.n === 4 ? 100 : 10);
  return {
    q, a, tip, miss: slips(a, [[times, `That is how many ${part} are full. How many are left over?`], [end, `${end} is ${t.n === 4 ? 'the last two digits' : 'the last digit'}. ${t.n} still goes into it.`]]),
    how: t.n === 10 ? `10 goes into every ten. Only the last digit is left over: ${a}.` : `${t.n} goes into every ${t.n === 4 ? 'hundred' : 'ten'}, so look at the ${end}. ${end} ÷ ${t.n} has ${a} left over.`,
    steps: [
      { say: t.n === 4 ? '4 goes into every hundred. So only the last two digits can leave something over.' : `${t.n} goes into every ten. So only the last digit can leave something over.`, line: lastDigits(x, t.n === 4 ? 2 : 1) },
      ...t.n === 10 ? [{ say: `The full tens fill ${c(times)} ${part}. The other ${a} ${a > 1 ? 'are' : 'is'} left over.`, line: `${c(x)} − ${c(x - a)} = <b>${a}</b>` }]
        : end < t.n ? [{ say: `${end} is less than ${t.n}, so all of it is left over.`, line: `${c(x)} − ${c(x - a)} = <b>${a}</b>` }]
          : [{ say: `Take as many ${t.n}s out of ${end} as you can. That is ${plural(Math.floor(end / t.n), 'time')}, or ${end - a}.`, line: `${Math.floor(end / t.n)} × ${t.n} = <b>${end - a}</b>` }, { say: `The rest is left over. It is ${a}.`, line: `${end} − ${end - a} = <b>${a}</b>` }],
    ],
  };
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/** A number with a digit missing: before?after, or before? when it is the last one. n is 3 or 6. big: asks for the biggest digit that fits. */
function gap({ before, after, n, big }: { before: number; after?: number; n: 3 | 6; big: boolean }): NumberProblem {
  const known = [...digits(before), ...after === undefined ? [] : [after]], sum = known.reduce((s, d) => s + d, 0), sums = known.join(' + ');
  const fits = DIGITS.filter(d => (sum + d) % 3 === 0 && (n === 3 || d % 2 === 0)), a = big ? fits[fits.length - 1] : fits[0], [size, bigger] = big ? ['biggest', 'bigger'] : ['smallest', 'smaller'];
  const why = (d: number) => fits.includes(d) ? `${d} fits, but a ${bigger} digit fits too.` : n === 6 && d % 2 ? `${d} is odd. A number that 6 goes into is even.` : `Then the digits add up to ${sum + d}. That is not a multiple of 3.`;
  return {
    q: `The number ${before}?${after ?? ''} is divisible by ${n}. What is the ${size} digit that fits?`, a, miss: DIGITS.filter(d => d !== a).map(d => [d, why(d)]),
    tip: `First add the digits that you know: ${sums}.`, how: `${sums} = ${sum}. ${n === 6 ? 'The last digit has to be even, and with' : 'With'} ${a} the sum is ${sum + a}, a multiple of 3.`,
    steps: [
      { say: 'Add the digits that you know.', line: `${sums} = <b>${sum}</b>` },
      { say: `The whole sum has to be a multiple of 3.${n === 6 ? ' The number has to be even too.' : ''} ${fits.length > 1 ? 'These digits work' : 'Only this digit works'}.`, line: `<b>${fits.join(', ')}</b>` },
      { say: `${fits.length > 1 ? `The ${size} one is ${a}` : `So it is ${a}`}. Check the sum: ${sum + a} is a multiple of 3.`, line: `${sum} + ${a} = <b>${sum + a}</b>` },
    ],
  };
}

/** The mistakes that people make when they add digits to test for 3 or 9. */
function wrongSum(t: Test): MistakeProblem {
  const kind = rnd(0, 2), x = find(large, x => kind === 0 ? x % t.n > 0 && x % 10 > 0 && x % 10 % t.n === 0 : kind === 1 ? x % t.n === 0 : (x % 3 === 0) === (t.n === 9) && x % t.n > 0), s = dsum(x), last = x % 10, off = s + pick([-1, 1]);
  return wrongTest(t, x, [
    [[`The last digit decides. It is ${last}.`, `${t.n} goes into ${last}.`, yes(x, t.n)], 1, `For ${t.n}, all the digits count: ${t.says(x)}`] satisfies Work,
    [[`${digits(x).join(' + ')} = ${off}`, `${off} is not a multiple of ${t.n}.`, no(x, t.n)], 1, `Add again. The sum is ${s}, not ${off}.`] satisfies Work,
    t.n === 9
      ? [[`${digits(x).join(' + ')} = ${s}`, `${s} is a multiple of 3, so it is a multiple of 9 too.`, yes(x, 9)], 2, `A multiple of 3 is not always a multiple of 9. ${s} ÷ 9 has ${s % 9} left over.`] satisfies Work
      : [[`${digits(x).join(' + ')} = ${s}`, `${s} is a multiple of 3.`, yes(x, 3)], 2, `3 × ${Math.floor(s / 3)} is ${s - s % 3}, not ${s}. So ${s % 3} ${s % 3 > 1 ? 'are' : 'is'} left over.`] satisfies Work,
  ][kind]);
}

// ---- Times tricks

/** Things that come in packs. one and many: a single pack, and more of them. */
const PACKS = [['stickers', 'pack', 'packs'], ['chairs', 'row', 'rows'], ['pencils', 'box', 'boxes'], ['pages', 'notebook', 'notebooks'], ['plates', 'stack', 'stacks'], ['seats', 'bus', 'buses']] as const;
/** each × n, as a story. */
function packs(each: number, n: number) {
  const [things, one, many] = pick(PACKS);
  return `There are ${each} ${things} in each ${one}. How many ${things} are in ${n} ${many}?`;
}
/** Which of these has the same answer? right and no: sums without an equals sign. */
const sameAs = (q: string, right: string, no: Record<string, string>, how: string, steps: Stop[]): ChoiceProblem => ({ q: `Which has the same answer as ${q}?`, ...one(right, Object.keys(no)), no, how, steps });

const elevenSlips = (a: number, b: number): [number, string][] => a + b > 9 ? [[+`${a}${a + b}${b}`, `${a + b} does not fit in one place. Keep the ${a + b - 10} in the middle, and add the 1 to the ${a}.`], [+`${a}${a + b - 10}${b}`, `The ${a + b - 10} is right. Now add the 1 of the ${a + b} to the ${a} in front.`]] : [[10 * (10 * a + b), `That is 10 × ${10 * a + b}. Add ${10 * a + b} once more.`]];
const elevenHow = (a: number, b: number) => { const s = a + b, n = 10 * a + b; return s > 9 ? `${a} + ${b} = ${s}. Keep the ${s - 10} in the middle and carry the 1: ${a} + 1 = ${a + 1}. So it is ${c(11 * n)}.` : `${a} + ${b} = ${s}. Put the ${s} between the ${a} and the ${b}: ${c(11 * n)}.`; };
function elevenSteps(a: number, b: number): Stop[] {
  const s = a + b, n = 10 * a + b;
  return [
    { say: `The digits are ${a} and ${b}. Add them.`, line: `${a} + ${b} = <b>${s}</b>` },
    ...s > 9 ? [
      { say: `${s} is too big for one place. Keep the ${s - 10} for the middle, and carry the 1 to the ${a} in front.`, line: `${a} + 1 = <b>${a + 1}</b>` },
      { say: `So write ${a + 1}, then ${s - 10}, then ${b}.`, line: `11 × ${n} = <b>${c(11 * n)}</b>` },
    ] : [{ say: `Put the ${s} between the ${a} and the ${b}.`, line: `11 × ${n} = <b>${11 * n}</b>` }],
  ];
}

const fiveSlips = (n: number): [number, string][] => {
  const odd = n % 2, m = n - odd, ten = 5 * m;
  return [...odd ? [[ten, `That is 5 × ${m}. Add one more 5.`], [ten + 1, 'The 1 that is left counts 5 times. So add 5, not 1.']] satisfies [number, string][] : [], [m / 2, `That is half of ${m}. Now multiply it by 10.`], [10 * n, `That is 10 × ${n}. First find half of ${m}.`]];
};
const fiveHow = (n: number) => { const odd = n % 2, m = n - odd; return `${odd ? `${n} is odd, so use ${m}. ` : ''}Half of ${m} is ${m / 2}. ${m / 2} × 10 = ${5 * m}.${odd ? ` Add one more 5: ${5 * m} + 5 = ${5 * n}.` : ''}`; };
const fiveTip = (n: number) => n % 2 ? `${n} is odd, so use ${n - 1}. First find half of ${n - 1}.` : `First find half of ${n}. Then multiply it by 10.`;
function fiveSteps(n: number): Stop[] {
  const odd = n % 2, m = n - odd;
  return [
    { say: `5 is half of 10. So take half of the number first.${odd ? ` ${n} is odd, so use ${m}.` : ''} Half of ${m} is ${m / 2}.`, line: `${m} ÷ 2 = <b>${m / 2}</b>` },
    { say: 'Then multiply it by 10.', line: `${m / 2} × 10 = <b>${5 * m}</b>` },
    ...odd ? [{ say: `That is 5 × ${m}. You need 5 × ${n}, so add one more 5.`, line: `${5 * m} + 5 = <b>${5 * n}</b>` }] : [],
  ];
}

/** from − n, first the tens and then the ones. */
function takeAway(from: number, n: number, why: string): Stop[] {
  const ones = n % 10, tens = n - ones, end = `<b>${c(from - n)}</b>`;
  return ones && tens ? [
    { say: `${why} First take away ${tens}.`, line: `${c(from)} − ${tens} = <b>${c(from - tens)}</b>` },
    { say: `Then take away the other ${ones}.`, line: `${c(from - tens)} − ${ones} = ${end}` },
  ] : [{ say: why, line: `${c(from)} − ${n} = ${end}` }];
}
/** (round − 1) × n, for 9 and 99. */
function almost(round: number, n: number) {
  const less = round - 1, all = round * n, words = `${less} × ${n}`;
  return {
    q: `${words} = ?`, a: less * n,
    miss: [[all, `That is ${round} × ${n}, so one ${n} too many. Subtract it.`], [all + n, `That is ${round + 1} × ${n}. Subtract ${n} from ${c(all)}, don’t add it.`], [all - 1, `Take away one whole ${n}, not 1.`], [all - less, `Take away one ${n}, not ${less}.`]] satisfies [number, string][],
    tip: `First multiply ${n} by ${round}. Then subtract ${n} once.`, how: `${round} × ${n} = ${c(all)}. Then ${c(all)} − ${n} = ${c(less * n)}.`,
    steps: [{ say: `${less} is almost ${round}, and × ${round} is easy.`, line: `${round} × ${n} = <b>${c(all)}</b>` }, ...takeAway(all, n, `That is one ${n} too many. So subtract ${n} once.`)] satisfies Stop[],
  };
}
function almostSame(round: number, n: number): ChoiceProblem {
  const { a, how } = almost(round, n), less = round - 1, all = c(round * n);
  return sameAs(`${less} × ${n}`, `${all} − ${n}`, {
    [`${all} − 1`]: `That takes away only 1. ${round} × ${n} has one whole ${n} too many.`,
    [`${all} + ${n}`]: `That is ${round + 1} × ${n}. ${less} is less than ${round}, so subtract.`,
    [`${all} − ${less}`]: `${less} is how many times you take ${n}. Subtract ${n} once.`,
  }, `${how} So both are ${c(a)}.`, [
    { say: `${less} is almost ${round}, and × ${round} is easy.`, line: `${round} × ${n} = <b>${all}</b>` },
    { say: `That is one ${n} too many. So subtract ${n} once.`, line: `${less} × ${n} = <b>${all} − ${n}</b>` },
  ]);
}
function almostWrong(round: number, n: number): MistakeProblem {
  const { how, steps } = almost(round, n), less = round - 1, all = round * n, first = `${less} × ${n}`, start = `${round} × ${n} = ${c(all)}`;
  const [lines, a, why] = pick<Work>([
    [[first, start, `${c(all)} − ${less} = ${c(all - less)}`, `The answer is ${c(all - less)}.`], 2, `${round} × ${n} has one ${n} too many. So subtract ${n}, not ${less}.`],
    [[first, start, `${c(all)} − 1 = ${c(all - 1)}`, `The answer is ${c(all - 1)}.`], 2, `${round} × ${n} has one ${n} too many. So subtract ${n}, not 1.`],
    [[first, start, `${c(all)} + ${n} = ${c(all + n)}`, `The answer is ${c(all + n)}.`], 2, `${less} is less than ${round}. So ${n} is subtracted, not added.`],
    [[first, `${c(round * 10)} × ${n} = ${c(all * 10)}`, `${c(all * 10)} − ${n} = ${c(all * 10 - n)}`, `The answer is ${c(all * 10 - n)}.`], 1, `${less} is one less than ${round}. So start with ${round} × ${n}, and that is ${c(all)}.`],
  ]);
  return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how, steps };
}

const quarterHow = (n: number) => `${n} ÷ 4 = ${n / 4}, and ${n / 4} × 100 = ${c(25 * n)}.`;
const quarterSteps = (n: number): Stop[] => [
  { say: `25 is a quarter of 100. So take a quarter of ${n}: divide it by 4.`, line: `${n} ÷ 4 = <b>${n / 4}</b>` },
  { say: 'Then multiply by 100.', line: `${n / 4} × 100 = <b>${c(25 * n)}</b>` },
];
const quarterSlips = (n: number): [number, string][] => [[100 * n, `That is 100 × ${n}. 25 is a quarter of 100, so divide ${n} by 4 first.`], [50 * n, `That is 50 × ${n}. Divide ${n} by 4, not by 2.`], [n / 4, `That is a quarter of ${n}. Now multiply it by 100.`], [10 * n / 4, `Multiply ${n / 4} by 100, not by 10.`]];

// ---- Fractions

/** Bars of the same length, cut into equal parts. The blue parts come first, then the orange ones. */
const strips = (...rows: [parts: number, blue: number, orange?: number][]) => drawing(58 * rows.length + 4,
  rows.map(([n, blue, orange = 0], k) => `${rows.length > 1 ? `Bar ${k + 1}` : 'A bar'}: ${n} equal parts, ${blue ? `${blue} blue` : 'none filled'}${orange ? ` and ${orange} orange` : ''}.`).join(' '),
  rows.map(([n, blue, orange = 0], k) => bar(8 + 58 * k, n, blue + orange, { k: 'k2' }) + (blue ? bar(8 + 58 * k, blue, blue, { w: 280 * blue / n, k: 'k1 hi' }) : '')).join(''));
/** The top of a fraction that is less than 1 and in lowest terms. */
const topOf = (bottom: number) => find(() => rnd(1, bottom - 1), t => gcd(t, bottom) === 1);

/** a/b + e/d, where only b × d works as the new bottom. */
function twoParts(bottoms = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]]) {
  const [b, d] = shuffle(pick(bottoms)), a = topOf(b), e = topOf(d), D = b * d;
  return { a, b, e, d, D, one: F(a, b), two: F(e, d), n: a * d + e * b };
}
type TwoParts = ReturnType<typeof twoParts>;
const addSteps = ({ a, b, e, d, D, one, two, n }: TwoParts): Stop[] => [
  { say: `The pieces have different sizes. Find a bottom that works for both: multiply ${b} and ${d}.`, line: `${b} × ${d} = <b>${D}</b>` },
  { say: `Start with ${one}. Multiply its top and its bottom by ${d}.`, line: `<u>${one}</u> + ${two}` },
  { say: `${one} is the same as ${F(a * d, D)}. Now multiply the top and the bottom of ${two} by ${b}.`, line: `= <b>${F(a * d, D)}</b> + <u>${two}</u>` },
  { say: `${two} is the same as ${F(e * b, D)}. Now all the pieces have the same size.`, line: `= <u>${F(a * d, D)} + <b>${F(e * b, D)}</b></u>` },
  { say: `Add only the tops. ${a * d} + ${e * b} is ${n}. The bottom stays ${D}.`, line: `= <b>${F(n, D)}</b>` },
];
/** Everything but the question. */
function addAnswer(t: TwoParts) {
  const { a, b, e, d, D, one, two, n } = t;
  return {
    a: n / D, show: F(n, D), frac: 1, how: `${one} = ${F(a * d, D)} and ${two} = ${F(e * b, D)}. Add the tops: ${F(a * d, D)} + ${F(e * b, D)} = ${F(n, D)}.`, tip: `${b} × ${d} = ${D}, so give both fractions the bottom ${D}.`,
    miss: slips(n / D, [[(a + e) / (b + d), `The pieces have different sizes, so you can’t add them yet. Give both fractions the bottom ${D} first.`], [(a + e) / D, `When the bottom becomes ${D}, the tops change too. ${one} is ${F(a * d, D)}.`]]), steps: addSteps(t),
  } satisfies Omit<NumberProblem, 'q'>;
}

/** Two fractions that are close. max: how close. */
function closeTwo() {
  const { a, b, p, q } = find(() => { const b = rnd(4, 12), q = rnd(4, 12); return { a: rnd(2, b - 1), b, p: rnd(2, q - 1), q }; }, ({ a, b, p, q }) => b !== q && a * q !== p * b && Math.abs(a / b - p / q) < .12);
  const first = a * q > p * b;
  return { a, b, p, q, one: F(a, b), two: F(p, q), over1: a * q, over2: p * b, first, big: first ? F(a, b) : F(p, q), small: first ? F(p, q) : F(a, b) };
}
type CloseTwo = ReturnType<typeof closeTwo>;
const crossSteps = ({ a, b, p, q, one, two, over1, over2, big }: CloseTwo): Stop[] => [
  { say: `Multiply the top of ${one} by the other bottom. Write the answer above ${one}.`, line: `${a} × ${q} = <b>${over1}</b>` },
  { say: `Then multiply the top of ${two} by the bottom of ${one}. Write the answer above ${two}.`, line: `${p} × ${b} = <b>${over2}</b>` },
  { say: `${Math.max(over1, over2)} is bigger than ${Math.min(over1, over2)}. The bigger number is above ${big}, so ${big} is bigger.`, line: `${one} ${over1 > over2 ? '&gt;' : '&lt;'} ${two}` },
];
const crossHow = ({ a, b, p, q, one, two, over1, over2, big }: CloseTwo) => `${a} × ${q} = ${over1} goes above ${one}, and ${p} × ${b} = ${over2} goes above ${two}. ${Math.max(over1, over2)} is bigger, so ${big} is bigger.`;
function whichIsBigger(t: CloseTwo, q: string): ChoiceProblem {
  const { a, b, p, q: d, first, over1, over2, small } = t, [L, M] = [`${a}/${b}`, `${p}/${d}`];
  return { q, a: first ? L : M, choices: [L, M], no: { [first ? M : L]: `The number above ${small} is ${Math.min(over1, over2)}. The number above the other one is ${Math.max(over1, over2)}, and that is bigger.` }, how: crossHow(t), steps: crossSteps(t) };
}

/** p/q and the same fraction with k times as many parts. */
function sameAmount(ks = [2, 6]) { const q = rnd(2, 8), p = topOf(q), k = rnd(ks[0], ks[1]); return { p, q, k, P: p * k, Q: q * k }; }

/** w and p/q as one fraction. */
function mixedNumber(whole = [1, 6], bottoms = [2, 3, 4, 5, 6, 7, 8]) { const w = rnd(whole[0], whole[1]), q = pick(bottoms), p = topOf(q); return { w, p, q, n: w * q + p }; }
type MixedNumber = ReturnType<typeof mixedNumber>;
const mixedSteps = ({ w, p, q, n }: MixedNumber, part = 'parts'): Stop[] => [
  { say: `Every whole has ${q} ${part}. There ${w > 1 ? `are ${w} wholes` : 'is 1 whole'}.`, line: `${w} × ${q} = <b>${w * q}</b>` },
  { say: `Add the ${p} more.`, line: `${w * q} + ${p} = <b>${n}</b>` },
];
const mixedSlips = ({ w, p, q, n }: MixedNumber) => slips(n, [[w * q, `That is only the ${w > 1 ? `${w} wholes` : 'whole'}. Add the ${p} on top too.`], [w + p, `Every whole has ${q} parts. Multiply ${w} by ${q} first.`], [w * p + q, `Multiply ${w} by the bottom, ${q}. Then add the top, ${p}.`], [w * q * p, `Add the ${p} at the end. Do not multiply by it.`]]);
/** n/q as a mixed number. */
const unmixSteps = ({ w, p, q, n }: MixedNumber): Stop[] => [
  { say: `${q} parts make one whole. How many times does ${q} go into ${n}? It goes ${w > 1 ? `${w} times` : 'once'}.`, line: `${w} × ${q} = <b>${w * q}</b>` },
  { say: 'See how many parts are left.', line: `${n} − ${w * q} = <b>${p}</b>` },
  { say: `So ${F(n, q)} is ${w} and ${F(p, q)}.`, line: `${F(n, q)} = <b>${w}${F(p, q)}</b>` },
];

/** p/q + s/q */
function samePieces(bottoms = [5, 7, 9, 11]) { const q = pick(bottoms), p = rnd(1, q - 2), s = rnd(1, q - 1 - p); return { p, s, q, sum: p + s }; }
type SamePieces = ReturnType<typeof samePieces>;
const sameSteps = ({ p, s, q, sum }: SamePieces): Stop[] => [
  { say: 'The bottoms are the same. So all the pieces have the same size.', line: `<u>${F(p, q)} + ${F(s, q)}</u>` },
  { say: `Keep the bottom, ${q}. Put the tops together.`, line: `= <b>${F(`<u>${p} + ${s}</u>`, q)}</b>` },
  { say: `${p} + ${s} is ${sum}.`, line: `= ${F(`<b>${sum}</b>`, q)}` },
];
/** The whole answer, and not only its top. */
const sameAnswer = (t: SamePieces) => ({
  a: t.sum / t.q, show: F(t.sum, t.q), frac: 1, miss: slips(t.sum / t.q, [[t.sum / (2 * t.q), `The bottom stays ${t.q}. The pieces do not get smaller when you put them together.`], [t.p * t.s / t.q, 'Add the tops. Do not multiply them.']]),
  tip: `All the pieces are ${F(1, t.q)}. How many of them are there?`, how: `${t.p} + ${t.s} = ${t.sum}, and the bottom stays ${t.q}. So it is ${F(t.sum, t.q)}.`, steps: sameSteps(t),
} satisfies Omit<NumberProblem, 'q'>);

/** p/q of a number. one: how much 1/q of it is. */
function partOf(ones = [2, 9]) { const q = rnd(3, 8), p = find(() => topOf(q), top => top > 1), one = rnd(ones[0], ones[1]); return { p, q, one, whole: q * one, part: p * one }; }
type PartOf = ReturnType<typeof partOf>;
const partSteps = ({ p, q, one, whole, part }: PartOf): Stop[] => [
  { say: `The bottom says how many equal parts there are: ${q}. Find one part.`, line: `${whole} ÷ ${q} = <b>${one}</b>` },
  { say: `The top says how many parts to take: ${p}.`, line: `${one} × ${p} = <b>${part}</b>` },
];
/** Everything but the question. */
const partAnswer = (t: PartOf) => ({
  a: t.part, miss: slips(t.part, [[t.one, `That is ${F(1, t.q)} of ${t.whole}. You need ${t.p} of those.`], [t.whole - t.part, 'That is the part that is left. The question asks for the other part.'], [t.whole / t.p * t.q, `Divide by the bottom, ${t.q}. Then multiply by the top, ${t.p}.`]]),
  tip: `First cut ${t.whole} into ${t.q} equal parts: ${t.whole} ÷ ${t.q}.`, how: `${t.whole} ÷ ${t.q} = ${t.one}, and ${t.one} × ${t.p} = ${t.part}.`, steps: partSteps(t),
} satisfies Omit<NumberProblem, 'q'>);
/** A bar in equal parts, with a number for all of it and one for the blue part. */
const partFigure = ({ p, q }: PartOf, whole: string, part: string) => drawing(140, `A bar cut into ${q} equal parts, ${p} of them blue. The whole bar is ${whole === '?' ? 'an unknown number' : whole}. The blue part is ${part === '?' ? 'an unknown number' : part}.`,
  line('M20 40v-7H300v7', 'w0') + say(160, 24, whole, whole === '?' ? 't2' : '') + bar(46, q, p, { k: 'k1 hi' }) + line(`M20 98v7H${px(20 + 280 * p / q)}v-7`, 'w0') + say(20 + 140 * p / q, 130, part, part === '?' ? 't2' : ''));

/** p/q × t/s, already in lowest terms. */
function partOfPart(most = 7) {
  const { p, q, t, s } = find(() => { const q = rnd(3, most), s = rnd(3, most); return { p: rnd(2, q - 1), q, t: rnd(2, s - 1), s }; }, ({ p, q, t, s }) => gcd(p * t, q * s) === 1);
  return { p, q, t, s, top: p * t, bottom: q * s, one: F(p, q), two: F(t, s) };
}
type PartOfPart = ReturnType<typeof partOfPart>;
const timesSteps = ({ p, q, t, s, top, bottom, one, two }: PartOfPart): Stop[] => [
  { say: 'Multiply the tops, and multiply the bottoms.', line: `<u>${one} × ${two}</u>` },
  { say: `Start with the tops: ${p} × ${t}.`, line: `= <b>${F(`<u>${p} × ${t}</u>`, `${q} × ${s}`)}</b>` },
  { say: `${p} × ${t} is ${top}. Now the bottoms: ${q} × ${s}.`, line: `= ${F(`<b>${top}</b>`, `<u>${q} × ${s}</u>`)}` },
  { say: `${q} × ${s} is ${bottom}. So the answer is ${F(top, bottom)}.`, line: `= ${F(top, `<b>${bottom}</b>`)}` },
];
/** Everything but the question. */
const timesAnswer = (z: PartOfPart) => ({
  ...fr(z.top, z.bottom), miss: slips(z.top / z.bottom, [[(z.p + z.t) / (z.q + z.s), 'Multiply the tops and the bottoms. Do not add them.'], [z.p * z.s / (z.q * z.t), 'You multiplied a top by a bottom. Multiply top by top and bottom by bottom.'], [z.q * z.t / (z.p * z.s), 'You multiplied a top by a bottom. Multiply top by top and bottom by bottom.'], [z.top, `That is the top. Multiply the bottoms too: ${z.q} × ${z.s}.`]]),
  how: `Tops: ${z.p} × ${z.t} = ${z.top}. Bottoms: ${z.q} × ${z.s} = ${z.bottom}. So it is ${F(z.top, z.bottom)}.`, tip: `Multiply the tops first: ${z.p} × ${z.t}.`, steps: timesSteps(z),
} satisfies Omit<NumberProblem, 'q'>);
/** A rectangle q wide and s high. p columns are colored, and the first t rows of them are orange. */
function partOfPartFigure({ p, q, t, s }: PartOfPart) {
  const u = Math.min(36, 120 / s), x = 160 - q * u / 2;
  return drawing(s * u + 16, `A rectangle cut into ${q} columns and ${s} rows. ${p} columns are colored. In them, the first ${t} rows are orange and the others are blue.`,
    grid(x, 8, q, s, u, 'k0') + grid(x, 8, p, s, u, 'k1') + grid(x, 8, p, t, u, 'k2'));
}

/** Things to share: what they are, one of them, who gets a part, and how many there are of each. */
const SHARES = [
  { ask: (p: number, s: number) => `${p} sandwiches are shared equally by ${s} people. How many sandwiches does each person get?`, thing: 'sandwiches', single: 'sandwich' },
  { ask: (p: number, s: number) => `${p} pizzas are shared equally by ${s} friends. How much pizza does each friend get?`, thing: 'pizzas', single: 'pizza' },
  { ask: (p: number, s: number) => `${p} liters of juice fill ${s} bottles equally. How many liters are in each bottle?`, thing: 'liters', single: 'liter' },
  { ask: (p: number, s: number) => `A ribbon is ${p} meters long. It is cut into ${s} equal pieces. How many meters long is each piece?`, thing: 'meters', single: 'meter' },
];
/** p things for s, in lowest terms. */
const sharing = (most = 9) => find(() => ({ p: rnd(2, most), s: rnd(3, 9) }), ({ p, s }) => gcd(p, s) === 1);

// ---- Volume, angles and units

const boxSteps = (a: number, b: number, h: number, unit = 'cubes'): Stop[] => [
  { say: `The base is ${a} by ${b}. Its area tells how many cubes fit in one layer.`, line: `${a} × ${b} = <b>${a * b}</b>` },
  { say: `There are ${h} layers. So ${a * b * h} ${unit} fit in it.`, line: `${a * b} × ${h} = <b>${a * b * h}</b>` },
];
/** Everything but the question. */
const boxAnswer = (a: number, b: number, h: number) => ({
  a: a * b * h, tip: `First find the area of the base: ${a} × ${b}.`, how: `One layer holds ${a} × ${b} = ${a * b} cubes. There are ${h} layers: ${a * b} × ${h} = ${a * b * h}.`,
  miss: slips(a * b * h, [[a * b, `That is only one layer. There are ${h} layers.`], [2 * (a * b + a * h + b * h), 'That is the area of all six faces. The volume is what fits inside.'], [a + b + h, 'Multiply the three numbers. Do not add them.'], [a * b + h, `There are ${h} layers of ${a * b}. Multiply, do not add.`]]),
  steps: boxSteps(a, b, h),
} satisfies Omit<NumberProblem, 'q'>);

const TURNS = [[90, 'a right angle'], [180, 'a straight line'], [360, 'a full turn']] as const;
/** What is left of a right angle, a straight line or a full turn when the known angles are taken away. */
function restOf([size, name]: typeof TURNS[number], known: number[]) {
  const sum = known.reduce((s, k) => s + k, 0), a = size - sum, all = known.map(k => `${k}°`).join(' + ');
  return {
    a, unit: '°', miss: [...TURNS.filter(([z]) => z !== size && z > sum).map(([z, other]): [number, string] => [z - sum, `That is what is missing from ${z}°, ${other}. Here you need ${name}: ${size}°.`]), ...known.length > 1 ? [[size - known[0], `Take away the ${known[1]}° too.`]] satisfies [number, string][] : []],
    tip: `How many degrees does ${name} have?`, how: `${name[0].toUpperCase()}${name.slice(1)} is ${size}°. ${known.length > 1 ? `${all} = ${sum}°, and ` : ''}${size}° − ${sum}° = ${a}°.`,
    steps: [
      ...known.length > 1 ? [{ say: 'Add the angles that you know.', line: `${all} = <b>${sum}°</b>` }] : [],
      { say: `Together they make ${name}. That is ${size}°.`, line: `${sum}° + ? = ${size}°` },
      { say: 'So take away what you know.', line: `${size}° − ${sum}° = <b>${a}°</b>` },
    ],
  } satisfies Omit<NumberProblem, 'q'>;
}
/** Angles around a point. The first one starts on the right, and each label goes in its angle. */
function around(...angles: [size: number, label: string][]) {
  let at = 0;
  return drawing(196, `Angles that make a full turn together. ${angles.map(([, label], k) => `Angle ${k + 1}: ${label === '?' ? 'unknown' : label}.`).join(' ')}`, line('M160 98H252', 'w0') + angles.map(([size, label], k) => {
    const start = at; at += size;
    const [ex, ey] = polar(160, 98, 92, at), [lx, ly] = polar(160, 98, size < 60 ? 74 : 58, start + size / 2);
    return line(`M160 98L${px(ex)} ${px(ey)}`, 'w0') + arc(160, 98, 26 + 6 * k, start, at, k % 2 ? 'w2' : 'w1') + say(lx, ly + 6, label, label === '?' ? 't2' : '');
  }).join(''));
}
/** A clock. The minute hand goes from 12 to `hour`. */
function clock(hour: number) {
  const [x, y] = polar(160, 90, 52, 90 - 30 * hour);
  return drawing(180, `A clock. The minute hand moves from 12 to ${hour}.`, '<circle cx="160" cy="90" r="82" class="k0"/>' + each(12, k => { const [tx, ty] = polar(160, 90, 67, 60 - 30 * k); return say(tx, ty + 5, k + 1, 'sm'); })
    + arc(160, 90, 28, 90 - 30 * hour, 90, 'w2') + line('M160 90V38', 'w0 dash') + line(`M160 90L${px(x)} ${px(y)}`, 'w1') + dot(160, 90, 'ink', 4));
}

/** A big unit and a small one. per: how many small ones make a big one. not: a number that people mix it up with. */
interface Unit { big: string; small: string; per: number; most: number; not: [per: number, why: string]; best: string; off: () => number }
const KILOS: Unit[] = [
  { big: 'kilometer', small: 'meter', per: 1000, most: 12, not: [100, 'Kilo means 1,000, not 100.'], best: 'longest', off: () => 50 * rnd(1, 9) },
  { big: 'kilogram', small: 'gram', per: 1000, most: 12, not: [100, 'Kilo means 1,000, not 100.'], best: 'heaviest', off: () => 50 * rnd(1, 9) },
];
const POUND: Unit = { big: 'pound', small: 'ounce', per: 16, most: 6, not: [4, '4 is for the cups in a quart. A pound has 16 ounces.'], best: 'heaviest', off: () => rnd(1, 9) };
const QUART: Unit = { big: 'quart', small: 'cup', per: 4, most: 9, not: [16, '16 is for the ounces in a pound. A quart has 4 cups.'], best: 'most', off: () => rnd(1, 3) };
const oneBig = ({ big, small, per }: Unit): Stop => ({ say: `Start with 1 ${big}. It is ${c(per)} ${small}s.`, line: `1 ${big} = <b>${c(per)}</b> ${small}s` });
const toSmallSteps = (u: Unit, k: number): Stop[] => [oneBig(u), { say: `There are ${k} ${u.big}s. So multiply by ${k}. That is ${plural(k * u.per, u.small)}.`, line: `${k} × ${c(u.per)} = <b>${c(k * u.per)}</b>` }];
const toBigSteps = (u: Unit, k: number): Stop[] => [oneBig(u), { say: `How many times does ${c(u.per)} go into ${c(k * u.per)}? Divide. That is ${plural(k, u.big)}.`, line: `${c(k * u.per)} ÷ ${c(u.per)} = <b>${c(k)}</b>` }];
function toSmall(u: Unit): NumberProblem {
  const k = rnd(2, u.most), a = k * u.per;
  return { q: `How many ${u.small}s are in ${k} ${u.big}s?`, a, miss: slips(a, [[k * u.not[0], u.not[1]], [k + u.per, `Each ${u.big} has ${c(u.per)} ${u.small}s. So multiply.`]]), how: `${k} × ${c(u.per)} = ${c(a)}.`, tip: `1 ${u.big} is ${c(u.per)} ${u.small}s. You have ${k} of them.`, steps: toSmallSteps(u, k) };
}
function toBig(u: Unit): NumberProblem {
  const k = rnd(2, u.most), n = k * u.per;
  return { q: `How many ${u.big}s are ${c(n)} ${u.small}s?`, a: k, miss: slips(k, [[n * u.per, `One ${u.big} is much more than one ${u.small}. So there are fewer of them. Divide.`], [n / u.not[0], u.not[1]], [n - u.per, `You took away 1 ${u.big}. How many are there in all?`]]), how: `${c(n)} ÷ ${c(u.per)} = ${k}.`, tip: `1 ${u.big} is ${c(u.per)} ${u.small}s. How many times does that go into ${c(n)}?`, steps: toBigSteps(u, k) };
}
/** The biggest of three amounts. Two of them are in the small unit. */
function whichIsMost(u: Unit): ChoiceProblem {
  const k = rnd(2, u.most), n = k * u.per, high = pick([true, false]), less = n - u.off(), big = `${k} ${u.big}s`, right = high ? `${c(n + u.off())} ${u.small}s` : big, other = high ? big : `${plural(k - 1, u.big)}`;
  const no = { [`${c(less)} ${u.small}s`]: `${big} is ${c(n)} ${u.small}s. That is more than ${c(less)}.`, [other]: high ? `${big} is ${c(n)} ${u.small}s. One of the others is more than that.` : `${big} is more than ${other}.` };
  return { q: `Which is the ${u.best}?`, ...one(right, Object.keys(no)), no, how: `${big} is ${k} × ${c(u.per)} = ${c(n)} ${u.small}s. So the ${u.best} is ${right}.`, steps: [oneBig(u), { say: `Turn ${big} into ${u.small}s. Then you can compare. The ${u.best} is ${right}.`, line: `${k} × ${c(u.per)} = <b>${c(n)}</b>` }] };
}
function wrongUnit(u: Unit): MistakeProblem {
  const k = rnd(2, u.most), n = k * u.per, [low, why] = u.not, down = `How many ${u.small}s are in ${k} ${u.big}s?`, up = `How many ${u.big}s are ${c(n)} ${u.small}s?`, fact = `1 ${u.big} is ${c(u.per)} ${u.small}s.`, back = pick([true, false]);
  const [lines, a, says] = back
    ? [[up, fact, `${c(n)} × ${c(u.per)} = ${c(n * u.per)}`, `So it is ${c(n * u.per)} ${u.big}s.`], 2, `One ${u.big} is more than one ${u.small}. So there are fewer ${u.big}s, and you divide.`] satisfies Work
    : pick<Work>([
      [[down, `1 ${u.big} is ${low} ${u.small}s.`, `${k} × ${low} = ${c(k * low)}`, `So it is ${c(k * low)} ${u.small}s.`], 1, why],
      [[down, fact, `${c(u.per)} + ${k} = ${c(u.per + k)}`, `So it is ${c(u.per + k)} ${u.small}s.`], 2, `Each ${u.big} has ${c(u.per)} ${u.small}s, and there are ${k} of them. So multiply: ${k} × ${c(u.per)}.`],
    ]);
  return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why: says, how: back ? `${c(n)} ÷ ${c(u.per)} = ${k}.` : `${k} × ${c(u.per)} = ${c(n)}.`, steps: (back ? toBigSteps : toSmallSteps)(u, k) };
}

// ---- Decimals and points

/** A number with all its decimal places. c() stops after three. */
const dec = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 6 });
/** "2 zeros" */
const zeros = (z: number) => plural(z, 'zero'), places = (z: number) => plural(z, 'place');
/** x times or divided by 10, z times in a row. */
function moveSteps(x: number, z: number, times: boolean, start = ''): Stop[] {
  const sign = times ? '×' : '÷', at = (k: number) => +(times ? x * 10 ** k : x / 10 ** k).toFixed(6);
  return Array.from({ length: z }, (_, k): Stop => ({
    say: k ? `${k + 1 < z ? 'Once more' : 'And once more'}. That is ${zeros(k + 1)}, and the point has moved ${places(k + 1)}.` : `${start}${c(10 ** z)} has ${zeros(z)}. Do ${sign} 10 for each zero. The point moves 1 place ${times ? 'right' : 'left'}.`,
    line: `${dec(at(k))} ${sign} 10 = <b>${dec(at(k + 1))}</b>`,
  }));
}
/** A number with a point in it, and 10, 100 or 1,000 to multiply or divide it by. */
function moved(most = 3) {
  const z = rnd(1, most), p = 10 ** z, x = find(() => rnd(12, 98), n => n % 10 > 0) / 10, times = pick([true, false]), sign = times ? '×' : '÷', side = times ? 'right' : 'left', back = times ? 'left' : 'right';
  return { z, p, x, times, sign, side, back, sum: `${x} ${sign} ${c(p)}`, right: +(times ? x * p : x / p).toFixed(6), wrong: +(times ? x / p : x * p).toFixed(6) };
}

/** Two short decimals: the digits p and q, and how many decimal places each one has. */
function shortDecimals(second = [1, 2]) {
  const { p, q } = find(() => ({ p: rnd(2, 9), q: rnd(2, 9) }), ({ p, q }) => p * q % 10 > 0), i1 = 1, i2 = pick(second), all = i1 + i2, A = +(p / 10 ** i1).toFixed(3), B = +(q / 10 ** i2).toFixed(3);
  return { p, q, i1, i2, all, A, B, digits: p * q, right: +(p * q / 10 ** all).toFixed(6) };
}
type ShortDecimals = ReturnType<typeof shortDecimals>;
const pointHow = ({ p, q, i2, all, A, B, right }: ShortDecimals) => `${p} × ${q} = ${p * q}. ${A} has 1 decimal place and ${B} has ${i2}, so the answer has ${all}: ${right}.`;
const pointSteps = ({ p, q, i1, i2, all, A, B, right }: ShortDecimals): Stop[] => [
  { say: 'Leave out the points, and multiply.', line: `${p} × ${q} = <b>${p * q}</b>` },
  { say: `Count the decimal places. ${A} has ${i1}, and ${B} has ${i2}.`, line: `${i1} + ${i2} = <b>${all}</b>` },
  { say: `So ${p * q} gets ${plural(all, 'decimal place')}.`, line: `${A} × ${B} = <b>${right}</b>` },
];
const pointSlips = ({ digits: d, all, i2, right }: ShortDecimals) => slips(right, [[d, 'That is without the points. Now count the decimal places in both numbers.'], [+(d / 10 ** (all - 1)).toFixed(6), `That has ${plural(all - 1, 'decimal place')}. Count the places in both numbers: 1 and ${i2}.`], [+(d / 10 ** (all + 1)).toFixed(6), `That has ${all + 1} decimal places. The two numbers have ${all} together.`]]);

/** The part of the coordinate plane that is right of 0 and above 0. The numbers go to 8. */
function corner(points: [x: number, y: number, name: string][]) {
  const at = (x: number, y: number): [number, number] => [70 + 23 * x, 210 - 23 * y];
  return drawing(244, `A coordinate plane from 0 to 8. ${points.map(([x, y, name]) => `${name} is ${x} right and ${y} up.`).join(' ')}`,
    grid(70, 26, 8, 8, 23, 'none') + line('M70 26H254V210', 'thin') + line('M70 210H272M70 210V8', 'w0') + each(9, k => say(at(k, 0)[0], 229, k, 'sm mute')) + each(8, k => say(60, at(0, k + 1)[1] + 5, k + 1, 'sm mute end')) + say(284, 215, '<tspan class="v">x</tspan>') + say(84, 14, '<tspan class="v">y</tspan>')
    + points.map(([x, y, name]) => { const [px0, py] = at(x, y); return dot(px0, py, 'dot2', 6) + say(px0 + 10, py - 8, name, 'halo st'); }).join(''));
}
/** A point with two different numbers. */
const spot = (low = 1) => find(() => ({ p: rnd(low, 8), q: rnd(low, 8) }), ({ p, q }) => p !== q);
const walkTo = (p: number, q: number): Stop[] => [
  { say: `First go across: ${p} to the right. That is the ${x}-coordinate.`, line: `(<b>${p}</b>, ?)` },
  { say: `Then go up: ${q}. That is the ${y}-coordinate.`, line: `(${p}, <b>${q}</b>)` },
];

export const GRADE45: Record<string, Make[]> = {
  div10: [
    () => whichOne(TEN),
    () => whichAll(TEN),
    () => {
      const x = find(large, x => x % 10 > 0);
      return leftOver(TEN, x, `A shop packs ${c(x)} pencils in boxes of 10. How many pencils are left over?`, 'boxes', `10 goes into every ten. Which part of ${c(x)} is not full tens?`);
    },
    () => pick([
      () => { const x = 1000 * rnd(1, 9) + 10 * rnd(1, 9) + rnd(1, 9); return wrongTest(TEN, x, [['There is a 0 in it, so it passes the test.', yes(x, 10)], 1, `The 0 has to be the last digit. Here the last digit is ${x % 10}.`]); },
      () => { const x = 10 * rnd(11, 990) + 5; return wrongTest(TEN, x, [['It ends in 5, so 5 goes into it.', 'Then 10 goes into it too.', yes(x, 10)], 2, 'The full tens leave 5 over. For 10, the last digit has to be 0.']); },
      () => { const x = find(large, x => (x % 10 === 0) !== (dsum(x) % 10 === 0)); return wrongTest(TEN, x, summed(TEN, x)); },
    ])(),
    () => whichOne(TEN, TEN.story),
  ],
  div5: [
    () => whichOne(FIVE),
    () => whichAll(FIVE),
    () => {
      const x = find(large, x => x % 5 > 0);
      return leftOver(FIVE, x, `A farm packs ${c(x)} melons in crates of 5. How many melons are left over?`, 'crates', `5 goes into every ten. Which part of ${c(x)} is not full tens?`);
    },
    () => pick([
      () => { const x = 10 * rnd(11, 990); return wrongTest(FIVE, x, [['It ends in 0.', '0 is not 5, so it fails the test.', no(x, 5)], 2, '0 is fine too. A number that ends in 0 or 5 is divisible by 5.']); },
      () => { const x = 1000 * pick([5, rnd(1, 9)]) + 500 + 10 * rnd(1, 9) + pick([1, 2, 3, 4, 6, 7, 8, 9]); return wrongTest(FIVE, x, [['There is a 5 in it, so it passes the test.', yes(x, 5)], 1, `The 5 has to be the last digit. Here the last digit is ${x % 10}.`]); },
      () => { const x = find(large, x => (x % 5 === 0) !== (dsum(x) % 5 === 0)); return wrongTest(FIVE, x, summed(FIVE, x)); },
    ])(),
    () => whichOne(FIVE, FIVE.story),
  ],
  div2: [
    () => whichOne(TWO),
    () => whichAll(TWO),
    () => pick([
      () => {
        const x = find(large, x => x > 1000 && (x - Math.floor(x / 1000)) % 2 !== 0), first = Math.floor(x / 1000);
        return wrongTest(TWO, x, [[`The first digit decides. ${parity(first)}.`, (first % 2 ? no : yes)(x, 2)], 1, `The last digit decides, not the first one. ${parity(x % 10)}.`]);
      },
      () => { const x = 10 * rnd(11, 990); return wrongTest(TWO, x, [['It ends in 0.', '0 is not even, so it fails the test.', no(x, 2)], 2, '0 is even. The last digit can be 0, 2, 4, 6 or 8.']); },
      () => { const x = find(large, x => (x - dsum(x)) % 2 !== 0); return wrongTest(TWO, x, summed(TWO, x)); },
    ])(),
    () => whichOne(TWO, TWO.story),
  ],
  div3: [
    () => whichOne(THREE),
    () => whichAll(THREE),
    () => gap({ before: rnd(1, 9), after: rnd(0, 9), n: 3, big: pick([true, false]) }),
    () => wrongSum(THREE),
    () => whichOne(THREE, THREE.story),
  ],
  div9: [
    () => whichOne(NINE),
    () => whichAll(NINE),
    () => {
      const [before, after] = find(() => [rnd(1, 9), rnd(0, 9)], ([before, after]) => (before + after) % 9 > 0), sum = before + after, next = sum > 9 ? 18 : 9, a = next - sum;
      return {
        q: `The number ${before}?${after} is divisible by 9. What is the missing digit?`, a,
        miss: DIGITS.filter(d => d !== a).map(d => [d, `Then the digits add up to ${sum + d}. That is not a multiple of 9.`]),
        tip: `First add the digits that you know: ${before} + ${after}.`, how: `${before} + ${after} = ${sum}. The next multiple of 9 is ${next}, and ${next} − ${sum} = ${a}.`,
        steps: [
          { say: 'Add the digits that you know.', line: `${before} + ${after} = <b>${sum}</b>` },
          { say: `The whole sum has to be a multiple of 9. The next one is ${next}.`, line: `${sum} + ? = ${next}` },
          { say: `How much is missing? It is ${a}, so the number is ${before}${a}${after}.`, line: `${next} − ${sum} = <b>${a}</b>` },
        ],
      };
    },
    () => wrongSum(NINE),
    () => whichOne(NINE, NINE.story),
  ],
  div4: [
    () => whichOne(FOUR),
    () => whichAll(FOUR),
    () => {
      const x = find(large, x => x % 4 > 0 && x % 100 > 9);
      return leftOver(FOUR, x, `A farm packs ${c(x)} plants in trays of 4. How many plants are left over?`, 'trays', '4 goes into every hundred. So look only at the last two digits.');
    },
    () => {
      const x = find(large, x => x % 4 > 0 && x % 100 > 9 && x % 2 === 0), end = x % 100, times = Math.floor(end / 4), last = x % 10;
      return wrongTest(FOUR, x, pick<Work>([
        ...last && last % 4 === 0 ? [[[`The last digit decides. It is ${last}.`, `4 goes into ${last}.`, yes(x, 4)], 1, `For 4, the last two digits count. They make ${end}, and ${end} ÷ 4 has 2 left over.`] satisfies Work] : [],
        [[`It ends in ${last}, so it is even.`, 'Then 4 goes into it.', yes(x, 4)], 2, `Even is the test for 2. For 4, the last two digits count. They make ${end}, and ${end} ÷ 4 has 2 left over.`],
        [[`The last two digits make ${end}.`, `${end} ÷ 4 = ${times}, with nothing left over.`, yes(x, 4)], 2, `${times} × 4 is ${4 * times}, not ${end}. So 2 are left over.`],
      ]));
    },
    () => whichOne(FOUR, FOUR.story),
  ],
  div6: [
    () => whichOne(SIX),
    () => whichAll(SIX),
    () => gap({ before: rnd(11, 99), n: 6, big: pick([true, false]) }),
    () => pick([
      () => { const x = 2 * find(() => rnd(60, 4900), h => h % 3 > 0); return wrongTest(SIX, x, [[`${c(x)} is even, so 2 goes into it.`, 'Then 6 goes into it too.', yes(x, 6)], 2, `There is a second test. The digits have to add up to a multiple of 3, and ${digits(x).join(' + ')} = ${dsum(x)}.`]); },
      () => { const x = 6 * rnd(20, 1600) + 3; return wrongTest(SIX, x, [[`The digits add up to ${dsum(x)}.`, `${dsum(x)} is a multiple of 3, so 3 goes into it.`, 'Then 6 goes into it too.', yes(x, 6)], 3, `There is a second test. The number has to be even, and it ends in ${x % 10}.`]); },
      () => { const x = 10 * find(() => rnd(11, 990), t => (10 * t + 6) % 6 > 0) + 6; return wrongTest(SIX, x, [['The last digit decides. It is 6.', '6 goes into 6.', yes(x, 6)], 1, `For 6, do two tests. The number is even, but its digits add up to ${dsum(x)}. That is not a multiple of 3.`]); },
    ])(),
    () => whichOne(SIX, SIX.story),
  ],
  x11: [
    () => {
      const a = rnd(2, 9), b = rnd(1, 9), n = 10 * a + b;
      return { q: `11 × ${n} = ?`, a: 11 * n, how: elevenHow(a, b), tip: `First add the two digits: ${a} + ${b}.`, miss: elevenSlips(a, b), steps: elevenSteps(a, b) };
    },
    () => {
      const [a, b] = find(() => [rnd(1, 8), rnd(1, 8)], ([a, b]) => a + b < 10), n = 10 * a + b;
      return {
        q: `11 × ? = ${11 * n}. What is the missing number?`, a: n,
        miss: slips(n, [[10 * b + a, `Those are the right digits, but in the wrong order. ${11 * n} starts with ${a}.`], [11 * n - 11, `Divide by 11, do not subtract it. Look at the first and the last digit of ${11 * n}.`]]),
        tip: `The last digit of ${11 * n} is the last digit of the missing number. What is its first digit?`, how: `${11 * n} starts with ${a} and ends in ${b}. The ${a + b} in the middle is ${a} + ${b}. So the number is ${n}.`,
        steps: [
          { say: `Look at the first and the last digit. They are the digits of the missing number.`, line: `<b>${a}</b>${a + b}<b>${b}</b>` },
          { say: 'Check the digit in the middle. It has to be their sum, and it is.', line: `${a} + ${b} = <b>${a + b}</b>` },
          { say: `So the missing number is ${n}.`, line: `11 × <b>${n}</b> = ${11 * n}` },
        ],
      };
    },
    () => {
      const carry = pick([true, true, false]), [a, b] = find(() => [rnd(2, 9), rnd(2, 9)], ([a, b]) => a + b > 9 === carry && a + b !== 11 && a * b !== a + b && a !== b), s = a + b, n = 10 * a + b, first = `11 × ${n}`, sum = `${a} + ${b} = ${s}`, right = c(11 * n);
      const [lines, wrong, why] = pick<Work>(carry ? [
        [[first, sum, `Put the ${s} between the ${a} and the ${b}.`, `The answer is ${c(+`${a}${s}${b}`)}.`], 2, `${s} does not fit in one place. Keep the ${s - 10} in the middle, and carry the 1 to the ${a}. That makes ${right}.`],
        [[first, sum, `Keep the ${s - 10} in the middle, and drop the 1.`, `The answer is ${+`${a}${s - 10}${b}`}.`], 2, `The 1 of the ${s} is carried to the ${a} in front. That makes ${right}.`],
      ] : [
        [[first, `${a} × ${b} = ${a * b}`, `Put the ${a * b} between the ${a} and the ${b}.`, `The answer is ${c(+`${a}${a * b}${b}`)}.`], 1, `Add the two digits. Do not multiply them: ${sum}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: wrong, why, how: elevenHow(a, b), steps: elevenSteps(a, b) };
    },
    () => {
      const a = rnd(2, 8), b = rnd(1, 9), n = 10 * a + b;
      return { q: packs(n, 11), a: 11 * n, how: `It is 11 × ${n}. ${elevenHow(a, b)}`, tip: `It is 11 × ${n}. First add the two digits: ${a} + ${b}.`, miss: [...elevenSlips(a, b), [n + 11, `There are 11 groups of ${n}. Multiply, do not add.`]], steps: [{ say: `There are 11 groups of ${n}. So it is 11 × ${n}.`, line: `11 × ${n}` }, ...elevenSteps(a, b)] };
    },
  ],
  x5: [
    () => {
      const n = rnd(24, 98);
      return { q: `5 × ${n} = ?`, a: 5 * n, miss: fiveSlips(n), tip: fiveTip(n), how: fiveHow(n), steps: fiveSteps(n) };
    },
    () => {
      const h = rnd(12, 49), n = 2 * h;
      return sameAs(`5 × ${n}`, `${h} × 10`, { [`${h} × 5`]: `That is only half of 5 × ${n}. When one number is cut in half, the other one doubles.`, [`${n} × 10`]: `That is twice as much. 10 is two times 5, so cut ${n} in half.`, [`${2 * n} × 10`]: `${2 * n} is ${n} doubled. Cut it in half.` }, `Half of ${n} is ${h}, and two times 5 is 10. Both are ${5 * n}.`, fiveSteps(n));
    },
    () => {
      const h = rnd(12, 49), n = 2 * h, all = 5 * n;
      return {
        q: `5 × ? = ${all}. What is the missing number?`, a: n,
        miss: [[h, `10 × ${h} is ${all}. 5 is only half of 10, so you need two times as many.`], [all / 2, `That is half of ${all}. First divide ${all} by 10. Then double what you get.`], [5 * all, `That is 5 × ${all}. The missing number is less than ${all}.`]],
        tip: `Go backward. What is ${all} ÷ 10?`, how: `${all} ÷ 10 = ${h}. 5 is half of 10, so you need twice as many: 2 × ${h} = ${n}.`,
        steps: [
          { say: `Go backward. How many tens are in ${all}?`, line: `${all} ÷ 10 = <b>${h}</b>` },
          { say: 'A 5 is only half of a ten. So you need two times as many fives.', line: `2 × ${h} = <b>${n}</b>` },
          { say: `The missing number is ${n}.`, line: `5 × <b>${n}</b> = ${all}` },
        ],
      };
    },
    () => {
      const h = rnd(12, 48), odd = pick([true, false]), n = 2 * h + (odd ? 1 : 0), first = `5 × ${n}`;
      const [lines, a, why] = odd ? [[first, `Half of ${2 * h} is ${h}, and 1 is left.`, `${h} × 10 = ${10 * h}`, `${10 * h} + 1 = ${10 * h + 1}`], 3, `The 1 that is left counts 5 times. So add 5: ${10 * h} + 5 = ${5 * n}.`] satisfies Work : pick<Work>([
        [[first, `${n} ÷ 2 = ${h}`, `${h} × 5 = ${5 * h}`, `The answer is ${5 * h}.`], 2, `Half of the number goes with 10, not with 5: ${h} × 10 = ${5 * n}.`],
        [[first, `2 × ${n} = ${2 * n}`, `${2 * n} × 10 = ${c(20 * n)}`, `The answer is ${c(20 * n)}.`], 1, `5 is half of 10. So take half of ${n}, and that is ${h}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: fiveHow(n), steps: fiveSteps(n) };
    },
    () => {
      const n = rnd(24, 98), q = pick([`A bus ticket costs $5. How many dollars do ${n} tickets cost?`, `Each table has 5 chairs. How many chairs do ${n} tables have?`, `A runner runs 5 miles every day. How many miles is that in ${n} days?`, `There are 5 rolls in each bag. How many rolls are in ${n} bags?`]);
      return { q, a: 5 * n, miss: [...fiveSlips(n), [n + 5, `There are ${n} groups of 5. Multiply, do not add.`]], tip: `It is 5 × ${n}. ${fiveTip(n)}`, how: `It is 5 × ${n}. ${fiveHow(n)}`, steps: [{ say: `There are ${n} groups of 5. So it is 5 × ${n}.`, line: `5 × ${n}` }, ...fiveSteps(n)] };
    },
  ],
  x9: [
    () => almost(10, rnd(13, 89)),
    () => almostSame(10, rnd(13, 89)),
    () => almostWrong(10, rnd(13, 89)),
    () => {
      const n = rnd(13, 69), { miss, tip, how, steps } = almost(10, n);
      return { q: packs(n, 9), a: 9 * n, miss: [...miss, [n + 9, `There are 9 groups of ${n}. Multiply, do not add.`]], tip: `It is 9 × ${n}. ${tip}`, how: `It is 9 × ${n}. ${how}`, steps: [{ say: `There are 9 groups of ${n}. So it is 9 × ${n}.`, line: `9 × ${n}` }, ...steps] };
    },
  ],
  x25: [
    () => {
      const n = 4 * rnd(3, 24);
      return { q: `25 × ${n} = ?`, a: 25 * n, miss: quarterSlips(n), tip: `25 is a quarter of 100. So first divide ${n} by 4.`, how: quarterHow(n), steps: quarterSteps(n) };
    },
    () => {
      const h = rnd(3, 24), n = 4 * h;
      return sameAs(`25 × ${n}`, `${h} × 100`, { [`${n} × 100`]: `That is 4 times as much. 100 is 4 × 25, so divide ${n} by 4.`, [`${2 * h} × 100`]: `That is 2 times as much. Divide ${n} by 4, not by 2.`, [`${h} × 25`]: `${h} is a quarter of ${n}, so the 25 has to become 4 times as big. That is 100.` }, `A quarter of ${n} is ${h}, and 4 × 25 is 100. Both are ${c(25 * n)}.`, quarterSteps(n));
    },
    () => {
      const h = rnd(3, 24), n = 4 * h, all = c(25 * n);
      return {
        q: `25 × ? = ${all}. What is the missing number?`, a: n,
        miss: [[h, `100 × ${h} is ${all}. 25 is only a quarter of 100, so you need 4 times as many.`], [h / 4, `Multiply ${h} by 4. Do not divide it.`], [2 * h, `50 × ${2 * h} is ${all}. You need 4 times ${h}, not 2 times.`]],
        tip: `Go backward. How many hundreds are in ${all}?`, how: `${all} ÷ 100 = ${h}. There are 4 times as many 25s: 4 × ${h} = ${n}.`,
        steps: [
          { say: `Go backward. How many hundreds are in ${all}?`, line: `${all} ÷ 100 = <b>${h}</b>` },
          { say: 'Each hundred is four 25s. So multiply by 4.', line: `4 × ${h} = <b>${n}</b>` },
          { say: `The missing number is ${n}.`, line: `25 × <b>${n}</b> = ${all}` },
        ],
      };
    },
    () => {
      const h = rnd(3, 24), n = 4 * h, first = `25 × ${n}`, right = `${h} × 100 = ${c(100 * h)}`;
      const [lines, a, why] = pick<Work>([
        [[first, `${n} ÷ 4 = ${h}`, `${h} × 10 = ${10 * h}`, `The answer is ${10 * h}.`], 2, `25 is a quarter of 100. So multiply by 100: ${right}.`],
        [[first, `${n} ÷ 2 = ${2 * h}`, `${2 * h} × 100 = ${c(200 * h)}`, `The answer is ${c(200 * h)}.`], 1, `Half of 100 is 50. 25 is a quarter of 100, so divide by 4: ${n} ÷ 4 = ${h}.`],
        [[first, `${n} ÷ 4 = ${h}`, `${h} × 25 = ${25 * h}`, `The answer is ${25 * h}.`], 2, `The 25 has become a 100. So multiply by 100: ${right}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: quarterHow(n), steps: quarterSteps(n) };
    },
    () => {
      const n = 4 * rnd(3, 16);
      return { q: packs(25, n), a: 25 * n, miss: [...quarterSlips(n), [n + 25, `There are ${n} groups of 25. Multiply, do not add.`]], tip: `It is 25 × ${n}. 25 is a quarter of 100.`, how: `It is 25 × ${n}. ${quarterHow(n)}`, steps: [{ say: `There are ${n} groups of 25. So it is 25 × ${n}.`, line: `25 × ${n}` }, ...quarterSteps(n)] };
    },
  ],
  x99: [
    () => almost(100, rnd(12, 95)),
    () => almostSame(100, rnd(12, 95)),
    () => almostWrong(100, rnd(12, 95)),
    () => {
      const n = rnd(12, 60), { miss, tip, how, steps } = almost(100, n), q = pick([`A notebook costs 99 cents. How many cents do ${n} notebooks cost?`, `A phone costs $99. A school buys ${n} of them. How many dollars is that?`, `There are 99 steps in a tower. A guide climbs it ${n} times. How many steps is that?`, `There are 99 clips in each box. How many clips are in ${n} boxes?`]);
      return { q, a: 99 * n, miss: [...miss, [n + 99, `There are ${n} groups of 99. Multiply, do not add.`]], tip: `It is 99 × ${n}. ${tip}`, how: `It is 99 × ${n}. ${how}`, steps: [{ say: `There are ${n} groups of 99. So it is 99 × ${n}.`, line: `99 × ${n}` }, ...steps] };
    },
  ],
  fadd: [
    () => { const t = twoParts(); return { q: `${t.one} + ${t.two} = ?`, ...addAnswer(t) }; },
    () => { const t = twoParts(); return { q: 'Each bar is one whole. How much is filled in the two bars together?', pic: strips([t.b, t.a], [t.d, 0, t.e]), ...addAnswer(t), tip: `Read the fractions first. The blue part is ${t.one}, and the orange part is ${t.two}.`, steps: [{ say: `The first bar has ${t.b} equal parts, and ${t.a} ${t.a > 1 ? 'are' : 'is'} blue. The second one has ${t.d}, and ${t.e} ${t.e > 1 ? 'are' : 'is'} orange.`, line: `${t.one} + ${t.two}` }, ...addSteps(t)] }; },
    () => {
      const t = twoParts(), { b, d, D } = t, [low, high] = [Math.min(b, d), Math.max(b, d)], k = find(() => rnd(2, 3), k => k * high % low > 0), only = (n: number, yes: number, no: number) => `${yes} goes into ${n}, but ${no} does not.`;
      const no = { [b + d]: `That is ${b} + ${d}. ${b} does not go into ${b + d}, and ${d} does not either.`, [2 * low]: only(2 * low, low, high), [k * high]: only(k * high, high, low) };
      return {
        q: `You want to add ${t.one} and ${t.two}. Which bottom works for both of them?`, ...one(D, Object.keys(no)), no, how: `${b} × ${d} = ${D}, so both ${b} and ${d} go into ${D}.`,
        steps: [
          { say: `The new bottom has to be a multiple of ${b} and of ${d}. Multiply them, and you have one.`, line: `${b} × ${d} = <b>${D}</b>` },
          { say: `Check it. ${b} goes into ${D}.`, line: `${D} ÷ ${b} = <b>${D / b}</b>` },
          { say: `${d} goes into ${D} too. So ${D} works for both.`, line: `${D} ÷ ${d} = <b>${D / d}</b>` },
        ],
      };
    },
    () => {
      const t = twoParts(), { a, b, e, d, D, one, two, n } = t, first = `${one} + ${two}`;
      const [lines, wrong, why] = pick<Work>([
        [[first, `= ${F(`${a} + ${e}`, `${b} + ${d}`)}`, `= ${F(a + e, b + d)}`], 1, `The pieces have different sizes, so you cannot add them yet. Give both fractions the bottom ${D}: ${F(a * d, D)} + ${F(e * b, D)}.`],
        [[first, `= ${F(a, D)} + ${F(e, D)}`, `= ${F(a + e, D)}`], 1, `Only the bottoms changed. The tops have to change too: ${one} is ${F(a * d, D)}, and ${two} is ${F(e * b, D)}.`],
        [[first, `= ${F(a * d, D)} + ${F(e * b, D)}`, `= ${F(n, 2 * D)}`], 2, `The bottoms were added too. The pieces stay the same size, so the bottom stays ${D}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: wrong, why, how: addAnswer(t).how, steps: addSteps(t) };
    },
    () => {
      const t = twoParts([[2, 3], [3, 4], [2, 5], [3, 5]]), ask = pick([
        `You walk ${t.one} mile to school and ${t.two} mile to a friend. How many miles is that in all?`,
        `A recipe needs ${t.one} cup of milk and ${t.two} cup of water. How many cups is that in all?`,
        `You read for ${t.one} hour before dinner and for ${t.two} hour after dinner. How many hours is that in all?`,
      ]);
      return { q: ask, ...addAnswer(t), steps: [{ say: '“In all” means put them together. So add.', line: `${t.one} + ${t.two}` }, ...addSteps(t)] };
    },
  ],
  fcomp: [
    () => { const t = closeTwo(); return whichIsBigger(t, `Which is bigger, ${t.one} or ${t.two}?`); },
    () => {
      const [fits, not] = mix(), bottoms = shuffle([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
      const all = shuffle(bottoms.slice(0, fits + not).map((b, k) => { const half = Math.floor(b / 2); return [k < fits ? half + rnd(1, b > 5 ? 2 : 1) : Math.max(1, Math.ceil(b / 2) - rnd(1, 2)), b]; }));
      return {
        kind: 'all', q: `Which fractions are bigger than ${F(1, 2)}?`, how: `Compare each one with ${F(1, 2)}. Multiply its top by 2. Is that more than its bottom?`,
        all: all.map(([t, b]) => ({ x: F(t, b), fits: 2 * t > b, why: `${t} × 2 = ${2 * t} goes above ${F(t, b)}, and 1 × ${b} = ${b} goes above ${F(1, 2)}. ${2 * t > b ? `${2 * t} is bigger, so it fits.` : `${2 * t} is smaller, so it does not fit.`}` })),
        steps: all.map(([t, b], k) => ({ say: `${k ? '' : `Compare each fraction with ${F(1, 2)}. Multiply upward, and look at the numbers on top. `}1 × ${b} is ${b}, and ${t} × 2 is ${2 * t}. So ${F(t, b)} is ${2 * t > b ? 'bigger' : 'smaller'} than ${F(1, 2)}.`, line: `${t} × 2 = <b>${2 * t}</b>` })),
      };
    },
    () => {
      const { p, q, b, above, a } = find(() => { const p = rnd(1, 7), q = rnd(p + 1, 9), b = rnd(3, 12); return { p, q, b, above: p * b, a: Math.floor(p * b / q) + 1 }; }, ({ q, b, a, p }) => b !== q && a > 1 && a < b && p * b % q > 0);
      return {
        q: `${F('?', b)} is bigger than ${F(p, q)}. What is the smallest whole number that can go on top?`, a,
        miss: slips(a, upTo(b + 2).map(top => [top, top > a ? 'That works, but a smaller number works too.' : `Then ${top} × ${q} = ${top * q} goes above it. That is less than ${above}, so it is too small.`])),
        tip: `Multiply upward. ${p} × ${b} goes above ${F(p, q)}.`, how: `${p} × ${b} = ${above} goes above ${F(p, q)}. ${a - 1} × ${q} = ${(a - 1) * q} is too small, and ${a} × ${q} = ${a * q} is bigger.`,
        steps: [
          { say: `Multiply the ${p} by the other bottom. Write the answer above ${F(p, q)}.`, line: `${p} × ${b} = <b>${above}</b>` },
          { say: `The missing top times ${q} has to be more than ${above}. Try ${a - 1}. That is too small.`, line: `${a - 1} × ${q} = <b>${(a - 1) * q}</b>` },
          { say: `Try ${a}. That is more than ${above}. So the smallest top is ${a}.`, line: `${a} × ${q} = <b>${a * q}</b>` },
        ],
      };
    },
    () => {
      const t = closeTwo(), { a, b, p, q, one, two, over1, over2, first, big, small } = t, [high, low] = [Math.max(over1, over2), Math.min(over1, over2)], ask = `Which is bigger, ${one} or ${two}?`, [B, S] = first ? [b, q] : [q, b];
      const [lines, wrong, why] = pick<Work>([
        [[ask, `${a} × ${q} = ${over1} goes above ${one}.`, `${p} × ${b} = ${over2} goes above ${two}.`, `So ${small} is bigger.`], 3, `The bigger number is ${high}, and it is above ${big}. So ${big} is bigger.`],
        ...a * b === p * q ? [] : [[[ask, `${a} × ${b} = ${a * b} goes above ${one}.`, `${p} × ${q} = ${p * q} goes above ${two}.`, `So ${a * b > p * q ? one : two} is bigger.`], 1, `Multiply the top by the bottom of the other fraction. That is ${a} × ${q} = ${over1}.`] satisfies Work],
        ...S > B ? [[[ask, `The bottom ${S} is more than ${B}.`, `So ${small} is bigger.`], 2, `A bigger bottom means smaller pieces. Multiply upward: ${high} is above ${big}, and ${low} is above ${small}.`] satisfies Work] : [],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: wrong, why, how: crossHow(t), steps: crossSteps(t) };
    },
    () => {
      const t = closeTwo(), ask = pick([
        `Two bottles have the same size. One is ${t.one} full, and the other is ${t.two} full. Which is more?`,
        `Two friends read the same book. One has read ${t.one} of it, and the other has read ${t.two} of it. Which is more?`,
        `Two runners run the same race. One has run ${t.one} of the way, and the other has run ${t.two} of it. Which is farther?`,
      ]);
      return whichIsBigger(t, ask);
    },
  ],
  vprism: [
    () => { const a = rnd(2, 8), b = rnd(2, 8), h = rnd(3, 10); return { q: `A box is ${a} by ${b} by ${h}. What is its volume?`, ...boxAnswer(a, b, h) }; },
    () => {
      const [a, b, h] = [rnd(3, 9), rnd(2, 6), rnd(2, 8)];
      return { q: 'What is the volume of this box?', pic: solidBox(a, b, h), ...boxAnswer(a, b, h), tip: 'First find the area of the base. Which two sides are on the bottom?' };
    },
    () => {
      const base = rnd(6, 30), h = rnd(3, 10), a = base * h, shape = pick(['triangle', 'hexagon', 'trapezoid']);
      return {
        q: `The base of a prism is a ${shape} with area ${base}. The prism is ${h} high. What is its volume?`, a, tip: `An area of ${base} means that one layer holds as much as ${base} cubes. How many layers are there?`, how: `Multiply the area of the base by the height: ${base} × ${h} = ${a}.`,
        miss: slips(a, [[base + h, `There are ${h} layers of ${base}. Multiply, do not add.`], [a / 2, `The ${base} is the whole area of the base already. Do not take half.`]]),
        steps: [{ say: `The area of the base is ${base}. So one layer holds as much as ${base} cubes.`, line: `<u>${base} × ${h}</u>` }, { say: `There are ${h} layers. ${base} × ${h} is ${a}.`, line: `= <b>${a}</b>` }],
      };
    },
    () => {
      const a = rnd(2, 6), b = rnd(2, 6), h = rnd(3, 10), all = a * b * h;
      return {
        q: `A box holds ${all} cubes of the same size. The bottom layer is ${a} by ${b} cubes. How many layers are there?`, a: h, tip: `How many cubes are in one layer? Multiply ${a} × ${b}.`, how: `One layer has ${a} × ${b} = ${a * b} cubes. ${all} ÷ ${a * b} = ${h}.`,
        miss: slips(h, [[a * b, 'That is how many cubes are in one layer. How many layers are there?'], [all / a, `That is ${all} ÷ ${a}. Divide it by ${b} too.`], [all / b, `That is ${all} ÷ ${b}. Divide it by ${a} too.`], [all - a * b, `That takes away one layer. How many times does ${a * b} go into ${all}?`]]),
        steps: [{ say: 'Count the cubes in one layer first.', line: `${a} × ${b} = <b>${a * b}</b>` }, { say: `How many times does ${a * b} go into ${all}? That is ${h}, so there are ${h} layers.`, line: `${all} ÷ ${a * b} = <b>${h}</b>` }],
      };
    },
    () => {
      const [a, b, h] = find(() => [rnd(2, 8), rnd(3, 8), rnd(3, 10)], ([a, b, h]) => a * b !== a + b && a * b * h !== (a + b) * h), base = a * b, all = base * h, first = `A box is ${a} by ${b} by ${h}. What is its volume?`;
      const [lines, wrong, why] = pick<Work>([
        [[first, `${a} + ${b} = ${a + b}`, `${a + b} × ${h} = ${(a + b) * h}`, `The volume is ${(a + b) * h}.`], 1, `One layer has ${a} rows of ${b} cubes. So multiply: ${a} × ${b} = ${base}.`],
        [[first, `${a} × ${b} = ${base}`, `${base} + ${h} = ${base + h}`, `The volume is ${base + h}.`], 2, `There are ${h} layers, and each one holds ${base} cubes. So multiply: ${base} × ${h} = ${all}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: wrong, why, how: boxAnswer(a, b, h).how, steps: boxSteps(a, b, h) };
    },
    () => {
      const { ask, unit, size: [l, w, h] } = pick([
        { ask: (l: number, w: number, h: number) => `A moving truck is ${l} meters long, ${w} meters wide and ${h} meters high inside. How much fits in it?`, unit: 'cubic meters', size: [rnd(4, 9), 2, rnd(2, 3)] },
        { ask: (l: number, w: number, h: number) => `A swimming pool is ${l} meters long, ${w} meters wide and ${h} meters deep. How much water fits in it?`, unit: 'cubic meters', size: [5 * rnd(2, 5), rnd(4, 8), 2] },
        { ask: (l: number, w: number, h: number) => `A box is ${l} inches long, ${w} inches wide and ${h} inches high. What is its volume?`, unit: 'cubic inches', size: [rnd(6, 12), rnd(4, 6), rnd(2, 5)] },
      ]);
      return { q: ask(l, w, h), unit, ...boxAnswer(l, w, h), how: `The base is ${l} × ${w} = ${l * w}. Then ${l * w} × ${h} = ${l * w * h}.` };
    },
  ],
  eqfrac: [
    () => {
      const { p, q, k, P, Q } = sameAmount();
      return {
        q: `${F(p, q)} = ${F('?', Q)}`, a: P, how: `${q} × ${k} = ${Q}, so ${p} × ${k} = ${P}.`, tip: `Look at the bottoms first. ${q} times what is ${Q}?`,
        miss: slips(P, [[p + Q - q, `Don’t add. ${q} × ${k} = ${Q}, so multiply the top by ${k} too.`], [p, `The bottom changed, so the top has to change too. Multiply it by ${k}.`], [k, `${k} is what the bottom was multiplied by. Now multiply the top by ${k}.`]]),
        steps: [
          { say: `Look at the bottoms. ${q} times what is ${Q}?`, line: `${Q} ÷ ${q} = <b>${k}</b>` },
          { say: `The bottom was multiplied by ${k}. So multiply the top by ${k} too.`, line: `${p} × ${k} = <b>${P}</b>` },
          { say: `The missing top is ${P}.`, line: `${F(p, q)} = ${F(`<b>${P}</b>`, Q)}` },
        ],
      };
    },
    () => {
      const { p, q, k, P, Q } = find(() => sameAmount([2, 4]), t => t.Q <= 24);
      return {
        q: 'The two bars are equally long. How many parts of the second bar have to be filled to match the first one?', pic: strips([q, p], [Q, 0]), a: P,
        how: `Each part of the first bar is as long as ${k} parts of the second one. ${p} × ${k} = ${P}.`, tip: `The first bar has ${q} parts, and the second one has ${Q}. How many small parts make one big part?`,
        miss: slips(P, [[p, `The parts of the second bar are smaller. So you need more than ${p}.`], [k, `That is as much as one part of the first bar. ${p} of its parts are filled.`]]),
        steps: [
          { say: `The first bar shows ${F(p, q)}. The second one has ${Q} parts.`, line: `${F(p, q)} = ${F('?', Q)}` },
          { say: `How many small parts are as long as one big part?`, line: `${Q} ÷ ${q} = <b>${k}</b>` },
          { say: `${p} big ${p > 1 ? 'parts are' : 'part is'} filled. So fill ${P} small ones.`, line: `${p} × ${k} = <b>${P}</b>` },
        ],
      };
    },
    () => {
      const { p, q, k, P, Q } = find(() => sameAmount(), t => t.p > 1), down = pick([true, false]), [first, second, a] = down ? [F(P, Q), F('?', q), p] : [F(p, q), F(P, '?'), Q];
      return {
        q: `${first} = ${second}`, a,
        miss: slips(a, down ? [[P - (Q - q), `Don’t subtract. ${Q} ÷ ${k} = ${q}, so divide the top by ${k} too.`], [P, `The bottom changed, so the top has to change too. Divide it by ${k}.`]] : [[q + P - p, `Don’t add. ${p} × ${k} = ${P}, so multiply the bottom by ${k} too.`], [q, `The top changed, so the bottom has to change too. Multiply it by ${k}.`]]),
        tip: down ? `Look at the bottoms first. ${Q} divided by what is ${q}?` : `Look at the tops first. ${p} times what is ${P}?`, how: down ? `${Q} ÷ ${k} = ${q}, so ${P} ÷ ${k} = ${p}.` : `${p} × ${k} = ${P}, so ${q} × ${k} = ${Q}.`,
        steps: down ? [
          { say: `Look at the bottoms. ${Q} got smaller. What was it divided by?`, line: `${Q} ÷ ${q} = <b>${k}</b>` },
          { say: `So divide the top by ${k} too. The missing top is ${p}.`, line: `${P} ÷ ${k} = <b>${p}</b>` },
        ] : [
          { say: `Look at the tops. ${p} times what is ${P}?`, line: `${P} ÷ ${p} = <b>${k}</b>` },
          { say: `So multiply the bottom by ${k} too. The missing bottom is ${Q}.`, line: `${q} × ${k} = <b>${Q}</b>` },
        ],
      };
    },
    () => {
      const { p, q } = find(() => sameAmount(), t => t.q > 2 && t.q < 7), [fits, not] = mix(), ks = shuffle([2, 3, 4, 5, 6]);
      // The top is k times as big in all of them. In the ones that do not fit, the bottom is not.
      const all = shuffle(ks.slice(0, fits + not).map((k, z) => ({ k, top: p * k, bottom: z < fits ? q * k : pick([q + p * k - p, q * (k + 1), q * k + 1]) })));
      return {
        kind: 'all', q: `Which fractions are equal to ${F(p, q)}?`, how: `The top and the bottom have to be multiplied by the same number. For example, ${F(2 * p, 2 * q)} is ${F(p, q)} with 2 times as many of each.`,
        all: all.map(({ k, top, bottom }) => ({ x: F(top, bottom), fits: bottom === q * k, why: `${p} × ${k} = ${top}, and ${q} × ${k} = ${q * k}. ${bottom === q * k ? 'Both were multiplied by the same number, so it fits.' : `The bottom is ${bottom}, so it does not fit.`}` })),
        steps: all.map(({ k, top, bottom }) => ({ say: `Look at ${F(top, bottom)}. The top is ${p} × ${k}, so the bottom has to be ${q} × ${k}. ${bottom === q * k ? 'It is, so it fits.' : `It is ${bottom}, so it does not fit.`}`, line: `${q} × ${k} = <b>${q * k}</b>` })),
      };
    },
    () => {
      const { p, q, k, P, Q } = sameAmount(), first = `${F(p, q)} = ${F('?', Q)}`, more = Q - q;
      const [lines, a, why] = pick<Work>([
        [[first, `${q} + ${more} = ${Q}`, `So add ${more} to the top too: ${p} + ${more} = ${p + more}`, `The missing top is ${p + more}.`], 2, `Adding the same number changes the fraction. The bottom is ${k} times as big, so the top is ${p} × ${k} = ${P}.`],
        [[first, `${q} × ${k} = ${Q}`, `The top stays ${p}.`, `The missing top is ${p}.`], 2, `When only the bottom changes, the fraction gets smaller. Multiply the top by ${k} too: ${p} × ${k} = ${P}.`],
      ]);
      return {
        kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `${q} × ${k} = ${Q}, so ${p} × ${k} = ${P}.`,
        steps: [{ say: `Look at the bottoms. ${q} times what is ${Q}?`, line: `${Q} ÷ ${q} = <b>${k}</b>` }, { say: `Multiply the top by ${k} too. The missing top is ${P}.`, line: `${p} × ${k} = <b>${P}</b>` }],
      };
    },
  ],
  mixed: [
    () => {
      const t = mixedNumber(), { w, p, q, n } = t;
      return { q: `${w}${F(p, q)} = ${F('?', q)}`, a: n, miss: mixedSlips(t), tip: `Every whole has ${q} parts. So first multiply ${w} × ${q}.`, how: `${w} × ${q} = ${w * q}. Then ${w * q} + ${p} = ${n}. So it is ${F(n, q)}.`, steps: [...mixedSteps(t), { say: `The bottom stays ${q}.`, line: `${w}${F(p, q)} = ${F(`<b>${n}</b>`, q)}` }] };
    },
    () => {
      const t = mixedNumber([1, 5]), { w, p, q, n } = t;
      return {
        q: `${F(n, q)} = ?${F(p, q)}`, a: w, miss: slips(w, [[n - q, `Take away ${q} as often as you can. How many times is that?`], [w * q, `That is how many parts the wholes have. Divide by ${q} to get the wholes.`], [n, `${q} parts make one whole. How many wholes do ${n} parts make?`]]),
        tip: `${q} parts make one whole. How many times does ${q} go into ${n}?`, how: `${w} × ${q} = ${w * q}, and ${p} ${p > 1 ? 'are' : 'is'} left. So it is ${w}${F(p, q)}.`, steps: unmixSteps(t),
      };
    },
    () => {
      const t = mixedNumber([1, 3], [2, 3, 4, 5, 6]), { w, p, q, n } = t, whole = pick([true, false]), what = whole ? `${w}${F(p, q)}` : F(n, q);
      return {
        kind: 'place', q: `Where is ${what} on this line?`, from: 0, to: 4, snap: 1 / q, every: 1 / q, marks: [0, 1, 2, 3, 4].map(z => [z, `${z}`]), a: w + p / q, show: what,
        miss: slips(w + p / q, [[w - p / q, `Start at ${w} and go to the right, not to the left.`], [w + 1 - p / q, `Count the parts from ${w}, not from ${w + 1}.`]]),
        tip: whole ? `Go to ${w} first. Then go ${p} small ${p > 1 ? 'parts' : 'part'} to the right.` : `Each whole has ${q} parts. How many wholes do ${n} parts make?`,
        how: whole ? `Each whole has ${q} parts. Go to ${w}, and then ${p} more ${p > 1 ? 'parts' : 'part'}.` : `${w} × ${q} = ${w * q}, and ${p} ${p > 1 ? 'are' : 'is'} left. So go to ${w}, and then ${p} more.`,
        steps: whole ? [
          { say: `There ${w > 1 ? `are ${w} wholes` : 'is 1 whole'}. So go to ${w} first. That is ${w * q} small parts.`, line: `${w} × ${q} = <b>${w * q}</b>` },
          { say: `Then go ${p} more to the right.`, line: `${w * q} + ${p} = <b>${n}</b>` },
        ] : unmixSteps(t),
      };
    },
    () => {
      const t = find(() => mixedNumber([2, 6], [3, 4, 5, 6, 7, 8]), ({ w, p, q, n }) => w * p + q !== n && w * q !== q), { w, p, q, n } = t, first = `${w}${F(p, q)}`;
      const [lines, a, why] = pick<Work>([
        [[first, `${w} × ${q} = ${w * q}`, `So it is ${F(w * q, q)}.`], 2, `The ${p} on top is missing. ${w * q} + ${p} = ${n}, so it is ${F(n, q)}.`],
        [[first, `${w} × ${p} = ${w * p}`, `${w * p} + ${q} = ${w * p + q}`, `So it is ${F(w * p + q, q)}.`], 1, `Every whole has ${q} parts. So multiply ${w} by the bottom: ${w} × ${q} = ${w * q}.`],
        [[first, `${w} × ${q} = ${w * q}`, `${w * q} + ${p} = ${n}`, `So it is ${F(n, w * q)}.`], 3, `The pieces do not change their size. The bottom stays ${q}: ${F(n, q)}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `${w} × ${q} = ${w * q}, and ${w * q} + ${p} = ${n}. So it is ${F(n, q)}.`, steps: [...mixedSteps(t), { say: `The bottom stays ${q}.`, line: `${first} = ${F(`<b>${n}</b>`, q)}` }] };
    },
    () => {
      const { ask, bottoms, whole, part, thing } = pick([
        { bottoms: [2, 3, 4], whole: [1, 5], part: 'scoops', thing: 'cup', ask: (all: string, one: string) => `You need ${all} cups of flour. Your scoop holds ${one} cup. How many scoops do you need?` },
        { bottoms: [6, 8], whole: [1, 5], part: 'slices', thing: 'pizza', ask: (all: string, one: string) => `There are ${all} pizzas left. One slice is ${one} of a pizza. How many slices are there?` },
        { bottoms: [4], whole: [1, 6], part: 'quarter hours', thing: 'hour', ask: (all: string) => `A trip takes ${all} hours. How many quarter hours is that?` },
        { bottoms: [2, 4, 8], whole: [1, 6], part: 'pieces', thing: 'foot', ask: (all: string, one: string) => `A board is ${all} feet long. You cut it into pieces of ${one} foot. How many pieces do you get?` },
      ]), t = mixedNumber(whole, bottoms), { w, p, q, n } = t;
      return { q: ask(`${w}${F(p, q)}`, F(1, q)), a: n, miss: mixedSlips(t), tip: `How many ${part} are in 1 ${thing}? There ${w > 1 ? `are ${w} wholes` : 'is 1 whole'}, and a part of one more.`, how: `1 ${thing} is ${q} ${part}, so ${w} × ${q} = ${w * q}. Then ${w * q} + ${p} = ${n}.`, steps: mixedSteps(t, part) };
    },
  ],
  fsame: [
    () => {
      const t = samePieces(), { p, s, q, sum } = t;
      return { q: `${F(p, q)} + ${F(s, q)} = ${F('?', q)}`, a: sum, miss: slips(sum, [[p * s, 'Add the tops. Do not multiply them.'], [sum + q, `Only the tops are added. The ${q} is the size of the pieces.`]]), tip: `All the pieces are ${F(1, q)}. How many of them are there?`, how: `${p} + ${s} = ${sum}, and the bottom stays ${q}.`, steps: sameSteps(t) };
    },
    () => { const t = samePieces([5, 6, 7, 8, 9, 10]); return { q: 'How much of the bar is blue or orange?', pic: strips([t.q, t.p, t.s]), ...sameAnswer(t), tip: `The bar has ${t.q} equal parts. The blue ones are ${F(t.p, t.q)} of it, and the orange ones are ${F(t.s, t.q)}.` }; },
    () => {
      const { p, s, q, sum } = samePieces();
      return {
        q: `${F(p, q)} + ${F('?', q)} = ${F(sum, q)}`, a: s, miss: slips(s, [[p + sum, `That adds the two tops. But ${sum} is what both of them make together.`], [sum, `${sum} is what the two tops make together. ${p} of them are here already.`]]),
        tip: `The pieces have the same size, so look only at the tops. ${p} and how many more make ${sum}?`, how: `${p} + ${s} = ${sum}, so the missing top is ${s}.`,
        steps: [
          { say: 'The bottoms are the same. So look only at the tops.', line: `${p} + ? = ${sum}` },
          { say: `${sum} is all of it. Take the ${p} away. The missing top is ${s}.`, line: `${sum} − ${p} = <b>${s}</b>` },
        ],
      };
    },
    () => {
      const t = find(() => samePieces(), ({ p, s }) => p * s !== p + s), { p, s, q, sum } = t, first = `${F(p, q)} + ${F(s, q)}`, bottom = `The pieces are the same size as before. So the bottom stays ${q}: ${F(sum, q)}.`;
      const [lines, a, why] = pick<Work>([
        [[first, `= ${F(`${p} + ${s}`, `${q} + ${q}`)}`, `= ${F(sum, 2 * q)}`], 1, bottom],
        [[first, `Tops: ${p} + ${s} = ${sum}`, `Bottoms: ${q} + ${q} = ${2 * q}`, `So it is ${F(sum, 2 * q)}.`], 2, bottom],
        [[first, `= ${F(`${p} × ${s}`, q)}`, `= ${F(p * s, q)}`], 1, `You have ${p} pieces and ${s} more. So add the tops: ${p} + ${s} = ${sum}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: sameAnswer(t).how, steps: sameSteps(t) };
    },
    () => {
      const { ask, bottoms } = pick([
        { bottoms: [8, 6, 10], ask: (one: string, two: string) => `A pizza is cut into equal slices. You eat ${one} of it, and a friend eats ${two} of it. How much of the pizza is that in all?` },
        { bottoms: [7, 9, 10], ask: (one: string, two: string) => `Beans grow in ${one} of a garden, and corn grows in ${two} of it. What part of the garden is that in all?` },
        { bottoms: [5, 8, 10], ask: (one: string, two: string) => `A walker goes ${one} mile, rests, and goes ${two} mile more. How many miles is that in all?` },
      ]), t = samePieces(bottoms);
      return { q: ask(F(t.p, t.q), F(t.s, t.q)), ...sameAnswer(t) };
    },
  ],
  xwhole: [
    () => { const t = partOf(); return { q: `What is ${F(t.p, t.q)} of ${t.whole}?`, ...partAnswer(t) }; },
    () => { const t = partOf(); return { q: `The whole bar is ${t.whole} long. How long is the blue part?`, pic: partFigure(t, `${t.whole}`, '?'), ...partAnswer(t), tip: `The bar has ${t.q} equal parts. How long is one of them?` }; },
    () => {
      const t = partOf(), { p, q, one, whole, part } = t;
      return {
        q: `${F(p, q)} of a number is ${part}. What is the number?`, a: whole,
        miss: slips(whole, [[one, `That is ${F(1, q)} of the number. You need ${q} of those.`], [part * p / q, `That is ${F(p, q)} of ${part}. But ${part} is only a part, so the number is bigger.`], [part * p, `${part} is ${p} equal parts. First divide by ${p} to get one part.`], [part * q, `${part} is ${p} parts, not one. First divide it by ${p}.`]]),
        tip: `${part} is ${p} equal parts of the number. How much is one part?`, how: `${part} ÷ ${p} = ${one}, so one part is ${one}. The number has ${q} parts: ${one} × ${q} = ${whole}.`,
        steps: [
          { say: `${part} is ${p} equal parts of the number. Find one part.`, line: `${part} ÷ ${p} = <b>${one}</b>` },
          { say: `The number has ${q} of those parts.`, line: `${one} × ${q} = <b>${whole}</b>` },
        ],
      };
    },
    () => {
      const t = partOf([3, 9]), { p, q, one, whole, part } = t, first = `${F(p, q)} of ${whole}`;
      const [lines, a, why] = pick<Work>([
        [[first, `${whole} ÷ ${q} = ${one}`, `${one} + ${p} = ${one + p}`, `The answer is ${one + p}.`], 2, `One part is ${one}, and you take ${p} of them. So multiply: ${one} × ${p} = ${part}.`],
        [[first, `${whole} ÷ ${q} = ${one}`, `The answer is ${one}.`], 2, `${one} is only ${F(1, q)} of ${whole}. Take ${p} of those: ${one} × ${p} = ${part}.`],
        ...whole % p ? [] : [[[first, `${whole} ÷ ${p} = ${whole / p}`, `${whole / p} × ${q} = ${whole / p * q}`, `The answer is ${whole / p * q}.`], 1, `The bottom tells how many equal parts there are. So divide by ${q}: ${whole} ÷ ${q} = ${one}.`] satisfies Work],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: partAnswer(t).how, steps: partSteps(t) };
    },
    () => {
      const t = partOf([3, 9]), { whole } = t, part = F(t.p, t.q), ask = pick([
        `${whole} children are at a camp, and ${part} of them can swim. How many children is that?`,
        `A book has ${whole} pages. You have read ${part} of it. How many pages have you read?`,
        `A baker makes ${whole} rolls and sells ${part} of them. How many rolls does the baker sell?`,
        `A trail is ${whole} miles long. You have walked ${part} of it. How many miles is that?`,
      ]);
      return { q: ask, ...partAnswer(t) };
    },
  ],
  right90: [
    () => { const k = rnd(12, 78); return { q: `A right angle is split into two angles. One of them is ${k}°. How big is the other one?`, ...restOf(TURNS[0], [k]) }; },
    () => {
      const turn = pick(TURNS), [size] = turn, three = size > 90 && pick([true, false]), least = size / 6;
      const known = three ? find(() => [5 * rnd(6, 32), 5 * rnd(6, 32)], ks => size - ks[0] - ks[1] >= least) : [find(() => rnd(20, size - 20), k => k !== size - k && k !== 90)], rest = restOf(turn, known), all: [number, string][] = [...known.map((k): [number, string] => [k, `${k}°`]), [rest.a, '?']];
      return { q: 'What is the missing angle?', pic: size === 90 ? inCorner(...all) : size === 180 ? onLine(...all) : around(...all), ...rest, tip: `Do the angles make a right angle, a straight line or a full turn? How many degrees is that?` };
    },
    () => {
      const hour = rnd(1, 11), a = 30 * hour;
      return {
        q: `The minute hand of a clock moves from 12 to ${hour}. How many degrees does it turn?`, pic: clock(hour), a, unit: '°', tip: 'A full turn is 360°, and the clock has 12 equal steps. How big is one step?',
        miss: slips(a, [[360 - a, 'That is the way that is left to get back to 12.'], [6 * hour, `The numbers on the clock are 30° apart, not 6°.`], [90 * hour, `90° is a quarter of a turn. From one number to the next it is only 30°.`]]),
        how: `A full turn is 360°, and 360° ÷ 12 = 30°. ${hour} × 30° = ${a}°.`,
        steps: [
          { say: 'A full turn is 360°. The clock has 12 numbers, so there are 12 equal steps.', line: '360° ÷ 12 = <b>30°</b>' },
          { say: `From 12 to ${hour} there ${hour > 1 ? `are ${hour} steps` : 'is 1 step'}. The hand turns ${a}°.`, line: `${hour} × 30° = <b>${a}°</b>` },
        ],
      };
    },
    () => {
      const [fits, not] = mix(), all = shuffle([...some(fits, () => pick([rnd(91, 99), rnd(100, 179), rnd(181, 350)])), ...some(not, () => pick([rnd(80, 89), rnd(10, 79), 90]))]);
      return {
        kind: 'all', q: 'Which angles are bigger than a right angle?', all: all.map(k => ({ x: `${k}°`, fits: k > 90, why: k === 90 ? '90° is a right angle. It is not bigger.' : `A right angle is 90°, and ${k}° is ${k > 90 ? 'more' : 'less'}.` })), how: 'A right angle is 90°. So look for the angles with more than 90°.',
        steps: all.map((k, z) => ({ say: `${z ? '' : 'A right angle is 90°. Compare each angle with it. '}${k}° ${k === 90 ? 'is the same as a right angle, so it does not fit' : k > 90 ? 'is more, so it fits' : 'is less, so it does not fit'}.`, line: `${k}° ${k > 90 ? '&gt;' : k < 90 ? '&lt;' : '='} 90°` })),
      };
    },
    () => {
      const turn = pick(TURNS), [size, name] = turn, wrong = size === 90 ? 180 : size === 180 ? pick([90, 360]) : 180, k = size === 90 ? rnd(12, 78) : wrong === 90 ? rnd(12, 78) : rnd(95, 165), { a, how, steps } = restOf(turn, [k]), first = `Two angles make ${name} together. One is ${k}°.`, Name = `${name[0].toUpperCase()}${name.slice(1)}`;
      const [lines, line, why] = pick<Work>([
        [[first, `${Name} is ${wrong}°.`, `${wrong}° − ${k}° = ${wrong - k}°`, `The other angle is ${wrong - k}°.`], 1, `${wrong}° is ${TURNS.find(([z]) => z === wrong)?.[1]}. ${Name} is ${size}°.`],
        [[first, `${Name} is ${size}°.`, `${size}° + ${k}° = ${size + k}°`, `The other angle is ${size + k}°.`], 2, `The two angles make ${size}° together. So take the ${k}° away: ${size}° − ${k}° = ${a}°.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a: line, why, how, steps };
    },
    () => {
      const { ask, size, k, part } = pick([
        { k: rnd(2, 6), size: 360, part: 'full turn', ask: (k: number) => `A skater spins all the way around ${k} times. How many degrees is that?` },
        { k: rnd(2, 7), size: 90, part: 'quarter turn', ask: (k: number) => `A robot makes ${k} quarter turns, one after the other. How many degrees is that?` },
        { k: rnd(2, 5), size: 180, part: 'half turn', ask: (k: number) => `A key makes ${k} half turns. How many degrees is that?` },
      ]), a = k * size;
      return {
        q: ask(k), a, unit: '°', tip: `How many degrees is one ${part}?`, how: `One ${part} is ${size}°. ${k} × ${size}° = ${c(a)}°.`, miss: slips(a, [90, 180, 360].filter(z => z !== size).map((z): [number, string] => [k * z, `One ${part} is ${size}°, not ${z}°.`])),
        steps: [{ say: `One ${part} is ${{ 360: 'all the way around', 90: 'a right angle', 180: 'a straight line' }[size]}. That is ${size}°.`, line: `1 ${part} = <b>${size}°</b>` }, { say: `There are ${k} of them.`, line: `${k} × ${size}° = <b>${c(a)}°</b>` }],
      };
    },
  ],
  kilo: [
    () => toSmall(pick(KILOS)),
    () => toBig(pick(KILOS)),
    () => whichIsMost(pick(KILOS)),
    () => wrongUnit(pick(KILOS)),
    () => {
      const run = pick([true, false]), k = rnd(2, 9), m = 50 * rnd(2, 19), all = 1000 * k, a = run ? all + m : all - m, [big, small] = run ? ['kilometers', 'meters'] : ['kilograms', 'grams'];
      return {
        q: run ? `A runner runs ${k} kilometers and then walks ${m} meters. How many meters is that in all?` : `A bag holds ${k} kilograms of rice. You take out ${m} grams. How many grams are left?`, a,
        miss: slips(a, [[run ? k + m : m - k, `${k} is in ${big}, and ${m} is in ${small}. First turn the ${big} into ${small}.`], [run ? 100 * k + m : 100 * k - m, 'Kilo means 1,000, not 100.'], [all, `That is the ${k} ${big}. ${run ? 'Now add' : 'Now take away'} the ${m} ${small}.`], [run ? all - m : all + m, run ? 'The walk comes after the run. So add it.' : 'You take rice out of the bag. So subtract.']]),
        tip: `First turn ${k} ${big} into ${small}.`, how: `${k} × 1,000 = ${c(all)}. Then ${c(all)} ${run ? '+' : '−'} ${m} = ${c(a)}.`,
        steps: [
          { say: `First make the units the same. Kilo means 1,000. So turn ${k} ${big} into ${small}.`, line: `${k} × 1,000 = <b>${c(all)}</b>` },
          { say: run ? `Now add the ${m} meters. In all it is ${c(a)} meters.` : `Now take away the ${m} grams. ${c(a)} grams are left.`, line: `${c(all)} ${run ? '+' : '−'} ${m} = <b>${c(a)}</b>` },
        ],
      };
    },
  ],
  pounds: [
    () => toSmall(pick([POUND, QUART])),
    () => toBig(pick([POUND, QUART])),
    () => whichIsMost(pick([POUND, QUART])),
    () => wrongUnit(pick([POUND, QUART])),
    () => {
      const k = rnd(5, 9), m = rnd(1, 15), all = 16 * k;
      return {
        q: `A baby weighs ${k} pounds and ${plural(m, 'ounce')}. How many ounces is that in all?`, a: all + m, miss: slips(all + m, [[k + m, `${k} is in pounds, and ${m} is in ounces. First turn the pounds into ounces.`], [all, `That is the ${k} pounds. Now add the ${plural(m, 'ounce')}.`], [10 * k + m, 'A pound has 16 ounces, not 10.'], [12 * k + m, 'A pound has 16 ounces, not 12.'], [4 * k + m, POUND.not[1]]]),
        tip: `First turn ${k} pounds into ounces. 1 pound is 16 ounces.`, how: `${k} × 16 = ${all}. Then ${all} + ${m} = ${all + m}.`,
        steps: [{ say: `Turn the pounds into ounces first. Each pound has 16 ounces.`, line: `${k} × 16 = <b>${all}</b>` }, { say: `Now add the other ${plural(m, 'ounce')}.`, line: `${all} + ${m} = <b>${all + m}</b>` }],
      };
    },
    () => {
      const k = rnd(2, 9), all = 4 * k;
      return {
        q: `A pot holds ${k} quarts of soup. One bowl holds 2 cups. How many bowls can you fill?`, a: all / 2, miss: slips(all / 2, [[all, 'That is how many cups there are. One bowl takes 2 of them.'], [k, 'A quart is 4 cups, and a bowl takes only 2.'], [2 * all, `One bowl takes 2 cups. So divide the ${all} cups by 2.`]]),
        tip: `First turn ${k} quarts into cups. 1 quart is 4 cups.`, how: `${k} × 4 = ${all} cups. One bowl takes 2 cups: ${all} ÷ 2 = ${all / 2}.`,
        steps: [{ say: `Turn the quarts into cups first. Each quart has 4 cups.`, line: `${k} × 4 = <b>${all}</b>` }, { say: `One bowl takes 2 cups. So the soup fills ${all / 2} bowls.`, line: `${all} ÷ 2 = <b>${all / 2}</b>` }],
      };
    },
  ],
  fmul: [
    () => { const t = partOfPart(); return { q: `${t.one} × ${t.two} = ?`, ...timesAnswer(t) }; },
    () => {
      const t = partOfPart(6), { p, q, s, one, two } = t;
      return {
        q: `${one} of this rectangle is colored, and ${two} of the colored part is orange. What part of the whole rectangle is orange?`, pic: partOfPartFigure(t), ...timesAnswer(t), tip: `“${two} of ${one}” means ${two} × ${one}. You can count the small boxes to check.`,
        miss: [[t.t / s, `That is the orange part of the colored boxes. The whole rectangle has ${q} × ${s} boxes.`], ...timesAnswer(t).miss],
        steps: [
          { say: `Count the orange boxes. They are ${p} across and ${t.t} down.`, line: `${p} × ${t.t} = <b>${t.top}</b>` },
          { say: `Count all the boxes in the rectangle. They are ${q} across and ${s} down.`, line: `${q} × ${s} = <b>${t.bottom}</b>` },
          { say: `So ${F(t.top, t.bottom)} of the rectangle is orange. It is top times top, and bottom times bottom.`, line: `${two} × ${one} = <b>${F(t.top, t.bottom)}</b>` },
        ],
      };
    },
    () => {
      const { p, q, t, s, top, bottom, one } = partOfPart(), up = pick([true, false]), [known, a, all] = up ? [p, t, top] : [q, s, bottom], where = up ? 'top' : 'bottom';
      return {
        q: `${one} × ${up ? F('?', s) : F(t, '?')} = ${F(top, bottom)}`, a, tip: `Look only at the ${where}s. ${known} times what is ${all}?`, how: `${known} × ${a} = ${all}, so the missing ${where} is ${a}.`,
        miss: slips(a, [[all - known, `The ${where}s are multiplied, not added. ${known} times what is ${all}?`], [all, `${all} is the ${where} of the answer. ${known} times what is ${all}?`], [all * known, `Divide ${all} by ${known}. Do not multiply.`]]),
        steps: [
          { say: `The ${where}s are multiplied. So look only at them.`, line: `${known} × ? = ${all}` },
          { say: `${known} times what is ${all}? Divide. The missing ${where} is ${a}.`, line: `${all} ÷ ${known} = <b>${a}</b>` },
        ],
      };
    },
    () => {
      const z = find(() => partOfPart(), ({ p, q, t, s }) => q !== s && p * s !== q * t && p * t !== p + t), { p, q, t, s, top, bottom, one, two } = z, first = `${one} × ${two}`;
      const [lines, a, why] = pick<Work>([
        [[first, `= ${F(`${p} + ${t}`, `${q} + ${s}`)}`, `= ${F(p + t, q + s)}`], 1, `The tops and the bottoms are multiplied, not added: ${p} × ${t} = ${top}, and ${q} × ${s} = ${bottom}.`],
        [[first, `= ${F(`${p} × ${s}`, `${q} × ${t}`)}`, `= ${F(p * s, q * t)}`], 1, `Each top was multiplied by the other bottom. Multiply top by top, ${p} × ${t}, and bottom by bottom, ${q} × ${s}.`],
        [[first, `Tops: ${p} × ${t} = ${top}`, `Bottoms: ${q} + ${s} = ${q + s}`, `So it is ${F(top, q + s)}.`], 2, `The bottoms are multiplied too: ${q} × ${s} = ${bottom}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: timesAnswer(z).how, steps: timesSteps(z) };
    },
    () => {
      const z = partOfPart(5), { one, two } = z, [first, ...rest] = timesSteps(z), ask = pick([
        `Vegetables grow in ${one} of a garden, and ${two} of that part is beans. What part of the whole garden is beans?`,
        `A path is ${one} mile long. You walk ${two} of it. How many miles do you walk?`,
        `A recipe needs ${one} cup of milk. You make only ${two} of the recipe. How many cups of milk do you need?`,
      ]);
      return { q: ask, ...timesAnswer(z), tip: `You need ${two} of ${one}. That is ${two} × ${one}.`, steps: [{ ...first, say: `You need ${two} of ${one}, and “of” means times here. So multiply the tops, and multiply the bottoms.` }, ...rest] };
    },
  ],
  fisdiv: [
    () => {
      const { p, s } = sharing(), { ask, thing, single } = pick(SHARES);
      return {
        q: ask(p, s), ...fr(p, s), how: `Share ${p} by ${s}: ${p} ÷ ${s} = ${F(p, s)}.`, tip: `Write it as a division first: ${p} ÷ ${s}.`,
        miss: [[s / p, `The ${p} ${thing} are shared, so ${p} goes on top.`], [1 / s, `That is the share of only 1 ${single}. There are ${p} ${thing}.`]],
        steps: [
          { say: `${p} ${thing} are cut into ${s} equal shares. So divide ${p} by ${s}.`, line: `<u>${p} ÷ ${s}</u>` },
          { say: `A division is a fraction. The ${p} that is shared goes on top, and the ${s} goes on the bottom.`, line: `= <b>${F(p, s)}</b>` },
        ],
      };
    },
    () => {
      const { p, s } = sharing(), right = `${p} ÷ ${s}`, turned = pick([true, false]);
      const no: Record<string, string> = turned ? { [F(s, p)]: `That is ${s} ÷ ${p}. The number that is divided goes on top.`, [F(1, s)]: `That is 1 ÷ ${s}. Here ${p} is divided.`, [F(p, p + s)]: `The bottom is the number that you divide by. That is ${s}.` }
        : { [`${s} ÷ ${p}`]: `That is ${F(s, p)}. The top is divided by the bottom.`, [`${p} × ${s}`]: 'The line in a fraction means divide, not times.', [`${Math.max(p, s)} − ${Math.min(p, s)}`]: 'The line in a fraction means divide, not minus.' };
      return {
        q: turned ? `Which fraction is the same as ${right}?` : `Which one is the same as ${F(p, s)}?`, ...one(turned ? F(p, s) : right, Object.keys(no)), no, how: `The line in a fraction means divide. ${F(p, s)} is the top divided by the bottom: ${right}.`,
        steps: turned ? [{ say: `The number that is divided goes on top. The other one goes on the bottom.`, line: `<u>${right}</u>` }, { say: `So ${right} is ${F(p, s)}.`, line: `= <b>${F(p, s)}</b>` }]
          : [{ say: 'The line in a fraction means divide.', line: `<u>${F(p, s)}</u>` }, { say: `Divide the top by the bottom. That is ${right}.`, line: `= <b>${right}</b>` }],
      };
    },
    () => {
      const { p, s } = find(() => ({ p: rnd(2, 17), s: rnd(3, 6) }), ({ p, s }) => gcd(p, s) === 1 && p < 3 * s), whole = Math.floor(p / s), left = p % s;
      return {
        kind: 'place', q: `Where is ${p} ÷ ${s} on this line?`, from: 0, to: 3, snap: 1 / s, every: 1 / s, marks: [0, 1, 2, 3].map(z => [z, `${z}`]), a: p / s, show: `${p} ÷ ${s} = ${F(p, s)}`, tip: `Write ${p} ÷ ${s} as a fraction. The bottom tells how many parts each whole has.`,
        how: `${p} ÷ ${s} is ${F(p, s)}. Each small part is ${F(1, s)}, so count ${p} of them from 0.`,
        steps: [
          { say: `Write the division as a fraction. The ${p} is divided, so it goes on top.`, line: `${p} ÷ ${s} = <b>${F(p, s)}</b>` },
          whole ? { say: `Each whole has ${s} parts, so ${p} parts are ${plural(whole, 'whole')} and ${left} more. Go to ${whole}, then ${plural(left, 'part')} to the right.`, line: `${p} − ${whole * s} = <b>${left}</b>` } : { say: `Each whole has ${s} parts, and you need ${p} of them. Count ${p} parts from 0.`, line: `${F(p, s)} = <b>${p}</b> × ${F(1, s)}` },
        ],
      };
    },
    () => {
      const { p, s } = sharing(), [thing, one] = pick([['liters of juice', 'liter'], ['pounds of rice', 'pound'], ['meters of ribbon', 'meter']]), first = `${s} people share ${p} ${thing} equally.`;
      const [lines, a, why] = pick<Work>([
        [[first, `Each person gets ${s} ÷ ${p} ${one}s.`, `That is ${F(s, p)} ${one}.`], 1, `The ${p} ${one}s are shared, so ${p} is divided: ${p} ÷ ${s}.`],
        [[first, `Each person gets ${p} ÷ ${s} ${one}s.`, `That is ${F(s, p)} ${one}.`], 2, `The number that is divided goes on top. So ${p} ÷ ${s} is ${F(p, s)}.`],
        [[first, `Each person gets ${p} ÷ ${s} ${one}s.`, `That is ${F(1, s)} ${one}.`], 2, `${F(1, s)} is the share of 1 ${one}. There are ${p} ${one}s, so it is ${F(p, s)}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `${p} ${one}s are shared by ${s} people: ${p} ÷ ${s} = ${F(p, s)}.`, steps: [{ say: `The ${p} ${one}s are shared. So ${p} is divided by ${s}.`, line: `<u>${p} ÷ ${s}</u>` }, { say: 'The number that is divided goes on top.', line: `= <b>${F(p, s)}</b>` }] };
    },
    () => {
      const { p, s } = find(() => sharing(7), ({ p, s }) => p < s), [thing, one] = pick([['pizzas', 'a pizza'], ['sandwiches', 'a sandwich'], ['apple pies', 'a pie']]);
      return {
        q: `Some friends share ${p} ${thing} equally. Each friend gets ${F(p, s)} of ${one}. How many friends are there?`, a: s, tip: `${F(p, s)} is a division. Which number is divided, and by what?`, how: `${F(p, s)} is ${p} ÷ ${s}. The ${p} ${thing} are divided by ${s}, so there are ${s} friends.`,
        miss: [[p, `That is how many ${thing} there are. They are divided by the bottom number.`], [p + s, 'The top and the bottom are divided, not added.'], [p * s, 'The line in a fraction means divide, not times.']],
        steps: [
          { say: `${p} ${thing} are shared by all the friends. So ${p} is divided.`, line: `${p} ÷ ? = ${F(p, s)}` },
          { say: `The bottom of a fraction is what you divide by. So there are ${s} friends.`, line: `${p} ÷ <b>${s}</b> = ${F(p, s)}` },
        ],
      };
    },
  ],
  pow10: [
    () => {
      const { z, p, x, times, sign, side, sum, right, wrong } = moved();
      return {
        q: `${sum} = ?`, a: right, tip: `Count the zeros in ${c(p)}. Then move the point ${side}, because ${sign} makes the number ${times ? 'bigger' : 'smaller'}.`, how: `${c(p)} has ${zeros(z)}, so move the point ${places(z)} ${side}: ${dec(right)}.`,
        miss: [[wrong, `The point went the wrong way. ${sign} makes the number ${times ? 'bigger, so it moves right' : 'smaller, so it moves left'}.`], ...z > 1 ? [[+(times ? right / 10 : right * 10).toFixed(6), `That is ${places(z - 1)}. ${c(p)} has ${zeros(z)}.`]] satisfies [number, string][] : [], [+(times ? right * 10 : right / 10).toFixed(6), `That is ${places(z + 1)}. ${c(p)} has only ${zeros(z)}.`]],
        steps: moveSteps(x, z, times),
      };
    },
    () => {
      const { z, p, x, times, sign, side, right } = moved(), all = Array.from({ length: z + 1 }, (_, k) => dec(times ? x * 10 ** k : x / 10 ** k));
      return {
        q: `${x} ${sign} ? = ${dec(right)}. What is the missing number?`, a: p, tip: `How many places did the point move from ${x} to ${dec(right)}?`, how: `The point moved ${places(z)} ${side}, so the missing number has ${zeros(z)}: ${c(p)}.`,
        miss: slips(p, [...[10, 100, 1000].map((n, k): [number, string] => [n, `${c(n)} has ${zeros(k + 1)}, but the point moved ${places(z)}.`]), [z, `The point moved ${places(z)}. So the missing number is a 1 with ${zeros(z)}.`]]),
        steps: [
          { say: `Follow the point from ${x} to ${dec(right)}. It moves ${places(z)} ${side}.`, line: all.join(' → ') },
          { say: `Each place is one ${sign} 10. So the missing number has ${zeros(z)}.`, line: `${x} ${sign} <b>${c(p)}</b> = ${dec(right)}` },
        ],
      };
    },
    () => {
      const { z, p, x, times, sign, side, back, sum, right, wrong } = moved(), zerosLine = `${c(p)} has ${zeros(z)}.`, off = dec(times ? right * 10 : right / 10);
      const [lines, a, why] = pick<Work>([
        [[sum, zerosLine, `Move the point ${places(z)} ${back}.`, `The answer is ${dec(wrong)}.`], 2, `${sign} makes a number ${times ? 'bigger' : 'smaller'}. So the point moves ${side}, and the answer is ${dec(right)}.`],
        [[sum, `${c(p)} has ${zeros(z + 1)}.`, `Move the point ${places(z + 1)} ${side}.`, `The answer is ${off}.`], 1, `Count only the zeros. ${zerosLine} So the answer is ${dec(right)}.`],
        ...times ? [[[sum, zerosLine, `Write ${zeros(z)} at the end.`, `The answer is ${x}${'0'.repeat(z)}.`], 2, `Zeros at the end of a decimal change nothing: ${x}${'0'.repeat(z)} is still ${x}. Move the point ${places(z)} right.`] satisfies Work] : [],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `${zerosLine} So the point moves ${places(z)} ${side}: ${dec(right)}.`, steps: moveSteps(x, z, times) };
    },
    () => {
      const [fits, not] = mix(), v = find(() => rnd(12, 98), n => n % 10 > 0) / 10, sums = new Map<string, number>();
      // A sum that is v moved k places, so v itself when k is 0.
      const add = (k: number) => { const z = rnd(1, 3), times = z < 3 && pick([true, false]); sums.set(`${dec(times ? v / 10 ** (z - k) : v * 10 ** (z + k))} ${times ? '×' : '÷'} ${c(10 ** z)}`, k); };
      while (sums.size < fits) add(0);
      while (sums.size < fits + not) add(pick([-1, 1]));
      const all = shuffle([...sums].map(([text, k]) => ({ text, fits: k === 0, is: dec(v * 10 ** k) })));
      return {
        kind: 'all', q: `Which ones are equal to ${v}?`, all: all.map(({ text, fits, is }) => ({ x: text, fits, why: `${text} = ${is}` + (fits ? '.' : `, and that is not ${v}.`) })), how: 'Move the point one place for each zero: right for ×, left for ÷. Then compare.',
        steps: all.map(({ text, fits, is }, k) => ({ say: `${k ? '' : 'Move the point one place for each zero. It goes right for × and left for ÷. '}This is ${is}, so it ${fits ? 'fits' : 'does not fit'}.`, line: `${text} = <b>${is}</b>` })),
      };
    },
    () => {
      const z = rnd(1, 3), n = 10 ** z, cents = find(() => rnd(12, 98), k => k % 10 > 0), weight = find(() => rnd(12, 98), k => k % 10 > 0), item = z === 1 ? 'notebook' : 'sticker', buy = pick([true, false]), [things, one] = [['bricks', 'brick'], ['bars of soap', 'bar'], ['nails', 'nail']][z - 1];
      const x = buy ? (n === 10 ? 10 * cents : cents) / 100 : weight, a = buy ? +(x * n).toFixed(2) : x / n, price = `$${x.toFixed(2)}`;
      return {
        q: buy ? `One ${item} costs ${price}. How much do ${c(n)} ${item}s cost?` : `${c(n)} equal ${things} weigh ${x} pounds together. How many pounds does one ${one} weigh?`, a, ...buy ? { pre: '$' } : { unit: 'pounds' },
        miss: [[+(buy ? x / n : x * n).toFixed(6), buy ? `${c(n)} ${item}s cost more than one. So multiply, and move the point right.` : `One ${one} weighs less than all of them. So divide, and move the point left.`], [+(buy ? a * 10 : a / 10).toFixed(6), `That moves the point too far. ${c(n)} has only ${zeros(z)}.`]],
        tip: buy ? `Multiply the price by ${c(n)}. Which way does the point move?` : `Divide the weight by ${c(n)}. Which way does the point move?`, how: `${buy ? price : x} ${buy ? '×' : '÷'} ${c(n)}: ${c(n)} has ${zeros(z)}, so move the point ${places(z)} ${buy ? 'right' : 'left'}. That is ${buy ? '$' : ''}${dec(a)}.`,
        steps: moveSteps(x, z, buy, buy ? `You buy ${c(n)}, so multiply by ${c(n)}. ` : `Share the weight between ${c(n)} ${things}, so divide by ${c(n)}. `),
      };
    },
  ],
  decmul: [
    () => { const t = shortDecimals(); return { q: `${t.A} × ${t.B} = ?`, a: t.right, how: pointHow(t), miss: pointSlips(t), tip: `First multiply ${t.p} × ${t.q}. Then count the decimal places in both numbers.`, steps: pointSteps(t) }; },
    () => {
      const [m, n] = find(() => [rnd(12, 48), rnd(12, 48)], ([m, n]) => m * n % 10 > 0), i1 = rnd(0, 2), i2 = rnd(i1 ? 0 : 1, 2), all = i1 + i2, A = m / 10 ** i1, B = n / 10 ** i2, at = (k: number) => dec(+(m * n / 10 ** k).toFixed(6));
      const no = Object.fromEntries((all < 3 ? [0, 1, 2, 3] : [1, 2, 3, 4]).filter(k => k !== all).map(k => [at(k), `That has ${plural(k, 'decimal place')}. ${A} has ${i1} and ${B} has ${i2}, so the answer needs ${all}.`]));
      return {
        q: `${m} × ${n} = ${c(m * n)}. So what is ${A} × ${B}?`, ...one(at(all), Object.keys(no)), no, how: `${A} has ${plural(i1, 'decimal place')} and ${B} has ${i2}. Together that is ${all}, so it is ${at(all)}.`,
        steps: [
          { say: `The digits are the same, ${c(m * n)}. Only the point is missing. ${A} has ${plural(i1, 'decimal place')}, and ${B} has ${i2}.`, line: `${i1} + ${i2} = <b>${all}</b>` },
          { say: `So the answer has ${plural(all, 'decimal place')}.`, line: `${A} × ${B} = <b>${at(all)}</b>` },
        ],
      };
    },
    () => {
      const t = find(() => shortDecimals(), ({ digits: d }) => d > 9), { p, q, i2, all, A, B, digits: d, right } = t, first = `${A} × ${B}`, by = (k: number) => dec(+(d / 10 ** k).toFixed(6)), count = `${A} has 1 decimal place, and ${B} has ${i2}.`;
      const [lines, a, why] = pick<Work>([
        [[first, `${p} × ${q} = ${d}`, `${B} has ${plural(i2, 'decimal place')}, so the answer has ${i2} too.`, `The answer is ${by(i2)}.`], 2, `The places of both numbers count. ${count} Together that is ${all}, so the answer is ${dec(right)}.`],
        [[first, `${p} + ${q} = ${p + q}`, `There are ${all} decimal places.`, `The answer is ${dec(+((p + q) / 10 ** all).toFixed(6))}.`], 1, `The digits are multiplied, not added: ${p} × ${q} = ${d}.`],
        [[first, `${p} × ${q} = ${d}`, count, `Together that is ${all}, so the answer is ${by(all + 1)}.`], 3, `${by(all + 1)} has ${all + 1} decimal places. With ${all} it is ${dec(right)}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: pointHow(t), steps: pointSteps(t) };
    },
    () => {
      const t = shortDecimals(), { p, q, i1, i2, all, A, B, digits: d, right } = t;
      return {
        q: `${A} × ? = ${right}. What is the missing number?`, a: B, tip: `Look at the digits without the points: ${p} times what is ${d}?`, how: `${p} × ${q} = ${d}. ${right} has ${all} decimal places and ${A} has 1, so the missing number has ${i2}: ${B}.`,
        miss: slips(B, [[q, `The digit is right. Now count the decimal places: ${right} has ${all}, and ${A} has 1.`], [+(q / 10 ** (i2 - 1)).toFixed(6), `The digit is right. But then the answer has ${plural(all - 1, 'decimal place')}, not ${all}.`], [+(q / 10 ** (i2 + 1)).toFixed(6), `The digit is right. But then the answer has ${all + 1} decimal places, not ${all}.`]]),
        steps: [
          { say: `Leave out the points first. ${p} times what is ${d}?`, line: `${d} ÷ ${p} = <b>${q}</b>` },
          { say: `Now count the decimal places. ${right} has ${all}, and ${A} has ${i1}. The other ${i2 > 1 ? 'ones are' : 'one is'} in the missing number.`, line: `${all} − ${i1} = <b>${i2}</b>` },
          { say: `So the missing number is a ${q} with ${plural(i2, 'decimal place')}.`, line: `${A} × <b>${B}</b> = ${right}` },
        ],
      };
    },
    () => {
      const t = shortDecimals([1]), { p, q, A, B, right } = t, { ask, unit } = pick([
        { unit: 'square meters', ask: `A table is ${A} meter wide and ${B} meter long. What is its area?` },
        { unit: 'miles', ask: `A path is ${A} mile long. You walk ${B} of it. How many miles do you walk?` },
      ]);
      return { q: ask, a: right, unit, miss: pointSlips(t), tip: `It is ${A} × ${B}. First multiply ${p} × ${q}.`, how: `It is ${A} × ${B}. ${pointHow(t)}`, steps: [{ say: unit === 'miles' ? `“${B} of it” means times ${B}.` : 'The area is width × length.', line: `${A} × ${B}` }, ...pointSteps(t)] };
    },
  ],
  xy: [
    () => {
      const { p, q } = spot(), across = pick([true, false]), name = across ? x : y;
      return {
        q: `Start at (0, 0). Go ${p} right and ${q} up. What is the ${name}-coordinate?`, a: across ? p : q, how: `The point is (${p}, ${q}). The ${name}-coordinate tells how far ${across ? 'across' : 'up'}: ${across ? p : q}.`, tip: `The ${name}-coordinate tells how far you go ${across ? 'across' : 'up'}.`,
        miss: [[across ? q : p, `That is how far ${across ? 'up' : 'across'} you go. The ${name}-coordinate tells how far ${across ? 'across' : 'up'}.`], [p + q, `Do not add. The ${name}-coordinate is only the ${across ? 'way across' : 'way up'}.`]], steps: walkTo(p, q),
      };
    },
    () => {
      const { p, q } = spot(), right = `(${p}, ${q})`, no = { [`(${q}, ${p})`]: `The ${q} is how far up. The number for across comes first.`, [`(${p < 8 ? p + 1 : 7}, ${q})`]: `Count across again. A is ${p} right of 0.`, [`(${p}, ${q < 8 ? q + 1 : 7})`]: `Count up again. A is ${q} above 0.` };
      return { q: 'Where is point A?', pic: corner([[p, q, 'A']]), ...one(right, Object.keys(no)), no, how: `A is ${p} right and ${q} up. Across comes first, so it is ${right}.`, steps: walkTo(p, q) };
    },
    () => {
      const { p, q } = find(() => spot(), ({ p, q }) => Math.abs(p - q) > 1), others = [[q, p], [p, q > 4 ? q - 2 : q + 2], [p > 4 ? p - 2 : p + 2, q]], at = shuffle([[p, q], ...others]), names = ['A', 'B', 'C', 'D'], points = at.map(([x, y], k): [number, number, string] => [x, y, names[k]]);
      const named = Object.fromEntries(points.map(([x, y, name]) => [name, [x, y]])), a = names[at.findIndex(([x, y]) => x === p && y === q)];
      return {
        q: `Which point is at (${p}, ${q})?`, pic: corner(points), a, choices: names, no: Object.fromEntries(names.filter(name => name !== a).map(name => [name, `${name} is ${named[name][0]} right and ${named[name][1]} up. ${named[name][0] === q ? 'The first number is for across.' : `You need ${p} right and ${q} up.`}`])),
        how: `Go ${p} right and then ${q} up. There is ${a}.`, steps: [...walkTo(p, q).slice(0, 1), { say: `Then go up: ${q}. You are at point ${a}.`, line: `(${p}, <b>${q}</b>)` }],
      };
    },
    () => {
      const { p, q } = spot(), right = `(${p}, ${q})`, back = `(${q}, ${p})`;
      const [lines, a, why] = pick<Work>([
        [[`Where is the point ${right}?`, 'Start at (0, 0).', `Go ${p} up.`, `Then go ${q} right.`], 2, `The first number is for across. So go ${p} right first, and then ${q} up.`],
        [[`Start at (0, 0). Go ${p} right and ${q} up.`, `Across is ${x}: ${p}.`, `Up is ${y}: ${q}.`, `The point is ${back}.`], 3, `Across comes first: ${x}, then ${y}. So the point is ${right}.`],
        [[`Start at (0, 0). Go ${p} right and ${q} up.`, `Across is ${y}: ${p}.`, `Up is ${x}: ${q}.`, `The point is ${back}.`], 1, `Across is ${x}, and up is ${y}. The point is ${right}.`],
      ]);
      return { kind: 'mistake', q: 'Which line has the mistake?', lines, a, why, how: `Go ${p} right, then ${q} up. That is ${right}.`, steps: walkTo(p, q) };
    },
    () => {
      const n = rnd(1, 9), across = pick([true, false]), name = across ? x : y, other = () => find(() => rnd(0, 9), z => z !== n), [fits, not] = mix();
      // Each point as one number: 35 is (3, 5). In most of the wrong ones, n is the other coordinate.
      const code = (mine: number, its: number) => across ? 10 * mine + its : 10 * its + mine, all = shuffle([...some(fits, () => code(n, other())), ...some(not, () => code(other(), pick([n, n, other()])))]).map(z => [Math.floor(z / 10), z % 10]);
      const seen = all.map(([p, q]) => { const its = across ? p : q; return { x: `(${p}, ${q})`, its, fits: its === n }; });
      return {
        kind: 'all', q: `Which points have ${name}-coordinate ${n}?`, all: seen.map(({ x: point, its, fits }) => ({ x: point, fits, why: `The ${name}-coordinate is the ${across ? 'first' : 'second'} number. Here it is ${its}.` })),
        how: `The ${name}-coordinate is the ${across ? 'first' : 'second'} number, because across comes first, then up. So look for ${across ? `(${n}, …)` : `(…, ${n})`}.`,
        steps: seen.map(({ x: point, its, fits }, k) => ({ say: `${k ? '' : `Across comes first, then up. So the ${name}-coordinate is the ${across ? 'first' : 'second'} number. `}In ${point} it is ${its}. ${fits ? 'It fits.' : 'It does not fit.'}`, line: `${point}: ${name} = <b>${its}</b>` })),
      };
    },
    () => {
      const { p, q } = spot(), right = rnd(1, 4), up = rnd(1, 4), across = pick([true, false]), [from, by, a] = across ? [p, right, p + right] : [q, up, q + up], name = across ? x : y;
      return {
        q: `A toy robot is at (${p}, ${q}). It goes ${right} right and ${up} up. What is its ${name}-coordinate now?`, a,
        miss: slips(a, [[across ? q + up : p + right, `That is the ${across ? y : x}-coordinate. The ${name}-coordinate tells how far ${across ? 'across' : 'up'} the robot is.`], [by, `That is how far it moves. It was at ${from} before.`], [from, `That is where it was before. It moved ${by} ${across ? 'right' : 'up'}.`]]),
        tip: `The ${name}-coordinate tells how far ${across ? 'across' : 'up'} the robot is. Where did it start?`, how: `The robot was ${from} ${across ? 'across' : 'up'}, and it goes ${by} more: ${from} + ${by} = ${a}.`,
        steps: [
          { say: `The ${name}-coordinate tells how far ${across ? 'across' : 'up'}. In (${p}, ${q}) it is the ${across ? 'first' : 'second'} number.`, line: `${name} = <b>${from}</b>` },
          { say: `The robot goes ${by} ${across ? 'right' : 'up'}. So add ${by}.`, line: `${from} + ${by} = <b>${a}</b>` },
        ],
      };
    },
  ],
};
