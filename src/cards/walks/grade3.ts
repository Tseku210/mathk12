import { G, bar, box, dot, each, grid, hop, line, nline, over, polar, px, say } from '../draw';
import { F } from '../helpers';
import { M, S, pic } from '../walk';
import type { Stop } from '../types';

// 1,000 − 368 in columns. The middle of each column.
const COL = [43, 121, 199, 277], cell = (i: number, n: string, a: string) => say(COL[i], 80, n, 'big', a);
const trade = (i: number, step: number) => box(COL[i] - 32, 50, 64, 42, 'k2', `rx="8" ${S(step)}`) + hop(COL[i - 1] + 14, COL[i] - 14, 44, 9, 'w2', S(step, step));

// A number taken from 1,000, after the trading. at: the step that brings each digit of the answer.
const from = (top: string[], away: string, left: string, at: number[] = []) => pic(176, ['hundreds', 'tens', 'ones'].map((s, i) => say(COL[i + 1], 15, s, 'sm mute') + box(COL[i + 1] - 32, 50, 64, 42, top[i] === '0' ? 'k0' : 'k2', 'rx="8"') + cell(i + 1, top[i], '') + say(COL[i + 1], 166, left[i], 'big t1', at.length ? S(at[i]) : '')).join('') + ['−', ...away].map((s, i) => say(COL[i], 124, s, 'big')).join('') + line('M11 134H309', 'w0'));

// A bag with a number of candies in it, and the empty place it leaves.
const BAG = 'q14 8 28 0l-4 14q34 14 30 52q-2 14 -16 14h-48q-14 0 -16 -14q-4 -38 30 -52z';
const bag = (cx: number, n: number, first: number, last: number) => line(`M${cx - 14} 18${BAG}`, 'gone', S(last + 1)) + G(S(first, last), line(`M${cx - 14} 18${BAG}`, 'k1') + line(`M${cx - 11} 32h22`, 'w1') + say(cx, 78, n, 'big'));

// One of four 7s that move together. at: how far to the right it is, from each step on.
const seven = (x: number, at: Record<number, number>) => G(M(Object.fromEntries(Object.entries(at).map(([step, dx]) => [step, `translateX(${dx}px)`]))), box(x, 38, 66, 50, 'k1') + say(x + 33, 71, '7', 'big'));

// Three numbers with a jump from each one to the next. A number shows from its step on.
const jumps = (all: [n: number, step: number][], word: string, below = '') => pic(124, all.map(([n, step], i) => box(20 + 108 * i, 46, 64, 50, 'k0', 'rx="9"') + G(S(step), box(20 + 108 * i, 46, 64, 50, 'k1', 'rx="9"') + say(52 + 108 * i, 80, n, 'big'))
  + (i ? hop(62 + 108 * (i - 1), 42 + 108 * i, 40, 9) + say(106 + 108 * (i - 1), 20, word, 't1') : '')).join('') + below);

// 9 × 1 to 9 × 7, with the tens and the ones in columns. row, tens, ones: the steps at which they show.
const nines = (n: number, row: number, tens = row, ones = tens) => { const y = 22 + 24 * (n - 1); return G(S(row), say(20, y + 18, '9') + say(38, y + 18, '×') + say(58, y + 18, n) + box(116, y, 44, 24, 'k1') + box(160, y, 44, 24, 'k2') + say(138, y + 18, n - 1, '', S(tens)) + say(182, y + 18, 10 - n, '', S(ones)))
  + (n > 1 && n < 7 ? G(S(4, 4), say(94, y + 5, '+ 1', 'sm t1') + say(228, y + 5, '− 1', 'sm t2')) : '') + (n < 7 ? say(218, y + 18, `${n - 1} + ${10 - n} = 9`, 'sm st', S(5, 5)) : ''); };

// A times 9 that is not in the picture above: its two digits come in at a step each.
const twoDigits = (sum: string, tens: number, ones: number, first: number) => pic(124, say(66, 77, sum, 'big') + [[tens, 'tens', 'k1', first], [ones, 'ones', 'k2', first + 1]].map(([n, word, k, step], i) => box(134 + 68 * i, 38, 60, 60, 'k0', 'rx="8"') + G(S(+step), box(134 + 68 * i, 38, 60, 60, `${k}`, 'rx="8"') + say(164 + 68 * i, 79, n, 'huge')) + say(164 + 68 * i, 24, word, 'sm mute')).join(''));

/** A rectangle of p by q squares, u wide. The first row shows at one step, and all the rows at the next. */
const filled = (p: number, q: number, u: number, row: number) => { const x = 160 - p * u / 2; return pic(168, say(160, 18, p) + say(x - 18, 34 + q * u / 2, q) + box(x, 28, p * u, q * u, 'k0') + grid(x, 28, p, 1, u, 'k1', S(row, row)) + grid(x, 28, p, q, u, 'k1', S(row + 1))); };

