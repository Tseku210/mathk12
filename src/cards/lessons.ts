import { F, X } from './helpers';
import { lesson } from './types';
import type { Html, Lesson } from './types';

// A lesson asks before it tells: one small question at a time about one picture, and the rule comes last.
// types.ts says what a lesson is made of. What every lesson keeps to:
// - A question asks for one thing, and nothing on the screen gives the answer away.
// - A new word or symbol is explained where it first appears.
// - Under the rule, the picture shows the whole rule at once, with its letters and colors.
// - The last words add something: why it works, or how to use it.
const on = (from: number, to = 99) => `data-on="${from},${to}"`;            // visible from one time to another
const mv = (at: Record<number, string>) => `data-mv='${JSON.stringify(at)}'`;                // { time: CSS transform }, kept until the next one
const drag = (k: string, dx: number, dy: number) => `data-drag="${k},${dx},${dy}"`;         // dragging by (dx, dy) takes slider k from min to max
const c1 = (s: Html) => `<b class="c1">${s}</b>`, c2 = (s: Html) => `<b class="c2">${s}</b>`, V = (s: Html) => `<i>${s}</i>`;
type Point = [x: number, y: number];
const px = (n: number) => +n.toFixed(2);
const les = (h: number, s: Html, alt: string) => `<svg class="les" viewBox="0 0 460 ${h}" role="group" aria-label="${alt}">${s}</svg>`;
const G = (a: string, s: Html) => `<g ${a}>${s}</g>`;
const box = (x: number, y: number, w: number, h: number, k: string, a = '') => `<rect x="${px(x)}" y="${px(y)}" width="${px(w)}" height="${px(h)}" class="${k}" ${a}/>`;
const shape = (ps: Point[], k: string, a = '') => `<path d="M${ps.map(p => p.map(px).join(' ')).join('L')}Z" class="${k}" ${a}/>`;
const line = (d: string, k: string, a = '') => `<path d="${d}" class="${k}" ${a}/>`;
const arrow = (x: number, y: number, w: number, a: string) => line(`M${px(x)} ${y}h${w}m-7 -5l7 5l-7 5`, 'w0', a);
const say = (x: number, y: number, s: Html | number, k = '', a = '') => `<text x="${px(x)}" y="${px(y)}" class="${k}" ${a}>${s}</text>`;
const tapper = (what: string | number, label: string, s: Html, a = '') => `<g data-tap="${what}" role="button" tabindex="0" aria-label="${label}" ${a}>${s}</g>`;
const over = (x: number, y: number, n: Html | number, d: Html | number, k = '', a = '') => G(a, say(x, y - 5, n, 'sm ' + k) + line(`M${px(x - 11)} ${y}h22`, 'w0') + say(x, y + 17, d, 'sm ' + k));   // a fraction
// A number in a box. Tappable when it is given a label.
const chip = (x: number, y: number, s: number, k: string, label?: string) => { const g = box(x, y, 46, 42, k, 'rx="8"') + say(x + 23, y + 28, s); return label ? tapper(s, label, g) : g; };

