// Plainer answers for grades 6 to 8: words explained, a picture, and one easy example in short steps.
// Each entry overwrites what the card already has. words: [term, meaning]. pic: a picture shown only on the answer.
const st3 = (...xs) => `<span class="st">${xs.map(x => `<span>${x}</span>`).join('')}</span>`;
const pic = s => `<svg viewBox="0 0 230 152" aria-hidden="true">${s}</svg>`;
const ar = (x1, x2, y, h = 22) => `<path class="a" d="M${x1} ${y}Q${(x1 + x2) / 2} ${y - h * 2} ${x2} ${y}M${x2 - (x2 > x1 ? 9 : -9)} ${y - 5}L${x2} ${y}L${x2 - (x2 > x1 ? 1 : -1)} ${y - 11}"/>`;
// A number line from lo to hi with a jump from a to b.
const jump = (lo, hi, a, b, label) => { const x = n => 15 + (n - lo) * 200 / (hi - lo); let t = ''; for (let k = lo; k <= hi; k++) t += `M${x(k).toFixed(1)} 90V100`; return pic(`<path d="M10 95H220"/><path stroke-width="1.3" d="${t}"/>${ar(x(a), x(b), 86, 24)}<circle cx="${x(a)}" cy="95" r="5"/><circle class="f" cx="${x(b)}" cy="95" r="6"/>${T(x(a), 122, neg(a))}${T(x(b), 122, neg(b))}${a && b && lo < 0 && hi > 0 && Math.min(Math.abs(x(a) - x(0)), Math.abs(x(b) - x(0))) > 18 ? T(x(0), 122, '0') : ''}${T((x(a) + x(b)) / 2, 50, label)}`); };
const tl = (xs, on = () => '') => xs.map((x, k) => `<span class="tl ${on(k)}"><span>${x}</span></span>`).join('');
const facs = n => [...Array(n)].map((_, k) => k + 1).filter(k => n % k === 0);
// The factors and multiples of two numbers, with the shared ones marked.
const gl = (a, b) => {
  const g = gcd(a, b), l = a * b / g, m = n => [...Array(l / n)].map((_, k) => n * (k + 1));
  const row = (s, xs, o, hit) => `<span class="lab">${s}</span><span>${xs.map(x => `<b class="${x === hit ? 'hit' : o.includes(x) ? 'sh' : ''}">${x}</b>`).join('')}</span>`;
  return `<div class="gl"><div class="in1">${row(`Factors of ${a}`, facs(a), facs(b), g)}${row(`Factors of ${b}`, facs(b), facs(a), g)}<span class="lab"></span><span class="ok">GCF = ${g}</span></div><div class="in2">${row(`Multiples of ${a}`, m(a), m(b), l)}${row(`Multiples of ${b}`, m(b), m(a), l)}<span class="lab"></span><span class="ok">LCM = ${l}</span></div></div>`;
};
const GCF = ['GCF', 'greatest common factor: the biggest number that divides both'];
const LCM = ['LCM', 'least common multiple: the smallest number that both go into'];
const bar = (parts, y = 60) => { let x = 15, s = ''; for (const [w, on, t, u] of parts) { s += `<rect class="${on ? 's' : ''}" x="${x}" y="${y}" width="${w}" height="36"/>${t ? T(x + w / 2, y + 24, t) : ''}${u ? T(x + w / 2, y + 58, u) : ''}`; x += w; } return s; };

