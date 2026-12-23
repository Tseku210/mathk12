import { G, bar, box, dot, each, grid, hop, line, nline, over, polar, px, say } from '../draw';
import { F } from '../helpers';
import { M, S, pic } from '../walk';
import type { Stop } from '../types';

// 1,000 − 368 in columns. The middle of each column.
const COL = [43, 121, 199, 277], cell = (i: number, n: string, a: string) => say(COL[i], 80, n, 'big', a);
const trade = (i: number, step: number) => box(COL[i] - 32, 50, 64, 42, 'k2', `rx="8" ${S(step)}`) + hop(COL[i - 1] + 14, COL[i] - 14, 44, 9, 'w2', S(step, step));

// A number taken from 1,000, after the trading. `a` says when the answer is there.
const from = (top: string[], away: string, left: string, a = '') => pic(176, ['hundreds', 'tens', 'ones'].map((s, i) => say(COL[i + 1], 15, s, 'sm mute') + box(COL[i + 1] - 32, 50, 64, 42, top[i] === '0' ? 'k0' : 'k2', 'rx="8"') + cell(i + 1, top[i], '') + say(COL[i + 1], 166, left[i], 'big t1', a)).join('') + ['−', ...away].map((s, i) => say(COL[i], 124, s, 'big')).join('') + line('M11 134H309', 'w0'));

// A bag with a number of candies in it, and the empty place it leaves.
const BAG = 'q14 8 28 0l-4 14q34 14 30 52q-2 14 -16 14h-48q-14 0 -16 -14q-4 -38 30 -52z';
const bag = (cx: number, n: number, first: number, last: number) => line(`M${cx - 14} 18${BAG}`, 'gone', S(last + 1)) + G(S(first, last), line(`M${cx - 14} 18${BAG}`, 'k1') + line(`M${cx - 11} 32h22`, 'w1') + say(cx, 78, n, 'big'));

// One of four 7s that move together. at: how far to the right it is, from each step on.
const seven = (x: number, at: Record<number, number>) => G(M(Object.fromEntries(Object.entries(at).map(([step, dx]) => [step, `translateX(${dx}px)`]))), box(x, 38, 66, 50, 'k1') + say(x + 33, 71, '7', 'big'));

// Three numbers with a jump from each one to the next. A number shows from its step on.
const jumps = (all: [n: number, step: number][], word: string) => pic(124, all.map(([n, step], i) => box(20 + 108 * i, 46, 64, 50, 'k0', 'rx="9"') + G(S(step), box(20 + 108 * i, 46, 64, 50, 'k1', 'rx="9"') + say(52 + 108 * i, 80, n, 'big'))
  + (i ? hop(62 + 108 * (i - 1), 42 + 108 * i, 40, 9) + say(106 + 108 * (i - 1), 20, word, 't1') : '')).join('') + say(160, 118, '20 + 6', '', S(7)));

