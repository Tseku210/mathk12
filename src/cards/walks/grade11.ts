import { G, arc, box, dot, each, hop, line, over, polar, pow, px, say, shape, slash } from '../draw';
import type { Point } from '../draw';
import { F, X, neg } from '../helpers';
import { M, S, pic } from '../walk';
import type { Html } from '../types';
import type { Stop } from '../types';

const x = '<i>x</i>', im = '<i>i</i>', q = '<i>q</i>', r = '<i>r</i>', p = '<i>p</i>', s = '<i>S</i>';
const vx = '<tspan class="v">x</tspan>';
const one = (t: Html | number) => `<span class="c1">${t}</span>`, two = (t: Html | number) => `<span class="c2">${t}</span>`;
/** "log₂ 8". It stays on one line. */
const log = (base: Html | number, n: Html | number) => `log<sub>${base}</sub>\u00a0${n}`;
/** "2 · 2 · 2". It stays on one line too. */
const times = (n: number, k: number) => Array(k).fill(n).join('\u00a0·\u00a0');
/** A box with a number or a letter in it. (x0, y0) is its top left corner. */
const tile = (x0: number, y0: number, t: Html | number, k = 'k0', a = '', w = 44, size = 'big2') => G(a, box(x0, y0, w, 44, k, 'rx="7"') + say(x0 + w / 2, y0 + 30, t, size));

/** From each box to the next one you multiply or divide by the same number. counts: how many times that was. */
function jumps(names: Html[], sign: string, counts: string[], from: number, back = false) {
  const gap = names.length === 3 ? 100 : 80, at = (i: number) => 160 + gap * (i - (names.length - 1) / 2), last = names.length - 1;
  return pic(150, names.map((t, i) => box(at(i) - 27, 54, 54, 56, 'k0', 'rx="8"') + (t.startsWith('<') ? t.replace('at', `translate(${at(i)} 82)`) : say(at(i), 90, t, 'big'))).join('')
    + each(last, i => (back ? hop(at(i + 1) - 6, at(i) + 6, 48, 14) : hop(at(i) + 6, at(i + 1) - 6, 48, 14)) + say((at(i) + at(i + 1)) / 2, 24, sign, 't1') + say(at(back ? i : i + 1), 138, counts[i], 'big2 t2', S(from))));
}
const part = (d: number) => G('transform="at"', over(0, 0, 1, d));

