import { G, arc, bar, box, dot, each, grid, hop, line, over, polar, px, range, say, shape, slash } from '../draw';
import type { Point } from '../draw';
import { F } from '../helpers';
import { M, S, pic, strip } from '../walk';
import type { Stop } from '../types';

const blue = (s: string | number) => `<span class="c1">${s}</span>`, orange = (s: string | number) => `<span class="c2">${s}</span>`;

/** A fraction between words. It is a bit smaller, so that the lines of text stay where they are. */
const f = (a: string | number, b: string | number) => F(a, b).replace('"fr"', '"fr" style="font-size:.7em;margin:-.4em .15em"');

/** A box with something in the middle of it. */
const cell = (x: number, y: number, w: number, h: number, k: string, s: string | number, a = '') => G(a, box(x, y, w, h, k) + say(x + w / 2, y + h / 2 + 6.5, s));
/** What all of this comes to: a bracket below it, from x1 to x2, and a label. */
const total = (x1: number, x2: number, y: number, s: string | number, k = '', a = '') => G(a, line(`M${px(x1)} ${y}v7H${px(x2)}v-7`, 'w0') + say((x1 + x2) / 2, y + 25, s, k));
/** The same above it. */
const above = (x1: number, x2: number, y: number, s: string | number) => line(`M${x1} ${y}v-6H${x2}v6`, 'w0') + say((x1 + x2) / 2, y - 10, s);
/** A bar with its fraction in front of it. */
const row = (y: number, n: number, on: number, top: string | number, bottom: string | number, k = 'k1', a = '', named = a) => bar(y, n, on, { x: 64, w: 240, h: 40, k, a }) + over(32, y + 20, top, bottom, '', named);

// Times 9 and times 99: the same number, many times, and then once too often.
const many = (at: [x: number, n: number][], w: number, n: number, all: string, left: string, more = '', end = 5) => strip(90, at.map(([x, i]) => cell(x, 20, w, 36, 'k1', n) + say(x + w / 2, 13, i, 'sm')).join('') + more
  + G(S(2), cell(310 - w, 20, w, 36, 'k2', n) + say(310 - w / 2, 13, at[at.length - 1][1] + 1, 'sm')) + slash(310 - w / 2, 38, 15, S(3)) + total(10, 310, 61, all, '', S(4, end - 1)) + total(10, 310 - w, 61, left, 't1', S(end)));

// Is 6 in it? The numbers up to 18, six in a row.
const upTo18 = pic(170, each(18, i => { const n = i + 1, x = 19 + 48 * (i % 6), y = 13 + 50 * Math.floor(i / 6), both = n % 6 === 0; return box(x, y, 42, 42, 'k0', 'rx="9"') + (n % 2 ? '' : box(x, y, 42, 42, 'k1', `rx="9" ${both ? S(2) : S(2, 4)}`)) + (n % 3 ? '' : box(x, y, 42, 42, 'none ring2', `rx="9" ${both ? S(3) : S(3, 4)}`)) + say(x + 21, y + 28, n); }));
const tests = (digits: string, first: number, three: boolean) => pic(170, [...digits].map((d, i) => say(116 + 44 * i, 54, d, `huge ${i === 2 ? 't1' : ''}`)).join('') + [['Does 2 go into it?', true, 0], ['Does 3 go into it?', three, 1]].map(([q, ok, i]) => { const y = 80 + 44 * Number(i); return box(30, y, 260, 36, 'k0', 'rx="9"') + say(46, y + 24, String(q), 'st') + say(274, y + 24, ok ? 'yes' : 'no', `end ${ok ? 'good' : 'wrong'}`, S(first + 2 * Number(i))); }).join(''));

// Hundreds, tens and ones. Each hundred is cut into 99 and 1 at step 2, and each ten into 9 and 1 at step 4. What is left to check is blue.
const ones = (hundreds: number, tens: number, rest: number) => {
  const group = (y: number, n: number, name: string, big: number, w: number, cut: number, gone: number) => say(6, y, `${n} ${name}${n > 1 ? 's' : ''}`, 'st sm') + say(314, y, `${n} to check`, 'end t1', S(gone))
    + each(n, i => { const x = 6 + (w + 18) * i; return (w ? cell16(x, y + 7, w + 14, 'k0', big, S(1, cut - 1)) + cell16(x, y + 7, w, 'k0', big - 1, S(cut, gone - 1)) + cell16(x, y + 7, w, 'gone', big - 1, S(gone), 'mute') : '') + cell16(x + w, y + 7, 14, 'k0', 1, S(cut, gone - 1)) + cell16(x + w, y + 7, 14, 'k1', 1, S(gone)); });
  return pic(184, group(16, hundreds, 'hundred', 100, 26, 2, 3) + group(76, tens, 'ten', 10, 18, 4, 4) + group(136, rest, 'one', 1, 0, 1, 5));
};
const cell16 = (x: number, y: number, w: number, k: string, s: number, a: string, t = '') => G(a, box(x, y, w, 32, k) + say(x + w / 2, y + 21.5, s, `sm ${t}`));
// A number with four digits. Under each digit is what the place is worth.
const places4 = (digits: string, ask: string, answer: number) => pic(184, [...digits].map((d, i) => { const x = 46 + 76 * i, of = ['999', '99', '9', ''][i]; return say(x, 18, ['1,000', '100', '10', '1'][i], 'sm mute') + say(x, 66, d, 'huge') + say(x, 98, `${of && `<tspan class="mute">${of}</tspan> + `}<tspan class="t1">1</tspan>`, 'sm'); }).join('')
  + box(30, 124, 260, 40, 'k0', 'rx="9"') + say(46, 150, ask, 'st') + say(274, 150, 'no', 'end wrong', S(answer)));
// Eleven 43s: ten of them, and one more.
const eleven = pic(150, each(11, i => { const x = 9 + 27 * i + (i > 9 ? 6 : 0); return cell16(x, 40, 25, 'k1', 43, i > 9 ? S(1, 1) : '') + (i > 9 ? cell16(x, 40, 25, 'k2', 43, S(2)) : ''); }) + total(9, 277, 80, 'ten 43s', 't1', S(2, 2)) + total(9, 277, 80, 430, 't1', S(3)) + G(S(2), line('M285 80v7h25v-7', 'w0') + say(297.5, 105, 43, 't2')));
// Ten times a number and the number itself, under each other. The sum of the digits comes at the step first + 1, or at the step first when it has to be carried.
const columns = (ten: string[], one: string[], first: number) => {
  const x = (c: number) => 168 + 44 * c, sum = +one[0] + +one[1], carry = sum > 9, at = carry ? first : first + 1, put = (c: number, y: number, s: string | number, k: string, a = '') => say(x(c), y, s, `huge ${k}`, a);
  return pic(150, box(x(1) - 20, 22, 40, 124, 'k0', 'rx="8" ' + S(at)) + say(20, 56, `ten ${one.join('')}s`, 'st sm t1') + say(20, 96, `one ${one.join('')}`, 'st sm t2') + ten.map((d, i) => put(i, 58, d, 't1')).join('') + one.map((d, i) => put(i + 1, 98, d, 't2')).join('') + line('M140 106H284', 'w0')
    + (carry ? put(1, 142, sum - 10, '', S(at)) + G(M({ [at]: `translate(${x(1) - 30}px,142px)`, [at + 1]: `translate(${x(0)}px,20px) scale(.6)` }), say(0, 0, 1, 'huge', S(at))) + put(0, 142, +ten[0] + 1, '', S(at + 2)) + put(2, 142, one[1], '', S(at + 3)) : put(1, 142, sum, '', S(at)) + put(0, 142, ten[0], '', S(at + 1)) + put(2, 142, one[1], '', S(at + 1))));
};

