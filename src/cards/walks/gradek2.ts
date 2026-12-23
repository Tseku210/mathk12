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

// Teen numbers: a card with a big number on it. The card of the ones is as wide as one digit.
const digit = (x: number, n: string) => say(x, 106, n, '', 'style="font-size:64px"');
const ones = (n: string, at: string, places: Record<number, string>) => moving(at, places, box(160, 40, 55, 90, 'k2', 'rx="8"') + digit(187.5, n));

// Tens as sticks and ones as blocks, u wide, with the digits below. They stand on y = 134.
const TEN = 12, stick = (i: number, k = 'k1') => grid(78 + 20 * i, 134 - 10 * TEN, 1, 10, TEN, k), units = (n: number) => each(n, i => box(238, 134 - TEN * (i + 1), TEN, TEN, 'k2'));
const places = (h: Html) => pic(186, line('M60 134H200M222 134H268', 'w0') + say(130, 183, 'tens', 'sm mute') + say(245, 183, 'ones', 'sm mute') + h), tens = (n: string, at: string) => say(130, 163, n, 'big t1', at);

// A scale. Its left side is heavier from one step on, until it is level again.
const tray = (x: number, h: Html) => line(`M${x} 116H${x + 128}M${x + 64} 116v16`, 'w0') + h;
const scale = (left: Html, right: Html, h: Html, down?: number, level = 0) => { const tilt = (heavy: string) => M(down ? { [down]: heavy, [level]: 'none' } : { 1: 'none' });
  return pic(136, G('transform="translate(0 -36)"', shape([[160, 134], [142, 168], [178, 168]], 'k0') + line('M110 168H210', 'w0') + G('transform="translate(160 134)"', G(tilt('rotate(-7deg)'), line('M-90 0H90', 'w0 w9', 'stroke-linecap="round"')))
    + G(tilt('translateY(11px)'), tray(8, left)) + G(tilt('translateY(-11px)'), tray(184, right)) + h)); };
const pile = (a: number, b: number, x: number) => blocks(a, x, 97, 19) + blocks(b, x, 78, 19, 'k2');

// Blocks in pairs, one above the other. `alone`: where the block without a partner is.
const U = 25, pairs = (n: number, x: number, y = 40) => each(n, i => box(x + U * i, y, U, U, 'k1') + box(x + U * i, y + U, U, U, 'k1')), alone = (x: number, row: number, y = 40) => box(x, y + U * row, U, U, 'k2');
/** A number whose last digit counts. */
const last = (x: number, front: string, end: string, k: string, word: string, at = '', then = at) => box(x, 20, 46, 60, 'k0', 'rx="8"') + say(x + 23, 63, front, 'huge mute') + box(x + 50, 20, 46, 60, k, 'rx="8"') + say(x + 73, 63, end, 'huge') + say(x + 73, 112, word, `big2 ${k === 'k1' ? 't1' : 't2'}`, then);

// 36 + 9 on a number line where one block is as wide as one step.
const LINE = nline(35, 47, 100, { x: 16, w: 288, show: n => n === 36 });

// Coins, 3.2 for a millimeter, that stand next to each other. at: where the middle of each one is.
const COINS = { penny: { r: 30.5, k: 'k2', worth: 1 }, nickel: { r: 34, k: 'k0', worth: 5 }, dime: { r: 28.7, k: 'k0', worth: 10 }, quarter: { r: 38.8, k: 'k0', worth: 25 } };
const coin = (name: keyof typeof COINS, x: number, a = '') => { const { r, k, worth } = COINS[name]; return dot(x, 84 - r, k, r) + dot(x, 84 - r, 'none', r - 4) + G(a, say(x, 91 - r, `${worth}¢`, 'big2') + say(x, 106, name, 'sm')); };