export const GRADE11: Record<string, Stop[]> = {
  logdef: [
    { say: 'Start at 1. Multiply by 2 again and again, until you get to 8.', pic: jumps(['1', '2', '4', '8'], '× 2', ['1', '2', '3'], 2) },
    { say: 'Count the jumps. It takes 3 of them. So 2 to the power 3 is 8.', line: `<u>${one(2)}<sup>${two(3)}</sup> = 8</u>` },
    { say: `You can also ask: 2 to which power is 8? The answer, ${two(3)}, is called a <b>logarithm</b>, or <b>log</b>.`, line: `<b>${log(one(2), 8)} = ${two(3)}</b>` },
    { say: `The small ${one(2)} is the <b>base</b>, the number you multiply. The log, ${two(3)}, is the power, or <b>exponent</b>.`, line: `${log(one(2), 8)} = ${two(3)}`, clear: true },
    { say: `Now ${log(5, 25)}. Ask yourself: 5 to which power is 25?`, line: `${log(one(5), 25)} = <u>?</u>`, clear: true, pic: jumps(['1', '5', '25'], '× 5', ['1', '2'], 6) },
    { ask: 'How many jumps does it take from 1 to 25?', say: '5 × 5 is 25. That is 2 jumps, so the log is 2.', miss: [[5, '5 is the number you multiply by. Count the jumps.'], [3, 'There are 3 numbers. Count the jumps between them.']], line: `${log(one(5), 25)} = <b>2</b>` },
    { say: 'Now a number that is less than 1. Start at 1 and go back: divide by 2 again and again.', line: `${log(one(2), F(1, 8))} = <u>?</u>`, clear: true, pic: jumps([part(8), part(4), part(2), '1'], '÷ 2', ['−3', '−2', '−1'], 8, true) },
    { ask: 'Multiplying counts as plus, so dividing counts as minus. What is the log?', say: 'It takes 3 jumps back. So the log is −3.', miss: [[3, 'You go back here, by dividing. So the log is negative.'], [-4, 'There are 4 numbers. Count the jumps between them.']], line: `${log(one(2), F(1, 8))} = <b>−3</b>` },
    { say: 'Written as a power: 2 to the power −3 is one eighth.', line: `${one(2)}<sup>${two('−3')}</sup> = ${F(1, 8)}` },
    { say: `The rule uses letters. Here the base <i>b</i> is 2, the number ${x} is 8, and the log <i>y</i> is 3.`, line: `<u>${log(one('b'), x)} = ${two('<i>y</i>')}</u>`, clear: true, pic: jumps(['1', '2', '4', '8'], '× 2', ['1', '2', '3'], 10) },
    { say: `This says the same as the power: <i>b</i> to the power <i>y</i> is ${x}.`, line: `<b>${one('<i>b</i>')}<sup>${two('<i>y</i>')}</sup> = ${x}</b>` },
    { say: `Now you do the work. What is ${log(4, 64)}? It asks: 4 to which power is 64?`, line: `${log(one(4), 64)} = <u>?</u>`, clear: 'more', pic: jumps(['1', '4', '16', '64'], '× 4', ['1', '2', '3'], 13) },
    { ask: 'Count the jumps from 1 to 64. What is the log?', say: '4 × 4 × 4 is 64. That is 3 jumps, so the log is 3.', line: `${log(one(4), 64)} = <b>3</b>`, miss: [[16, 'That is 64 ÷ 4. Count the jumps.'], [4, 'There are 4 numbers. Count the jumps between them.']] },
    { say: `Now ${log(3, F(1, 9))}. That is less than 1, so go back from 1. Divide by 3 again and again.`, line: `${log(one(3), F(1, 9))} = <u>?</u>`, clear: true, pic: jumps([part(9), part(3), '1'], '÷ 3', ['−2', '−1'], 15, true) },
    { ask: 'What is this log?', say: 'It takes 2 jumps back. So the log is −2.', line: `${log(one(3), F(1, 9))} = <b>−2</b>`, miss: [[2, 'You go back here, by dividing. So the log is negative.'], [-3, 'There are 3 numbers. Count the jumps between them.']] },
  ],
  logprod: [
    { say: `${log(2, '')}counts how many 2s you multiply. 4 is ${times(2, 2)}, and 8 is ${times(2, 3)}.`, line: `${log(2, 4)} = <b>2</b>, ${log(2, 8)} = <b>3</b>`,
      pic: pic(112, G(M({ 1: 'none', 2: 'translateX(20px)' }), each(2, i => tile(22 + 48 * i, 34, 2, 'k1')) + say(68, 22, '4', 't1 big2') + say(68, 104, 'two 2s', 't1', S(1, 1)))
        + G(M({ 1: 'none', 2: 'translateX(-20px)' }), each(3, i => tile(158 + 48 * i, 34, 2, 'k2')) + say(228, 22, '8', 't2 big2') + say(228, 104, 'three 2s', 't2', S(1, 1))) + G(S(2), say(134, 22, '×', 'big2') + say(160, 104, 'five 2s'))) },
    { say: 'Multiply 4 by 8, and all the 2s come together. So the logs are added.', line: `${log(2, `(${one(4)} × ${two(8)})`)} = ${one(2)} + ${two(3)} = <b>5</b>` },
    { say: `Now ${log(6, 4)} + ${log(6, 9)}. You can’t get 4 or 9 by multiplying 6s. So these logs are not whole numbers.`, line: `<u>${log(6, 4)} + ${log(6, 9)}</u>`, clear: true, pic: pic(112, sixes()) },
    { say: 'Logs are exponents. So they still add when you multiply. The small base has to be the same.', line: `= <b>${log(6, '<u>(4 × 9)</u>')}</b>` },
    { say: '4 × 9 turns into 36.', line: `= <u>${log(6, '<b>36</b>')}</u>` },
    { ask: '6 to which power is 36?', say: `Each 2 goes with a 3 and makes 6. So 36 is ${times(6, 2)}, and the log is 2.`, miss: [[6, 'That is 36 ÷ 6. The log counts how many 6s you multiply.']], line: '= <b>2</b>' },
    { say: 'Now a minus. Dividing undoes multiplying. So if you subtract the logs, you divide the numbers.', line: `<u>${log(2, 40)} − ${log(2, 5)}</u>`, clear: true,
      pic: pic(112, tile(64, 34, 5, 'k2') + each(3, i => tile(112 + 48 * i, 34, 2, 'k1')) + say(160, 22, '40', 'big2', S(7, 8)) + slash(86, 56, 24, S(9)) + say(182, 22, '8', 't1 big2', S(9)) + say(182, 104, 'three 2s', 't1', S(10))) },
    { say: 'So write one log with 40 ÷ 5 in it.', line: `= <b>${log(2, '<u>(40 ÷ 5)</u>')}</b>` },
    { say: `40 is 5\u00a0·\u00a0${times(2, 3)}. Divide by 5, and the 5 goes away. 8 is left.`, line: `= <u>${log(2, '<b>8</b>')}</u>` },
    { ask: '2 to which power is 8?', say: `8 is ${times(2, 3)}. So the log is 3.`, miss: [[4, 'That is 8 ÷ 2. The log counts how many 2s you multiply.']], line: '= <b>3</b>' },
    { say: `Now you do the work. What is ${log(3, 54)} − ${log(3, 2)}?`, line: `<u>${log(3, 54)} − ${log(3, 2)}</u>`, clear: 'more',
      pic: pic(112, tile(64, 34, 2, 'k2') + each(3, i => tile(112 + 48 * i, 34, 3, 'k1')) + say(160, 22, '54', 'big2', S(11, 12)) + slash(86, 56, 24, S(13)) + say(182, 22, '27', 't1 big2', S(13)) + say(182, 104, 'three 3s', 't1', S(14))) },
    { say: 'A minus between the logs means: divide the numbers.', line: `= <b>${log(3, '<u>(54 ÷ 2)</u>')}</b>` },
    { ask: 'What does 54 ÷ 2 turn into?', say: 'Half of 54 is 27.', line: `= <u>${log(3, '<b>27</b>')}</u>`, miss: [[52, 'That is 54 − 2. Divide.'], [108, 'That is 54 × 2. Divide.']] },
    { ask: '3 to which power is 27?', say: `27 is ${times(3, 3)}. So the log is 3.`, line: '= <b>3</b>', miss: [[9, 'That is 27 ÷ 3. The log counts how many 3s you multiply.']] },
  ],
  logpow: [
    { say: `What is ${log(2, `(${X(4, 3)})`)}? The small 3, the <b>exponent</b>, means: use 4 three times.`, line: `${log(2, `<u>(4<sup>${two(3)}</sup>)</u>`)}`, pic: groups(3, 4, 2, 5, 'six 2s') },
    { say: `${X(4, 3)} turns into 4 · 4 · 4.`, line: `= <u>${log(2, '<b>(4 · 4 · 4)</b>')}</u>` },
    { say: 'When numbers are multiplied, their logs are added. So each 4 gets its own log.', line: `= <u><b>${log(2, 4)} + ${log(2, 4)} + ${log(2, 4)}</b></u>` },
    { say: 'It is the same log, 3 times. That is where the 3 in front comes from.', line: `= <b>${two(3)} × <u>${log(2, 4)}</u></b>` },
    { say: `4 is ${times(2, 2)}. So ${log(2, 4)} is 2.`, line: `= <u>${two(3)} × <b>2</b></u>` },
    { say: '3 × 2 turns into 6. In all, six 2s are multiplied.', line: '= <b>6</b>' },
    { say: `Now you can take the short way. What is ${log(3, `(${X(9, 5)})`)}?`, line: `<u>${log(3, `(9<sup>${two(5)}</sup>)`)}</u>`, clear: true, pic: groups(5, 9, 3, 9, 'ten 3s') },
    { say: 'Bring the exponent 5 down and put it in front.', line: `= <b>${two(5)} × <u>${log(3, 9)}</u></b>` },
    { ask: `What is ${log(3, 9)}?`, say: `9 is ${times(3, 2)}. So ${log(3, 9)} is 2.`, miss: [[3, 'That is 9 ÷ 3. The log counts how many 3s you multiply.']], line: `= <u>${two(5)} × <b>2</b></u>` },
    { ask: 'What does 5 × 2 turn into?', say: '5 × 2 is 10. In all, ten 3s are multiplied.', miss: [[7, 'That is 5 + 2. Multiply.'], [32, 'That is 2 to the power 5. The 5 is in front now, so multiply.']], line: '= <b>10</b>' },
    { say: `Now you do the work. What is ${log(2, `(${X(8, 4)})`)}?`, line: `<u>${log(2, `(8<sup>${two(4)}</sup>)`)}</u>`, clear: 'more', pic: groups(4, 8, 2, 13, 'twelve 2s', 3) },
    { say: 'Bring the exponent 4 down and put it in front.', line: `= <b>${two(4)} × <u>${log(2, 8)}</u></b>` },
    { ask: `What is ${log(2, 8)}?`, say: `8 is ${times(2, 3)}. So ${log(2, 8)} is 3.`, line: `= <u>${two(4)} × <b>3</b></u>`, miss: [[4, 'That is 8 ÷ 2. The log counts how many 2s you multiply.']] },
    { ask: 'What does 4 × 3 turn into?', say: '4 × 3 is 12. In all, twelve 2s are multiplied.', line: '= <b>12</b>', miss: [[7, 'That is 4 + 3. Multiply.'], [81, 'That is 3 to the power 4. The 4 is in front now, so multiply.']] },
  ],
  chbase: [
    { say: `${log(8, 16)} asks: 8 to which power is 16? One jump of × 8 is too small. Two are too big.`, line: `${log(8, 16)} = ?`, pic: ruler(2, 3, 6, 4, 2, 3) },
    { say: 'So use smaller jumps. You can get to 8 and to 16 with jumps of × 2.' },
    { ask: 'Count the small jumps to 16. How many are there?', say: `There are 4. That is ${log(2, 16)}.`, miss: [[5, 'Count the jumps, not the numbers.'], [2, 'Those are the big jumps. Count the small ones, from 1 to 16.']], line: `${log(2, 16)} = <b>4</b>` },
    { ask: 'How many small jumps does it take to 8?', say: `It takes 3. That is ${log(2, 8)}.`, miss: [[4, 'That goes on to 16. Stop at 8.'], [1, 'That is the big jump. Count the small ones.']], line: `${log(2, 8)} = <b>3</b>` },
    { say: 'One big jump is 3 small ones. So divide 4 by 3. It is one big jump and a third of the next one.', line: `${log(8, 16)} = <b>${F(4, 3)}</b>` },
    { say: `Now ${log(9, 27)}. Which small jump gets to both? 9 is ${times(3, 2)} and 27 is ${times(3, 3)}. So use 3.`, line: `<u>${log(9, 27)}</u>`, clear: true, pic: ruler(3, 2, 4, 3, 6, 8) },
    { say: 'Write two logs with base 3. 27 goes on top. The old base, 9, goes to the bottom.', line: `= <b>${F(`<u>${log(3, 27)}</u>`, `<u>${log(3, 9)}</u>`)}</b>` },
    { say: '27 is 3 small jumps, and 9 is 2 small jumps.', line: `= ${F('<b>3</b>', '<b>2</b>')}` },
    { say: `Now you do the work. What is ${log(4, 32)}? You can get to 4 and to 32 with jumps of × 2.`, line: `<u>${log(4, 32)}</u>`, clear: 'more', pic: ruler(2, 2, 6, 5, 9, 11) },
    { say: 'So use base 2. 32 goes on top. The old base, 4, goes to the bottom.', line: `= <b>${F(`<u>${log(2, 32)}</u>`, log(2, 4))}</b>` },
    { ask: 'Count the small jumps to 32. How many are there?', say: `There are 5. So ${log(2, 32)} is 5.`, line: `= ${F('<b>5</b>', `<u>${log(2, 4)}</u>`)}`, miss: [[6, 'Count the jumps, not the numbers.'], [16, 'That is 32 ÷ 2. Count the jumps.']] },
    { ask: 'How many small jumps does it take to 4?', say: 'It takes 2. So you need 5 halves of a big jump. That is two and a half.', line: `= ${F('5', '<b>2</b>')}`, miss: [[3, 'Count the jumps, not the numbers.'], [5, 'That goes on to 32. Stop at 4.'], [1, 'That is the big jump. Count the small ones.']] },
  ],
  ipow: [
    { say: `With the numbers you know, no number times itself is −1. So people made a new one: <b>${im}</b>.`, line: `${im} × ${im} = −1`, pic: turns() },
    { say: 'Look at the arrow. When you multiply by −1, it makes half a turn.', line: '1 × (−1) = <b>−1</b>' },
    { say: `Multiply by ${im} twice, and you get to −1 too. So one ${im} is half of that: a quarter turn.`, line: `${X(im, 1)} = <b>${im}</b>`, clear: true },
    { say: `Multiply by ${im} again. One more quarter turn, and you are at −1.`, line: `${X(im, 2)} = <b>−1</b>` },
    { say: `One more quarter turn. −1 times ${im} is −${im}.`, line: `${X(im, 3)} = <b>−${im}</b>` },
    { say: 'One more, and you are back at 1. From here on, everything repeats.', line: `${X(im, 4)} = <b>1</b>` },
    { say: `What is ${X(im, 10)}? That is 10 quarter turns. But every 4 of them bring you back to 1.`, line: `${X(im, 10)} = ?`, clear: true },
    { ask: 'Two 4s fit in 10. That is 8 turns, and they change nothing. How many turns are left?', say: '10 − 8 is 2. So 2 turns are left.', miss: [[6, 'That takes out only one 4. Take out both.'], [1, '10 − 8 is not 1. Count from 8 up to 10.']], line: '10 − 8 = <b>2</b>' },
    { ask: 'Only these 2 turns count. Start at 1. Where do they take you?', say: 'Two quarter turns are half a turn. They take you from 1 to −1.', miss: [[1, 'You are back at 1 only after 4 turns.'], [2, 'That is how many turns are left. Look where the arrow goes after 2 turns.']], line: `${X(im, 10)} = ${X(im, 2)} = <b>−1</b>` },
    { say: `Now ${X(im, 12)}. 12 is three 4s. Take them out, and nothing is left.`, line: '12 − 12 = <b>0</b>', clear: true },
    { say: 'No turns are left. So you stay at 1.', line: `${X(im, 12)} = <b>1</b>` },
    { say: `Now you do the work. What is ${X(im, 23)}? Five 4s fit in 23, and that is 20 turns.`, line: `${X(im, 23)} = ?`, clear: 'more', pic: compass({ 12: 0, 14: -270, 15: -360 }) },
    { ask: 'How many turns are left when you take out these 20?', say: '23 − 20 is 3. So 3 turns are left.', line: '23 − 20 = <b>3</b>', miss: [[5, 'That is how many 4s fit in 23. Count the turns that are left.']] },
    { say: `Three quarter turns take you from 1 to −${im}.`, line: `${X(im, 23)} = ${X(im, 3)} = <b>−${im}</b>` },
    { say: `Now ${X(im, 16)}. Start at 1 again.`, line: `${X(im, 16)} = ?`, clear: true },
    { ask: 'Take out all the 4s. How many turns are left?', say: '16 is four 4s. So nothing is left.', line: '16 − 16 = <b>0</b>', miss: [[4, 'That is how many 4s fit in 16. Count the turns that are left.']] },
    { ask: `No turns are left. So what is ${X(im, 16)}?`, say: 'You stay at 1.', line: `${X(im, 16)} = <b>1</b>`, miss: [[0, 'No turns means that you stay at the start. The start is 1.'], [-1, 'For −1 there would have to be 2 turns left.']] },
  ],
  remain: [
    { say: '17 ÷ 5 is 3, and 2 is left over. What is left over is called the <b>remainder</b>.', line: `17 = 5 × 3 + ${two(2)}`,
      pic: pic(120, each(3, i => box(24 + 80 * i, 44, 80, 50, 'k1') + say(64 + 80 * i, 76, '5', 'big2')) + box(264, 44, 32, 50, 'k2') + say(280, 76, '2', 'big2') + say(160, 28, '17', 'big2')) },
    { say: `Now take ${X(x, 2)} + 1. This is a <b>polynomial</b>. It is made of powers of ${x} and plain numbers.`, line: `${X(x, 2)} + 1`, clear: true, pic: pic(120, box(24, 44, 272, 50, 'k0') + say(160, 76, pow(vx, 2, ' + 1'), 'big2')) },
    { say: `Divide it by ${x} − 3. It goes in ${q} times, and ${r} is left over. ${q} can have an ${x} in it, but ${r} is just a number.`, line: `<u>${X(x, 2)} + 1</u> = <u>(${x} − 3)</u> · ${q} + ${two(r)}`, clear: true, pic: pic(120, shrink(3, 3, 5, pow(vx, 2, ' + 1'), pow(3, 2, ' + 1'), 6, 10)) },
    { say: `This is true for every ${x}. So pick ${x} = 3, because then ${x} − 3 is 0.`, line: `<b>${X(3, 2)} + 1</b> = <u><b>(3 − 3)</b> · ${q}</u> + ${two(r)}` },
    { say: `3 − 3 is 0, and 0 times ${q} is 0. The whole blue part is gone.`, line: `<u>${X(3, 2)} + 1</u> = <u><b>0</b> + ${two(r)}</u>` },
    { say: `Only ${r} is left, and ${X(3, 2)} + 1 is 10. So the remainder is 10. You don’t have to divide.`, line: `<b>10</b> = <b>${two(r)}</b>` },
    { say: `Now a longer polynomial. Call it ${p}(${x}). Divide it by ${x} − 2, and ${r} is left over again.`, line: `${p}(<u>${x}</u>) = <u>${x}</u>³ − <u>3${x}</u> + 4`, clear: true, pic: pic(120, shrink(7, 2, 8, '<tspan class="v">p</tspan>(<tspan class="v">x</tspan>)', '<tspan class="v">p</tspan>(2)', 10, 6)) },
    { say: `${x} − 2 is 0 when ${x} is 2. So put in 2 for every ${x}. We write that as ${p}(2).`, line: `${p}(<b>2</b>) = <u><b>2</b>³</u> − <u><b>3 · 2</b></u> + 4` },
    { say: '2³ turns into 8, and 3 · 2 turns into 6.', line: `${p}(2) = <u><b>8</b> − <b>6</b> + 4</u>` },
    { ask: 'What is 8 − 6 + 4?', miss: [[-2, 'Go from left to right. 8 − 6 is 2, and then add 4.'], [2, 'That is 8 − 6. Now add 4.']], say: `8 − 6 + 4 is 6, so the remainder is 6. The rule calls the number that you put in <i>a</i>. Here it is 2.`, line: `${p}(2) = <b>6</b>` },
    { say: `Put 2 into ${X(x, 2)} − 4, and you get 0. So ${x} − 2 goes in exactly. Then ${x} − 2 is called a <b>factor</b>.`, line: `${X(x, 2)} − 4 = (${x} − 2) · (${x} + 2)`, clear: true, pic: pic(120, box(24, 44, 272, 50, 'k1') + say(160, 76, `(${vx} − 2) · (${vx} + 2)`, 'big2') + say(160, 28, pow(vx, 2, ' − 4'), 'big2')) },
    { say: `Now you do the work. Divide ${X(x, 3)} − 3${x} + 5 by ${x} + 2. What is left over?`, line: `${p}(${x}) = ${X(x, 3)} − 3${x} + 5`, clear: 'more', pic: pic(120, shrink(12, -2, 14, '<tspan class="v">p</tspan>(<tspan class="v">x</tspan>)', '<tspan class="v">p</tspan>(−2)', 17, 3)) },
    { ask: `Which number do you put in for ${x}, so that ${x} + 2 is 0?`, say: '−2 + 2 is 0. So put in −2.', line: '<b>−2</b> + 2 = 0', miss: [[2, '2 + 2 is 4, not 0.'], [0, '0 + 2 is 2, not 0.']] },
    { say: `Put in −2 for every ${x}.`, line: `${p}(−2) = <u>(−2)³</u> − 3 · (−2) + 5`, clear: true },
    { ask: 'What does (−2)³ turn into?', say: '−2 · (−2) is 4, and 4 · (−2) is −8.', line: `${p}(−2) = <b>−8</b> <u>− 3 · (−2)</u> + 5`, miss: [[8, 'Three negative numbers make a negative one.'], [-6, 'That is 3 · (−2). The exponent means −2 · (−2) · (−2).']] },
    { say: '3 · (−2) is −6. Subtracting −6 is the same as adding 6.', line: `${p}(−2) = <u>−8 <b>+ 6</b> + 5</u>` },
    { ask: 'What is −8 + 6 + 5?', say: '−8 + 6 is −2, and −2 + 5 is 3. So the remainder is 3.', line: `${p}(−2) = <b>3</b>`, miss: [[-2, 'That is −8 + 6. Now add 5.'], [19, 'The 8 has a minus in front. Start at −8 and go up 6.'], [-9, 'That is −8 − 6 + 5. Add the 6.']] },
  ],
  cubes: [
    { say: `${X(x, 3)} is a cube with sides of ${x}. 8 is a cube too, because 2 · 2 · 2 is 8.`, line: `${X(x, 3)} − <u>8</u>`, pic: pic(170, notch()) },
    { say: 'So this is a cube minus a cube. 8 turns into 2³.', line: `= <u>${X(x, 3)} − <b>${X(2, 3)}</b></u>` },
    { say: `It splits into two parts that are multiplied. The first is ${x} − 2. Just leave out the small 3s.`, line: `= <b>(${x} − 2)\u2009<u>( ? )</u></b>`, pic: pic(170, table('2', '−', [4, 5, 6, 7], '4', '8')) },
    { say: `The other part has three pieces: ${x} times ${x}, ${x} times 2, and 2 times 2.`, line: `= (${x} − 2)\u2009<b>(${X(x, 2)} + 2${x} + 4)</b>` },
    { say: `Check it. Multiply each piece by ${x}. That is the first row.` },
    { say: 'Then multiply each piece by −2. That is the second row.' },
    { say: `2${X(x, 2)} and −2${X(x, 2)} make 0. 4${x} and −4${x} make 0. So ${X(x, 3)} − 8 is left.` },
    { say: `Now a plus. 27 is ${times(3, 3)}. So the first part is ${x} + 3.`, line: `<u>${X(x, 3)} + 27</u>`, clear: true, pic: pic(170, table('3', '+', [9, 10, 10, 10], '9', '27')) },
    { say: 'First sign: the <b>same</b>, +. Next sign: the <b>opposite</b>, −.<br>Last sign: <b>always positive</b>, +.', line: `= <b>(${x} + 3)\u2009(${X(x, 2)} − 3${x} + 9)</b>` },
    { say: `Why the opposite? So that the pieces in between cancel again. ${X(x, 3)} + 27 is left.` },
    { ask: `The rule uses letters. Here <i>a</i> is ${x} and <i>b</i> is 3. What is <i>b</i>²?`, say: `<i>b</i>² is 3 · 3, and that is 9. And <i>a</i>² is ${X(x, 2)}, and <i>ab</i> is 3${x}.`, line: '<i>b</i>² = <b>9</b>', miss: [[6, 'That is 3 · 2. The small 2 means 3 · 3.'], [27, 'That is 3 · 3 · 3. The small 2 means 3 · 3.'], [3, `That is <i>b</i>. Square it: 3 · 3.`]] },
    { say: `Now you do the work. How does ${X(x, 3)} − 64 split? 64 is ${times(4, 3)}, so the first part is ${x} − 4.`, line: `${X(x, 3)} − 64 = (${x} − 4)\u2009( ? )`, clear: 'more', pic: pic(170, table('4', '−', [15, 16, 16, 16], '16', '64')) },
    { ask: `The second part starts with ${X(x, 2)}. In the middle is ${x} times 4, with the opposite sign: +. How many ${x} are that?`, say: `${x} times 4 is 4${x}. So the middle piece is + 4${x}.`, line: `middle: + <b>4</b>${x}`, miss: [[-4, 'The first sign is −. So the next one is the opposite: +.'], [8, `Do not double it. It is ${x} times 4.`], [16, `That is 4 · 4. In the middle is ${x} times 4.`]] },
    { ask: 'The last piece is 4 times 4. What is it?', say: '4 · 4 is 16. The last sign is always +.', line: 'last: + <b>16</b>', miss: [[8, 'That is 4 + 4. Multiply.'], [-16, 'The last sign is always positive.'], [64, 'That is 4 · 4 · 4. The last piece is 4 · 4.']] },
    { say: `Put the pieces together. This is what ${X(x, 3)} − 64 splits into.`, line: `(${x} − 4)\u2009(${X(x, 2)} + 4${x} + 16)`, clear: true },
    { say: `Check it. The pieces in between cancel, and ${X(x, 3)} − 64 is left.` },
  ],
  asum: [
    { say: 'Add these four numbers. Each one is 4 more than the one before. That is an <b>arithmetic series</b>.', line: '3 + 7 + 11 + 15', pic: pic(182, columns(3, 4, 4, 50, 16, [2, 3])) },
    { say: 'Take the first and the last number. Together they make 18.', line: '3 + 15 = <b>18</b>', clear: true },
    { say: 'Now the next two. 7 is 4 more than 3, and 11 is 4 less than 15. So it is 18 again.', line: '7 + 11 = <b>18</b>' },
    { say: '4 numbers make 2 pairs.', line: '4 ÷ 2 = <b>2</b>' },
    { ask: 'Each pair is 18. What do 2 pairs make?', say: '2 × 18 is 36.', miss: [[20, 'That is 2 + 18. Two pairs are 18 + 18.'], [72, 'That is 4 × 18. There are only 2 pairs.']], line: '2 × 18 = <b>36</b>' },
    { say: 'Now a series with 10 <b>terms</b>, or numbers. So <i>n</i> is 10. The first is 5, and the last is 32.', clear: true, pic: pic(182, columns(5, 3, 10, 24, 5, [7, 7, 7, 7, 7]) + say(46, 60, '<tspan class="v">n</tspan> = 10', 'big2')) },
    { say: '10 numbers make 10 ÷ 2 pairs. Every pair is as big as the first and the last together.', line: `<u>${F(10, 2)}</u> × <u>(5 + 32)</u>` },
    { say: '10 ÷ 2 is 5, and 5 + 32 is 37. So there are 5 pairs of 37.', line: '= <u><b>5</b> × <b>37</b></u>' },
    { ask: 'What does 5 × 37 turn into?', say: '5 × 30 is 150, and 5 × 7 is 35. Together that is 185.', miss: [[42, 'That is 5 + 37. Multiply.'], [370, 'That is 10 × 37. There are only 5 pairs.']], line: '= <b>185</b>' },
    { say: 'It works with 5 numbers too. Two pairs make 18 each. The 9 in the middle is alone.', line: '3 + 6 + 9 + 12 + 15', clear: true, pic: pic(182, columns(3, 3, 5, 40, 14, [10, 10]) + box(86, 32, 40, 72, 'gone', S(11))) },
    { say: '9 is half of 18. So it counts as half a pair. 5 numbers make 2½ pairs.', line: '2½ × 18 = <b>45</b>' },
    { say: 'Now you do the work. Add 8 numbers. The first is 6, the last is 34, and each one is 4 more than the one before.', line: '6 + 10 + 14 + … + 34', clear: 'more', pic: pic(182, columns(6, 4, 8, 29, 7, [13, 13, 13, 13])) },
    { ask: 'Two numbers make one pair. How many pairs do 8 numbers make?', say: '8 ÷ 2 is 4. So there are 4 pairs.', line: '8 ÷ 2 = <b>4</b>', miss: [[8, 'That is how many numbers there are. Two of them make one pair.'], [16, 'That is 8 × 2. Two numbers make one pair, so divide.']] },
    { ask: 'Take the first and the last number. What do they make together?', say: '6 + 34 is 40. Every pair makes 40.', line: '6 + 34 = <b>40</b>', miss: [[28, 'That is 34 − 6. Add them.']] },
    { ask: 'So there are 4 pairs of 40. What is the sum of all 8 numbers?', say: '4 × 40 is 160. That is the sum.', line: '4 × 40 = <b>160</b>', miss: [[44, 'That is 4 + 40. Multiply.'], [320, 'That is 8 × 40. There are only 4 pairs.']] },
  ],
  gsum: [
    { say: `Each number, or <b>term</b>, is 3 times the one before. That is a <b>geometric series</b>. Call its sum ${s}.`, pic: pic(112, sums()) },
    { say: `Multiply all of it by 3. Each number turns into the next one. Now you have 3${s}.` },
    { say: `Take ${s} away from 3${s}. The numbers that are in both cancel. Only two are left.`, line: `<u>3${s} − ${s}</u> = <u>${one(162)} − ${two(2)}</u>` },
    { say: `3${s} − ${s} is 2${s}, because 3 − 1 is 2. So divide both sides by 3 − 1.`, line: `<b>${s}</b> = <b>${F('162 − 2', '3 − 1')}</b>` },
    { say: '162 − 2 is 160, and 160 ÷ 2 is 80. You get the same when you add the four numbers.', line: `${s} = 160 ÷ 2 = <b>80</b>` },
    { say: 'Where does 162 come from? Start with 2 and multiply by 3 four times, once for each term.', line: `${s} = <u>${F(`${one('2 · 3⁴')} − ${two(2)}`, '3 − 1')}</u>`, clear: true },
    { say: 'Both numbers on top have a 2 in them: 2 · 3⁴ and 2 · 1. So put the 2 in front.', line: `${s} = <b>${two(2)} × ${F('3⁴ − 1', '3 − 1')}</b>` },
    { say: 'Now give them letters. The first term is <i>a</i>₁, you multiply by <i>r</i>, and there are <i>n</i> terms.', line: `${s} = ${two('<i>a</i><sub>1</sub>')} × ${F('<i>r<sup>n</sup></i> − 1', '<i>r</i> − 1')}`, clear: true, pic: pic(112, facts(2, 3, 4)) },
    { say: 'Now add 5 terms that start with 4, 12, 36. 12 ÷ 4 is 3, so you multiply by 3 each time.', line: `4 × ${F('<u>3⁵</u> − 1', '3 − 1')}`, clear: true, pic: pic(112, facts(4, 3, 5)) },
    { say: '3⁵ is 3 · 3 · 3 · 3 · 3. That is 243.', line: `= 4 × ${F('<u><b>243</b> − 1</u>', '<u>3 − 1</u>')}` },
    { say: '243 − 1 is 242, and 3 − 1 is 2.', line: `= 4 × <u>${F('<b>242</b>', '<b>2</b>')}</u>` },
    { ask: 'What does 242 ÷ 2 turn into?', say: 'Half of 242 is 121.', miss: [[484, 'That is 242 × 2. Divide.'], [240, 'That is 242 − 2. Divide.']], line: '= <u>4 × <b>121</b></u>' },
    { ask: 'What does 4 × 121 turn into?', say: '4 × 121 is 484. That is the sum of all 5 terms.', miss: [[125, 'That is 4 + 121. Multiply.']], line: '= <b>484</b>' },
    { say: 'Now you do the work. Add 2 + 8 + 32 + 128. That is 4 terms, and you multiply by 4 each time.', line: `2 × ${F('<u>4⁴</u> − 1', '4 − 1')}`, clear: 'more', pic: pic(112, facts(2, 4, 4)) },
    { ask: 'What does 4⁴ turn into?', say: '4⁴ is 4 · 4 · 4 · 4. That is 256.', line: `= 2 × ${F('<u><b>256</b> − 1</u>', '<u>4 − 1</u>')}`, miss: [[16, 'That is 4 · 4. Multiply four 4s.'], [64, 'That is only three 4s. Multiply four of them.']] },
    { say: '256 − 1 is 255, and 4 − 1 is 3.', line: `= 2 × <u>${F('<b>255</b>', '<b>3</b>')}</u>` },
    { ask: 'What does 255 ÷ 3 turn into?', say: '3 × 80 is 240, and 3 × 5 is 15. So it is 85.', line: '= <u>2 × <b>85</b></u>', miss: [[252, 'That is 255 − 3. Divide.'], [765, 'That is 255 × 3. Divide.']] },
    { ask: 'What does 2 × 85 turn into?', say: '2 × 85 is 170. That is the sum of all 4 terms.', line: '= <b>170</b>', miss: [[87, 'That is 2 + 85. Multiply.']] },
  ],
  radian: [
    { say: 'The orange line is the <b>radius</b>. It goes from the middle of the circle to the edge.', pic: pic(190, laid()) },
    { say: 'Bend it along the edge. The angle that it covers is 1 <b>radian</b>.' },
    { say: 'Go on until half a turn. The radius fits 3 times and a bit more.' },
    { say: 'The whole edge is 2 × π × radius. So half of it is π × radius. The radius fits π times, about 3.14.', line: '180° = π radians' },
    { say: 'Divide both sides by 180. Now you know how much 1 degree is.', line: `1° = ${F('π', 180)} radians` },
    { say: 'So 120° is 120 of those.', line: `<u>120 × ${F('π', 180)}</u>`, clear: true, pic: pic(190, slices(3, 2, say(0, 8, '120°', 'big2', S(6, 7)) + G(S(8), over(0, 0, '2π', 3)))) },
    { say: 'Write it as one fraction.', line: `= <u><b>${F('120π', 180)}</b></u>` },
    { say: 'Divide 120 and 180 by 60. So 120° is two thirds of π, or two thirds of the half turn.', line: `= <b>${F('2π', 3)}</b>` },
    { say: 'Now back to degrees. π radians is half a turn. So put in 180° for π.', line: `<u>${F('3π', 4)} radians</u>`, clear: true, pic: pic(190, slices(4, 3, G(S(9, 11), over(0, 0, '3π', 4)) + say(0, 8, '135°', 'big2', S(12)))) },
    { say: '3π turns into 3 · 180°.', line: `= <b>${F('<u>3 · 180°</u>', 4)}</b>` },
    { ask: 'What does 3 · 180 turn into?', say: '3 · 180 is 540.', miss: [[183, 'That is 3 + 180. Multiply.'], [360, 'That is 2 · 180. Add one more 180.']], line: `= <u>${F('<b>540°</b>', 4)}</u>` },
    { ask: 'What does 540 ÷ 4 turn into?', say: 'Half of 540 is 270, and half of 270 is 135.', miss: [[270, 'That is 540 ÷ 2. Halve it once more.']], line: '= <b>135°</b>' },
    { say: 'Now you do the work. What is 150° in radians? It is 150 of the 180 degrees that make π.', line: `<u>${F(150, 180)}</u> π`, clear: 'more', pic: pic(190, slices(6, 5, say(0, 8, '150°', 'big2', S(13, 13)) + G(S(14), over(0, 0, '5π', 6)))) },
    { ask: 'Divide 150 and 180 by 30. Which fraction do you get?', say: `150 ÷ 30 is 5, and 180 ÷ 30 is 6. So 150° is ${F(5, 6)} of π.`, line: `= <b>${F(5, 6)}</b> π`, miss: [[6 / 5, 'Turn it around. The 150 is on top.'], [5, 'That is only the top. Divide 180 by 30 too.']] },
    { say: 'Now back to degrees. π radians is half a turn. So put in 180° for π.', line: `<u>${F('2π', 5)} radians</u>`, clear: true, pic: pic(190, slices(5, 2, G(S(15, 17), over(0, 0, '2π', 5)) + say(0, 8, '72°', 'big2', S(18)))) },
    { say: '2π turns into 2 · 180°.', line: `= <b>${F('<u>2 · 180°</u>', 5)}</b>` },
    { ask: 'What does 2 · 180 turn into?', say: '2 · 180 is 360. That is a whole turn.', line: `= <u>${F('<b>360°</b>', 5)}</u>`, miss: [[182, 'That is 2 + 180. Multiply.']] },
    { ask: 'What does 360 ÷ 5 turn into?', say: '5 · 70 is 350, and 5 · 2 is 10. So it is 72.', line: '= <b>72°</b>', miss: [[70, '5 · 70 is 350. There are 10 more to divide by 5.'], [355, 'That is 360 − 5. Divide.']] },
  ],
  sin2: [
    { say: 'This is part of a circle with radius 1. The line to its edge makes an angle. We call it θ (“theta”).', pic: pic(188, unit()) },
    { say: 'Go straight down. Now there is a right triangle. Its longest side, the <b>hypotenuse</b>, is 1.' },
    { say: 'Sine is the side across from θ, divided by the longest side. That is 1, so this side is just sin θ.', line: `sin θ = ${F('across', 1)}` },
    { say: 'Cosine is the short side next to θ, divided by the longest side. So this side is cos θ.', line: `cos θ = ${F('next to', 1)}` },
    { say: 'Use the Pythagorean theorem. Square both short sides and add. You get the longest side squared.', line: '<u>(sin θ)²</u> + <u>(cos θ)²</u> = <u>1²</u>', clear: true },
    { say: '(sin θ)² is written sin² θ, and 1² is 1.', line: '<b>sin² θ</b> + <b>cos² θ</b> = <b>1</b>' },
    { say: 'What if θ is between 90° and 180°? Then the point is left of the center. So cos θ is negative.', pic: pic(188, wide()) },
    { say: 'But the minus goes away when you square. The longest side is still 1. So it is true all the way around.' },
    { say: `Now use it. Here sin θ is ${F(3, 5)}. Square it: 3 × 3 is 9, and 5 × 5 is 25.`, line: `${F(9, 25)} + cos² θ = 1`, clear: true, pic: pic(188, unit([3, 4, 5], 9, 12)) },
    { say: `Take ${F(9, 25)} from both sides.`, line: `cos² θ = <u>1 − ${F(9, 25)}</u>` },
    { ask: `1 is ${F(25, 25)}. Take ${F(9, 25)} away. What is left?`, say: 'Take 9 of the 25 parts away, and 16 are left.', line: `cos² θ = <b>${F(16, 25)}</b>`, miss: [[16, 'These are parts of 25. So write 16 over 25.'], [34 / 25, `That is 1 + ${F(9, 25)}. Take it away.`]] },
    { ask: 'That is cos θ squared. Take the square root of 16 and of 25. What is cos θ?', say: '4 · 4 is 16, and 5 · 5 is 25. So the square root is four fifths.', line: `cos θ = <b>${F(4, 5)}</b>`, miss: [[8 / 25, 'That is half of 16, over 25. Which number times itself is 16?'], [4 / 25, 'Take the square root of 25 too.'], [16 / 25, 'That is cos² θ. Take the square root.']] },
    { say: 'Could it be negative? Not here. θ is less than 90°, an <b>acute</b> angle. So cos θ is the length of a side.' },
    { say: `Now you do the work. θ is acute, and sin θ is ${F(5, 13)}. What is cos θ?`, line: 'sin² θ + cos² θ = 1', clear: 'more', pic: pic(188, unit([5, 12, 13], 14, 17)) },
    { ask: `Square ${F(5, 13)}. What is sin² θ?`, say: '5 · 5 is 25, and 13 · 13 is 169.', line: `sin² θ = <b>${F(25, 169)}</b>`, miss: [[25 / 13, 'Square the 13 too.'], [5 / 169, 'Square the 5 too.'], [10 / 13, 'That is 5 · 2. A square is 5 · 5.'], [5 / 13, 'That is sin θ. Multiply it by itself.']] },
    { ask: `The two squares make 1, and 1 is ${F(169, 169)}. How much is left for cos² θ?`, say: '169 − 25 is 144.', line: `cos² θ = 1 − ${F(25, 169)} = <b>${F(144, 169)}</b>`, miss: [[144, 'These are parts of 169. So write 144 over 169.'], [194 / 169, `That is 1 + ${F(25, 169)}. Take it away.`]] },
    { ask: 'Take the square root of 144 and of 169. What is cos θ?', say: '12 · 12 is 144, and 13 · 13 is 169.', line: `cos θ = <b>${F(12, 13)}</b>`, miss: [[72 / 169, 'That is half of 144, over 169. Which number times itself is 144?'], [12 / 169, 'Take the square root of 169 too.'], [144 / 169, 'That is cos² θ. Take the square root.']] },
  ],
  perm: [
    { say: '5 runners race for gold, silver and bronze. How many ways can it end? The order matters.', pic: pic(178, race()) },
    { say: 'Who can win gold? Any of the 5 runners. So there are 5 choices.' },
    { say: 'Now 4 runners are left for silver. That is 4 choices for each winner. So multiply.', line: '5 × 4' },
    { say: 'Then 3 runners are left for bronze. So multiply by 3.', line: '<u>5 × 4</u> <b>× 3</b>' },
    { ask: 'What does 5 × 4 turn into?', say: '5 × 4 is 20. So there are 20 ways for gold and silver.', miss: [[9, 'That is 5 + 4. Multiply.']], line: '= <u><b>20</b> × 3</u>' },
    { ask: 'What does 20 × 3 turn into?', say: '20 × 3 is 60. There are 60 orders. Each one is called a <b>permutation</b>.', miss: [[23, 'That is 20 + 3. Multiply.']], line: '= <b>60</b>' },
    { say: 'The rule uses the sign <b>!</b>, called <b>factorial</b>. 5! means: multiply from 5 down to 1.', line: '5! = 5 × 4 × 3 × 2 × 1', clear: true },
    { say: '5! goes on too long. Only 3 runners win something. The 2 × 1 is for the 2 runners who get nothing.', line: `5! = 5 × 4 × 3 × ${two('2 × 1')}`, clear: true },
    { say: '2 × 1 is 2!. So divide by 2! to take that part away.', line: `<u>${F('5!', two('2!'))}</u>`, clear: true },
    { say: 'Write out what the two ! signs mean.', line: `= <u><b>${F('5 × 4 × 3 × 2 × 1', '2 × 1')}</b></u>` },
    { say: '2 × 1 is on the top and on the bottom, so it cancels. Only the three places are left.', line: '= <b>5 × 4 × 3</b>' },
    { say: 'In the rule, <i>n</i> is the 5 runners, and <i>r</i> is the 3 places. So <i>n</i> − <i>r</i> is 2, the runners who get nothing.', line: `${F('<i>n</i>!', `(<i>n</i> − ${r})!`)} = ${F('5!', '(5 − 3)!')}`, clear: true },
    { say: 'Now you do the work. 8 runners race for gold, silver and bronze. How many ways can it end? 8 of them can win gold.', line: '8', clear: 'more', pic: pic(112, places([8, 7, 6], 13)) },
    { ask: 'One runner has gold. How many are left for silver?', say: '7 are left. Each of the 8 winners goes with each of these 7. So multiply.', line: '8 × <b>7</b>', miss: [[8, 'The winner of gold cannot get silver too.'], [5, 'Now there are 8 runners, and one of them has gold.']] },
    { ask: 'How many are left for bronze?', say: 'Two runners have won something. So 6 are left.', line: '<u>8 × 7</u> × <b>6</b>', miss: [[7, 'Two runners have won something already.'], [8, 'Two runners have won something already.']] },
    { ask: 'What does 8 × 7 turn into?', say: '8 × 7 is 56.', line: '= <u><b>56</b> × 6</u>', miss: [[15, 'That is 8 + 7. Multiply.'], [54, 'That is 9 × 6. 7 × 7 is 49, and one more 7 comes to it.']] },
    { ask: 'What does 56 × 6 turn into?', say: '50 × 6 is 300, and 6 × 6 is 36. So there are 336 ways.', line: '= <b>336</b>', miss: [[62, 'That is 56 + 6. Multiply.'], [306, 'The 6 in 56 is multiplied by 6 too.']] },
  ],
  comb: [
    { say: 'Choose 2 people from 5 for a team. How many teams are there?', pic: pic(172, [...'ABCDE'].map((t, i) => tile(28 + 55 * i, 64, t, 'k1')).join('')) },
    { say: 'Choose a first person: 5 choices. Then a second one: 4 choices. Here are all the ways.', line: '5 × 4 = <b>20</b>', pic: pic(172, pairs()) },
    { say: 'But in a team, the order does not matter. AB and BA are the same two people.' },
    { ask: 'Every team is in the list twice. So divide by 2. How many teams are there?', say: 'There are 10 teams. Each one is called a <b>combination</b>.', miss: [[40, 'That is 20 × 2. Every team was counted twice, so divide.'], [18, 'That is 20 − 2. Divide.']], line: '20 ÷ 2 = <b>10</b>' },
    { say: 'Now choose 3 people from 7. If the order matters, there are 7 × 6 × 5 ways.', line: '7 × 6 × 5 = <b>210</b>', clear: true, pic: pic(172, orders('ABCDEFG', 5, 6)) },
    { say: 'Take one team: A, B and C. How many orders does it have? 3 choices, then 2, then 1.', line: '3 × 2 × 1 = <b>6</b>' },
    { ask: 'So every team was counted 6 times. How many teams are there?', say: '210 ÷ 6 is 35. There are 35 teams.', miss: [[70, 'That is 210 ÷ 3. Every team has 6 orders, so divide by 6.'], [204, 'That is 210 − 6. Divide.'], [1260, 'That is 210 × 6. Divide.']], line: '210 ÷ 6 = <b>35</b>' },
    { say: 'The rule says the same with the sign <b>!</b>, called <b>factorial</b>. It means: multiply down to 1.', line: '3! = 3 × 2 × 1', clear: true },
    { say: 'You need 7 × 6 × 5, but 7! goes on. The orange part is for the 4 people who are not chosen.', line: `7 × 6 × 5 × ${two('4 × 3 × 2 × 1')}`, clear: true },
    { say: 'The orange part is 4!. So divide by 4!, and it cancels. 7 × 6 × 5 is left.', line: `${F('7!', two('4!'))} = 7 × 6 × 5` },
    { say: 'Divide by 3! too, because each team has 3! orders.', line: `${F('7!', '3! × 4!')} = ${F('7 × 6 × 5', '3 × 2 × 1')} = <b>35</b>` },
    { say: 'In the rule, <i>n</i> is the 7 people, and <i>r</i> is the 3 you choose. So <i>n</i> − <i>r</i> is 4, the ones who are not chosen.', line: `${F('<i>n</i>!', `${r}! (<i>n</i> − ${r})!`)} = ${F('7!', '3! (7 − 3)!')}`, clear: true },
    { say: 'Now you do the work. Choose 3 people from 8 for a team. How many teams are there? First count as if the order matters.', line: '8 × 7 × 6', clear: 'more', pic: pic(172, orders('ABCDEFGH', 13, 15)) },
    { ask: 'What is 8 × 7 × 6?', say: '8 × 7 is 56, and 56 × 6 is 336.', line: '8 × 7 × 6 = <b>336</b>', miss: [[21, 'That is 8 + 7 + 6. Multiply.'], [56, 'That is 8 × 7. Now multiply by 6.']] },
    { ask: 'Take one team: A, B and C. How many orders does it have?', say: '3 choices, then 2, then 1. That makes 6 orders.', line: '3 × 2 × 1 = <b>6</b>', miss: [[3, 'ABC and ACB both start with A. Count all the orders.'], [9, 'That is 3 × 3. Nobody can be in two places. So there are 3 choices, then 2, then 1.']] },
    { ask: 'So every team was counted 6 times. How many teams are there?', say: '336 ÷ 6 is 56. There are 56 teams.', line: '336 ÷ 6 = <b>56</b>', miss: [[112, 'That is 336 ÷ 3. Every team has 6 orders, so divide by 6.'], [330, 'That is 336 − 6. Divide.']] },
  ],
};