/** A rectangle to walk around. Its four sides are drawn at these steps. */
function around(x: number, y: number, w: number, h: number, long: number, short: number, at: number[]) {
  const sides = [`M${x} ${y}h${w}`, `M${x + w} ${y}v${h}`, `M${x + w} ${y + h}h${-w}`, `M${x} ${y + h}v${-h}`], spots = [[x + w / 2, y - 10], [x + w + 18, y + h / 2 + 7], [x + w / 2, y + h + 24], [x - 18, y + h / 2 + 7]];
  return box(x, y, w, h, 'k0') + sides.map((d, i) => line(d, `w${i < 2 ? 1 : 2} w9`, S(at[i])) + (i < 2 && at[i] > 1 ? say(spots[i][0], spots[i][1], i ? short : long, '', S(1, at[i] - 1)) : '') + say(spots[i][0], spots[i][1], i % 2 ? short : long, i < 2 ? 't1' : 't2', S(at[i]))).join('');
}

// Two bars of the same size, for comparing two fractions.
const BARS = { x: 80, w: 220, h: 44 };
const names = (top: number, a: number, b: number) => over(44, 36, top, a) + over(44, 110, top, b);

// A clock without hands.
const CX = 98, CY = 95, hand = (d: string, k: string, at: Record<number, string>, a: string) => G(`transform="translate(${CX} ${CY})"`, G(a, G(M(at), line(d, k)) + dot(0, 0, 'ink', 5)));
const clock = line(each(60, i => { const [[x1, y1], [x2, y2]] = [i % 5 ? 66 : 62, 71].map(r => polar(CX, CY, r, 6 * i)); return `M${px(x1)} ${px(y1)}L${px(x2)} ${px(y2)}`; }), 'thin2') + each(12, i => { const [x, y] = polar(CX, CY, 83, 60 - 30 * i); return say(x, y + 5.5, i + 1, 'sm'); });
// Things that take the same time.
const alike = (count: number, name: string, n: string) => { const w = count > 3 ? 68 : count > 2 ? 96 : 124; return pic(190, each(count, i => { const x = 160 + (w + 8) * (i - count / 2) + 4; return box(x, 36, w, 112, 'k1', 'rx="10"') + say(x + w / 2, 82, name, count > 3 ? '' : 'big2') + say(x + w / 2, 116, n, 'sm t1'); })); };

/** 5 rows of n. The two halves come apart at one step, and stand on top of each other at the next. */
function halves(n: number, half: number, cut: number, cols = 0, w = 238, h = cols ? 85 : 60, left = '') {
  const x = 160 - w / 2, y = 105 - h / 2, W = w / 2, squares = (x0: number, n: number) => cols ? grid(x0, y, n, 5, w / cols, 'none') : '';
  const piece = (x0: number, k: string, to: string) => G(M({ 1: 'none', [cut + 1]: to }), box(x0, y, W, h, k) + squares(x0, cols / 2));
  return pic(198, G(S(1, cut), say(x - 16, 112, 5)) + say(160, y - 12, n, '', S(1, cut - 1)) + G(S(cut, cut), say(160 - W / 2, y - 12, half, 't1') + say(160 + W / 2, y - 12, half, 't2')) + G(S(cut + 1), say(160, y - h / 2 - 8, half) + say(160 - W / 2 - 20, 112, 10))
    + G(S(1, cut - 1), box(x, y, w, h, 'k0') + squares(x, cols)) + G(S(cut), piece(x, 'k1', `translate(${W / 2}px,${-h / 2}px)`) + piece(160, 'k2', `translate(${-W / 2}px,${h / 2}px)`)) + left);
}

