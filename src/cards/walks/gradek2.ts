import { G, arc, arrow, box, dot, each, grid, hop, line, nline, polar, say, shape } from '../draw';
import type { Point } from '../draw';
import type { Html } from '../types';
import { M, S, pic } from '../walk';
import type { Stop } from '../types';

/** Square blocks, u wide, in rows of `per`. (x, y) is the corner of the first one. */
const blocks = (n: number, x: number, y: number, u: number, k = 'k1', per = n, a: (i: number) => string = () => '') => each(n, i => box(x + u * (i % per), y + u * Math.floor(i / per), u, u, k, a(i)));
const frame = (x: number, y: number, u: number) => grid(x, y, 5, 2, u, 'none') + line(`M${x} ${y}h${5 * u}v${2 * u}h${-5 * u}Z`, 'w0');
/** Makes something wait, so that things show one after another, like when you count. */
const wait = (i: number, gap = .3) => `style="transition-delay:${(.2 + gap * i).toFixed(2)}s"`;
/** Numbers that are counted out, u apart. */
const count = (ns: number[], x: number, y: number, u: number, k: string, first: number, last?: number, gap = .3) => G(S(first, last), ns.map((n, i) => say(x + u * i, y, n, k, `${S(first)} ${wait(i, gap)}`)).join(''));
/** Shows in some steps, and moves. These need an element each, because what has a data-on only fades. */
const moving = (at: string, places: Record<number, string>, s: Html) => G(at, G(M(places), s));
const from = (a: number, n: number) => Array.from({ length: n }, (_, i) => a + i);
/** A bracket under something, with its number. */
const under = (x: number, y: number, w: number, s: string | number, k = '', a = '') => G(a, line(`M${x} ${y}v7h${w}v-7`, 'w0') + say(x + w / 2, y + 29, s, `big2 ${k}`));

// A ten frame with n blocks, which are put in at one step. At another the empty boxes are filled, and at the last one it turns around.
const tenFrame = (n: number, first: number, put: number, fill: number, turn: number) => { const spot = (i: number): Point => [50 + 44 * (i % 5), 31 + 44 * Math.floor(i / 5)], empty = from(n, 10 - n);
  return pic(150, G('transform="translate(160 75)"', G(M({ [first]: 'none', [turn]: 'rotate(180deg)' }), frame(-110, -44, 44) + blocks(n, -110, -44, 44, 'k1', 5, i => `${S(put)} ${wait(i, .15)}`) + empty.map((b, i) => box(spot(b)[0] - 160, spot(b)[1] - 75, 44, 44, 'k2', `${S(fill)} ${wait(i)}`)).join('')))
    + G(S(fill, turn - 1), empty.map((b, i) => say(spot(b)[0] + 22, spot(b)[1] + 29, i + 1, 'big2 t2', `${S(fill)} ${wait(i)}`)).join(''))); };

// Teen numbers: a card that says 10. The card of the ones is as wide as one digit. The first one is put on the 0 at the second step, and another one is taken off at the fourth.
const digit = (x: number, n: string) => say(x, 106, n, '', 'style="font-size:64px"');
const ones = (n: string, at: string, places: Record<number, string>) => moving(at, places, box(160, 40, 55, 90, 'k2', 'rx="8"') + digit(187.5, n));
const cards = (a: string, b: string, first: number) => pic(160, G(M({ [first]: 'translateX(-42px)', [first + 1]: 'none', [first + 3]: 'translateX(-42px)' }), box(105, 40, 110, 90, 'k1', 'rx="8"') + digit(132.5, '1') + digit(187.5, '0')
  + ones(a, S(first, first + 1), { [first]: 'translateX(85px)', [first + 1]: 'none' }) + ones(b, S(first + 2), { [first + 2]: 'none', [first + 3]: 'translateX(85px)' })));

// A number line with one number marked. The number before it and the one after it show at a step each.
const nextTo = (start: number, n: number, less: number, more: number) => { const { at, draw } = nline(start, start + 7, 64), by = (to: number, word: string, shown: string) => hop(at(n), at(to), 50, 18, 'w2', shown) + say((at(n) + at(to)) / 2, 24, word, 't2', shown);
  return pic(104, box(at(n) - 14, 71, 28, 24, 'k1', 'rx="4"') + draw + by(n + 1, '1 more', S(more, more < less ? less - 1 : undefined)) + by(n - 1, '1 less', S(less, less < more ? more - 1 : undefined))); };

// Tens as sticks and ones as blocks, u wide, with the digits below. They stand on y = 134. At one step there is a stick more, or one less.
const TEN = 12, stick = (i: number, k = 'k1') => grid(78 + 20 * i, 134 - 10 * TEN, 1, 10, TEN, k), units = (n: number) => each(n, i => box(238, 134 - TEN * (i + 1), TEN, TEN, 'k2')) + say(245, 163, n, 'big t2');
const places = (h: Html) => pic(186, line('M60 134H200M222 134H268', 'w0') + say(130, 183, 'tens', 'sm mute') + say(245, 183, 'ones', 'sm mute') + h), tens = (n: string | number, at: string) => say(130, 163, n, 'big t1', at);
const plusTen = (t: number, o: number, first: number, put: number, done = put) => places(each(t, i => stick(i)) + moving(S(put), { [first]: 'translateY(-30px)', [put]: 'none' }, stick(t, 'k1 hi')) + units(o) + tens(t, S(first, put - 1)) + (put < done ? tens(`${t} + 1`, S(put, done - 1)) : '') + tens(t + 1, S(done)));
const minusTen = (t: number, o: number, first: number) => places(each(t - 1, i => stick(i)) + moving(S(first, first), { [first]: 'none', [first + 1]: 'translateY(-30px)' }, stick(t - 1)) + units(o) + tens(t, S(first, first)) + tens(t - 1, S(first + 1)));

// 10 boxes with a blocks, and b more next to them. Some of the b split off at one step, fill the frame at the next, and all are counted then. rest: when to say how many are left over.
const fillTen = (a: number, b: number, { first, split, rest = split, move, sum }: Record<'first' | 'split' | 'move' | 'sum', number> & { rest?: number }) => { const gap = 10 - a, left = 312 - 28 * b;
  return pic(140, frame(8, 42, 28) + blocks(a, 8, 42, 28, 'k1', 5) + blocks(b - gap, left + 28 * gap, 56, 28, 'k2') + G(M({ [first]: 'none', [split]: 'translateX(-10px)', [move]: `translate(${8 + 28 * (5 - gap) - left}px,14px)` }), blocks(gap, left, 56, 28, 'k2'))
    + say(78, 30, a, 'big2 t1', S(first, move - 1)) + say(78, 30, '10', 'big2 t1', S(move)) + say(312 - 14 * b, 30, b, 'big2 t2', S(first, split - 1)) + say(left + 14 * gap - 10, 30, gap, 'big2 t2', S(split, move - 1)) + say(312 - 14 * (b - gap), 30, b - gap, 'big2 t2', S(rest))
    + count(from(1, gap), 22 + 28 * (5 - gap), 90, 28, 't2', first + 1, move - 1, .5) + under(8, 106, 304, a + b, '', S(sum))); };

