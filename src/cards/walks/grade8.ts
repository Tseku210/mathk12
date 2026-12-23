import { G, arc, box, cross, dot, each, grid, hop, line, nline, polar, pow, px, say, shape, slash } from '../draw';
import type { Point } from '../draw';
import { F, X } from '../helpers';
import { M, S, pic, strip } from '../walk';
import type { Stop } from '../types';

const x = '<i>x</i>', y = '<i>y</i>', [ir, ih] = ['r', 'h'].map(v => `<tspan class="v">${v}</tspan>`);
// The numbers of the first point and of the second one, in a line and in a picture.
const [x1, x2, y1, y2] = [x, y].flatMap(v => [1, 2].map(k => `${v}<sub>${k}</sub>`));
const low = (v: string, k: number, rest: string) => `<tspan class="v">${v}</tspan><tspan dy=".25em" style="font-size:.7em">${k}</tspan><tspan dy="-.18em">${rest}</tspan>`;
const pointName = (k: number) => `(${low('x', k, ', ')}${low('y', k, ')')}`, gap = (v: string) => low(v, 2, ' − ') + low(v, 1, '\u200b');
// The number and the letter of (2x)³, each in its own color.
const two = '<span class="c1">2</span>', ex = `<span class="c2">${x}</span>`;

/** A box of small blocks, w across, d deep and h tall. (x0, y0) is its front bottom left corner. */
function blocks(x0: number, y0: number, w: number, d: number, h: number, u: number, a = '') {
  const dx = .5 * u, dy = .34 * u, W = w * u, H = h * u, D: Point = [d * dx, d * dy];
  return G(a, box(x0, y0 - H, W, H, 'k1') + shape([[x0, y0 - H], [x0 + D[0], y0 - H - D[1]], [x0 + W + D[0], y0 - H - D[1]], [x0 + W, y0 - H]], 'k0') + shape([[x0 + W, y0], [x0 + W, y0 - H], [x0 + W + D[0], y0 - H - D[1]], [x0 + W + D[0], y0 - D[1]]], 'k1 hi')
    + line(each(w - 1, i => `M${px(x0 + u * (i + 1))} ${y0}v${-H}l${px(D[0])} ${px(-D[1])}`) + each(h - 1, i => `M${x0} ${px(y0 - u * (i + 1))}h${W}l${px(D[0])} ${px(-D[1])}`) + each(d - 1, i => `M${px(x0 + dx * (i + 1))} ${px(y0 - H - dy * (i + 1))}h${W}v${H}`), 'thin2'));
}

/** A cylinder. (cx, y0) is the middle of its bottom. */
const can = (cx: number, y0: number, r: number, h: number, cls = 'k0', a = '') => { const e = r * .26; return G(a, line(`M${cx - r} ${px(y0 - h)}V${y0}A${r} ${px(e)} 0 0 0 ${cx + r} ${y0}V${px(y0 - h)}Z`, cls) + `<ellipse cx="${cx}" cy="${px(y0 - h)}" rx="${r}" ry="${px(e)}" class="${cls}"/>`); };

// 18 × 22: a 20 by 20 square whose strip of 2 is drawn wider than it is.
const Q = 150, B = 26, QX = 66, QY = 30;

// The digits of a number in boxes, with the point below the line. at: how many digits are before the point, for each step.
const digits = (all: string, x0: number, a = '') => G(a, [...all].map((d, i) => say(x0 + 34 * i, 86, d, 'huge')).join(''));
const hops = (x0: number, from: number, to: number, steps: (i: number) => string) => { const d = Math.sign(to - from); return each(Math.abs(to - from), i => hop(x0 + 34 * (from + d * i) - 17, x0 + 34 * (from + d * (i + 1)) - 17, 112, -14, 'w2', steps(i))); };

// A four-sided shape with angles of 80°, 110°, 95° and 75°.
const QUAD: Point[] = [[50, 172], [69.1, 63.7], [214.1, 38.1], [250, 172]];
// Between which directions each of its angles is, and the direction of the line that cuts it in two.
const TURN: Point[] = [[0, 80], [-100, 10], [190, 285], [105, 180]], CUT = 39.2;

// A triangle with angles of 50°, 60° and 70°, and its bottom side made longer.
const EA: Point = [30, 170], EC: Point = [200, 170], EB: Point = [148.6, 28.7];