const CLEAR = {
  gcflcm: { ask: 'What do you get when you multiply the greatest common factor (GCF) and the least common multiple (LCM) of two numbers?',
    rule: 'GCF × LCM = the two numbers multiplied.', words: [GCF, LCM], html: gl(4, 6),
    ex: st3('For 4 and 6: GCF = 2 and LCM = 12', 'GCF × LCM: 2 × 12 = <b>24</b>', 'The numbers: 4 × 6 = <b>24</b>'),
    why: '4 is 2 × 2, and 6 is 2 × 3. The GCF takes the 2 they share. The LCM takes the rest: 2 × 2 × 3.' },
  ladder: { ask: 'You divide two numbers by the factors they share, step by step. Where do you find the GCF and the LCM?', words: [GCF, LCM],
    ex: st3('24 and 36. Divide both by 2, by 2, then by 3.', 'Side: 2 × 2 × 3 = 12, the GCF', 'Side and bottom: 12 × 2 × 3 = 72, the LCM'), why: 'The side is what they share. The bottom is what each has left.' },
  div11: { rule: 'Put −, +, −, + between the digits. The result is 0 or a multiple of 11.', html: `<div class="tiles2">${tl(['2', '−', '7', '+', '2', '−', '8'], k => k % 2 ? 'op' : '')}</div>`,
    ex: '<span class="yn"><b class="ok">Yes</b><span>2,728</span><span>2 − 7 + 2 − 8 = −11</span><b class="bad">No</b><span>2,729</span><span>2 − 7 + 2 − 9 = −12</span></span>', why: '10 is 1 less than 11, and 100 is 1 more than 99. It keeps switching like that, so the signs switch too.' },
  negneg: { pic: pic('<path d="M85 45H215M85 87H215M85 45V130M150 45V130M215 45V130M85 130H215M20 87H85M20 130H85M20 45V130M20 45H85"/>' + '<rect class="s" x="85" y="45" width="65" height="42"/><rect class="s" x="150" y="87" width="65" height="43"/>' + T(52, 72, '+') + T(52, 114, '−') + T(117, 34, '+') + T(182, 34, '−') + T(117, 72, '+') + T(182, 72, '−') + T(117, 114, '−') + T(182, 114, '+')),
    ex: st3('Same signs: (−6) × (−4) = <b>24</b>', 'Different signs: (−6) × 4 = <b>−24</b>'), why: 'A negative turns you around on the number line. Turn around twice and you face the way you started.' },
  pemdas: { pic: pic(['( )', 'exponents', '×  ÷  left to right', '+  −  left to right'].map((s, k) => `<rect class="${k === 2 ? 's' : ''}" x="20" y="${6 + k * 36}" width="190" height="30" rx="6"/>${T(115, 27 + k * 36, s)}`).join('')),
    ex: st3('20 ÷ 2 × 5', '÷ comes first from the left: 10 × 5', '= <b>50</b>'), why: 'Multiplying and dividing share a step. So do adding and subtracting. Within a step, go left to right.' },
  prime: { words: [['Prime', 'only 1 and the number itself divide it, like 7'], ['Square root', '√49 is 7, because 7 × 7 = 49']],
    pic: pic([[15, 215, '1', '36'], [40, 190, '2', '18'], [65, 165, '3', '12'], [90, 140, '4', '9']].map(([a, b, s, t]) => `<path class="a" d="M${a} 104C${a} ${104 - (b - a) * .55} ${b} ${104 - (b - a) * .55} ${b} 104"/>` + T(a, 124, s) + T(b, 124, t)).join('') + '<circle class="f" cx="115" cy="100" r="4"/>' + T(115, 124, '6') + T(115, 146, 'pairs for 36 turn at √36')),
    ex: st3('Is 97 prime? √97 is a bit less than 10.', 'Try the primes below 10: 2, 3, 5, 7.', 'None divide it, so <b>97 is prime</b>.'), why: 'Factors come in pairs, a small one and a big one. If there is no small one, there is no big one.' },
  nfactors: { words: [['Prime factorization', 'the number written as primes multiplied, like 12 = 2² × 3']],
    pic: pic('<path d="M75 40H215V130H75ZM122 40V130M168 40V130M75 85H215"/>' + T(98, 30, '1') + T(145, 30, '2') + T(191, 30, '4') + T(55, 68, '1') + T(55, 113, '3') + T(98, 68, '1') + T(145, 68, '2') + T(191, 68, '4') + T(98, 113, '3') + T(145, 113, '6') + T(191, 113, '12')),
    ex: st3('12 = 2² × 3¹', 'Exponents 2 and 1 become 3 and 2', '3 × 2 = <b>6 factors</b>: 1, 2, 3, 4, 6, 12'), why: 'You can use no 2s, one 2 or two 2s. That is 3 choices. For the 3 you have 2 choices.' },
  sum1n: { ex: st3('1 + 2 + 3 + 4 + 5', '5 × 6 = 30', '30 ÷ 2 = <b>15</b>'), why: 'The filled dots are 1 + 2 + 3 + 4 + 5. They fill exactly half of a 5 by 6 block.' },
  sumodd: { ex: st3('1 + 3 + 5 + 7 is 4 odd numbers', '4² = <b>16</b>'), why: 'Each odd number wraps around the corner and makes the next bigger square.' },
  sq5: { html: `<div class="tiles2">${tl(['6', '5'], k => k ? '' : 'op')}<span class="mid">²</span><span class="mid">→</span>${tl(['6 × 7', '25'], k => (k ? '' : 'op') + ' wide')}</div>`,
    ex: st3('65²: the tens digit is 6', '6 × 7 = 42', 'Write 25 after it: <b>4,225</b>'), why: '65 × 65 has the same area as 60 × 70 plus a small 5 × 5 square.' },
  swap: { ask: `What can you swap in “${i('a')}% of ${i('b')}” to make it easier?`, pic: pic(bar([[100, 1, '8'], [100, 0]], 14) + T(115, 78, '50% of 8 = 4') + bar([[16, 1], [184, 0, '50']], 94) + T(115, 148, '8% of 50 = 4')),
    ex: st3('8% of 50 looks hard', 'Swap it: 50% of 8', 'Half of 8 is <b>4</b>'), why: 'Both ways you multiply 8 × 50 and divide by 100.' },
  nbrs: { pic: jump(17, 23, 20, 18, '−2').replace('</svg>', ar(115, 181.7, 86, 24) + T(148, 50, '+2') + T(181.7, 122, '22') + '</svg>'), ex: st3('18 × 22. The middle is 20, and each is 2 away.', '20² = 400 and 2² = 4', '400 − 4 = <b>396</b>'), why: 'Going 2 down and 2 up almost cancels. You lose just a 2 by 2 square.' },
  fdiv: { words: [['Reciprocal', `the fraction turned upside down. ${F(2, 3)} becomes ${F(3, 2)}`]], pic: pic([0, 1, 2].map(k => [0, 1, 2, 3].map(j => `<rect class="s" x="${15 + j * 40}" y="${12 + k * 46}" width="40" height="32"/>`).join('') + T(196, 34 + k * 46, '4')).join('')),
    ex: st3(`3 ÷ ${F(1, 4)} asks: how many quarters fit in 3?`, `Flip and multiply: 3 × ${F(4, 1)} = <b>12</b>`), why: '4 quarters fit in each whole, so 3 wholes hold 3 × 4.' },
  cross: { pic: pic('<path d="M30 76H80M150 76H200"/><path class="a" d="M66 100L164 52M66 52L164 100"/>' + T(55, 60, '2') + T(55, 106, '3') + T(175, 60, '8') + T(175, 106, '12') + T(115, 82, '')),
    ex: st3(`${F('x', 6)} = ${F(10, 4)}`, `Multiply across the X: 4 × ${i('x')} = 6 × 10`, `4${i('x')} = 60, so ${i('x')} = <b>15</b>`), why: 'In the picture, 2 × 12 = 24 and 3 × 8 = 24. When two fractions are equal, these always match.' },
  pchange: { pic: pic(`<rect class="s" x="15" y="24" width="160" height="34"/>${T(95, 47, 'old: 40')}<rect class="s" x="15" y="88" width="160" height="34"/><rect x="175" y="88" width="40" height="34"/>${T(95, 111, 'new: 50')}${T(195, 111, '+10')}`),
    ex: st3('From 40 to 50', 'The change is 50 − 40 = 10', '10 ÷ 40 = 0.25, so <b>25% up</b>'), why: 'You compare the change with where you started. That is why the old amount goes on the bottom.' },
  pmult: { pic: pic(bar([[160, 1, 'you pay 80%'], [40, 0, '20%']], 50) + T(195, 38, 'off')), ex: st3('20% off $45', '100% − 20% = 80%, which is 0.8', '0.8 × 45 = <b>$36</b>'), why: 'Taking 20% away leaves 80%. So go straight to the 80%.' },
  eighth: { pic: pic([...Array(8)].map((_, k) => `<rect class="${k ? '' : 's'}" x="${15 + k * 25}" y="54" width="25" height="40"/>`).join('') + '<path d="M15 104V112H65V104M15 44V36H28V44"/>' + T(46, 134, '¼ = 25%') + T(52, 28, '12.5%')), ex: st3(`${F(3, 8)} is three eighths`, '3 × 12.5% = <b>37.5%</b>') },
  third: { pic: pic(bar([[66, 1, '33⅓%'], [67, 0, '33⅓%'], [67, 0, '33⅓%']])), ex: st3('33⅓% of 60', `That is ${F(1, 3)} of 60`, '60 ÷ 3 = <b>20</b>'), why: '100 split into 3 equal parts is 33⅓ each.' },
  eprod: { words: [['Base', 'the big number or letter'], ['Exponent', 'the small number: how many times it is multiplied']], html: `<div class="tiles2">${tl(Array(2).fill('<i>x</i>'), () => 'op')}<span class="mid">·</span>${tl(Array(3).fill('<i>x</i>'), () => 'op')}</div>`, ex: st3(`${X(i('x'), 2)} · ${X(i('x'), 3)}`, '2 of them and 3 more is 5', `<b>${X(i('x'), 5)}</b>`) },
  equot: { words: [['Base', 'the big number or letter'], ['Exponent', 'the small number: how many times it is multiplied']], html: `<div class="tiles2">${tl(Array(5).fill('<i>x</i>'), k => k < 2 ? 'gone' : 'op')}</div><div class="tiles2 low">${tl(Array(2).fill('<i>x</i>'), () => 'gone')}</div>`, ex: st3(F(X(i('x'), 5), X(i('x'), 2)), '2 on the bottom cancel 2 on the top', `5 − 2 = 3 left: <b>${X(i('x'), 3)}</b>`) },
  epow: { html: `<div class="tiles2">${[0, 1, 2].map(() => tl(Array(2).fill('<i>x</i>'), () => 'op')).join('<span class="mid">·</span>')}</div>`, ex: st3(`(${X(i('x'), 2)})³ is three groups of two`, `3 × 2 = 6, so <b>${X(i('x'), 6)}</b>`) },
  ezero: { html: `<div class="tiles2">${tl([X(2, 3), X(2, 2), X(2, 1), X(2, 0)], k => k === 3 ? 'op' : '')}</div><div class="tiles2 low">${tl(['8', '4', '2', '1'], k => k === 3 ? 'op' : '')}</div>`,
    ex: st3('7⁰ = <b>1</b>', '(−250)⁰ = <b>1</b>'), why: 'Each step right divides by 2: 8, 4, 2. The next step is 2 ÷ 2 = 1. It works the same for any number.' },
  eneg: { html: `<div class="tiles2">${tl([X(2, 2), X(2, 1), X(2, 0), X(2, '−1'), X(2, '−2')], k => k > 2 ? 'op' : '')}</div><div class="tiles2 low">${tl(['4', '2', '1', F(1, 2), F(1, 4)], k => k > 2 ? 'op' : '')}</div>`,
    ex: st3('2⁻³ is one over 2³', `${F(1, '2 × 2 × 2')} = <b>${F(1, 8)}</b>`), why: 'Each step right divides by 2. After 1 it keeps going: a half, then a quarter.' },
  eprodpow: { html: `<div class="tiles2">${[0, 1, 2].map(() => tl(['2', '<i>x</i>'], k => k ? 'op' : '')).join('<span class="mid">·</span>')}</div>`,
    ex: st3(`(2${i('x')})³ is 2${i('x')} three times`, `Three 2s and three ${i('x')}’s`, `2³${i('x')}³ = <b>8${i('x')}³</b>`), why: `Every copy brings its own 2 and its own ${i('x')}.` },
  dist: { ex: st3(`4(${i('x')} − 3)`, `4 × ${i('x')} and 4 × 3`, `<b>4${i('x')} − 12</b>`), why: `One tall rectangle cut in two. The two parts, ${i('ab')} and ${i('ac')}, add up to the whole.` },
  drt: { words: [['Rate', 'speed, such as miles in one hour']], pic: pic('<path d="M15 95H215M15 88V102M81.700 88V102M148.300 88V102M215 88V102"/>' + ar(15, 80, 84) + ar(82, 147, 84) + ar(149, 214, 84) + T(48, 52, '1 h') + T(115, 52, '1 h') + T(182, 52, '1 h') + T(15, 122, '0') + T(82, 122, '50') + T(148, 122, '100') + T(208, 122, '150')),
    ex: st3('50 miles an hour for 3 hours', '50 × 3 = <b>150 miles</b>', 'Going back: 150 ÷ 50 = 3 hours'), why: 'Every hour adds the same 50 miles.' },
  slope: { words: [['Slope', 'how steep a line is']], ex: st3('From (1, 2) to (4, 11)', 'Up: 11 − 2 = 9. Right: 4 − 1 = 3.', '9 ÷ 3 = <b>3</b>') },
  ymxb: { words: [['Slope', 'how steep the line is']] },
  interest: { words: [['Principal', 'the money you start with'], ['Interest', 'the extra money you earn or owe']], pic: pic('<rect class="s" x="15" y="50" width="110" height="60"/>' + [0, 1, 2].map(k => `<rect x="${135 + k * 28}" y="50" width="24" height="60"/>${T(147 + k * 28, 86, '10')}`).join('') + T(70, 86, '$200') + T(175, 132, '3 years')),
    ex: st3('$200 at 5% for 3 years', '5% of 200 is $10 each year', '10 × 3 = <b>$30</b>'), why: 'You earn the same amount every year.' },
  distf: { ex: st3('From (1, 1) to (4, 5)', 'Across 3, up 4', '√(3² + 4²) = √25 = <b>5</b>'), why: 'Across and up make a right triangle, and the distance is its long side. So this is the Pythagorean theorem.' },
  atri: { words: [['Base and height', 'the bottom, and how tall it is straight up']], ex: st3('Base 10, height 6', '10 × 6 = 60', 'Half of 60 is <b>30</b>') },
  apar: { words: [['Parallelogram', 'a four-sided shape with two pairs of parallel sides']], ex: st3('Base 9, height 4', '9 × 4 = <b>36</b>') },
  circ: { words: [['Circumference', 'the distance around a circle'], ['Radius', 'from the center to the edge'], ['Diameter', 'all the way across, so twice the radius']], ex: st3('Radius 5', '2 × π × 5 = <b>10π</b>', 'about 31.4'), why: 'Every circle is about 3.14 times as far around as it is across. That number is π.' },
  acirc: { words: [['Radius', 'from the center to the edge'], ['Diameter', 'all the way across, so twice the radius']], ex: st3('Radius 6', '6² = 36', '<b>36π</b>, about 113'), why: `Cut it like a pizza and line up the slices. They almost make a rectangle, π${i('r')} wide and ${i('r')} tall.` },
  pyth: { words: [['Right triangle', 'a triangle with a square corner'], ['Legs', 'the two short sides'], ['Hypotenuse', 'the long side, across from the square corner']], ex: st3('Legs 6 and 8', '36 + 64 = 100', '√100 = <b>10</b>, the hypotenuse') },
  atrap: { words: [['Trapezoid', 'a four-sided shape with one pair of parallel sides']], ex: st3('Parallel sides 6 and 10, height 4', '6 + 10 = 16, and half of 16 is 8', '8 × 4 = <b>32</b>'), why: 'Average the two parallel sides, and it works like a rectangle.' },
  triples: { ex: st3('A right triangle has short sides 9 and 12', 'That is 3 and 4, times 3', 'So the long side is 5 × 3 = <b>15</b>'), why: 'If you spot one, you can skip all the squaring.' },
  scale: { ex: st3('Make every side 3 times as long', '3 × 3 = 9', 'The area is <b>9 times</b> as big'), why: 'It grows across and it grows up. Count the small squares in the picture.' },
  suppl: { ex: st3('One angle is 110°', '180 − 110 = <b>70°</b>') },
  vert: { ex: st3('One angle is 40°', 'The one across is also <b>40°</b>', 'The other two are 180 − 40 = 140°'), why: 'Each of the two makes a straight line with the same angle between them.' },
  trisum: { ex: st3('Two angles are 50° and 60°', '50 + 60 = 110', '180 − 110 = <b>70°</b>') },
  extang: { words: [['Exterior angle', 'the outside angle you get when you extend one side']], ex: st3('The two far angles are 50° and 60°', '50 + 60 = <b>110°</b>'), why: 'The third inside angle makes 180° with the far two. It also makes 180° with the outside angle. So those match.' },
  parl: { words: [['Parallel', 'lines that never meet'], ['Corresponding', 'in the same spot at each crossing'], ['Alternate interior', 'between the two lines, on opposite sides of the crossing line']], ex: st3('One angle is 65°', 'Its corresponding and alternate interior angles are <b>65°</b>', 'All the others are 180 − 65 = 115°'), why: 'Slide one crossing along the line and it lands exactly on the other.' },
  sabox: { words: [['Surface area', 'the area of all the outside faces together']], ex: st3('A box 2 by 3 by 4', 'Faces: 2 × 3 = 6, 2 × 4 = 8, 3 × 4 = 12', '6 + 8 + 12 = 26, twice is <b>52</b>'), why: 'Every face has a twin on the other side.' },
  vcyl: { ex: st3('Radius 3, height 10', 'Bottom circle: π × 9 = 9π', '9π × 10 = <b>90π</b>'), why: 'Find the area of the bottom circle, then multiply by how tall it is.' },
  vcone: { ex: st3('Radius 3, height 10', 'As a cylinder: π × 9 × 10 = 90π', 'A third of that is <b>30π</b>') },
  vsph: { ex: st3('Radius 3', '3³ = 27', `${F(4, 3)} × 27 = 36, so <b>36π</b>`) },
  sacyl: { words: [['Surface area', 'the area of the whole outside']], ex: st3('Radius 3, height 5', 'Two circles: 2 × 9π = 18π', 'Side: 2 × π × 3 × 5 = 30π', '18π + 30π = <b>48π</b>'), why: 'Peel off the label and it is a rectangle. Its width is the distance around the circle.' },
  mean: { words: [['Mean', 'the average']], ex: st3('4, 7 and 10', '4 + 7 + 10 = 21', '21 ÷ 3 = <b>7</b>') },
  median: { words: [['Median', 'the middle value']], ex: st3('3, 9, 1, 7, 4', 'In order: 1, 3, <b>4</b>, 7, 9', 'The middle one is <b>4</b>'), why: 'Half the values are below it and half are above.' },
  prob: { words: [['Probability', 'how likely something is, from 0 to 1']], ex: st3('Roll more than 4 on a die', 'You want 5 or 6: that is 2 out of 6', `${F(2, 6)} = <b>${F(1, 3)}</b>`), why: 'In the picture, 2 of the 6 circles are winners.' },
  comp: { ex: st3('30% chance of rain', '100% − 30% = <b>70%</b> chance of no rain') },
  indep: { words: [['Independent', 'one event does not change the chance of the other']], ex: st3('Flip two coins. Both land heads?', `${F(1, 2)} × ${F(1, 2)} = <b>${F(1, 4)}</b>`), why: 'There are 4 equal results: HH, HT, TH and TT. Only one is two heads.' },
  unitrate: { words: [['Unit rate', 'the amount for just one']], pic: pic([0, 1, 2, 3].map(k => `<circle class="${k ? '' : 's'}" cx="${40 + k * 50}" cy="86" r="21"/>${T(40 + k * 50, 92, '$3')}`).join('') + '<path d="M19 54V44H211V54"/>' + T(115, 34, '$12 for 4')), ex: st3('$12 for 4 pounds', '12 ÷ 4 = <b>$3 for one pound</b>'), why: 'Share the $12 equally among the 4 pounds.' },
  inverse: { words: [['Opposite operations', '+ and −, and × and ÷. Each one undoes the other']], pic: pic('<path d="M115 40V128M85 128H145M35 40H195M35 40L15 84H55ZM195 40L175 84H215Z"/>' + `<text x="35" y="106">x + 9</text>` + T(195, 106, '15')),
    ex: st3(`${i('x')} + 9 = 15`, 'Take 9 from both sides', `${i('x')} = <b>6</b>`), why: 'An equation is like a balance. Do the same to both sides and it stays level.' },
  subneg: { pic: jump(0, 9, 4, 7, '+3'), ex: st3('4 − (−3)', 'becomes 4 + 3', '= <b>7</b>'), why: 'If someone takes away a $3 debt, you are $3 better off.' },
  addneg: { rule: 'Ignore the signs and subtract. Then use the sign of the bigger one.', pic: jump(-10, 1, -9, -5, '+4'), ex: st3('−9 + 4', '9 − 4 = 5', '9 is bigger and it is negative, so <b>−5</b>'), why: 'You start at −9 and move 4 to the right. That is not enough to reach 0.' },
  ykx: { words: [['Proportional', `when ${i('x')} doubles, ${i('y')} doubles too`]], ex: st3(`${i('x')} = 4 gives ${i('y')} = 12`, '12 ÷ 4 = 3', `<b>${i('y')} = 3${i('x')}</b>`), why: `${i('y')} ÷ ${i('x')} is the same number for every pair. That number is ${i('k')}.` },
  ineq: { pic: pic('<path d="M10 80H220M115 72V88"/><circle class="f" cx="182" cy="80" r="6"/><circle cx="215" cy="80" r="6"/><circle class="f" cx="48" cy="80" r="6"/><circle cx="15" cy="80" r="6"/>' + T(182, 108, '2') + T(213, 108, '3') + T(48, 108, '−2') + T(17, 108, '−3') + T(115, 108, '0') + T(190, 52, '2 &lt; 3') + T(46, 52, '−2 &gt; −3')),
    ex: st3(`−2${i('x')} &lt; 10`, 'Divide both sides by −2, and flip', `<b>${i('x')} &gt; −5</b>`), why: '3 is more than 2, but −3 is less than −2. Going negative swaps the order.' },
  sci: { pic: pic([...'45000'].map((d, k) => T(35 + k * 40, 100, d)).join('') + '<circle class="f" cx="55" cy="98" r="3"/>' + [3, 2, 1, 0].map(k => ar(95 + k * 40, 55 + k * 40, 78, 13)).join('') + T(135, 40, '4 places')), ex: st3('45,000: move the point 4 places to get 4.5', `<b>4.5 × ${X(10, 4)}</b>`, `Small ones: 0.003 = 3 × ${X(10, '−3')}`), why: 'Each place you move the point is one × 10.' },
  pctprop: { pic: pic('<rect x="15" y="54" width="200" height="38"/><rect class="s" x="15" y="54" width="150" height="38"/>' + T(15, 44, '0') + T(165, 44, '24') + T(209, 44, '32') + T(20, 114, '0%') + T(165, 114, '?') + T(206, 114, '100%')), ex: st3('24 is what percent of 32?', '24 ÷ 32 = 0.75', '<b>75%</b>'), why: 'Percent means “out of 100”. The whole usually comes after the word “of”.' },
  fdp: { pic: pic((() => { let s = ''; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) s += `<rect class="${y * 10 + x >= 25 ? 's' : ''}" stroke-width="1" x="${50 + x * 13}" y="${8 + y * 13}" width="13" height="13"/>`; return s; })()), ex: st3(F(3, 4), '3 ÷ 4 = 0.75', '0.75 × 100 = <b>75%</b>'), why: '75 of the 100 squares are filled. That is three quarters, 0.75 and 75%.' },
  metric: { words: [['Short forms', 'k is kilo, c is centi and m is milli, so km is kilometer and mL is milliliter']], ex: st3('3.5 km to m is 3 steps down', '3.5 × 10 × 10 × 10', '= <b>3,500 m</b>') },
  graphineq: { ex: st3(`${i('x')} &lt; 4: <b>open</b> at 4, arrow left`, `${i('x')} ≥ −3: <b>closed</b> at −3, arrow right`), why: 'Filled in means that number counts too. Empty means it doesn’t.' },
  compl: { ex: st3('One angle is 35°', '90 − 35 = <b>55°</b>') },
  similar: { words: [['Similar', 'one is an enlarged or shrunk copy of the other']], ex: st3('Sides 2 and 3 become 4 and 6', '4 ÷ 2 = 2 and 6 ÷ 3 = 2', 'The scale factor is <b>2</b>') },
  quadsum: { ex: st3('Three angles are 110°, 80° and 95°', '110 + 80 + 95 = 285', '360 − 285 = <b>75°</b>') },
  pcubes: { words: [['Cube of 4', '4 × 4 × 4']], pic: pic('<path d="M60 55H140V135H60ZM60 55L95 22H175L140 55M175 22V102L140 135"/><path class="p" d="M100 55V135M60 95H140M100 55L135 22M77.500 38.500H157.500V118.500M140 95L175 62"/>' + T(100, 150, '2') + T(48, 100, '2') + T(170, 132, '2')), ex: st3('4³ = 4 × 4 × 4 = <b>64</b>', 'Backward: ∛64 = <b>4</b>'), why: 'The picture is 2 × 2 × 2, which is 8 small blocks.' },
};
for (const id in CLEAR) { const r = RULES.find(z => z.id === id); Object.assign(r, CLEAR[id]); }

// The same factors and multiples picture, one step at a time, for any two numbers.
DEMOS.gcflcm = {
  tall: 144,
  start: { a: 4, b: 6 }, sliders: [['a', 'First number', 2, 10], ['b', 'Second number', 2, 10]],
  steps: v => { const g = gcd(v.a, v.b), l = v.a * v.b / g; return [
    `Take two numbers: ${v.a} and ${v.b}.`,
    `These numbers divide each one evenly. The biggest one in both lists is ${g}. That is the GCF.`,
    `Now count up by ${v.a}s and by ${v.b}s. The first number they both reach is ${l}. That is the LCM.`,
    `Multiply them: ${g} × ${l} = ${g * l}. And ${v.a} × ${v.b} = ${v.a * v.b}. It’s the same!`]; },
  draw: v => gl(v.a, v.b),
  tip: 'Try other numbers. Do the two answers ever differ?',
};
