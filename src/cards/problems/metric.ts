// Problems for the metric ladder. They use all seven stairs and ask in four ways, so that no one trick solves them all.
import { pick, rnd, shuffle } from '../helpers';
import type { ChoiceProblem, NumberProblem, Problem } from '../types';

const PREFIXES = ['k', 'h', 'da', '', 'd', 'c', 'm'];
const num = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 8 });

interface Amount { n: number; unit: string }
/** A number and its unit stay on one line. */
const text = ({ n, unit }: Amount) => `${num(n)}\u00a0${unit}`;

/** One amount in two units that are `steps` stairs apart. places: the decimal places in the bigger unit. */
function twoWays(steps: number, places = rnd(0, Math.min(steps, 2))) {
  const base = pick(['m', 'g', 'L'] as const), units = PREFIXES.map(prefix => prefix + base), top = rnd(0, 6 - steps), digits = rnd(2, steps > 3 ? 9 : 95);
  const amount = (n: number, stair: number) => ({ n, stair, unit: units[stair] });
  return { base, units, big: amount(digits / 10 ** places, top), small: amount(digits * 10 ** (steps - places), top + steps) };
}

/** The same, to go from one unit to the other. walk: every stair on the way. sum: the calculation. */
function change(steps: number) {
  const { units, big, small } = twoWays(steps), down = rnd(0, 1) === 1, [from, to] = down ? [big, small] : [small, big];
  const stairs = units.slice(big.stair, small.stair + 1); if (!down) stairs.reverse();
  const way = stairs.join(' → ');
  return { units, from, to, down, stairs, way, walk: `${way} is ${steps} ${steps === 1 ? 'step' : 'steps'} ${down ? 'down' : 'up'}`, sum: `${num(from.n)} ${down ? '×' : '÷'} ${num(10 ** steps)} = ${num(to.n)}` };
}

/** 3.5 km = ? m */
function convert(): NumberProblem {
  const steps = pick([1, 1, 2, 2, 3, 3, 4, 5]), { from, to, down, stairs, walk, sum } = change(steps);
  const after = (k: number) => down ? from.n * 10 ** k : from.n / 10 ** k;
  return {
    q: `${text(from)} = ?`, a: to.n, unit: to.unit,
    miss: [
      [after(-steps), down ? 'The new unit is smaller, so you need more of them. Multiply.' : 'The new unit is bigger, so you need fewer of them. Divide.'],
      [after(steps - 1), `That is one step too few. Count the steps from ${from.unit} to ${to.unit}.`],
      [after(steps + 1), `That is one step too many. Count the steps from ${from.unit} to ${to.unit}.`],
    ],
    tip: `Count the steps from ${from.unit} to ${to.unit}. Do you go down or up?`,
    how: `${walk}, so ${down ? 'multiply' : 'divide'} by ${num(10 ** steps)}: ${sum}.`,
    steps: stairs.slice(1).map((unit, k) => ({
      say: `${k ? '' : `The new unit is ${down ? 'smaller, so you need more' : 'bigger, so you need fewer'} of them. `}From ${stairs[k]} to ${unit} is one step ${down ? 'down' : 'up'}. ${down ? 'Multiply' : 'Divide'} by 10.`,
      line: `${num(after(k))} ${down ? '×' : '÷'} 10 = <b>${text({ n: after(k + 1), unit })}</b>`,
    })),
  };
}

/** 3.5 km = 3,500 of which unit? */
function missingUnit(): ChoiceProblem {
  const steps = rnd(1, 3), { units, from, to, down, way, walk, sum } = change(steps), others = shuffle(units.filter(unit => unit !== from.unit && unit !== to.unit)).slice(0, 3);
  return {
    q: `${text(from)} = ${num(to.n)} ?<small>Which unit is missing?</small>`, a: to.unit, choices: shuffle([to.unit, ...others]),
    no: Object.fromEntries(others.map(unit => [unit, `${text(from)} is ${num(from.n * 10 ** (units.indexOf(unit) - from.stair))} ${unit}.`])),
    how: `${walk}, and ${sum}.`,
    steps: [
      { say: `The number got ${down ? 'bigger, so the new unit is smaller' : 'smaller, so the new unit is bigger'}. How many times? Divide the bigger number by the smaller one.`, line: `${num(Math.max(from.n, to.n))} ÷ ${num(Math.min(from.n, to.n))} = <b>${num(10 ** steps)}</b>` },
      { say: `Each step on the ladder is 10 times. ${num(10 ** steps)} is ${steps === 1 ? 'one step' : `${Array(steps).fill(10).join(' × ')}, so it is ${steps} steps`}. Go ${down ? 'down' : 'up'} from ${from.unit}. The unit is ${to.unit}.`, line: way },
    ],
  };
}