export const GRADE45: Record<string, Stop[]> = {
  div3: [
    { say: '<b>Divisible by 3</b> means that 3 goes into a number with nothing left over. Is 741 divisible by 3?', pic: ones(7, 4, 1) },
    { say: 'The 7 means 7 hundreds. Each hundred is 99 + 1.', line: '99 + 1 = <b>100</b>' },
    { say: '99 is 3 × 33, so 3 goes into every 99. Only the 1s are left to check. There are 7.', line: '3 × 33 = <b>99</b>' },
    { say: 'The 4 means 4 tens. Each ten is 9 + 1, and 3 goes into 9. So 4 more 1s are left to check.', line: '9 + 1 = <b>10</b>', clear: true },
    { say: 'The last digit means 1 one. So 7, 4 and 1 are left. Those are the digits of 741. Add them.', line: '7 + 4 + 1 = <b>12</b>', clear: true },
    { say: '12 is 3 × 4, a <b>multiple</b> of 3. So 3 goes into what is left too, and 741 is divisible by 3.', line: '3 × 4 = <b>12</b>' },
    { say: 'Is 2,531 divisible by 3? It has thousands too. Each thousand is 999 + 1, and 3 goes into 999.', clear: true, pic: places4('2531', 'Does 3 go into it?', 9) },
    { say: 'So a thousand leaves a 1 to check too. Add all four digits.', line: '2 + 5 + 3 + 1 = <b>11</b>' },
    { say: '11 is 3 × 3 and 2 more, so it is not a multiple of 3. 2,531 is not divisible by 3.', line: '3 × 3 + 2 = <b>11</b>' },
  ],
  div9: [
    { say: '<b>Divisible by 9</b> means that 9 goes into a number with nothing left over. Is 486 divisible by 9?', pic: ones(4, 8, 6) },
    { say: 'The 4 means 4 hundreds. Each hundred is 99 + 1.', line: '99 + 1 = <b>100</b>' },
    { say: '99 is 9 × 11, so 9 goes into every 99. Only the 1s are left to check. There are 4.', line: '9 × 11 = <b>99</b>' },
    { say: 'The 8 means 8 tens. Each ten is 9 + 1, and 9 goes into 9. So 8 more 1s are left to check.', line: '9 + 1 = <b>10</b>', clear: true },
    { say: 'The last digit means 6 ones. So 4, 8 and 6 are left. Those are the digits of 486. Add them.', line: '4 + 8 + 6 = <b>18</b>', clear: true },
    { say: '18 is 9 × 2, a <b>multiple</b> of 9. So 9 goes into what is left too, and 486 is divisible by 9.', line: '9 × 2 = <b>18</b>' },
    { say: 'Is 4,173 divisible by 9? It has thousands too. Each thousand is 999 + 1, and 9 goes into 999.', clear: true, pic: places4('4173', 'Does 9 go into it?', 9) },
    { say: 'So a thousand leaves a 1 to check too. Add all four digits.', line: '4 + 1 + 7 + 3 = <b>15</b>' },
    { say: '15 is 9 and 6 more, so it is not a multiple of 9. 4,173 is not divisible by 9.', line: '9 + 6 = <b>15</b>' },
  ],
  div6: [
    { say: '<b>Divisible by 6</b> means that 6 goes into a number with nothing left over.', pic: upTo18 },
    { say: 'Look at the numbers up to 18. Color the ones that 2 goes into. They are all even.' },
    { say: 'Now put a ring around the ones that 3 goes into.' },
    { say: 'Look at the rings: 3, 6, 9, 12, 15, 18. Only every second one is blue. Those are the even ones.' },
    { say: 'From one blue ring to the next is 3 + 3. That is 6, so 6 goes into all of them: 6, 12, 18 and so on.', line: '3 + 3 = <b>6</b>' },
    { say: 'So do two tests. Try 534. For 2, look at the last digit. 4 is even, so 2 goes into 534.', clear: true, pic: tests('534', 6, true) },
    { say: 'For 3, add the digits. 3 has to go into what you get.', line: '5 + 3 + 4 = <b>12</b>' },
    { say: '12 is 3 × 4, so 3 goes into 534 too. Both tests say yes. So 6 goes into it.', line: '534 ÷ 6 = <b>89</b>' },
    { say: 'Now try 536. The last digit is 6, and 6 is even. So 2 goes into 536.', clear: true, pic: tests('536', 9, false) },
    { say: 'Now the test for 3. Add the digits.', line: '5 + 3 + 6 = <b>14</b>' },
    { say: '3 does not go into 14. It is not a <b>multiple</b> of 3. One test says no, so 536 is not divisible by 6.' },
  ],
  x11: [
    { say: '11 × 43 means eleven 43s.', line: '<u>11 × 43</u>', pic: eleven },
    { say: '11 is 10 + 1. So take ten 43s, and one more 43.', line: '= <b><u>10 × 43</u> + 43</b>' },
    { say: '10 × 43 turns into 430.', line: '= <b>430</b> + 43' },
    { say: 'Write 430 and 43 under each other. The 3 and the 4 meet in the middle.', line: '430 + 43', clear: true, pic: columns(['4', '3', '0'], ['4', '3'], 4) },
    { say: 'Add the 4 and the 3 there. That is the sum of the two digits.', line: '4 + 3 = <b>7</b>' },
    { say: 'Nothing changes the 4 and the 3 on the outside. So the 7 goes between them.', line: '11 × 43 = <b>473</b>' },
    { say: 'Now 11 × 78. Add the two digits first.', line: '7 + 8 = <b>15</b>', clear: true, pic: columns(['7', '8', '0'], ['7', '8'], 7) },
    { say: '15 does not fit in one place. Keep the 5 in the middle, and carry the 1 to the 7 in front.' },
    { say: 'The 7 in front turns into 8.', line: '7 + 1 = <b>8</b>' },
    { say: 'The 8 at the end stays. So the answer is 858.', line: '11 × 78 = <b>858</b>' },
  ],
  x9: [
    { say: '9 × 47 means nine 47s. That is a lot to add up.', line: '<u>9</u> × 47', pic: many(range(9).map(i => [10 + 30 * i, i + 1]), 30, 47, '470', '423', '', 6) },
    { say: 'Times 10 is much easier. 9 is 1 less than 10, so 9 turns into (10 − 1). The ( ) keep 10 − 1 together.', line: '= <u><b>(10 − 1)</b> × 47</u>' },
    { say: 'So take ten 47s. That is one 47 too many. Take that one away.', line: '= <b><u>10 × 47</u> − 47</b>' },
    { say: '10 × 47 turns into 470.', line: '= <u><b>470</b> − 47</u>' },
    { say: '47 is 40 and 7. Take away the 40 first. 470 − 40 is 430.', line: '= <u><b>430</b> − 7</u>' },
    { say: 'Then take away the 7. 430 − 7 is 423. So nine 47s are 423.', line: '= <b>423</b>' },
  ],
  x99: [
    { say: '99 × 23 means ninety-nine 23s. That is a lot to add up.', line: '<u>99</u> × 23', pic: many([[10, 1], [60, 2], [110, 3], [210, 99]], 50, 23, '2,300', '2,277', say(185, 45, '…', 'big')) },
    { say: 'Times 100 is much easier. 99 is 1 less than 100, so 99 turns into (100 − 1).', line: '= <u><b>(100 − 1)</b> × 23</u>' },
    { say: 'So take a hundred 23s. That is one 23 too many. Take that one away.', line: '= <b><u>100 × 23</u> − 23</b>' },
    { say: '100 × 23 turns into 2,300.', line: '= <u><b>2,300</b> − 23</u>' },
    { say: '2,300 − 23 turns into 2,277. So ninety-nine 23s are 2,277.', line: '= <b>2,277</b>' },
  ],
  x25: [
    { say: '25 × 36 means thirty-six 25s. That is a lot to add up.', line: '<u>25</u> × 36',
      pic: pic(172, each(9, i => { const x = 14 + 33 * i, at = i ? S(3) : S(2); return each(4, r => cell(x, 24 + 29 * r, 28, 29, 'k0', '') + box(x, 24 + 29 * r, 28, 29, 'k1', at) + say(x + 14, 45 + 29 * r, 25)) + say(x + 14, 162, 100, 'sm t1', at) + say(x + 14, 15, i + 1, 'sm', S(4)); })) },
    { say: 'But four 25s make 100. So 25 turns into 100 ÷ 4.', line: '= <u><b>100 ÷ 4</b> × 36</u>' },
    { say: 'Every group of 4 is 100. So first find how many groups of 4 there are. That is 36 ÷ 4.', line: '= <b><u>36 ÷ 4</u> × 100</b>' },
    { say: '36 ÷ 4 turns into 9. There are 9 groups.', line: '= <u><b>9</b> × 100</u>' },
    { say: '9 groups of 100 make 900.', line: '= <b>900</b>' },
  ],
  fcomp: [
    { say: 'Which is bigger? You can’t just count the pieces, because they don’t have the same size.', line: `${F(3, 4)} or ${F(5, 7)}`,
      pic: pic(150, row(14, 4, 3, 3, 4, 'k1', '', S(1, 2)) + row(90, 7, 5, 5, 7, 'k2', '', S(1, 3)) + over(32, 34, 21, 28, '', S(3)) + over(32, 110, 20, 28, '', S(4)) + G(S(2), pieces(14, 4, 28) + pieces(90, 7, 28)) + line('M244 6V138', 'w0 dash', S(6))) },
    { say: 'Cut both bars into pieces of the same size. 4 × 7 is 28, so 28 pieces fit both bars.', line: '4 × 7 = <b>28</b>' },
    { say: 'Each of the 3 blue parts is cut into 7 pieces. So there are 3 × 7 blue pieces.', line: '3 × 7 = <b>21</b>' },
    { say: 'Each of the 5 orange parts is cut into 4 pieces. So there are 5 × 4 orange pieces.', line: '5 × 4 = <b>20</b>' },
    { say: 'Both bottoms are 28 now. A bottom that both fractions have is a <b>common denominator</b>.', line: `${F(21, 28)} or ${F(20, 28)}`, clear: true },
    { say: 'All the pieces have the same size now, so count them. 21 is more than 20. So ¾ is bigger.', line: `${F(3, 4)} &gt; ${F(5, 7)}` },
    { say: 'Here is the same math without the bars. Go up from the 7 to the 3 and multiply.', line: '3 × 7 = <b>21</b>', clear: true, pic: pic(150, crossUp()) },
    { say: 'Go up from the 4 to the 5 and multiply. This is called <b>cross-multiplying</b>.', line: '5 × 4 = <b>20</b>' },
    { say: '21 and 20 are the <b>products</b>. 21 is bigger, and it is above ¾. So ¾ is bigger.', line: `${F(3, 4)} &gt; ${F(5, 7)}` },
  ],
  eqfrac: [
    { say: `This bar has 3 equal parts. 2 of them are blue. That is ${f(2, 3)}.`, line: F('<u>2</u>', '<u>3</u>'),
      pic: pic(136, row(10, 3, 2, 2, 3) + bar(86, 6, 4, { x: 64, w: 240, h: 40, a: S(2) }) + over(32, 106, 4, 6, '', S(3)) + line('M224 4V132', 'w2 dash', S(4))) },
    { say: 'Cut every part into 2. Now there are 2 times as many parts, and 2 times as many blue ones.', line: `= ${F('<b><u>2 × 2</u></b>', '<b><u>3 × 2</u></b>')}` },
    { say: '2 × 2 turns into 4, and 3 × 2 turns into 6.', line: `= ${F('<b>4</b>', '<b>6</b>')}` },
    { say: `The blue part is as long as before. So ${f(2, 3)} and ${f(4, 6)} are the same amount. They are <b>equivalent</b>.` },
    { say: `Here is a problem. ${f(3, 5)} is how many twentieths?`, line: `${F(3, 5)} = ${F('?', 20)}`, clear: true,
      pic: pic(136, row(10, 5, 3, 3, 5) + row(86, 20, 0, '?', 20, 'k1', S(5, 6)) + row(86, 20, 12, 12, 20, 'k1', S(7))) },
    { say: 'Look at the bottoms first. 5 times what is 20? It is 4.', line: '5 × 4 = <b>20</b>' },
    { say: 'Do the same to the top. 3 × 4 turns into 12. So the ? is 12.', line: '3 × 4 = <b>12</b>' },
    { say: 'You can also divide. Join every 2 parts into 1. That divides the top and the bottom by 2.', line: `${F(6, 8)} = ${F('<u>6 ÷ 2</u>', '<u>8 ÷ 2</u>')}`, clear: true,
      pic: pic(136, row(10, 8, 6, 6, 8) + bar(86, 4, 3, { x: 64, w: 240, h: 40 }) + over(32, 106, 3, 4, '', S(9))) },
    { say: '6 ÷ 2 turns into 3, and 8 ÷ 2 turns into 4. It is still the same amount.', line: `${F(6, 8)} = ${F('<b>3</b>', '<b>4</b>')}` },
  ],
  mixed: [
    { say: `2${f(3, 4)} means 2 wholes and ${f(3, 4)} of another one.`, line: `<u>2${F(3, 4)}</u>`,
      pic: pic(136, each(2, i => { const x = 16 + 100 * i; return box(x, 10, 88, 64, 'k1') + bar(10, 4, 4, { x, w: 88, h: 64, a: S(2) }); }) + bar(10, 4, 3, { x: 216, w: 88, h: 64, k: 'k2' })
        + G(S(1, 2), say(60, 106, 1, 'big2 t1') + say(160, 106, 1, 'big2 t1')) + G(S(3), each(8, i => say(27 + 22 * (i % 4) + 100 * Math.floor(i / 4), 48, i + 1, 'sm'))) + total(16, 204, 82, '2 × 4', 't1', S(3, 3)) + total(16, 204, 82, 8, 't1', S(4, 4)) + total(216, 282, 82, 3, 't2', S(3, 4))
        + G(S(1, 2), over(260, 106, 3, 4, 't2')) + G(S(5), each(3, i => say(227 + 22 * i, 48, 9 + i, 'sm'))) + total(16, 282, 82, '11 parts', '', S(5))) },
    { say: `The bottom is 4. So cut the wholes into 4 parts too. Now every part is ${f(1, 4)}.` },
    { say: 'Count all the parts. The 2 wholes have 2 × 4 parts, and there are 3 more.', line: `= <b>${F('<u>2 × 4</u> + 3', 4)}</b>` },
    { say: '2 × 4 turns into 8.', line: `= ${F('<u><b>8</b> + 3</u>', 4)}` },
    { say: '8 + 3 turns into 11. Every part is still a fourth, so the bottom stays 4.', line: `= ${F('<b>11</b>', 4)}` },
  ],
  fsame: [
    { say: `This bar has 7 equal parts. 2 of them are blue. That is ${f(2, 7)} of the bar.`,
      pic: pic(150, bar(14, 7, 2, { x: 14, w: 245, h: 44 }) + G(S(2), each(3, i => box(84 + 35 * i, 14, 35, 44, 'k2'))) + G(S(1, 3), over(49, 98, 2, 7, 't1')) + G(S(2, 3), over(136.5, 98, 3, 7, 't2')) + over(288, 36, 5, 7, '', S(4)) + G(S(5), bar(92, 14, 5, { x: 14, w: 245, h: 44, k: 'mid' }) + over(288, 114, 5, 14) + slash(288, 114, 24))) },
    { say: `Add ${f(3, 7)}. That is 3 more parts of the same size. They are orange.`, line: `<u>${F(2, 7)} + ${F(3, 7)}</u>` },
    { say: 'Count the colored parts. There are 2 + 3. The parts did not change, so they are still sevenths.', line: `= <b>${F('<u>2 + 3</u>', 7)}</b>` },
    { say: '2 + 3 turns into 5. So 5 of the 7 parts are colored.', line: `= ${F('<b>5</b>', 7)}` },
    { say: `Don’t add the bottoms. That would make ${f(5, 14)}, and you can see that it is too small.` },
  ],
  xwhole: [
    { say: `What is ${f(3, 4)} of 20? The whole bar stands for 20.`, line: `${F(3, 4)} of 20`, pic: pic(136, share(4, 3, 20, 5, 15, 2)) },
    { say: 'Look at the bottom number. It is 4, so cut the 20 into 4 equal parts.' },
    { say: '20 ÷ 4 turns into 5. So each part is 5.', line: '20 ÷ 4 = <b>5</b>' },
    { say: 'Look at the top number. It is 3, so take 3 of the parts.' },
    { say: `5 × 3 turns into 15. So ${f(3, 4)} of 20 is 15.`, line: '5 × 3 = <b>15</b>' },
    { say: `Try ${f(2, 5)} of 30. The bottom is 5, so divide 30 into 5 parts. Each part is 6.`, line: '30 ÷ 5 = <b>6</b>', clear: true, pic: pic(136, share(5, 2, 30, 6, 12, 5)) },
    { say: `The top is 2, so take 2 parts. ${f(2, 5)} of 30 is 12.`, line: '6 × 2 = <b>12</b>' },
  ],
  right90: [
    { say: 'This arrow can turn. We measure how far it turns in <b>degrees</b>. The sign for degrees is °.',
      pic: pic(184, line('M160 96H262', 'w0 dash') + G(S(2, 2), arc(160, 96, 52, 0, 180, 'k1') + arc(160, 96, 52, 180, 359.9, 'k1') + say(160, 130, '360°', 'big')) + G(S(3, 3), arc(160, 96, 52, 0, 180, 'k1', '', true) + say(160, 82, '180°', 'big')) + G(S(4, 4), arc(160, 96, 52, 0, 90, 'k1', '', true) + line('M160 80h16v16', 'w0') + say(226, 52, '90°', 'big'))
        + G('transform="translate(160 96)"', G(M({ 1: 'none', 2: 'rotate(-360deg)', 3: 'rotate(-540deg)', 4: 'rotate(-450deg)' }), line('M0 0H88m-12 -9l12 9l-12 9', 'w1 w9', S(1, 4)))) + G(S(5), each(4, i => { const [x, y] = polar(160, 96, 44, 45 + 90 * i); return arc(160, 96, 78, 90 * i, 90 * i + 90, i % 2 ? 'k0' : 'k1', '', true) + say(x, y + 9, i + 1, 'big'); }))) },
    { say: 'Turn it all the way around, back to the start. That is a <b>full turn</b>. It is 360°.', line: 'full turn = 360°' },
    { say: 'Turn it only half of the way. Now it makes a straight line with the start. Half of 360 is 180.', line: '360 ÷ 2 = <b>180°</b>' },
    { say: 'Half of that is a square corner, like the corner of a book. It is called a <b>right angle</b>.', line: '180 ÷ 2 = <b>90°</b>' },
    { say: 'How many right angles make a full turn? Count them. There are 4.', line: '4 × 90 = <b>360°</b>' },
    { say: 'Now split a right angle in two. One part is 35°. How big is the other part?', line: '35° and ?', clear: true, pic: pic(184, corner([96, 164])) },
    { say: 'Both parts together are still 90°. So take 35 away from 90.', line: '90 − 35 = <b>55°</b>' },
  ],
  kilo: [
    { say: 'You measure length in meters and weight in grams. Both words can start with <b>kilo</b>.',
      pic: pic(130, [['meter', 'meters', 6, 78], ['gram', 'grams', 172, 70]].map(([one, many, x, w], i) => cell(+x, 12, 58, 40, 'k1', 'kilo') + cell(+x + 58, 12, +w, 40, 'k0', one) + G(S(2 + i), line(`M${+x + 29} 58v20m-6 -7l6 7l6 -7M${+x + 58 + +w / 2} 58v20m-6 -7l6 7l6 -7`, 'w0') + cell(+x, 84, 58, 40, 'k1', '1,000') + cell(+x + 58, 84, +w, 40, 'k0', many))).join('')) },
    { say: 'Kilo means 1,000. So a kilometer is 1,000 meters. You can walk that far in about 12 minutes.' },
    { say: 'And a kilogram is 1,000 grams. A pineapple weighs about 1 kilogram.' },
    { say: 'How many meters are in 3 kilometers?', line: '3 <u>kilo</u>meters', clear: true, pic: pic(130, thousands(3, 'kilometer', 'meters', 4)) },
    { say: 'Every kilometer is 1,000 meters. So “kilo” turns into “× 1,000”.', line: '= <u>3 <b>× 1,000</b></u> meters' },
    { say: '3 × 1,000 turns into 3,000.', line: '= <b>3,000</b> meters' },
    { say: 'Grams work the same way. How many grams are in 2 kilograms?', line: '2 <u>kilo</u>grams', clear: true, pic: pic(130, thousands(2, 'kilogram', 'grams', 7)) },
    { say: '“Kilo” turns into “× 1,000” again.', line: '= <u>2 <b>× 1,000</b></u> grams' },
    { say: '2 × 1,000 turns into 2,000.', line: '= <b>2,000</b> grams' },
  ],
  pounds: [
    { say: 'An <b>ounce</b> says how heavy something is. One slice of bread weighs about 1 ounce.',
      pic: pic(150, loaf(28, 34, 15.5, 62, 1) + say(28, 118, '1 ounce', 'st t1', S(1, 1)) + total(28, 276, 104, '16 ounces', '', S(2))) },
    { say: 'This loaf has 16 slices, so it weighs 16 ounces. That is 1 <b>pound</b>.', line: '1 pound = 16 ounces' },
    { say: 'How many ounces are in 3 pounds?', line: '3 <u>pounds</u>', clear: true, pic: pic(150, each(3, i => loaf(14 + 102 * i, 34, 5.5, 62, 0) + say(58 + 102 * i, 22, '1 pound', 'sm') + total(14 + 102 * i, 102 + 102 * i, 104, 16, 't1', S(4, 4))) + total(14, 306, 104, '48 ounces', 't1', S(5))) },
    { say: 'Every pound is 16 ounces. So “pounds” turns into “× 16 ounces”.', line: '= <u>3 <b>× 16</b></u> <b>ounces</b>' },
    { say: '3 × 16 turns into 48.', line: '= <b>48</b> ounces' },
    { say: 'A <b>quart</b> says how much fits into something. One quart of milk fills 4 cups.', line: '1 quart = 4 cups', clear: true,
      pic: pic(150, carton(20, 22, 116) + each(4, i => cup(142 + 42 * i, 92)) + say(222, 82, '4 cups', 't1')) },
    { say: 'How many cups are in 3 quarts? Every quart is 4 cups, so it is 3 × 4.', line: '3 × 4 = <b>12</b> cups', clear: true, pic: pic(150, each(3, i => carton(18 + 104 * i, 8, 88, 64) + each(4, j => cup(5 + 104 * i + 24 * j, 112, .56)))) },
  ],
  fadd: [
    { say: 'Add the blue part and the orange part. They have different sizes, so you can’t say “2 parts”.', line: `${F(1, 3)} + ${F(1, 4)}`,
      pic: pic(178, row(10, 3, 1, 1, 3, 'k1', '', S(1, 2)) + row(66, 4, 1, 1, 4, 'k2', '', S(1, 3)) + G(S(2), pieces(10, 3, 12) + pieces(66, 4, 12)) + over(32, 30, 4, 12, '', S(3)) + over(32, 86, 3, 12, '', S(4))
        + G(S(6), bar(130, 12, 0, { x: 64, w: 240, h: 40 }) + G(M({ 5: 'translateY(-120px)', 6: 'none' }), bar(130, 4, 4, { x: 64, w: 80, h: 40 })) + G(M({ 5: 'translate(-80px,-64px)', 6: 'none' }), bar(130, 3, 3, { x: 144, w: 60, h: 40, k: 'k2' }))) + over(32, 150, 7, 12, '', S(7))) },
    { say: 'Cut both bars into pieces of the same size. 3 × 4 is 12, so 12 pieces fit both bars.', line: '3 × 4 = <b>12</b>' },
    { say: 'In the first bar, every part is cut into 4. So multiply the top and the bottom by 4.', line: `${F(1, 3)} = ${F('1 × 4', '3 × 4')} = <b>${F(4, 12)}</b>` },
    { say: 'In the second bar, every part is cut into 3. So multiply the top and the bottom by 3.', line: `${F(1, 4)} = ${F('1 × 3', '4 × 3')} = <b>${F(3, 12)}</b>` },
    { say: 'Both bottoms are 12 now. That is a <b>common denominator</b>. All the pieces have the same size.', line: `<u>${F(4, 12)} + ${F(3, 12)}</u>`, clear: true },
    { say: 'So you can put them together. Add only the tops: 4 + 3.', line: `= <b>${F('<u>4 + 3</u>', 12)}</b>` },
    { say: '4 + 3 turns into 7. The size of the pieces did not change, so the bottom stays 12.', line: `= ${F('<b>7</b>', 12)}` },
  ],
  vprism: [
    { say: '<b>Volume</b> is how many little cubes fit inside. This box is 4 long, 3 wide and 5 tall.', pic: pic(188, boxOf(4, 3, 5)) },
    { say: 'Cover the bottom with cubes first. It is 4 long and 3 wide.', line: '4 × 3 = <b>12</b>' },
    { say: 'That is one layer. Put another layer of 12 on top.', line: '12 + 12 = <b>24</b>' },
    { say: 'Keep going to the top. The box is 5 tall, so 5 layers of 12 fit in.', line: '12 × 5 = <b>60</b>' },
    { say: 'You can do it all at once. Multiply the length, the width and the height.', line: '4 × 3 × 5 = <b>60</b>', clear: true },
    { say: 'A <b>prism</b> stays the same all the way up. A box is a prism, and this shape is one too.', clear: true, pic: pic(188, wedge(7)) },
    { say: 'The bottom is called the <b>base</b>. Here it is a triangle with an area of 24.', line: 'area of the base = 24' },
    { say: 'An area of 24 is 24 little squares. So a layer that is 1 tall holds as much as 24 cubes.' },
    { say: 'The height is 6, so 6 layers fit in. Multiply the area of the base by the height.', line: '24 × 6 = <b>144</b>' },
  ],
  fmul: [
    { say: `Between fractions, × means “of”. So this is ${f(2, 3)} <b>of</b> ${f(4, 5)}.`, line: `<u>${F(2, 3)} × ${F(4, 5)}</u>`,
      pic: pic(184, box(96, 28, 150, 150, 'k0') + G(S(2), bar(28, 5, 4, { x: 96, w: 150, h: 150 }) + above(96, 216, 23, '4 of 5')) + G(S(3), box(96, 28, 120, 100, 'k1 hi') + line(each(4, i => `M${126 + 30 * i} 28v150`) + 'M96 78h150M96 128h150', 'thin2') + line('M90 28h-7v100h7', 'w0') + say(76, 84, '2 of 3', 'end')) + G(S(5), each(8, i => say(111 + 30 * (i % 4), 60 + 50 * Math.floor(i / 4), i + 1))) + G(S(6), each(7, i => say(i < 2 ? 231 : 111 + 30 * (i - 2), i < 2 ? 60 + 50 * i : 160, 9 + i)))) },
    { say: `Start with ${f(4, 5)}. Cut a square into 5 equal parts and color 4 of them.` },
    { say: `Now take ${f(2, 3)} of the blue part. Cut it the other way into 3 rows, and take 2 rows.` },
    { say: 'The dark part is 2 rows of 4 pieces. The whole square is 3 rows of 5 pieces.', line: `= <b>${F('<u>2 × 4</u>', '3 × 5')}</b>` },
    { say: '2 × 4 turns into 8. That is how many pieces are dark.', line: `= ${F('<b>8</b>', '<u>3 × 5</u>')}` },
    { say: '3 × 5 turns into 15. That is how many pieces the whole square has.', line: `= ${F(8, '<b>15</b>')}` },
  ],
  fisdiv: [
    { say: '4 people share 3 sandwiches equally. How much does each person get?', line: '<u>3 ÷ 4</u>', pic: pic(176, shareOut(3, 4, 72, 1)) },
    { say: `There are 4 people. So cut every sandwich into 4 equal parts. One part is ${f(1, 4)}.` },
    { say: 'One person gets 1 part of every sandwich. That is 3 parts.' },
    { say: `3 parts, and each one is a fourth. So 3 ÷ 4 turns into ${f(3, 4)}.`, line: `= <b>${F(3, 4)}</b>` },
    { say: 'So the line in a fraction means ÷. You share the top. The bottom says how many people share it.' },
    { say: 'It works with more sandwiches too. 3 people share 5. Cut each one into 3 parts.', line: '<u>5 ÷ 3</u>', clear: true, pic: pic(176, shareOut(5, 3, 54, 6)) },
    { say: `Each person gets 5 parts, and each part is ${f(1, 3)}. So 5 ÷ 3 turns into ${f(5, 3)}.`, line: `= <b><u>${F(5, 3)}</u></b>` },
    { say: `3 of the parts make 1 whole sandwich, and 2 parts are left. So it is the same as 1${f(2, 3)}.`, line: `= <b>1${F(2, 3)}</b>` },
  ],
  pow10: [
    { say: 'Every place is worth 10 times the place to its right. In 4.27, the 4 is worth 4 ones.', line: '4.27', pic: pic(176, places()) },
    { say: 'Multiply by 10. Every digit is now worth 10 times as much, so it moves 1 place to the left.', line: '4.27 × 10 = <b>42.7</b>', clear: true },
    { say: 'Multiply by 10 again. The digits move 1 more place.', line: '42.7 × 10 = <b>427</b>' },
    { say: 'Now look at the point. It was behind the 4. Each × 10 moved it 1 place to the right.', pic: pic(176, jumps('427', 109, 1, 2, 4)) },
    { say: '× 100 is × 10 two times, so the point moves 2 places. That is 1 place for each zero.', line: '4.27 × 100 = <b>427</b>', clear: true },
    { say: '1,000 has 3 zeros. So move the point 3 places to the right. Put 0 in the empty places.', line: '8.6 × 1,000 = <b>8,600</b>', clear: true, pic: pic(176, jumps('8600', 92, 1, 3, 6, [2, 3])) },
    { say: '÷ 10 undoes × 10. So the point moves the other way: 1 place to the left.', line: '42.7 ÷ 10 = <b>4.27</b>', clear: true, pic: pic(176, jumps('427', 109, 2, -1, 7)) },
    { say: 'You see no point in 38. But 38 is the same as 38.0, so its point is at the end.', line: '38 = <b>38.0</b>', clear: true, pic: pic(176, jumps('0038', 92, 4, -3, 9, [0, 1])) },
    { say: 'For ÷ 1,000, move the point 3 places to the left. Put 0 in the empty places.', line: '38 ÷ 1,000 = <b>0.038</b>', clear: true },
  ],
  decmul: [
    { say: 'This square is 1 whole. It has 10 columns, and 4 of them are blue. That is 0.4.',
      pic: pic(180, box(90, 26, 150, 150, 'k0') + box(90, 26, 60, 150, 'k1') + box(90, 26, 60, 45, 'k1 hi', S(2)) + line(each(9, i => `M${105 + 15 * i} 26v150`), 'thin2') + above(90, 150, 22, '0.4') + G(S(2), line(each(9, i => `M90 ${41 + 15 * i}h150`), 'thin2') + line('M84 26h-7v45h7', 'w0') + say(54, 55, '0.3'))) },
    { say: '0.3 × 0.4 means 0.3 of 0.4. Cut the square into 10 rows too, and take 3 rows of the blue part.', line: '0.3 × 0.4' },
    { say: 'Count the dark squares. They are 3 rows of 4.', line: '3 × 4 = <b>12</b>' },
    { say: 'The whole has 100 little squares. So each one is a <b>hundredth</b>. 12 of them are 0.12.', line: '0.3 × 0.4 = <b>0.12</b>' },
    { say: 'Digits after the point are <b>decimal places</b>. 0.3 has 1 and 0.4 has 1.', clear: true, pic: pic(180, placesOf([['0.', '3'], ['0.', '4'], ['0.', '12']], ['1 place', '1 place', '2 places'], [5, 5, 6])) },
    { say: 'The answer 0.12 has 2. It gets the places of both numbers.', line: '1 + 1 = <b>2</b> places' },
    { say: 'Now do 0.3 × 0.04. First multiply without the points.', line: '3 × 4 = <b>12</b>', clear: true, pic: pic(180, placesOf([['0.', '3'], ['0.', '04'], ['', '']], ['1 place', '2 places', ''], [10, 10]) + G(S(8, 9), say(176, 44, '= 3 ÷ 10', 'st') + say(176, 94, '= 4 ÷ 100', 'st'))) },
    { say: 'But 0.3 is 3 ÷ 10, and 0.04 is 4 ÷ 100.' },
    { say: 'You only did 3 × 4. So the 12 still has to be divided by 10 and by 100.', line: '12 ÷ 10 ÷ 100' },
    { say: 'That moves the point 1 place and then 2 places. So count the decimal places of both numbers.', line: '1 + 2 = <b>3</b> places' },
    { say: 'The answer needs 3 places. Start behind the 12. Jump 3 places left, and put 0 in the gap.', line: '0.3 × 0.04 = <b>0.012</b>', pic: pic(180, jumps('0012', 92, 4, -3, 11, [0, 1])) },
  ],
  xy: [
    { say: 'This grid has two number lines. The line across is called <i>x</i>. The line up is called <i>y</i>.', pic: pic(196, plane()) },
    { say: 'Where is the point (3, 5)? Always start in the corner, at (0, 0).', line: `(${blue(3)}, ${orange(5)})` },
    { say: 'The first number is <i>x</i>. It says how far to go across. Go 3 to the right.', line: `${blue('<i>x</i> = 3')}: go across` },
    { say: 'The second number is <i>y</i>. It says how far to go up. Go up 5.', line: `${orange('<i>y</i> = 5')}: go up` },
    { say: 'The two numbers are called <b>coordinates</b>. 3 is the <i>x</i>-coordinate, and 5 is the <i>y</i>-coordinate.' },
    { say: 'The order matters. (5, 3) is 5 across and 3 up. That is a different point.', line: `(${blue(5)}, ${orange(3)})`, clear: true },
    { say: 'Now name a point. Go 2 right and 6 up. Across comes first, so this is (2, 6).', line: `2 right, 6 up: (${blue(2)}, ${orange(6)})`, clear: true },
    { say: 'What is its <i>y</i>-coordinate? The <i>y</i> is how far up, so it is 6.', line: orange('<i>y</i> = 6') },
  ],
};

