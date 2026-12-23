import { box, each } from '../draw';
import { rectangle } from '../figures';
import { F, c, pick, rnd, shuffle, slips } from '../helpers';
import type { Html, Make, Stop } from '../types';
import { only, pickAll, sumOption } from './gradek2';
import type { Option } from './gradek2';
import { WHICH, digits, drawing, list, one } from './parts';
import type { Work } from './parts';

const PLACES = ['Hundreds', 'Tens', 'Ones'];
/** What each digit of a number below 1,000 is taken from. A 0 at the end needs nothing, and then the tens are last. */
const tops = (n: number) => n % 10 ? [9, 9, 10] : [9, 10];
function fromSteps(n: number): Stop[] {
  const all = tops(n), ds = digits(n);
  return [
    n % 10 ? { say: 'Trade. 1,000 is 9 hundreds, 9 tens and 10 ones.', line: '900 + 90 + 10 = 1,000' } : { say: `${n} ends in 0, so you need no ones. 1,000 is 9 hundreds and 10 tens.`, line: '900 + 100 = 1,000' },
    ...all.map((top, k) => ({ say: `${PLACES[k]}: take ${ds[k]} from ${top}.`, line: `${top} − ${ds[k]} = <b>${top - ds[k]}</b>` })),
    { say: `${n % 10 ? '' : 'The 0 stays. '}Put the digits together: ${1000 - n}.`, line: `1,000 − ${n} = <b>${1000 - n}</b>` },
  ];
}
const fromHow = (n: number) => `${list(tops(n).map((top, k) => `${top} − ${digits(n)[k]} = ${top - digits(n)[k]}`))}.${n % 10 ? '' : ' The 0 stays.'} So the answer is ${1000 - n}.`;
const fromSlips = (n: number) => slips(1000 - n, n % 10 ? [
  [999 - n, 'You took the last digit from 9. Take it from 10.'],
  ...digits(n)[1] ? [[1110 - n, 'You took every digit from 10. Only the last one comes from 10.'] as [number, string]] : [],
  [1100 - n, 'You took the hundreds from 10. Take them from 9.'],
] : [[990 - n, `The ones are 0. So the tens come from 10, not from 9.`], [1100 - n, 'You took the hundreds from 10. Take them from 9.']]);
const under1000 = () => 100 * rnd(1, 8) + 10 * rnd(0, 9) + rnd(1, 9);
const FROM_STORIES = [
  (n: number) => `You have $1,000. You pay $${n}. How many dollars are left?`,
  (n: number) => `A book has 1,000 pages. You have read ${n} of them. How many pages are left?`,
  (n: number) => `A hall has 1,000 seats. ${n} are full. How many seats are empty?`,
  (n: number) => `A race is 1,000 yards long. You have run ${n} yards. How many yards are left?`,
];

/** k × 1 or k × 0, either way around. */
function groupSteps(k: number, z: number, swapped = false): Stop[] {
  const a = k * z, last: Stop = { say: z ? `1 group of ${k} is ${k}.` : `0 groups of ${k} means no groups. So it is 0.`, line: `= <b>${a}</b>` };
  return swapped ? [{ say: `This is ${z} ${z ? 'group' : 'groups'} of ${k}.`, line: `<u>${z} × ${k}</u>` }, last]
    : [{ say: 'You can swap the two numbers. The answer stays the same.', line: `<u>${k} × ${z}</u>` }, { say: `Now it is ${z} ${z ? 'group' : 'groups'} of ${k}.`, line: `= <u><b>${z} × ${k}</b></u>` }, last];
}
const groupSlips = (k: number, z: number): [number, string][] => z ? [[1, `1 group of ${k} is ${k}, not 1.`], [k + 1, 'That is adding 1. Here you multiply.']] : [[k, `That is ${k} × 1. Here you have 0 groups.`]];
const GROUP_STORIES: [z: number, ask: (k: number) => string][] = [
  [0, k => `There are ${k} jars. Each jar has 0 beans in it. How many beans are there?`],
  [1, k => `There are ${k} cups. Each cup has 1 straw. How many straws are there?`],
  [0, k => `A pack has ${k} cards. You buy 0 packs. How many cards do you get?`],
  [1, k => `A pack has ${k} cards. You buy 1 pack. How many cards do you get?`],
  [1, k => `${k} kids each eat 1 apple. How many apples do they eat?`],
  [0, k => `You play ${k} games. You get 0 points in each one. How many points do you have?`],
];

// Numbers to multiply by 4. None of them has a quick way of its own, such as times 5 or times 9.
const FOURS = [3, 6, 7, 8, 12, 13, 14, 15, 16, 17, 18, 21, 22, 23, 24];
const doubleSteps = (k: number): Stop[] => [
  { say: `First double ${k}.`, line: `${k} + ${k} = <b>${2 * k}</b>` },
  { say: `Then double ${2 * k}. So 4 × ${k} is ${4 * k}.`, line: `${2 * k} + ${2 * k} = <b>${4 * k}</b>` },
];
const doubleHow = (k: number) => `Double ${k}: ${k} + ${k} = ${2 * k}. Double it again: ${2 * k} + ${2 * k} = ${4 * k}.`;
const doubleSlips = (k: number): [number, string][] => [[2 * k, 'That is doubled one time. Double it again.'], [2 * k + 4, 'You doubled, and then you added 4. Double it again instead.'], [3 * k, `That is 3 times ${k}. One more ${k} is missing.`], [k + 4, `You added 4. But this is 4 times ${k}.`]];
const FOUR_STORIES = [
  (k: number) => `A ticket costs $${k}. You buy 4 tickets. How many dollars do you pay?`,
  (k: number) => `A small bus has ${k} seats. How many seats do 4 of these buses have?`,
  (k: number) => `There are 4 rows of chairs. Each row has ${k} chairs. How many chairs are there?`,
  (k: number) => `A box holds ${k} pens. How many pens are in 4 boxes?`,
];

const nineSteps = (k: number): Stop[] => [
  { say: `The tens digit is one less than ${k}.`, line: `${k} − 1 = <b>${k - 1}</b>` },
  { say: `The two digits make 9. ${k - 1} and what make 9?`, line: `9 − ${k - 1} = <b>${10 - k}</b>` },
  { say: `${k - 1} ${k > 2 ? 'tens' : 'ten'} and ${10 - k} ${k < 9 ? 'ones' : 'one'} make ${9 * k}.`, line: `9 × ${k} = <b>${9 * k}</b>` },
];
const nineHow = (k: number) => `The tens digit is ${k} − 1 = ${k - 1}. The ones digit is 9 − ${k - 1} = ${10 - k}. That is ${9 * k}.`;
const nineSlips = (k: number): [number, string][] => [[9 * (k - 1), `That is 9 × ${k - 1}. You need one more 9.`], [9 * (k + 1), `That is 9 × ${k + 1}. That is one 9 too many.`], [9 + k, 'You added. Here you multiply.'], [10 * k, `That is 10 × ${k}. Take ${k} away for 9 × ${k}.`]];
const NINE_STORIES = [
  (k: number) => `A team has 9 players. How many players are in ${k} teams?`,
  (k: number) => `A book costs $9. How many dollars do ${k} books cost?`,
  (k: number) => `You put 9 photos on each page. How many photos are on ${k} pages?`,
  (k: number) => `A van has 9 seats. How many seats do ${k} vans have?`,
];