// n and n + 1 in two rows of blocks, u wide. One block moves away at the second step, the double is counted at one step, and all at the last.
const double = (n: number, u: number, first: number, twice: number, sum: number) => { const w = u * n, low = 20 + u;
  return pic(136, blocks(n, 56, 12, u) + blocks(n, 56, low, u, 'k2') + G(M({ [first]: 'none', [first + 1]: 'translateX(18px)', [sum]: 'none' }), box(56 + w, low, u, u, 'k2'))
    + say(34, 20 + u / 2, n, 'big2 t1') + G(S(first, first), say(34, low + 8 + u / 2, n + 1, 'big2 t2')) + say(34, low + 8 + u / 2, n, 'big2 t2', S(first + 1, sum - 1)) + say(34, low + 8 + u / 2, n + 1, 'big2 t2', S(sum)) + say(74 + w + u / 2, low - 10, '1', 'big2 t2', S(first + 1, sum - 1))
    + under(56, 94, w, `${n} + ${n} = ${2 * n}`, '', S(twice, sum - 1)) + under(56, 94, w + u, `${n} + ${n + 1} = ${2 * n + 1}`, '', S(sum))); };

// `all` blocks with n of them away. They come back at one step. Then the others are counted on from n, and at the last step the n are away again.
const takeAway = (all: number, n: number, { first, back, count: on, found, end }: Record<'first' | 'back' | 'count' | 'found' | 'end', number>) => { const u = 23, x = 160 - u * all / 2, w = u * n, left = all - n;
  return pic(112, blocks(n, x, 46, u, 'gone') + G(S(back, end - 1), blocks(n, x, 46, u)) + blocks(left, x + w, 46, u, 'k2') + G(S(back, end - 1), say(160, 26, all, 'big2') + line(`M${x} 40v-7h${u * all}v7`, 'w0'))
    + under(x, 75, w - 2, `${n} away`, 'mute', S(first, back - 1)) + under(x, 75, w - 2, n, 't1', S(back, end - 1)) + under(x, 75, w - 2, `${n} away`, 'mute', S(end)) + under(x + w + 2, 75, u * left - 2, '?', 't2', S(first, found - 1)) + under(x + w + 2, 75, u * left - 2, left, 't2', S(found))
    + say(x + w - u / 2, 63, n, 'sm', S(on, end - 1)) + count(from(n + 1, left), x + w + u / 2, 63, u, 'sm', on, end - 1, .45)); };

// A scale. Its left side is heavier from one step on, until it is level again.
const tray = (x: number, h: Html) => line(`M${x} 116H${x + 128}M${x + 64} 116v16`, 'w0') + h;
const scale = (left: Html, right: Html, h: Html, down?: number, level = 0) => { const tilt = (heavy: string) => M(down ? { [down]: heavy, [level]: 'none' } : { 1: 'none' });
  return pic(136, G('transform="translate(0 -36)"', shape([[160, 134], [142, 168], [178, 168]], 'k0') + line('M110 168H210', 'w0') + G('transform="translate(160 134)"', G(tilt('rotate(-7deg)'), line('M-90 0H90', 'w0 w9', 'stroke-linecap="round"')))
    + G(tilt('translateY(11px)'), tray(8, left)) + G(tilt('translateY(-11px)'), tray(184, right)) + h)); };
const pile = (a: number, b: number, x: number) => blocks(a, x, 97, 19) + blocks(b, x, 78, 19, 'k2');
/** n blocks that are missing until one step, in row y of the right side. The box does not say how many there are. */
const missing = (n: number, y: number, k: string, first: number, step: number) => moving(S(step), { [first]: 'translateY(-34px)', [step]: 'none' }, blocks(n, 191, y, 19, k)) + G(S(first, step - 1), box(191, y, 19 * n, 19, 'gone') + say(191 + 9.5 * n, y + 16, '?', `big2 ${k === 'k1' ? 't1' : 't2'}`));

// Blocks in pairs, one above the other. `alone`: where the block without a partner is.
const U = 25, pairs = (n: number, x: number, y = 40) => each(n, i => box(x + U * i, y, U, U, 'k1') + box(x + U * i, y + U, U, U, 'k1')), alone = (x: number, row: number, y = 40) => box(x, y + U * row, U, U, 'k2');
/** Two numbers of blocks. They stand apart at one step, and at the next they come together. */
const together = (step: number, a: Html, b: Html, gap = '') => { const part = (x: number, h: Html) => G(`${M({ [step]: `translateX(${x}px)`, [step + 1]: 'none' })} ${gap}`, h);
  return pic(118, part(-34, a) + part(34, b)); };
/** A number whose last digit counts. */
const last = (x: number, front: string, end: string, k: string, word: string, at = '', then = at) => box(x, 20, 46, 60, 'k0', 'rx="8"') + say(x + 23, 63, front, 'huge mute') + box(x + 50, 20, 46, 60, k, 'rx="8"') + say(x + 73, 63, end, 'huge') + say(x + 73, 112, word, `big2 ${k === 'k1' ? 't1' : 't2'}`, then);

// n + 9 on a number line where one block is as wide as one step: the 9, then a jump of 10, then a jump back.
const plusNine = (n: number, first: number) => { const { at, draw } = nline(n - 1, n + 11, 100, { x: 16, w: 288, show: m => m === n }), up = S(first + 2, first + 2), back = S(first + 3);
  return pic(132, blocks(9, at(n), 76, 24) + moving(S(first + 1, first + 2), { [first]: 'translateY(-26px)', [first + 1]: 'none', [first + 3]: 'translateY(-26px)' }, box(at(n + 9), 76, 24, 24, 'k2')) + draw
    + say(at(n + 4.5), 60, '9', 'big2 t1', S(first, first + 1)) + say(at(n + 4.5), 60, '9', 'big2 t1', back) + say(at(n + 9.5), 60, '1', 'big2 t2', S(first + 1, first + 1)) + line(`M${at(n)} 70Q${at(n + 5)} 28 ${at(n + 10)} 70m-7 -8.5l7 8.5l-11 2`, 'w1', up) + say(at(n + 5), 36, '+ 10', 't1', up) + say(at(n + 10), 125, n + 10, 'sm', up)
    + hop(at(n + 10), at(n + 9), 70, 14, 'w2', back) + say(at(n + 9.5), 48, '− 1', 't2', back) + say(at(n + 9), 125, n + 9, 'sm', back)); };

// Coins, 3.2 for a millimeter, that stand next to each other. at: where the middle of each one is.
const COINS = { penny: { r: 30.5, k: 'k2', worth: 1 }, nickel: { r: 34, k: 'k0', worth: 5 }, dime: { r: 28.7, k: 'k0', worth: 10 }, quarter: { r: 38.8, k: 'k0', worth: 25 } };
type Coin = keyof typeof COINS;
const coin = (name: Coin, x: number, a = '') => { const { r, k, worth } = COINS[name]; return dot(x, 84 - r, k, r) + dot(x, 84 - r, 'none', r - 4) + G(a, say(x, 91 - r, `${worth}¢`, 'big2') + say(x, 106, name, 'sm')); };
/** Coins that are counted together: two of them at the step after the first, and then one more at each step. */
const purse = (names: Coin[], x: number, first: number) => { let end = x - 10, sum = 0;
  return pic(150, names.map((name, i) => { const { r, worth } = COINS[name], middle = end + 10 + r; end = middle + r; sum += worth;
    return coin(name, middle) + (i ? under(x, 114, end - x, `${sum}¢`, 't1', S(first + i, i < names.length - 1 ? first + i : undefined)) : ''); }).join('')); };

// A clock. The minute hand points at one of the numbers from each step on, and the hour hand moves along, starting at 3.
const CX = 160, CY = 96, spot = (r: number, minute: number) => polar(CX, CY, r, 90 - 6 * minute), hand = (to: Record<number, number>, len: number, k: string, slow = 1) => G(`transform="translate(${CX} ${CY})"`, G(M(Object.fromEntries(Object.entries(to).map(([s, n]) => [s, `rotate(${slow === 1 ? 30 * n : 90 + 2.5 * n}deg)`]))), line(`M0 0V${-len}`, k, 'stroke-linecap="round"')));
const clock = (to: Record<number, number>, h: Html) => pic(192, dot(CX, CY, 'k0', 68) + each(60, m => { const [a, b] = [spot(m % 5 ? 62 : 58, m), spot(67, m)]; return line(`M${a.map(n => n.toFixed(1)).join(' ')}L${b.map(n => n.toFixed(1)).join(' ')}`, m % 5 ? 'thin2' : 'w0'); }) + each(12, i => { const [x, y] = spot(48, 5 * i + 5); return say(x, y + 5.5, i + 1, 'sm'); })
  + h + hand(to, 25, 'w0 w9', 12) + hand(to, 37, 'w1 w9') + dot(CX, CY, 'ink', 5));