// Cuts a bar with n parts into more of them.
function pieces(y: number, n: number, all: number) { return line(each(all - 1, i => (i + 1) % (all / n) ? `M${px(64 + 240 * (i + 1) / all)} ${y}v40` : ''), 'thin'); }
// Two fractions, and the two ways up from a bottom to the other top. What comes out goes above the top.
function crossUp() {
  const f = (cx: number, top: number, bottom: number, a: string, b: string) => say(cx, 80, top, `huge ${a}`) + line(`M${cx - 22} 92h44`, 'w0') + say(cx, 130, bottom, `huge ${b}`);
  return f(90, 3, 4, 't1', 't2') + f(230, 5, 7, 't2', 't1') + line('M204 112L122 78m13 -3l-13 3l7 11', 'w1', S(7)) + line('M116 112L198 78m-13 -3l13 3l-7 11', 'w2', S(8)) + say(90, 34, 21, 'big t1', S(7)) + say(230, 34, 20, 'big t2', S(8)) + box(62, 4, 56, 42, 'none ring1', `rx="9" ${S(9)}`);
}
// A bar of `all` that is cut into n parts, some of them taken. It is cut at the step `at`, and then the walk goes on.
function share(n: number, on: number, all: number, part: number, taken: number, at: number) {
  const w = 280 / n, cut = at === 2 ? at : 6, known = cut === 2 ? 3 : 6, take = cut === 2 ? 4 : 7, done = cut === 2 ? 5 : 7;
  return above(20, 300, 38, all) + (at === 2 ? bar(44, 1, 0, { h: 50, a: S(1, 1) }) : '') + bar(44, n, 0, { h: 50, a: at === 2 ? S(cut) : '' }) + bar(44, n, on, { h: 50, a: S(take) }) + G(S(known), each(n, i => say(20 + w * (i + .5), 76, part))) + total(20, 20 + w * on, 101, taken, 't1', S(done));
}
// A right angle at p that is split into 35° and 55°.
function corner(p: Point) {
  const part = (from: number, to: number, k: string, s: string, a = '') => { const [x, y] = polar(...p, 88, (from + to) / 2); return G(a, arc(...p, 62, from, to, k, '', true) + say(x, y + 7, s)); };
  return part(0, 35, 'k1', '35°') + part(35, 90, 'k2', '?', S(6, 6)) + part(35, 90, 'k2', '55°', S(7)) + line(`M${p[0]} 12V${p[1]}H250`, 'w0 w9') + line(`M${p.join(' ')}L${polar(...p, 148, 35).map(px).join(' ')}`, 'w0');
}
// Kilometers or kilograms next to each other, and what each of them is.
function thousands(n: number, one: string, many: string, at: number) {
  const x = 162 - 50 * n;
  return each(n, i => cell(x + 100 * i, 16, 96, 40, 'k1', `<tspan class="sm">1 ${one}</tspan>`) + say(x + 48 + 100 * i, 78, '1,000', '', S(at + 1))) + total(x, x + 100 * n - 4, 86, `${n},000 ${many}`, 't1', S(at + 2));
}
// A loaf of bread with 16 slices. At the step `first`, only one slice is blue.
function loaf(x: number, y: number, w: number, h: number, first: number) { return each(16, i => box(x + w * i, y, w, h, 'k1', 'rx="3"') + (first && i ? box(x + w * i, y, w, h, 'k0', `rx="3" ${S(first, first)}`) : '')); }
// A quart of milk, and a cup.
function carton(x: number, y: number, h: number, w = 72) { return shape([[x, y + 24], [x + w / 2, y], [x + w, y + 24], [x + w, y + h], [x, y + h]], 'k1') + line(`M${x} ${y + 24}h${w}`, 'w0 thin2') + say(x + w / 2, y + h / 2 + 18, '1 quart', w < 70 ? 'sm' : ''); }
function cup(x: number, y: number, u = 1) { return shape([[x, y], [x + 34 * u, y], [x + 29 * u, y + 46 * u], [x + 5 * u, y + 46 * u]], 'k2'); }
// A box that fills up with layers of small cubes.
function boxOf(w: number, d: number, h: number, u = 25, x0 = 84, y0 = 162) {
  const dx = .5 * u, dy = .34 * u, W = w * u, D: Point = [d * dx, d * dy], H = h * u;
  const layer = (i: number) => { const y = y0 - u * i; return box(x0, y - u, W, u, 'k1') + shape([[x0, y - u], [x0 + D[0], y - u - D[1]], [x0 + W + D[0], y - u - D[1]], [x0 + W, y - u]], 'k1') + shape([[x0 + W, y], [x0 + W, y - u], [x0 + W + D[0], y - u - D[1]], [x0 + W + D[0], y - D[1]]], 'k1 hi')
    + line(each(w - 1, k => `M${x0 + u * (k + 1)} ${y}v${-u}l${px(D[0])} ${px(-D[1])}`) + each(d - 1, k => `M${px(x0 + dx * (k + 1))} ${px(y - u - dy * (k + 1))}h${W}v${u}`), 'thin2'); };
  return line(`M${x0} ${y0}l${D[0]} ${-D[1]}h${W}M${x0 + D[0]} ${y0 - D[1]}v${-H}`, 'dash thin2') + each(h, i => G(S(Math.min(i + 2, 4)), layer(i))) + line(`M${x0} ${y0}v${-H}h${W}v${H}ZM${x0} ${y0 - H}l${D[0]} ${-D[1]}h${W}v${H}l${-D[0]} ${D[1]}M${x0 + W} ${y0 - H}l${D[0]} ${-D[1]}`, 'w0')
    + say(x0 + W / 2, y0 + 21, w) + say(x0 - 16, y0 - H / 2 + 6, h) + say(x0 + W + D[0] / 2 + 14, y0 - D[1] / 2 + 12, d) + ['1 layer', '2 layers', '5 layers'].map((t, i) => say(x0 + W + D[0] + 14, y0 - 40 - [0, 25, 100][i], t, 'st t1', S(2 + i, i < 2 ? 2 + i : undefined))).join('');
}
// A prism on a triangle of 8 by 6, so its base is 24. It is 6 tall.
function wedge(first: number, u = 16, x0 = 86, y0 = 160) {
  const tri = (y: number, k: string, a = '') => shape([[x0, y], [x0 + 8 * u, y], [x0 + 3 * u, y - 6 * .34 * u]], k, a), layer = (i: number) => box(x0, y0 - u * (i + 1), 8 * u, u, 'k1') + tri(y0 - u * (i + 1), 'k1 hi');
  return line(`M${x0} ${y0}l${3 * u} ${px(-6 * .34 * u)}L${x0 + 8 * u} ${y0}`, 'dash thin2') + tri(y0, 'k2', S(first)) + say(x0 + 3.7 * u, y0 - 6, 24, 't2 sm', S(first)) + line(`M${x0 + 3 * u} ${px(y0 - 6 * .34 * u)}v${-6 * u}`, 'dash thin2') + G(S(first + 1), layer(0)) + G(S(first + 2), each(6, layer)) + line(`M${x0} ${y0}v${-6 * u}h${8 * u}v${6 * u}ZM${x0} ${y0 - 6 * u}l${3 * u} ${px(-6 * .34 * u)}L${x0 + 8 * u} ${y0 - 6 * u}`, 'w0')
    + say(x0 - 16, y0 - 3 * u + 6, 6) + say(x0 + 8 * u + 14, y0 - 2, '1 layer: 24', 'st t1', S(first + 1, first + 1)) + say(x0 + 8 * u + 14, y0 - 3 * u + 6, '6 layers', 'st t1', S(first + 2));
}
// n sandwiches for some people. They are cut, and then one person gets one part of each.
function shareOut(n: number, people: number, w: number, first: number) {
  const gap = n > 3 ? 10 : 28, x = (i: number) => 160 - (n * w + (n - 1) * gap) / 2 + i * (w + gap), part = w / people, two = n > people, cut = two ? first : first + 1, give = cut + 1, y2 = 168 - w, x2 = two ? 112 : 124;
  const to = (i: number) => x2 + part * i + (two && i >= people ? 12 : 0);
  return each(n, i => (two ? '' : box(x(i), 6, w, w, 'k0', S(first, first))) + G(S(cut), each(people - 1, k => box(x(i) + part * (k + 1), 6, part, w, 'k0')) + box(x(i), 6, part, w, 'k0', S(cut, give - 1)) + box(x(i), 6, part, w, 'gone', S(give))))
    + G(S(give), each(two ? 2 : 1, k => box(x2 + k * (w + 12), y2, w, w, 'gone')) + each(n, i => G(M({ [give - 1]: `translate(${px(x(i) - to(i))}px,${6 - y2}px)`, [give]: 'none' }), box(to(i), y2, part, w, 'k1 hi'))) + say(20, y2 + w / 2 + 6, '1 person', 'st'))
    + (two ? over(274, y2 + w / 2, 5, 3, 't1', S(give, give)) + G(S(give + 1), say(x2 + w / 2, y2 - 8, 1, 't1') + say(x2 + 12 + w * 4 / 3, y2 - 8, '2 of 3', 't1') + say(258, y2 + w / 2 + 7, 1, 'big2 t1') + over(281, y2 + w / 2, 2, 3, 't1')) : over(232, y2 + w / 2, n, people, 't1', S(give + 1)));
}
// 4.27 in its places, then times 10, and times 10 again.
function places() {
  const cx = (c: number) => 74 + 52 * c, y = (r: number) => 66 + 46 * r;
  return ['100', '10', '1', '0.1', '0.01'].map((s, c) => say(cx(c), 20, s, 'sm mute')).join('') + line('M46 30H308', 'w0') + line(each(4, c => `M${cx(c) + 26} 6V168`), 'thin')
    + each(3, r => G(S(r + 1), (r ? say(4, y(r) - 2, '× 10', 'st sm') : '') + G(r ? M({ [r]: 'translate(52px,-46px)', [r + 1]: 'none' }) : '', ['4', '2', '7'].map((d, i) => say(cx(2 - r + i), y(r), d, i ? 'big' : 'big t1')).join('')) + (r < 2 ? dot(cx(2) + 26, y(r) - 2, 'ink', 4.5) : '')));
}
// The point of a number jumps over its digits. from: how many digits are before it. zeros: the places that were empty.
function jumps(digits: string, x0: number, from: number, by: number, step: number, zeros: number[] = []) {
  const d = Math.sign(by), at = (n: number) => x0 + 34 * n - 17;
  return [...digits].map((s, i) => say(x0 + 34 * i, 86, s, zeros.includes(i) ? 'huge t2' : 'huge', zeros.includes(i) ? S(step) : '')).join('') + dot(at(from), 86, 'dot1', 5, M({ [step - 1]: 'none', [step]: `translateX(${34 * by}px)` })) + G(S(step), each(Math.abs(by), i => hop(at(from + d * i), at(from + d * (i + 1)), 104, -14, 'w1') + say((at(from + d * i) + at(from + d * (i + 1))) / 2, 142, i + 1, 'sm t1')));
}
// Numbers under each other. What comes after the point is orange, and next to it is how many digits that are.
function placesOf(rows: string[][], notes: string[], steps: number[]) {
  return rows.map(([a, b], i) => { const y = 48 + 50 * i + (i > 1 ? 14 : 0); return say(62, y, `${a}<tspan class="t2">${b}</tspan>`, 'huge st') + say(176, y - 4, notes[i], 'st t2', S(steps[i])); }).join('') + (rows[2][0] ? line('M50 118H290', 'w0') : '') + say(38, 98, '×', 'big');
}
// The grid, with the way to each point.
function plane(u = 24, x0 = 92, y0 = 170) {
  const X = (n: number) => x0 + u * n, Y = (n: number) => y0 - u * n;
  const way = (a: number, b: number, from: number, to?: number, up = from) => line(`M${X(0)} ${Y(0)}H${X(a)}`, 'w1 w9', S(from, to)) + line(`M${X(a)} ${Y(0)}V${Y(b)}`, 'w2 w9', S(up, to));
  const point = (a: number, b: number, at: string, k = '') => G(at, dot(X(a), Y(b), k ? 'dot0' : 'ink', 7.5) + say(X(a) + 13, Y(b) + 6, `(${a}, ${b})`, `st halo ${k}`));
  return grid(x0, Y(6), 6, 6, u, 'none') + line(`M${x0} 14V${y0}H${X(6) + 12}`, 'w0') + each(6, i => say(X(i + 1), y0 + 19, i + 1, 'sm') + say(x0 - 13, Y(i + 1) + 6, i + 1, 'sm')) + say(x0 - 13, y0 + 19, 0, 'sm') + say(X(6) + 24, y0 + 6, 'x', 'v t1') + say(x0 + 14, 15, 'y', 'v t2')
    + way(3, 5, 3, 5, 4) + way(5, 3, 6, 6) + way(2, 6, 7) + G(S(2, 4), G(M({ 2: 'none', 3: `translateX(${3 * u}px)`, 4: `translate(${3 * u}px,${-5 * u}px)` }), dot(X(0), Y(0), 'ink', 7.5))) + point(3, 5, S(5, 5)) + point(3, 5, S(6, 6), 'mute') + point(5, 3, S(6, 6)) + point(2, 6, S(7));
}
