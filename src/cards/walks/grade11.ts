import { G, arc, box, dot, each, hop, line, over, polar, pow, px, say, shape, slash } from '../draw';
import type { Point } from '../draw';
import { F, X } from '../helpers';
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
    { say: '5 × 5 is 25. That is 2 jumps, so the log is 2.', line: `${log(one(5), 25)} = <b>2</b>` },
    { say: 'Now a number that is less than 1. Start at 1 and go back: divide by 2 again and again.', line: `${log(one(2), F(1, 8))} = <u>?</u>`, clear: true, pic: jumps([part(8), part(4), part(2), '1'], '÷ 2', ['−3', '−2', '−1'], 8, true) },
    { say: 'It takes 3 jumps. Multiplying counts as plus, so dividing counts as minus. The log is −3.', line: `${log(one(2), F(1, 8))} = <b>−3</b>` },
    { say: 'Written as a power: 2 to the power −3 is one eighth.', line: `${one(2)}<sup>${two('−3')}</sup> = ${F(1, 8)}` },
    { say: `The rule uses letters. Here the base <i>b</i> is 2, the number ${x} is 8, and the log <i>y</i> is 3.`, line: `<u>${log(one('b'), x)} = ${two('<i>y</i>')}</u>`, clear: true, pic: jumps(['1', '2', '4', '8'], '× 2', ['1', '2', '3'], 10) },
    { say: `This says the same as the power: <i>b</i> to the power <i>y</i> is ${x}.`, line: `<b>${one('<i>b</i>')}<sup>${two('<i>y</i>')}</sup> = ${x}</b>` },
  ],
  logprod: [
    { say: `${log(2, '')}counts how many 2s you multiply. 4 is ${times(2, 2)}, and 8 is ${times(2, 3)}.`, line: `${log(2, 4)} = <b>2</b>, ${log(2, 8)} = <b>3</b>`,
      pic: pic(112, G(M({ 1: 'none', 2: 'translateX(20px)' }), each(2, i => tile(22 + 48 * i, 34, 2, 'k1')) + say(68, 22, '4', 't1 big2') + say(68, 104, 'two 2s', 't1', S(1, 1)))
        + G(M({ 1: 'none', 2: 'translateX(-20px)' }), each(3, i => tile(158 + 48 * i, 34, 2, 'k2')) + say(228, 22, '8', 't2 big2') + say(228, 104, 'three 2s', 't2', S(1, 1))) + G(S(2), say(134, 22, '×', 'big2') + say(160, 104, 'five 2s'))) },
    { say: 'Multiply 4 by 8, and all the 2s come together. So the logs are added.', line: `${log(2, `(${one(4)} × ${two(8)})`)} = ${one(2)} + ${two(3)} = <b>5</b>` },
    { say: `Now ${log(6, 4)} + ${log(6, 9)}. You can’t get 4 or 9 by multiplying 6s. So these logs are not whole numbers.`, line: `<u>${log(6, 4)} + ${log(6, 9)}</u>`, clear: true, pic: pic(112, sixes()) },
    { say: 'Logs are exponents. So they still add when you multiply. The small base has to be the same.', line: `= <b>${log(6, '<u>(4 × 9)</u>')}</b>` },
    { say: '4 × 9 turns into 36.', line: `= <u>${log(6, '<b>36</b>')}</u>` },
    { say: `Each 2 goes with a 3 and makes 6. So 36 is ${times(6, 2)}, and the log is 2.`, line: '= <b>2</b>' },
    { say: 'Now a minus. Dividing undoes multiplying. So if you subtract the logs, you divide the numbers.', line: `<u>${log(2, 40)} − ${log(2, 5)}</u>`, clear: true,
      pic: pic(112, tile(64, 34, 5, 'k2') + each(3, i => tile(112 + 48 * i, 34, 2, 'k1')) + say(160, 22, '40', 'big2', S(7, 8)) + slash(86, 56, 24, S(9)) + say(182, 22, '8', 't1 big2', S(9)) + say(182, 104, 'three 2s', 't1', S(10))) },
    { say: 'So write one log with 40 ÷ 5 in it.', line: `= <b>${log(2, '<u>(40 ÷ 5)</u>')}</b>` },
    { say: `40 is 5\u00a0·\u00a0${times(2, 3)}. Divide by 5, and the 5 goes away. 8 is left.`, line: `= <u>${log(2, '<b>8</b>')}</u>` },
    { say: `8 is ${times(2, 3)}. So the log is 3.`, line: '= <b>3</b>' },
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
    { say: `9 is ${times(3, 2)}. So ${log(3, 9)} is 2.`, line: `= <u>${two(5)} × <b>2</b></u>` },
    { say: '5 × 2 turns into 10.', line: '= <b>10</b>' },
  ],
  chbase: [
    { say: `${log(8, 16)} asks: 8 to which power is 16? One jump of × 8 is too small. Two are too big.`, line: `${log(8, 16)} = ?`, pic: ruler(2, 3, 6, 4, 2, 3) },
    { say: 'So use smaller jumps. You can get to 8 and to 16 with jumps of × 2.' },
    { say: `Count the small jumps to 16. There are 4. That is ${log(2, 16)}.`, line: `${log(2, 16)} = <b>4</b>` },
    { say: `Count the small jumps to 8. There are 3. That is ${log(2, 8)}.`, line: `${log(2, 8)} = <b>3</b>` },
    { say: 'One big jump is 3 small ones. So divide 4 by 3. It is one big jump and a third of the next one.', line: `${log(8, 16)} = <b>${F(4, 3)}</b>` },
    { say: `Now ${log(9, 27)}. Which small jump gets to both? 9 is ${times(3, 2)} and 27 is ${times(3, 3)}. So use 3.`, line: `<u>${log(9, 27)}</u>`, clear: true, pic: ruler(3, 2, 4, 3, 6, 8) },
    { say: 'Write two logs with base 3. 27 goes on top. The old base, 9, goes to the bottom.', line: `= <b>${F(`<u>${log(3, 27)}</u>`, `<u>${log(3, 9)}</u>`)}</b>` },
    { say: '27 is 3 small jumps, and 9 is 2 small jumps.', line: `= ${F('<b>3</b>', '<b>2</b>')}` },
  ],
  ipow: [
    { say: `With the numbers you know, no number times itself is −1. So people made a new one: <b>${im}</b>.`, line: `${im} × ${im} = −1`, pic: turns() },
    { say: 'Look at the arrow. When you multiply by −1, it makes half a turn.', line: '1 × (−1) = <b>−1</b>' },
    { say: `Multiply by ${im} twice, and you get to −1 too. So one ${im} is half of that: a quarter turn.`, line: `${X(im, 1)} = <b>${im}</b>`, clear: true },
    { say: `Multiply by ${im} again. One more quarter turn, and you are at −1.`, line: `${X(im, 2)} = <b>−1</b>` },
    { say: `One more quarter turn. −1 times ${im} is −${im}.`, line: `${X(im, 3)} = <b>−${im}</b>` },
    { say: 'One more, and you are back at 1. From here on, everything repeats.', line: `${X(im, 4)} = <b>1</b>` },
    { say: `What is ${X(im, 10)}? That is 10 quarter turns. But every 4 of them bring you back to 1.`, line: `${X(im, 10)} = ?`, clear: true },
    { say: 'Two 4s fit in 10. That is 8 turns. They change nothing, so take them out.', line: '10 − 8 = <b>2</b>' },
    { say: 'Only the 2 turns that are left count. They take you from 1 to −1.', line: `${X(im, 10)} = ${X(im, 2)} = <b>−1</b>` },
    { say: `Now ${X(im, 12)}. 12 is three 4s. Take them out, and nothing is left.`, line: '12 − 12 = <b>0</b>', clear: true },
    { say: 'No turns are left. So you stay at 1.', line: `${X(im, 12)} = <b>1</b>` },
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
    { say: `8 − 6 + 4 is 6, so the remainder is 6. The rule calls the number that you put in <i>a</i>. Here it is 2.`, line: `${p}(2) = <b>6</b>` },
    { say: `Put 2 into ${X(x, 2)} − 4, and you get 0. So ${x} − 2 goes in exactly. Then ${x} − 2 is called a <b>factor</b>.`, line: `${X(x, 2)} − 4 = (${x} − 2) · (${x} + 2)`, clear: true, pic: pic(120, box(24, 44, 272, 50, 'k1') + say(160, 76, `(${vx} − 2) · (${vx} + 2)`, 'big2') + say(160, 28, pow(vx, 2, ' − 4'), 'big2')) },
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
    { say: `The rule uses letters. Here <i>a</i> is ${x} and <i>b</i> is 3. So <i>a</i>² is ${X(x, 2)}, <i>ab</i> is 3${x}, and <i>b</i>² is 9.` },
  ],
  asum: [
    { say: 'Add these four numbers. Each one is 4 more than the one before. That is an <b>arithmetic series</b>.', line: '3 + 7 + 11 + 15', pic: pic(182, columns(3, 4, 4, 50, 16, [2, 3])) },
    { say: 'Take the first and the last number. Together they make 18.', line: '3 + 15 = <b>18</b>', clear: true },
    { say: 'Now the next two. 7 is 4 more than 3, and 11 is 4 less than 15. So it is 18 again.', line: '7 + 11 = <b>18</b>' },
    { say: '4 numbers make 2 pairs.', line: '4 ÷ 2 = <b>2</b>' },
    { say: 'Each pair is 18. So multiply 2 by 18.', line: '2 × 18 = <b>36</b>' },
    { say: 'Now a series with 10 <b>terms</b>, or numbers. So <i>n</i> is 10. The first is 5, and the last is 32.', clear: true, pic: pic(182, columns(5, 3, 10, 24, 5, [7, 7, 7, 7, 7]) + say(46, 60, '<tspan class="v">n</tspan> = 10', 'big2')) },
    { say: '10 numbers make 10 ÷ 2 pairs. Every pair is as big as the first and the last together.', line: `<u>${F(10, 2)}</u> × <u>(5 + 32)</u>` },
    { say: '10 ÷ 2 is 5, and 5 + 32 is 37. So there are 5 pairs of 37.', line: '= <u><b>5</b> × <b>37</b></u>' },
    { say: '5 × 37 turns into 185.', line: '= <b>185</b>' },
    { say: 'It works with 5 numbers too. Two pairs make 18 each. The 9 in the middle is alone.', line: '3 + 6 + 9 + 12 + 15', clear: true, pic: pic(182, columns(3, 3, 5, 40, 14, [10, 10]) + box(86, 32, 40, 72, 'gone', S(11))) },
    { say: '9 is half of 18. So it counts as half a pair. 5 numbers make 2½ pairs.', line: '2½ × 18 = <b>45</b>' },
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
    { say: '242 ÷ 2 turns into 121.', line: '= <u>4 × <b>121</b></u>' },
    { say: '4 × 121 turns into 484. That is the sum of all 5 terms.', line: '= <b>484</b>' },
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
    { say: '3 · 180 turns into 540.', line: `= <u>${F('<b>540°</b>', 4)}</u>` },
    { say: '540 ÷ 4 turns into 135.', line: '= <b>135°</b>' },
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
    { say: `Now use it. Here sin θ is ${F(3, 5)}. Square it: 3 × 3 is 9, and 5 × 5 is 25.`, line: `${F(9, 25)} + cos² θ = 1`, clear: true, pic: pic(188, unit(true)) },
    { say: `Take ${F(9, 25)} from both sides.`, line: `cos² θ = <u>1 − ${F(9, 25)}</u>` },
    { say: `1 is ${F(25, 25)}. Take 9 of the 25 parts away, and 16 are left.`, line: `<u>cos² θ</u> = <u><b>${F(16, 25)}</b></u>` },
    { say: 'Take the square root of 16 and of 25. That makes 4 and 5.', line: `<b>cos θ</b> = <b>${F(4, 5)}</b>` },
    { say: 'Could it be negative? Not here. θ is less than 90°, an <b>acute</b> angle. So cos θ is the length of a side.' },
  ],
  perm: [
    { say: '5 runners race for gold, silver and bronze. How many ways can it end? The order matters.', pic: pic(178, race()) },
    { say: 'Who can win gold? Any of the 5 runners. So there are 5 choices.' },
    { say: 'Now 4 runners are left for silver. That is 4 choices for each winner. So multiply.', line: '5 × 4' },
    { say: 'Then 3 runners are left for bronze. So multiply by 3.', line: '<u>5 × 4</u> <b>× 3</b>' },
    { say: '5 × 4 turns into 20.', line: '= <u><b>20</b> × 3</u>' },
    { say: '20 × 3 turns into 60. There are 60 orders. Each one is called a <b>permutation</b>.', line: '= <b>60</b>' },
    { say: 'The rule uses the sign <b>!</b>, called <b>factorial</b>. 5! means: multiply from 5 down to 1.', line: '5! = 5 × 4 × 3 × 2 × 1', clear: true },
    { say: '5! goes on too long. Only 3 runners win something. The 2 × 1 is for the 2 runners who get nothing.', line: `5! = 5 × 4 × 3 × ${two('2 × 1')}`, clear: true },
    { say: '2 × 1 is 2!. So divide by 2! to take that part away.', line: `<u>${F('5!', two('2!'))}</u>`, clear: true },
    { say: 'Write out what the two ! signs mean.', line: `= <u><b>${F('5 × 4 × 3 × 2 × 1', '2 × 1')}</b></u>` },
    { say: '2 × 1 is on the top and on the bottom, so it cancels. Only the three places are left.', line: '= <b>5 × 4 × 3</b>' },
    { say: 'In the rule, <i>n</i> is the 5 runners, and <i>r</i> is the 3 places. So <i>n</i> − <i>r</i> is 2, the runners who get nothing.', line: `${F('<i>n</i>!', `(<i>n</i> − ${r})!`)} = ${F('5!', '(5 − 3)!')}`, clear: true },
  ],
  comb: [
    { say: 'Choose 2 people from 5 for a team. How many teams are there?', pic: pic(172, [...'ABCDE'].map((t, i) => tile(28 + 55 * i, 64, t, 'k1')).join('')) },
    { say: 'Choose a first person: 5 choices. Then a second one: 4 choices. Here are all the ways.', line: '5 × 4 = <b>20</b>', pic: pic(172, pairs()) },
    { say: 'But in a team, the order does not matter. AB and BA are the same two people.' },
    { say: 'Every team is in the list twice. So divide by 2. Each of the 10 teams is called a <b>combination</b>.', line: '20 ÷ 2 = <b>10</b>' },
    { say: 'Now choose 3 people from 7. If the order matters, there are 7 × 6 × 5 ways.', line: '7 × 6 × 5 = <b>210</b>', clear: true, pic: pic(172, orders()) },
    { say: 'Take one team: A, B and C. How many orders does it have? 3 choices, then 2, then 1.', line: '3 × 2 × 1 = <b>6</b>' },
    { say: 'So every team was counted 6 times. Divide by 6.', line: '210 ÷ 6 = <b>35</b>' },
    { say: 'The rule says the same with the sign <b>!</b>, called <b>factorial</b>. It means: multiply down to 1.', line: '3! = 3 × 2 × 1', clear: true },
    { say: 'You need 7 × 6 × 5, but 7! goes on. The orange part is for the 4 people who are not chosen.', line: `7 × 6 × 5 × ${two('4 × 3 × 2 × 1')}`, clear: true },
    { say: 'The orange part is 4!. So divide by 4!, and it cancels. 7 × 6 × 5 is left.', line: `${F('7!', two('4!'))} = 7 × 6 × 5` },
    { say: 'Divide by 3! too, because each team has 3! orders.', line: `${F('7!', '3! × 4!')} = ${F('7 × 6 × 5', '3 × 2 × 1')} = <b>35</b>` },
    { say: 'In the rule, <i>n</i> is the 7 people, and <i>r</i> is the 3 you choose. So <i>n</i> − <i>r</i> is 4, the ones who are not chosen.', line: `${F('<i>n</i>!', `${r}! (<i>n</i> − ${r})!`)} = ${F('7!', '3! (7 − 3)!')}`, clear: true },
  ],
};