/** Counts by fives from the 12 to each of these numbers: when the hand goes there, and when the minutes show. */
const byFives = (goals: { n: number; goes: number; shows: number }[], start = {}) => clock({ ...start, ...Object.fromEntries(goals.map(g => [g.goes, g.n])) }, goals.map(({ n, shows }, i) => { const before = i ? goals[i - 1].n : 0;
  return arc(CX, CY, 68, 90 - 30 * n, 90, 'w1 w9', S(shows, goals[i + 1] && goals[i + 1].goes - 1)) + each(n - before, m => { const at = before + m + 1, [x, y] = spot(83, 5 * at); return say(x, y + 5.5, 5 * at, 'sm t1', `${S(shows)} ${wait(m)}`); }); }).join(''));

// n rulers below each other, gap apart. At each step after the first, one more of them is counted.
const rulers = (n: number, gap: number, first: number) => pic(150, each(n, i => blocks(12, 8, 16 + gap * i, 18) + say(244, 32 + gap * i, 12, 'big2 t1')) + each(n - 1, i => { const h = gap * (i + 1) + 18; return G(S(first + i + 1, i < n - 2 ? first + i + 1 : undefined), line(`M264 16h7v${h}h-7`, 'w0') + say(294, 24 + h / 2, 12 * (i + 2), 'big2')); }));
// 1 meter: 280 long, and then with its 100 centimeters.
const metre = (y: number) => box(20, y, 280, 30, 'k1') + line(each(99, i => `M${(22.8 + 2.8 * i).toFixed(1)} ${y}v${(i + 1) % 10 ? 7 : 14}`), 'thin2', S(7));