export const LESSONS: Record<string, Lesson> = {
  apar: lesson({
    v: { x: 0 },
    draw: v => { const u = 28, L = 34, T = 22, B = T + 4 * u, H = L + 3 * u, R = L + 9 * u;
      let grid = ''; for (let k = 1; k < 9; k++) grid += `M${H + k * u} ${T}V${B}`; for (let k = 1; k < 4; k++) grid += `M${H} ${T + k * u}H${R + 3 * u}`;
      return les(172, G(on(0, 3), shape([[H, B], [R, B], [R + 3 * u, T], [H, T]], 'k1') + G(`${drag('x', 9 * u, 0)} style="transform:translateX(${px(v.x * 9 * u)}px)"`, shape([[L, B], [H, B], [H, T]], 'k1 hi') + say(L + 30, T + 50, '5')) + line(grid, 'thin', on(3, 3)))
        + G(`${on(4)} ${mv({ 5: 'skewX(-32deg)' })} style="transform-origin:0 ${B}px"`, shape([[L, B], [R, B], [R + 3 * u, T], [H, T]], 'k1'))
        + G(mv({ 4: `translateX(${3 * u}px)` }), line(`M${H} ${T}V${B}`, 'w2 dash') + say(H + 15, T + 62, '4', 't2', on(0, 5)) + say(H + 15, T + 62, 'h', 'v t2', on(6)))
        + G(mv({ 1: `translateX(${3 * u}px)`, 4: 'translateX(0)' }), line(`M${L} ${B}H${R}`, 'w1') + say((L + R) / 2, B + 25, '9', 't1', on(0, 5)) + say((L + R) / 2, B + 25, 'b', 'v t1', on(6))) + arrow(214, 9, 60, on(4, 4)), 'A parallelogram with base 9, slanted side 5 and height 4'); },
    beats: [
      { q: 'This shape leans. Drag the dark triangle over to the other end.', slide: [['x', 'Move the triangle', 0, 1, .01]], ok: v => v.x > .93, goal: { x: 1 },
        yes: 'It fits exactly. Now it is a rectangle, and it has the same area as before.' },
      { q: 'What is the area of the rectangle?', pick: ['9 × 4 = 36', '9 × 5 = 45', '9 + 4 = 13'], a: 0,
        no: { 1: '5 is the slanted side. Look how tall the rectangle is.', 2: 'That adds two sides. Think of 4 rows with 9 squares in each.' },
        yes: '4 rows of 9 squares is 36. So the area of the leaning shape is 36 too.' },
      { q: 'What happens to the area if the top edge slides to the right, so that the shape leans more?', pick: ['It grows', 'It stays 36', 'It shrinks'], a: 1,
        no: { 0: 'The slanted side gets longer. But is the shape any wider or taller?', 2: 'It looks thinner. But is the base or the height any smaller?' },
        yes: `It is still ${c1('9')} along the bottom and ${c2('4')} tall. Only the slanted side changed.` },
    ],
    rule: `${V('A')} = ${c1(V('b'))} × ${c2(V('h'))}`, end: 'Base times height. The height goes straight up, never along the slanted side.',
  }),
  pyth: lesson({
    v: { x: 0 },
    draw: v => { const u = 27, X = 135, Y = 6, P = (a: number, b: number): Point => [X + a * u, Y + b * u], tri = (...p: Point[]) => shape(p.map(q => P(...q)), 'ink');
      const moved = (dx: number, dy: number, ...p: Point[]) => G(`${drag('x', dx * u, dy * u)} style="transform:translate(${px(v.x * dx * u)}px,${px(v.x * dy * u)}px)"`, tri(...p));
      const c = (a: number, b: number) => { const [x, y] = P(a, b); return say(x, y + 6, 'c', 'v t2'); };
      const frame = box(X, Y, 7 * u, 7 * u, 'k2') + tri([0, 0], [3, 0], [0, 4]) + tri([7, 0], [7, 3], [3, 0]), hole = c(4.65, 1.95) + c(5.05, 4.65) + c(2.35, 5.05) + c(1.95, 2.35), c2nd = say(...P(3.5, 3.75), '<tspan class="v">c</tspan>²', 'big t2', on(1));
      const legs = (a: Html, b: Html, k: string, at: string) => G(at, say(X + 1.5 * u, Y + 17, a, k) + say(X + 5 * u, Y + 17, b, k) + say(X + 12, Y + 2 * u + 6, b, k));
      return les(204, say(X + 3.5 * u, Y + 3.5 * u + 8, '=', 'big', on(6)) + G(`${on(6)} ${mv({ 6: 'translateX(114px)' })}`, frame + tri([7, 7], [4, 7], [7, 3]) + tri([0, 7], [0, 4], [4, 7]) + hole + c2nd + legs('a', 'b', 'v inv', ''))
        + G(mv({ 6: 'translateX(-114px)' }), frame + moved(-4, -3, [7, 7], [4, 7], [7, 3]) + moved(3, -4, [0, 7], [0, 4], [4, 7])
        + (v.x < .02 ? hole + c2nd : '')
        + legs('3', '4', 'inv', on(0, 5)) + legs('a', 'b', 'v inv', on(6))
        + line(`M${X + 3 * u} ${Y + 4 * u}V${Y + 7 * u}`, 'w2 dash', on(3))
        + say(...P(1.5, 5.75), '9', 'big t2', on(5, 5)) + say(...P(5, 5.25), '16', 'big t2', on(5, 5)) + say(...P(1.5, 5.75), '<tspan class="v">a</tspan>²', 'big t2', on(6)) + say(...P(5, 5.25), '<tspan class="v">b</tspan>²', 'big t2', on(6)) + say(...P(1.5, 6.8), '3', 't2', on(3, 4)) + say(...P(5, 6.8), '4', 't2', on(3, 4))), 'Four copies of a right triangle inside a square frame'); },
    beats: [
      { q: `Four copies of one right triangle sit in a frame. The hole in the middle is a square with sides of ${c2(V('c'))}. What is the area of the hole?`, pick: ['<i>c</i> × <i>c</i>', '4 × <i>c</i>', '<i>c</i> + <i>c</i>'], a: 0,
        no: { 1: 'That is the distance around it. Area is side times side.', 2: 'That is only two of its sides added. Area is side times side.' },
        yes: `Side times side, so the hole is ${c2('<i>c</i>²')}. The next step shows how big that is.` },
      { q: 'Slide the two bottom triangles up until they fit against the others.', slide: [['x', 'Move the triangles', 0, 1, .01]], ok: v => v.x > .93, goal: { x: 1 },
        yes: 'Now the hole is two smaller squares. The frame and the triangles didn’t change, so the hole is still the same size.' },
      { q: 'One small square has sides of 3. The other has sides of 4. What is their total area?', pick: ['3 + 4 = 7', '9 + 16 = 25', '7 × 7 = 49'], a: 1,
        no: { 0: 'Those are the sides. Work out the area of each square first.', 2: 'That is the whole frame, with the triangles.' },
        yes: `So ${c2('<i>c</i>²')} is 25 too, and ${c2('<i>c</i>')} is 5, because 5 × 5 = 25.` },
    ],
    rule: `${V('a')}² + ${V('b')}² = ${V('c')}²`, end: `Both frames are the same size and hold the same four triangles, so the holes are equal. ${V('a')} and ${V('b')} are the legs, the two short sides. ${V('c')} is the hypotenuse, the long side.`,
  }),
  ymxb: lesson({
    v: { m: 2, b: 3 },
    draw: v => { const X = 78, B = 194, w = 66, h = 9.6, col = (k: number) => { const x = X + k * w - 17; let s = box(x, B - v.b * h, 34, v.b * h, 'k2'); for (let j = 0; j < k; j++) s += box(x, B - (v.b + (j + 1) * v.m) * h, 34, v.m * h, 'k1'); return s + say(x + 17, B - (v.b + k * v.m) * h - 7, '$' + (v.b + k * v.m), 'sm', on(0, 2)); };
      return les(222, [0, 1, 2, 3, 4, 5].map(k => G(k < 4 ? '' : on(k === 4 ? 1 : 3), col(k)) + say(X + k * w, B + 20, k, 'sm')).join('') + say(X - 26, B + 20, 'week', 'sm end') + line(`M${X - 30} ${B}H440`, 'thin2') + G(on(3), line(`M${X} ${B}V8`, 'thin2') + say(X - 14, 20, 'y', 'v') + say(450, B + 5, 'x', 'v'))
        + line(`M${X} ${px(B - v.b * h)}L${X + 5 * w} ${px(B - (v.b + 5 * v.m) * h)}`, 'w0', on(3)) + `<circle cx="${X}" cy="${px(B - v.b * h)}" r="5.5" class="dot2" ${on(3)}/>`
        + `<text x="170" y="34" class="eq" ${on(3)}><tspan class="v">y</tspan> = <tspan class="t1">${v.m}</tspan><tspan class="v">x</tspan> + <tspan class="t2">${v.b}</tspan></text>`, 'Money saved each week, as growing stacks'); },
    beats: [
      { q: `You start with ${c2('$3')} and save ${c1('$2')} every week. How much do you have after 4 weeks?`, pick: ['$8', '$11', '$20'], a: 1,
        no: { 0: 'That is what you added in 4 weeks. Don’t forget the $3 you started with.', 2: 'You only get the $3 once, at the start. After that it is $2 a week.' },
        yes: `${c2('3')} at the start, and 4 × ${c1('2')} = 8 more. That makes 11.` },
      { q: `After ${V('x')} weeks you have ${V('y')} dollars. Which equation says that?`, pick: ['<i>y</i> = 3<i>x</i> + 2', '<i>y</i> = 5<i>x</i>', '<i>y</i> = 2<i>x</i> + 3'], a: 2,
        no: { 0: 'That starts with $2 and saves $3 a week. It is the other way around.', 1: 'That saves $5 a week and starts with nothing.' },
        yes: `${c1('2')} for every week, plus the ${c2('3')} you started with. The tops of the stacks make a straight line, because each step up is the same.` },
      { q: `Your friend starts with ${c2('$1')} and saves ${c1('$3')} a week. Slide to make their line.`, slide: [['m', 'Each week', 0, 3, 1], ['b', 'At the start', 0, 5, 1]], ok: v => v.m === 3 && v.b === 1, goal: { m: 3, b: 1 }, exact: 1,
        yes: `It climbs ${c1('3')} every week. That is called the slope. It starts at ${c2('1')} on the ${V('y')}-axis. That is called the ${V('y')}-intercept.` },
    ],
    rule: `${V('y')} = ${c1(V('m'))}${V('x')} + ${c2(V('b'))}`, end: `${c1(V('m'))} is the slope, how far the line climbs for each step right. ${c2(V('b'))} is the ${V('y')}-intercept, where it crosses the ${V('y')}-axis.`,
  }),
  mean: lesson({
    v: { s: [2, 9, 4], n: -1 },
    draw: v => { const B = 184, h = 19, W = 74, X = 230 - v.s.length * W / 2;
      return les(214, v.s.map((n, k) => tapper(k, `Stack of ${n}`, box(X + k * W, 0, W, B + 28, 'none') + [...Array(n)].map((_, j) => box(X + k * W + 10, B - (j + 1) * h, W - 20, h - 3, 'k1' + (k === v.n && j === n - 1 ? ' new' : ''), 'rx="3"')).join('') + say(X + k * W + W / 2, B + 22, n))).join('') + line(`M${X} ${B + .5}H${X + v.s.length * W}`, 'thin2'), 'Stacks of blocks'); },
    beats: [
      { q: 'Three friends have 2, 9 and 4 sweets. Make it fair. Tap a stack to move one sweet to the smallest stack.',
        tap: (v, t) => { const lo = v.s.indexOf(Math.min(...v.s)); if (v.s[+t] - v.s[lo] < 2) return 'That stack has none to spare. Take from the tallest one.'; v.s[+t]--; v.s[lo]++; v.n = lo; }, ok: v => new Set(v.s).size === 1, goal: { s: [5, 5, 5] },
        yes: 'Now everyone has 5. That fair share is the mean, also called the average.' },
      { q: 'How could you find the 5 without moving anything?', start: { s: [2, 9, 4], n: -1 }, goal: { s: [5, 5, 5] }, pick: ['2 + 9 + 4 = 15, then 15 ÷ 3', '9 − 4 = 5', '2 + 9 + 4 = 15, then 15 ÷ 2'], a: 0,
        no: { 1: 'That gives 5 by luck. It leaves out the friend with 2.', 2: 'The 15 sweets are shared by three friends, not two.' },
        yes: 'Put all the sweets together, then share them equally among 3 friends.' },
      { q: 'A fourth friend comes with only 1 sweet. What happens to the mean?', start: { s: [5, 5, 5, 1], n: -1 }, goal: { s: [4, 4, 4, 4] }, pick: ['It goes up', 'It stays 5', 'It goes down'], a: 2,
        no: { 0: 'There is one more sweet, but there is also one more friend to share with.', 1: 'To give everyone 5 you would need 20 sweets. You have 16.' },
        yes: '16 ÷ 4 = 4. A number below the mean pulls the mean down.' },
    ],
    end: 'It is the fair share: put everything together, then split it equally.',
  }),
  gcflcm: lesson({
    v: { t: 0 },
    draw: v => { const X = 128, S = 54, W = 72, up = 24, dn = 92, row = (y: number, xs: number[], k: string) => xs.map((n, j) => { const hit = v.t === n; return chip(X + j * S, y, n, hit ? k : 'k0', `${n}`); }).join(''), lab = (y: number, s: Html, a = '') => say(0, y + 28, s, 'lab', a);
      const part = (c: number, r: 0 | 1, n: number, k: string, m?: Point) => G(m ? mv({ 5: `translate(${m[0] * W}px,${m[1] * (dn - up)}px)` }) : '', chip(X + c * W, r ? dn : up, n, 'k0') + G(on(5), chip(X + c * W, r ? dn : up, n, k))), times = (c: number, y: number, a = '') => say(X + c * W - 13, y + 28, '×', '', a);
      return les(150, G(on(0, 1), lab(up, 'Go into 4') + lab(dn, 'Go into 6') + row(up, [1, 2, 4], 'k1') + row(dn, [1, 2, 3, 6], 'k1'))
        + G(on(2, 3), lab(up, 'Count by 4s') + lab(dn, 'Count by 6s') + row(up, [4, 8, 12, 16, 20, 24], 'k2') + row(dn, [6, 12, 18, 24, 30, 36], 'k2'))
        + G(on(4), box(X - 6, up - 7, 58, dn - up + 56, 'gone', 'rx="12" ' + on(4, 4)) + lab(up, '4 is', on(4, 4)) + lab(dn, '6 is', on(4, 4)) + lab(up, 'GCF', on(5)) + lab(dn, 'LCM', on(5)) + part(0, 0, 2, 'k1') + part(1, 0, 2, 'k2', [0, 1]) + part(0, 1, 2, 'k2') + part(1, 1, 3, 'k2', [1, 0]) + times(1, up, on(4, 4)) + times(1, dn) + times(2, dn, on(5)) + say(X + 58, up + 28, '= 2', 'st', on(5)) + say(X + 2 * W + 58, dn + 28, '= 12', 'st', on(5))), 'Two rows of numbers, one for 4 and one for 6'); },
    beats: [
      { q: 'The top row goes into 4 with nothing left over. The bottom row goes into 6. Tap the biggest number that is in both rows.', tap: (v, t) => { v.t = +t; return t === '2' ? '' : t === '1' ? '1 is in both rows, but there is a bigger one.' : `${t} is only in one row.`; }, ok: v => v.t === 2, goal: { t: 2 },
        yes: `${c1('2')} is the biggest number that goes into both. It is called the greatest common factor, or GCF.` },
      { q: 'Now count up by 4s and by 6s. Tap the first number that is in both rows.', start: { t: 0 }, tap: (v, t) => { v.t = +t; return t === '12' ? '' : t === '24' ? '24 is in both rows, but there is an earlier one.' : `${t} is only in one row.`; }, ok: v => v.t === 12, goal: { t: 12 },
        yes: `${c2('12')} is the first number they both reach. It is called the least common multiple, or LCM.` },
      { q: 'Here are 4 and 6 in their smallest parts. The GCF is the 2 they share. Which parts make the LCM, 12?', pick: ['2 × 3', '2 × 2 × 3', '2 × 2 × 2 × 3'], a: 1,
        no: { 0: 'That is 6. You can’t reach it by counting in 4s, because 4 needs two 2s.', 2: 'That is 24. It works for both, but it isn’t the first one.' },
        yes: 'The GCF and the LCM use the same four parts as 4 and 6. So 2 × 12 has to equal 4 × 6. Both are 24.' },
    ],
    rule: `${c1('GCF')} × ${c2('LCM')} = the two numbers multiplied`, end: 'Both sides are made of the same parts. So if you know the GCF, you can find the LCM. Here that is 4 × 6 = 24, then 24 ÷ 2 = 12.',
  }),
  inverse: lesson({
    v: {},
    draw: () => { const u = 22, X = 60, a = 52, b = 108, H = 42, bar = (x: number, y: number, n: number, s: Html, k: string, at = '') => G(at, box(X + x * u, y, n * u, H, k) + say(X + (x + n / 2) * u, y + 28, s)), eq = (s: Html, from: number, to: number) => `<text x="230" y="28" class="eq" ${on(from, to)}>${s}</text>`, x = '<tspan class="v">x</tspan>';
      return les(158, eq(`${x} + 9 = 15`, 0, 0) + eq(`${x} = 6`, 1, 1) + eq(`3${x} = 12`, 2, 2) + eq(`${x} = 4`, 3, 3) + eq(`${x} − 5 = 8`, 4, 4) + eq(`${x} = 13`, 5, 5) + eq(`${x} + 9 <tspan class="t2">− 9</tspan> = 15 <tspan class="t2">− 9</tspan>`, 6, 99)
        + [on(0, 1), on(6)].map((at, k) => G(at, bar(0, a, 6, x, 'k1') + G(on(k, 0), bar(6, a, 9, '9', 'k2') + bar(0, b, 15, '15', 'k0')) + G(on(1), bar(6, a, 9, '9', 'gone') + bar(0, b, 6, '6', 'k0') + bar(6, b, 9, '9', 'gone')))).join('')
        + G(on(2, 3), [0, 1, 2].map(k => bar(k * 4, a, 4, x, 'k1', k ? on(0, 2) : '') + (k ? bar(k * 4, a, 4, x, 'gone', on(3)) : '') + bar(k * 4, b, 4, '4', k ? 'gone' : 'k0', on(3))).join('') + bar(0, b, 12, '12', 'k0', on(0, 2)))
        + G(on(4, 5), bar(0, a, 13, x, 'k1', on(5)) + G(on(0, 4), box(X, a, 8 * u, H, 'k1') + box(X + 8 * u, a, 5 * u, H, 'gone') + say(X + 4 * u, a + 28, `${x} − 5`) + say(X + 10.5 * u, a + 28, '5')) + bar(0, b, 8, '8', 'k0') + bar(8, b, 5, '5', 'k2', on(5))), 'Two bars of the same length, one for each side of the equation'); },
    beats: [
      { q: `The two bars are the same length. What do you take off both, so that only ${V('x')} is left on top?`, pick: ['6', '9', '15'], a: 1,
        no: { 0: `Take 6 off the top and you still have some of the 9 next to ${V('x')}.`, 2: 'That takes away the whole bottom bar.' },
        yes: `Take ${c2('9')} off both and they still match. So ${V('x')} is 6. You undid + 9 with − 9.` },
      { q: `This time three ${V('x')}’s make 12. How do you get one ${V('x')}?`, pick: ['Subtract 3 from both', 'Multiply both by 3', 'Divide both by 3'], a: 2,
        no: { 0: `The 3 is not added on. It is 3 copies of ${V('x')}.`, 1: `That makes nine ${V('x')}’s. You want just one.` },
        yes: `Split both bars into 3 equal parts. One part is 4. You undid × 3 with ÷ 3.` },
      { q: `Here 5 was cut off ${V('x')}, and 8 is left. How do you get the whole ${V('x')} back?`, pick: ['Add 5 to both', 'Subtract 5 from both', 'Add 8 to both'], a: 0,
        no: { 1: 'That cuts off another 5. You want to put it back.', 2: '8 is what is left. What was cut off?' },
        yes: `Put the 5 back on both. So ${V('x')} is 13. You undid − 5 with + 5.` },
    ],
    end: `The opposite of + is −, and the opposite of × is ÷. Do it to both sides, so that they stay equal. Here that leaves ${V('x')} = 6.`,
  }),
  negneg: lesson({
    v: {},
    draw: () => { const Z = 396, u = 25, Y = 106, R = 31, neg = (n: number) => n < 0 ? `(−${-n})` : n, m = (n: number) => n < 0 ? '−' + -n : n;
      let ticks = `M24 ${Y}H440`; for (let n = -14; n <= 1; n++) ticks += `M${Z + n * u} ${Y - 5}v10`;
      const jump = (j: number) => { const x = Z - 4 * u * j; return line(`M${x} ${Y - 8}Q${x - 2 * u} ${Y - 74} ${x - 4 * u + 5} ${Y - 12}m-1 -11v12l11 -4`, 'w1', on(1, 1)) + say(x - 2 * u, Y - 54, '−4', 't1', on(1, 1)); };
      const row = (n: number, k: number, q: number, a: number) => { const y = 24 + k * R; return G(on(q), say(214, y, `${neg(n)} × (−4) =`, 'end big2') + say(222, y, '?', 'st big2', on(0, a - 1)) + say(222, y, m(-4 * n), 'st big2 ' + (n < 0 ? 't1' : ''), on(a))) + (k ? say(300, y - R / 2 + 4, '+ 4', 'st sm t2', on(Math.max(3, a), 5)) : ''); };
      const group = (from: number, to: number, s: string, k: string) => line(`M290 ${8 + from * R}V${28 + to * R}`, k === 't1' ? 'w1' : 'w2') + say(304, 24 + (from + to) / 2 * R, s, 'st sm ' + k);
      return les(192, G(on(0, 1), line(ticks, 'thin2') + [-12, -8, -4, 0].map(n => say(Z + n * u, Y + 28, m(n), n === -12 ? 'end12' : '', n === -12 ? on(1) : '')).join('') + jump(0) + jump(1) + jump(2) + `<circle cx="${Z}" cy="${Y}" r="5.5" class="dot1"/>`)
        + row(3, 0, 2, 2) + row(2, 1, 2, 2) + row(1, 2, 2, 2) + row(0, 3, 2, 2) + row(-1, 4, 4, 5) + row(-2, 5, 5, 5) + G(on(6), group(0, 2, 'different signs', 't2') + group(4, 5, 'same signs', 't1')), 'A number line, then a list of multiplications by negative 4'); },
    beats: [
      { q: '3 × (−4) means three jumps of −4, starting at 0. Where do you land?', pick: ['−12', '−7', '12'], a: 0,
        no: { 1: 'Each jump is 4 long, and you make three of them.', 2: 'Jumps of −4 go left, below 0.' },
        yes: 'Three jumps to the left land on −12. So a positive times a negative is negative.' },
      { q: 'Now make one jump fewer each time. What happens to the answer?', pick: ['It goes down by 4', 'It goes up by 4', 'It stays the same'], a: 1,
        no: { 0: 'Read the answers from top to bottom: −12, −8, −4, 0. Are they getting smaller or bigger?', 2: 'Read the answers from top to bottom: −12, −8, −4, 0.' },
        yes: 'With one jump fewer to the left, you end up 4 higher every time.' },
      { q: 'Keep the list going. What comes after 0?', pick: ['−4', '0', '4'], a: 2,
        no: { 0: 'The answers went up by 4 at every step. Don’t turn around now.', 1: 'It went up by 4 at every step. Do it once more.' },
        yes: 'Up 4 again. So a negative times a negative is positive.' },
    ],
    rule: `${c1('Same signs')} give a positive. ${c2('Different signs')} give a negative.`, end: 'Dividing works the same way. (−8) ÷ (−4) = 2, and 8 ÷ (−4) = −2.',
  }),
  acirc: lesson({
    v: { n: 4 },
    draw: v => { const r = 66, C = [78, 92], n = v.n, t = Math.PI / n, w = 2 * r * Math.sin(t), hh = r * Math.cos(t), X = 184, B = 92 + hh / 2, T = B - hh, f = px;
      let s = '', p = '';
      for (let k = 0; k < n; k++) { const a = 2 * t * k - Math.PI / 2, b = a + 2 * t, up = k % 2 === 0, x = X + w / 2 + k * w / 2;
        s += line(`M${C}L${f(C[0] + r * Math.cos(a))} ${f(C[1] + r * Math.sin(a))}A${r} ${r} 0 0 1 ${f(C[0] + r * Math.cos(b))} ${f(C[1] + r * Math.sin(b))}Z`, up ? 'k1' : 'k2');
        p += up ? line(`M${f(x)} ${f(B)}L${f(x - w / 2)} ${f(T)}A${r} ${r} 0 0 1 ${f(x + w / 2)} ${f(T)}Z`, 'k1') : line(`M${f(x)} ${f(T)}L${f(x - w / 2)} ${f(B)}A${r} ${r} 0 0 0 ${f(x + w / 2)} ${f(B)}Z`, 'k2'); }
      const E = X + (n + 1) * w / 2;
      return les(186, G('style="stroke-width:' + (n > 16 ? 1 : 1.6) + '"', s + p) + line(`M${C[0]} ${C[1]}V${C[1] - r}`, 'w0', on(2)) + say(C[0] + 13, C[1] - 28, 'r', 'v halo', on(2))
        + line(`M${f(E + 12)} ${f(T)}V${f(B)}`, 'w0', on(2)) + say(E + 26, 98, '?', '', on(2, 2)) + say(E + 26, 98, 'r', 'v', on(3))
        + line(`M${X} ${f(B + 16)}H${f(E)}`, 'w2', on(4)) + say((X + E) / 2, B + 40, '?', 't2', on(4, 4)) + say((X + E) / 2, B + 40, 'π<tspan class="v">r</tspan>', 't2', on(5)), 'A circle cut into slices, and the slices in a row'); },
    beats: [
      { q: 'Cut the circle into slices and line them up. Slide to make more slices, until the row looks like a rectangle.', slide: [['n', 'Slices', 4, 32, 4]], ok: v => v.n >= 28, goal: { n: 32 },
        yes: 'The thinner the slices, the straighter the edges. The area is still the area of the circle.' },
      { q: 'How tall is the rectangle?', pick: ['The radius, <i>r</i>', 'The whole way across, 2<i>r</i>'], a: 0,
        no: { 1: 'Each slice goes from the middle of the circle to the edge. That is only half the way across.' },
        yes: `Each slice goes from the middle to the edge, so it is ${V('r')} tall.` },
      { q: `The edge all around the circle is 2π${V('r')}. Half of it runs along the top and half along the bottom. How wide is the rectangle?`, pick: ['2π<i>r</i>', 'π<i>r</i>', '2<i>r</i>'], a: 1,
        no: { 0: 'That is the whole edge. Only half of it is along the bottom.', 2: `That is straight across the circle. You want half of 2π${V('r')}.` },
        yes: `Half of 2π${V('r')} is ${c2('π<i>r</i>')}. Now multiply: ${c2('π<i>r</i>')} wide times ${V('r')} tall.` },
    ],
    rule: `${V('A')} = ${c2('π' + V('r'))} × ${V('r')} = π${V('r')}²`, end: `The rectangle is ${c2('π' + V('r'))} wide and ${V('r')} tall, and the circle has the same area. ${V('r')} × ${V('r')} is ${V('r')}².`,
  }),
  parl: lesson({
    v: { x: 0, t: '' },
    draw: v => { const th = 55 * Math.PI / 180, A: Point = [262, 54], D: Point = [262 - 92 / Math.tan(th), 146], r = 31, dir = (a: number): Point => [Math.cos(a), -Math.sin(a)], O: Record<string, Point> = { ur: [0, 55], ul: [55, 180], ll: [180, 235], lr: [235, 360] }, NAME: Record<string, string> = { ur: 'above right', ul: 'above left', ll: 'below left', lr: 'below right' };
      const wedge = ([x, y]: Point, k: string, cls: string) => { const [a, b] = O[k].map(z => z * Math.PI / 180), p = dir(a), q = dir(b); return line(`M${px(x)} ${y}L${px(x + r * p[0])} ${px(y + r * p[1])}A${r} ${r} 0 0 0 ${px(x + r * q[0])} ${px(y + r * q[1])}Z`, cls); };
      const cross = (P: Point, live?: 1) => Object.keys(O).map(k => { const w = wedge(P, k, k === 'ur' || k === 'll' ? 'k1' : 'k2'); return live ? tapper(k, `Angle ${NAME[k]}`, w + (v.t === k ? wedge(P, k, 'ring') : '')) : w; }).join('');
      const at = (P: Point, a: number, d: number): Point => [P[0] + d * Math.cos(a * Math.PI / 180), P[1] - d * Math.sin(a * Math.PI / 180) + 6], e = dir(th);
      return les(200, line(`M40 ${A[1]}H420M40 ${D[1]}H420M${px(D[0] - 58 * e[0])} ${px(D[1] - 58 * e[1])}L${px(A[0] + 58 * e[0])} ${px(A[1] + 58 * e[1])}`, 'w0')
        + cross(A) + G(on(1), cross(D, 1)) + G(`${on(0, 0)} ${drag('x', D[0] - A[0], D[1] - A[1])} style="transform:translate(${px(v.x * (D[0] - A[0]))}px,${px(v.x * (D[1] - A[1]))}px)"`, cross(A))
        + [on(2, 3), on(6)].map(t => G(t, wedge(A, 'ur', 'ring') + say(...at(A, 27, 54), '55°'))).join('') + G(on(6), wedge(D, 'ur', 'ring')) + [on(3, 3), on(6)].map(t => say(...at(D, 27, 54), '55°', '', t)).join('')
        + G(on(4), wedge(A, 'lr', 'ring') + say(...at(A, 300, 52), '125°')) + say(...at(D, 120, 52), '125°', '', on(5))
        + line(`M400 ${A[1]}H${A[0]}L${px(D[0])} ${D[1]}H60`, 'w9', on(5)), 'A slanted line crossing two parallel lines'); },
    beats: [
      { q: 'The two flat lines are parallel, so they never meet. Slide the four angles down the slanted line to the other crossing.', slide: [['x', 'Move the angles', 0, 1, .01]], ok: v => v.x > .95, goal: { x: 1 },
        yes: 'They fit exactly. Both crossings have the same angles, because the flat lines never tilt toward each other.' },
      { q: 'The marked angle is 55°. Tap the angle in the same spot at the bottom crossing.', tap: (v, t) => { v.t = t; return t === 'ur' ? '' : t === 'll' ? 'That one is 55° too, but it is in the opposite spot. Look above the flat line, on the right.' : 'That is the wide angle. Look above the flat line, on the right.'; }, ok: v => v.t === 'ur', goal: { t: 'ur' },
        yes: 'Same spot, same size. These are called corresponding angles.' },
      { q: 'Now a 125° angle is marked. Tap the matching angle that is also between the flat lines, but on the other side of the slanted line.', start: { t: '' }, tap: (v, t) => { v.t = t; return t === 'ul' ? '' : t === 'lr' ? 'That is in the same spot. Look between the two flat lines.' : 'That one is 55°. You want a wide one.'; }, ok: v => v.t === 'ul', goal: { t: 'ul' },
        yes: 'These are called alternate interior angles. The dark line makes a Z, and they sit in its corners.' },
    ],
    end: 'Two angles side by side on a straight line add up to 180°. Here that is 55° and 125°.',
  }),
  fdiv: lesson({
    v: {},
    draw: () => { const W = 124, X = 28, Y = 40, H = 62, gap = 16, q = (k: number) => X + Math.floor(k / 4) * (W + gap) + (k % 4) * (W / 4), Z = 140;
      const part = (x: number, a: number, b: number) => say(x, Z - 11, a) + line(`M${x - 8} ${Z - 6}h16`, 'thin2') + say(x, Z + 11, b), eq = (s: Html, from: number, to: number) => say(230, Z, s, 'big2', on(from, to));
      return les(158, [0, 1, 2].map(k => box(X + k * (W + gap), Y, W, H, 'k0') + say(X + k * (W + gap) + W / 2, Y + 38, '1', '', on(0, 0))).join('') + [...Array(12)].map((_, k) => box(q(k), Y, W / 4, H, 'none cut', on(1)) + box(q(k), Y, W / 4, H, Math.floor(k / 3) % 2 ? 'k2' : 'k1', on(3)) + say(q(k) + W / 8, Y + 38, '¼', '', on(1, 2)) + say(q(k) + W / 8, Y + 38, Math.floor(k / 3) + 1, '', on(3))).join('') + say(230, 24, '3 cups', '', on(0, 0)) + say(230, 24, '12 quarters', '', on(1, 2)) + say(230, 24, '4 servings', '', on(3))
        + eq('3 × 4 = 12', 1, 2) + eq('3 × 4 ÷ 3 = 4', 3, 4) + G(on(5, 5), say(212, Z, '3 ×', 'big2 end') + part(228, 4, 3) + say(244, Z, '= 4', 'big2 st')) + G(on(6), say(170, Z, '3 ÷', 'big2 end') + part(186, 3, 4) + say(202, Z, '= 3 ×', 'big2 st') + part(272, 4, 3) + say(288, Z, '= 4', 'big2 st')), 'Three cups, each cut into quarters'); },
    beats: [
      { q: `How many servings of ${F(3, 4)} cup can you make from 3 cups of rice? That is 3 ÷ ${F(3, 4)}. First cut every cup into quarters. How many quarters are there?`, pick: ['4', '7', '12'], a: 2,
        no: { 0: 'That is just one cup. You have 3 of them.', 1: 'That adds 3 and 4. Each of the 3 cups gives 4 quarters.' },
        yes: '3 cups with 4 quarters each make 3 × 4 = 12 quarters.' },
      { q: 'One serving is 3 quarters. How many servings can you make from 12 quarters?', pick: ['4', '9', '36'], a: 0,
        no: { 1: 'That takes away 3 just once. Keep making servings until it is all used.', 2: 'That multiplies. You are splitting 12 into groups of 3.' },
        yes: `12 ÷ 3 = 4 servings. So 3 ÷ ${F(3, 4)} = 4.` },
      { q: 'You multiplied the 3 cups by 4, then divided by 3. Which single step does the same?', pick: [`× ${F(3, 4)}`, `× ${F(4, 3)}`], a: 1,
        no: { 0: 'That multiplies by 3 and divides by 4. It is the other way around.' },
        yes: `${F(4, 3)} is ${F(3, 4)} turned upside down. That is called its reciprocal.` },
    ],
    end: 'The × 4 cuts the cups into quarters. The ÷ 3 puts 3 quarters in each serving. The flipped fraction does both.',
  }),
  trisum: lesson({
    v: { x: 0, w: 0 },
    draw: v => { const [a, b, h] = v.w ? [30, 40, 112] : [50, 60, 132], R = Math.PI / 180, C: Point = [v.w ? 262 : 247, 36], y = C[1] + h, A: Point = [C[0] - h / Math.tan(a * R), y], B: Point = [C[0] + h / Math.tan(b * R), y], r = 36;
      const wedge = ([x, y]: Point, p: number, q: number, k: string) => line(`M${px(x)} ${px(y)}L${px(x + r * Math.cos(p * R))} ${px(y - r * Math.sin(p * R))}A${r} ${r} 0 0 0 ${px(x + r * Math.cos(q * R))} ${px(y - r * Math.sin(q * R))}Z`, k);
      const torn = (P: Point, p: number, q: number, k: string) => { const dx = C[0] - P[0], dy = C[1] - P[1]; return wedge(P, p, q, 'gone') + G(`${drag('x', dx, dy)} style="transform:translate(${px(P[0] + v.x * dx)}px,${px(P[1] + v.x * dy)}px) rotate(${px(180 * v.x)}deg)"`, wedge([0, 0], p, q, k)); };
      const at = ([x, y]: Point, t: number, n: number, k?: string) => say(x + 58 * Math.cos(t * R), y - 58 * Math.sin(t * R) + 6, n + '°', k), top = v.x > .5;
      return les(212, shape([A, B, C], 'k0') + wedge(C, 180 + a, 360 - b, 'mid') + torn(A, 0, a, 'k1') + torn(B, 180 - b, 180, 'k2') + line(`M${C[0] - 120} ${C[1]}h240`, 'w0', on(2))
        + G(on(3), (top ? at(C, 180 + a / 2, a, 't1') + at(C, 360 - b / 2, b, 't2') : at(A, a / 2, a, 't1') + at(B, 180 - b / 2, b, 't2')) + at(C, 270 + (a - b) / 2, 180 - a - b))
        + say(230, 202, `<tspan class="t1">${a}</tspan> + <tspan class="t2">${b}</tspan> + ${180 - a - b} = 180`, 'big2', on(4)), 'A triangle with its three corners colored'); },
    beats: [
      { q: 'Tear off the two bottom corners. Drag them up next to the top corner.', slide: [['x', 'Move the corners', 0, 1, .01]], ok: v => v.x > .95, goal: { x: 1 },
        yes: 'The three corners fit together, and their top edge is a straight line.' },
      { q: 'How many degrees are there along a straight line?', pick: ['90°', '180°', '360°'], a: 1,
        no: { 0: 'That is a square corner. A straight line is two of those, side by side.', 2: 'That is a full turn, all the way around. A straight line is half of that.' },
        yes: `So ${c1('50')} + ${c2('60')} + 70 has to be 180.` },
      { q: 'What do the three angles add up to if the triangle gets wider and flatter?', pick: ['More than 180°', 'Still 180°', 'Less than 180°'], a: 1, start: { x: 0 }, goal: { x: 1, w: 1 },
        no: { 0: 'The top angle gets wider. But what happens to the two at the bottom?', 2: 'The bottom angles get narrower. But what happens to the one at the top?' },
        yes: 'The top angle gained 40°, and the other two lost 20° each. The corners still make a straight line.' },
    ],
    end: 'If you know two of the angles, take them away from 180° to find the third.',
  }),
  atri: lesson({
    v: { x: 0, a: 3 },
    draw: v => { const u = 25, X = 130, T = 40, B = T + 5 * u, R = X + 8 * u, P = X + v.a * u, m = (T + B) / 2;
      let grid = ''; for (let k = 1; k < 8; k++) grid += `M${X + k * u} ${T}V${B}`; for (let k = 1; k < 5; k++) grid += `M${X} ${T + k * u}H${R}`;
      const corner = (S: number, n: 1 | -1) => { const o = `transform-origin:${px((S + P) / 2)}px ${m}px`; return shape([[S, T], [P, T], [S, B]], 'gone') + G(`${drag('x', (P - S) / 3, 5 * u / 3)} style="${o};transform:rotate(${px(n * 180 * v.x)}deg)"`, G(`${mv({ 6: `rotate(${-180 * n}deg)` })} style="${o}"`, shape([[S, T], [P, T], [S, B]], 'k2'))); };
      return les(212, shape([[X, B], [R, B], [P, T]], 'k1') + corner(X, -1) + corner(R, 1) + line(grid, 'thin', on(2)) + line(`M${X} ${B}H${R}L${P} ${T}Z`, 'w1')
        + line(`M${P} ${T}V${B}`, 'w0 dash', on(4)) + arrow(P, 26, 60, on(4, 4)) + say((X + R) / 2, B + 27, '8', 't1', on(2, 5)) + say(X - 18, m + 6, '5', '', on(2, 5)) + say((X + R) / 2, B + 27, 'b', 'v t1', on(6)) + say(X - 18, m + 6, 'h', 'v', on(6)), 'A triangle in a box that is 8 wide and 5 tall'); },
    beats: [
      { q: 'This triangle sits in a box. Turn the two leftover corners inward. Do they cover the triangle?', slide: [['x', 'Turn the corners', 0, 1, .01]], ok: v => v.x > .95, goal: { x: 1 },
        yes: 'They cover it exactly. So the triangle is as big as the two leftover corners together.' },
      { q: 'The box is 8 wide and 5 tall. What is the area of the triangle?', pick: ['20', '40', '13'], a: 0,
        no: { 1: 'That is the whole box. How much of it is the triangle?', 2: 'That adds the sides. Multiply them to get the area of the box first.' },
        yes: 'The box is 8 × 5 = 40. The triangle is half of it, and that is 20.' },
      { q: 'What happens to the area if the top corner slides to the right?', pick: ['It grows', 'It stays 20', 'It shrinks'], a: 1, start: { x: 0 }, goal: { x: 1, a: 7 },
        no: { 0: 'One side gets longer. But is the triangle any wider or taller?', 2: 'It looks thinner. But is the base or the height any smaller?' },
        yes: 'The two corners still cover it exactly. It is still half of the box.' },
    ],
    rule: `${V('A')} = ${F(1, 2)} × ${c1(V('b'))} × ${V('h')}`, end: 'Base times height is the whole box. The triangle is half of it.',
  }),
  dist: lesson({
    v: {},
    draw: () => { const X = 104, h = 30, n = [0, 1, 2, 3], y = (k: number) => 34 + k * 36, x = '<tspan class="v">x</tspan>', foot = (x: number, s: Html, k: string, a = '') => say(x, 206, s, 'big2 ' + k, a);
      const meals = (a: string, t: number, [b, c, sum1, sum2]: Html[]) => G(a, say(X + 72, 22, 'pizza', 'sm') + n.map(k => box(X, y(k), 144, h, 'k1') + say(X + 72, y(k) + 21, b)).join('') + foot(X + 72, sum1, 't1', on(2))
        + G(mv({ [t]: 'translateX(38px)' }), say(X + 178, 22, 'drink', 'sm') + n.map(k => box(X + 144, y(k), 68, h, 'k2') + say(X + 178, y(k) + 21, c)).join('') + foot(X + 178, '?', 't2', on(2, 2)) + foot(X + 178, sum2, 't2', on(3))) + say(X + 163, 206, '+', 'big2', on(2)));
      return les(216, meals(on(0, 3), 2, [x, '3', '4' + x, '12'])
        + G(on(6), line(`M${X - 10} ${y(0)}h-8V${y(3) + h}h8`, 'w0') + say(X - 32, y(2) + 2, 'a', 'v')) + meals(on(6), 0, ['b', 'c', 'ab', 'ac'].map(s => `<tspan class="v">${s}</tspan>`))
        + G(on(4, 5), say(X + 50, 22, 'pizza', 'sm') + say(X + 122, 22, 'off', 'sm') + n.map(k => box(X, y(k), 100, h, 'k1') + box(X + 100, y(k), 44, h, 'gone') + say(X + 50, y(k) + 21, x + ' − 2') + say(X + 122, y(k) + 21, '2', 't2')).join('') + G(on(5), foot(X + 50, '4' + x, 't1') + foot(X + 86, '−', '') + foot(X + 122, '8', 't2'))), 'Four rows, one for each lunch'); },
    beats: [
      { q: `One lunch is a pizza for ${c1('<i>x</i>')} dollars and a drink for ${c2('$3')}. You buy 4 lunches. What do you pay for?`, pick: ['4 pizzas and 1 drink', '4 pizzas and 4 drinks', '1 pizza and 4 drinks'], a: 1,
        no: { 0: 'Every lunch comes with its own drink.', 2: 'Every lunch comes with its own pizza.' },
        yes: `One lunch is ${c1(V('x'))} + ${c2('3')}, so 4 lunches are 4(${V('x')} + 3). That means 4 of everything inside the parentheses.` },
      { q: `The pizzas cost ${c1('4<i>x</i>')} together. How much do the drinks cost?`, pick: ['$3', '$7', '$12'], a: 2,
        no: { 0: 'That is one drink. You bought 4.', 1: 'That adds 4 and 3. You pay $3, four times.' },
        yes: `4 × 3 = 12. So 4(${V('x')} + 3) = ${c1('4<i>x</i>')} + ${c2('12')}.` },
      { q: `Next time you buy only 4 pizzas, and each one is ${c2('$2')} off. That is 4(${V('x')} − 2). What do you pay?`, pick: ['4<i>x</i> − 2', '<i>x</i> − 8', '4<i>x</i> − 8'], a: 2,
        no: { 0: 'That takes off $2 only once. Every pizza is $2 off.', 1: 'You still buy 4 pizzas, not one.' },
        yes: `$2 off, four times, is $8 off. So 4(${V('x')} − 2) = ${c1('4<i>x</i>')} − ${c2('8')}.` },
    ],
    rule: `${V('a')}(${c1(V('b'))} + ${c2(V('c'))}) = ${V('a')}${c1(V('b'))} + ${V('a')}${c2(V('c'))}`, end: `Multiply everything inside the parentheses by ${V('a')}, not only the first part.`,
  }),
  addneg: lesson({
    v: { p: [0, 0, 0] },
    draw: v => { const c = (j: number, y: number, s: string, k: string) => { const x = 114 + j * 58, off = v.p[j]; return tapper(s + j, s === '−' ? 'Lost point' : 'Won point', `<circle cx="${x}" cy="${y}" r="21" class="${off ? 'gone' : k}"/>` + (off ? '' : say(x, y + 8, s, 'big'))); };
      const u = 9, X = 82, H = 40, bar = (y: number, a: number, n: number, s: Html, k: string, t: string) => box(X + a * u, y, n * u, H, k, t) + say(X + (a + n / 2) * u, y + 27, s, '', t);
      return les(152, G(on(0, 3), [0, 1, 2, 3, 4].map(j => c(j, 40, '−', 'k2')).join('') + [0, 1, 2].map(j => c(j, 102, '+', 'k1')).join('') + say(28, 46, '−5', 'big2 t2') + say(28, 108, '+3', 'big2 t1'))
        + G(on(4), say(34, 47, '−20', 'big2 t2') + say(34, 107, '+35', 'big2 t1') + bar(20, 0, 20, '20', 'k2', on(4, 4)) + bar(80, 0, 35, '35', 'k1', on(4, 4)) + bar(20, 0, 20, '20', 'gone', on(5)) + bar(80, 0, 20, '20', 'gone', on(5)) + bar(80, 20, 15, '15', 'k1', on(5))), 'Lost points on top and won points below'); },
    beats: [
      { q: `You lose ${c2('5')} points in a game, then win ${c1('3')}. A lost point and a won point cancel out. Tap the pairs that cancel.`,
        tap: (v, t) => { const j = +t[1]; if (j > 2) return 'There is no won point below that one to cancel it.'; v.p[j] = 1; }, ok: v => v.p.every(Boolean), goal: { p: [1, 1, 1] },
        yes: 'All the won points are used up, and 2 lost points are left.' },
      { q: 'So what is −5 + 3?', pick: ['−8', '−2', '2'], a: 1,
        no: { 0: 'That is losing 3 more. You won 3, so you are better off than −5.', 2: 'There are 2 left. But are they won points or lost points?' },
        yes: `5 − 3 = 2 are left over, and they are lost points. So the answer is ${c2('−2')}.` },
      { q: `Now you lose ${c2('20')} points, then win ${c1('35')}. What is −20 + 35?`, pick: ['15', '55', '−15'], a: 0,
        no: { 1: 'The 20 lost points cancel 20 of the won ones. They don’t add to them.', 2: 'This time you won more than you lost. Which kind is left over?' },
        yes: `35 − 20 = 15 are left over, and they are won points. So the answer is ${c1('15')}.` },
    ],
    end: 'The points cancel in pairs, so only the difference is left. Here it is 35 − 20 = 15. It is positive, because 35 is farther from 0 than −20.',
  }),
  vcone: lesson({
    v: { n: 0, f: 0 },
    draw: v => { const T = 40, B = 176, r = 50, e = 11, C = 84, D = 226, h = B - T, M = (T + B) / 2, Q = 384, ring = (x: number, y: number, w: number, k: string) => `<ellipse cx="${x}" cy="${px(y)}" rx="${w}" ry="${px(e * w / r)}" class="${k}"/>`, lv = (n: number) => B - n * h / 3;
      const water = (n: number) => line(`M${D - r} ${px(lv(n))}V${px(lv(n - 1))}A${r} ${e} 0 0 0 ${D + r} ${px(lv(n - 1))}V${px(lv(n))}Z`, 'k1') + ring(D, lv(n), r, 'k1');
      return les(208, tapper('cone', 'Pour a cone of water into the can', line(`M${C - r} ${T}L${C} ${B}L${C + r} ${T}A${r} ${e} 0 0 0 ${C - r} ${T}Z`, 'k0') + G(`class="${v.f ? 'pour' : ''}" style="transform-origin:${C}px ${B}px"`, line(`M${C - r} ${T}L${C} ${B}L${C + r} ${T}Z`, 'k1') + ring(C, T, r, 'k1')))
        + line(`M${D - r} ${T}V${B}A${r} ${e} 0 0 0 ${D + r} ${B}V${T}`, 'w0') + [1, 2, 3].slice(0, v.n).map(n => G(v.f && n === v.n ? 'class="fill"' : '', water(n) + [on(0, 1), on(4)].map(t => say(D, lv(n) + h / 6 + 11, n, '', t)).join(''))).join('') + ring(D, T, r, 'rim')
        + G(on(2, 3), line(`M${C - r - 16} ${M}H${D + r + 16}`, 'w2 dash') + box(Q - r, M - r, 2 * r, 2 * r, 'none cut', on(3)) + `<circle cx="${Q}" cy="${M}" r="${r}" class="k0"/>` + line(`M${Q} ${M - r}V${M + r}M${Q - r} ${M}H${Q + r}`, 'thin2', on(3)) + G(mv({ 3: `translate(${-r / 2}px,${-r / 2}px)` }), `<circle cx="${Q}" cy="${M}" r="${r / 2}" class="k1"/>`) + say(Q, M + r + 26, 'from above', 'sm'))
        + G(on(4), line(`M${D} ${T}H${D + r}`, 'w2') + line(`M${D + r + 18} ${T}V${B}`, 'w2')) + say(D + r / 2, T - 16, '3', 't2', on(4, 5)) + say(D + r + 38, M + 6, '10', 't2', on(4, 5)) + say(D + r / 2, T - 16, 'r', 'v t2', on(6)) + say(D + r + 36, M + 6, 'h', 'v t2', on(6)), 'A cone of water next to an empty can, just as wide and just as tall'); },
    beats: [
      { q: 'The cone is as wide and as tall as the can. Guess how many cones of water fill the can. Then tap the cone to find out.', tap: v => { v.n++; v.f = 1; }, ok: v => v.n === 3, goal: { n: 3 },
        yes: 'It takes 3. So the cone holds a third of what the can holds.' },
      { q: 'Why so little? Cut both halfway down. There the cone is half as wide as the can. How much of the can’s circle does it cover?', pick: [F(1, 2), F(1, 3), F(1, 4)], a: 2, start: { f: 0 },
        no: { 0: 'It is half as wide from left to right, and also from front to back. Look at it from above.', 1: 'A third is for the whole cone. Here, compare just the two circles.' },
        yes: 'It fits in one of the four squares, so it covers a quarter. The cone gets narrow in two directions, and that is why it holds so little.' },
      { q: `The can has radius ${c2('3')} and height ${c2('10')}. It holds π × 3² × 10 = 90π. How much does the cone hold?`, pick: ['30π', '45π', '270π'], a: 0,
        no: { 1: 'That is half of the can. How many cones did it take to fill it?', 2: 'That is 3 cans. The cone holds less than one.' },
        yes: '3 cones fill the can, so one cone is 90π ÷ 3 = 30π.' },
    ],
    rule: `${V('V')} = ${F(1, 3)} × ${c2(`π${V('r')}²${V('h')}`)}`, end: `${c2(`π${V('r')}²${V('h')}`)} is a can with the same width and height. The cone is a third of it.`,
  }),
  subneg: lesson({
    v: { p: [0, 0, 0] },
    draw: v => { const c = (j: number, y: number, s: string, k: string) => `<circle cx="${52 + j * 58}" cy="${y}" r="21" class="${k}"/>` + (k === 'gone' ? '' : say(52 + j * 58, y + 8, s, 'big')), Y = 156;
      const at = (x: number, s: Html | number, k = '', a = '') => say(x, Y, s, 'big2 ' + k, a), score = (s: Html | number, from: number, to: number) => say(362, 38, s, 'st big', on(from, to));
      return les(186, v.p.map((off, j) => tapper(j, 'Lost point', c(j, 30, '−', off ? 'gone' : 'k2'))).join('') + [0, 1, 2, 3, 4, 5, 6].map(j => c(j, 88, '+', 'k1')).join('') + say(292, 37, 'Score:', 'st', on(0, 5)) + score(v.p.some(Boolean) ? '?' : 4, 0, 0) + score('?', 1, 2) + score(7, 3, 5)
        + G(on(2), at(118, 4) + at(145, '−') + at(186, '(−3)', 't2') + at(230, '=')) + at(268, '?', '', on(2, 2)) + at(268, 7, '', on(3, 4)) + G(on(5), at(268, 4) + at(297, '+', 't1') + at(326, 3, 't1'))
        + G(on(6), say(118, Y + 25, 'a', 'v') + say(192, Y + 25, 'b', 'v t2') + say(268, Y + 25, 'a', 'v') + say(326, Y + 25, 'b', 'v t1')), '3 lost points above 7 won points'); },
    beats: [
      { q: `You won ${c1('7')} points and lost ${c2('3')}, so your score is 4. Then the judge says the lost points were a mistake. Tap them to take them away.`,
        tap: (v, t) => { v.p[+t] = 1; }, ok: v => v.p.every(Boolean), goal: { p: [1, 1, 1] },
        yes: 'The lost points were holding your score down. Now they are gone.' },
      { q: `Taking away 3 lost points is written 4 − ${c2('(−3)')}. What is your score now?`, pick: ['1', '4', '7'], a: 2,
        no: { 0: 'That is 4 − 3. It takes away won points, but you took away lost ones.', 1: 'That was the score with the lost points. Count what is left.' },
        yes: 'Only the 7 won points are left. You took something away, and your score went up.' },
      { q: 'Which of these gives the same answer as 4 − (−3)?', pick: ['4 − 3', '4 + 3', '−4 + 3'], a: 1,
        no: { 0: 'That is 1. Your score went up, not down.', 2: 'That is −1. The 4 you start from stays a 4.' },
        yes: 'Taking away 3 lost points is as good as winning 3 points.' },
    ],
    rule: `${V('a')} − ${c2(`(−${V('b')})`)} = ${V('a')} ${c1(`+ ${V('b')}`)}`, end: 'Two minus signs next to each other turn into a plus. You can start from any number: −2 − (−5) = −2 + 5 = 3.',
  }),
  ezero: lesson({
    v: {},
    draw: () => { const C = [54, 172, 288, 396], B = 102;
      const row = (y: number, b: string, k: string, vals: (Html | number)[], from: number[]) => vals.map((n, j) => { const m = j && (C[j - 1] + C[j]) / 2; return G(on(from[j]), say(C[j], y, `<tspan class="${k}">${b}</tspan>${'³²¹⁰'[j]}${n === '' ? '' : ' = ' + n}`, 'big2' + (j === 3 ? ' t1' : '')) + (j ? line(`M${m - 12} ${y - 25}h24m-6 -4.500l6 4.500l-6 4.500`, 'w2') + say(m, y - 34, `÷ <tspan class="${k}">${b}</tspan>`, 'sm t2') : '')); }).join('');
      return les(190, G(on(0, 3), C.map((x, j) => G(on(j), [...Array(8 >> j)].map((_, n) => box(x - (13 << j) / 2, B - n * 10, 13 << j, 7, 'k1', 'rx="2"')).join(''))).join(''))
        + G(mv({ 4: 'translateY(-122px)' }), row(174, '2', '', [8, 4, 2, 1], [0, 1, 2, 3]) + say(C[3], 174, '2⁰ = ?', 'big2', on(2, 2))) + row(113, '5', '', [125, 25, 5, 1], [4, 4, 4, 5]) + say(C[3], 113, '5⁰ = ?', 'big2', on(4, 4)) + G(on(6), row(174, 'x', 'v', ['', '', '', 1], [6, 6, 6, 6])), 'A sheet of paper, folded and then opened one fold at a time'); },
    beats: [
      { q: `Fold a sheet of paper in half 3 times. It gets 2 × 2 × 2 = ${X(2, 3)} = 8 layers. Now open one fold. How many layers are left?`, pick: ['7', '6', '4'], a: 2,
        no: { 0: 'Opening a fold takes away more than one layer. The last fold doubled them all.', 1: 'The last fold doubled the layers. Undo that.' },
        yes: `Opening a fold divides the layers by 2. With 2 folds there are ${X(2, 2)} = 4.` },
      { q: `Open another fold, and there are ${X(2, 1)} = 2 layers. Open the last one. With 0 folds, how many layers are there?`, pick: ['0', '1', '2'], a: 1,
        no: { 0: 'Is the paper gone when you unfold it?', 2: `That is with 1 fold. Open it too.` },
        yes: `The flat sheet is still there, so there is 1 layer. That means ${X(2, 0)} = 1.` },
      { q: `Try it with 5. Now each step divides by 5. What is ${X(5, 0)}?`, pick: ['0', '1', '5'], a: 1,
        no: { 0: 'The last step is 5 ÷ 5. How much is that?', 2: `That is ${X(5, 1)}. Divide by 5 once more.` },
        yes: '5 ÷ 5 = 1. A number divided by itself is always 1.' },
    ],
    rule: `${X(V('x'), 0)} = ${c1('1')}`, end: `Whatever number you start with, the last step is ${V('x')} ÷ ${V('x')}, and that is 1. Only 0 doesn’t work, because you can’t divide by 0.`,
  }),
  eneg: lesson({
    v: {},
    draw: () => { const Y = [16, 46, 76, 116, 160, 204], from = [0, 0, 0, 1, 3, 5], X0 = 128, u = 38;
      const bar = (j: number) => { const w = 4 * u / 2 ** j, y = Y[j], x = X0 + w; return G(on(Math.max(0, from[j] - 1)), say(X0 - 12, y + 7, `2${['²', '¹', '⁰', '⁻¹', '⁻²', '⁻³'][j]} =`, 'end big2')) + (j > 2 ? say(X0 + 8, y + 7, '?', 'big2', on(from[j] - 1, from[j] - 1)) : '')
        + G(on(from[j]), box(X0, y - 9, w, 18, j > 2 ? 'k2' : 'k1', 'rx="2"') + (j < 3 ? say(x + 12, y + 7, 4 >> j, 'st big2') : over(x + 24, y, 1, 2 ** (j - 2), 't2'))) + (j > 2 ? G(on(j === 5 ? 5 : 3 + 3 * +(j === 3)), say(216, y + 7, '=', 'big2') + over(246, y, 1, `2${'¹²³'[j - 3]}`, 't2')) : ''); };
      const step = (j: number) => { const a = Y[j - 1] + 7, b = Y[j] - 7; return G(on(Math.max(0, from[j] - 1)), line(`M20 ${a}V${b}m-4.500 -6l4.500 6l4.500 -6`, 'w0') + say(30, (a + b) / 2 + 6, '÷ 2', 'st sm')); };
      return les(226, [0, 1, 2, 3, 4, 5].map(bar).join('') + [1, 2, 3, 4, 5].map(step).join(''), 'Bars that get half as long at each step'); },
    beats: [
      { q: `Each step down divides by 2. After ${X(2, 0)} = 1, the next step is ${X(2, '−1')}. What is it?`, pick: ['−2', '0', F(1, 2)], a: 2,
        no: { 0: 'The next step is 1 ÷ 2. Can half of 1 be less than 0?', 1: 'Half of the bar is short, but it is still there.' },
        yes: 'The next step is 1 ÷ 2, and that is one half. The exponent is negative, but the answer isn’t.' },
      { q: `One more step down. What is ${X(2, '−2')}?`, pick: [F(1, 4), '−4', '−' + F(1, 2)], a: 0,
        no: { 1: 'Keep dividing by 2. What is half of a half?', 2: 'Keep dividing by 2. A half of a half is still above 0.' },
        yes: `Half of a half is a quarter. That is 1 divided by 2 × 2, so it is ${F(1, X(2, 2))}.` },
      { q: `What is ${X(2, '−3')}?`, pick: [F(1, 6), F(1, 8), '−8'], a: 1,
        no: { 0: `That is 1 over 2 × 3. But ${X(2, 3)} is 2 × 2 × 2.`, 2: 'The minus tells you to divide. It doesn’t make the answer negative.' },
        yes: `${X(2, 3)} is 8, so ${X(2, '−3')} is ${F(1, 8)}.` },
    ],
    rule: `${X(V('x'), `−${V('a')}`)} = ${c2(F(1, X(V('x'), V('a'))))}`, end: `The minus means “one over”. Work out ${X(V('x'), V('a'))} first, then put it under a 1.`,
  }),
  circ: lesson({
    v: { x: 0, n: 0 },
    draw: v => { const r = 50, C = 60, X0 = 66, L = 2 * Math.PI * r, E = X0 + L, B = C + r + 1, P = 122;
      const wheel = `<circle cx="${X0}" cy="${C}" r="${r}" class="k2"/>` + line(`M${X0} ${C}V${C + r}`, 'w2', `${on(0, 1)} style="transform-origin:${X0}px ${C}px;transform:rotate(${px(360 * v.x)}deg)"`)
        + line(`M${X0 - r} ${C}H${X0 + r}`, 'w1', on(2, 3)) + line(`M${X0 - r} ${C}H${X0 + r}`, 'w1', on(5)) + line(`M${X0} ${C}V${C - r}`, 'w0', on(4)) + say(X0, C + 23, 'd', 'v t1', on(2, 3)) + say(X0, C + 23, '10', 't1', on(5, 5)) + say(X0, C + 23, 'd', 'v t1', on(6)) + say(X0 + 13, C - 18, '5', '', on(4, 5)) + say(X0 + 13, C - 18, 'r', 'v', on(6));
      return les(182, line(`M${X0} ${B}H${px(X0 + L * v.x)}`, 'w2', on(0, 0)) + line(`M${X0} ${B}H${px(E)}`, 'w2', on(1)) + tapper('wheel', 'Lay the diameter along the line', wheel, `${drag('x', L, 0)} style="transform:translateX(${px(L * v.x)}px)"`)
        + [0, 1, 2].slice(0, v.n).map(j => box(X0 + j * 2 * r, P, 2 * r, 24, 'k1') + say(X0 + (2 * j + 1) * r, P + 18, 'd', 'v t1', on(0, 4)) + say(X0 + (2 * j + 1) * r, P + 18, '10', 't1', on(5, 5)) + say(X0 + (2 * j + 1) * r, P + 18, 'd', 'v t1', on(6))).join('') + box(X0 + 6 * r, P, L - 6 * r, 24, 'k1', on(3))
        + say((X0 + E) / 2, 174, 'about 3.14 diameters', 'sm', on(3, 5)) + say((X0 + E) / 2, 174, '<tspan class="v">C</tspan> = π × <tspan class="v">d</tspan>', 't2', on(6)), 'A wheel on the ground'); },
    beats: [
      { q: 'Roll the wheel once all the way around. It leaves an orange line on the ground.', slide: [['x', 'Roll the wheel', 0, 1, .01]], ok: v => v.x > .97, goal: { x: 1 },
        yes: 'The line is as long as the edge of the wheel. This length around a circle is called the circumference.' },
      { q: `The straight line through the middle of the wheel is its diameter, ${c1(V('d'))}. How many diameters fit on the orange line? Tap the wheel to lay them down.`, start: { x: 0 }, tap: v => { v.n++; }, ok: v => v.n === 3, goal: { n: 3 },
        yes: '3 fit, and a small piece is left over. So the line is about 3.14 diameters long. It is the same for every circle, big or small, and this number is called π. You say it like “pie”.' },
      { q: `The radius, ${V('r')}, goes from the middle to the edge. Here it is 5. How long is the orange line?`, pick: ['5π', '10π', '25π'], a: 1,
        no: { 0: 'π counts how many diameters fit. How wide is the whole wheel?', 2: 'That is 5 × 5. The line is π diameters long. How long is the diameter?' },
        yes: `The diameter is 2 × 5 = 10. So the line is π × 10 = 10π, about 31.4.` },
    ],
    rule: `${c2(V('C'))} = 2π${V('r')}, or π${c1(V('d'))}`, end: `These are the same, because 2 radii make 1 diameter. Use 2π${V('r')} if you know the radius, and π${c1(V('d'))} if you know the diameter.`,
  }),
  atrap: lesson({
    v: { x: 0 },
    draw: v => { const u = 21, L = 14, T = 34, B = T + 4 * u, off = 78, H = L + u, mid = (a: number, b: number) => L + (a + b) / 2 * u;
      const both = (x: number, y: number, n: number, b: Html, k: string) => say(x, y, n, k, on(0, 5)) + say(x, y, b, k, on(6)), b = (n: number) => `<tspan class="v">b</tspan><tspan dy="5" style="font-size:.7em">${n}</tspan>`;
      return les(188, shape([[L, B], [L + 10 * u, B], [L + 7 * u, T], [H, T]], 'k1') + line(`M${H} ${T}V${B}`, 'w0 dash') + both(H + 14, (T + B) / 2 + 7, 4, '<tspan class="v">h</tspan>', '') + both(mid(1, 7), T - 10, 6, b(1), 't1') + both(mid(0, 10), B + 25, 10, b(2), 't2')
        + G(`${drag('x', -off, 0)} style="transform:translateX(${px((1 - v.x) * off)}px)"`, shape([[L + 7 * u, T], [L + 17 * u, T], [L + 16 * u, B], [L + 10 * u, B]], 'k0') + both(mid(7, 17), T - 10, 10, b(2), 't2') + both(mid(10, 16), B + 25, 6, b(1), 't1'))
        + G(on(3), line(`M${L} ${B}H${L + 10 * u}`, 'w2') + line(`M${L + 10 * u} ${B}H${L + 16 * u}`, 'w1')) + G(on(3, 5), line(`M${L} ${B + 34}v7H${L + 16 * u}v-7`, 'thin2') + say(mid(0, 16), B + 61, 16))
        + G(on(6), line(`M${L} ${B + 34}v7H${L + 16 * u}v-7`, 'thin2') + say(mid(0, 16), B + 61, b(1) + '<tspan dy="-5"> + </tspan>' + b(2))), 'Two trapezoids of the same size, one of them upside down'); },
    beats: [
      { q: 'A trapezoid has two parallel sides. Here they are 6 and 10. The gray one is the same shape, upside down. Slide it until the two fit together.', slide: [['x', 'Move the gray one', 0, 1, .01]], ok: v => v.x > .95, goal: { x: 1 },
        yes: 'They fit exactly and make a parallelogram. You can find its area with base × height.' },
      { q: 'How long is the bottom of the whole parallelogram?', pick: ['10', '16', '20'], a: 1,
        no: { 0: 'That is only the blue one. The gray one has a side at the bottom too.', 2: 'The gray one is upside down. Which of its sides is at the bottom?' },
        yes: `One long side and one short side: ${c2('10')} + ${c1('6')} = 16.` },
      { q: 'The parallelogram is 16 long and 4 tall. What is the area of the blue trapezoid?', pick: ['64', '20', '32'], a: 2,
        no: { 0: 'That is both of them together. You want only the blue one.', 1: 'That adds 16 and 4. Multiply them, then think about how much of it is blue.' },
        yes: '16 × 4 = 64 is both together. The blue one is half of that, 32.' },
    ],
    rule: `${V('A')} = ${F(1, 2)} × (${c1(`${V('b')}<sub>1</sub>`)} + ${c2(`${V('b')}<sub>2</sub>`)}) × ${V('h')}`, end: 'Add the two parallel sides and multiply by the height. That is two trapezoids, so take half.',
  }),
};