// 4 × 9 is 2 · 2 · 3 · 3. The 2s and the 3s come together in pairs that are 6.
function sixes() {
  const at: [t: number, k: string, x0: number, close: number, pair: number][] = [[2, 'k1', 38, 28, 14], [2, 'k1', 86, 28, 94], [3, 'k2', 190, -28, -90], [3, 'k2', 238, -28, -10]];
  return at.map(([t, k, x0, close, pair]) => tile(x0, 34, t, k, M({ 3: 'none', 4: `translateX(${close}px)`, 6: `translateX(${pair}px)` }))).join('')
    + G(S(3, 3), say(84, 22, '4', 't1 big2') + say(236, 22, '9', 't2 big2')) + say(160, 22, '4 × 9', 'big2', S(4, 4)) + say(160, 22, '36', 'big2', S(5)) + G(S(6), say(98, 104, '6', 'big2') + say(226, 104, '6', 'big2'));
}
// The same number n times. From one step on, each one is two smaller numbers.
function groups(n: number, whole: number, half: number, from: number, all: string) {
  const w = n === 3 ? 88 : 52, gap = n === 3 ? 16 : 8, x0 = 160 - (n * w + (n - 1) * gap) / 2, h = (w - 4) / 2;
  return pic(88, each(n, i => { const at = x0 + (w + gap) * i; return tile(at, 8, whole, 'k0', S(from - 4, from - 1), w) + G(S(from), tile(at, 8, half, 'k1', '', h) + tile(at + h + 4, 8, half, 'k1', '', h)); }) + say(160, 80, all, 't1', S(from + 1)));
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
// (x − a) · q and the remainder. When x is a, the first part is gone.
function shrink(from: number, a: number, gone: number, all: Html, put: Html, done: number, left: number) {
  const at = (to: string) => M({ [from]: 'none', [gone]: to }), first = (t: Html | number, k: string) => say(124, 76, `(${t} − ${a}) · <tspan class="v">q</tspan>`, 'big2', k);
  return G('transform="translate(24 44)"', G(at('scaleX(0)'), box(0, 0, 200, 50, 'k1'))) + (gone > from + 1 ? first(vx, S(from, from)) + first(a, S(from + 1, gone - 1)) : first(vx, S(from, from)))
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
// A quarter of a circle with radius 1, and the triangle in it. With an angle of 36.87° its sides are exactly 3/5 and 4/5.
function unit(use = false) {
  const X0 = 92, Y0 = 138, R = 122, A = 36.87, [a, b] = polar(X0, Y0, R, A), on = (n: number) => use ? '' : S(n);
  return line(`M${X0 - 18} ${Y0}H${X0 + R + 22}M${X0} ${Y0 + 12}V${Y0 - R - 12}`, 'thin2') + arc(X0, Y0, R, -7, 97, 'w0') + shape([[X0, Y0], [a, Y0], [a, b]], 'k0', on(2)) + arc(X0, Y0, 30, 0, A, 'w0') + say(X0 + 44, Y0 - 9, 'θ', 'v')
    + line(`M${px(a)} ${px(b)}V${Y0}`, 'w1 w9', on(3)) + line(`M${X0} ${Y0}H${px(a)}`, 'w2 w9', on(4)) + line(`M${px(a) - 12} ${Y0}v-12h12`, 'w0', on(2)) + line(`M${X0} ${Y0}L${px(a)} ${px(b)}`, 'w0') + dot(a, b, 'ink', 6) + say(X0 + R * .4 - 12, Y0 - R * .3 - 10, '1', 'big2')
    + (use ? over(a + 50, Y0 - 40, 3, 5, 't1') + say(X0 + 49, Y0 + 26, '?', 't2 big2', S(9, 11)) + G(S(12), over(X0 + 49, Y0 + 27, 4, 5, 't2')) : say(a + 50, Y0 - 32, 'sin θ', 't1', S(3)) + say(X0 + 49, Y0 + 24, 'cos θ', 't2', S(4)));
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
// All pairs of two letters. AB and BA are on the two sides of the diagonal.
function pairs() {
  return each(25, i => {
    const a = Math.floor(i / 5), b = i % 5; if (a === b) return '';
    const cx = 48 + 46 * b, cy = 4 + 33 * a, name = 'ABCDE'[a] + 'ABCDE'[b], pair = a + b === 1, box1 = (k: string, at: string) => box(cx, cy, 42, 29, k, `rx="6" ${at}`);
    return box1('k0', S(2, a < b ? 3 : 99)) + (pair ? box1(a < b ? 'k1' : 'k2', S(3, 3)) : '') + (a < b ? box1('k1', S(4)) : '') + say(cx + 21, cy + 20, name, 'sm') + (a > b ? line(`M${cx + 6} ${cy + 23}l30 -17`, 'cross', S(4)) : '');
  });
}
// Seven people, and the six orders of three of them.
function orders() {
  return [...'ABCDEFG'].map((t, i) => tile(10 + 43 * i, 6, t, 'k0', i < 3 ? S(5, 5) : '', 39) + (i < 3 ? tile(10 + 43 * i, 6, t, 'k1', S(6), 39) : '')).join('')
    + G(S(6), ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'].map((t, i) => box(30 + 90 * (i % 3), 74 + 46 * Math.floor(i / 3), 80, 38, 'k1', 'rx="8"') + say(70 + 90 * (i % 3), 100 + 46 * Math.floor(i / 3), t, 'big2')).join(''));
}