export const GRADE8: Record<string, Stop[]> = {
  prime: [
    { say: 'A <b>prime</b> number is bigger than 1, and only 1 and itself divide it. Is 97 prime?',
      pic: pic(180, say(160, 104, '97', 'huge') + say(160, 142, 'prime?', 't1')) },
    { say: 'You don’t have to try every number. Look at 36. The numbers that divide it come in pairs.', line: '36 = 1 × 36 = 2 × 18 …',
      pic: pic(180, [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]].map(([a, b], i) => box(86, 6 + 34 * i, 56, 28, 'k0', 'rx="7"') + box(86, 6 + 34 * i, 56, 28, 'k1', `rx="7" ${S(3)}`) + box(178, 6 + 34 * i, 56, 28, 'k0', 'rx="7"') + say(114, 27 + 34 * i, a) + say(160, 27 + 34 * i, '×') + say(206, 27 + 34 * i, b)).join('')) },
    { say: 'The small number in a pair is never above 6. Two numbers above 6 make 49 or more.', line: '7 × 7 = 49, too big' },
    { say: '6 × 6 is 36, so 6 is called the <b>square root</b> of 36.', line: '√36 = 6' },
    { say: 'Now 97. 10 × 10 is too big. So any pair other than 1 × 97 would have a small number below 10.', line: '√97 is just under 10', clear: true, pic: pic(180, tries()) },
    { say: 'Only try the primes below 10. If 4, 6 or 8 worked, 2 would work too. If 9 worked, 3 would too.', line: 'try 2, 3, 5, 7' },
    { say: 'Try 2. 97 is odd, so there is 1 left over.', line: '97 = 2 × 48 + 1' },
    { say: 'Try 3. 3 × 32 is 96, so there is 1 left over.', line: '97 = 3 × 32 + 1' },
    { say: 'Try 5. 5 × 19 is 95, so there are 2 left over.', line: '97 = 5 × 19 + 2' },
    { say: 'Try 7. 7 × 13 is 91, so there are 6 left over.', line: '97 = 7 × 13 + 6' },
    { say: 'None of them worked. So 97 is prime.', line: '<b>97 is prime</b>' },
  ],
  nfactors: [
    { say: 'Break 12 into prime numbers. 12 is 2 × 6, and 6 is 2 × 3.', line: '12 = <u>2 × 2</u> × <u>3</u>',
      pic: pic(176, G(S(3), box(84, 74, 40, 34, 'k1', 'rx="8"') + box(144, 132, 40, 34, 'k1', 'rx="8"')) + line('M152 44L112 76M168 44L208 76M200 100L170 132M216 100L246 132', 'w0') + say(160, 36, '12', 'big') + say(104, 98, '2', 'big t1') + say(208, 98, '6', 'big') + say(164, 156, '2', 'big t1') + say(252, 156, '3', 'big t2')) },
    { say: `Write it with exponents. There are two 2s, so that is ${X(2, 2)}. There is one 3, so that is ${X(3, 1)}.`, line: `12 = <b>${X(2, 2)}</b> × <b>${X(3, 1)}</b>` },
    { say: 'A <b>factor</b> is a number that divides 12. It is made from the same pieces. 4 is 2 × 2.' },
    { say: 'How many 2s can a factor use? None, one or two. That is 3 choices.', line: '2s: <b>3</b> choices', clear: true, pic: pic(176, choices()) },
    { say: 'How many 3s can it use? None or one. That is 2 choices.', line: '3s: <b>2</b> choices' },
    { say: 'Each box takes one choice from the side and one from the top. One 2 and one 3 make 2 × 3 = 6.' },
    { say: 'The first box has no 2 and no 3. That leaves just 1, and 1 divides every number.' },
    { say: '3 rows and 2 columns make 6 boxes. So 12 has 6 factors.', line: '3 × 2 = <b>6</b>' },
    { say: 'Now a shortcut. The exponents are 2 and 1. Add 1 to each, because “none” is a choice too.', line: '<u>(2 + 1)</u> × <u>(1 + 1)</u>', clear: true },
    { say: 'Then multiply. It is 3 choices times 2 choices.', line: '= <u><b>3</b> × <b>2</b></u>' },
    { say: '3 × 2 turns into 6. It is the same answer.', line: '= <b>6</b>' },
  ],
  nbrs: [
    { say: 'What is 18 × 22? Halfway between them is 20, the middle. Both are 2 away, so the <b>distance</b> is 2.', line: '18 × 22',
      pic: pic(196, (({ at, draw }) => draw + dot(at(18), 104) + dot(at(22), 104) + dot(at(20), 104, 'dot2', 9) + hop(at(20), at(18) + 2, 88, 17) + hop(at(20), at(22) - 2, 88, 17) + say(at(19), 58, '2', 't1') + say(at(21), 58, '2', 't1'))(nline(17, 23, 104))) },
    { say: 'So start with a square that is 20 by 20. That one is easy.', line: '20 × 20 = <b>400</b>',
      pic: pic(196, box(QX, QY, Q, Q - B, 'k0') + G(`transform="translate(${QX + Q / 2} ${QY + Q - B / 2})"`, G(M({ 2: 'none', 4: `translate(${Q / 2 + B / 2}px,${B / 2 - Q / 2}px) rotate(90deg)` }), box(-Q / 2, -B / 2, Q, B, 'k0') + box(-Q / 2, -B / 2, Q, B, 'k1 hi', S(3))))
        + G(S(5), box(QX + Q, QY + Q - B, B, B, 'k2') + say(QX + Q + B + 8, QY + Q - 6, '2 × 2', 'st t2')) + cross(QX + Q + B / 2, QY + Q - B / 2, 13, S(6))
        + G(S(2, 2), box(QX, QY, Q, Q, 'k1') + say(QX + Q / 2, QY + Q / 2 + 8, '400', 'big')) + say(QX + Q / 2, 22, '20', '', S(2, 3)) + G(S(2, 2), say(QX - 20, QY + Q / 2 + 6, '20')) + G(S(3), say(QX - 20, QY + (Q - B) / 2 + 6, '18')) + G(S(3, 3), say(QX - 16, QY + Q - 6, '2', 't1')) + G(S(4), say(QX + (Q + B) / 2, 22, '20 + 2 = 22'))) },
    { say: 'Cut a strip off the bottom. It is 2 tall. What is left is 18 tall.' },
    { say: 'Turn the strip and put it on the right side. Now the shape is 22 long.' },
    { say: 'The strip is 20 tall, but the shape is only 18 tall. So a little corner sticks out. It is 2 by 2.', line: '2 × 2 = <b>4</b>' },
    { say: '18 × 22 does not have that corner, so take it away.', line: '400 − 4 = <b>396</b>' },
  ],
  eprodpow: [
    // The math is the picture here, so there is no other one.
    { say: `The small 3 says how many copies to multiply. So take 3 copies of 2${x}.`, line: `<u>(${two}${ex})³</u>`,
      pic: strip(1, '') },
    { say: `(2${x})³ turns into 2${x} · 2${x} · 2${x}.`, line: `= <u><b>${two}${ex} · ${two}${ex} · ${two}${ex}</b></u>` },
    { say: `When you multiply, the order doesn’t matter. So put the 2s together and the ${x}’s together.`, line: `= <b><u>${two} · ${two} · ${two}</u> · ${ex} · ${ex} · ${ex}</b>` },
    { say: '2 · 2 · 2 turns into 8.', line: `= <b>8</b> <u>· ${ex} · ${ex} · ${ex}</u>` },
    { say: `${x} · ${x} · ${x} turns into ${x}³.`, line: `= 8<b>${ex}³</b>` },
    { say: `2 and ${x} are multiplied, so they are called <b>factors</b>. The 3 goes to both factors.`, line: `(${two}${ex})³ = <b>${two}³ · ${ex}³</b>`, clear: true },
    { say: `It is the same with any letters. ${x} and ${y} both get the small a.`, line: `(<span class="c1">${x}</span><span class="c2">${y}</span>)<sup>a</sup> = <b><span class="c1">${x}<sup>a</sup></span> · <span class="c2">${y}<sup>a</sup></span></b>`, clear: true },
  ],
  slope: [
    { say: '<b>Slope</b> says how steep a line is. This line goes through the points (4, 2) and (7, 8).', pic: pic(206, sloped([0, 0], [4, 2], [7, 8], [2, 3, 4])) },
    { say: `First go to the right. ${x} goes from 4 to 7. That is called the <b>run</b>.`, line: 'run: 7 − 4 = <b>3</b>' },
    { say: `Then go up. ${y} goes from 2 to 8. That is called the <b>rise</b>.`, line: 'rise: 8 − 2 = <b>6</b>' },
    { say: '3 steps to the right take you up 6. So each step takes you up 2. The slope is 2.', line: 'slope: 6 ÷ 3 = <b>2</b>' },
    { say: 'This line goes down. It goes through (−2, 4) and (1, −2).', clear: true, pic: pic(206, sloped([-4, -4], [-2, 4], [1, -2], [6, 7, 8])) },
    { say: `The run: ${x} goes from −2 to 1. Taking away −2 is the same as adding 2.`, line: 'run: 1 − (−2) = <b>3</b>' },
    { say: `The rise: ${y} goes from 4 to −2. That is 6 down, so the rise is negative.`, line: 'rise: −2 − 4 = <b>−6</b>' },
    { say: 'Each step to the right takes you down 2. A line that goes down has a negative slope.', line: 'slope: −6 ÷ 3 = <b>−2</b>' },
    { say: 'Now write it for any two points. A small 1 means the first point, and a small 2 means the second.', clear: true, pic: pic(206, sloped([0, 0], [4, 2], [7, 8], [10, 10, 99], true)) },
    { say: `The letter for slope is <i>m</i>. It is the rise divided by the run.`, line: `<i>m</i> = ${F('<u>rise</u>', '<u>run</u>')}` },
    { say: `The rise is the second ${y} minus the first ${y}. The run is the second ${x} minus the first ${x}.`, line: `<i>m</i> = ${F(`<b>${y2} − ${y1}</b>`, `<b>${x2} − ${x1}</b>`)}` },
  ],
  distf: [
    { say: 'How far is it from (1, 1) to (4, 5) in a straight line?',
      pic: pic(200, grid(74, 14, 5, 5, 33, 'none') + line('M74 14V179H239', 'w0') + each(5, i => say(107 + 33 * i, 197, i + 1, 'sm') + say(60, 152 - 33 * i, i + 1, 'sm')) + G(S(4), shape([[107, 146], [206, 146], [206, 14]], 'k1') + line('M194 146v-12h12', 'w0'))
        + line('M107 146L206 14', 'w2', S(1)) + G(S(2), line('M107 146H206', 'w1 w9') + say(156, 170, '3', 't1 halo')) + G(S(3), line('M206 146V14', 'w1 w9') + say(222, 86, '4', 't1 halo')) + dot(107, 146, 'ink', 7) + dot(206, 14, 'ink', 7) + say(142, 74, '?', 'big t2 halo', S(1, 6)) + say(142, 74, '5', 'big t2 halo', S(7))) },
    { say: `First go across. ${x} goes from 1 to 4, so the gap is 3.`, line: 'across: 4 − 1 = <b>3</b>' },
    { say: `Then go up. ${y} goes from 1 to 5, so the gap is 4.`, line: 'up: 5 − 1 = <b>4</b>' },
    { say: 'That makes a right triangle. Use the Pythagorean theorem: square both short sides and add.', line: `<u>${X(3, 2)}</u> + <u>${X(4, 2)}</u>`, clear: true },
    { say: `${X(3, 2)} turns into 9, and ${X(4, 2)} turns into 16.`, line: '= <u><b>9</b> + <b>16</b></u>' },
    { say: '9 + 16 turns into 25. That is the longest side, times itself.', line: '= <b>25</b>' },
    { say: 'So take the square root. 5 × 5 is 25, so the distance is 5.', line: '√25 = <b>5</b>' },
    { say: 'Now write it for any two points. A small 1 means the first point, and a small 2 means the second.', clear: true,
      pic: pic(200, grid(74, 14, 5, 5, 33, 'none') + line('M74 14V179H239', 'w0') + shape([[107, 146], [206, 146], [206, 14]], 'k1') + line('M194 146v-12h12', 'w0') + line('M107 146L206 14', 'w2') + line('M107 146H206', 'w1 w9') + line('M206 146V14', 'w1 w9') + dot(107, 146, 'ink', 7) + dot(206, 14, 'ink', 7)
        + say(105, 169, pointName(1), 'halo') + say(218, 20, pointName(2), 'st halo') + G(S(9), say(176, 169, gap('x'), 't1 halo') + say(216, 88, gap('y'), 'st t1 halo'))) },
    { say: `The gap across is ${x2} − ${x1}, and the gap up is ${y2} − ${y1}. Square both and add.`, line: `<u>(${x2} − ${x1})² + (${y2} − ${y1})²</u>` },
    { say: 'Then take the square root. That is the distance.', line: `<b>√((${x2} − ${x1})² + (${y2} − ${y1})²)</b>` },
  ],
  triples: [
    { say: 'This right triangle has short sides of 3 and 4. Its longest side is exactly 5.', line: `<u>${X(3, 2)}</u> + <u>${X(4, 2)}</u> = <u>${X(5, 2)}</u>`,
      pic: pic(180, shape([[30, 150], [90, 150], [30, 105]], 'k1') + say(60, 174, '4') + say(16, 134, '3') + say(72, 122, '5') + G(S(3), shape([[130, 150], [310, 150], [130, 15]], 'k2') + say(220, 174, '12') + say(122, 88, '9', 'end')) + say(238, 74, '?', 't2 big2', S(3, 3)) + say(242, 74, '15', 't2 big2', S(4))) },
    { say: 'Check it with the Pythagorean theorem. 9 + 16 is 25, so it is true.', line: '<b>9</b> + <b>16</b> = <b>25</b>' },
    { say: 'Make every side 3 times as long. The shape stays the same, so it is still a right triangle.', line: '3 × 3 = <b>9</b>, 4 × 3 = <b>12</b>', clear: true },
    { say: 'So the longest side is 3 times as long too. There is no need to square anything.', line: '5 × 3 = <b>15</b>' },
    { say: 'Three numbers like 3, 4 and 5 are a <b>triple</b>. Learn these four by heart. The longest side is last.', line: `<u>${X(5, 2)}</u> + <u>${X(12, 2)}</u> = <u>${X(13, 2)}</u>`, clear: true,
      pic: pic(180, ([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const).map(([a, b, c], i) => box(8, 6 + 43 * i, 108, 36, 'k1', 'rx="9"') + say(62, 31 + 43 * i, `${a}-${b}-${c}`, 'big2') + say(128, 31 + 43 * i, pow(`${a * a} + ${b * b} = ${c * c} = ${c}`, 2), 'st', S(6))).join('')) },
    { say: 'All four pass the check. For the second one, 25 + 144 is 169, and that is 13 × 13.', line: '<b>25</b> + <b>144</b> = <b>169</b>' },
  ],
  extang: [
    { say: 'The three angles in a triangle always add up to 180°. Here they are 50°, 60° and 70°.', line: '50 + 60 + 70 = <b>180</b>',
      pic: pic(196, shape([EA, EC, EB], 'k0') + corner(EA, 0, 50, 'k1', '50°') + corner(EB, 230, 290, 'k1', '60°') + corner(EC, 110, 180, 'k0', '70°') + line('M200 170H308', 'w0', S(2)) + corner(EC, 0, 110, 'k2', '?', S(2, 2)) + corner(EC, 0, 110, 'k2', '110°', S(3))) },
    { say: 'Make the bottom side longer. The new angle outside is called an <b>exterior angle</b>.' },
    { say: 'The 70° and the outside angle make a straight line. So they add up to 180° too.', line: '180 − 70 = <b>110°</b>' },
    { say: 'Look at the triangle again. The other two angles are also what is left after you take 70 from 180.', line: '50 + 60 = <b>110°</b>' },
    { say: 'So you can skip the 70. Add the two angles that don’t touch the outside angle.' },
  ],
  vcyl: [
    { say: 'This cylinder has a radius of 3 and is 10 tall. How much fits inside?',
      pic: pic(200, G(S(1, 1), can(150, 172, 58, 140) + line('M150 32H208', 'w1') + say(178, 14, '3', 't1') + say(228, 108, '10')) + G(S(2, 2), `<ellipse cx="150" cy="172" rx="58" ry="15" class="k1"/>` + line('M150 172H208', 'w1') + say(178, 151, '3', 't1') + say(230, 178, '9π', 't1 big2'))
        + G(S(3), can(150, 172, 58, 14, 'k1')) + G(S(3, 3), say(224, 170, '1 tall', 'st') + say(150, 130, '9π', 'big t1')) + G(S(4), each(9, i => can(150, 158 - 14 * i, 58, 14, 'k1')) + say(222, 108, '10 slices', 'st'))) },
    { say: 'Start with the circle at the bottom. Its area is π × radius × radius.', line: 'π × 3 × 3 = <b>9π</b>' },
    { say: 'Make it 1 tall, like a coin. This slice holds 9π.' },
    { say: 'The cylinder is 10 tall. So it is a stack of 10 slices.' },
    { say: 'Multiply one slice by 10.', line: '9π × 10 = <b>90π</b>' },
  ],
  vsph: [
    { say: 'This ball has a radius of 3. Put it in a cylinder that it just fits into.', line: 'radius = 3',
      pic: pic(200, can(160, 168, 66, 132) + dot(160, 102, 'k1', 66) + `<ellipse cx="160" cy="102" rx="66" ry="17" class="w0 dash" style="opacity:.5"/>` + line('M160 102H226', 'w1') + say(193, 82, '3', 't1') + G(S(2), line('M246 36v132m-6 0h12m-12 -132h12', 'w0') + say(270, 108, '6'))) },
    { say: 'The ball is 3 above the middle and 3 below it. So the cylinder is 6 tall.', line: '3 + 3 = <b>6</b>' },
    { say: 'How much does the cylinder hold? Circle times height.', line: 'π × 3 × 3 × 6 = <b>54π</b>' },
    { say: 'The ball always fills exactly two thirds of it. Archimedes proved that long ago, with harder math.', line: `54π × ${F(2, 3)} = <b>36π</b>`,
      pic: pic(200, twoThirds()) },
    { say: 'Now look for a rule. Here is the cylinder again.', line: 'π × 3 × 3 × <u>6</u>', clear: true,
      pic: pic(200, can(160, 168, 66, 132) + line('M160 168H226', 'w1') + say(193, 160, '3', 't1') + line('M246 36v132m-6 0h12m-12 -132h12', 'w0') + say(270, 108, '6', '', S(5, 5)) + G(S(6), line('M240 102h12', 'w0') + say(266, 76, '3', 't1') + say(266, 142, '3', 't1'))) },
    { say: 'It is as tall as two radiuses. So the 6 is 2 × 3.', line: '= <u>π × 3 × 3 × <b>2 × 3</b></u>' },
    { say: `Now there are three 3s, and each one is the radius. Write them as ${X(3, 3)}.`, line: `= <b>2 × π × ${X(3, 3)}</b>` },
    { say: 'The ball is two thirds of that.', line: `<u>${F(2, 3)} × 2</u> × π × ${X(3, 3)}`, clear: true, pic: pic(200, twoThirds(10)) },
    { say: 'Two thirds, 2 times, is four thirds. That is where the 4 and the 3 come from.', line: `= <u><b>${F(4, 3)}</b> × π × ${X(3, 3)}</u>` },
    { say: `Check it. ${X(3, 3)} is 27, and 27 × 4 ÷ 3 is 36. That is 36π, the same as before.`, line: '= <b>36π</b>' },
  ],
  sci: [
    { say: '<b>Scientific notation</b> makes long numbers short. Take 45,000. Its point is at the end.', line: '45,000',
      pic: pic(150, digits('45000', 74) + dot(74 + 34 * 5 - 17, 86, 'dot2', 5, `${M({ 1: 'none', 2: 'translateX(-34px)', 3: 'translateX(-136px)' })}`) + hops(74, 5, 1, i => S(i ? 3 : 2)) + G(S(3), each(4, i => say(74 + 34 * (4 - i), 146, i + 1, 'sm t2')))) },
    { say: 'Move the point one place to the left. The number gets 10 times smaller.', line: '4,500' },
    { say: 'Stop after 4 moves. Now one digit is in front of the point. 4.5 is at least 1 and less than 10.', line: '<b>4.5</b>' },
    { say: 'You made it 10 times smaller, 4 times. To get back, multiply by 10 four times. That is 10⁴.', line: `45,000 = 4.5 × <b>${X(10, 4)}</b>` },
    { say: 'Now try a small number, 0.003.', line: '0.003', clear: true,
      pic: pic(150, digits('0003', 108) + dot(108 + 17, 86, 'dot2', 5, M({ 5: 'none', 6: 'translateX(102px)' })) + G(S(6), hops(108, 1, 4, () => '') + each(3, i => say(142 + 34 * i, 146, i + 1, 'sm t2')))) },
    { say: 'Move the point right, past the first digit that is not 0. That is the 3. It takes 3 moves.', line: '<b>3</b>' },
    { say: 'You made it 10 times bigger 3 times, so divide 3 times to get back. The minus means divide.', line: `0.003 = 3 × <b>${X(10, '−3')}</b>` },
  ],
  quadsum: [
    { say: 'Here is a shape with four sides. What do its four angles add up to?',
      pic: pic(200, shape(QUAD, 'k0') + G(S(1, 1), quadCorners(['', '', '', ''])) + G(S(2, 2), shape([QUAD[0], QUAD[1], QUAD[2]], 'k1') + shape([QUAD[0], QUAD[2], QUAD[3]], 'k2'))
        + G(S(3), corner(QUAD[0], CUT, 80, 'k1', '') + quadCorner(1, '') + corner(QUAD[2], 190, 180 + CUT, 'k1', '') + corner(QUAD[0], 0, CUT, 'k2', '') + corner(QUAD[2], 180 + CUT, 285, 'k2', '') + quadCorner(3, '', 'k2') + line(`M${QUAD[0]}L${QUAD[2]}`, 'w0') + say(125, 89, '180°', 't1') + say(188, 146, '180°', 't2'))
        + G(S(4), QUAD.map((p, i) => arc(...p, 33, ...TURN[i], 'w0')).join(''))) },
    { say: 'Draw a line from corner to corner. Now it is two triangles.' },
    { say: 'The three angles of a triangle always add up to 180°. That is true for both triangles.' },
    { say: 'Look at the corners. The angles of the two triangles fill all four corners, and nothing is left over.' },
    { say: 'So the four corners are as much as both triangles together.', line: '180 + 180 = <b>360°</b>' },
    { say: 'Now use it. Three angles are 110°, 80° and 95°. Add them.', line: '110 + 80 + 95 = <b>285</b>', clear: true, pic: pic(200, shape(QUAD, 'k0') + quadCorners(['80°', '110°', '95°', '']) + G(S(6, 6), quadCorner(3, '?', 'k2')) + G(S(7), quadCorner(3, '75°', 'k2'))) },
    { say: 'All four make 360°. So take 285 away from 360.', line: '360 − 285 = <b>75°</b>' },
  ],
  sacyl: [
    { say: 'How much paper covers this can? Its radius is 3 and it is 5 tall.',
      pic: pic(200, can(160, 150, 60, 100) + line('M160 50H220', 'w1') + say(190, 31, '3', 't1') + say(242, 106, '5')) },
    { say: 'Take the can apart. There is a circle on top, a circle at the bottom, and the side.',
      pic: pic(200, dot(160, 34, 'k0', 30) + dot(160, 164, 'k0', 30) + dot(160, 34, 'k1', 30, S(3)) + dot(160, 164, 'k1', 30, S(3)) + G(S(3, 7), say(160, 41, '9π') + say(160, 171, '9π')) + G(S(8), say(160, 41, `π${ir}²`) + say(160, 171, `π${ir}²`)) + box(66, 74, 188, 50, 'k0', S(2, 3)) + box(66, 74, 188, 50, 'k2', S(4)) + G(S(5), arc(160, 34, 30, 0, 180, 'w2') + arc(160, 34, 30, 180, 359.9, 'w2') + line('M66 74H254', 'w2'))
        + say(52, 106, '5', '', S(4, 7)) + say(262, 68, '6π', 'st t2', S(5, 7)) + say(160, 106, '30π', '', S(6, 7)) + G(S(9), say(52, 106, ih) + say(262, 68, `2π${ir}`, 'st t2') + say(160, 106, `2π${ir + ih}`))) },
    { say: 'Each circle is π × 3 × 3. That is 9π. Two of them are 18π.', line: '2 × 9π = <b>18π</b>' },
    { say: 'Cut the side open and roll it flat, like the label of a can. It is a rectangle, and it is 5 tall.' },
    { say: 'How long is it? It went once around the circle. That is 2 × π × 3.', line: '2 × π × 3 = <b>6π</b>' },
    { say: 'Multiply to get the area of the side.', line: '6π × 5 = <b>30π</b>' },
    { say: 'Add the circles and the side.', line: '18π + 30π = <b>48π</b>' },
    { say: `With letters, <i>r</i> is the radius. One circle is π × <i>r</i> × <i>r</i>, or π<i>r</i>². Two circles are 2π<i>r</i>².`, line: `2 × π<i>r</i>² = <b>2π<i>r</i>²</b>`, clear: true },
    { say: 'The height is <i>h</i>. The side is 2π<i>r</i> long and <i>h</i> tall, so its area is 2π<i>rh</i>.', line: '2π<i>r</i> × <i>h</i> = <b>2π<i>rh</i></b>' },
  ],
  pcubes: [
    { say: 'To <b>cube</b> 2, multiply 2 × 2 × 2. You write it as 2³. Start with a layer of blocks that is 2 by 2.', line: '2 × 2 = <b>4</b>',
      pic: pic(190, blocks(94, 160, 2, 2, 1, 46, S(1, 1)) + blocks(94, 160, 2, 2, 2, 46, S(2, 2)) + blocks(82, 168, 3, 3, 1, 36, S(3, 3)) + blocks(82, 168, 3, 3, 3, 36, S(4))) },
    { say: 'Put 2 layers on top of each other. Now it is a cube with 8 blocks.', line: `${X(2, 3)} = 2 × 2 × 2 = <b>8</b>` },
    { say: 'Now 3³. One layer is 3 by 3.', line: '3 × 3 = <b>9</b>' },
    { say: 'And there are 3 layers. That is 27 blocks.', line: `${X(3, 3)} = 3 × 3 × 3 = <b>27</b>` },
    { say: 'The others work the same way. These are worth knowing by heart.', clear: true,
      pic: pic(190, ([[1, '1'], [2, '8'], [3, '27'], [4, '64'], [5, '125'], [10, '1,000']] as const).map(([a, b], i) => { const cx = 14 + 150 * Math.floor(i / 3), cy = 10 + 58 * (i % 3); return box(cx, cy, 142, 48, 'k1', 'rx="9"') + say(cx + 71, cy + 31, `${pow(a, 3, ` = ${b}`)}`); }).join('')) },
    { say: 'Now go backward. √ with a small 3 means <b>cube root</b>. The cube root of 64 is 4, because 4 × 4 × 4 is 64.', line: '4 × 4 × 4 = 64, so ∛64 = <b>4</b>' },
  ],
};