const rows = (p: number, q: number): Stop[] => [
  { say: `Area is how many squares fit inside. ${p} squares fit in one row.`, line: `1 row: ${p} squares` },
  { say: `${q} rows fit. That is ${q} times ${p} squares.`, line: `${p} × ${q} = <b>${p * q}</b>` },
];
const areaSlips = (p: number, q: number) => slips(p * q, [[2 * (p + q), 'That is the way around it. Area is the squares inside.'], [p + q, 'Do not add the two sides. Multiply them.']]);
/** A rectangle with squares only in its top row and its left column. */
function started(p: number, q: number) {
  const u = Math.min(26, 150 / q), x = 160 - u * p / 2;
  return drawing(u * q + 16, `A rectangle. ${p} squares fit in its top row, and ${q} squares fit in its left column. The rest is empty`, box(x, 8, u * p, u * q, 'k0') + each(p, i => box(x + u * i, 8, u, u, 'k1')) + each(q - 1, i => box(x, 8 + u * (i + 1), u, u, 'k1')));
}
const AREA_STORIES: [unit: string, ask: (p: number, q: number) => string][] = [
  ['foot', (p, q) => `A rug is ${p} feet long and ${q} feet wide. How many square feet of floor does it cover?`],
  ['yard', (p, q) => `A garden is ${p} yards long and ${q} yards wide. How many square yards of grass fit in it?`],
  ['foot', (p, q) => `A wall is ${p} feet long and ${q} feet high. You paint all of it. How many square feet is that?`],
];

const aroundSteps = (p: number, q: number): Stop[] => [
  { say: 'Add the length and the width. That is half of the way around.', line: `${p} + ${q} = <b>${p + q}</b>` },
  { say: `The other half is the same. So double ${p + q}.`, line: `${p + q} + ${p + q} = <b>${2 * (p + q)}</b>` },
];
const aroundHow = (p: number, q: number) => `${p} + ${q} = ${p + q}. Double it: ${p + q} + ${p + q} = ${2 * (p + q)}.`;
const aroundSlips = (p: number, q: number) => slips(2 * (p + q), [[p + q, 'That is only half of the way around. Double it.'], [p * q, 'That is the area. Add the sides instead.'], [2 * p + q, `That is only three sides. One more side of ${q} is missing.`]]);
const AROUND_STORIES = [
  (p: number, q: number) => `A yard is ${p} feet long and ${q} feet wide. A fence goes all the way around. How many feet long is the fence?`,
  (p: number, q: number) => `A pool is ${p} yards long and ${q} yards wide. You walk around it once. How many yards do you walk?`,
  (p: number, q: number) => `A picture is ${p} inches long and ${q} inches high. You put tape along all its sides. How many inches of tape do you need?`,
];

const more = (n: number, than: number) => n > than ? 'more' : 'fewer';
/** Which of these two has the bigger pieces. */
const pieces = (n: number, than: number) => n === than ? 'The bottoms are the same too. So they are the same size.' : `${n} pieces are ${more(n, than)} than ${than}. So each piece is ${n > than ? 'smaller' : 'bigger'}.`;
const compare = (t: number, p: number, q: number, so: Html): Stop[] => [
  { say: `Both have ${t} on top. So look at the bottoms, ${p} and ${q}.`, line: `${F(t, p)} <u>?</u> ${F(t, q)}` },
  { say: `${pieces(p, q)} So ${so}.`, line: `${F(t, p)} <b>${p < q ? '&gt;' : '&lt;'}</b> ${F(t, q)}` },
];
const SHARED: [thing: string, piece: string][] = [['pizza', 'slices'], ['cake', 'pieces'], ['melon', 'slices'], ['pie', 'pieces']];

/** Rounding k: the digit that changes or stays, the one that decides, and the tens or hundreds below and above. */
function rounding(k: number, to: 10 | 100) {
  const decides = Math.floor(10 * k / to) % 10, low = Math.floor(k / to) * to, up = decides > 4;
  return { decides, low, up, a: up ? low + to : low, word: to === 10 ? 'ten' : 'hundred', place: to === 10 ? 'tens' : 'hundreds', marked: `${k}`.replace(/./g, (digit, at) => at === `${k}`.length - `${to}`.length + 1 ? `<span class="${up ? 'c2' : 'c1'}">${digit}</span>` : digit) };
}
const rule = (digit: number) => digit > 4 ? `${digit} is 5 or more, so go up` : `${digit} is 4 or less, so it stays`;
function roundSteps(k: number, to: 10 | 100): Stop[] {
  const { decides, a, place, marked } = rounding(k, to);
  return [
    { say: `Look at the digit to the right of the ${place}. It is ${decides}.`, line: marked },
    { say: `${rule(decides)}. ${k} rounds to ${c(a)}.`, line: `${marked} → <b>${c(a)}</b>` },
  ];
}
const roundHow = (k: number, to: 10 | 100) => { const { decides, a, place } = rounding(k, to); return `The digit to the right of the ${place} is ${decides}. That is ${decides > 4 ? '5 or more, so go up' : '4 or less, so it stays'}: ${c(a)}.`; };
const otherWay = (k: number, to: 10 | 100): [number, string] => { const { decides, low, up } = rounding(k, to); return [up ? low : low + to, `${rule(decides)}.`]; };
const toRound = () => { let k; do k = rnd(111, 989); while (k % 10 === 0 || k % 100 < 10); return k; };

interface Unit { big: string; bigs: string; small: string; each: number; most: number }
const UNITS: Unit[] = [
  { big: 'hour', bigs: 'hours', small: 'minutes', each: 60, most: 9 },
  { big: 'minute', bigs: 'minutes', small: 'seconds', each: 60, most: 9 },
  { big: 'day', bigs: 'days', small: 'hours', each: 24, most: 5 },
];
const an = (word: string) => `${word === 'hour' ? 'An' : 'A'} ${word}`;
const timeSlip = ({ big, small, each }: Unit, k: number): [number, string] => each === 24 ? [12 * k, 'The hour hand goes around twice in a day. That is 24 hours.'] : [100 * k, `${an(big)} has 60 ${small}, not 100.`];
const timeSteps = ({ big, bigs, small, each }: Unit, k: number): Stop[] => each === 24 ? [
  { say: `Every day has 24 hours. 24 is 20 and 4. Start with ${k} × 20.`, line: `${k} × 20 = <b>${20 * k}</b>` },
  { say: `Now take the 4.`, line: `${k} × 4 = <b>${4 * k}</b>` },
  { say: `Add them. ${k} days are ${24 * k} hours.`, line: `${20 * k} + ${4 * k} = <b>${24 * k}</b>` },
] : [
  { say: `Every ${big} has 60 ${small}. 60 is 6 tens.`, line: `${k} × 6 tens = <b>${6 * k} tens</b>` },
  { say: `${6 * k} tens is ${60 * k}. So ${k} ${bigs} are ${60 * k} ${small}.`, line: `${k} × 60 = <b>${60 * k}</b>` },
];
const timeHow = ({ big, small, each }: Unit, k: number) => each === 24 ? `Every day has 24 hours. ${k} × 20 = ${20 * k} and ${k} × 4 = ${4 * k}. Add them: ${20 * k} + ${4 * k} = ${24 * k}.` : `Every ${big} has 60 ${small}. 60 is 6 tens. ${k} × 6 tens is ${6 * k} tens. That is ${60 * k}.`;
const LONG_THINGS = ['A film', 'A train ride', 'A bike ride', 'A game', 'A concert'];