// A clock. The minute hand points at one of the numbers from each step on, and the hour hand moves along, starting at 3.
const CX = 160, CY = 96, spot = (r: number, minute: number) => polar(CX, CY, r, 90 - 6 * minute), hand = (to: Record<number, number>, len: number, k: string, slow = 1) => G(`transform="translate(${CX} ${CY})"`, G(M(Object.fromEntries(Object.entries(to).map(([s, n]) => [s, `rotate(${slow === 1 ? 30 * n : 90 + 2.5 * n}deg)`]))), line(`M0 0V${-len}`, k, 'stroke-linecap="round"')));
const clock = (to: Record<number, number>, h: Html) => pic(192, dot(CX, CY, 'k0', 68) + each(60, m => { const [a, b] = [spot(m % 5 ? 62 : 58, m), spot(67, m)]; return line(`M${a.map(n => n.toFixed(1)).join(' ')}L${b.map(n => n.toFixed(1)).join(' ')}`, m % 5 ? 'thin2' : 'w0'); }) + each(12, i => { const [x, y] = spot(48, 5 * i + 5); return say(x, y + 5.5, i + 1, 'sm'); })
  + h + hand(to, 25, 'w0 w9', 12) + hand(to, 37, 'w1 w9') + dot(CX, CY, 'ink', 5));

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
    { say: 'This is a <b>ten frame</b>. It has 10 boxes.',
      pic: pic(150, G('transform="translate(160 75)"', G(M({ 1: 'none', 5: 'rotate(180deg)' }), frame(-110, -44, 44) + blocks(7, -110, -44, 44, 'k1', 5, i => `${S(2)} ${wait(i, .15)}`) + blocks(3, -22, 0, 44, 'k2', 3, i => `${S(4)} ${wait(i)}`)))
        + count([1, 2, 3], 160, 104, 44, 'big2 t2', 3, 4, .4)) },
    { say: 'Put in 7 blocks.', line: '7' },
    { say: 'How many more make 10? Count the empty boxes.', line: '7 <b>+ <u>?</u> = 10</b>' },
    { say: '3 more blocks fill the frame. 7 and 3 make 10. They are <b>partners</b>.', line: '<u>7 + <b>3</b></u> = 10' },
    { say: 'Turn the frame around. 3 and 7 make 10 too.', line: '<b>3 + 7</b> = 10' },
    { say: 'Here are 5 pairs of partners. Each row has 10 blocks.', clear: true,
      pic: pic(150, each(5, r => blocks(r + 1, 50, 3 + 29.5 * r, 22) + blocks(9 - r, 72 + 22 * r, 3 + 29.5 * r, 22, 'k2') + say(30, 22 + 29.5 * r, r + 1, 'big2 t1') + say(290, 22 + 29.5 * r, 9 - r, 'big2 t2'))) },
  ],
  teen: [
    { say: 'The numbers from 11 to 19 are <b>teen numbers</b>. One of them is 14. Here are 14 blocks.', line: '<u>14</u>',
      pic: pic(160, frame(24, 96, 28) + each(14, i => { const ten = i < 10, x = ten ? 24 + 28 * (i % 5) : 184 + 28 * (i - 10), y = ten ? 96 + 28 * Math.floor(i / 5) : 110, at = ten ? 2 : 3;
        return G(M({ 1: `translate(${44 + 34 * (i % 7) - x}px,${6 + 34 * Math.floor(i / 7) - y}px)`, [at]: 'none' }), box(x, y, 28, 28, 'k1') + (ten ? '' : box(x, y, 28, 28, 'k2', S(at)))); }) + say(94, 80, '10', 'big2 t1', S(3)) + say(240, 80, '4', 'big2 t2', S(3))) },
    { say: 'The frame holds 10 blocks. Fill it up.' },
    { say: '4 blocks are left. So 14 is one ten and 4 ones.', line: '14 = <b>10 + 4</b>' },
    { say: 'Here are two cards. One says 10. One says 4.', line: '<u>10 + 4</u>', clear: true,
      pic: pic(160, G(M({ 4: 'translateX(-42px)', 5: 'none', 7: 'translateX(-42px)' }), box(105, 40, 110, 90, 'k1', 'rx="8"') + digit(132.5, '1') + digit(187.5, '0') + ones('4', S(4, 5), { 4: 'translateX(85px)', 5: 'none' }) + ones('7', S(6), { 6: 'none', 7: 'translateX(85px)' }))) },
    { say: 'Put the 4 on top of the 0. Now it says 14.', line: '= <b>14</b>' },
    { say: '17 is 10 and how many more?', line: '17 = 10 + <u>?</u>', clear: true },
    { say: 'Take the 7 off. 17 is 10 and 7 more.', line: '17 = 10 + <b>7</b>' },
  ],
  onemore: [
    { say: 'Here are 6 blocks. The last one says 6.', line: '6',
      pic: pic(104, blocks(6, 34, 34, 36) + each(6, i => say(52 + 36 * i, 59, i + 1)) + moving(S(2, 2), { 1: 'translateX(34px)', 2: 'none', 3: 'translateX(34px)' }, box(250, 34, 36, 36, 'k2') + say(268, 59, 7))) },
    { say: 'Now one more. Say the next number: 7.', line: '6 + 1 = <b>7</b>' },
    { say: 'Now one less. Take 1 away. The number before 7 is 6.', line: '7 − 1 = <b>6</b>' },
    { say: 'What is one less than 12? The number before: 11.', line: '12 − 1 = <b>11</b>', clear: true,
      pic: pic(104, (({ at, draw }) => box(at(12) - 14, 71, 28, 24, 'k1', 'rx="4"') + draw + hop(at(12), at(13), 50, 18, 'w2', S(5)) + say(at(12.5), 24, '1 more', 't2', S(5)) + hop(at(12), at(11), 50, 18, 'w2', S(4, 4)) + say(at(11.5), 24, '1 less', 't2', S(4, 4)))(nline(9, 16, 64))) },
    { say: 'What is one more than 12? The next number: 13.', line: '12 + 1 = <b>13</b>' },
  ],
  plus0: [
    { say: 'Here are 5 blocks.', line: '5',
      pic: pic(100, moving(S(2), { 1: 'none', 3: 'translateX(-82px)' }, box(170, 38, 144, 48, 'k0', 'rx="8"')) + G(M({ 1: 'none', 3: 'translateX(82px)' }), box(6, 38, 144, 48, 'k0', 'rx="8"') + blocks(5, 13, 49, 26))
        + say(78, 26, '5', 'big t1', S(1, 2)) + say(242, 26, '0', 'big t2', S(2, 2)) + say(160, 26, '5', 'big t1', S(3))) },
    { say: '0 means nothing. This box is empty.', line: '<u>5 <b>+ 0</b></u>' },
    { say: 'Put them together. There are still 5 blocks.', line: '= <b>5</b>' },
    { say: 'Now 0 is first. The first box is empty.', line: '<u>0 + 5</u>', clear: true,
      pic: pic(100, box(6, 38, 144, 48, 'k0', `rx="8" ${M({ 4: 'none', 5: 'translateX(82px)' })}`) + G(M({ 4: 'none', 5: 'translateX(-82px)' }), box(170, 38, 144, 48, 'k0', 'rx="8"') + blocks(5, 177, 49, 26))
        + say(78, 26, '0', 'big t2', S(4, 4)) + say(242, 26, '5', 'big t1', S(4, 4)) + say(160, 26, '5', 'big t1', S(5))) },
    { say: 'Put them together. There are still 5 blocks.', line: '= <b>5</b>' },
  ],
  sides: [
    { say: 'The blue line is one <b>side</b>. A side is straight.', pic: pic(180, counted(around(3, 160, 102, 82, 90), 2, 1)) },
    { say: 'Count the sides: 1, 2, 3. A <b>triangle</b> has 3.' },
    { say: 'A <b>square</b> has 4 sides. They are all the same length.', pic: pic(180, counted(rect(105, 35, 110, 110), 3)) },
    { say: 'A <b>rectangle</b> has 4 sides too. Here, 2 are long and 2 are short.', pic: pic(180, counted(rect(65, 45, 190, 90), 4)) },
    { say: 'A <b>hexagon</b> has 6 sides. Hexagon and six both have an x.', pic: pic(180, counted(around(6, 160, 90, 66, 120), 5)) },
    { say: 'Here they are again. Say the names and the numbers.',
      pic: pic(180, ([[around(3, 80, 50, 40, 90), 'triangle', 80, 3], [rect(212, 14, 56, 56), 'square', 240, 4], [rect(38, 107, 84, 44), 'rectangle', 80, 4], [around(6, 240, 129, 32, 120), 'hexagon', 240, 6]] as [Point[], string, number, number][])
        .map(([ps, name, x, n], i) => shape(ps, 'k1') + say(x, (i < 2 ? 50 : 129) + (i === 0 ? 10 : 8) - (i === 1 ? 8 : 0), n, 'big t1') + say(x, i < 2 ? 91 : 174, name, 'sm')).join('')) },
  ],
  flip: [
    { say: '2 + 9. Here are 2 blocks and 9 blocks.', line: '<u>2 + 9</u>',
      pic: pic(84, G('transform="translate(160 54)"', G(M({ 1: 'none', 3: 'rotate(180deg)' }), blocks(2, -132, -12, 24) + blocks(9, -84, -12, 24, 'k2')))
        + G(S(1, 2), say(52, 28, '2', 'big2 t1') + say(184, 28, '9', 'big2 t2')) + G(S(3), say(136, 28, '9', 'big2 t2') + say(268, 28, '2', 'big2 t1'))
        + say(64, 60, 2, 'sm', S(2, 2)) + count(from(3, 9), 88, 60, 24, 'sm', 2, 2, .15) + say(232, 60, 9, 'sm', S(4)) + count([10, 11], 256, 60, 24, 'sm', 4, undefined, .5)) },
    { say: 'Start at 2. Then you have to count 9 more. That is a lot!' },
    { say: 'Turn the row around. The blocks are still the same.', line: '= <u><b>9 + 2</b></u>' },
    { say: 'Start at 9. Now you only count 2 more: 10, 11.', line: '= <b>11</b>' },
    { say: 'This works for any two numbers. 3 + 8 is the same as 8 + 3.', line: '3 + 8 = <b>8 + 3</b>', clear: true,
      pic: pic(84, [[3, 28, 6], [8, 100, 6], [8, 28, 44], [3, 220, 44]].map(([n, x, y], i) => box(x, y, 24 * n, 32, n === 3 ? 'k1' : 'k2') + say(x + 12 * n, y + 23, n, 'big2', i === 3 ? S(5, 5) : '')).join('') + count([9, 10, 11], 232, 66, 24, 'sm', 6, undefined, .5)) },
    { say: 'The bigger number is 8. Start there and count 3 more: 9, 10, 11.', line: '8 + 3 = <b>11</b>' },
  ],
  make10: [
    { say: '8 + 5. Here are 8 blocks and 5 blocks. The 8 is bigger, so it is closer to 10.', line: '8 + <u>5</u>',
      pic: pic(140, frame(8, 42, 28) + blocks(8, 8, 42, 28, 'k1', 5) + blocks(3, 228, 56, 28, 'k2') + G(M({ 1: 'none', 3: 'translateX(-10px)', 4: 'translate(-80px,14px)' }), blocks(2, 172, 56, 28, 'k2'))
        + count([1, 2], 106, 90, 28, 't2', 2, 3, .5) + say(78, 30, '8', 'big2 t1', S(1, 3)) + say(242, 30, '5', 'big2 t2', S(1, 2)) + say(190, 30, '2', 'big2 t2', S(3, 3)) + say(270, 30, '3', 'big2 t2', S(3)) + say(78, 30, '10', 'big2 t1', S(4))
        + under(8, 106, 304, '13', '', S(5))) },
    { say: 'Count the empty boxes: 1, 2. So 8 needs 2 more to make 10.' },
    { say: 'So split the 5. Make it 2 and 3.', line: '= <u>8 + <b>2</b></u><b> + 3</b>' },
    { say: 'Move the 2 into the frame. 8 and 2 make 10.', line: '= <u><b>10</b> + 3</u>' },
    { say: '10 and 3 more is 13.', line: '= <b>13</b>' },
  ],
  dbl1: [
    { say: '6 + 7. When you count, 7 comes right after 6.', line: '6 + <u>7</u>',
      pic: pic(136, blocks(6, 56, 12, 32) + blocks(6, 56, 52, 32, 'k2') + G(M({ 1: 'none', 2: 'translateX(18px)', 4: 'none' }), box(248, 52, 32, 32, 'k2'))
        + say(34, 36, '6', 'big2 t1') + say(34, 76, '7', 'big2 t2', S(1, 1)) + say(34, 76, '6', 'big2 t2', S(2, 3)) + say(34, 76, '7', 'big2 t2', S(4)) + say(282, 42, '1', 'big2 t2', S(2, 3)) + under(56, 94, 192, '6 + 6 = 12', '', S(3, 3)) + under(56, 94, 224, '6 + 7 = 13', '', S(4))) },
    { say: 'So 7 is 6 and 1 more.', line: '= <u>6 + <b>6</b></u><b> + 1</b>' },
    { say: '6 + 6 is a <b>double</b>, the same number twice. It makes 12.', line: '= <u><b>12</b> + 1</u>' },
    { say: 'Add the 1 that is left. 12 and 1 make 13.', line: '= <b>13</b>' },
  ],
  subadd: [
    { say: 'Here are 13 blocks. Take 9 away. How many are left?', line: '13 − 9 = ?',
      pic: pic(112, blocks(9, 10.5, 46, 23, 'gone') + G(S(2, 4), blocks(9, 10.5, 46, 23)) + blocks(4, 217.5, 46, 23, 'k2') + G(S(2, 4), say(160, 26, '13', 'big2') + line('M10.5 40v-7h299v7', 'w0'))
        + under(10.5, 75, 205, '9 away', 'mute', S(1, 1)) + under(10.5, 75, 205, '9', 't1', S(2, 4)) + under(10.5, 75, 205, '9 away', 'mute', S(5)) + under(219, 75, 90, '?', 't2', S(1, 3)) + under(219, 75, 90, '4', 't2', S(4)) + say(206, 63, 9, 'sm', S(3, 4)) + count([10, 11, 12, 13], 229, 63, 23, 'sm', 3, 4, .45)) },
    { say: 'Put the 9 back. 9 and how many more make 13?', line: '9 + <u>?</u> = 13' },
    { say: 'Start at 9. Count up to 13: 10, 11, 12, 13.' },
    { say: 'You counted 4 more. So 9 + 4 is 13.', line: '9 + <b>4</b> = 13' },
    { say: 'Take the 9 away again. 4 are left. So 13 − 9 is 4.', line: '13 − 9 = <b>4</b>' },
  ],
  plus10: [
    { say: 'Each stick is one ten. 47 is 4 tens and 7 ones.', line: '47',
      pic: places(each(4, i => stick(i)) + moving(S(2), { 1: 'translateY(-30px)', 2: 'none' }, stick(4, 'k1 hi')) + units(7) + tens('4', S(1, 1)) + tens('4 + 1', S(2, 2)) + tens('5', S(3)) + say(245, 163, 7, 'big t2')) },
    { say: 'Add 10. That is one more stick of ten.', line: '<u>47 <b>+ 10</b></u>' },
    { say: 'Now there are 5 tens. The 7 ones stay the same.', line: '= <b>57</b>' },
    { say: 'Now 63 − 10. Here are 6 tens and 3 ones.', line: '<u>63 − 10</u>', clear: true,
      pic: places(each(5, i => stick(i)) + moving(S(4, 4), { 4: 'none', 5: 'translateY(-30px)' }, stick(5)) + units(3) + tens('6', S(4, 4)) + tens('5', S(5)) + say(245, 163, 3, 'big t2')) },
    { say: 'Take one ten away. Now there are 5 tens. The 3 ones stay.', line: '= <b>53</b>' },
    { say: '15 has only 1 ten. Take it away. Just the 5 is left.', line: '15 − 10 = <b>5</b>', clear: true,
      pic: places(box(78, 14, TEN, 10 * TEN, 'gone') + moving(S(1, 5), { 5: 'none', 6: 'translateY(-30px)' }, stick(0)) + units(5) + say(245, 163, 5, 'big t2')) },
    { say: 'Add 10: the tens go up by 1. Take away 10: the tens go down by 1.', clear: true,
      pic: pic(186, [['4', '7', '+ 10', '5'], ['6', '3', '− 10', '5']].map(([a, b, sign, d], i) => { const y = 16 + 84 * i, two = (x: number, n: string) => box(x, y, 44, 58, 'k1', 'rx="8"') + say(x + 22, y + 42, n, 'huge') + box(x + 46, y, 44, 58, 'k2', 'rx="8"') + say(x + 68, y + 42, b, 'huge');
        return two(20, a) + say(160, y + 22, sign, 'big2') + arrow(128, y + 38, 64) + two(210, d); }).join('')) },
  ],
  equal: [
    { say: 'The sign <b>=</b> means both sides have the same amount.', line: '<u>4 + 3</u> = 5 + 2',
      pic: scale(pile(4, 3, 34), pile(5, 2, 200), say(72, 62, '7', 'big', S(2)) + say(248, 62, '7', 'big', S(3))) },
    { say: 'Look at the left side. 4 + 3 is 7.', line: '<b>7</b> = <u>5 + 2</u>' },
    { say: 'Look at the right side. 5 + 2 is 7 too. The scale is level.', line: '7 = <b>7</b>' },
    { say: 'Here a number is missing. The left side is too heavy.', line: '<u>5 + 4</u> = 6 + ?', clear: true,
      pic: scale(pile(5, 4, 24) + say(72, 62, '9', 'big', S(5)), blocks(6, 191, 97, 19) + moving(S(6), { 5: 'translateY(-34px)', 6: 'none' }, blocks(3, 191, 78, 19, 'k2')) + G(S(4, 5), blocks(3, 191, 78, 19, 'gone') + say(219.5, 70, '?', 'big2 t2')) + say(248, 62, '9', 'big', S(6)), '', 4, 6) },
    { say: 'The left side is 9. The right side has to be 9 too.', line: '<b>9</b> = 6 + <u>?</u>' },
    { say: '6 and 3 more make 9. So ? is 3. Now it is level.', line: '9 = 6 + <b>3</b>' },
  ],
  even: [
    { say: 'Here are 6 blocks. A <b>pair</b> is 2 together. Make pairs.',
      pic: pic(124, each(6, i => G(M({ 1: `translate(${40 + 42 * i - (62 + 56 * Math.floor(i / 2))}px,${i % 2 ? -13 : 17}px)`, 2: 'none' }), box(62 + 56 * Math.floor(i / 2), 28 + 30 * (i % 2), 30, 30, 'k1')))
        + moving(S(3), { 2: 'translateX(34px)', 3: 'none' }, box(230, 28, 30, 30, 'k2')) + say(133, 116, '6 is even', 'big2 t1', S(2, 2)) + say(160, 116, '7 is odd', 'big2 t2', S(3))) },
    { say: 'Every block has a partner. So 6 is <b>even</b>.' },
    { say: 'Now 7 blocks. One has no partner. So 7 is <b>odd</b>.' },
    { say: 'Blue numbers are even. Orange numbers are odd. They take turns.',
      pic: pic(124, each(10, i => box(5 + 31 * i, 40, 31, 44, i % 2 ? 'k1' : 'k2') + say(20.5 + 31 * i, 70, i + 1, 'big2'))) },
    { say: 'A ten is 5 pairs. So 10, 20, 30 and all the tens are even.',
      pic: pic(124, each(3, t => each(5, i => G(`${S(5)} ${wait(5 * t + i, .1)}`, box(14 + 102 * t + 18 * i, 40, 16, 16, 'k1') + box(14 + 102 * t + 18 * i, 56, 16, 16, 'k1'))) + say(58 + 102 * t, 104, 10 * (t + 1), 'big2 t1'))) },
    { say: '58 is 5 tens and 8. The tens are all pairs, so look only at the 8. 58 is even.',
      pic: pic(124, last(48, '5', '8', 'k1', 'even') + G(S(7), last(180, '3', '7', 'k2', 'odd'))) },
    { say: '37 ends in 7. 7 is odd, so 37 is odd.' },
  ],
  evenadd: [
    { say: '7 and 5 are odd. Each has one block alone.', line: 'odd + odd',
      pic: pic(118, G(M({ 1: 'translateX(-34px)', 2: 'none' }), pairs(3, 85) + alone(160, 0)) + G(M({ 1: 'translateX(34px)', 2: 'none' }), alone(160, 1) + pairs(2, 185))
        + say(98, 28, '7', 'big', S(1, 1)) + say(232, 28, '5', 'big', S(1, 1)) + say(160, 28, '12', 'big', S(2))) },
    { say: 'Push them together. The two orange blocks make a pair. 12 is even.', line: 'odd + odd <b>= even</b>' },
    { say: '6 and 4 are even. No block is alone. So 10 is even too.', line: 'even + even = <b>even</b>',
      pic: pic(118, G(`${M({ 2: 'translateX(-34px)', 3: 'none' })} ${wait(1)}`, pairs(3, 97.5) + say(135, 28, '6', 'big')) + G(`${M({ 2: 'translateX(34px)', 3: 'none' })} ${wait(1)}`, pairs(2, 172.5) + say(197.5, 28, '4', 'big'))) },
    { say: '7 and 4. One block is still alone. So 11 is odd.', line: 'odd + even = <b>odd</b>',
      pic: pic(118, G(`${M({ 3: 'translateX(-34px)', 4: 'none' })} ${wait(1)}`, pairs(3, 85) + alone(160, 0) + say(135, 28, '7', 'big')) + G(`${M({ 3: 'translateX(34px)', 4: 'none' })} ${wait(1)}`, pairs(2, 185) + say(210, 28, '4', 'big'))) },
    { say: 'Now 43 + 25. Each ten is 5 pairs, so no block is alone there. Look only at the last digits.', line: '<u>43</u> + <u>25</u>', clear: true,
      pic: pic(118, last(30, '4', '3', 'k2', 'odd', S(6)) + say(160, 62, '+', 'big') + last(194, '2', '5', 'k2', 'odd', S(6))) },
    { say: '43 ends in 3. That is odd. 25 ends in 5. That is odd too.', line: '<b>odd</b> + <b>odd</b>' },
    { say: 'Each has one left over, and those two make a pair. The answer is even.', line: 'odd + odd <b>= even</b>' },
  ],
  add9: [
    { say: 'We want 36 + 9. But adding 10 is easier.', line: '36 + <u>9</u>',
      pic: pic(132, blocks(9, LINE.at(36), 76, 24) + moving(S(2, 3), { 1: 'translateY(-26px)', 2: 'none', 4: 'translateY(-26px)' }, box(LINE.at(45), 76, 24, 24, 'k2')) + LINE.draw
        + say(LINE.at(40.5), 60, '9', 'big2 t1', S(1, 2)) + say(LINE.at(40.5), 60, '9', 'big2 t1', S(4)) + say(LINE.at(45.5), 60, '1', 'big2 t2', S(2, 2)) + line(`M${LINE.at(36)} 70Q${LINE.at(41)} 28 ${LINE.at(46)} 70m-7 -8.5l7 8.5l-11 2`, 'w1', S(3, 3)) + say(LINE.at(41), 36, '+ 10', 't1', S(3, 3)) + say(LINE.at(46), 125, 46, 'sm', S(3, 3))
        + hop(LINE.at(46), LINE.at(45), 70, 14, 'w2', S(4)) + say(LINE.at(45.5), 48, '− 1', 't2', S(4)) + say(LINE.at(45), 125, 45, 'sm', S(4))) },
    { say: '10 is 1 more than 9. So add 10, then take 1 away.', line: '= <u>36 + <b>10</b></u><b> − 1</b>' },
    { say: 'First add 10. 36 and 10 is 46.', line: '= <u><b>46</b> − 1</u>' },
    { say: 'That is 1 too many. Take 1 away. It is 45.', line: '= <b>45</b>' },
  ],
  coins: [
    { say: 'The brown coin is a <b>penny</b>. It is worth 1 cent. We write 1¢.',
      pic: pic(150, (['penny', 'nickel', 'dime', 'quarter'] as const).map((n, i) => coin(n, [34.5, 115, 193.7, 277.2][i], S(i + 1))).join('')) },
    { say: 'This is a <b>nickel</b>. It is worth 5¢.' },
    { say: 'A <b>dime</b> is the smallest coin. But it is worth 10¢!' },
    { say: 'A <b>quarter</b> is the biggest one here. It is worth 25¢.' },
    { say: 'Now count these coins. Start with the ones worth the most.', line: '<u>25 + 25</u> + 10 + 5',
      pic: pic(150, coin('quarter', 43.8) + coin('quarter', 131.4) + coin('dime', 208.9) + coin('nickel', 281.6) + [['50¢', 165.2], ['60¢', 232.6], ['65¢', 310.6]].map(([n, w], i) => under(5, 114, +w, n, 't1', S(6 + i, i < 2 ? 6 + i : undefined))).join('')) },
    { say: 'Two quarters. 25 and 25 is 50.', line: '= <u><b>50</b> + 10</u> + 5' },
    { say: 'Add the dime. 50 and 10 is 60.', line: '= <u><b>60</b> + 5</u>' },
    { say: 'Add the nickel. 60 and 5 is 65. So it is 65¢.', line: '= <b>65</b>' },
  ],
  clock: [
    { say: 'The long blue hand is the <b>minute hand</b>. It counts minutes.',
      pic: clock({ 1: 0, 3: 1, 4: 4, 5: 6, 6: 9 }, [[3, 3, 1], [4, 4, 4], [5, 5, 6], [6, 0, 9]].map(([a, b, n]) => arc(CX, CY, 68, 90 - 30 * n, 90, 'w1 w9', S(a, b || undefined))).join('')
        + each(9, i => { const n = i + 1, [x, y] = spot(83, 5 * n), first = n === 1 ? 3 : n < 5 ? 4 : n < 7 ? 5 : 6; return say(x, y + 5.5, 5 * n, 'sm t1', `${S(first)} ${wait(n < 5 ? n - 1 : n < 7 ? n - 5 : n - 7)}`); })) },
    { say: 'When it points at 12, a new hour starts. That is 0 minutes.' },
    { say: 'Each small line is 1 minute. The hand went 5 lines, to the 1. It is 5 minutes past the hour.', line: 'at 1: <span class="t1">5 minutes</span>' },
    { say: 'From one number to the next is always 5 minutes. So count by fives to the 4: 5, 10, 15, 20.', line: 'at 4: <span class="t1">20 minutes</span>' },
    { say: 'Now it points at 6. Count on: 25, 30. It is 30 minutes past the hour.', line: 'at 6: <span class="t1">30 minutes</span>' },
    { say: 'Now it points at 9. Count on: 35, 40, 45. It is 45 minutes past the hour.', line: 'at 9: <span class="t1">45 minutes</span>' },
  ],
  feet: [
    { say: 'This ruler is 1 <b>foot</b> long. Each box is 1 <b>inch</b>.',
      pic: pic(150, say(160, 46, '1 foot', 'big2') + blocks(12, 16, 60, 24) + count(from(1, 12), 28, 77.5, 24, 'sm', 2, undefined, .15)) },
    { say: 'Count the inches. There are 12.', line: '1 foot = <b>12 inches</b>' },
    { say: 'How many inches are in 3 feet? That is 3 rulers.', line: '<u>12 + 12</u> + 12', clear: true,
      pic: pic(150, each(3, i => blocks(12, 8, 16 + 48 * i, 18) + say(244, 32 + 48 * i, 12, 'big2 t1')) + [[66, 24], [114, 36]].map(([h, n], i) => G(S(4 + i, i ? undefined : 4), line(`M264 16h7v${h}h-7`, 'w0') + say(294, 24 + h / 2, n, 'big2'))).join('')) },
    { say: 'Two rulers. 12 and 12 is 24.', line: '= <u><b>24</b> + 12</u>' },
    { say: 'One more ruler. 24 and 12 is 36.', line: '= <b>36</b>' },
    { say: 'This is 1 <b>meter</b>. It is a bit longer than 3 feet.', clear: true,
      pic: pic(150, G(S(6, 6), each(3, i => box(20 + 85.34 * i, 6, 85.34, 26, 'k0') + say(62.7 + 85.34 * i, 25, '1 foot', 'sm')) + say(160, 90, '1 meter')) + say(160, 26, '1 meter = <tspan class="t1">100 centimeters</tspan>', '', S(7)) + metre(38) + G(S(8), metre(78) + say(160, 134, '2 meters'))) },
    { say: 'It has 100 <b>centimeters</b>. One is about as wide as your finger.' },
    { say: 'How many centimeters are in 2 meters? 100 and 100 is 200.', line: '100 + 100 = <b>200</b>' },
  ],
};