// A shape whose sides are counted, one after another, from one step on. The first `seen` of them show from the start.
const counted = (ps: Point[], step: number, seen = 0) => { const cx = ps.reduce((s, p) => s + p[0], 0) / ps.length, cy = ps.reduce((s, p) => s + p[1], 0) / ps.length;
  return shape(ps, 'k0') + ps.map((p, i) => { const q = ps[(i + 1) % ps.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, d = Math.hypot(mx - cx, my - cy), out = 1 + 20 / d;
    return G(i < seen ? '' : `${S(step)} ${wait(i - seen, .45)}`, line(`M${p.join(' ')}L${q.join(' ')}`, 'w1 w9', 'stroke-linecap="round"') + say(cx + (mx - cx) * out, cy + (my - cy) * out + 8, i + 1, 'big2 t1')); }).join(''); };
const around = (n: number, x: number, y: number, r: number, turn: number) => Array.from({ length: n }, (_, i): Point => polar(x, y, r, turn - 360 / n * i));
const rect = (x: number, y: number, w: number, h: number): Point[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

export const GRADEK2: Record<string, Stop[]> = {
  ten: [
    { say: 'This is a <b>ten frame</b>. It has 10 boxes.', pic: tenFrame(7, 1, 2, 4, 5) },
    { say: 'Put in 7 blocks.', line: '7' },
    { say: 'Some boxes are empty. We want to make 10.', line: '7 <b>+ <u>?</u> = 10</b>' },
    { ask: 'Count the empty boxes. How many more blocks make 10?', miss: [[10, '10 is all the boxes. Count only the empty ones.'], [7, '7 is the blocks. Count the empty boxes.']],
      say: '3 more blocks fill the frame. 7 and 3 make 10. They are <b>partners</b>.', line: '<u>7 + <b>3</b></u> = 10' },
    { say: 'Turn the frame around. 3 and 7 make 10 too.', line: '<b>3 + 7</b> = 10' },
    { say: 'Here are 5 pairs of partners. Each row has 10 blocks.', clear: true,
      pic: pic(150, each(5, r => blocks(r + 1, 50, 3 + 29.5 * r, 22) + blocks(9 - r, 72 + 22 * r, 3 + 29.5 * r, 22, 'k2') + say(30, 22 + 29.5 * r, r + 1, 'big2 t1') + say(290, 22 + 29.5 * r, 9 - r, 'big2 t2'))) },
    { say: 'Now you do it. Here are 4 blocks.', line: '4 + <u>?</u> = 10', clear: 'more', pic: tenFrame(4, 7, 7, 8, 9) },
    { ask: 'How many more blocks make 10?', miss: [[10, '10 is all the boxes. Count only the empty ones.'], [4, '4 is the blocks. Count the empty boxes.'], [5, 'That is only the empty row. One more box is empty.']],
      say: '6 more blocks fill the frame. 4 and 6 make 10.', line: '<u>4 + <b>6</b></u> = 10' },
    { say: 'Turn the frame around. Now the 6 comes first.', line: '<b>6 + <u>?</u></b> = 10' },
    { ask: '6 and how many more make 10?', miss: [[6, '6 and 6 make 12. That is too many.'], [10, '10 is all of them. How many come after the 6?']], say: '6 and 4 make 10 too. 4 and 6 are partners.', line: '6 + <b>4</b> = 10' },
  ],
  teen: [
    { say: 'The numbers from 11 to 19 are <b>teen numbers</b>. One of them is 14. Here are 14 blocks.', line: '14 = <u>?</u>',
      pic: pic(160, frame(24, 96, 28) + each(14, i => { const ten = i < 10, x = ten ? 24 + 28 * (i % 5) : 184 + 28 * (i - 10), y = ten ? 96 + 28 * Math.floor(i / 5) : 110, at = ten ? 2 : 3;
        return G(M({ 1: `translate(${44 + 34 * (i % 7) - x}px,${6 + 34 * Math.floor(i / 7) - y}px)`, [at]: 'none' }), box(x, y, 28, 28, 'k1') + (ten ? '' : box(x, y, 28, 28, 'k2', S(at)))); }) + say(94, 80, '10', 'big2 t1', S(3)) + say(240, 80, '4', 'big2 t2', S(3))) },
    { say: 'The frame holds 10 blocks. Fill it up.' },
    { say: '4 blocks are left. So 14 is one ten and 4 ones.', line: '14 = <b>10 + 4</b>' },
    { say: 'Here are two cards. One says 10. One says 4.', line: '<u>10 + 4</u>', clear: true, pic: cards('4', '7', 4) },
    { ask: 'Put the 4 on top of the 0. What number is it now?', miss: [[104, 'The 4 does not go after the 10. It goes on top of the 0.'], [5, 'You added 1 and 4. But the 1 means one ten.'], [10, '10 is only the big card. Add the 4.']],
      say: 'The 4 is on top of the 0. Now it says 14.', line: '= <b>14</b>' },
    { say: 'Here is 17. One card is on top of the other.', line: '17 = 10 + <u>?</u>', clear: true },
    { ask: 'Take the small card off. 17 is 10 and how many more?', miss: [[17, '17 is both cards. Take the 10 away.'], [1, 'The 1 means one ten. Look at the other digit.']],
      say: 'The small card says 7. 17 is 10 and 7 more.', line: '17 = 10 + <b>7</b>' },
    { say: 'Now you do it. Here are 10 and 8.', line: '<u>10 + 8</u>', clear: 'more', pic: cards('8', '3', 8) },
    { ask: 'Put the 8 on top of the 0. What number is it now?', miss: [[108, 'The 8 does not go after the 10. It goes on top of the 0.'], [9, 'You added 1 and 8. But the 1 means one ten.']], say: 'Now it says 18. That is one ten and 8 ones.', line: '= <b>18</b>' },
    { say: 'Here is 13. One card is on top of the other.', line: '13 = 10 + <u>?</u>', clear: true },
    { ask: 'Take the small card off. 13 is 10 and how many more?', miss: [[13, '13 is both cards. Take the 10 away.'], [1, 'The 1 means one ten. Look at the other digit.']], say: 'The small card says 3. 13 is 10 and 3 more.', line: '13 = 10 + <b>3</b>' },
  ],
  onemore: [
    { say: 'Here are 6 blocks. The last one says 6.', line: '6',
      pic: pic(104, blocks(6, 34, 34, 36) + each(6, i => say(52 + 36 * i, 59, i + 1)) + moving(S(2, 2), { 1: 'translateX(34px)', 2: 'none', 3: 'translateX(34px)' }, box(250, 34, 36, 36, 'k2') + say(268, 59, 7))) },
    { ask: 'Now add one more block. What number comes after 6?', miss: [[5, '5 comes before 6. Go up, not down.'], [8, '8 is 2 more. You need only 1 more.'], [6, 'There are 6 now. What is the next number?']],
      say: 'One more than 6 is the next number: 7.', line: '6 + 1 = <b>7</b>' },
    { say: 'Now one less. Take 1 away. The number before 7 is 6.', line: '7 − 1 = <b>6</b>' },
    { say: 'What is one less than 12? The number before: 11.', line: '12 − 1 = <b>11</b>', clear: true, pic: nextTo(9, 12, 4, 5) },
    { ask: 'What is one more than 12?', miss: [[11, '11 is one less. One more goes up.'], [14, '14 is 2 more. You need only 1 more.']], say: 'The number after 12 is 13.', line: '12 + 1 = <b>13</b>' },
    { say: 'Now you do it. Find 19 on the line.', line: '19', clear: 'more', pic: nextTo(16, 19, 8, 7) },
    { ask: 'What is one more than 19?', miss: [[18, '18 is one less. One more goes up.'], [21, '21 is 2 more. You need only 1 more.']], say: 'The number after 19 is 20.', line: '19 + 1 = <b>20</b>' },
    { ask: 'What is one less than 19?', miss: [[20, '20 is one more. One less goes down.'], [17, '17 is 2 less. You need only 1 less.']], say: 'The number before 19 is 18.', line: '19 − 1 = <b>18</b>' },
  ],
  plus0: [
    { say: 'Here are 5 blocks.', line: '5',
      pic: pic(100, moving(S(2), { 1: 'none', 3: 'translateX(-82px)' }, box(170, 38, 144, 48, 'k0', 'rx="8"')) + G(M({ 1: 'none', 3: 'translateX(82px)' }), box(6, 38, 144, 48, 'k0', 'rx="8"') + blocks(5, 13, 49, 26))
        + say(78, 26, '5', 'big t1', S(1, 2)) + say(242, 26, '0', 'big t2', S(2, 2)) + say(160, 26, '5', 'big t1', S(3))) },
    { say: '0 means nothing. This box is empty.', line: '<u>5 <b>+ 0</b></u>' },
    { ask: 'Put the boxes together. How many blocks are there?', miss: [[0, 'Only one box is empty. The other box has 5 blocks.'], [6, 'The empty box is not a block. Count the blocks.']], say: 'There are still 5 blocks. 0 changes nothing.', line: '= <b>5</b>' },
    { say: 'Now 0 is first. The first box is empty.', line: '<u>0 + 5</u>', clear: true,
      pic: pic(100, box(6, 38, 144, 48, 'k0', `rx="8" ${M({ 4: 'none', 5: 'translateX(82px)' })}`) + G(M({ 4: 'none', 5: 'translateX(-82px)' }), box(170, 38, 144, 48, 'k0', 'rx="8"') + blocks(5, 177, 49, 26))
        + say(78, 26, '0', 'big t2', S(4, 4)) + say(242, 26, '5', 'big t1', S(4, 4)) + say(160, 26, '5', 'big t1', S(5))) },
    { say: 'Put them together. There are still 5 blocks.', line: '= <b>5</b>' },
    { say: 'Now you do it. One box has 3 blocks. You cannot see into the other one.', line: '3 + <u>?</u> = 3', clear: 'more',
      pic: pic(100, box(6, 38, 144, 48, 'k0', 'rx="8"') + blocks(3, 39, 49, 26) + box(170, 38, 144, 48, 'k0', 'rx="8"') + say(78, 26, '3', 'big t1') + say(242, 71, '?', 'big t2', S(6, 6)) + say(242, 26, '0', 'big t2', S(7))) },
    { ask: 'Both boxes together have 3 blocks. How many are in the other box?', miss: [[3, '3 and 3 make 6. That is too many.'], [1, '3 and 1 make 4. That is too many.'], [6, '3 and 6 make 9. That is too many.']], say: 'The other box is empty. Only 0 changes nothing.', line: '3 + <b>0</b> = 3' },
  ],
  sides: [
    { say: 'The blue line is one <b>side</b>. A side is straight.', pic: pic(180, counted(around(3, 160, 102, 82, 90), 2, 1)) },
    { say: 'Count the sides: 1, 2, 3. This is a <b>triangle</b>.', line: 'triangle: <b>3</b> sides' },
    { say: 'A <b>square</b> has 4 sides. They are all the same length.', line: 'square: <b>4</b> sides', pic: pic(180, counted(rect(105, 35, 110, 110), 3)) },
    { say: 'This is a <b>rectangle</b>. Here, 2 sides are long and 2 are short.', pic: pic(180, counted(rect(65, 45, 190, 90), 5)) },
    { ask: 'How many sides does it have in all?', miss: [[2, 'Count the long sides and the short sides.'], [3, 'One side is not counted yet. Go all the way around.']], say: 'A rectangle has 4 sides too.', line: 'rectangle: <b>4</b> sides' },
    { say: 'This is a <b>hexagon</b>.', pic: pic(180, counted(around(6, 160, 90, 66, 120), 7)) },
    { ask: 'How many sides does it have?', miss: [[5, 'One side is not counted yet. Go all the way around.'], [7, 'You counted one side two times. Stop where you started.'], [4, 'Some sides are not counted yet. Go all the way around.']],
      say: 'A hexagon has 6 sides. Hexagon and six both have an x.', line: 'hexagon: <b>6</b> sides' },
    { say: 'Here they are again. Say the names and the numbers.', clear: true,
      pic: pic(180, ([[around(3, 80, 50, 40, 90), 'triangle', 80, 3], [rect(212, 14, 56, 56), 'square', 240, 4], [rect(38, 107, 84, 44), 'rectangle', 80, 4], [around(6, 240, 129, 32, 120), 'hexagon', 240, 6]] as [Point[], string, number, number][])
        .map(([ps, name, x, n], i) => shape(ps, 'k1') + say(x, (i < 2 ? 50 : 129) + (i === 0 ? 10 : 8) - (i === 1 ? 8 : 0), n, 'big t1') + say(x, i < 2 ? 91 : 174, name, 'sm')).join('')) },
  ],
  flip: [
    { say: '2 + 9. Here are 2 blocks and 9 blocks.', line: '<u>2 + 9</u>',
      pic: pic(84, G('transform="translate(160 54)"', G(M({ 1: 'none', 3: 'rotate(180deg)' }), blocks(2, -132, -12, 24) + blocks(9, -84, -12, 24, 'k2')))
        + G(S(1, 2), say(52, 28, '2', 'big2 t1') + say(184, 28, '9', 'big2 t2')) + G(S(3), say(136, 28, '9', 'big2 t2') + say(268, 28, '2', 'big2 t1'))
        + say(64, 60, 2, 'sm', S(2, 2)) + count(from(3, 9), 88, 60, 24, 'sm', 2, 2, .15) + say(232, 60, 9, 'sm', S(4)) + count([10, 11], 256, 60, 24, 'sm', 4, undefined, .5)) },
    { say: 'Start at 2. Then you count 9 more. That takes long.' },
    { say: 'Turn the row around. The blocks are still the same.', line: '= <u><b>9 + 2</b></u>' },
    { ask: 'Now start at 9 and count 2 more. What do you get?', miss: [[10, '10 is only 1 more. Count one more time.'], [12, '12 is 3 more. You need only 2 more.'], [7, 'You went down. Count up from 9.']], say: 'After 9 come 10 and 11. So it is 11.', line: '= <b>11</b>' },
    { say: 'Now you do it: 3 + 9.', line: '<u>3 + 9</u>', clear: 'more',
      pic: pic(84, [[3, 16, 6], [9, 88, 6], [9, 16, 44], [3, 232, 44]].map(([n, x, y], i) => G(i > 1 ? S(6) : '', box(x, y, 24 * n, 32, n === 3 ? 'k1' : 'k2') + say(x + 12 * n, y + 23, n, 'big2', i === 3 ? S(6, 6) : ''))).join('') + count([10, 11, 12], 244, 66, 24, 'sm', 7, undefined, .5)) },
    { say: 'Turn it around. Then the bigger number comes first. You can do this with any two numbers.', line: '= <u><b>9 + 3</b></u>' },
    { ask: 'Start at 9 and count 3 more. What do you get?', miss: [[11, '11 is only 2 more. Count one more time.'], [6, 'You went down. Count up from 9.'], [13, '13 is 4 more. You need only 3 more.']], say: 'After 9 come 10, 11 and 12. So it is 12.', line: '= <b>12</b>' },
  ],
  make10: [
    { say: '8 + 5. Here are 8 blocks and 5 blocks. The 8 is bigger, so it is closer to 10.', line: '8 + <u>5</u>', pic: fillTen(8, 5, { first: 1, split: 3, move: 4, sum: 5 }) },
    { say: 'Count the empty boxes: 1, 2. So 8 needs 2 more to make 10.' },
    { say: 'So split the 5. Make it 2 and 3.', line: '= <u>8 + <b>2</b></u><b> + 3</b>' },
    { say: 'Move the 2 into the frame. 8 and 2 make 10.', line: '= <u><b>10</b> + 3</u>' },
    { ask: 'What is 10 and 3 more?', miss: [[15, '10 and 5 is 15. But 2 of the 5 are in the frame. Only 3 are left.'], [12, '12 is 10 and 2. Now 3 are left.'], [10, 'The frame is 10. 3 more blocks are next to it.']], say: '10 and 3 more is 13. So 8 + 5 is 13.', line: '= <b>13</b>' },
    { say: 'Now you do it: 9 + 5. One box is empty.', line: '9 + <u>5</u>', clear: 'more', pic: fillTen(9, 5, { first: 6, split: 7, rest: 8, move: 9, sum: 10 }) },
    { say: 'So split the 5. 1 block goes into the frame.', line: '= 9 + <b>1 + <u>?</u></b>' },
    { ask: '5 is 1 and how many more?', miss: [[5, '5 is all of them. 1 is split off.'], [6, '1 and 6 make 7. That is too many.'], [3, '1 and 3 make 4. That is not enough.']], say: '5 is 1 and 4. So 4 blocks are left.', line: '= <u>9 + 1</u> + <b>4</b>' },
    { ask: 'Move the 1 into the frame. What do 9 and 1 make?', miss: [[9, 'There were 9. Now 1 more is in the frame.'], [8, 'You took 1 away. But the 1 goes into the frame.']], say: 'The frame is full. 9 and 1 make 10.', line: '= <u><b>10</b> + 4</u>' },
    { ask: 'What is 10 and 4 more?', miss: [[15, '10 and 5 is 15. But 1 of the 5 is in the frame. Only 4 are left.'], [13, '13 is 10 and 3. Now 4 are left.']], say: '10 and 4 more is 14. So 9 + 5 is 14.', line: '= <b>14</b>' },
  ],
  dbl1: [
    { say: '6 + 7. When you count, 7 comes right after 6.', line: '6 + <u>7</u>', pic: double(6, 32, 1, 3, 4) },
    { say: 'So 7 is 6 and 1 more.', line: '= <u>6 + <b>6</b></u><b> + 1</b>' },
    { say: '6 + 6 is a <b>double</b>, the same number twice. It makes 12.', line: '= <u><b>12</b> + 1</u>' },
    { ask: 'Now add the 1 that is left. What do you get?', miss: [[12, '12 is only the double. 1 block is still left.'], [11, 'You took 1 away. But 7 is 1 more than 6.'], [14, '14 is 2 more than 12. Add only 1.']], say: '12 and 1 make 13. So 6 + 7 is 13.', line: '= <b>13</b>' },
    { say: 'Now you do it: 8 + 9. 9 comes right after 8.', line: '8 + <u>9</u>', clear: 'more', pic: double(8, 26, 5, 7, 8) },
    { say: 'So 9 is 8 and 1 more.', line: '= <u>8 + <b>8</b></u><b> + 1</b>' },
    { ask: 'First the double. What is 8 + 8?', miss: [[17, '17 is 8 + 9. First add only 8 and 8.'], [8, '8 is only one row. There are two rows of 8.'], [18, '18 is 9 + 9. These are two rows of 8.']], say: '8 and 8 make 16.', line: '= <u><b>16</b> + 1</u>' },
    { ask: 'Now add the 1 that is left. What do you get?', miss: [[15, 'You took 1 away. But 9 is 1 more than 8.'], [16, '16 is only the double. 1 block is still left.'], [18, '18 is 2 more than 16. Add only 1.']], say: '16 and 1 make 17. So 8 + 9 is 17.', line: '= <b>17</b>' },
  ],
  subadd: [
    { say: 'Here are 13 blocks. Take 9 away. How many are left?', line: '13 − 9 = ?', pic: takeAway(13, 9, { first: 1, back: 2, count: 3, found: 4, end: 5 }) },
    { say: 'Put the 9 back. 9 and how many more make 13?', line: '9 + <u>?</u> = 13' },
    { say: 'Start at 9. Count up to 13: 10, 11, 12, 13.' },
    { ask: 'How many more did you count?', miss: [[13, '13 is where you stopped. Count the orange blocks.'], [5, '9 is where you start. Do not count it.'], [3, '9 and 3 make 12. That is not enough.']], say: 'You counted 4 more. So 9 + 4 is 13.', line: '9 + <b>4</b> = 13' },
    { say: 'Take the 9 away again. 4 are left. So 13 − 9 is 4.', line: '13 − 9 = <b>4</b>' },
    { say: 'Now you do it. Here are 11 blocks. Take 8 away.', line: '11 − 8 = ?', clear: 'more', pic: takeAway(11, 8, { first: 6, back: 7, count: 8, found: 8, end: 9 }) },
    { say: 'Put the 8 back.', line: '8 + <u>?</u> = 11' },
    { ask: 'Count up from 8 to 11. How many more is that?', miss: [[11, '11 is where you stop. Count the orange blocks.'], [4, '8 is where you start. Do not count it.'], [2, '8 and 2 make 10. That is not enough.']], say: '9, 10, 11. You counted 3 more. So 8 + 3 is 11.', line: '8 + <b>3</b> = 11' },
    { ask: 'Take the 8 away again. How many are left?', miss: [[8, '8 is what you take away. What is left?'], [11, '11 is all the blocks. Take 8 of them away.'], [19, 'You added. Take 8 away.']], say: '3 are left. So 11 − 8 is 3.', line: '11 − 8 = <b>3</b>' },
  ],
  plus10: [
    { say: 'Each stick is one ten. 47 is 4 tens and 7 ones.', line: '47', pic: plusTen(4, 7, 1, 2, 3) },
    { say: 'Add 10. That is one more stick of ten.', line: '<u>47 <b>+ 10</b></u>' },
    { ask: 'Count the tens and the ones. What number is it now?', miss: [[48, '48 is only 1 more. You added a whole ten.'], [58, 'The tens are right. But the 7 ones stay the same.'], [37, 'You took a ten away. This is one ten more.'], [417, '4 tens and 1 more ten is 5 tens.']], say: 'Now there are 5 tens. The 7 ones stay the same.', line: '= <b>57</b>' },
    { say: 'Now 63 − 10. Here are 6 tens and 3 ones.', line: '<u>63 − 10</u>', clear: true, pic: minusTen(6, 3, 4) },
    { ask: 'Take one ten away. What number is left?', miss: [[62, '62 is only 1 less. Take a whole ten away.'], [73, 'You added a ten. Take one away.'], [50, '50 is only the tens. The 3 ones stay.']], say: 'Now there are 5 tens. The 3 ones stay.', line: '= <b>53</b>' },
    { say: '15 has only 1 ten. Take it away. The 5 is left.', line: '15 − 10 = <b>5</b>', clear: true,
      pic: places(box(78, 14, TEN, 10 * TEN, 'gone') + moving(S(1, 5), { 5: 'none', 6: 'translateY(-30px)' }, stick(0)) + units(5)) },
    { say: 'Add 10: the tens go up by 1. Take away 10: the tens go down by 1.', clear: true,
      pic: pic(186, [['4', '7', '+ 10', '5'], ['6', '3', '− 10', '5']].map(([a, b, sign, d], i) => { const y = 16 + 84 * i, two = (x: number, n: string) => box(x, y, 44, 58, 'k1', 'rx="8"') + say(x + 22, y + 42, n, 'huge') + box(x + 46, y, 44, 58, 'k2', 'rx="8"') + say(x + 68, y + 42, b, 'huge');
        return two(20, a) + say(160, y + 22, sign, 'big2') + arrow(128, y + 38, 64) + two(210, d); }).join('')) },
    { say: 'Now you do it: 26 + 10. Here are 2 tens and 6 ones.', line: '<u>26 + 10</u>', clear: 'more', pic: plusTen(2, 6, 8, 9) },
    { ask: 'Add one ten. What number is it?', miss: [[27, '27 is only 1 more. Add a whole ten.'], [37, 'The tens are right. But the 6 ones stay the same.'], [16, 'You took a ten away. Add one.']], say: 'Now there are 3 tens. The 6 ones stay the same.', line: '= <b>36</b>' },
    { say: 'Now 52 − 10. Here are 5 tens and 2 ones.', line: '<u>52 − 10</u>', clear: true, pic: minusTen(5, 2, 10) },
    { ask: 'Take one ten away. What number is left?', miss: [[51, '51 is only 1 less. Take a whole ten away.'], [62, 'You added a ten. Take one away.'], [40, '40 is only the tens. The 2 ones stay.']], say: 'Now there are 4 tens. The 2 ones stay.', line: '= <b>42</b>' },
  ],
  equal: [
    { say: 'The sign <b>=</b> means both sides have the same amount.', line: '<u>4 + 3</u> = 5 + 2',
      pic: scale(pile(4, 3, 34), pile(5, 2, 200), say(72, 62, '7', 'big', S(2)) + say(248, 62, '7', 'big', S(3))) },
    { say: 'Look at the left side. 4 + 3 is 7.', line: '<b>7</b> = <u>5 + 2</u>' },
    { say: 'Look at the right side. 5 + 2 is 7 too. The scale is level.', line: '7 = <b>7</b>' },
    { say: 'Here a number is missing. The left side is too heavy.', line: '<u>5 + 4</u> = 6 + ?', clear: true,
      pic: scale(pile(5, 4, 24) + say(72, 62, '9', 'big', S(5)), blocks(6, 191, 97, 19) + missing(3, 78, 'k2', 4, 6) + say(248, 62, '9', 'big', S(6)), '', 4, 6) },
    { say: 'The left side is 9. The right side has to be 9 too.', line: '<b>9</b> = 6 + <u>?</u>' },
    { ask: '6 and how many more make 9?', miss: [[9, '6 and 9 make 15. That is too heavy.'], [15, 'You added 6 and 9. But 9 is both together.'], [4, '6 and 4 make 10. That is too heavy.']], say: '6 and 3 more make 9. So ? is 3. Now it is level.', line: '9 = 6 + <b>3</b>' },
    { say: 'Now you do it. A number is missing. The left side is too heavy.', line: '<u>5 + 3</u> = ? + 2', clear: 'more',
      pic: scale(pile(5, 3, 24) + say(72, 62, '8', 'big', S(8)), missing(6, 97, 'k1', 7, 9) + blocks(2, 191, 78, 19, 'k2') + say(248, 62, '8', 'big', S(9)), '', 7, 9) },
    { ask: 'Look at the left side. How much is it?', miss: [[10, 'You added the 2 too. It is on the other side.'], [5, '5 is only one part. Add the 3 too.'], [7, '5 and 2 make 7. The left side is 5 and 3.']], say: '5 and 3 make 8. The right side has to be 8 too.', line: '<b>8</b> = <u>?</u> + 2' },
    { ask: 'How many more does the 2 need to make 8?', miss: [[8, '8 and 2 make 10. That is too heavy.'], [10, 'You added 8 and 2. But 8 is both together.'], [5, '5 and 2 make 7. That is not enough.']], say: '6 and 2 make 8. So ? is 6. Now it is level.', line: '8 = <b>6</b> + 2' },
  ],
  even: [
    { say: 'Here are 6 blocks. A <b>pair</b> is 2 together. Make pairs.',
      pic: pic(124, each(6, i => G(M({ 1: `translate(${40 + 42 * i - (62 + 56 * Math.floor(i / 2))}px,${i % 2 ? -13 : 17}px)`, 2: 'none' }), box(62 + 56 * Math.floor(i / 2), 28 + 30 * (i % 2), 30, 30, 'k1')))
        + moving(S(3), { 2: 'translateX(34px)', 3: 'none' }, box(230, 28, 30, 30, 'k2')) + say(133, 116, '6 is even', 'big2 t1', S(2, 2)) + say(160, 116, '7 is odd', 'big2 t2', S(4))) },
    { say: 'Every block has a partner. So 6 is <b>even</b>.', line: '6 blocks: <b>0</b> alone' },
    { say: 'Now there are 7 blocks.' },
    { ask: 'How many blocks have no partner?', miss: [[0, 'Look at the orange block. Is there a block under it?'], [7, '7 is all the blocks. Most of them have a partner.'], [3, '3 is how many pairs there are.']], say: '1 block is alone. So 7 is <b>odd</b>.', line: '7 blocks: <b>1</b> alone' },
    { say: 'Blue numbers are even. Orange numbers are odd. They take turns.', clear: true,
      pic: pic(124, each(10, i => box(5 + 31 * i, 40, 31, 44, i % 2 ? 'k1' : 'k2') + say(20.5 + 31 * i, 70, i + 1, 'big2'))) },
    { say: 'A ten is 5 pairs. So 10, 20, 30 and all the tens are even.',
      pic: pic(124, each(3, t => each(5, i => G(`${S(6)} ${wait(5 * t + i, .1)}`, box(14 + 102 * t + 18 * i, 40, 16, 16, 'k1') + box(14 + 102 * t + 18 * i, 56, 16, 16, 'k1'))) + say(58 + 102 * t, 104, 10 * (t + 1), 'big2 t1'))) },
    { say: '58 is 5 tens and 8. The tens are all pairs, so look only at the 8. 58 is even.',
      pic: pic(124, last(48, '5', '8', 'k1', 'even') + G(S(8), last(180, '3', '7', 'k2', 'odd'))) },
    { say: '37 ends in 7. 7 is odd, so 37 is odd.' },
    { say: 'Now you do it. Is 46 even or odd?', clear: 'more',
      pic: pic(124, box(48, 20, 46, 60, 'k0', 'rx="8"') + box(98, 20, 46, 60, 'k0', 'rx="8"') + G(S(10), box(98, 20, 46, 60, 'k1', 'rx="8"')) + say(71, 63, '4', 'huge') + say(121, 63, '6', 'huge') + each(3, i => G(`${S(11)} ${wait(i)}`, box(196 + 34 * i, 20, 28, 28, 'k1') + box(196 + 34 * i, 48, 28, 28, 'k1'))) + say(121, 112, 'even', 'big2 t1', S(11))) },
    { ask: 'Which digit do you look at?', miss: [[4, 'The 4 is the tens. Tens are always pairs. Look at the ones.'], [46, 'You do not need all of it. Look only at the last digit.']], say: 'Look only at the last digit. It is 6.', line: '4<b>6</b>' },
    { ask: 'Make pairs with 6 blocks. How many blocks are alone?', miss: [[3, '3 is how many pairs there are. How many blocks have no partner?'], [6, '6 is all the blocks. How many have no partner?'], [1, 'Make 3 pairs. Then every block has a partner.']], say: 'No block is alone. 6 is even, so 46 is even.', line: '6 blocks: <b>0</b> alone' },
  ],
  evenadd: [
    { say: '7 and 5 are odd. Each has one block alone.', line: 'odd + odd',
      pic: pic(118, G(M({ 1: 'translateX(-34px)', 2: 'none' }), pairs(3, 85) + alone(160, 0)) + G(M({ 1: 'translateX(34px)', 2: 'none' }), alone(160, 1) + pairs(2, 185))
        + say(98, 28, '7', 'big', S(1, 1)) + say(232, 28, '5', 'big', S(1, 1)) + say(160, 28, '12', 'big', S(2))) },
    { say: 'Push them together. The two orange blocks make a pair. 12 is even.', line: 'odd + odd <b>= even</b>' },
    { say: '6 and 4 are even. No block is alone. So 10 is even too.', line: 'even + even = <b>even</b>', pic: together(2, pairs(3, 97.5) + say(135, 28, '6', 'big'), pairs(2, 172.5) + say(197.5, 28, '4', 'big'), wait(1)) },
    { say: 'Now 7 and 4. The 7 has one block alone.', pic: together(4, pairs(3, 85) + alone(160, 0) + say(135, 28, '7', 'big'), pairs(2, 185) + say(210, 28, '4', 'big')) },
    { ask: 'Push them together. How many blocks are alone?', miss: [[0, 'Look at the orange block. The 4 has no block for it.'], [2, 'The 4 has no block alone. Only the 7 has one.'], [11, '11 is all the blocks. How many have no partner?']], say: '1 block is still alone. So 11 is odd.', line: '7 + 4: <b>1</b> alone' },
    { say: 'So odd and even make odd.', line: 'odd + even = <b>odd</b>' },
    { say: 'Now 43 + 25. Each ten is 5 pairs, so no block is alone there. Look only at the last digits.', line: '<u>43</u> + <u>25</u>', clear: true,
      pic: pic(118, last(30, '4', '3', 'k2', 'odd', S(8)) + say(160, 62, '+', 'big') + last(194, '2', '5', 'k2', 'odd', S(8))) },
    { say: '43 ends in 3. That is odd. 25 ends in 5. That is odd too.', line: '<b>odd</b> + <b>odd</b>' },
    { say: 'Each has one left over, and those two make a pair. The answer is even.', line: 'odd + odd <b>= even</b>' },
    { say: 'Now you do it: 52 + 17. Is the answer even or odd?', line: '52 + 17', clear: 'more',
      pic: pic(118, last(30, '5', '2', 'k1', 'even', S(11)) + say(160, 62, '+', 'big') + last(194, '1', '7', 'k2', 'odd', S(12))) },
    { ask: 'Make pairs with 52 blocks. How many are alone?', miss: [[2, '2 is the last digit. 2 blocks make a pair.'], [1, '52 ends in 2. That is even. So every block has a partner.'], [52, '52 is all the blocks. How many have no partner?']], say: '52 ends in 2. That is even. So no block is alone.', line: '52 blocks: <b>0</b> alone' },
    { ask: 'Make pairs with 17 blocks. How many are alone?', miss: [[7, '7 is the last digit. 6 of these 7 make pairs.'], [0, '17 ends in 7. That is odd. So one block has no partner.'], [17, '17 is all the blocks. How many have no partner?']], say: '17 ends in 7. That is odd. So 1 block is alone.', line: '17 blocks: <b>1</b> alone' },
    { say: 'Together 1 block is still alone. So the answer is odd.', line: 'even + odd = <b>odd</b>' },
  ],
  add9: [
    { say: 'We want 36 + 9. But adding 10 is easier.', line: '36 + <u>9</u>', pic: plusNine(36, 1) },
    { say: '10 is 1 more than 9. So add 10, then take 1 away.', line: '= <u>36 + <b>10</b></u><b> − 1</b>' },
    { say: 'First add 10. 36 and 10 is 46.', line: '= <u><b>46</b> − 1</u>' },
    { ask: 'That is 1 too many. What is the answer?', miss: [[47, 'You added 1. But 46 is too many. Take 1 away.'], [46, '46 is 36 + 10. Take 1 away.'], [36, 'You took 10 away again. Take only 1 away.']], say: 'Take 1 away from 46. It is 45.', line: '= <b>45</b>' },
    { say: 'Now you do it: 57 + 9.', line: '57 + <u>9</u>', clear: 'more', pic: plusNine(57, 5) },
    { say: 'Add 10, then take 1 away.', line: '= <u>57 + <b>10</b></u><b> − 1</b>' },
    { ask: 'First add 10. What is 57 + 10?', miss: [[58, '58 is only 1 more. Add a whole ten.'], [66, '66 is 9 more. First add 10.'], [47, 'You took 10 away. Add 10.']], say: '57 and 10 is 67.', line: '= <u><b>67</b> − 1</u>' },
    { ask: 'That is 1 too many. What is the answer?', miss: [[68, 'You added 1. But 67 is too many. Take 1 away.'], [67, '67 is 57 + 10. Take 1 away.'], [57, 'You took 10 away again. Take only 1 away.']], say: 'Take 1 away from 67. It is 66.', line: '= <b>66</b>' },
  ],
  coins: [
    { say: 'The brown coin is a <b>penny</b>. It is worth 1 cent. We write 1¢.',
      pic: pic(150, (['penny', 'nickel', 'dime', 'quarter'] as const).map((n, i) => coin(n, [34.5, 115, 193.7, 277.2][i], S(i + 1))).join('')) },
    { say: 'This is a <b>nickel</b>. It is worth 5¢.' },
    { say: 'A <b>dime</b> is the smallest coin. But it is worth 10¢.' },
    { say: 'A <b>quarter</b> is the biggest one here. It is worth 25¢.' },
    { say: 'Now count these coins. Start with the ones worth the most.', line: '<u>25 + 25</u> + 10 + 5', clear: true, pic: purse(['quarter', 'quarter', 'dime', 'nickel'], 5, 5) },
    { say: 'Two quarters. 25 and 25 is 50.', line: '= <u><b>50</b> + 10</u> + 5' },
    { ask: 'Add the dime. What is 50 and 10?', miss: [[51, 'A dime is 10¢, not 1¢.'], [55, 'A dime is 10¢, not 5¢.'], [65, 'You added the nickel too. First add only the dime.']], say: '50 and 10 is 60.', line: '= <u><b>60</b> + 5</u>' },
    { ask: 'Add the nickel. How many cents is it now?', miss: [[61, 'A nickel is 5¢, not 1¢.'], [70, 'A nickel is 5¢, not 10¢.'], [5, '5 is only the nickel. Add it to the 60.']], say: '60 and 5 is 65. So it is 65¢.', line: '= <b>65</b>' },
    { say: 'Now you do it. The coins are in order already.', line: '<u>25 + 10</u> + 10 + 1', clear: 'more', pic: purse(['quarter', 'dime', 'dime', 'penny'], 18, 9) },
    { ask: 'A quarter and a dime. What is 25 and 10?', miss: [[26, 'A dime is 10¢, not 1¢.'], [30, 'A dime is 10¢, not 5¢.'], [45, 'You added both dimes. First add one.']], say: '25 and 10 is 35.', line: '= <u><b>35</b> + 10</u> + 1' },
    { ask: 'Add one more dime. What is 35 and 10?', miss: [[36, 'A dime is 10¢, not 1¢.'], [40, 'A dime is 10¢, not 5¢.'], [46, 'You added the penny too. First add only the dime.']], say: '35 and 10 is 45.', line: '= <u><b>45</b> + 1</u>' },
    { ask: 'Add the penny. How many cents is it now?', miss: [[50, 'A penny is 1¢, not 5¢.'], [55, 'A penny is 1¢, not 10¢.'], [1, '1 is only the penny. Add it to the 45.']], say: '45 and 1 is 46. So it is 46¢.', line: '= <b>46</b>' },
  ],
  clock: [
    { say: 'The long blue hand is the <b>minute hand</b>. It counts minutes.', pic: byFives([{ n: 1, goes: 3, shows: 3 }, { n: 4, goes: 4, shows: 4 }, { n: 6, goes: 5, shows: 5 }, { n: 9, goes: 6, shows: 6 }], { 1: 0 }) },
    { say: 'When it points at 12, a new hour starts. That is 0 minutes.' },
    { say: 'Each small line is 1 minute. The hand went 5 lines, to the 1. It is 5 minutes past the hour.', line: 'at 1: <b>5</b> minutes' },
    { say: 'From one number to the next is always 5 minutes. So count by fives to the 4: 5, 10, 15, 20.', line: 'at 4: <b>20</b> minutes' },
    { ask: 'The hand goes on to the 6. Count on by fives. How many minutes is it then?', miss: [[6, '6 is the number on the clock. Each number is 5 minutes.'], [25, '25 minutes is at the 5. Go one number more.'], [22, 'You counted by ones. From one number to the next is 5 minutes.']], say: '25, 30. It is 30 minutes past the hour.', line: 'at 6: <b>30</b> minutes' },
    { ask: 'The hand goes on to the 9. How many minutes is it then?', miss: [[9, '9 is the number on the clock. Each number is 5 minutes.'], [40, '40 minutes is at the 8. Go one number more.'], [33, 'You counted by ones. From one number to the next is 5 minutes.']], say: '35, 40, 45. It is 45 minutes past the hour.', line: 'at 9: <b>45</b> minutes' },
    { say: 'Now you do it. The minute hand is at the 3.', clear: 'more', pic: byFives([{ n: 3, goes: 7, shows: 8 }, { n: 8, goes: 9, shows: 10 }]) },
    { ask: 'Count by fives from the 12. How many minutes is it?', miss: [[3, '3 is the number on the clock. Each number is 5 minutes.'], [10, '10 minutes is at the 2. Go one number more.'], [20, '20 minutes is at the 4. That is one number too far.']], say: '5, 10, 15. It is 15 minutes past the hour.', line: 'at 3: <b>15</b> minutes' },
    { say: 'Now the hand goes on to the 8.' },
    { ask: 'How many minutes is it now?', miss: [[8, '8 is the number on the clock. Each number is 5 minutes.'], [35, '35 minutes is at the 7. Go one number more.'], [45, '45 minutes is at the 9. That is one number too far.']], say: 'Count on: 20, 25, 30, 35, 40. It is 40 minutes past the hour.', line: 'at 8: <b>40</b> minutes' },
  ],
  feet: [
    { say: 'This ruler is 1 <b>foot</b> long. Each box is 1 <b>inch</b>.',
      pic: pic(150, say(160, 46, '1 foot', 'big2') + blocks(12, 16, 60, 24) + count(from(1, 12), 28, 77.5, 24, 'sm', 2, undefined, .15)) },
    { say: 'Count the inches. There are 12.', line: '1 foot = <b>12 inches</b>' },
    { say: 'How many inches are in 3 feet? That is 3 rulers.', line: '<u>12 + 12</u> + 12', clear: true, pic: rulers(3, 48, 3) },
    { say: 'Two rulers. 12 and 12 is 24.', line: '= <u><b>24</b> + 12</u>' },
    { ask: 'One more ruler. What is 24 and 12?', miss: [[34, '34 is 24 and 10. A foot is 12 inches.'], [24, '24 is 2 rulers. Add one more.'], [26, '26 is only 2 more. Add 12.']], say: '24 and 12 is 36. So 3 feet are 36 inches.', line: '= <b>36</b>' },
    { say: 'This is 1 <b>meter</b>. It is a bit longer than 3 feet.', clear: true,
      pic: pic(150, G(S(6, 6), each(3, i => box(20 + 85.34 * i, 6, 85.34, 26, 'k0') + say(62.7 + 85.34 * i, 25, '1 foot', 'sm')) + say(160, 90, '1 meter')) + say(160, 26, '1 meter = <tspan class="t1">100 centimeters</tspan>', '', S(7)) + metre(38) + G(S(8), metre(78) + say(160, 134, '2 meters'))) },
    { say: 'It has 100 <b>centimeters</b>. One is about as wide as your finger.' },
    { ask: 'How many centimeters are in 2 meters?', miss: [[100, '100 is only 1 meter. Add 100 more.'], [20, 'A meter has 100 centimeters, not 10.'], [102, 'Each meter has 100. Add 100, not 2.']], say: '100 and 100 is 200.', line: '100 + 100 = <b>200</b>' },
    { say: 'Now you do it. How many inches are in 4 feet?', line: '<u>12 + 12</u> + 12 + 12', clear: 'more', pic: rulers(4, 36, 9) },
    { ask: 'Two rulers. What is 12 and 12?', miss: [[22, '22 is 12 and 10. A foot is 12 inches.'], [14, '14 is only 2 more. Add 12.']], say: '12 and 12 is 24.', line: '= <u><b>24</b> + 12</u> + 12' },
    { ask: 'One more ruler. What is 24 and 12?', miss: [[34, '34 is 24 and 10. A foot is 12 inches.'], [26, '26 is only 2 more. Add 12.'], [48, 'You added two rulers. First add one.']], say: '24 and 12 is 36.', line: '= <u><b>36</b> + 12</u>' },
    { ask: 'The last ruler. What is 36 and 12?', miss: [[46, '46 is 36 and 10. A foot is 12 inches.'], [38, '38 is only 2 more. Add 12.']], say: '36 and 12 is 48. So 4 feet are 48 inches.', line: '= <b>48</b>' },
  ],
};
