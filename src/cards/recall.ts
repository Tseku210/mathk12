import { F, X } from './helpers';
import type { Html, Recall } from './types';

// How a student recalls each rule: by putting its missing pieces back. The app checks it, so students never grade themselves.
// [piece] is a blank. Pieces marked * may trade places, as in [base*] × [height*]. _x_ is a letter in italics.
// The second part says why a piece is wrong. A piece that is not in the rule is offered as an extra one, so use mistakes students
// really make, and never one that could also be right.
const italic = (s: Html): Html => s.replace(/_([^_]+)_/g, '<i>$1</i>');
function r(rule: Html, no: Record<string, Html> = {}): Recall {
  const text = italic(rule), blanks = [...text.matchAll(/\[([^\]*]+)(\*?)\]/g)].map(([, piece, any]) => ({ piece, any: any === '*' }));
  const why = Object.fromEntries(Object.entries(no).map(([piece, reason]) => [italic(piece), italic(reason)]));
  return { around: text.split(/\[[^\]]+\]/), blanks, extra: Object.keys(why).filter(piece => !blanks.some(b => b.piece === piece)), no: why };
}

const x = '_x_', y = '_y_', x1 = '_x_<sub>1</sub>', x2 = '_x_<sub>2</sub>', y1 = '_y_<sub>1</sub>', y2 = '_y_<sub>2</sub>', a1 = '_a_<sub>1</sub>', an = '_a_<sub>n</sub>';