export const GRADE3: Record<string, Stop[]> = {
  from1000: [
    { say: 'Take 368 from 1,000. There are no ones to take 8 from. No tens and no hundreds either.', line: '1,000 − 368',
      pic: pic(176, ['thousands', 'hundreds', 'tens', 'ones'].map((s, i) => say(COL[i], 15, s, 'sm mute') + box(COL[i] - 32, 50, 64, 42, 'k0', `rx="8" ${i ? '' : S(1, 1)}`) + (i ? '' : box(COL[i] - 32, 50, 64, 42, 'gone', `rx="8" ${S(2)}`))).join('') + trade(1, 2) + trade(2, 3) + trade(3, 4)
        + cell(0, '1', S(1, 1)) + cell(1, '0', S(1, 1)) + cell(1, '10', S(2, 2)) + cell(1, '9', S(3)) + cell(2, '0', S(1, 2)) + cell(2, '10', S(3, 3)) + cell(2, '9', S(4)) + cell(3, '0', S(1, 3)) + cell(3, '10', S(4))
        + ['−', '3', '6', '8'].map((s, i) => say(COL[i], 124, s, 'big')).join('') + line('M11 134H309', 'w0') + ['6', '3', '2'].map((s, i) => say(COL[i + 1], 166, s, 'big t1', S(6 + i))).join('')) },
    { say: 'So start with the 1 thousand. Trade it for 10 hundreds.' },
    { say: 'Trade one of the hundreds for 10 tens. 9 hundreds are left.' },
    { say: 'Trade one of the tens for 10 ones. 9 tens are left.' },
    { say: 'Look at the top. Now it says 9, 9 and 10. It is still 1,000.', line: '900 + 90 + 10 = <b>1,000</b>' },
    { say: 'Now you can take away. Start with the hundreds. 9 − 3 is 6.', line: '9 − 3 = <b>6</b>', clear: true },
    { ask: 'Next are the tens. Look at the top number. What is left?', miss: [[4, 'You took 6 from 10. But the tens have only 9 now.'], [6, '6 is what you take away. What is left?']], say: 'There are 9 tens. 9 − 6 is 3.', line: '9 − 6 = <b>3</b>' },
    { ask: 'Last are the ones. What is left?', miss: [[1, 'You took 8 from 9. But there are 10 ones.'], [8, '8 is what you take away. What is left?']], say: 'Here you have 10, not 9. 10 − 8 is 2.', line: '10 − 8 = <b>2</b>' },
    { say: 'So the answer is 632. Next time, skip the trading. Take from 9, 9 and 10.', line: '1,000 − 368 = <b>632</b>' },
    { say: 'Now 1,000 − 370. It ends in 0, so you need no ones. Keep all 10 tens.', line: '900 + 100 = <b>1,000</b>', clear: true, pic: from(['9', '10', '0'], '370', '630', [11, 11, 11]) },
    { say: 'So this time, take from 9 and 10. 9 − 3 is 6, and 10 − 7 is 3. The 0 stays.', line: '1,000 − 370 = <b>630</b>' },
    { say: 'Most numbers don’t end in 0. Then the last digit comes from 10, like the 8 in 368.', line: '1,000 − 368 = <b>632</b>', clear: true, pic: from(['9', '9', '10'], '368', '632') },
    { say: 'Now you do 1,000 − 254. The trading is done. Take from 9, 9 and 10.', line: '1,000 − 254', clear: 'more', pic: from(['9', '9', '10'], '254', '746', [14, 15, 16]) },
    { ask: 'Start with the hundreds. What is left?', miss: [[8, 'You took 2 from 10. The hundreds have only 9.'], [2, '2 is what you take away. What is left?']], say: '9 − 2 is 7.', line: '9 − 2 = <b>7</b>' },
    { ask: 'Now the tens. What is left?', miss: [[5, 'You took 5 from 10. The tens have only 9.'], [14, 'You added. Take 5 away.']], say: '9 − 5 is 4.', line: '9 − 5 = <b>4</b>' },
    { ask: 'Now the ones. What is left?', miss: [[5, 'You took 4 from 9. But there are 10 ones.'], [14, 'You added. Take 4 away.']], say: '10 − 4 is 6.', line: '10 − 4 = <b>6</b>' },
    { ask: 'Put the digits together. What is 1,000 − 254?', miss: [[17, 'You added the digits. Write them next to each other.'], [745, 'The last digit comes from 10. 10 − 4 is 6.'], [856, 'Only the ones come from 10. The others come from 9.']], say: '7, 4 and 6. The answer is 746.', line: '1,000 − 254 = <b>746</b>' },
  ],
  x01: [
    { say: 'Every bag has 8 candies. 3 bags have 24 candies.', line: '3 × 8 = <b>24</b>', pic: pic(120, bag(62, 8, 1, 3) + bag(160, 8, 1, 2) + bag(258, 8, 1, 1)) },
    { say: 'Take one bag away. 2 bags have 16 candies.', line: '2 × 8 = <b>16</b>' },
    { say: 'Take one more away. 1 bag has 8 candies.', line: '1 × 8 = <b>8</b>' },
    { say: 'Take the last bag away. No bags means no candies.', line: '0 × 8 = <b>0</b>' },
    { say: 'Now try 58 × 1. You can swap the two numbers. The answer stays the same.', line: '58 × 1 = <b>1 × 58</b>', clear: true, pic: pic(120, bag(160, 58, 5, 6)) },
    { ask: 'That is 1 bag of 58. How many candies is that?', miss: [[1, '1 is how many bags there are. How many candies are in it?'], [59, 'You added 1. Here you multiply.']], say: '1 bag of 58 has 58 candies. So it stays 58.', line: '1 × 58 = <b>58</b>' },
    { say: 'And what is 58 × 0? Take the bag away, and swap the numbers again.', line: '58 × 0 = <b>0 × 58</b>' },
    { ask: 'That is 0 bags of 58. How many candies is that?', miss: [[58, '58 is 1 bag. Here there are 0 bags.']], say: 'No bags means no candies. So it is 0.', line: '0 × 58 = <b>0</b>' },
    { say: 'Now you do it with a bigger number. This bag has 345 candies.', line: '345 × 1', clear: 'more', pic: pic(120, bag(160, 345, 9, 10)) },
    { ask: 'What is 345 × 1?', miss: [[1, 'Swap the numbers. It is 1 bag of 345.'], [346, 'You added 1. Here you multiply.']], say: 'That is 1 bag of 345. So it stays 345.', line: '345 × 1 = <b>345</b>' },
    { say: 'Take the bag away. What is 345 × 0?', line: '345 × 0' },
    { ask: 'How many candies are there now?', miss: [[345, 'That is 345 × 1. Now there are 0 bags.']], say: 'That is 0 bags of 345. So it is 0.', line: '345 × 0 = <b>0</b>' },
  ],
  x4: [
    { say: '4 × 7 means four 7s.', line: '4 × 7', pic: pic(124, seven(10, { 1: 0, 4: 18 }) + seven(88, { 1: 0, 2: -12, 4: 6 }) + seven(166, { 1: 0, 4: -6 }) + seven(244, { 1: 0, 3: -12, 4: -18 }) + say(76, 118, '14', 'big t1', S(2, 3)) + say(232, 118, '14', 'big t1', S(3, 3)) + say(160, 118, '28', 'big t1', S(4))) },
    { say: 'Put two of them together. That is <b>double</b> 7.', line: '7 + 7 = <b>14</b>' },
    { say: 'The other two 7s make 14 too.' },
    { ask: 'Now put the two 14s together. What is double 14?', miss: [[18, 'You added 4. Double 14 is 14 + 14.'], [21, 'That is three 7s. Here are four.'], [14, '14 is only two of the 7s. Add the other 14.']], say: '14 and 14 is 28. So four 7s are 28.', line: '14 + 14 = <b>28</b>' },
    { say: 'You doubled two times. That is × 2, and × 2 again. It is the same as × 4.', line: '7 × 2 × 2 = <b>28</b>' },
    { say: 'Try 4 × 13. First double 13.', line: '13 + 13 = <b>26</b>', clear: true, pic: jumps([[13, 6], [26, 6], [52, 9]], 'double', say(160, 118, '20 + 6', '', S(7))) },
    { say: 'Now double 26. It is 20 and 6, so double 20 first.', line: '20 + 20 = <b>40</b>' },
    { say: 'Then double 6.', line: '6 + 6 = <b>12</b>' },
    { ask: 'Add them. What is 40 + 12?', miss: [[42, '12 is a ten and 2. The ten is missing.'], [412, '12 is a ten and 2. Add the ten to the 4 tens.']], say: '40 and 12 is 52. So 4 × 13 is 52.', line: '40 + 12 = <b>52</b>' },
    { say: 'Now you do 4 × 16.', line: '4 × 16', clear: 'more', pic: jumps([[16, 10], [32, 11], [64, 12]], 'double') },
    { ask: 'First double 16. What do you get?', miss: [[22, '6 + 6 is 12. The ten from it is missing.'], [20, 'You added 4. Double 16 is 16 + 16.'], [18, 'You added 2. Double 16 is 16 + 16.']], say: '16 and 16 is 32.', line: '16 + 16 = <b>32</b>' },
    { ask: 'Double it again. What do you get?', miss: [[48, 'You added 16. Double 32 is 32 + 32.'], [36, 'You added 4. Double 32 is 32 + 32.'], [34, 'You added 2. Double 32 is 32 + 32.']], say: '32 and 32 is 64. So 4 × 16 is 64.', line: '32 + 32 = <b>64</b>' },
  ],
  nine: [
    { say: '9 × 1 is 9. That is 0 tens and 9 ones.', line: '9 × 1 = <b>9</b>',
      pic: pic(192, say(138, 15, 'tens', 'sm t1') + say(182, 15, 'ones', 'sm t2') + nines(1, 1) + nines(2, 2, 3) + each(4, i => nines(3 + i, 4)) + nines(7, 8, 8, 9) + [1, 4].map((n, i) => G(S(6 + i, 6 + i), dot(58, 10 + 24 * n, 'none ring1', 10.5) + box(116, 24 * n - 2, 44, 24, 'none ring1'))).join('')) },
    { say: '9 × 2 is 9 more. First add 10, because that is easy.', line: '9 + 10 = <b>19</b>' },
    { say: 'But 10 is 1 more than 9. So take 1 away.', line: '19 − 1 = <b>18</b>' },
    { say: 'Each row is 9 more. So the tens go up 1, and the ones go down 1.' },
    { say: 'One digit goes up, and the other goes down. So together they always make 9.', line: '1 + 8 = <b>9</b>, 2 + 7 = <b>9</b>', clear: true },
    { say: '9 × 1 has 0 tens. That is one less than 1.', line: '1 − 1 = <b>0</b>' },
    { say: 'In each new row, the number and the tens both go up 1. So the tens stay one less. Look at 4 and 3.', line: '4 − 1 = <b>3</b>' },
    { say: 'Now 9 × 7. One less than 7 is 6. Write 6 tens.', line: '7 − 1 = <b>6</b>', clear: true },
    { ask: 'The two digits have to make 9. How many ones go with the 6?', miss: [[4, '6 and 4 make 10. You need 9.'], [2, '7 and 2 make 9. But the tens digit is 6.']], say: '6 and 3 make 9, so write 3 ones.', line: '9 − 6 = <b>3</b>' },
    { ask: '6 tens and 3 ones. What is 9 × 7?', miss: [[36, 'The 6 is the tens. It comes first.'], [9, 'You added the digits. Write them next to each other.']], say: '6 tens and 3 ones is 63. This works up to 9 × 10.', line: '9 × 7 = <b>63</b>' },
    { say: 'Now you do 9 × 8.', line: '9 × 8', clear: 'more', pic: twoDigits('9 × 8 =', 7, 2, 12) },
    { ask: 'The tens digit is one less than 8. What is it?', miss: [[8, 'That is 8. One less is the number before it.'], [9, 'That is one more. Go down.']], say: '8 − 1 is 7. Write 7 tens.', line: '8 − 1 = <b>7</b>' },
    { ask: 'The two digits have to make 9. What is the ones digit?', miss: [[3, '7 and 3 make 10. You need 9.'], [1, '8 and 1 make 9. But the tens digit is 7.']], say: '7 and 2 make 9. Write 2 ones.', line: '9 − 7 = <b>2</b>' },
    { ask: 'So what is 9 × 8?', miss: [[27, 'The 7 is the tens. It comes first.'], [9, 'You added the digits. Write them next to each other.'], [81, '81 is 9 × 9. That is one 9 more.']], say: '7 tens and 2 ones is 72.', line: '9 × 8 = <b>72</b>' },
  ],
  arect: [
    { say: '<b>Area</b> is how many small squares fit inside. This rectangle has a length of 6 and a width of 4.',
      pic: pic(168, say(160, 18, '6') + say(46, 99, '4') + box(64, 28, 192, 128, 'k0') + box(64, 28, 32, 32, 'k1', S(1, 1)) + each(4, r => grid(64, 28 + 32 * r, 6, 1, 32, 'k1', S(Math.min(r + 2, 4))) + say(284, 50 + 32 * r, 6, 't1', S(Math.min(r + 2, 4))))) },
    { say: 'Each square is 1 long. So 6 squares fit in one row.' },
    { say: 'Put another row under it. That is 6 more.', line: '6 + 6' },
    { say: 'Fill it up. The width is 4, so 4 rows fit.', line: '6 + 6 <b>+ 6 + 6</b>' },
    { ask: 'That is 4 rows of 6. You don’t have to count the squares. How many are there?', miss: [[10, 'You added 6 and 4. But there are 4 rows, and each row has 6.'], [20, '20 is the way around it. Count the squares inside.'], [18, '18 is only 3 rows. There are 4.']], say: 'Multiply. 4 rows of 6 squares are 24 squares.', line: '6 × 4 = <b>24</b>' },
    { say: 'This one is 7 by 6. The length is 7, so one row has 7 squares. 6 rows fit.', clear: true, pic: filled(7, 6, 22, 6) },
    { ask: 'Multiply the length and the width. How many squares fit inside?', miss: [[13, 'You added 7 and 6. But there are 6 rows, and each row has 7.'], [26, '26 is the way around it. Count the squares inside.'], [36, '36 is 6 × 6. One row has 7 squares.']], say: '6 rows of 7 are 42 squares.', line: '7 × 6 = <b>42</b>' },
    { say: 'Now you do this one. It is 8 by 5.', clear: 'more', pic: filled(8, 5, 26, 9) },
    { ask: 'How many squares fit in one row?', miss: [[5, '5 is how many rows fit. Look at the length.'], [40, '40 is all of them. How many are in one row?']], say: 'The length is 8. So one row has 8 squares.', line: '1 row: <b>8</b> squares' },
    { ask: '5 rows fit. What is the area?', miss: [[13, 'You added 8 and 5. But there are 5 rows, and each row has 8.'], [26, '26 is the way around it. Count the squares inside.'], [32, '32 is only 4 rows. There are 5.']], say: '5 rows of 8 are 40 squares. The area is 40.', line: '8 × 5 = <b>40</b>' },
  ],
  perim: [
    { say: '<b>Perimeter</b> is how far it is around the outside. Walk around and add up the sides.',
      pic: pic(172, around(76, 28, 168, 112, 6, 4, [2, 3, 4, 5]) + dot(76, 28, 'ink', 9, M({ 1: 'none', 2: 'translate(168px,0px)', 3: 'translate(168px,112px)', 4: 'translate(0px,112px)', 5: 'none' }))) },
    { say: 'Walk along the top. It is 6 long.' },
    { say: 'Turn and walk down. This side is 4 long.' },
    { say: 'The bottom is just as long as the top. It is 6 too.' },
    { say: 'The last side is 4 too. You are back at the start.', line: '<u><span class="c1">6 + 4</span></u> + <u><span class="c2">6 + 4</span></u>' },
    { say: 'The two blue sides make 10. The two orange sides make 10 too.', line: '= <u><b>10</b> + <b>10</b></u>' },
    { ask: 'Add them. How long is the whole way around?', miss: [[10, '10 is only two sides. There are four.'], [24, '24 is 6 × 4. That is the area. Add the sides.']], say: '10 and 10 is 20. So the perimeter is 20.', line: '= <b>20</b>' },
    { say: 'Try 11 by 7. Add the length and the width. That is half of the way.', line: '11 + 7 = <b>18</b>', clear: true, pic: pic(172, around(66, 28, 187, 119, 11, 7, [1, 1, 9, 9])) },
    { ask: 'The other half is the same. How long is the whole way?', miss: [[18, '18 is only half of the way. Double it.'], [77, '77 is 11 × 7. That is the area. Add the sides.'], [20, 'You added 2. Double 18 is 18 + 18.']], say: 'Double 18 is 36. So the perimeter is 36.', line: '18 + 18 = <b>36</b>' },
    { say: 'Now you do this one. It is 9 by 5.', clear: 'more', pic: pic(172, around(70, 28, 180, 100, 9, 5, [11, 11, 12, 12])) },
    { ask: 'Add the length and the width. How long is half of the way?', miss: [[45, '45 is 9 × 5. That is the area. Add the sides.'], [28, '28 is the whole way. How long is half of it?']], say: '9 and 5 is 14. That is half of the way.', line: '9 + 5 = <b>14</b>' },
    { ask: 'What is the perimeter?', miss: [[14, '14 is only half of the way. Double it.'], [16, 'You added 2. Double 14 is 14 + 14.'], [45, '45 is the area. Double 14 instead.']], say: 'Double 14 is 28. So the perimeter is 28.', line: '14 + 14 = <b>28</b>' },
  ],
  unitf: [
    { say: 'Which of these fractions is bigger? Start with two bars of the same size.',
      pic: pic(150, names(3, 4, 8) + bar(14, 1, 0, BARS) + bar(88, 1, 0, BARS) + bar(14, 4, 0, { ...BARS, a: S(2) }) + bar(88, 8, 0, { ...BARS, a: S(3) }) + bar(14, 4, 3, { ...BARS, a: S(4) }) + bar(88, 8, 3, { ...BARS, k: 'k2', a: S(4) })) },
    { say: 'The bottom number is 4. So cut this bar into 4 equal pieces.' },
    { say: 'Here the bottom number is 8. More pieces, so each piece is smaller.' },
    { say: 'The top number is 3. So take 3 pieces of each bar.' },
    { say: '3 big pieces are more than 3 small pieces.', line: `${F(3, 4)} is bigger than ${F(3, 8)}` },
    { say: 'Here both top numbers are 2. So look at the bottom numbers, 10 and 6.', clear: true, pic: pic(150, names(2, 10, 6) + bar(14, 10, 0, BARS) + bar(88, 6, 0, BARS) + bar(14, 10, 2, { ...BARS, k: 'k2', a: S(8) }) + bar(88, 6, 2, { ...BARS, a: S(8) })) },
    { ask: 'Which bottom number has the bigger pieces?', miss: [[10, '10 pieces are more than 6. So each piece is smaller.'], [2, '2 is the top number. It is the same in both.']], say: '6 is smaller than 10. Fewer pieces, so each piece is bigger.', line: 'bigger pieces: <b>6</b>' },
    { say: '2 big pieces are more than 2 small pieces.', line: `${F(2, 6)} is bigger than ${F(2, 10)}` },
    { say: `Now you do it. Which is bigger, ${F(4, 5)} or ${F(4, 9)}?`, clear: 'more', pic: pic(150, names(4, 5, 9) + bar(14, 5, 0, BARS) + bar(88, 9, 0, BARS) + bar(14, 5, 4, { ...BARS, a: S(11) }) + bar(88, 9, 4, { ...BARS, k: 'k2', a: S(11) })) },
    { ask: 'Which bottom number has the bigger pieces?', miss: [[9, '9 pieces are more than 5. So each piece is smaller.'], [4, '4 is the top number. It is the same in both.']], say: '5 is smaller than 9. Fewer pieces, so each piece is bigger.', line: 'bigger pieces: <b>5</b>' },
    { say: '4 big pieces are more than 4 small pieces.', line: `${F(4, 5)} is bigger than ${F(4, 9)}` },
  ],
  round: [
    { say: 'Round 374 to the nearest ten. The tens next to it are 370 and 380.',
      pic: pic(124, (({ at, draw }) => draw + say(at(374), 105, '374', 'sm t1') + G(S(2, 2), each(4, i => hop(at(374 - i), at(373 - i), 66, 8)) + each(6, i => hop(at(374 + i), at(375 + i), 66, 8, 'w2')) + say(at(372), 44, '4 steps', 't1') + say(at(377), 44, '6 steps', 't2')) + dot(at(374), 80, 'dot1', 8, M({ 1: 'none', 3: `translateX(${px(at(370) - at(374))}px)` })))(nline(370, 380, 80, { show: ends }))) },
    { say: 'Which one is closer? It is 4 steps to 370 and 6 steps to 380.' },
    { say: '370 is closer. So 374 rounds to 370.', line: '37<span class="c1">4</span> → <b>370</b>' },
    { say: 'The digit to the right of the tens tells you. With 1, 2, 3 or 4, 370 is closer. So the 7 stays.', pic: pic(124, digits()) },
    { say: 'With 6, 7, 8 or 9, 380 is closer. 5 is in the middle. People agreed that it goes up too.' },
    { say: 'Now round 369 to the nearest hundred. It is past the middle, 350.', clear: true, pic: pic(124, slide(300, 369, 400, 10, 7)) },
    { ask: 'Look at the digit to the right of the 3. What does 369 round to?', miss: [[300, 'The digit is 6. 5 or more goes up.'], [370, '370 is the nearest ten. You need the nearest hundred.']], say: 'The digit is 6, and 5 or more goes up. 400 is closer.', line: '3<span class="c2">6</span>9 → <b>400</b>' },
    { say: 'Round 396 to the nearest ten. The digit to the right of the 9 is 6. So it goes up.', clear: true, pic: pic(124, slide(390, 396, 400, 1, 9)) },
    { ask: 'What is the next ten after 390?', miss: [[390, '396 is past the middle. So go up from 390.'], [410, '410 is two tens after 390. Go up only one.'], [391, 'That is one more. Go up a whole ten.']], say: 'It is 400. The 9 turns into 0, and the 3 turns into 4.', line: '39<span class="c2">6</span> → <b>400</b>' },
    { say: 'Now you round 542 to the nearest ten.', line: '542', clear: 'more', pic: pic(124, slide(540, 542, 550, 1, 11)) },
    { ask: 'Look at the digit to the right of the 4. What does 542 round to?', miss: [[550, 'The digit is 2. 4 or less stays.'], [530, 'The 4 does not go down. It stays.'], [500, '500 is the nearest hundred. You need the nearest ten.']], say: 'The digit is 2, so the 4 stays. 540 is closer.', line: '54<span class="c1">2</span> → <b>540</b>' },
    { say: 'Now round 542 to the nearest hundred.', line: '542', clear: true, pic: pic(124, slide(500, 542, 600, 10, 13)) },
    { ask: 'Look at the digit to the right of the 5. What does 542 round to?', miss: [[600, 'The digit is 4. 4 or less stays.'], [540, '540 is the nearest ten. You need the nearest hundred.'], [400, 'The 5 does not go down. It stays.']], say: 'The digit is 4, so the 5 stays. 500 is closer.', line: '5<span class="c1">4</span>2 → <b>500</b>' },
  ],
  hour: [
    { say: 'A clock has 60 small marks. This hand moves one mark every second.',
      pic: pic(190, clock + dot(CX, CY, 'k1', 58, S(2, 2)) + dot(CX, CY, 'k1', 58, S(3, 3)) + dot(CX, CY, 'k1', 58, S(4, 4)) + dot(CX, CY, 'k1 hi', 58, S(5)) + hand('M0 12V-60', 'w2', { 1: 'none', 2: 'rotate(360deg)' }, S(1, 2)) + hand('M0 0V-56', 'w0 w9', { 2: 'none', 3: 'rotate(360deg)' }, S(3, 3)) + hand('M0 0V-36', 'w0 w9', { 3: 'none', 4: 'rotate(360deg)', 5: 'rotate(720deg)' }, S(4))
        + say(203, 80, 'second hand', 'st', S(1, 2)) + say(203, 80, 'minute hand', 'st', S(3, 3)) + say(203, 80, 'hour hand', 'st', S(4)) + say(203, 110, 'once around', 'st t1', S(2, 4)) + say(203, 110, 'twice around', 'st t1', S(5))) },
    { say: 'It goes around once in 60 seconds. That is 1 minute.', line: '60 seconds = 1 minute' },
    { say: 'The minute hand moves one mark every minute. Once around is 60 minutes. That is 1 hour.', line: '60 minutes = 1 hour' },
    { say: 'The hour hand is short. It moves one number every hour. Once around is 12 hours.', line: '12 hours = once around' },
    { say: 'In one day it goes around two times: once before noon, and once after noon.', line: '12 + 12 = <b>24</b> hours a day' },
    { say: 'How many minutes are in 3 hours? Every hour has 60 minutes.', line: '3 hours = <b>3 × 60</b> minutes', clear: true, pic: alike(3, '1 hour', '60 minutes') },
    { say: '60 is 6 tens. So 3 × 60 is 3 × 6 tens. That is 18 tens.', line: '3 × 6 tens = <b>18 tens</b>', pic: alike(3, '1 hour', '60 = 6 tens') },
    { ask: 'How much is 18 tens?', miss: [[18, '18 is 18 ones. 18 tens is 10 times as much.'], [28, 'You added 10. 18 tens means 18 times 10.'], [300, 'An hour has 60 minutes, not 100.']], say: '18 tens is 180. So 3 hours are 180 minutes.', line: '3 × 60 = <b>180</b>' },
    { say: 'How many seconds are in 2 minutes? 60 is 6 tens, and 2 × 6 tens is 12 tens. That is 120.', line: '2 × 60 = <b>120</b>', clear: true, pic: alike(2, '1 minute', '60 seconds') },
    { say: 'How many hours are in 3 days? Every day has 24 hours.', line: '3 days = <b>3 × 24</b> hours', clear: true, pic: alike(3, '1 day', '24 hours') },
    { say: '24 is 20 and 4. Start with 3 × 20. That is 6 tens, or 60.', line: '3 × 20 = <b>60</b>', pic: alike(3, '1 day', '20 + 4') },
    { say: 'Now take the 4. 3 × 4 is 12.', line: '3 × 4 = <b>12</b>' },
    { ask: 'Add them. How many hours are in 3 days?', miss: [[62, '12 is a ten and 2. The ten is missing.'], [36, '36 is 3 × 12. But a day has 24 hours.'], [12, '12 is only 3 × 4. Add the 60.']], say: '60 and 12 is 72. So 3 days are 72 hours.', line: '60 + 12 = <b>72</b>' },
    { say: 'Now you do it. How many minutes are in 4 hours? Every hour has 60 minutes, or 6 tens.', line: '4 hours = 4 × 6 tens', clear: 'more', pic: alike(4, '1 hour', '6 tens') },
    { ask: 'How many tens is that?', miss: [[10, 'You added 4 and 6. Here you multiply.'], [6, '6 tens is only 1 hour. There are 4.'], [240, '240 is how many minutes. How many tens is it?']], say: '4 × 6 is 24. So it is 24 tens.', line: '4 × 6 tens = <b>24</b> tens' },
    { ask: 'So how many minutes are in 4 hours?', miss: [[24, '24 is how many tens. How much is 24 tens?'], [400, 'An hour has 60 minutes, not 100.'], [64, 'You added 4 and 60. Here you multiply.']], say: '24 tens is 240. So 4 hours are 240 minutes.', line: '4 × 60 = <b>240</b>' },
    { say: 'How many hours are in 2 days?', line: '2 days = 2 × 24 hours', clear: true, pic: alike(2, '1 day', '24 hours') },
    { ask: 'What is 24 and 24?', miss: [[24, '24 is only 1 day. Add one more.'], [44, '24 and 20 is 44. Now add the 4 too.'], [26, 'You added 2. Add 24.']], say: '24 and 24 is 48. So 2 days are 48 hours.', line: '24 + 24 = <b>48</b>' },
  ],
  x5: [
    { say: '5 × 14 is 5 rows with 14 squares in each row.', line: '5 × 14', pic: halves(14, 7, 2, 14) },
    { say: 'Cut it in the middle. Half of 14 is 7.', line: '14 ÷ 2 = <b>7</b>' },
    { say: 'Put one half on top of the other. Now it is 10 rows of 7. No square is gone.' },
    { say: '10 rows of 7 make 70. So 5 × 14 is 70 too.', line: '7 × 10 = <b>70</b>' },
    { say: 'Try 5 × 86. First find half of 86. Half of 80 is 40.', line: '80 ÷ 2 = <b>40</b>', clear: true, pic: halves(86, 43, 6) },
    { say: 'Half of 6 is 3. So half of 86 is 43.', line: '6 ÷ 2 = <b>3</b>' },
    { ask: 'Now multiply by 10. What is 5 × 86?', miss: [[860, '860 is 10 × 86. Use the half, 43.'], [53, 'You added 10. Multiply 43 by 10.'], [43, '43 is only the half. Multiply it by 10.']], say: '43 turns into 430. So 5 × 86 is 430.', line: '43 × 10 = <b>430</b>' },
    { say: 'Try 5 × 37. 37 is odd, so use the even number below it. That is 36, and 1 is left.', line: '37 = <b>36 + 1</b>', clear: true, pic: halves(36, 18, 9, 0, 216, 60, box(290, 75, 6, 60, 'k0') + say(293, 63, 1) + say(310, 112, 5, '', S(10))) },
    { say: 'Halve the 36. Half of 36 is 18.', line: '36 ÷ 2 = <b>18</b>' },
    { say: 'Now multiply by 10. 18 turns into 180. So 5 × 36 is 180.', line: '18 × 10 = <b>180</b>' },
    { ask: 'The 1 is still left. 5 rows of 1 make one more 5. What is 5 × 37?', miss: [[181, 'You added 1. But there are 5 rows of 1. Add 5.'], [180, '180 is 5 × 36. Add the 5 that is left.'], [190, 'You added 10. 5 rows of 1 are 5.']], say: 'Add the 5. So 5 × 37 is 185.', line: '180 + 5 = <b>185</b>' },
    { say: 'Now you do 5 × 64. It is even.', line: '5 × 64', clear: 'more', pic: halves(64, 32, 13) },
    { ask: 'What is half of 64?', miss: [[34, 'Half of 60 is 30, and half of 4 is 2. Add them.'], [320, '320 is the answer to 5 × 64. First take half.'], [128, 'That is double 64. Take half.']], say: 'Half of 60 is 30, and half of 4 is 2. So it is 32.', line: '64 ÷ 2 = <b>32</b>' },
    { ask: 'Now multiply by 10. What is 5 × 64?', miss: [[640, '640 is 10 × 64. Use the half, 32.'], [42, 'You added 10. Multiply 32 by 10.']], say: '32 turns into 320. So 5 × 64 is 320.', line: '32 × 10 = <b>320</b>' },
    { say: 'Now 5 × 23. It is odd, so use 22, and 1 is left.', line: '23 = <b>22 + 1</b>', clear: true, pic: halves(22, 11, 16, 0, 216, 60, box(290, 75, 6, 60, 'k0') + say(293, 63, 1) + say(310, 112, 5, '', S(18))) },
    { ask: 'What is half of 22?', miss: [[12, 'Half of 20 is 10, and half of 2 is 1.'], [44, 'That is double 22. Take half.']], say: 'Half of 20 is 10, and half of 2 is 1. So it is 11.', line: '22 ÷ 2 = <b>11</b>' },
    { ask: 'Now multiply by 10. What do you get?', miss: [[21, 'You added 10. Multiply 11 by 10.'], [220, '220 is 10 × 22. Use the half, 11.']], say: '11 turns into 110. So 5 × 22 is 110.', line: '11 × 10 = <b>110</b>' },
    { ask: 'The 1 is still left. What is 5 × 23?', miss: [[111, 'You added 1. But there are 5 rows of 1. Add 5.'], [110, '110 is 5 × 22. Add the 5 that is left.'], [120, 'You added 10. 5 rows of 1 are 5.']], say: '5 rows of 1 are 5. So 5 × 23 is 115.', line: '110 + 5 = <b>115</b>' },
  ],
};

// Only the ends of a line of ten numbers have a name.
function ends(n: number) { return n % 10 === 0; }
// The numbers after 370, by their last digit.
function digits() {
  const { at, draw } = nline(370, 380, 80, { show: ends });
  return draw + line(`M${at(374)} 80H${at(370)}`, 'w1 w9') + each(4, i => say(at(371 + i), 60, i + 1, 'big2 t1')) + say(at(372.5), 26, 'stay', 't1') + G(S(5), line(`M${at(375)} 80H${at(380)}`, 'w2 w9') + each(5, i => say(at(375 + i), 60, i + 5, 'big2 t2')) + say(at(377), 26, 'go up', 't2'));
}
// A number that slides to the closer end of the line at one step.
function slide(from: number, n: number, to: number, every: number, step: number) {
  const { at, draw } = nline(from, to, 80, { every, show: k => k === from || k === to || k === (from + to) / 2 });
  return draw + say(at(n), 58, n, 't2', S(1, step - 1)) + dot(at(n), 80, 'dot2', 8, M({ 1: 'none', [step]: `translateX(${px(at(2 * n < from + to ? from : to) - at(n))}px)` }));
}