// The four primes to try with 97, and what is left over.
function tries() { return each(4, i => box(14 + 76 * i, 40, 62, 62, 'k0', `rx="11" ${S(6)}`) + say(45 + 76 * i, 81, [2, 3, 5, 7][i], 'big', S(6)) + G(S(7 + i), slash(45 + 76 * i, 71, 24) + say(45 + 76 * i, 132, `${[1, 1, 2, 6][i]} left`, 'sm wrong'))) + say(160, 84, '10 × 10 = 100', 'big', S(5, 5)); }
// The factors of 12: how many 2s it uses down the side, and how many 3s along the top.
function choices() {
  const cell = (r: number, c: number) => [118 + 96 * c, 44 + 44 * r] as const;
  return ['no 2', 'one 2', 'two 2s'].map((s, r) => say(106, cell(r, 0)[1] + 29, s, 'end t1')).join('') + G(S(5), ['no 3', 'one 3'].map((s, c) => say(cell(0, c)[0] + 46, 32, s, 't2')).join('')) + G(S(5), each(6, i => { const [cx, cy] = cell(i % 3, Math.floor(i / 3)), a = 'rx="7"', now = [7, 0, 0, 0, 6, 0][i]; return box(cx, cy, 92, 40, 'k0', a) + (now ? box(cx, cy, 92, 40, 'k1', `${a} ${S(now, now)}`) : '') + say(cx + 46, cy + 28, [1, 2, 4, 3, 6, 12][i], 'big2', S(i ? 6 : 7)); }));
}
// A ball, and the cylinder it fits in with two thirds of it filled.
function twoThirds(from = 1) { return dot(76, 104, 'k1', 58) + (from > 1 ? say(76, 111, '?', 'big2', S(1, from - 1)) : '') + say(76, 111, '36π', 'big2', S(from)) + say(160, 112, '=', 'big') + can(244, 162, 58, 116) + can(244, 162, 58, 77.3, 'k1') + say(244, 138, '⅔', 'big'); }
/** The line through p and q on a grid that starts at `from`. The steps: when it shows the run, the rise, and what each step to the right does. letters: with x₁ and y₁ in place of the numbers. */
function sloped(from: Point, p: Point, q: Point, [run, rise, stairs]: number[], letters = false) {
  const u = 19, X = (n: number) => 74 + u * (n - from[0]), Y = (n: number) => 186 - u * (n - from[1]), m = (q[1] - p[1]) / (q[0] - p[0]), at = (n: number) => px(X(p[0] + (n - p[1]) / m)), minus = (n: number) => n < 0 ? `−${-n}` : `${n}`;
  const name = (a: Point, k: number) => letters ? pointName(k) : `(${a.map(minus).join(', ')})`, up = Math.sign(m), top = from[1] + 9;
  return grid(74, 15, 9, 9, u, 'none') + line(`M74 ${Y(0)}H245M${X(0)} 15V186`, 'w0') + line(`M${at(from[1])} 186L${at(top)} 15`, 'w9')
    + (letters ? '' : each(9, i => { const [a, b] = [from[0] + i + 1, from[1] + i + 1], shown = (n: number) => n && (up > 0 || n % 2 === 0); return (shown(a) ? say(X(a), Y(0) + 16, minus(a), 'tiny halo') : '') + (shown(b) ? say(X(0) + (up < 0 && b > 0 ? 6 : -6), Y(b) + 5, minus(b), `tiny halo ${up < 0 && b > 0 ? 'st' : 'end'}`, up < 0 && b === p[1] ? S(1, run - 1) : '') : ''); }))
    + G(S(run), line(`M${X(p[0])} ${Y(p[1])}H${X(q[0])}`, 'w1 w9') + say(X((p[0] + q[0]) / 2), Y(p[1]) + (up > 0 ? 20 : -9), letters ? gap('x') : q[0] - p[0], 't1 halo'))
    + G(S(rise), line(`M${X(q[0])} ${Y(p[1])}V${Y(q[1])}`, 'w2 w9') + say(X(q[0]) + 9, Y((p[1] + q[1]) / 2) + 6, letters ? gap('y') : minus(q[1] - p[1]), 'st t2 halo'))
    + G(S(stairs), each(q[0] - p[0], i => line(`M${X(p[0] + i)} ${Y(p[1] + m * i)}h${u}`, 'w1') + line(`M${X(p[0] + i + 1)} ${Y(p[1] + m * i)}v${-m * u}`, 'w2')))
    + dot(X(p[0]), Y(p[1]), 'ink', 6) + dot(X(q[0]), Y(q[1]), 'ink', 6) + say(X(p[0]) - 10, Y(p[1]) + 1, name(p, 1), 'end halo') + say(X(q[0]) + 10, Y(q[1]) + (up > 0 ? 6 : 12), name(q, 2), 'st halo');
}
// The angle in a corner, from one direction to another.
function corner(p: Point, from: number, to: number, cls: string, s: string, a = '', r = 26) { const [lx, ly] = polar(...p, r + 19, (from + to) / 2); return G(a, arc(...p, r, from, to, cls, '', true) + say(lx, ly + 6, s, 'sm')); }
function quadCorner(i: number, s: string, cls = 'k1') { return corner(QUAD[i], ...TURN[i], cls, s); }
function quadCorners(names: string[]) { return names.map((s, i) => i === 3 && names[0] ? '' : quadCorner(i, s)).join(''); }