// 4 × 9 is 2 · 2 · 3 · 3. The 2s and the 3s come together in pairs that are 6.
function sixes() {
  const at: [t: number, k: string, x0: number, close: number, pair: number][] = [[2, 'k1', 38, 28, 14], [2, 'k1', 86, 28, 94], [3, 'k2', 190, -28, -90], [3, 'k2', 238, -28, -10]];
  return at.map(([t, k, x0, close, pair]) => tile(x0, 34, t, k, M({ 3: 'none', 4: `translateX(${close}px)`, 6: `translateX(${pair}px)` }))).join('')
    + G(S(3, 3), say(84, 22, '4', 't1 big2') + say(236, 22, '9', 't2 big2')) + say(160, 22, '4 × 9', 'big2', S(4, 4)) + say(160, 22, '36', 'big2', S(5)) + G(S(6), say(98, 104, '6', 'big2') + say(226, 104, '6', 'big2'));
}
// The same number n times. From one step on, each one is `per` smaller numbers.
function groups(n: number, whole: number, small: number, from: number, all: string, per = 2) {
  const w = [88, 66, 52][n - 3], gap = n === 3 ? 16 : 8, x0 = 160 - (n * w + (n - 1) * gap) / 2, h = (w - 4 * (per - 1)) / per;
  return pic(88, each(n, i => { const at = x0 + (w + gap) * i; return tile(at, 8, whole, 'k0', S(from - 4, from - 1), w) + G(S(from), each(per, k => tile(at + (h + 4) * k, 8, small, 'k1', '', h))); }) + say(160, 80, all, 't1', S(from + 1)));
}
// The powers of a small number at equal distances. A big jump is the same as `per` small ones.
function ruler(small: number, per: number, n: number, goal: number, from: number, count: number) {
  const at = (k: number) => 26 + 268 * k / n, y = 112;
  return pic(150, line(`M14 ${y}H306`, 'w0') + each(n + 1, k => G(k % per && k !== goal ? S(from) : '', line(`M${px(at(k))} ${y - 5}v10`, 'w0') + say(at(k), y + 26, small ** k, k === goal ? 'big2' : '')))
    + each(n / per, k => hop(at(per * k) + 3, at(per * (k + 1)) - 3, y - 12, 62, 'w2') + say(at(per * (k + .5)), y - 82, `× ${small ** per}`, 't2')) + G(S(from), each(goal, k => hop(at(k) + 3, at(k + 1) - 3, y - 12, 22) + say(at(k + .5) - 2, y - 13, k + 1, 'sm t1', S(count)))));
}
// An arrow that points to 1. Every i turns it by 90°.
function turns() {
  const cx = 160, cy = 96, R = 62;
  return pic(192, line(`M${cx - R - 22} ${cy}H${cx + R + 22}`, 'thin2') + line(`M${cx} ${cy - R - 8}V${cy + R + 8}`, 'thin2', S(3)) + arc(cx, cy, R, 0, 359.9, 'thin2') + say(cx + R + 18, cy - 8, '1', 'big2') + say(cx - R - 20, cy - 8, '−1', 'big2') + say(cx + 14, cy - R - 10, 'i', 'v big2', S(3)) + say(cx + 18, cy + R + 22, '−<tspan class="v">i</tspan>', 'big2', S(5))
    + arc(cx, cy, 24, 0, 180, 'w2', S(2, 2)) + arc(cx, cy, 24, 0, 90, 'w2', S(3, 3)) + arc(cx, cy, 24, 90, 180, 'w2', S(4, 4)) + arc(cx, cy, 24, 180, 270, 'w2', S(5, 5)) + arc(cx, cy, 24, 270, 359, 'w2', S(6, 6)) + arc(cx, cy, 24, 0, 180, 'w2', S(9, 9))
    + G(`transform="translate(${cx} ${cy})"`, G(M({ 1: 'rotate(0deg)', 2: 'rotate(-180deg)', 3: 'rotate(-90deg)', 4: 'rotate(-180deg)', 5: 'rotate(-270deg)', 6: 'rotate(-360deg)', 9: 'rotate(-540deg)', 10: 'rotate(-720deg)' }), line(`M0 0H${R - 2}m-12 -8l12 8l-12 8`, 'w1 w9'))) + dot(cx, cy, 'ink', 5));
}
// The four numbers around the circle, and an arrow. at: how far it has turned from each step on.
function compass(at: Record<number, number>) {
  const cx = 160, cy = 96, R = 62;
  return pic(192, line(`M${cx - R - 22} ${cy}H${cx + R + 22}M${cx} ${cy - R - 8}V${cy + R + 8}`, 'thin2') + arc(cx, cy, R, 0, 359.9, 'thin2') + say(cx + R + 18, cy - 8, '1', 'big2') + say(cx - R - 20, cy - 8, '−1', 'big2') + say(cx + 14, cy - R - 10, 'i', 'v big2') + say(cx + 18, cy + R + 22, '−<tspan class="v">i</tspan>', 'big2')
    + G(`transform="translate(${cx} ${cy})"`, G(M(Object.fromEntries(Object.entries(at).map(([step, d]) => [step, `rotate(${d}deg)`]))), line(`M0 0H${R - 2}m-12 -8l12 8l-12 8`, 'w1 w9'))) + dot(cx, cy, 'ink', 5));
}
// (x − a) · q and the remainder. When x is a, the first part is gone.
function shrink(from: number, a: number, gone: number, all: Html, put: Html, done: number, left: number) {
  const at = (to: string) => M({ [from]: 'none', [gone]: to }), first = (t: Html, k: string) => say(124, 76, `(${t} ${a < 0 ? '+' : '−'} ${Math.abs(a)}) · <tspan class="v">q</tspan>`, 'big2', k);
  return G('transform="translate(24 44)"', G(at('scaleX(0)'), box(0, 0, 200, 50, 'k1'))) + (gone > from + 1 ? first(vx, S(from, from)) + first(neg(a), S(from + 1, gone - 1)) : first(vx, S(from, from)))
    + G(at('translateX(-100px)'), box(224, 44, 72, 50, 'k2') + say(260, 76, 'r', 'v big2', S(from, done - 1)) + say(260, 76, left, 'big2', S(done))) + say(160, 28, all, 'big2', S(from, from)) + say(160, 28, put, 'big2', S(from + 1));
}
// A big cube with a small one cut out of its front corner.
function notch() {
  const x0 = 84, y0 = 158, A = 108, B = 40, dx = .36, dy = .3, at = (a: number, b: number, d: number): Point => [x0 + a + d * dx, y0 - b - d * dy];
  return shape([at(0, 0, 0), at(A, 0, 0), at(A, A - B, 0), at(A - B, A - B, 0), at(A - B, A, 0), at(0, A, 0)], 'k1') + shape([at(A, 0, 0), at(A, 0, A), at(A, A, A), at(A, A, B), at(A, A - B, B), at(A, A - B, 0)], 'k1 hi') + shape([at(0, A, 0), at(A - B, A, 0), at(A - B, A, B), at(A, A, B), at(A, A, A), at(0, A, A)], 'k0')
    + shape([at(A - B, A - B, B), at(A, A - B, B), at(A, A, B), at(A - B, A, B)], 'k2') + shape([at(A - B, A - B, 0), at(A - B, A - B, B), at(A - B, A, B), at(A - B, A, 0)], 'k2') + shape([at(A - B, A - B, 0), at(A, A - B, 0), at(A, A - B, B), at(A - B, A - B, B)], 'k2')
    + say(x0 - 16, y0 - A / 2 + 6, 'x', 'v big2') + say(258, 70, '2 · 2 · 2', 'sm t2');
}
// (x ∓ k) times x² ± kx + k², with a box for each pair. on: when the top, the first row, the second row and the crosses appear.
function table(k: string, sign: string, on: number[], sq: string, cube: string) {
  const X0 = 72, W = 76, Y = [42, 98], v = vx, other = sign === '−' ? '+' : '−', plain = (t: string) => t.replace('+ ', '').replace('− ', '−'), mid = (c: number) => X0 + W * c + W / 2;
  const cell = (c: number, row: number, t: string, cls: string) => say(mid(c), Y[row] + 34, t, `big2 ${cls}`);
  return each(6, i => box(X0 + W * (i % 3), Y[Math.floor(i / 3)], W, 52, i === 0 || i === 5 ? 'k1' : 'k0')) + say(44, Y[0] + 34, v, 'big2') + say(44, Y[1] + 34, plain(`${sign} ${k}`).replace(/^(?=\d)/, '+'), 'big2')
    + G(S(on[0]), say(mid(0), 28, pow(v, 2), 'big2') + say(mid(1), 28, `${other} ${k}${v}`, 'big2') + say(mid(2), 28, `+ ${sq}`, 'big2'))
    + G(S(on[1]), cell(0, 0, pow(v, 3), '') + cell(1, 0, plain(`${other} ${k}`) + pow(v, 2), '') + cell(2, 0, sq + v, '')) + G(S(on[2]), cell(0, 1, plain(`${sign} ${k}`) + pow(v, 2), '') + cell(1, 1, plain(`− ${sq}`) + v, '') + cell(2, 1, plain(`${sign} ${cube}`), ''))
    + G(S(on[3]), slash(mid(1), Y[0] + 26, 20) + slash(mid(0), Y[1] + 26, 20) + slash(mid(2), Y[0] + 26, 20) + slash(mid(1), Y[1] + 26, 20));
}
// The numbers of a series as columns. The first ones go on top of the last ones. on: when each pair does that.
function columns(first: number, d: number, n: number, w: number, gap: number, on: number[]) {
  const value = (i: number) => first + d * i, all = first + value(n - 1), u = 144 / all, step = w + gap, x0 = 160 - (n * step - gap) / 2, bottom = 176, half = Math.floor(n / 2), many = n > 5, size = many ? 'sm' : '';
  const column = (i: number, k: string, a = '') => G(a, box(x0 + step * i, bottom - u * value(i), w, u * value(i), k) + say(x0 + step * i + w / 2, bottom - 5, value(i), size));
  return G(M({ [on[0] - 1]: 'none', [on[half - 1]]: `translateX(${-step * half / 2}px)` }), each(half, i => column(n - half + i, 'k2')) + (n % 2 ? column(half, 'k0') : '') + each(half, i => column(i, 'k1', M({ [on[0] - 1]: 'none', [on[i]]: `translate(${step * (n - 1 - 2 * i)}px,${px(-u * value(n - 1 - i))}px)` })))
    + each(half, i => many && i ? '' : say(many ? x0 + step * (n - half / 2) - gap / 2 : x0 + step * (n - 1 - i) + w / 2, 24, many ? `${all} each` : all, 'big2', S(on[i] + (many ? 1 : 0)))));
}
// The sum, and 3 times the sum under it.
function sums() {
  const at = (i: number) => 82 + 55 * i, row = (y: number, from: number, name: string, cls: string) => say(58, y, name, 'end big2') + [2, 6, 18, 54, 162].slice(from, from + 4).map((t, i) => say(at(from + i), y, t, `big2 ${t === (from ? 162 : 2) ? cls : ''}`) + (i ? say(at(from + i) - (t > 99 ? 31 : 28), y, '+', 'mute') : '')).join('');
  const v = '<tspan class="v">S</tspan>';
  return row(40, 0, `${v} =`, 't2') + G(S(2), G(M({ 1: 'translate(-55px,-48px)', 2: 'none' }), row(88, 1, '', 't1')) + say(58, 88, `3${v} =`, 'end big2')) + G(S(3), each(3, i => slash(at(i + 1), 33, 15) + slash(at(i + 1), 81, 15)));
}
// What the numbers in the formula are.
function facts(a: number, b: number, n: number) {
  const v = (t: Html) => `<tspan class="v">${t}</tspan>`;
  return [[`${v('a')}<tspan dy=".25em" style="font-size:.7em">1</tspan><tspan dy="-.18em"> = ${a}</tspan>`, 'first term', 'k2', 't2'], [`${v('r')} = ${b}`, 'multiply by', 'k1', 't1'], [`${v('n')} = ${n}`, 'how many', 'k0', '']].map(([t, name, k, cls], i) => box(8 + 103 * i, 14, 98, 78, `${k}`, 'rx="9"') + say(57 + 103 * i, 52, t, `big ${cls}`) + say(57 + 103 * i, 80, name, 'sm')).join('');
}
// The radius, laid along the circle.
function laid() {
  const cx = 160, cy = 96, R = 72, D = 180 / Math.PI, ray = (d: number, k: string) => line(`M${cx} ${cy}L${polar(cx, cy, R, d).map(px).join(' ')}`, k), name = (d: number, t: Html | number, k = '') => { const [a, b] = polar(cx, cy, R + 15, d); return say(a, b + 6, t, k); };
  return arc(cx, cy, R, 0, 359.9, 'k0') + arc(cx, cy, R, 0, D, 'k2', S(2, 2), true) + ray(0, 'w2 w9') + say(cx + R / 2, cy + 22, 'radius', 'sm t2', S(1, 2)) + G(S(2), arc(cx, cy, R, 0, D, 'w2 w9') + ray(D, 'w0')) + say(cx + 34, cy - 14, '1', 'big2', S(2, 2))
    + G(S(3), arc(cx, cy, R, D, 2 * D, 'w1 w9') + arc(cx, cy, R, 2 * D, 3 * D, 'w2 w9') + arc(cx, cy, R, 3 * D, 180, 'w1 w9') + ray(2 * D, 'w0') + ray(3 * D, 'w0') + ray(180, 'w0') + name(.5 * D, 1) + name(1.5 * D, 2) + name(2.5 * D, 3) + say(cx, cy + 24, '180°'));
}
// Half a turn cut into n equal slices, with some of them filled.
function slices(n: number, filled: number, name: Html) {
  const cx = 160, cy = 154, R = 98, [a, b] = polar(cx, cy, R + 32, 180 * filled / n / 2);
  return each(n, i => arc(cx, cy, R, 180 / n * i, 180 / n * (i + 1), i < filled ? 'k1' : 'k0', '', true)) + arc(cx, cy, 26, 0, 180 * filled / n, 'w2') + G(`transform="translate(${px(a)} ${px(b)})"`, name) + say(cx, cy + 26, 'half a turn: 180° = π', 'sm');
}
// A quarter of a circle with radius 1, and the triangle in it. Its sides are up/all and along/all.
// With no numbers, its parts come one by one. With numbers, the lower side is asked from one step on and known at another.
function unit(sides?: [up: number, along: number, all: number], from = 1, known = 1) {
  const [up, along, all] = sides ?? [3, 4, 5], X0 = 92, Y0 = 138, R = 122, A = Math.atan2(up, along) * 180 / Math.PI, [a, b] = polar(X0, Y0, R, A), on = (n: number) => sides ? '' : S(n);
  return line(`M${X0 - 18} ${Y0}H${X0 + R + 22}M${X0} ${Y0 + 12}V${Y0 - R - 12}`, 'thin2') + arc(X0, Y0, R, -7, 97, 'w0') + shape([[X0, Y0], [a, Y0], [a, b]], 'k0', on(2)) + arc(X0, Y0, 30, 0, A, 'w0') + say(X0 + Math.max(44, 22 * along / up), Y0 - 9, 'θ', 'v')
    + line(`M${px(a)} ${px(b)}V${Y0}`, 'w1 w9', on(3)) + line(`M${X0} ${Y0}H${px(a)}`, 'w2 w9', on(4)) + line(`M${px(a) - 12} ${Y0}v-12h12`, 'w0', on(2)) + line(`M${X0} ${Y0}L${px(a)} ${px(b)}`, 'w0') + dot(a, b, 'ink', 6) + say((X0 + a) / 2 - 12, (Y0 + b) / 2 - 10, '1', 'big2')
    + (sides ? over(a + 50, (Y0 + b) / 2 - 3, up, all, 't1') + say((X0 + a) / 2, Y0 + 26, '?', 't2 big2', S(from, known - 1)) + G(S(known), over((X0 + a) / 2, Y0 + 27, along, all, 't2')) : say(a + 50, Y0 - 32, 'sin θ', 't1', S(3)) + say(X0 + 49, Y0 + 24, 'cos θ', 't2', S(4)));
}
// The same circle with an angle of 143.13°. The point is at −4/5 and 3/5.
function wide() {
  const X0 = 190, Y0 = 138, R = 110, A = 143.13, [a, b] = polar(X0, Y0, R, A), [tx, ty] = polar(X0, Y0, 45, 65);
  return line(`M${X0 - R - 16} ${Y0}H${X0 + R + 14}M${X0} ${Y0 + 12}V${Y0 - R - 12}`, 'thin2') + arc(X0, Y0, R, -7, 187, 'w0') + shape([[X0, Y0], [a, Y0], [a, b]], 'k0') + arc(X0, Y0, 28, 0, A, 'w0') + say(tx, ty + 6, 'θ', 'v')
    + line(`M${px(a)} ${px(b)}V${Y0}`, 'w1 w9') + line(`M${X0} ${Y0}H${px(a)}`, 'w2 w9') + line(`M${px(a) + 12} ${Y0}v-12h-12`, 'w0') + line(`M${X0} ${Y0}L${px(a)} ${px(b)}`, 'w0') + dot(a, b, 'ink', 6) + say(X0 - R * .4 + 12, Y0 - R * .3 - 10, '1', 'big2') + say(a - 28, Y0 - 24, 'sin θ', 't1 end') + say(X0 - 44, Y0 + 24, 'cos θ', 't2');
}
// Three places and five runners. B, D and A get the places.
function race() {
  const slot = (i: number) => 58 + 80 * i, home = (i: number) => 28 + 55 * i, order = [1, 3, 0];
  return ['gold', 'silver', 'bronze'].map((t, i) => box(slot(i) - 4, 28, 52, 52, 'gone', 'rx="9"') + say(slot(i) + 22, 18, t, 'sm') + say(slot(i) + 22, 104, 5 - i, 'big2 t2', S(2 + i))).join('')
    + [...'ABCDE'].map((t, i) => { const k = order.indexOf(i); return tile(home(i), 122, t, 'k1', k < 0 ? '' : M({ 1: 'none', [3 + k]: `translate(${slot(k) - home(i)}px,-90px)` })); }).join('');
}
// The three places, and how many runners can take each one. from: when the first number is there.
function places(counts: number[], from: number) {
  return ['gold', 'silver', 'bronze'].map((t, i) => tile(58 + 80 * i, 28, '', 'gone', '') + say(80 + 80 * i, 18, t, 'sm') + say(80 + 80 * i, 58, counts[i], 'big2 t2', S(from + i)) + say(80 + 80 * i, 94, i ? `${counts[i]} left` : `${counts[i]} runners`, 'sm', S(from + i))).join('');
}
// All pairs of two letters. AB and BA are on the two sides of the diagonal.
function pairs() {
  return each(25, i => {
    const a = Math.floor(i / 5), b = i % 5; if (a === b) return '';
    const cx = 48 + 46 * b, cy = 4 + 33 * a, name = 'ABCDE'[a] + 'ABCDE'[b], pair = a + b === 1, box1 = (k: string, at: string) => box(cx, cy, 42, 29, k, `rx="6" ${at}`);
    return box1('k0', S(2, a < b ? 3 : 99)) + (pair ? box1(a < b ? 'k1' : 'k2', S(3, 3)) : '') + (a < b ? box1('k1', S(4)) : '') + say(cx + 21, cy + 20, name, 'sm') + (a > b ? line(`M${cx + 6} ${cy + 23}l30 -17`, 'cross', S(4)) : '');
  });
}
// Some people, and the six orders of three of them. all: when the orders are there.
function orders(names: string, from: number, all: number) {
  const gap = 301 / names.length, w = gap - 4;
  return [...names].map((t, i) => tile(10 + gap * i, 6, t, 'k0', i < 3 ? S(from, all - 1) : '', w) + (i < 3 ? tile(10 + gap * i, 6, t, 'k1', S(all), w) : '')).join('')
    + G(S(all), ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'].map((t, i) => box(30 + 90 * (i % 3), 74 + 46 * Math.floor(i / 3), 80, 38, 'k1', 'rx="8"') + say(70 + 90 * (i % 3), 100 + 46 * Math.floor(i / 3), t, 'big2')).join(''));
}