export const RECALL: Record<string, Recall> = {
  // ---------- Divisibility
  div10: r('The last digit is [0].', { 5: '10 does not go into 15.', even: '12 is even, but 10 does not go into it.' }),
  div5: r('The last digit is [0*] or [5*].', { 2: '5 does not go into 12.', 3: '5 does not go into 13.' }),
  div2: r('The last digit is [even].', { odd: '7 is odd, and 2 does not go into it.', '0 or 5': 'That is the test for 5.' }),
  div3: r('The [sum of the digits] is a multiple of 3.', { 'last digit': '13 ends in 3, but 3 does not go into it.', 'first digit': '31 starts with 3, but 3 does not go into it.' }),
  div9: r('The [sum of the digits] is a multiple of [9].', { 'last digit': '19 ends in 9, but 9 does not go into it.', 3: 'The digits of 12 add up to 3, but 9 does not go into 12.' }),
  div4: r('The [last two digits] make a multiple of 4.', { 'last digit': '14 ends in 4, but 4 does not go into it.', 'sum of the digits': 'That works for 3 and 9, not for 4.' }),
  div6: r('It is divisible by both [2*] and [3*].', { 4: '18 is divisible by 6, but not by 4.', 5: '12 is divisible by 6, but not by 5.' }),
  div8: r('The [last three digits] make a multiple of 8.', { 'last digit': '18 ends in 8, but 8 does not go into it.', 'last two digits': 'That is the test for 4.', 'sum of the digits': 'That works for 3 and 9, not for 8.' }),
  div11: r('[Subtract and add] the digits in turn. The result is [0] or a multiple of 11.', { 'Only add': 'Adding all the digits is the test for 3 and 9.', 1: '21 gives 2 − 1 = 1, but 11 does not go into 21.' }),

  // ---------- Number facts
  negneg: r('With the same signs, the answer is [positive]. With different signs, it is [negative].', { positive: '(−2) × 3 is −6. The signs are different.', negative: '(−2) × (−3) is 6. The signs are the same.', 'the bigger number’s sign': 'Size does not matter here. Only check if the signs are the same.' }),
  pemdas: r('[Parentheses], then [exponents], then [× and ÷] from left to right, then [+ and −] from left to right', { Parentheses: 'Whatever is in parentheses goes first.', exponents: 'In (2 + 1)², you add first. In 2 × 3², you square first.', '× and ÷': 'In 2 × 3², you square first. In 2 + 3 × 4, you multiply first.', '+ and −': 'Adding and subtracting come last.' }),
  prime: r('Try only the [primes] up to the number’s [square root].', { 'even numbers': 'If 2 does not go into it, no even number does.', square: 'The square is bigger than the number itself.' }),
  gcflcm: r('GCF × LCM = [the two numbers multiplied]', { 'the two numbers added': 'Try 4 and 6. The GCF is 2 and the LCM is 12. 2 × 12 is 24, not 10.', 'the bigger number': 'Try 4 and 6. The GCF is 2 and the LCM is 12. 2 × 12 is 24, not 6.' }),
  nfactors: r('[Add 1] to each exponent, then [multiply].', { 'Subtract 1': 'You can also use a prime zero times. That is one more choice, not one less.', add: 'Every choice for one prime goes with every choice for the other, so multiply.' }),
  sum1n: r(`1 + 2 + … + _n_ = ${F('_n_ × [(_n_ + 1)]', '[2]')}`, { '(_n_ − 1)': 'The first and the last number add up to _n_ + 1.', 3: 'There are half as many pairs as numbers, so divide by 2.' }),
  sumodd: r('The first _n_ odd numbers add up to [_n_²].', { '2_n_': '1 + 3 + 5 is 9, not 6.', [F('_n_(_n_ + 1)', 2)]: 'That is for 1 + 2 + 3 and so on, with the even numbers too.' }),

  // ---------- Mental tricks
  x11: r('Put the [sum] of the two digits [between them]. Carry if it is 10 or more.', { product: '11 × 23 is 253, and 5 is 2 + 3.', 'after them': '11 × 23 is 253. The 5 goes in the middle.' }),
  x5: r('[Halve] the number, then multiply by [10].', { Double: '5 is half of 10, so halve.', 100: '5 is half of 10, not of 100.' }),
  x9: r('Multiply by [10], then [subtract] the number once.', { add: 'That gives 11 times the number.', 100: '9 is 1 less than 10.' }),
  sq5: r('Multiply the tens digit by [the next number up], then write [25] at the end.', { itself: '25² is 625, and 6 is 2 × 3.', 5: '5 × 5 is 25, so it ends in 25.' }),
  swap: r('_a_% of _b_ = [_b_% of _a_]', { '_a_% of 100': 'That is just _a_.', '100% of _b_': 'That is just _b_.' }),
  x25: r('Divide by [4], then multiply by [100].', { 2: '25 is a quarter of 100, not half of it.', 10: '25 is a quarter of 100, not of 10.' }),
  x99: r('Multiply by [100], then [subtract] the number once.', { add: 'That gives 101 times the number.', 10: '99 is 1 less than 100.' }),
  nbrs: r('Square [the middle number], then [subtract] the distance squared.', { 'the bigger number': 'For 18 × 22, square 20. That is the easy one.', add: '18 × 22 is 396. That is less than 400, so subtract.' }),
  from1000: r('Take each digit from [9], but the last one from [10].', { 9: 'The last digit is the only one taken from 10.', 10: 'Only the last digit is taken from 10.', 8: '1,000 is 999 + 1, so no digit is taken from 8.' }),

  // ---------- Fractions and percents
  fdiv: r('[Flip] the [second] fraction, then [multiply].', { first: 'Only the fraction you divide by gets flipped.', divide: 'Once it is flipped, you multiply.' }),
  fadd: r('Give both fractions the same [bottom], then add only the [tops].', { top: 'The bottom tells the size of the pieces, and the sizes have to match.', bottoms: 'The bottom is the size of the pieces. It stays the same.' }),
  cross: r(`If ${F('_a_', '_b_')} = ${F('_c_', '_d_')}, then _a_ × [_d_] = _b_ × [_c_].`, { _a_: 'Each side needs one letter from each fraction.', _b_: 'Each side needs one letter from each fraction.', _c_: 'Go across. The top of one goes with the bottom of the other.', _d_: 'Go across. The bottom of one goes with the top of the other.' }),
  pchange: r(`${F('[new − old]', '[old]')} × 100%`, { new: 'You compare the change with where you started.', 'new + old': 'The change is how far apart they are, so subtract.' }),
  pmult: r(`To raise it _p_%, multiply by [1 + ${F('_p_', 100)}]. To lower it, multiply by [1 − ${F('_p_', 100)}].`, { [F('_p_', 100)]: 'That gives only the part you add or take away.', [`1 + ${F('_p_', 100)}`]: 'That makes it bigger.', [`1 − ${F('_p_', 100)}`]: 'That makes it smaller.' }),
  eighth: r(`${F(1, 8)} = [0.125] = [12.5]%`, { 0.18: 'Divide 1 by 8. You cannot just put the 1 and the 8 after the point.', 1.25: 'Multiply 0.125 by 100, so the point moves two places.', 0.125: 'That is the decimal, not the percent.', 12.5: 'That is the percent, not the decimal.' }),
  third: r(`${F(1, 3)} = [33⅓]% and ${F(2, 3)} = [66⅔]%`, { 30: 'Three times 30 is only 90.', 75: `75% is ${F(3, 4)}.`, '33⅓': `That is ${F(1, 3)}.`, '66⅔': `That is ${F(2, 3)}.` }),
  fcomp: r('[Cross-multiply] upward. The bigger fraction is under the bigger [product].', { Add: `Try ${F(1, 2)} and ${F(1, 3)}. 1 + 2 is 3 and 1 + 3 is 4, but ${F(1, 2)} is bigger.`, sum: 'Here you multiply, and a sum comes from adding.', bottom: 'A bigger bottom means smaller pieces.' }),

  // ---------- Exponents and roots
  eprod: r(`${X(x, 'a')} · ${X(x, 'b')} = ${X(x, '[a + b]')}`, { 'a × b': '_x_² · _x_³ is _x_·_x_ and then _x_·_x_·_x_. That is 5 _x_’s, not 6.', 'a − b': 'That is for dividing powers.' }),
  equot: r(`${F(X(x, 'a'), X(x, 'b'))} = ${X(x, '[a − b]')}`, { 'a ÷ b': 'Each _x_ on the bottom cancels one on top, so subtract.', 'a + b': 'That is for multiplying powers.' }),
  epow: r(`(${X(x, 'a')})<sup>b</sup> = ${X(x, '[a × b]')}`, { 'a + b': '(_x_²)³ is three groups of _x_·_x_. That is 6 _x_’s, not 5.', 'a − b': 'That is for dividing powers.' }),
  ezero: r(`${X(x, 0)} = [1]`, { 0: '_x_³ ÷ _x_³ is _x_⁰, and a number divided by itself is 1.', _x_: '_x_ alone is _x_¹.' }),
  eneg: r(`${X(x, '−a')} = [${F(1, X(x, 'a'))}]`, { [`−${X(x, 'a')}`]: 'The minus is up in the exponent. It does not make the number negative.', [X(x, 'a')]: 'That leaves the minus out.' }),
  eprodpow: r(`(_xy_)<sup>a</sup> = [${X(x, 'a')}*] · [${X(y, 'a')}*]`, { _x_: 'The _x_ gets the exponent too.', _y_: 'The _y_ gets the exponent too.' }),
  rootprod: r('√(_a_ · _b_) = [√_a_*] · [√_b_*]. Pull out the biggest [perfect square].', { _a_: 'The _a_ is still under a root.', 'even number': 'Only a perfect square has a whole number as its root.' }),

  // ---------- Algebra
  dist: r('_a_(_b_ + _c_) = [_ab_*] + [_ac_*]', { _c_: 'The _a_ multiplies the _c_ too.', _bc_: 'The _a_ multiplies each one inside. The _b_ and _c_ are only added.' }),
  drt: r('distance = rate [×] time, so time = distance [÷] rate', { '+': 'Think of 180 miles in 3 hours at 60 miles an hour. Adding does not fit these numbers.', '−': 'Think of 180 miles in 3 hours at 60 miles an hour. Subtracting does not fit these numbers.', '×': 'Think of 180 miles at 60 miles an hour. It takes 180 ÷ 60 = 3 hours.', '÷': 'Think of 3 hours at 60 miles an hour. That is 60 × 3 = 180 miles.' }),
  slope: r(`_m_ = ${F(`[${y2} − ${y1}]`, `[${x2} − ${x1}]`)}`, { [`${y2} + ${y1}`]: 'The rise is how far apart the heights are, so subtract.', [`${x2} + ${x1}`]: 'The run is how far apart they are, so subtract.', [`${y2} − ${y1}`]: 'That is the rise. It goes on top.', [`${x2} − ${x1}`]: 'That is the run. It goes on the bottom.' }),
  ymxb: r('In _y_ = _mx_ + _b_, the _m_ is the [slope] and the _b_ is the [_y_-intercept].', { slope: 'The slope is the number that multiplies _x_.', '_y_-intercept': 'When _x_ is 0, only _b_ is left. So _b_ is where the line meets the _y_-axis.', '_x_-intercept': 'At _x_ = 0 you are on the _y_-axis, and there _y_ = _b_.' }),
  interest: r('Interest = [principal*] × [yearly rate*] × [years*]', { months: 'The rate is for a whole year, so count years.', total: 'The total is what you have at the end.' }),
  mid: r(`(${F(`[${x1} + ${x2}]`, 2)}, ${F(`[${y1} + ${y2}]`, 2)})`, { [`${x1} − ${x2}`]: 'Halfway is the average, so add them.', [`${y1} − ${y2}`]: 'Halfway is the average, so add them.', [`${x1} + ${x2}`]: 'The _x_ comes first in a point.', [`${y1} + ${y2}`]: 'The _y_ comes second in a point.' }),
  distf: r(`The square root of [(${x2} − ${x1})²*] + [(${y2} − ${y1})²*]`, { [`(${x2} + ${x1})²`]: 'The gap is how far apart they are, so subtract.', [`(${y2} − ${y1})`]: 'Square both gaps, as in _a_² + _b_² = _c_².' }),
  dos: r('_a_² − _b_² = ([_a_ + _b_*])([_a_ − _b_*])', { '_b_ − _a_': 'Try 5 and 3. 25 − 9 is 16, and that is 8 × 2.', '_a_² + _b_²': 'Neither part has squares in it.' }),
  psq: r('(_a_ + _b_)² = _a_² + [2_ab_*] + [_b_²*]', { _ab_: 'There are two of those rectangles.', '2_b_': '_b_ times _b_ is _b_².' }),
  perp: r('Parallel lines have [the same] slope. For perpendicular lines, [flip it*] and [change the sign*].', { 'the opposite': 'Parallel lines lean the same way.', 'double it': 'A quarter turn swaps rise and run, so flip it.' }),
  quad: r(`_x_ = ${F('[−_b_] ± √([_b_² − 4_ac_])', '[2_a_]')}`, { _b_: 'It starts with minus _b_.', '_b_² + 4_ac_': 'Under the root it is minus 4_ac_.', _a_: 'The bottom is 2_a_.' }),

  // ---------- Flat shapes
  atri: r('Area = [½*] × [base*] × [height*]', { 2: 'The triangle is half of the box around it.', 'slanted side': 'The height goes straight up, not along the slant.' }),
  apar: r('Area = [base*] × [height*]', { 'slanted side': 'Cut it and slide it into a rectangle. That is as tall as the height.', '½': 'Halving is for triangles.' }),
  circ: r('Circumference = [2*] × π × [radius*]', { 'radius²': 'That is for the area.', diameter: 'The diameter is already 2 times the radius. With the 2 it would be doubled twice.' }),
  acirc: r('Area = π × [radius²]', { '2 × radius': 'That is for the distance around.', 'diameter²': 'Measure from the middle to the edge. That is the radius.' }),
  pyth: r('In a right triangle, [_a_²*] + [_b_²*] = [_c_²], where _c_ is the [longest] side.', { '_c_²': 'The longest side stands alone.', _c_: 'All three sides are squared.', shortest: '_c_ is across from the square corner. That side is always the longest.' }),
  atrap: r('Area = [½*] × [(top + bottom)*] × [height*]', { '(top × bottom)': 'Add the top and the bottom. Do not multiply them.', 'slanted side': 'The height goes straight up, not along the slant.' }),
  triples: r('3-4-[5], 5-12-[13], 8-15-[17], 7-24-[25]', { 5: '5 goes with 3 and 4. 9 + 16 = 25, and 5² = 25.', 13: '13 goes with 5 and 12. 25 + 144 = 169, and 13² = 169.', 17: '17 goes with 8 and 15.', 25: '25 goes with 7 and 24.', 7: 'Adding 3 and 4 does not work. Square them first.' }),
  scale: r('The area is multiplied by [_k_²].', { _k_: 'Area has two directions, and both grow.', '2_k_': 'With sides 3 times as long, 9 copies fit, not 6.' }),

  // ---------- Angles
  suppl: r('They add up to [180]°.', { 90: 'That is a square corner.', 360: 'That is a full turn. A straight line is half of it.' }),
  vert: r('Vertical angles [are equal].', { 'add up to 180°': 'That is for angles next to each other.', 'add up to 90°': 'That is for complementary angles.' }),
  trisum: r('They add up to [180]°.', { 360: 'That is for shapes with four sides.', 90: 'The three corners make a straight line, not a square corner.' }),
  extang: r('It is the [sum] of the two inside angles that [don’t touch it].', { difference: 'The outside angle is bigger than each of the two, so add.', 'touch it': 'Only one inside angle touches it, and those two make 180°.' }),
  parl: r('Equal angles: [corresponding*] and [alternate interior*]', { 'next to each other': 'Those add up to 180°.', 'same-side interior': 'Those add up to 180°.' }),
  polysum: r('[(_n_ − 2)*] × [180°*]', { _n_: 'A shape with _n_ sides splits into 2 fewer triangles.', '360°': 'It splits into triangles, and each one has 180°.' }),
  extpoly: r('They add up to [360]°. In a regular polygon, each one is that total ÷ [_n_].', { 180: 'Walking around the shape is one full turn.', '(_n_ − 2)': 'That is for the inside angles.' }),

  // ---------- Solids
  vprism: r('Volume = [area of the base*] × [height*]', { 'distance around the base': 'That gives the area of the side walls, not the space inside.', '⅓': 'That is for pyramids.' }),
  sabox: r('2[_lw_*] + 2[_lh_*] + 2[_wh_*]', { _lwh_: 'That is the volume.', '_l_²': 'A face has two different sides, such as length and width.' }),
  vcyl: r('Volume = π × [radius²*] × [height*]', { '2 × radius': 'The base is a circle, so its area is π × radius².', '⅓': 'That is for a cone.' }),
  vcone: r('Volume = [⅓*] × π × [radius²*] × [height*]', { '½': 'It takes 3 cones to fill the cylinder, not 2.', '2 × radius': 'The base is a circle, so its area is π × radius².' }),
  vpyr: r('Volume = [⅓*] × [area of the base*] × [height*]', { '½': 'It takes 3 pyramids to fill the box, not 2.', 'slanted height': 'The height goes straight up, not along the slant.' }),
  vsph: r(`Volume = [${F(4, 3)}*] × π × [radius³*]`, { 'radius²': 'Volume has three directions, so the radius is cubed.', [F(1, 3)]: 'That is for a cone.' }),

  // ---------- Data and chance
  mean: r('[Add] all the numbers, then [divide] by how many there are.', { Order: 'That is for the median.', multiply: 'You share the total equally, so divide.' }),
  median: r('Put the values [in order], then take the [middle] one. If there are two, go halfway between them.', { 'in pairs': 'You can only find the middle when they are in order.', 'most common': 'That is the mode.' }),
  prob: r(F('[outcomes you want]', '[all outcomes]'), { 'outcomes you don’t want': 'The bottom counts everything that can happen.', 'outcomes you want': 'The ones you want go on top.', 'all outcomes': 'All of them together go on the bottom.' }),
  comp: r('Chance it does not happen = [1 − _P_]', { '_P_ − 1': 'That would be less than 0.', '1 + _P_': 'That would be more than 1. A chance is never more than 1.' }),
  indep: r('[Multiply] their chances.', { Add: 'For two heads that would be ½ + ½ = 1, so it would always happen.', Subtract: 'For two heads that would be ½ − ½ = 0, so it would never happen.' }),

  // ---------- Kindergarten
  ten: r('1 and [9], 2 and [8], 3 and [7], 4 and [6], 5 and [5]'),
  teen: r('One [ten] and some [ones].', { hundred: 'Teen numbers are smaller than 20.', ones: 'The 1 in front means one ten.', ten: 'There is only one ten.' }),
  onemore: r('Say the number that comes [next].', { before: 'That is one less.', first: 'That is always 1.' }),
  plus0: r('The number [stays the same].', { 'becomes 0': 'You still have what you had.', 'goes up by 1': 'Zero means nothing is added.' }),
  sides: r('Triangle [3], square [4], hexagon [6]', { 5: 'A shape with 5 sides is a pentagon.', 3: 'A triangle has 3 sides.', 4: 'A square has 4 sides.', 6: 'A hexagon has 6 sides.' }),

  // ---------- Grade 1
  flip: r('No. _a_ + _b_ = [_b_ + _a_]', { '_a_ − _b_': 'That takes away.', '_a_ + _a_': 'The _b_ is missing.' }),
  make10: r('Fill the [bigger] number up to [10], then add what is left.', { smaller: 'That works too, but the bigger one is closer to 10, so it is faster.', 20: '10 is closer.' }),
  dbl1: r('[Double] the smaller number, then add [1].', { Halve: 'You need both numbers, and they are almost the same.', 2: 'The other number is only 1 bigger.' }),
  subadd: r('Ask what you [add to] the small number to reach the big one.', { 'take from': 'The big number is bigger, so you go up.', 'double in': 'You count up from the small number, so you add.' }),
  plus10: r('The [tens] digit goes up by [1]. The [ones] digit stays.', { 10: 'The tens digit counts tens, and you add just one ten.', 1: 'This one asks for the name of a digit.', ones: 'Adding 10 adds no ones.', tens: 'One more ten makes the tens digit go up.' }),
  equal: r('It means that [both sides are the same amount].', { 'the answer comes next': '5 = 2 + 3 is right too.', 'you add the numbers': 'That is what + means.' }),

  // ---------- Grade 2
  even: r('Even numbers end in [0, 2, 4, 6 or 8]. Odd numbers end in [1, 3, 5, 7 or 9].', { '0 or 5': 'Those are the numbers you count by fives.', '1, 3, 5, 7 or 9': 'Those have one left over when you make pairs, so they are odd.', '0, 2, 4, 6 or 8': 'Those make pairs with none left over, so they are even.' }),
  evenadd: r('odd + odd = [even], even + even = [even], odd + even = [odd]', { odd: 'When both are alike, the answer is even. 3 + 5 = 8.', even: 'One of each gives odd. 3 + 4 = 7.' }),
  add9: r('Add [10], then [take away 1].', { 'add 1': 'That adds 11.', 11: '9 is 1 less than 10, so 10 is the easy one to add.' }),
  coins: r('Penny [1]¢, nickel [5]¢, dime [10]¢, quarter [25]¢', { 1: 'That is a penny.', 5: 'That is a nickel. It is bigger than a dime but worth less.', 10: 'That is a dime. It is the smallest coin, but not the one worth least.', 25: 'That is a quarter. Four of them make a dollar.', 20: 'No coin here is worth 20¢.' }),
  clock: r('Multiply the number it points to by [5].', { 10: 'From one number to the next is 5 minutes.', 12: 'There are 12 numbers, but each one is 5 minutes.' }),
  feet: r('[12] inches in a foot. [100] centimeters in a meter.', { 10: '10 millimeters make a centimeter.', 36: '36 inches make a yard.', 12: '12 inches make a foot.', 100: '100 centimeters make a meter.' }),

  // ---------- Grade 3
  x01: r('Times 0 is always [0]. Times 1 is [the same number].', { 1: '5 × 1 is 5, not 1.', 0: 'One group of 5 is still 5.', 'the same number': 'Zero groups of 5 is nothing.' }),
  x4: r('Double it, then [double it again].', { 'add 4': '4 × 7 is 28. That is 14, then 28.', 'halve it': 'That takes you back to where you started.' }),
  nine: r('The tens digit is one [less] than the number, and the two digits add to [9].', { more: '9 × 4 is 36, and 3 is less than 4.', 10: '9 × 4 is 36, and 3 + 6 is 9.' }),
  arect: r('Area = length [×] width', { '+': 'That is halfway around. Area counts the squares inside, row by row.', '−': 'Area counts the squares inside, row by row.' }),
  perim: r('[Add] the length and width, then [double].', { Multiply: 'That is the area.', halve: 'There are two of each side.' }),
  unitf: r('The one with the [smaller] bottom number.', { bigger: 'More pieces means smaller pieces.', even: 'Even or odd does not matter.' }),
  round: r('Look at the digit to the [right]. [5 or more] goes up.', { left: 'Look at the digit after the place you round to.', '4 or more': '14 is closer to 10 than to 20.', '6 or more': '5 goes up too.' }),
  hour: r('[60] seconds in a minute, [60] minutes in an hour, [24] hours in a day', { 12: 'The clock goes around twice in a day.', 100: 'A clock counts to 60, not to 100.', 60: 'A day has 24 hours.', 24: 'That is how many hours are in a day.' }),

  // ---------- Grade 4
  eqfrac: r('[Multiply or divide] the top and bottom by [the same number].', { 'Add or subtract': `Add 1 to the top and the bottom of ${F(1, 2)} and you get ${F(2, 3)}. That is bigger.`, 'different numbers': 'Then the fraction changes its size.' }),
  mixed: r('Multiply the whole number by the [bottom], then add the [top]. Write that over the same bottom.', { top: 'The bottom tells how many pieces are in each whole.', bottom: 'The top counts the pieces that are left.', 'whole number': 'The whole number is used already.' }),
  fsame: r('Add the [tops] and keep the [bottom].', { bottoms: 'The bottom is the size of the pieces, and that does not change.', top: 'The top changes, because you have more pieces.' }),
  xwhole: r('Divide by the [bottom], then multiply by the [top].', { top: 'The bottom tells how many equal parts to make.', bottom: 'The top tells how many parts to take.', 'whole number': 'That is the number you start with.' }),
  right90: r('Right angle [90]°, straight line [180]°, full circle [360]°', { 45: 'That is half of a right angle.', 90: 'That is a right angle.', 180: 'That is a straight line.', 360: 'That is a full circle.' }),
  kilo: r('Kilo means [1,000].', { 100: 'A kilometer is longer than 100 meters.', 10: 'A kilometer is longer than 10 meters.' }),
  pounds: r('[16] ounces in a pound. [4] cups in a quart.', { 12: '12 inches make a foot.', 2: '2 cups make a pint.', 16: '16 ounces make a pound.', 4: '4 cups make a quart.' }),

  // ---------- Grade 5
  fmul: r('Top [×] top, bottom [×] bottom', { '+': `Half of a half is ${F(1, 4)}, and that is 1 × 1 over 2 × 2.`, '÷': 'Multiply across. Dividing is for a different rule.' }),
  fisdiv: r(`${F('_a_', '_b_')} = [_a_ ÷ _b_]`, { '_b_ ÷ _a_': 'The top is what you share, so it goes first.', '_a_ × _b_': 'The line means divide.' }),
  pow10: r('It moves one place for each [zero]: [right] to multiply, [left] to divide.', { digit: '100 has 3 digits, but the point moves 2 places.', right: 'Dividing makes the number smaller, so go left.', left: 'Multiplying makes the number bigger, so go right.' }),
  decmul: r('Multiply without the points. Then use as many decimal places as [both numbers together] have.', { 'the first number': '0.5 × 0.5 is 0.25. That is 2 places, one from each number.', 'the longer number': '0.5 × 0.5 is 0.25. That is 2 places, one from each number.' }),
  xy: r('First go [across], then go [up].', { across: 'The first number is _x_, and it goes across.', up: 'The second number is _y_, and it goes up.', back: 'Both numbers count away from 0.' }),

  // ---------- Grades 6 to 8, filling gaps
  abs: r('It is the [distance from 0]. It is never [negative].', { 'opposite of _x_': '|7| is 7, not −7.', positive: '|−7| is 7, and that is positive.' }),
  unitrate: r('[Divide] the total by [how many there are].', { Multiply: 'One costs less than all of them together.', 'the total': 'A number divided by itself is just 1.' }),
  inverse: r('Do the [opposite] operation to [both sides].', { same: 'You want to undo what was done to _x_.', 'one side': 'Then the two sides are not equal any more.' }),
  subneg: r('_a_ − (−_b_) = _a_ [+] _b_', { '−': 'Taking away lost points leaves you with more, not less.', '×': 'Nothing is multiplied here.' }),
  addneg: r('With different signs, ignore them and [subtract]. Keep the sign of the number [farther from 0].', { add: 'One is positive and one is negative, so they cancel out.', 'closer to 0': 'The number farther from 0 has something left over, so it decides.' }),
  ykx: r(`_y_ = [_kx_], where _k_ = [${F(y, x)}]`, { '_k_ + _x_': '_y_ is always the same number of times _x_, so multiply.', [F(x, y)]: 'If _y_ is 12 and _x_ is 4, then _k_ is 12 ÷ 4.' }),
  ineq: r('Flip the sign when you [multiply or divide] by a [negative] number.', { 'add or subtract': '2 &lt; 3, and 2 − 5 &lt; 3 − 5. Nothing flips.', positive: '2 &lt; 3, and 2 × 5 &lt; 3 × 5. Nothing flips.' }),
  sci: r('A number that is at least [1] and less than [10], times a power of [10]', { 0: '0.45 is too small in front. Use 4.5.', 100: '45 is too big in front. Use 4.5.', 1: 'The powers here are 10, 100, 1,000 and so on.', 10: 'The number in front has to be less than 10, such as 4.5.' }),

  // ---------- Algebra 1
  ptslope: r(`[${y} − ${y1}] = _m_([${x} − ${x1}])`, { [`${y} + ${y1}`]: 'Subtract, so that both sides are 0 at the point.', [`${x} + ${x1}`]: 'Subtract, so that both sides are 0 at the point.', [`${y} − ${y1}`]: 'The slope times the change in _x_ gives the change in _y_.', [`${x} − ${x1}`]: 'The slope multiplies the change in _x_.' }),
  zprod: r('At least one of them is [0].', { 1: '1 × 5 is 5, not 0.', negative: '−1 × 5 is −5, not 0.' }),
  sumprod: r('Find two numbers that multiply to [_c_] and add to [_b_].', { _c_: '(_x_ + 2)(_x_ + 3) ends in 2 × 3. That is _c_.', _b_: '(_x_ + 2)(_x_ + 3) has 2_x_ + 3_x_ in the middle. That is _b_.', _a_: 'Here _a_ is just 1.' }),
  vertex: r(`At _x_ = −${F('[_b_]', '[2_a_]')}`, { _a_: 'The quadratic formula has 2_a_ on the bottom, and so does this.', _c_: 'The _c_ only moves the parabola up or down.' }),
  disc: r('[_b_² − 4_ac_]. Positive means [2] real solutions, zero means [1], and negative means [none].', { '_b_² + 4_ac_': 'It is the part under the root in the quadratic formula.', 2: 'Only a positive number has two roots, one with + and one with −.', 1: 'The root of 0 is just 0, so + and − give the same.', none: 'Only a negative number has no real root.' }),
  aseq: r(`${an} = ${a1} + [(_n_ − 1)*] × [_d_*]`, { _n_: 'The first term has no step yet, so there is one step less than _n_.', _r_: 'That is for geometric sequences.' }),
  gseq: r(`${an} = ${a1} · [${X('_r_', 'n − 1')}]`, { [X('_r_', 'n')]: 'The first term is not multiplied yet, so it is one less than _n_.', '(_n_ − 1)_r_': 'You multiply by _r_ again and again, so it is a power.' }),
  expgrow: r(`_y_ = _a_ · ${X('([1 + _r_])', '[t]')}`, { _r_: 'You keep the whole amount and add _r_ of it.', '1 − _r_': 'That is for decay.' }),
  ratexp: r(`${X(x, F('m', 'n'))} is the [_n_]th root of _x_, raised to the power [_m_].`, { _m_: 'The bottom number is the root.', _n_: 'The top number is the power.', '_mn_': 'The two numbers do different jobs.' }),

  // ---------- Geometry
  t45: r('1 : [1] : [√2]', { 2: '1² + 1² is 2, so the long side is √2.', '√3': 'That is for a 30-60-90 triangle.', '√2': 'The two legs are equal.' }),
  t30: r('1 : [√3] : [2]', { '√2': 'That is for a 45-45-90 triangle.', 3: '1² + 3² is 10, not 2².', 2: 'The longest side is 2, and it comes last.', '√3': '√3 is about 1.7, so 2 is longer.' }),
  soh: r(`sin = ${F('[opposite]', 'hypotenuse')}, cos = ${F('[adjacent]', 'hypotenuse')}, tan = ${F('[opposite]', '[adjacent]')}`, { hypotenuse: 'The hypotenuse is on the bottom of sine and cosine. Tangent does not use it.', opposite: 'Remember SOH-CAH-TOA.', adjacent: 'Remember SOH-CAH-TOA.' }),
  inscr: r('It is [half] the arc. An angle on a diameter is [90]°.', { twice: 'It looks from farther away than the center, so it is smaller.', 180: 'The arc is 180°, and the angle is half of that.' }),
  sector: r(`Take ${F('[angle]', '[360°]')} of the whole circumference or the whole area.`, { '180°': 'A whole circle is 360°.', radius: 'The angle tells which part of the circle it is.' }),
  circeq: r('(_x_ [−] _h_)² + (_y_ [−] _k_)² = [_r_²]', { '+': 'The distance to the center is a difference, so subtract.', _r_: 'It is the Pythagorean theorem, so the radius is squared too.' }),
  scale3: r('The volume is multiplied by [_k_³].', { '_k_²': 'That is for area.', '3_k_': 'All three directions grow: _k_ × _k_ × _k_.' }),
  triineq: r('The two [shorter] sides add up to [more than] the longest.', { longer: 'The two short ones have to reach across the longest.', 'the same as': 'Then they lie flat on the longest side.' }),
  cong: r('[SSS*], [SAS*], [ASA*] and [AAS*], plus HL for right triangles', { SSA: 'Two different triangles can have the same SSA.', AAA: 'The same angles give the same shape, but maybe not the same size.' }),
  tangent: r('It makes an angle of [90]°.', { 180: 'Then the line would run along the radius.', 45: 'The line leans the same way on both sides.' }),
  cond: r('P(_A_ | _B_) = ' + F('[P(_A_ and _B_)]', '[P(_B_)]'), { 'P(_A_)': 'P(_A_) also counts the times when _B_ did not happen.', 'P(_A_ or _B_)': 'Both of them have to happen.' }),

  // ---------- Algebra 2
  logdef: r(`log<sub>b</sub> _x_ = _y_ means ${X('_b_', '[y]')} = [_x_]`, { y: 'The log is the exponent, and the log is _y_.', _x_: 'The log is the exponent, and the log is _y_.', _b_: 'The base is there already.' }),
  logprod: r(`log(_MN_) = log _M_ [+] log _N_, and log(${F('_M_', '_N_')}) = log _M_ [−] log _N_`, { '×': 'Logs are exponents, and exponents are added when you multiply.', '÷': 'Logs are exponents, and exponents are subtracted when you divide.', '+': 'Dividing subtracts exponents.', '−': 'Multiplying adds exponents.' }),
  logpow: r(`log(${X('_M_', 'p')}) = [_p_ · log _M_]`, { [X('(log _M_)', 'p')]: 'The exponent is on the _M_, not on the log.', '_p_ + log _M_': 'It is log _M_ added _p_ times, so multiply.' }),
  chbase: r(`log<sub>b</sub> _x_ = ${F('[log _x_]', '[log _b_]')}`, { 'log _x_': 'The _x_ goes on top.', 'log _b_': 'The base goes on the bottom.', 'log _bx_': 'The _b_ and the _x_ stay apart.' }),
  ipow: r('_i_¹ = _i_, _i_² = [−1], _i_³ = [−_i_], _i_⁴ = [1]', { 0: 'A power of _i_ is never 0.', '−1': '_i_² is −1.', '−_i_': '_i_³ is _i_² × _i_, so −_i_.', 1: '_i_⁴ is (−1) × (−1), so 1.' }),
  remain: r('The remainder is [_p_(_a_)].', { '_p_(−_a_)': 'Use the number that makes _x_ − _a_ equal to 0.', '_p_(0)': 'Use the number that makes _x_ − _a_ equal to 0.' }),
  cubes: r('_a_³ + _b_³ = (_a_ + _b_)(_a_² [− _ab_] + _b_²)<br>_a_³ − _b_³ = (_a_ − _b_)(_a_² [+ _ab_] + _b_²)', { '− _ab_': 'The middle sign is the opposite of the first one.', '+ _ab_': 'The middle sign is the opposite of the first one.', '− 2_ab_': 'That belongs to (_a_ − _b_)².', '+ 2_ab_': 'That belongs to (_a_ + _b_)².' }),
  asum: r(`${F('[_n_*]', '[2]')} × ([first + last*])`, { 'last − first': 'Each pair adds up to first + last.', '_n_ + 1': 'There are _n_ terms, and they make half as many pairs.' }),
  gsum: r(`${a1} · ${F(`1 − [${X('_r_', 'n')}]`, '1 − [_r_]')}`, { [X('_r_', 'n − 1')]: 'That is for the last term, not for the sum.', _n_: 'The bottom is 1 − _r_.' }),
  radian: r(`180° = [π] radians. To change degrees to radians, multiply by [${F('π', '180')}].`, { '2π': 'That is a full circle, 360°.', [F('180', 'π')]: 'That changes radians to degrees.' }),
  sin2: r('sin² θ + cos² θ = [1]', { 0: 'At 0° it is 0 + 1.', 'tan² θ': 'Tangent is sine divided by cosine.' }),
  perm: r(`${F('_n_!', '[(_n_ − _r_)!]')}, when the order [matters]`, { '_r_! (_n_ − _r_)!': 'That is for combinations.', 'does not matter': 'That is for combinations.' }),
  comb: r(F('_n_!', '[_r_! (_n_ − _r_)!]'), { '(_n_ − _r_)!': 'That counts the same group again in every order.', '_r_!': 'Also cancel the ones you did not choose.' }),

  // ---------- Precalculus and calculus
  exact: r(`sin 0° = [0], sin 30° = [${F(1, 2)}], sin 45° = [${F('√2', 2)}], sin 60° = [${F('√3', 2)}], sin 90° = [1]`, { 0: 'The sine starts at 0 and grows up to 1.', 1: 'The sine starts at 0 and grows up to 1.' }),
  lsin: r(`${F('_a_', '[sin _A_]')} = ${F('_b_', '[sin _B_]')}`, { 'cos _A_': 'The law of sines uses only sines.', 'sin _C_': 'That goes with side _c_.', 'sin _A_': 'Each side goes with the angle across from it.', 'sin _B_': 'Each side goes with the angle across from it.' }),
  lcos: r('_c_² = _a_² + _b_² [− 2_ab_ cos _C_]', { '+ 2_ab_ cos _C_': 'When the angle is less than 90°, side _c_ is shorter, so subtract.', '− 2_ab_ sin _C_': 'At 90° this part has to be 0, and cos 90° is 0.' }),
  dblang: r('sin 2θ = [2 sin θ cos θ]<br>cos 2θ = [cos² θ − sin² θ]', { '2 sin θ': 'At 90° that gives 2, but sin 180° is 0.', 'cos² θ + sin² θ': 'That is always 1.', '2 sin θ cos θ': 'That is for the sine.', 'cos² θ − sin² θ': 'That is for the cosine.' }),
  angadd: r('sin(_A_ + _B_) = [sin _A_ cos _B_ + cos _A_ sin _B_]<br>cos(_A_ + _B_) = [cos _A_ cos _B_ − sin _A_ sin _B_]', { 'sin _A_ + sin _B_': 'Try 90° and 90°. sin 180° is 0, not 2.', 'cos _A_ cos _B_ + sin _A_ sin _B_': 'That is cos(_A_ − _B_).', 'sin _A_ cos _B_ + cos _A_ sin _B_': 'The sine is the one that mixes sine and cosine.', 'cos _A_ cos _B_ − sin _A_ sin _B_': 'The cosine is the one that keeps each kind together.' }),
  infgeo: r(`${F(a1, '[1 − _r_]')}, as long as |_r_| &lt; [1]`, { [`1 − ${X('_r_', 'n')}`]: 'There is no last term, so no _n_.', 0: 'An absolute value is never less than 0.' }),
  binom: r('It is [_n_ choose _k_].', { '_n_ × _k_': 'Count the ways to choose which _k_ factors give a _b_.', '_n_ + _k_': 'Count the ways to choose which _k_ factors give a _b_.' }),
  dot: r('_a_<sub>1</sub>_b_<sub>1</sub> [+] _a_<sub>2</sub>_b_<sub>2</sub>. If it is 0, the vectors are [perpendicular].', { '−': 'Multiply the matching parts and add them.', parallel: 'Parallel vectors point the same way, so nothing cancels.' }),
  dpow: r(`[_n_]${X(x, '[n − 1]')}`, { 'n + 1': 'That is for integrating.', _x_: 'The old exponent comes down in front.' }),
  dprod: r('[_f_′_g_*] + [_fg_′*]', { '_f_′_g_′': 'Only one of them changes at a time.', _fg_: 'Each part has one derivative in it.' }),
  dquot: r(F('[_f_′_g_] − [_fg_′]', '[_g_²]'), { '_f_′_g_': 'The top one changes first.', '_fg_′': 'The top one changes first.', '_g_′': 'The bottom is squared.' }),
  chain: r('[_f_′(_g_(_x_))*] · [_g_′(_x_)*]', { '_f_′(_g_′(_x_))': 'The inside stays as it is in the first part.', '_f_(_g_(_x_))': 'The outside has to change too.' }),
  dtrig: r(`sin _x_ → [cos _x_], cos _x_ → [−sin _x_], ${X('_e_', 'x')} → [${X('_e_', 'x')}], ln _x_ → [${F(1, x)}]`, { 'sin _x_': 'Cosine starts by going down, so it needs a minus.', 'cos _x_': 'That is for sin _x_.', '−sin _x_': 'That is for cos _x_.', [X('_e_', 'x')]: 'That is its own derivative.', [F(1, x)]: 'That is for ln _x_.' }),
  intpow: r(`${F(X(x, '[n + 1]'), '[n + 1]')} + [_C_], unless _n_ = −1`, { 'n − 1': 'That is for derivatives.', _x_: 'Any number can be added, so write _C_.', _C_: 'The _C_ is added at the end.' }),

  // ---------- Grades 6 to 8, second batch
  pctprop: r(`${F('percent', '[100]')} = ${F('[part]', '[whole]')}`, { 10: 'Percent means out of 100.', 100: 'Percent means out of 100, so 100 goes under the percent.', part: 'The part goes on top, like the percent.', whole: 'The whole goes on the bottom, like the 100.' }),
  fdp: r('Divide the [top] by the [bottom]. Then multiply by [100] to get the percent.', { 10: 'A percent counts hundredths.', top: 'The top goes first when you divide.', bottom: 'The bottom is what you divide by.' }),
  ladder: r('For the GCF, multiply [the side]. For the LCM, multiply [the side and the bottom].', { 'the bottom': 'The bottom is what is left. The numbers do not share it.', 'the side': 'The LCM also needs what is left at the bottom.', 'the side and the bottom': 'The GCF is only what they share, and that is on the side.' }),
  metric: r('kilo, [hecto], [deka], base unit, [deci], [centi], [milli]', { hecto: 'Hecto is 100 base units. Only kilo is bigger.', deka: 'Deka is 10 base units, so it is bigger than the base unit.', deci: `Deci is ${F(1, 10)} of the base unit, so it is smaller.`, centi: `Centi is ${F(1, 100)} of the base unit. There are 100 centimeters in a meter.`, milli: `Milli is ${F(1, '1,000')} of the base unit. It is the smallest one.` }),
  graphineq: r('For &lt; and &gt; the circle is [open]. For ≤ and ≥ it is [closed].', { open: '≤ and ≥ include the number, so fill the circle in.', closed: '&lt; and &gt; leave the number out, so keep the circle empty.', missing: 'The circle shows where the arrow starts.' }),
  compl: r('They add up to [90]°.', { 180: 'That is for supplementary angles.', 360: 'That is a full turn.' }),
  similar: r('The angles are [equal]. Every side is [multiplied by] the same number.', { bigger: 'Zooming in does not open the corners.', 'increased by': 'Adding the same number to every side changes the shape.' }),
  quadsum: r('They add up to [360]°.', { 180: 'That is for a triangle. Two triangles fit in here.', 540: 'That is for five sides.' }),
  sacyl: r('Surface area = [2π_r_²*] + [2π_rh_*]', { 'π_r_²': 'There are two circles, one on top and one below.', 'π_r_²_h_': 'That is the volume.' }),
  pcubes: r('1³ = 1, 2³ = [8], 3³ = [27], 4³ = [64], 5³ = [125], 10³ = 1,000', { 9: '3³ is 3 × 3 × 3, not 3 × 3.', 12: '4³ is 4 × 4 × 4, not 4 × 3.', 8: 'That is 2 × 2 × 2.', 27: 'That is 3 × 3 × 3.', 64: 'That is 4 × 4 × 4.', 125: 'That is 5 × 5 × 5.' }),
};