const MORE = { m: 'longer', g: 'heavier', L: 'more' }, EQUAL = 'Equal';
/** Which is longer, 5 dm or 450 cm? The other amount is equal, or one step off. */
function compare(): ChoiceProblem {
  const steps = rnd(1, 3), { base, big, small } = twoWays(steps, rnd(0, steps - 1)), other = { ...small, n: pick([small.n, small.n * 10, small.n / 10]) };
  const [first, second] = shuffle([big, other]).map(text), a = other.n === small.n ? EQUAL : text(other.n > small.n ? other : big);
  return {
    q: `Which is ${MORE[base]}, ${first} or ${second}?`, a, choices: [first, second, EQUAL],
    how: `Change both to ${small.unit}. ${text(big)} is ${text(small)}${a === EQUAL ? ', so they are equal' : `, and the other is ${text(other)}. So ${a} is ${MORE[base]}`}.`,
    steps: [
      { say: `Change both to the same unit. From ${big.unit} to ${small.unit} is ${steps === 1 ? '1 step' : `${steps} steps`} down, so multiply by ${num(10 ** steps)}.`, line: `${num(big.n)} × ${num(10 ** steps)} = <b>${text(small)}</b>` },
      { say: `The other one is ${text(other)}. ${a === EQUAL ? 'That is the same. They are equal.' : `So ${a} is ${MORE[base]}.`}`, line: `${text(small)} ${other.n === small.n ? '=' : other.n > small.n ? '&lt;' : '&gt;'} ${text(other)}` },
    ],
  };
}

/** Things split into equal parts. per: how many of the small unit make one of the big unit. */
const SPLITS = [
  { big: 'm', small: 'cm', per: 100, parts: [20, 25, 50], ask: (all: string, part: string) => `A rope is ${all} long. You cut it into pieces of ${part}. How many pieces do you get?` },
  { big: 'L', small: 'mL', per: 1000, parts: [200, 250, 500], ask: (all: string, part: string) => `A jug holds ${all}. A glass holds ${part}. How many glasses can you fill from the jug?` },
  { big: 'kg', small: 'g', per: 1000, parts: [200, 250, 500], ask: (all: string, part: string) => `You have ${all} of rice. You put ${part} in each bag. How many bags do you fill?` },
  { big: 'km', small: 'm', per: 1000, parts: [200, 250, 500], ask: (all: string, part: string) => `A race is ${all} long. One lap is ${part}. How many laps is the race?` },
  { big: 'cm', small: 'mm', per: 10, parts: [2], ask: (all: string, part: string) => `A stack of coins is ${all} tall. Each coin is ${part} thick. How many coins are in the stack?` },
];
function split(): NumberProblem {
  const { big, small, per, parts, ask } = pick(SPLITS), n = rnd(2, 6), part = pick(parts), all = n * per;
  return {
    q: ask(text({ n, unit: big }), text({ n: part, unit: small })), a: all / part,
    miss: [[all, `That is ${n} ${big} in ${small}. Now divide by ${part}.`], ...[10, 100, 1000].filter(k => k !== per).map((k): [number, string] => [n * k / part, `There are ${num(per)} ${small} in 1 ${big}.`])],
    tip: `First change ${n} ${big} to ${small}.`,
    how: `${n} ${big} is ${num(all)} ${small}, and ${num(all)} ÷ ${part} = ${all / part}.`,
    steps: [
      { say: `Change ${n} ${big} to ${small} first. There are ${num(per)} ${small} in 1 ${big}.`, line: `${n} × ${num(per)} = <b>${text({ n: all, unit: small })}</b>` },
      { say: `How many times does ${part} ${small} fit in ${num(all)} ${small}? Divide. It is ${all / part}.`, line: `${num(all)} ÷ ${part} = <b>${all / part}</b>` },
    ],
  };
}

export const metric = (): Problem => pick([convert, convert, missingUnit, compare, split])();