export const GRADE3: Record<string, Make[]> = {
  from1000: [
    () => {
      const n = under1000();
      return { q: `1,000 − ${n} = ?`, a: 1000 - n, miss: fromSlips(n), tip: 'Take the first two digits from 9, and the last one from 10.', how: fromHow(n), steps: fromSteps(n) };
    },
    () => {
      const n = under1000();
      return {
        q: `${n} + ? = 1,000`, a: 1000 - n,
        miss: fromSlips(n), tip: `Turn it around: 1,000 − ${n}.`,
        how: `1,000 − ${n} gives the missing number. ${fromHow(n)}`,
        steps: [{ say: `Take ${n} from 1,000. Then you have the missing number.`, line: `1,000 − ${n} = ?` }, ...fromSteps(n)],
      };
    },
    () => {
      const n = 100 * rnd(1, 8) + 10 * rnd(1, 9);
      return { q: `1,000 − ${n} = ?`, a: 1000 - n, miss: fromSlips(n), tip: `${n} ends in 0. So you need no ones. What do the tens come from?`, how: fromHow(n), steps: fromSteps(n) };
    },
    () => {
      const n = pick([0, 1]) ? under1000() : 100 * rnd(1, 8) + 10 * rnd(1, 9);
      return { q: pick(FROM_STORIES)(n), a: 1000 - n, miss: [...fromSlips(n), [1000 + n, `You added. Take ${n} away from 1,000.`]], tip: `Take ${n} away from 1,000.`, how: fromHow(n), steps: [{ say: `Take ${n} away from 1,000.`, line: `1,000 − ${n}` }, ...fromSteps(n)] };
    },
    () => {
      const n = 100 * rnd(1, 8) + 10 * rnd(1, 8) + rnd(1, 8), ds = digits(n), right = ds.map((d, k) => tops(n)[k] - d), k = rnd(0, 2), slip = pick([0, 0, 1]);
      const top = tops(n).map((t, at) => at === k && !slip ? 19 - t : t), shown = ds.map((d, at) => `${PLACES[at].toLowerCase()}: ${top[at]} − ${d} = ${at === k && slip ? right[k] + 1 : top[at] - d}`);
      const why = slip ? `${top[k]} − ${ds[k]} is ${right[k]}, not ${right[k] + 1}.` : k === 2 ? `The ones come from 10. 10 − ${ds[2]} is ${right[2]}.` : `The ${PLACES[k].toLowerCase()} come from 9. Only the last digit comes from 10.`;
      return { kind: 'mistake', q: WHICH, lines: [`1,000 − ${n}`, ...shown], a: k + 1, why, how: fromHow(n), steps: fromSteps(n) };
    },
  ],
  x01: [
    () => {
      const k = rnd(2, 99), z = pick([0, 1]), swapped = pick([true, false]);
      return {
        q: `${swapped ? `${z} × ${k}` : `${k} × ${z}`} = ?`, a: k * z,
        miss: groupSlips(k, z), tip: `How much is ${z} ${z ? 'group' : 'groups'} of ${k}?`,
        how: `${swapped ? '' : `Swap: ${k} × ${z} = ${z} × ${k}. `}${z ? `One group of ${k} is ${k}.` : `Zero groups of ${k} is 0.`}`,
        steps: groupSteps(k, z, swapped),
      };
    },
    () => {
      const k = rnd(2, 99), [left, a, is] = pick([[true, 1, k], [true, 0, 0], [false, k, k]] as const);
      return {
        q: left ? `${k} × ? = ${is}` : `? × 1 = ${k}`, a,
        miss: slips(a, left ? [[1, `${k} × 1 is ${k}, not 0.`], [0, `${k} × 0 is 0, not ${k}.`], [k, `${k} × ${k} is more than ${is}.`]] : [[1, `1 × 1 is 1, not ${k}.`], [0, `0 × 1 is 0, not ${k}.`]]),
        tip: left ? `How many groups of ${k} make ${is}?` : 'Times 1 does not change a number.',
        how: left ? a ? `1 group of ${k} is ${k}. So ${k} × 1 = ${k}.` : `Only 0 groups of ${k} make 0. So ${k} × 0 = 0.` : `Times 1 gives the same number. So ${k} × 1 = ${k}.`,
        steps: left ? [{ say: `How many groups of ${k} make ${is}?`, line: `${k} × <u>?</u> = ${is}` }, { say: a ? `1 group of ${k} is ${k}.` : 'Only no groups at all make 0.', line: `${k} × <b>${a}</b> = ${is}` }]
          : [{ say: 'What number times 1 makes this?', line: `<u>?</u> × 1 = ${k}` }, { say: 'Times 1 gives the same number.', line: `<b>${k}</b> × 1 = ${k}` }],
      };
    },
    () => {
      const k = rnd(3, 12), m = pick([2, 3, 4, 5, 6, 7, 8, 9].filter(n => n !== k)), nothing = pick([true, false]), want = nothing ? 0 : k;
      const none = [sumOption(`${k} × 0`, 0, want), sumOption(`0 × ${k}`, 0, want), sumOption(`${k} − ${k}`, 0, want), sumOption(`${m} × 0`, 0, want)], same = [sumOption(`${k} × 1`, k, want), sumOption(`1 × ${k}`, k, want), sumOption(`${k} + 0`, k, want), sumOption(`${k} − 0`, k, want)], next = [sumOption(`${k} + 1`, k + 1, want), sumOption(`${k} − 1`, k - 1, want)];
      return nothing ? pickAll('Which of these make 0?', none, [...same, next[0]], fitting => only(fitting, 'makes 0.', 'make 0.'))
        : pickAll(`Which of these make ${k}?`, same, [...none.slice(0, 3), ...next], fitting => only(fitting, `makes ${k}.`, `make ${k}.`));
    },
    () => {
      const k = rnd(3, 20), m = rnd(2, 9), first = pick([0, 1]);
      if (first) {
        const [lines, a, why] = pick<Work>([
          [[`${k} × 0 + ${m}`, `= ${k} + ${m}`, `= ${k + m}`], 1, `${k} × 0 is 0 groups of ${k}. That is 0, not ${k}.`],
          [[`${k} × 0 + ${m}`, `= 0 + ${m}`, '= 0'], 2, `0 + ${m} is ${m}. Only times 0 makes 0.`],
        ]);
        return { kind: 'mistake', q: WHICH, lines, a, why, how: `${k} × 0 = 0, and 0 + ${m} = ${m}.`, steps: [{ say: `First ${k} × 0. That is 0 groups of ${k}.`, line: `<u>${k} × 0</u> + ${m}` }, { say: 'It is 0.', line: `= <u><b>0</b> + ${m}</u>` }, { say: `0 and ${m} is ${m}.`, line: `= <b>${m}</b>` }] };
      }
      const [lines, a, why] = pick<Work>([
        [[`${k} × 1 + ${m} × 0`, `= ${k} + ${m} × 0`, `= ${k} + ${m}`, `= ${k + m}`], 2, `${m} × 0 is 0 groups of ${m}. That is 0, not ${m}.`],
        [[`${k} × 1 + ${m} × 0`, `= 1 + ${m} × 0`, '= 1 + 0', '= 1'], 1, `${k} × 1 is 1 group of ${k}. That is ${k}, not 1.`],
        [[`${k} × 1 + ${m} × 0`, `= ${k} + ${m} × 0`, `= ${k} + 0`, '= 0'], 3, `${k} + 0 is ${k}. Only times 0 makes 0.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `${k} × 1 = ${k} and ${m} × 0 = 0. ${k} + 0 = ${k}.`, steps: [{ say: `First ${k} × 1. That is 1 group of ${k}.`, line: `<u>${k} × 1</u> + ${m} × 0` }, { say: `It is ${k}. Next is ${m} × 0.`, line: `= <b>${k}</b> + <u>${m} × 0</u>` }, { say: `That is 0 groups of ${m}, so 0.`, line: `= <u>${k} + <b>0</b></u>` }, { say: `${k} and 0 is ${k}.`, line: `= <b>${k}</b>` }] };
    },
    () => {
      const k = rnd(3, 30), [z, ask] = pick(GROUP_STORIES);
      return { q: ask(k), a: k * z, miss: groupSlips(k, z), tip: `Is it ${k} × 1 or ${k} × 0?`, how: z ? `It is ${k} × 1. That is ${k}.` : `It is ${k} × 0. That is 0.`, steps: groupSteps(k, z) };
    },
  ],
  x4: [
    () => {
      const k = pick(FOURS);
      return { q: `${pick([`4 × ${k}`, `${k} × 4`])} = ?`, a: 4 * k, miss: doubleSlips(k), tip: `First double ${k}: ${k} + ${k}.`, how: doubleHow(k), steps: doubleSteps(k) };
    },
    () => {
      const k = pick(FOURS), wrong: [string, string][] = [[`${k} + ${k}`, `${k} + ${k} is ${2 * k}. That is only 2 times ${k}.`], [`${2 * k} + ${k}`, `${2 * k} + ${k} is ${3 * k}. That is only 3 times ${k}.`], [`${2 * k} + 4`, `${2 * k} + 4 is ${2 * k + 4}. That is 2 times ${k}, and 4 more.`], [`${k} + 4`, `${k} + 4 is ${k + 4}. That is adding 4, not 4 times.`]], three = shuffle(wrong).slice(0, 3), twice = pick([true, false]);
      return {
        q: `Which of these is as much as 4 × ${k}?`, ...one(twice ? `${k} × 2 × 2` : `${2 * k} + ${2 * k}`, three.map(([x]) => x)),
        no: Object.fromEntries(three), how: `${doubleHow(k)}${twice ? ` × 2 means double, so that is ${k} × 2 × 2.` : ''}`,
        steps: [...doubleSteps(k), { say: `4 × ${k} is double, and double again.${twice ? ' Each × 2 means double.' : ''}`, line: `4 × ${k} = ${twice ? `${k} × 2 × 2` : `${2 * k} + ${2 * k}`}` }],
      };
    },
    () => {
      const k = pick(FOURS.filter(n => n > 3));
      return {
        q: `4 × ? = ${4 * k}`, a: k,
        miss: slips(k, [[2 * k, `4 × ${2 * k} is ${8 * k}. ${2 * k} is half of ${4 * k}. Take half again.`], [4 * k - 4, `You took 4 away. But 4 times a number makes ${4 * k}.`]]), tip: `Go back. What is half of ${4 * k}?`,
        how: `Half of ${4 * k} is ${2 * k}. Half of ${2 * k} is ${k}.`,
        steps: [
          { say: `Go back. Four times is double, and double again. So take half of ${4 * k}.`, line: `${4 * k} ÷ 2 = <b>${2 * k}</b>` },
          { say: `Take half again. So the number is ${k}.`, line: `${2 * k} ÷ 2 = <b>${k}</b>` },
        ],
      };
    },
    () => {
      const k = pick(FOURS.filter(n => n > 5));
      return { q: pick(FOUR_STORIES)(k), a: 4 * k, miss: doubleSlips(k), tip: `You need 4 times ${k}. First double ${k}.`, how: doubleHow(k), steps: doubleSteps(k) };
    },
    () => {
      const carry = pick([0, 0, 1]), k = carry ? pick([15, 16, 17, 18, 26, 27, 28]) : pick(FOURS.filter(n => n !== 4)), low = 2 * k - 10;
      const [lines, a, why] = carry ? [[`4 × ${k}`, `${k} + ${k} = ${low}`, `${low} + ${low} = ${2 * low}`], 1, `${k % 10} + ${k % 10} is ${2 * (k % 10)}. The ten from it is missing. ${k} + ${k} is ${2 * k}.`] satisfies Work : pick<Work>([
        [[`4 × ${k}`, `${k} + ${k} = ${2 * k}`, `${2 * k} + ${k} = ${3 * k}`], 2, `That is only 3 times ${k}. Double the ${2 * k}, so add ${2 * k} again.`],
        [[`4 × ${k}`, `${k} + ${k} = ${2 * k}`, `${2 * k} + 4 = ${2 * k + 4}`], 2, `This adds 4. Double the ${2 * k} instead.`],
        [[`4 × ${k}`, `${k} + 2 = ${k + 2}`, `${k + 2} + 2 = ${k + 4}`], 1, `This adds 2. To double ${k}, add ${k}.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: doubleHow(k), steps: doubleSteps(k) };
    },
  ],
  nine: [
    () => {
      const k = rnd(2, 9);
      return { q: `${pick([`9 × ${k}`, `${k} × 9`])} = ?`, a: 9 * k, miss: nineSlips(k), tip: `The tens digit is one less than ${k}. Then find the ones: the two digits make 9.`, how: nineHow(k), steps: nineSteps(k) };
    },
    () => {
      const k = rnd(2, 9), t = k - 1, o = 10 - k;
      return {
        q: `${pick([`9 × ? = ${9 * k}`, `? × 9 = ${9 * k}`])}`, a: k,
        miss: slips(k, [[t, `9 × ${t} is ${9 * t}. That is one 9 too few.`], [k + 1, `9 × ${k + 1} is ${9 * (k + 1)}. That is one 9 too many.`], [o, `${o} is only the ones digit. Look at the tens.`]]), tip: `Look at the tens digit of ${9 * k}. The number is one more.`,
        how: `The tens digit of ${9 * k} is ${t}. The number is one more. So it is ${k}.`,
        steps: [
          { say: `The digits of ${9 * k} make 9. So it is in the nine table.`, line: `${t} + ${o} = <b>9</b>` },
          { say: `The tens digit is ${t}. It is one less than the number.`, line: `${t} + 1 = <b>${k}</b>` },
          { say: `So the number is ${k}.`, line: `9 × <b>${k}</b> = ${9 * k}` },
        ],
      };
    },
    () => {
      const option = (n: number): Option => { const [t, o] = digits(n), fits = n % 9 === 0; return { x: `${n}`, fits, why: `${t} + ${o} = ${t + o}${fits ? `. ${n} is 9 × ${n / 9}.` : ', not 9.'}`, line: `${t} + ${o} = <b>${t + o}</b>` }; };
      const ks = shuffle([2, 3, 4, 5, 6, 7, 8, 9]), bad = new Set(ks.flatMap(k => shuffle([9 * k - 1, 9 * k + 1, 9 * k + 10])).filter(n => n < 100 && n % 9));
      return pickAll('Which of these numbers are in the 9 times table?', ks.map(k => option(9 * k)), [...bad].map(option), fitting => `The two digits make 9. ${only(fitting, 'fits.', 'fit.')}`);
    },
    () => {
      const k = rnd(3, 9);
      return { q: pick(NINE_STORIES)(k), a: 9 * k, miss: nineSlips(k), tip: `You need 9 × ${k}. The tens digit is one less than ${k}.`, how: nineHow(k), steps: nineSteps(k) };
    },
    () => {
      const k = pick([3, 4, 6, 7, 8]), t = k - 1, o = 10 - k, work = (tens: Html, ones: Html, a: number | string): Html[] => [`9 × ${k}`, `tens: ${tens}`, `ones: ${ones}`, `answer: ${a}`];
      const [lines, a, why] = pick<Work>([
        [work(`${k}`, `9 − ${k} = ${9 - k}`, `${k}${9 - k}`), 1, `The tens digit is one less than ${k}. So it is ${t}.`],
        [work(`${k} − 1 = ${t}`, `10 − ${t} = ${10 - t}`, `${t}${10 - t}`), 2, `The two digits make 9, not 10. 9 − ${t} is ${o}.`],
        [work(`${k} − 1 = ${t}`, `9 − ${k} = ${9 - k}`, `${t}${9 - k}`), 2, `Take away the tens digit. It is ${t}, not ${k}. 9 − ${t} is ${o}.`],
        [work(`${k} − 1 = ${t}`, `9 − ${t} = ${o}`, `${o}${t}`), 3, `${t} is the tens digit. So it comes first: ${9 * k}.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: nineHow(k), steps: nineSteps(k) };
    },
  ],
  arect: [
    () => {
      const p = rnd(3, 10), q = rnd(2, 9);
      return { q: `A rectangle is ${p} by ${q}. What is its area?`, a: p * q, miss: areaSlips(p, q), tip: `One row has ${p} squares. How many are in ${q} rows?`, how: `${q} rows of ${p} squares: ${p} × ${q} = ${p * q}.`, steps: rows(p, q) };
    },
    () => {
      const q = rnd(3, 6), p = rnd(q, 9);
      return {
        q: 'How many of these squares fill the whole rectangle?', a: p * q, pic: started(p, q),
        miss: slips(p * q, [[p + q - 1, 'You counted only the squares that are drawn. Fill the empty part too.'], [p + q, 'You added a row and a column. Multiply them.'], [2 * (p + q), 'That is the way around it. Count the squares inside.']]), tip: 'How many squares are in one row? How many rows fit?',
        how: `${q} rows of ${p} squares: ${p} × ${q} = ${p * q}.`,
        steps: rows(p, q),
      };
    },
    () => {
      const p = rnd(3, 9), q = rnd(2, 9), area = p * q;
      return {
        q: `The area of this rectangle is ${area}. How long is the side with the ?`, a: q, pic: rectangle(p, [q, '?'], `area ${area}`),
        miss: [[area - p, `Do not take away. ${p} times what makes ${area}?`], [area, 'That is the whole area. How many rows is it?']], tip: `One row has ${p} squares. How many rows make ${area}?`,
        how: `${p} times what makes ${area}? ${p} × ${q} = ${area}.`,
        steps: [
          { say: 'Length times width is the area.', line: `${p} × <u>?</u> = ${area}` },
          { say: `Count by ${p}s until ${area}. That takes ${q} rows.`, line: `${p} × <b>${q}</b> = ${area}` },
        ],
      };
    },
    () => {
      const q = rnd(3, 8), p = q + rnd(1, 4), [unit, ask] = pick(AREA_STORIES);
      return { q: ask(p, q), a: p * q, miss: areaSlips(p, q), tip: `A square ${unit} is a square with sides of 1 ${unit}. How many fit in one row?`, how: `One row has ${p} squares, and ${q} rows fit. ${p} × ${q} = ${p * q}.`, steps: rows(p, q) };
    },
    () => {
      const q = rnd(6, 9), p = pick([3, 4, 6, 7, 8, 9].filter(n => n !== q && n * q !== 2 * (n + q))), rest = q - 5, start = `area of ${p} by ${q}`;
      const [lines, a, why] = pick<Work>([
        [[start, `1 row: ${p} squares`, `${q} rows: ${p} + ${q} = ${p + q}`], 2, `${q} rows of ${p} means ${q} times ${p}. That is ${p * q}.`],
        [[start, `${p} + ${q} = ${p + q}`, `${p + q} + ${p + q} = ${2 * (p + q)}`], 1, `This goes around the edge. The area is inside: ${p} × ${q}.`],
        [[start, `1 row: ${p} squares`, `${q} rows: ${p} × ${q} = ${p * (q - 1)}`], 2, `${p * (q - 1)} is only ${q - 1} rows. One more row of ${p} makes ${p * q}.`],
        [[start, `5 rows: 5 × ${p} = ${5 * p}`, `${rest} more: ${rest} × ${p} = ${rest * p}`, `all: ${5 * p} − ${rest * p} = ${5 * p - rest * p}`], 3, `The ${rest} more ${rest > 1 ? 'rows come' : 'row comes'} to the 5 rows. So add: ${5 * p} + ${rest * p} = ${p * q}.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: `${q} rows of ${p} squares: ${p} × ${q} = ${p * q}.`, steps: rows(p, q) };
    },
  ],
  perim: [
    () => {
      const p = rnd(3, 15), q = rnd(2, 9);
      return { q: `A rectangle is ${p} by ${q}. What is its perimeter?`, a: 2 * (p + q), miss: aroundSlips(p, q), tip: `Add ${p} and ${q}. Then double that.`, how: aroundHow(p, q), steps: aroundSteps(p, q) };
    },
    () => {
      const q = rnd(2, 12), p = rnd(q + 1, Math.min(3 * q, 15));
      return { q: 'How far is it all the way around this rectangle?', a: 2 * (p + q), pic: rectangle(p, q), miss: aroundSlips(p, q), tip: 'The side across from each number is just as long.', how: aroundHow(p, q), steps: aroundSteps(p, q) };
    },
    () => {
      const q = rnd(2, 9), p = q + rnd(1, 6), all = 2 * (p + q);
      return {
        q: `This rectangle has a perimeter of ${all}. How long is the side with the ?`, a: q, pic: rectangle(p, [q, '?']),
        miss: slips(q, [[all - p, `That is the other three sides together. There are two sides of ${p}.`], [all - 2 * p, 'That is both missing sides together. Take half.'], [p + q, `That is half of the way around. Take the ${p} away.`]]), tip: `Half of the way around is one long side and one short side. What is half of ${all}?`,
        how: `Half of ${all} is ${p + q}. ${p + q} − ${p} = ${q}.`,
        steps: [
          { say: 'A long side and a short side are half of the way around. So take half.', line: `${all} ÷ 2 = <b>${p + q}</b>` },
          { say: `The long side is ${p}. Take it away.`, line: `${p + q} − ${p} = <b>${q}</b>` },
        ],
      };
    },
    () => {
      const q = rnd(3, 12), p = q + rnd(1, 8);
      return { q: pick(AROUND_STORIES)(p, q), a: 2 * (p + q), miss: aroundSlips(p, q), tip: 'You go along all four sides. Two are long and two are short.', how: aroundHow(p, q), steps: aroundSteps(p, q) };
    },
    () => {
      const q = rnd(3, 9), p = q + pick([1, 2, 4, 5, 6]), s = p + q, start = `around ${p} by ${q}`;
      const [lines, a, why] = pick<Work>([
        [[start, `${p} + ${q} = ${s}`, `perimeter = ${s}`], 2, `${s} is only two sides. There are four. So double ${s}.`],
        [[start, `${p} × ${q} = ${p * q}`, `perimeter = ${p * q}`], 1, `${p} × ${q} is the area, the squares inside. Add the sides for the way around.`],
        [[start, `${p} + ${q} = ${s}`, `${s} + 2 = ${s + 2}`], 2, `This adds 2. To double ${s}, add ${s}.`],
        [[start, `${p} + ${p} = ${2 * p}`, `${q} + ${q} = ${2 * q}`, `${2 * p} + ${q} = ${2 * p + q}`], 3, `Both short sides count. Together they are ${2 * q}, not ${q}.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: aroundHow(p, q), steps: aroundSteps(p, q) };
    },
  ],
  unitf: [
    () => {
      const t = rnd(1, 4), p = rnd(t + 1, 8), q = p + rnd(1, 4), [first, second] = shuffle([p, q]);
      return {
        q: `Which is bigger, ${F(t, first)} or ${F(t, second)}?`, a: `${t}/${p}`, choices: [`${t}/${first}`, `${t}/${second}`],
        no: { [`${t}/${q}`]: pieces(q, p) },
        how: `Cutting into ${p} makes bigger pieces than cutting into ${q}. So ${F(t, p)} is bigger than ${F(t, q)}.`,
        steps: compare(t, first, second, `${F(t, p)} is bigger`),
      };
    },
    () => {
      const p = rnd(2, 5), t = pick([1, 2, 3, 4].filter(n => n < p)), q = 2 * p, finer = pick([true, false]), n = finer ? t : 2 * t, asked = finer ? F(t, q) : F(t, p), given = finer ? F(t, p) : F(t, q);
      return {
        kind: 'place', q: `Here is ${given}. Where is ${asked}?`, from: 0, to: 1, snap: 1 / q, every: 1 / q, marks: [[0, '0'], [finer ? 2 * t / q : t / q, given], [1, '1']], a: n / q, show: asked,
        miss: slips(n / q, finer ? [[3 * t / q, `That is more than ${given}. But ${q} pieces are smaller than ${p} pieces.`], [1 - t / q, 'You started at 1. Start at 0.']] : [[(t - 1) / q, `That is less than ${given}. But ${p} pieces are bigger than ${q} pieces.`], [1 - n / q, 'You started at 1. Start at 0.']]),
        tip: `Both have ${t} on top. Which has the smaller pieces?`,
        how: finer ? `The line has ${q} equal parts. ${asked} is ${n} of them. It is less than ${given}, because the pieces are smaller.` : `A piece of ${F(1, p)} is as long as 2 small parts here. So ${asked} is ${n} small parts from 0.`,
        steps: finer ? [
          { say: `The bottom of ${asked} is ${q}. The line from 0 to 1 has ${q} equal parts. So each one is ${F(1, q)}.`, line: t > 1 ? `1 part = ${F(1, q)}` : `${q} equal parts` },
          { say: `The top is ${t}. So go ${t} ${t > 1 ? 'parts' : 'part'} from 0.`, line: `${t} ${t > 1 ? 'parts' : 'part'} = <b>${asked}</b>` },
        ] : [
          { say: `The bottom of ${asked} is ${p}. The line has ${q} small parts. So each piece of ${F(1, p)} is 2 small parts.`, line: `${F(1, p)} = 2 small parts` },
          { say: `The top is ${t}. So go ${t > 1 ? `${t} times ` : ''}2 small parts from 0.`, line: `${t} × 2 = <b>${n}</b>` },
        ],
      };
    },
    () => {
      const t = pick([1, 2]), k = rnd(t === 1 ? 5 : 6, 9), from = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
      const option = (n: number): Option => ({ x: F(t, n), fits: n < k, why: pieces(n, k), line: `${F(t, n)} <b>${n === k ? '=' : n > k ? '&lt;' : '&gt;'}</b> ${F(t, k)}` }), low = from(t + 1, k - 1).map(option), high = from(k + 1, 12).map(option), same = option(k);
      return pickAll(`Which of these are bigger than ${F(t, k)}?`, low, [...high, same], fitting => `Every top is ${t}. A smaller bottom means bigger pieces: ${list(fitting.map(o => o.x))}.`,
        { say: `Every top is ${t}. So look at the bottoms. Is each one more or less than ${k}?`, line: F(t, k) });
    },
    () => {
      const [thing, piece] = pick(SHARED), t = rnd(2, 3), p = pick([4, 5, 6, 8]), q = pick([6, 8, 10, 12].filter(n => n > p)), [x, y] = shuffle([p, q]), name = (n: number) => `The one with ${n}`, SAME = 'Both are the same';
      return {
        q: `Two ${thing}s are the same size. One is cut into ${x} equal ${piece}, and one into ${y}. You eat ${t} ${piece}. Which ${thing} gives you more?`, a: name(p), choices: [name(x), name(y), SAME],
        no: { [name(q)]: `More ${piece} means that each one is smaller.`, [SAME]: `You eat ${t} each time. But the ${piece} are not the same size.` },
        how: `Cutting into ${p} makes bigger ${piece} than cutting into ${q}. So ${F(t, p)} is more than ${F(t, q)}.`,
        steps: compare(t, x, y, `the one with ${p} gives you more`),
      };
    },
    () => {
      const t = rnd(1, 5), k = rnd(t + 3, 12), bigger = pick([true, false]), a = bigger ? k - 1 : k + 1;
      return {
        q: `${F(t, '?')} is ${bigger ? 'bigger' : 'smaller'} than ${F(t, k)}. What is the ${bigger ? 'biggest' : 'smallest'} whole number that ? can be?`, a,
        miss: [[k, `Then both are ${F(t, k)}. They are the same size.`], [bigger ? k + 1 : k - 1, `${F(t, bigger ? k + 1 : k - 1)} is ${bigger ? 'smaller' : 'bigger'} than ${F(t, k)}. Think of the size of the pieces.`]], tip: `You need ${bigger ? 'bigger' : 'smaller'} pieces. Is that more pieces or fewer?`,
        how: `${bigger ? 'Bigger' : 'Smaller'} pieces means ${bigger ? 'fewer' : 'more'} of them. So ? is ${bigger ? 'less' : 'more'} than ${k}. The ${bigger ? 'biggest' : 'smallest'} is ${a}.`,
        steps: [
          { say: `The tops are the same. ${bigger ? 'Bigger' : 'Smaller'} pieces means ${bigger ? 'fewer' : 'more'} of them. So ? is ${bigger ? 'less' : 'more'} than ${k}.`, line: `? ${bigger ? '&lt;' : '&gt;'} ${k}` },
          { say: `The ${bigger ? 'biggest number below' : 'smallest number above'} ${k} is ${a}.`, line: `${F(t, `<b>${a}</b>`)} ${bigger ? '&gt;' : '&lt;'} ${F(t, k)}` },
        ],
      };
    },
  ],
  round: [
    () => {
      const k = toRound(), to = pick([10, 100] as const), { a, decides, word, place } = rounding(k, to), other = to === 10 ? 100 : 10;
      return {
        q: `Round ${k} to the nearest ${word}.`, a,
        miss: slips(a, [otherWay(k, to), [rounding(k, other).a, `That is the nearest ${rounding(k, other).word}. You need the nearest ${word}.`]]), tip: `Look at the digit to the right of the ${place}. It is ${decides}.`,
        how: roundHow(k, to), steps: roundSteps(k, to),
      };
    },
    () => {
      const to = pick([10, 100] as const), a = to === 10 ? 10 * rnd(12, 98) : 100 * rnd(2, 8), u = to / 10, near = shuffle([-5, -4, -3, -2, -1, 1, 2, 3, 4]).map(k => a + u * k + (u > 1 ? rnd(1, 9) : 0)).filter(k => rounding(k, to).a === a), far = shuffle([-9, -8, -7, -6, 5, 6, 7, 8]).map(k => a + u * k + (u > 1 ? rnd(1, 9) : 0));
      const option = (k: number): Option => ({ x: `${k}`, fits: rounding(k, to).a === a, why: `${rule(rounding(k, to).decides)}. ${k} rounds to ${rounding(k, to).a}.`, line: `${rounding(k, to).marked} → <b>${rounding(k, to).a}</b>` });
      return pickAll(`Which of these round to ${a}, to the nearest ${rounding(a, to).word}?`, near.map(option), far.map(option), fitting => `Look at the digit to the right of the ${rounding(a, to).place}. ${only(fitting, `goes to ${a}.`, `go to ${a}.`)}`);
    },
    () => {
      const to = pick([10, 100] as const);
      let k; do k = toRound(); while (rounding(k, to).a % (10 * to) === 0);
      const { a, word, place } = rounding(k, to), from = Math.floor(k / (10 * to)) * 10 * to, end = from + 10 * to;
      return {
        kind: 'place', q: `Round ${k} to the nearest ${word}. Where is that on the line?`, from, to: end, snap: to, every: to, marks: [[from, c(from)], [end, c(end)]], a, show: c(a),
        miss: [otherWay(k, to)], tip: `The small lines are the ${place}. Between which two of them is ${k}?`,
        how: roundHow(k, to), steps: roundSteps(k, to),
      };
    },
    () => {
      const h = rnd(1, 9), t = rnd(2, 8), o = pick(t > 4 ? [1, 2, 3, 4] : [6, 7, 8, 9]), any = rnd(1, 9), of = (ones: number) => 100 * h + 10 * t + ones, first = (k: number) => `${k} to the nearest ten`, low = rnd(1, 4), high = rnd(6, 9);
      const { k, lines, a, why } = pick([
        { k: of(o), lines: [first(of(o)), `look at the ${t}`, t > 4 ? `${t} is 5 or more: go up` : `${t} is 4 or less: stay`, `answer: ${of(t > 4 ? 10 : 0)}`], a: 1, why: `${t} is the tens digit. Look at the digit to the right of it, the ${o}.` },
        { k: of(low), lines: [first(of(low)), `look at the ${low}`, `${low} is 4 or less: go down`, `answer: ${of(-10)}`], a: 2, why: `4 or less means that the ${t} stays. ${of(low)} is closer to ${of(0)} than to ${of(-10)}.` },
        { k: of(high), lines: [first(of(high)), `look at the ${high}`, `${high} is 5 or more: go up`, `answer: ${of(10 + high)}`], a: 3, why: `The next ten is ${of(10)}. The ones turn into 0.` },
        { k: of(5), lines: [first(of(5)), 'look at the 5', '5 is the middle: stay', `answer: ${of(0)}`], a: 2, why: '5 is in the middle. People agreed that it goes up.' },
        { k: of(any), lines: [first(of(any)), `look at the ${any}`, any > 4 ? `${any} is 5 or more: go up` : `${any} is 4 or less: stay`, `answer: ${100 * (h + (t > 4 ? 1 : 0))}`], a: 3, why: `That is the nearest hundred. The nearest ten is ${rounding(of(any), 10).a}.` },
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: roundHow(k, 10), steps: roundSteps(k, 10) };
    },
    () => {
      const to = pick([10, 100] as const), t = to * rnd(2, 9), smallest = pick([true, false]), half = to / 2, a = smallest ? t - half : t + half - 1, word = rounding(t, to).word;
      return {
        q: `You round a whole number to the nearest ${word}, and you get ${t}. What is the ${smallest ? 'smallest' : 'biggest'} number it can be?`, a,
        miss: smallest ? [[a + 1, `${a} rounds up to ${t} too.`], [t, `${t - 1} rounds to ${t} too. So smaller numbers work.`], [a - 1, `${a - 1} rounds down to ${t - to}.`]] : [[a + 1, `${a + 1} is in the middle, so it goes up to ${c(t + to)}.`], [t, `${t + 1} rounds to ${t} too. So bigger numbers work.`], [a - 1, `${a} rounds to ${t} too.`]],
        tip: smallest ? `It is below ${t}, but it still goes up. Where do numbers start to go up?` : `It is above ${t}, but it does not go up yet. Where do numbers start to go up?`,
        how: smallest ? `${a} is in the middle of ${t - to} and ${t}, so it goes up. ${a - 1} goes down.` : `${a + 1} is in the middle of ${t} and ${c(t + to)}, so it goes up. ${a} still goes down to ${t}.`,
        steps: smallest ? [
          { say: `The middle of ${t - to} and ${t} is ${a}. Numbers below it go down.`, line: `${a - 1} → ${t - to}` },
          { say: `The middle goes up. So ${a} is the smallest.`, line: `<b>${a}</b> → ${t}` },
        ] : [
          { say: `The middle of ${t} and ${c(t + to)} is ${a + 1}. It goes up.`, line: `${a + 1} → ${c(t + to)}` },
          { say: `The number before it still goes to ${t}. So ${a} is the biggest.`, line: `<b>${a}</b> → ${t}` },
        ],
      };
    },
  ],
  hour: [
    () => {
      const unit = pick(UNITS), { big, bigs, small, each } = unit, k = rnd(2, unit.most);
      return { q: `How many ${small} are in ${k} ${bigs}?`, a: each * k, miss: [timeSlip(unit, k), [each + k, `You added. Every ${big} has ${each} ${small}, so multiply.`]], tip: each === 24 ? `Every day has 24 hours. 24 is 20 and 4. Do ${k} × 20 and ${k} × 4, then add.` : `Every ${big} has 60 ${small}. 60 is 6 tens. What is ${k} × 6 tens?`, how: timeHow(unit, k), steps: timeSteps(unit, k) };
    },
    () => {
      const unit = pick(UNITS), { big, bigs, small, each } = unit, k = rnd(2, each === 24 ? 4 : unit.most), all = each * k, counted = Array.from({ length: k }, (_, i) => 24 * (i + 1)).join(', ');
      return {
        q: `${all} ${small} is how many ${bigs}?`, a: k,
        miss: slips(k, [[all - each, `You took one ${big} away. How many times does ${each} fit in ${all}?`], ...each === 24 ? [[2 * k, 'That is for 12 hours. A whole day has 24.'] as [number, string]] : []]), tip: `Every ${big} has ${each} ${small}. How many times does ${each} fit in ${all}?`,
        how: each === 24 ? `Count by 24: ${counted}. That is ${k} days.` : `${all} is ${6 * k} tens, and 60 is 6 tens. ${6 * k} ÷ 6 = ${k}.`,
        steps: each === 24 ? [
          { say: 'Every day has 24 hours. Count by 24.', line: counted },
          { say: `You said ${k} numbers. So it is ${k} days.`, line: `${all} ÷ 24 = <b>${k}</b>` },
        ] : [
          { say: `Every ${big} has 60 ${small}. 60 is 6 tens, and ${all} is ${6 * k} tens.`, line: `${all} = <b>${6 * k} tens</b>` },
          { say: `How many times do 6 tens fit in ${6 * k} tens? ${k} times. So it is ${k} ${bigs}.`, line: `${6 * k} ÷ 6 = <b>${k}</b>` },
        ],
      };
    },
    () => {
      const unit = pick(UNITS), { bigs, small, each } = unit, k = rnd(2, each === 24 ? 3 : 4), is = each * k, n = pick(each === 24 ? [20 * k, is, is + 2, is - 4] : [is + 20, is, is + 10 * k, is - 10]), SAME = 'They are the same';
      const [x, y] = [`${k} ${bigs}`, `${n} ${small}`], a = n === is ? SAME : is > n ? x : y, now = `${k} ${bigs} are ${is} ${small}.`;
      return {
        q: 'Which is longer?', a, choices: [x, y, SAME],
        no: Object.fromEntries([x, y, SAME].filter(s => s !== a).map(s => [s, `${now} Now compare ${is} and ${n}.`])),
        how: `${now} ${n === is ? 'So they are the same.' : `${Math.max(is, n)} is more than ${Math.min(is, n)}. So ${a} is longer.`}`,
        steps: [...timeSteps(unit, k), { say: `Now compare ${is} and ${n} ${small}. ${n === is ? 'They are the same.' : `${a} is longer.`}`, line: `${is} <b>${n === is ? '=' : is > n ? '&gt;' : '&lt;'}</b> ${n}` }],
      };
    },
    () => {
      const thing = pick(LONG_THINGS), h = rnd(1, 2), m = 5 * rnd(2, 11), hours = `${h} ${h > 1 ? 'hours' : 'hour'}`, all = 60 * h + m;
      return pick([true, false]) ? {
        q: `${thing} takes ${hours} and ${m} minutes. How many minutes is that?`, a: all,
        miss: slips(all, [[100 * h + m, 'An hour has 60 minutes, not 100.'], [h + m, `You added ${h}. But ${hours} is ${60 * h} minutes.`], [60 * h, `That is only the ${hours}. Add the ${m} minutes.`]]), tip: `How many minutes are in ${hours}?`,
        how: `${hours} is ${60 * h} minutes. ${60 * h} + ${m} = ${all}.`,
        steps: [{ say: `An hour has 60 minutes. So ${hours} ${h > 1 ? `are ${60 * h}` : 'is 60'} minutes.`, line: h > 1 ? `2 × 60 = <b>120</b>` : '1 hour = 60 minutes' }, { say: `Add the ${m} minutes.`, line: `${60 * h} + ${m} = <b>${all}</b>` }],
      } : {
        q: `${thing} takes ${all} minutes. How many minutes longer than ${hours} is that?`, a: m,
        miss: slips(m, [[all - 100 * h, 'An hour has 60 minutes, not 100.'], [all - h, `You took ${h} away. But ${hours} is ${60 * h} minutes.`]]).filter(([n]) => n > 0), tip: `How many minutes are in ${hours}?`,
        how: `${hours} is ${60 * h} minutes. ${all} − ${60 * h} = ${m}.`,
        steps: [{ say: `An hour has 60 minutes. So ${hours} ${h > 1 ? `are ${60 * h}` : 'is 60'} minutes.`, line: h > 1 ? `2 × 60 = <b>120</b>` : '1 hour = 60 minutes' }, { say: `Take that away from ${all}.`, line: `${all} − ${60 * h} = <b>${m}</b>` }],
      };
    },
    () => {
      const unit = pick(UNITS), { big, bigs, small, each } = unit, k = rnd(2, each === 24 ? 4 : 9), known = `1 ${big} = ${each} ${small}`, wrong = each === 24 ? 12 : 100, start = `${k} ${bigs} in ${small}`;
      const [lines, a, why] = pick<Work>([
        [[start, `1 ${big} = ${wrong} ${small}`, `${k} × ${wrong} = ${k * wrong}`], 1, each === 24 ? 'The hour hand goes around twice in a day. That is 24 hours.' : `${an(big)} has 60 ${small}, not 100.`],
        [[start, known, `${each} + ${k} = ${each + k}`], 2, `Every one of the ${k} ${bigs} has ${each} ${small}. So multiply: ${k} × ${each}.`],
        each === 24 ? [[start, known, `${k} × 20 = ${20 * k}`, `${k} × 4 = ${4 * k + 4}`], 3, `${k} × 4 is ${4 * k}, not ${4 * k + 4}.`] : [[start, known, `${k} × 60 = ${6 * k}`], 2, `${k} × 6 is ${6 * k}. But 60 is 6 tens. So it is ${6 * k} tens, and that is ${60 * k}.`],
      ]);
      return { kind: 'mistake', q: WHICH, lines, a, why, how: timeHow(unit, k), steps: timeSteps(unit, k) };
    },
  ],
};