// 9 × 1 to 9 × 7, with the tens and the ones in columns. row, tens, ones: the steps at which they show.
const nines = (n: number, row: number, tens = row, ones = tens) => { const y = 22 + 24 * (n - 1); return G(S(row), say(20, y + 18, '9') + say(38, y + 18, '×') + say(58, y + 18, n) + box(116, y, 44, 24, 'k1') + box(160, y, 44, 24, 'k2') + say(138, y + 18, n - 1, '', S(tens)) + say(182, y + 18, 10 - n, '', S(ones)))
  + (n > 1 && n < 7 ? G(S(4, 4), say(94, y + 5, '+ 1', 'sm t1') + say(228, y + 5, '− 1', 'sm t2')) : '') + (n < 7 ? say(218, y + 18, `${n - 1} + ${10 - n} = 9`, 'sm st', S(5, 5)) : ''); };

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
const alike = (count: number, name: string, n: string) => { const w = count > 2 ? 96 : 124; return pic(190, each(count, i => { const x = 160 + (w + 8) * (i - count / 2) + 4; return box(x, 36, w, 112, 'k1', 'rx="10"') + say(x + w / 2, 82, name, 'big2') + say(x + w / 2, 116, n, 'sm t1'); })); };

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
    { say: 'Next are the tens. 9 − 6 is 3.', line: '9 − 6 = <b>3</b>' },
    { say: 'Last are the ones. Here you have 10, not 9. 10 − 8 is 2.', line: '10 − 8 = <b>2</b>' },
    { say: 'So the answer is 632. Next time, skip the trading. Take from 9, 9 and 10.', line: '1,000 − 368 = <b>632</b>' },
    { say: 'Now 1,000 − 370. It ends in 0, so you need no ones. Keep all 10 tens.', line: '900 + 100 = <b>1,000</b>', clear: true, pic: from(['9', '10', '0'], '370', '630', S(11)) },
    { say: 'So this time, take from 9 and 10. 9 − 3 is 6, and 10 − 7 is 3. The 0 stays.', line: '1,000 − 370 = <b>630</b>' },
    { say: 'Most numbers don’t end in 0. Then the last digit comes from 10, like the 8 in 368.', line: '1,000 − 368 = <b>632</b>', clear: true, pic: from(['9', '9', '10'], '368', '632') },
  ],
  x01: [
    { say: 'Every bag has 8 candies. 3 bags have 24 candies.', line: '3 × 8 = <b>24</b>', pic: pic(120, bag(62, 8, 1, 3) + bag(160, 8, 1, 2) + bag(258, 8, 1, 1)) },
    { say: 'Take one bag away. 2 bags have 16 candies.', line: '2 × 8 = <b>16</b>' },
    { say: 'Take one more away. 1 bag has 8 candies.', line: '1 × 8 = <b>8</b>' },
    { say: 'Take the last bag away. No bags means no candies.', line: '0 × 8 = <b>0</b>' },
    { say: 'Now try 58 × 1. You can swap the two numbers. The answer stays the same.', line: '58 × 1 = <b>1 × 58</b>', clear: true, pic: pic(120, bag(160, 58, 5, 7)) },
    { say: 'That is 1 bag of 58. So it stays 58.', line: '1 × 58 = <b>58</b>' },
    { say: 'And what is 58 × 0? Swap the numbers again.', line: '58 × 0 = <b>0 × 58</b>' },
    { say: 'That is 0 bags of 58. No bags means no candies, so it is 0.', line: '0 × 58 = <b>0</b>' },
  ],
  x4: [
    { say: '4 × 7 means four 7s.', line: '4 × 7', pic: pic(124, seven(10, { 1: 0, 4: 18 }) + seven(88, { 1: 0, 2: -12, 4: 6 }) + seven(166, { 1: 0, 4: -6 }) + seven(244, { 1: 0, 3: -12, 4: -18 }) + say(76, 118, '14', 'big t1', S(2, 3)) + say(232, 118, '14', 'big t1', S(3, 3)) + say(160, 118, '28', 'big t1', S(4))) },
    { say: 'Put two of them together. That is <b>double</b> 7.', line: '7 + 7 = <b>14</b>' },
    { say: 'The other two 7s make 14 too.' },
    { say: 'Now put the two 14s together. That is double 14.', line: '14 + 14 = <b>28</b>' },
    { say: 'You doubled two times. That is × 2, and × 2 again. It is the same as × 4.', line: '7 × 2 × 2 = <b>28</b>' },
    { say: 'Try 4 × 13. First double 13.', line: '13 + 13 = <b>26</b>', clear: true, pic: jumps([[13, 6], [26, 6], [52, 9]], 'double') },
    { say: 'Now double 26. It is 20 and 6, so double 20 first.', line: '20 + 20 = <b>40</b>' },
    { say: 'Then double 6.', line: '6 + 6 = <b>12</b>' },
    { say: 'Add them. 4 × 13 is 52.', line: '40 + 12 = <b>52</b>' },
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
    { say: 'The two digits have to make 9. 6 and 3 make 9, so write 3 ones.', line: '9 − 6 = <b>3</b>' },
    { say: '6 tens and 3 ones is 63. This works up to 9 × 10.', line: '9 × 7 = <b>63</b>' },
  ],
  arect: [
    { say: '<b>Area</b> is how many small squares fit inside. This rectangle has a length of 6 and a width of 4.',
      pic: pic(168, say(160, 18, '6') + say(46, 99, '4') + box(64, 28, 192, 128, 'k0') + box(64, 28, 32, 32, 'k1', S(1, 1)) + each(4, r => grid(64, 28 + 32 * r, 6, 1, 32, 'k1', S(Math.min(r + 2, 4))) + say(284, 50 + 32 * r, 6, 't1', S(Math.min(r + 2, 4))))) },
    { say: 'Each square is 1 long. So 6 squares fit in one row.' },
    { say: 'Put another row under it. That is 6 more.', line: '6 + 6' },
    { say: 'Fill it up. The width is 4, so 4 rows fit.', line: '6 + 6 <b>+ 6 + 6</b>' },
    { say: 'That is 4 rows of 6. You don’t have to count the squares. Multiply.', line: '6 × 4 = <b>24</b>' },
    { say: 'This one is 7 by 6. The length is 7, so one row has 7 squares. 6 rows fit.', clear: true, pic: pic(168, say(160, 18, '7') + say(65, 99, '6') + box(83, 28, 154, 132, 'k0') + grid(83, 28, 7, 1, 22, 'k1', S(6, 6)) + grid(83, 28, 7, 6, 22, 'k1', S(7))) },
    { say: 'Multiply the length and the width. 42 squares fit inside.', line: '7 × 6 = <b>42</b>' },
  ],
  perim: [
    { say: '<b>Perimeter</b> is how far it is around the outside. Walk around and add up the sides.',
      pic: pic(172, around(76, 28, 168, 112, 6, 4, [2, 3, 4, 5]) + dot(76, 28, 'ink', 9, M({ 1: 'none', 2: 'translate(168px,0px)', 3: 'translate(168px,112px)', 4: 'translate(0px,112px)', 5: 'none' }))) },
    { say: 'Walk along the top. It is 6 long.' },
    { say: 'Turn and walk down. This side is 4 long.' },
    { say: 'The bottom is just as long as the top. It is 6 too.' },
    { say: 'The last side is 4 too. You are back at the start.', line: '<u><span class="c1">6 + 4</span></u> + <u><span class="c2">6 + 4</span></u>' },
    { say: 'The two blue sides make 10. The two orange sides make 10 too.', line: '= <u><b>10</b> + <b>10</b></u>' },
    { say: '10 + 10 turns into 20. So the perimeter is 20.', line: '= <b>20</b>' },
    { say: 'Try 11 by 7. Add the length and the width. That is half of the way.', line: '11 + 7 = <b>18</b>', clear: true, pic: pic(172, around(66, 28, 187, 119, 11, 7, [1, 1, 9, 9])) },
    { say: 'The other half is the same. So double 18.', line: '18 + 18 = <b>36</b>' },
  ],
  unitf: [
    { say: 'Which of these fractions is bigger? Start with two bars of the same size.',
      pic: pic(150, names(3, 4, 8) + bar(14, 1, 0, BARS) + bar(88, 1, 0, BARS) + bar(14, 4, 0, { ...BARS, a: S(2) }) + bar(88, 8, 0, { ...BARS, a: S(3) }) + bar(14, 4, 3, { ...BARS, a: S(4) }) + bar(88, 8, 3, { ...BARS, k: 'k2', a: S(4) })) },
    { say: 'The bottom number is 4. So cut this bar into 4 equal pieces.' },
    { say: 'Here the bottom number is 8. More pieces, so each piece is smaller.' },
    { say: 'The top number is 3. So take 3 pieces of each bar.' },
    { say: '3 big pieces are more than 3 small pieces.', line: `${F(3, 4)} is bigger than ${F(3, 8)}` },
    { say: 'Here both top numbers are 2. So look at the bottom numbers, 10 and 6.', clear: true, pic: pic(150, names(2, 10, 6) + bar(14, 10, 0, BARS) + bar(88, 6, 0, BARS) + bar(14, 10, 2, { ...BARS, k: 'k2', a: S(7) }) + bar(88, 6, 2, { ...BARS, a: S(7) })) },
    { say: '6 is smaller than 10. Fewer pieces, so each piece is bigger. 2 big pieces are more.', line: `${F(2, 6)} is bigger than ${F(2, 10)}` },
  ],
  round: [
    { say: 'Round 374 to the nearest ten. The tens next to it are 370 and 380.',
      pic: pic(124, (({ at, draw }) => draw + say(at(374), 105, '374', 'sm t1') + G(S(2, 2), each(4, i => hop(at(374 - i), at(373 - i), 66, 8)) + each(6, i => hop(at(374 + i), at(375 + i), 66, 8, 'w2')) + say(at(372), 44, '4 steps', 't1') + say(at(377), 44, '6 steps', 't2')) + dot(at(374), 80, 'dot1', 8, M({ 1: 'none', 3: `translateX(${px(at(370) - at(374))}px)` })))(nline(370, 380, 80, { show: ends }))) },
    { say: 'Which one is closer? It is 4 steps to 370 and 6 steps to 380.' },
    { say: '370 is closer. So 374 rounds to 370.', line: '37<span class="c1">4</span> → <b>370</b>' },
    { say: 'The digit to the right of the tens tells you. With 1, 2, 3 or 4, 370 is closer. So the 7 stays.', pic: pic(124, digits()) },
    { say: 'With 6, 7, 8 or 9, 380 is closer. 5 is in the middle. People agreed that it goes up too.' },
    { say: 'Now round 369 to the nearest hundred. It is past the middle, 350. So 400 is closer.', clear: true, pic: pic(124, slide(300, 369, 400, 10, 7)) },
    { say: 'The digit to the right of the 3 tells you. It is 6, and 5 or more goes up.', line: '3<span class="c2">6</span>9 → <b>400</b>' },
    { say: 'Round 396 to the nearest ten. The digit to the right of the 9 is 6. So it goes up.', clear: true, pic: pic(124, slide(390, 396, 400, 1, 9)) },
    { say: 'The next ten after 390 is 400.', line: '39<span class="c2">6</span> → <b>400</b>' },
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
    { say: '18 tens is 180. So 3 hours are 180 minutes.', line: '3 × 60 = <b>180</b>' },
    { say: 'How many seconds are in 2 minutes? 60 is 6 tens, and 2 × 6 tens is 12 tens. That is 120.', line: '2 × 60 = <b>120</b>', clear: true, pic: alike(2, '1 minute', '60 seconds') },
    { say: 'How many hours are in 3 days? Every day has 24 hours.', line: '3 days = <b>3 × 24</b> hours', clear: true, pic: alike(3, '1 day', '24 hours') },
    { say: '24 is 20 and 4. Start with 3 × 20. That is 6 tens, or 60.', line: '3 × 20 = <b>60</b>', pic: alike(3, '1 day', '20 + 4') },
    { say: 'Now take the 4. 3 × 4 is 12.', line: '3 × 4 = <b>12</b>' },
    { say: 'Add them. 3 days are 72 hours.', line: '60 + 12 = <b>72</b>', pic: alike(3, '1 day', '24 hours') },
  ],
  x5: [
    { say: '5 × 14 is 5 rows with 14 squares in each row.', line: '5 × 14', pic: halves(14, 7, 2, 14) },
    { say: 'Cut it in the middle. Half of 14 is 7.', line: '14 ÷ 2 = <b>7</b>' },
    { say: 'Put one half on top of the other. Now it is 10 rows of 7. No square is gone.' },
    { say: '10 rows of 7 make 70. So 5 × 14 is 70 too.', line: '7 × 10 = <b>70</b>' },
    { say: 'Try 5 × 86. First find half of 86. Half of 80 is 40.', line: '80 ÷ 2 = <b>40</b>', clear: true, pic: halves(86, 43, 6) },
    { say: 'Half of 6 is 3. So half of 86 is 43.', line: '6 ÷ 2 = <b>3</b>' },
    { say: 'Now multiply by 10. 43 turns into 430. So 5 × 86 is 430.', line: '43 × 10 = <b>430</b>' },
    { say: 'Try 5 × 37. 37 is odd, so use the even number below it. That is 36, and 1 is left.', line: '37 = <b>36 + 1</b>', clear: true, pic: halves(36, 18, 9, 0, 216, 60, box(290, 75, 6, 60, 'k0') + say(293, 63, 1) + say(310, 112, 5, '', S(10))) },
    { say: 'Halve the 36. Half of 36 is 18.', line: '36 ÷ 2 = <b>18</b>' },
    { say: 'Now multiply by 10. 18 turns into 180. So 5 × 36 is 180.', line: '18 × 10 = <b>180</b>' },
    { say: 'The 1 is still left. 5 rows of 1 make one more 5. Add it. So 5 × 37 is 185.', line: '180 + 5 = <b>185</b>' },
  ],
};

// Only the ends of a line of ten numbers have a name.
function ends(n: number) { return n % 10 === 0; }
// The numbers after 370, by their last digit.
function digits() {
  const { at, draw } = nline(370, 380, 80, { show: ends });
  return draw + line(`M${at(374)} 80H${at(370)}`, 'w1 w9') + each(4, i => say(at(371 + i), 60, i + 1, 'big2 t1')) + say(at(372.5), 26, 'stay', 't1') + G(S(5), line(`M${at(375)} 80H${at(380)}`, 'w2 w9') + each(5, i => say(at(375 + i), 60, i + 5, 'big2 t2')) + say(at(377), 26, 'go up', 't2'));
}
// A number that slides to the end of the line at one step.
function slide(from: number, n: number, to: number, every: number, step: number) {
  const { at, draw } = nline(from, to, 80, { every, show: k => k === from || k === to || k === (from + to) / 2 });
  return draw + say(at(n), 58, n, 't2', S(1, step - 1)) + dot(at(n), 80, 'dot2', 8, M({ 1: 'none', [step]: `translateX(${px(at(to) - at(n))}px)` }));
}
