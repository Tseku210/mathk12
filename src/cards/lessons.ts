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
const over = (x: number, y: number, n: Html | number, d: Html | number, k = '', a = '') => G(a, say(x, y - 6, n, 'big2 ' + k) + line(`M${px(x - 15)} ${y}h30`, 'w0') + say(x, y + 21, d, 'big2 ' + k));   // a fraction
// A power, and what follows it on the line. The exponent is bigger than the ready-made characters, so that a minus in it is easy to see.
const pow = (base: Html | number, e: Html | number, rest = '') => `${base}<tspan dy="-.5em" style="font-size:.72em">${e}</tspan>${rest && `<tspan dy=".36em">${rest}</tspan>`}`;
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
      { q: 'The top edge slides to the right, so the shape leans more. What happens to the area?', pick: ['It grows', 'It stays 36', 'It shrinks'], a: 1,
        no: { 0: 'The slanted side gets longer. But did the 9 or the 4 change?', 2: 'It looks thinner. But did the 9 or the 4 change?' },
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
      { q: `The orange square in the middle has sides of ${c2(V('c'))}. What is its area?`, pick: ['<i>c</i> × <i>c</i>', '4 × <i>c</i>', '<i>c</i> + <i>c</i>'], a: 0,
        no: { 1: 'That is the distance around it. Area is side times side.', 2: 'That is only two of its sides added. Area is side times side.' },
        yes: `Side times side is ${c2('<i>c</i>²')}. Now let’s see how big that is.` },
      { q: 'Slide the two bottom triangles up until they fit against the others.', slide: [['x', 'Move the triangles', 0, 1, .01]], ok: v => v.x > .93, goal: { x: 1 },
        yes: 'Now there are two orange squares. Only the triangles moved, so together the two are as big as the first one.' },
      { q: 'One orange square has sides of 3, the other has sides of 4. What is their area together?', pick: ['3 + 4 = 7', '9 + 16 = 25', '7 × 7 = 49'], a: 1,
        no: { 0: 'Those are the sides. Work out the area of each square first.', 2: 'That is the whole frame, with the triangles.' },
        yes: `So ${c2('<i>c</i>²')} is 25 too, and ${c2('<i>c</i>')} is 5, because 5 × 5 = 25.` },
    ],
    rule: `${V('a')}² + ${V('b')}² = ${V('c')}²`, end: `This works in every right triangle. ${V('a')} and ${V('b')} are the legs, and ${V('c')} is the longest side, the hypotenuse.`,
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
        yes: `Every week adds ${c1('2')}, and you started with ${c2('3')}. The tops of the stacks make a straight line.` },
      { q: `Your friend starts with ${c2('$1')} and saves ${c1('$3')} a week. Slide to make their line.`, slide: [['m', 'Each week', 0, 3, 1], ['b', 'At the start', 0, 5, 1]], ok: v => v.m === 3 && v.b === 1, goal: { m: 3, b: 1 }, exact: 1,
        yes: `The line climbs ${c1('3')} every week. That is its slope. It starts at ${c2('1')}. That is its ${V('y')}-intercept.` },
    ],
    rule: `${V('y')} = ${c1(V('m'))}${V('x')} + ${c2(V('b'))}`, end: `${c1(V('m'))} is the slope, how much the line climbs each step. ${c2(V('b'))} is the ${V('y')}-intercept, where it crosses the ${V('y')}-axis.`,
  }),
  mean: lesson({
    v: { s: [2, 9, 4], n: -1 },
    draw: v => { const B = 184, h = 19, W = 74, X = 230 - v.s.length * W / 2;
      return les(214, v.s.map((n, k) => tapper(k, `Stack of ${n}`, box(X + k * W, 0, W, B + 28, 'none') + [...Array(n)].map((_, j) => box(X + k * W + 10, B - (j + 1) * h, W - 20, h - 3, 'k1' + (k === v.n && j === n - 1 ? ' new' : ''), 'rx="3"')).join('') + say(X + k * W + W / 2, B + 22, n))).join('') + line(`M${X} ${B + .5}H${X + v.s.length * W}`, 'thin2'), 'Stacks of blocks'); },
    beats: [
      { q: 'Three friends want to share these sweets fairly. Tap a stack to move one sweet to the smallest stack.',
        tap: (v, t) => { const lo = v.s.indexOf(Math.min(...v.s)); if (v.s[+t] - v.s[lo] < 2) return 'That stack has none to spare. Take from the tallest one.'; v.s[+t]--; v.s[lo]++; v.n = lo; }, ok: v => new Set(v.s).size === 1, goal: { s: [5, 5, 5] },
        yes: 'Now everyone has 5. This fair share is called the mean, or the average.' },
      { q: 'How could you find the 5 without moving anything?', start: { s: [2, 9, 4], n: -1 }, goal: { s: [5, 5, 5] }, pick: ['2 + 9 + 4 = 15, then 15 ÷ 3', '9 − 4 = 5', '2 + 9 + 4 = 15, then 15 ÷ 2'], a: 0,
        no: { 1: 'That gives 5 by luck. It leaves out the friend with 2.', 2: 'The 15 sweets are shared by three friends, not two.' },
        yes: 'Put all the sweets together, then share them equally among 3 friends.' },
      { q: 'A fourth friend comes with only 1 sweet. What happens to the mean?', start: { s: [5, 5, 5, 1], n: -1 }, goal: { s: [4, 4, 4, 4] }, pick: ['It goes up', 'It stays 5', 'It goes down'], a: 2,
        no: { 0: 'There is one more sweet, but there is also one more friend to share with.', 1: 'To give everyone 5 you would need 20 sweets. You have 16.' },
        yes: '16 ÷ 4 = 4. A number below the mean pulls the mean down.' },
    ],
    end: 'Each stack is one number. There are 4 stacks, so you divide by 4.',
  }),
  gcflcm: lesson({
    v: { t: 0 },
    draw: v => { const X = 128, S = 54, W = 72, up = 24, dn = 92, row = (y: number, xs: number[], k: string) => xs.map((n, j) => { const hit = v.t === n; return chip(X + j * S, y, n, hit ? k : 'k0', `${n}`); }).join(''), lab = (y: number, s: Html, a = '') => say(0, y + 28, s, 'lab', a);
      const part = (c: number, r: 0 | 1, n: number, k: string, m?: Point) => G(m ? mv({ 5: `translate(${m[0] * W}px,${m[1] * (dn - up)}px)` }) : '', chip(X + c * W, r ? dn : up, n, 'k0') + G(on(5), chip(X + c * W, r ? dn : up, n, k))), times = (c: number, y: number, a = '') => say(X + c * W - 13, y + 28, '×', '', a);
      return les(150, G(on(0, 1), lab(up, 'Go into 4') + lab(dn, 'Go into 6') + row(up, [1, 2, 4], 'k1') + row(dn, [1, 2, 3, 6], 'k1'))
        + G(on(2, 3), lab(up, 'Count by 4s') + lab(dn, 'Count by 6s') + row(up, [4, 8, 12, 16, 20, 24], 'k2') + row(dn, [6, 12, 18, 24, 30, 36], 'k2'))
        + G(on(4), box(X - 6, up - 7, 58, dn - up + 56, 'gone', 'rx="12" ' + on(4, 4)) + lab(up, '4 is', on(4, 4)) + lab(dn, '6 is', on(4, 4)) + lab(up, 'GCF', on(5)) + lab(dn, 'LCM', on(5)) + part(0, 0, 2, 'k1') + part(1, 0, 2, 'k2', [0, 1]) + part(0, 1, 2, 'k2') + part(1, 1, 3, 'k2', [1, 0]) + times(1, up, on(4, 4)) + times(1, dn) + times(2, dn, on(5)) + say(X + 58, up + 28, '= 2', 'st', on(5)) + say(X + 2 * W + 58, dn + 28, '= 12', 'st', on(5))), 'Two rows of numbers, one for 4 and one for 6'); },
    beats: [
      { q: 'These numbers go into 4 or into 6. Tap the biggest one that is in both rows.', tap: (v, t) => { v.t = +t; return t === '2' ? '' : t === '1' ? '1 is in both rows, but there is a bigger one.' : `${t} is only in one row.`; }, ok: v => v.t === 2, goal: { t: 2 },
        yes: `${c1('2')} is the biggest number that goes into both. It is the greatest common factor, or GCF.` },
      { q: 'Now count up by 4s and by 6s. Tap the first number that is in both rows.', start: { t: 0 }, tap: (v, t) => { v.t = +t; return t === '12' ? '' : t === '24' ? '24 is in both rows, but there is an earlier one.' : `${t} is only in one row.`; }, ok: v => v.t === 12, goal: { t: 12 },
        yes: `${c2('12')} is the first number they both reach. It is the least common multiple, or LCM.` },
      { q: 'Now 4 and 6 are split into small parts. Which parts make the LCM, 12?', pick: ['2 × 3', '2 × 2 × 3', '2 × 2 × 2 × 3'], a: 1,
        no: { 0: 'That makes 6. You need 12.', 2: 'That makes 24. You need 12.' },
        yes: '4 × 6 and 2 × 12 both use the parts 2, 2, 2 and 3. So both make 24.' },
    ],
    rule: `${c1('GCF')} × ${c2('LCM')} = the two numbers multiplied`, end: 'So if you know the GCF, you can find the LCM. For 4 and 6 it is 4 × 6 ÷ 2 = 12.',
  }),
  inverse: lesson({
    v: {},
    draw: () => { const u = 22, X = 60, a = 52, b = 108, H = 42, bar = (x: number, y: number, n: number, s: Html, k: string, at = '') => G(at, box(X + x * u, y, n * u, H, k) + say(X + (x + n / 2) * u, y + 28, s)), eq = (s: Html, from: number, to: number) => `<text x="230" y="28" class="eq" ${on(from, to)}>${s}</text>`, x = '<tspan class="v">x</tspan>';
      return les(158, eq(`${x} + 9 = 15`, 0, 0) + eq(`${x} = 6`, 1, 1) + eq(`3${x} = 12`, 2, 2) + eq(`${x} = 4`, 3, 3) + eq(`${x} − 5 = 8`, 4, 4) + eq(`${x} = 13`, 5, 5) + eq(`${x} + 9 <tspan class="t2">− 9</tspan> = 15 <tspan class="t2">− 9</tspan>`, 6, 99)
        + [on(0, 1), on(6)].map((at, k) => G(at, bar(0, a, 6, x, 'k1') + G(on(k, 0), bar(6, a, 9, '9', 'k2') + bar(0, b, 15, '15', 'k0')) + G(on(1), bar(6, a, 9, '9', 'gone') + bar(0, b, 6, '6', 'k0') + bar(6, b, 9, '9', 'gone')))).join('')
        + G(on(2, 3), [0, 1, 2].map(k => bar(k * 4, a, 4, x, 'k1', k ? on(0, 2) : '') + (k ? bar(k * 4, a, 4, x, 'gone', on(3)) : '') + bar(k * 4, b, 4, '4', k ? 'gone' : 'k0', on(3))).join('') + bar(0, b, 12, '12', 'k0', on(0, 2)))
        + G(on(4, 5), bar(0, a, 13, x, 'k1', on(5)) + G(on(0, 4), box(X, a, 8 * u, H, 'k1') + box(X + 8 * u, a, 5 * u, H, 'gone') + say(X + 4 * u, a + 28, `${x} − 5`) + say(X + 10.5 * u, a + 28, '5')) + bar(0, b, 8, '8', 'k0') + bar(8, b, 5, '5', 'k2', on(5))), 'Two bars of the same length, one for each side of the equation'); },
    beats: [
      { q: `Both bars are the same length. What do you take off both to leave only ${V('x')} on top?`, pick: ['6', '9', '15'], a: 1,
        no: { 0: `Take 6 off the top and you still have some of the 9 next to ${V('x')}.`, 2: 'That takes away the whole bottom bar.' },
        yes: `Take ${c2('9')} off both, and ${V('x')} is 6. You undid + 9 with − 9.` },
      { q: `Now three ${V('x')}’s make 12. How do you get one ${V('x')}?`, pick: ['Subtract 3 from both', 'Multiply both by 3', 'Divide both by 3'], a: 2,
        no: { 0: `The 3 is not added on. It is 3 copies of ${V('x')}.`, 1: `That makes nine ${V('x')}’s. You want just one.` },
        yes: `Split both bars into 3 equal parts. One part is 4. You undid × 3 with ÷ 3.` },
      { q: `Now 5 was cut off ${V('x')}, and 8 is left. How do you get the whole ${V('x')} back?`, pick: ['Add 5 to both', 'Subtract 5 from both', 'Add 8 to both'], a: 0,
        no: { 1: 'That cuts off another 5. You want to put it back.', 2: '8 is what is left. What was cut off?' },
        yes: `Put the 5 back on both. So ${V('x')} is 13. You undid − 5 with + 5.` },
    ],
    end: 'The opposite of + is −, and the opposite of × is ÷. Do it to both sides, so that they stay equal.',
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
      { q: 'Cut the circle into more and more slices. Stop when the row looks like a rectangle.', slide: [['n', 'Slices', 4, 32, 4]], ok: v => v.n >= 28, goal: { n: 32 },
        yes: 'The slices only moved. So the rectangle has the same area as the circle.' },
      { q: 'How tall is the rectangle?', pick: ['The radius, <i>r</i>', 'The whole way across, 2<i>r</i>'], a: 0,
        no: { 1: 'Each slice goes from the middle of the circle to the edge. That is only half the way across.' },
        yes: `Each slice goes from the middle to the edge, so it is ${V('r')} tall.` },
      { q: `The distance around the circle is 2π${V('r')}. The rectangle’s bottom is half of that. How wide is it?`, pick: ['2π<i>r</i>', 'π<i>r</i>', '2<i>r</i>'], a: 1,
        no: { 0: 'That is all the way around the circle. Only half of it is along the bottom.', 2: `That is straight across the circle. You want half of 2π${V('r')}.` },
        yes: `Half of 2π${V('r')} is ${c2('π<i>r</i>')}. Now multiply: ${c2('π<i>r</i>')} wide times ${V('r')} tall.` },
    ],
    rule: `${V('A')} = ${c2('π' + V('r'))} × ${V('r')} = π${V('r')}²`, end: `${c2('π' + V('r'))} wide times ${V('r')} tall. ${V('r')} × ${V('r')} is ${V('r')}², so you can write it as π${V('r')}².`,
  }),
  parl: lesson({
    v: { x: 0, t: '' },
    draw: v => { const th = 55 * Math.PI / 180, A: Point = [262, 54], D: Point = [262 - 92 / Math.tan(th), 146], r = 31, dir = (a: number): Point => [Math.cos(a), -Math.sin(a)], O: Record<string, Point> = { ur: [0, 55], ul: [55, 180], ll: [180, 235], lr: [235, 360] }, NAME: Record<string, string> = { ur: 'above right', ul: 'above left', ll: 'below left', lr: 'below right' };
      const wedge = ([x, y]: Point, k: string, cls: string) => { const [a, b] = O[k].map(z => z * Math.PI / 180), p = dir(a), q = dir(b); return line(`M${px(x)} ${y}L${px(x + r * p[0])} ${px(y + r * p[1])}A${r} ${r} 0 0 0 ${px(x + r * q[0])} ${px(y + r * q[1])}Z`, cls); };
      const cross = (P: Point, live?: 1) => Object.keys(O).map(k => { const w = wedge(P, k, k === 'ur' || k === 'll' ? 'k1' : 'k2'); return live ? tapper(k, `Angle ${NAME[k]}`, w + (v.t === k ? wedge(P, k, 'ring') : '')) : w; }).join('');
      const at = (P: Point, a: number, d: number): Point => [P[0] + d * Math.cos(a * Math.PI / 180), P[1] - d * Math.sin(a * Math.PI / 180) + 6], e = dir(th);
      return les(200, line(`M40 ${A[1]}H420M40 ${D[1]}H420M${px(D[0] - 58 * e[0])} ${px(D[1] - 58 * e[1])}L${px(A[0] + 58 * e[0])} ${px(A[1] + 58 * e[1])}`, 'w0')
        + cross(A) + G(on(1), cross(D, 1)) + G(`${on(0, 0)} ${drag('x', D[0] - A[0], D[1] - A[1])} style="transform:translate(${px(v.x * (D[0] - A[0]))}px,${px(v.x * (D[1] - A[1]))}px)"`, cross(A))
        + [on(2, 3), on(6)].map(t => G(t, wedge(A, 'ul', 'ring') + say(...at(A, 130, 50), '125°'))).join('') + G(on(6), wedge(D, 'ul', 'ring')) + [on(3, 3), on(6)].map(t => say(...at(D, 130, 50), '125°', '', t)).join('')
        + G(on(4), wedge(A, 'll', 'ring') + say(...at(A, 207, 54), '55°')) + say(...at(D, 27, 54), '55°', '', on(5))
        + line(`M60 ${A[1]}H${A[0]}L${px(D[0])} ${D[1]}H400`, 'w9', on(5)), 'A slanted line crossing two parallel lines'); },
    beats: [
      { q: 'The two flat lines are parallel. Slide the four angles down to the other crossing.', slide: [['x', 'Move the angles', 0, 1, .01]], ok: v => v.x > .95, goal: { x: 1 },
        yes: 'They fit exactly. Parallel lines never tilt toward each other, so both crossings have the same angles.' },
      { q: 'The marked angle is 125°. Tap the angle in the same spot at the bottom crossing.', tap: (v, t) => { v.t = t; return t === 'ul' ? '' : t === 'lr' ? 'That one is 125° too, but it is in the opposite spot. Look above the flat line, on the left.' : 'That is a narrow angle. Look above the flat line, on the left.'; }, ok: v => v.t === 'ul', goal: { t: 'ul' },
        yes: 'Same spot, same size. These are called corresponding angles.' },
      { q: 'The marked angle is 55°. Tap its match between the flat lines, on the other side of the slanted line.', start: { t: '' }, tap: (v, t) => { v.t = t; return t === 'ur' ? '' : t === 'll' ? 'That is in the same spot. Look between the two flat lines.' : 'That one is 125°. You want a narrow one.'; }, ok: v => v.t === 'ur', goal: { t: 'ur' },
        yes: 'These are called alternate interior angles. They sit in the two corners of a Z.' },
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
      { q: 'You have 3 cups of rice. Cut every cup into quarters. How many quarters are there?', pick: ['4', '7', '12'], a: 2,
        no: { 0: 'That is just one cup. You have 3 of them.', 1: 'That adds 3 and 4. Each of the 3 cups gives 4 quarters.' },
        yes: '3 cups with 4 quarters each make 3 × 4 = 12 quarters.' },
      { q: `One serving is ${F(3, 4)} cup. How many servings can you make from 12 quarters?`, pick: ['4', '9', '36'], a: 0,
        no: { 1: 'That takes away 3 quarters just once. Keep going until all the rice is used.', 2: 'That multiplies. You are splitting 12 quarters into groups of 3.' },
        yes: `One serving is 3 quarters, and 12 ÷ 3 = 4. So 3 ÷ ${F(3, 4)} = 4.` },
      { q: 'You multiplied by 4, then divided by 3. Which single step does the same?', pick: [`× ${F(3, 4)}`, `× ${F(4, 3)}`], a: 1,
        no: { 0: 'That multiplies by 3 and divides by 4. It is the other way around.' },
        yes: `${F(4, 3)} is ${F(3, 4)} turned upside down. That is called its reciprocal.` },
    ],
    end: `${F(3, 4)} is the second number, so flip it. That does both steps: × 4 and ÷ 3.`,
  }),
  trisum: lesson({
    v: { x: 0, t: .56, h: .78 },
    draw: v => { const R = Math.PI / 180, y = 186, A: Point = [136, y], B: Point = [323, y], C: Point = [80 + 300 * v.t, 116 - 80 * v.h], r = 36, deg = (dx: number) => Math.round(Math.atan2(y - C[1], dx) / R), a = deg(C[0] - A[0]), b = deg(B[0] - C[0]), c = 180 - a - b + '°';
      const wedge = ([x, y]: Point, p: number, q: number, k: string) => line(`M${px(x)} ${px(y)}L${px(x + r * Math.cos(p * R))} ${px(y - r * Math.sin(p * R))}A${r} ${r} 0 0 0 ${px(x + r * Math.cos(q * R))} ${px(y - r * Math.sin(q * R))}Z`, k);
      const torn = (P: Point, p: number, q: number, k: string) => { const dx = C[0] - P[0], dy = C[1] - P[1]; return wedge(P, p, q, 'gone') + G(`${drag('x', dx, dy)} style="transform:translate(${px(P[0] + v.x * dx)}px,${px(P[1] + v.x * dy)}px) rotate(${px(180 * v.x)}deg)"`, wedge([0, 0], p, q, k)); };
      const sum = (third: string, total: string, when: string) => say(230, 222, `<tspan class="t1">${a}°</tspan> + ${third} + <tspan class="t2">${b}°</tspan> = ${total}`, 'big2', when);
      const up = C[1] - 11, dot = (r: number, k: string) => `<circle cx="${px(C[0])}" cy="${px(C[1])}" r="${r}" class="${k}"/>`;
      return les(230, shape([A, B, C], 'k0') + wedge(C, 180 + a, 360 - b, 'mid') + torn(A, 0, a, 'k1') + torn(B, 180 - b, 180, 'k2') + line(`M20 ${px(C[1])}h420`, 'w0', on(2))
        + say(A[0] - 27, y + 12, a + '°', 't1') + say(B[0] + 29, y + 12, b + '°', 't2') + say(C[0], up, c, '', on(0, 5)) + say(C[0], up, '?', 'big2', on(6, 6)) + say(C[0], up, c, '', on(7)) + G(on(3), say(C[0] - 52, up, a + '°', 't1') + say(C[0] + 52, up, b + '°', 't2'))
        + G(on(4), wedge(A, 0, a, 'k1') + wedge(B, 180 - b, 180, 'k2') + sum(c, '?', on(4, 4)) + sum(c, '180°', on(5, 5)) + sum('?', '180°', on(6, 6)) + sum(c, '180°', on(7)))
        + G(`${on(4, 5)} data-drag="t,300,0;h,0,-80"`, dot(26, 'none') + dot(9, 'ink')), 'A triangle with its three corners colored'); },
    beats: [
      { q: 'Tear off the two bottom corners. Drag them up next to the top corner.', slide: [['x', 'Move the corners', 0, 1, .01]], ok: v => v.x > .95, goal: { x: 1 },
        yes: 'The three corners fit together, and their top edge is a straight line.' },
      { q: 'The three corners make a straight line. How many degrees is that?', pick: ['90°', '180°', '360°'], a: 1,
        no: { 0: 'That is a square corner. A straight line is two of those, side by side.', 2: 'That is a full turn, all the way around. A straight line is half of that.' },
        yes: `The three corners fill the line, so ${c1('50°')} + 70° + ${c2('60°')} = 180°.` },
      { q: 'Drag the top corner to make new triangles. What happens to the total?', slide: [['t', 'Left or right', 0, 1, .01], ['h', 'Flat or tall', 0, 1, .01]], pick: ['It changes', 'Stays 180°'], a: 1,
        no: { 0: 'Each angle changes. But do the three corners still fill the straight line? Drag and look.' },
        yes: 'The three corners always fill the straight line, so the total stays 180°. Drag again and see.' },
      { q: 'Here you know two of the angles. How big is the third one?', pick: ['80°', '100°', '130°'], a: 1, start: { t: .6066, h: .0341 },
        no: { 0: `That is ${c1('30°')} + ${c2('50°')}. How much is left of the 180°?`, 2: `That is 180° − ${c2('50°')}. Take away the ${c1('30°')} too.` },
        yes: `180° − ${c1('30°')} − ${c2('50°')} = 100°. That fills the rest of the line.` },
    ],
    end: 'Why? The three corners fit together into a straight line, and that is 180°. To find a missing angle, take the other two away from 180°.',
  }),
  atri: lesson({
    v: { x: 0, a: 3 },
    draw: v => { const u = 25, X = 130, T = 40, B = T + 5 * u, R = X + 8 * u, P = X + v.a * u, m = (T + B) / 2;
      let grid = ''; for (let k = 1; k < 8; k++) grid += `M${X + k * u} ${T}V${B}`; for (let k = 1; k < 5; k++) grid += `M${X} ${T + k * u}H${R}`;
      const corner = (S: number, n: 1 | -1) => { const o = `transform-origin:${px((S + P) / 2)}px ${m}px`; return shape([[S, T], [P, T], [S, B]], 'gone') + G(`${drag('x', (P - S) / 3, 5 * u / 3)} style="${o};transform:rotate(${px(n * 180 * v.x)}deg)"`, G(`${mv({ 6: `rotate(${-180 * n}deg)` })} style="${o}"`, shape([[S, T], [P, T], [S, B]], 'k2'))); };
      return les(212, shape([[X, B], [R, B], [P, T]], 'k1') + corner(X, -1) + corner(R, 1) + line(grid, 'thin', on(2)) + line(`M${X} ${B}H${R}L${P} ${T}Z`, 'w1')
        + line(`M${P} ${T}V${B}`, 'w0 dash', on(4)) + arrow(P, 26, 60, on(4, 4)) + say((X + R) / 2, B + 27, '8', 't1', on(2, 5)) + say(X - 18, m + 6, '5', '', on(2, 5)) + say((X + R) / 2, B + 27, 'b', 'v t1', on(6)) + say(X - 18, m + 6, 'h', 'v', on(6)), 'A triangle in a box that is 8 wide and 5 tall'); },
    beats: [
      { q: 'Turn the two orange corners inward. Do they cover the triangle?', slide: [['x', 'Turn the corners', 0, 1, .01]], ok: v => v.x > .95, goal: { x: 1 },
        yes: 'They cover it exactly. So the triangle is as big as the two corners together.' },
      { q: 'The box is 8 wide and 5 tall. What is the area of the triangle?', pick: ['20', '40', '13'], a: 0,
        no: { 1: 'That is the whole box. How much of it is the triangle?', 2: 'That adds the sides. Multiply them to get the area of the box first.' },
        yes: 'The box is 8 × 5 = 40. The triangle is half of it, and that is 20.' },
      { q: 'What happens to the triangle’s area if its top point slides to the right?', pick: ['It grows', 'It stays 20', 'It shrinks'], a: 1, start: { x: 0 }, goal: { x: 1, a: 7 },
        no: { 0: 'One side gets longer. But did the 8 or the 5 change?', 2: 'It looks thinner. But did the 8 or the 5 change?' },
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
      { q: `One lunch is a pizza for ${c1('<i>x</i>')} dollars and a drink for ${c2('$3')}. What do you get in 4 lunches?`, pick: ['4 pizzas and 1 drink', '4 pizzas and 4 drinks', '1 pizza and 4 drinks'], a: 1,
        no: { 0: 'Every lunch comes with its own drink.', 2: 'Every lunch comes with its own pizza.' },
        yes: `You can write it as 4(${V('x')} + 3). That means 4 of everything inside the parentheses.` },
      { q: `The pizzas cost ${c1('4<i>x</i>')} together. How much do the drinks cost?`, pick: ['$3', '$7', '$12'], a: 2,
        no: { 0: 'That is one drink. You bought 4.', 1: 'That adds 4 and 3. You pay $3, four times.' },
        yes: `4 × 3 = 12. So 4(${V('x')} + 3) = ${c1('4<i>x</i>')} + ${c2('12')}.` },
      { q: `Now you buy 4 pizzas, and each one is ${c2('$2')} off. That is 4(${V('x')} − 2). What do you pay?`, pick: ['4<i>x</i> − 2', '<i>x</i> − 8', '4<i>x</i> − 8'], a: 2,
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
      { q: `You lost ${c2('5')} points and won ${c1('3')}. A lost point and a won point cancel out. Tap the pairs.`,
        tap: (v, t) => { const j = +t[1]; if (j > 2) return 'There is no won point below that one to cancel it.'; v.p[j] = 1; }, ok: v => v.p.every(Boolean), goal: { p: [1, 1, 1] },
        yes: 'All the won points are used up, and 2 lost points are left.' },
      { q: 'So what is −5 + 3?', pick: ['−8', '−2', '2'], a: 1,
        no: { 0: 'That is losing 3 more. But you won 3, so go up from −5.', 2: 'There are 2 left. But are they won points or lost points?' },
        yes: `5 − 3 = 2 are left over, and they are lost points. So the answer is ${c2('−2')}.` },
      { q: `Now you lose ${c2('20')} points, then win ${c1('35')}. What is −20 + 35?`, pick: ['15', '55', '−15'], a: 0,
        no: { 1: 'The 20 lost points cancel 20 won points. How many won points are left?', 2: 'This time you won more than you lost. Which kind is left over?' },
        yes: `35 − 20 = 15 are left over, and they are won points. So the answer is ${c1('15')}.` },
    ],
    end: 'There were more won points than lost points. In math words, 35 is farther from 0 than −20.',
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
      { q: 'How many cones of water fill the can? Make a guess, then tap the cone.', tap: v => { v.n++; v.f = 1; }, ok: v => v.n === 3, goal: { n: 3 },
        yes: 'It takes 3. The cone is just as wide and tall as the can, but it holds only a third.' },
      { q: 'Cut the can and the cone halfway down. How much of the can’s circle does the cone’s circle cover?', pick: [F(1, 2), F(1, 3), F(1, 4)], a: 2, start: { f: 0 },
        no: { 0: 'The small circle is half as wide and half as tall. What is half of a half?', 1: 'A third is for the whole cone. Here, compare just the two circles.' },
        yes: 'The small circle fits in one of the four squares, so it covers a quarter. That is why the cone holds so little.' },
      { q: `The can has radius ${c2('3')} and height ${c2('10')}, so it holds 90π. How much does the cone hold?`, pick: ['30π', '45π', '270π'], a: 0,
        no: { 1: 'That is half of the can. How many cones did it take to fill it?', 2: 'That is 3 cans. The cone holds less than one.' },
        yes: '3 cones fill the can, so one cone is 90π ÷ 3 = 30π.' },
    ],
    rule: `${V('V')} = ${F(1, 3)} × ${c2(`π${V('r')}²${V('h')}`)}`, end: `${c2(`π${V('r')}²${V('h')}`)} is a cylinder, like the can. The cone is a third of it.`,
  }),
  subneg: lesson({
    v: { p: [0, 0, 0] },
    draw: v => { const c = (j: number, y: number, s: string, k: string) => `<circle cx="${52 + j * 58}" cy="${y}" r="21" class="${k}"/>` + (k === 'gone' ? '' : say(52 + j * 58, y + 8, s, 'big')), Y = 156;
      const at = (x: number, s: Html | number, k = '', a = '') => say(x, Y, s, 'big2 ' + k, a), score = (s: Html | number, from: number, to: number) => say(362, 38, s, 'st big', on(from, to));
      return les(186, v.p.map((off, j) => tapper(j, 'Lost point', c(j, 30, '−', off ? 'gone' : 'k2'))).join('') + [0, 1, 2, 3, 4, 5, 6].map(j => c(j, 88, '+', 'k1')).join('') + say(292, 37, 'Score:', 'st', on(0, 5)) + score(v.p.some(Boolean) ? '?' : 4, 0, 0) + score('?', 1, 2) + score(7, 3, 5)
        + G(on(2), at(118, 4) + at(145, '−') + at(186, '(−3)', 't2') + at(230, '=')) + at(268, '?', '', on(2, 2)) + at(268, 7, '', on(3, 4)) + G(on(5), at(268, 4) + at(297, '+', 't1') + at(326, 3, 't1'))
        + G(on(6), say(118, Y + 25, 'a', 'v') + say(192, Y + 25, 'b', 'v t2') + say(268, Y + 25, 'a', 'v') + say(326, Y + 25, 'b', 'v t1')), '3 lost points above 7 won points'); },
    beats: [
      { q: `You won ${c1('7')} points and lost ${c2('3')}. Now the judge takes the lost points away. Tap them.`,
        tap: (v, t) => { v.p[+t] = 1; }, ok: v => v.p.every(Boolean), goal: { p: [1, 1, 1] },
        yes: 'The 3 lost points are gone.' },
      { q: `Your score was 4. The judge took away 3 lost points: 4 − ${c2('(−3)')}. What is your score now?`, pick: ['1', '4', '7'], a: 2,
        no: { 0: 'That is 4 − 3. It takes away won points, but the judge took away lost points.', 1: 'That was the score with the lost points. Count what is left.' },
        yes: 'Only the 7 won points are left. The judge took something away, and your score went up.' },
      { q: 'Which of these gives the same answer as 4 − (−3)?', pick: ['4 − 3', '4 + 3', '−4 + 3'], a: 1,
        no: { 0: 'That is 1. Your score went up, not down.', 2: 'That is −1. The 4 you start from stays a 4.' },
        yes: 'Taking away 3 lost points is as good as winning 3 points.' },
    ],
    rule: `${V('a')} − ${c2(`(−${V('b')})`)} = ${V('a')} ${c1(`+ ${V('b')}`)}`, end: 'Two minus signs next to each other turn into a plus. So −2 − (−5) = −2 + 5 = 3.',
  }),
  ezero: lesson({
    v: { f: 3, n: 0 },
    draw: v => { const u = 58, w = 82, L = 4, B = 198, folds = v.f, X0 = L, Y = [44, 90, 136, 182], cols = [4, 2, 2, 1][folds], rows = [2, 2, 1, 1][folds], across = folds !== 1;
      // One piece of the folded sheet, c by r squares, with its left edge at square x and its bottom edge at square y.
      const piece = (x: number, y: number, c: number, r: number) => { const W = c * u, H = r * w, l = X0 + x * u, t = B - y * w - H; let lines = ''; for (let k = 1; k < 6 * r; k++) lines += `M${l + 1} ${px(t + k * w / 6)}h${W - 2}`;
        return [...Array(2 ** folds)].map((_, j, all) => { const o = 3 * (all.length - 1 - j); return box(l + o, t - o, W, H, 'page'); }).join('') + line(lines, 'thin', 'style="stroke:var(--pen)"'); };
      const turned = v.n ? piece(0, 0, across ? cols / 2 : cols, across ? rows : rows / 2) + G(`class="${across ? 'turnx' : 'turny'}" style="transform-origin:${X0 + cols / 2 * u}px ${B - rows / 2 * w}px"`, across ? piece(cols / 2, 0, cols / 2, rows) : piece(0, rows / 2, cols, rows / 2)) : piece(0, 0, cols, rows);
      let creases = ''; for (let k = 1; k < cols; k++) creases += `M${X0 + k * u} ${B}v${-rows * w}`; if (rows > 1) creases += `M${X0} ${B - w}h${cols * u}`;
      const list = (x: number, b: Html | number, vals: (Html | number)[], a: string) => G(a, vals.map((n, j) => say(x, Y[j], pow(b, 3 - j, n === '' ? '' : ` = ${n}`), 'st ' + (vals.length > 3 && j === 3 ? 't1 ' : ''))).join(''));
      return les(206, G(on(0, 3), tapper('paper', 'Open one fold', turned + line(creases, 'w0 dash')) + [3, 2, 1, 0].map((f, j) => f < folds ? '' : say(264, Y[j], f === 1 ? '1 fold' : f + ' folds', 'st sm') + say(346, Y[j], 2 ** f + (f ? ' layers' : ' layer'), 'st big2', on(0, 1)) + (f ? say(346, Y[j], pow(2, f, ` = ${2 ** f}`), 'st big2', on(2)) : say(346, Y[j], pow(2, 0, ' = ?'), 'st big2', on(2, 2)) + say(346, Y[j], pow(2, 0, ' = 1'), 'st big2 t1', on(3)))).join(''))
        + G(`class="huge" ${on(4, 5)}`, list(140, 5, [125, 25, 5], '') + say(140, Y[3], pow(5, 0, ' = ?'), 'st', on(4, 4)) + say(140, Y[3], pow(5, 0, ' = 1'), 'st t1', on(5)) + [0, 1, 2].map(j => line(`M300 ${Y[j] - 4}v32m-6 -7l6 7l6 -7`, 'w2') + say(316, Y[j] + 19, '÷ 5', 'st sm t2')).join(''))
        + G(`class="large" ${on(6)}`, box(6, Y[3] - 30, 448, 42, 'k1', 'rx="8"') + list(28, 2, [8, 4, 2, 1], '') + list(172, 5, [125, 25, 5, 1], '') + list(346, '<tspan class="v">x</tspan>', ['', '', '', 1], '')), 'A sheet of paper that was folded in half three times'); },
    beats: [
      { q: 'This paper is folded 3 times. Tap it to open one fold at a time.', tap: v => { v.f--; v.n = 1; }, ok: v => v.f === 0, goal: { f: 0 },
        yes: '8, 4, 2, 1. Every time you open a fold, the number of layers is divided by 2.' },
      { q: `3 folds make ${X(2, 3)} = 8 layers. Now there are 0 folds. So what is ${X(2, 0)}?`, pick: ['0', '1', '2'], a: 1, start: { n: 0 },
        no: { 0: 'Is the paper gone? Count its layers.', 2: 'That is for 1 fold. All the folds are open now.' },
        yes: `A flat sheet is 1 layer. So ${X(2, 0)} = 1.` },
      { q: `With 5, every step divides by 5. What is ${X(5, 0)}?`, pick: ['0', '1', '5'], a: 1,
        no: { 0: 'The last step is 5 ÷ 5. How much is that?', 2: `That is ${X(5, 1)}. Divide by 5 once more.` },
        yes: '5 ÷ 5 = 1. A number divided by itself is always 1.' },
    ],
    rule: `${X(V('x'), 0)} = ${c1('1')}`, end: `The last step is always ${V('x')} ÷ ${V('x')} = 1. It works for every number but 0, because you can’t divide by 0.`,
  }),
  eneg: lesson({
    v: {},
    draw: () => { const P = 56, u = 50, X0 = 222, Y = (j: number) => 34 + j * P, from = [0, 0, 0, 0, 2, 4], to = [1, 3, 99, 99, 99, 99];
      // Rows for 2², 2¹, 2⁰, 2⁻¹, 2⁻² and 2⁻³. Four of them show at a time, and the list moves up.
      const row = (j: number) => { const y = Y(j), small = j > 2, asked = 2 * (j - 3), d = 2 ** (j - 2);
        return G(on(from[j], to[j]), say(134, y + 11, pow(2, j < 3 ? 2 - j : '−' + (j - 2)), 'end') + say(150, y + 9, '=') + (small ? say(188, y + 11, '?', '', on(asked, asked)) + over(188, y, 1, d, 't2', on(asked + 1, 5)) + over(188, y, 1, pow(2, j - 2), 't2', on(6)) : say(188, y + 11, 4 >> j)) + box(X0, y - 14, 4 * u / 2 ** j, 28, small ? 'k2' : 'k1', 'rx="2" ' + (small ? on(asked + 1) : '')))
          + (j ? G(on(from[j], to[j - 1]), line(`M18 ${y - P + 8}v${P - 16}m-6 -7l6 7l6 -7`, 'w0') + say(30, y - P / 2 + 6, '÷ 2', 'st sm')) : ''); };
      return les(238, G(`class="huge" ${mv({ 2: `translateY(${-P}px)`, 4: `translateY(${-2 * P}px)` })}`, [0, 1, 2, 3, 4, 5].map(row).join('')), 'Bars that get half as long at each step'); },
    beats: [
      { q: `Every step down divides by 2. What is ${X(2, '−1')}?`, pick: ['−2', '0', F(1, 2)], a: 2,
        no: { 0: 'The next step is 1 ÷ 2. Can half of 1 be less than 0?', 1: 'The next step is 1 ÷ 2. Half of the bar is short, but it is still there.' },
        yes: '1 ÷ 2 is one half. The exponent is negative, but the answer isn’t.' },
      { q: `One more step down. What is ${X(2, '−2')}?`, pick: [F(1, 4), '−4', '−' + F(1, 2)], a: 0,
        no: { 1: 'Divide by 2 again. What is half of a half?', 2: 'Divide by 2 again. A half of a half is still above 0.' },
        yes: `Half of a half is a quarter. And 4 is ${X(2, 2)}, so this is ${F(1, X(2, 2))}.` },
      { q: `What is ${X(2, '−3')}?`, pick: [F(1, 6), F(1, 8), '−8'], a: 1,
        no: { 0: `6 is 2 × 3. But ${X(2, 3)} is 2 × 2 × 2.`, 2: 'The minus tells you to divide. It doesn’t make the answer negative.' },
        yes: `${X(2, 3)} is 8, so ${X(2, '−3')} is ${F(1, 8)}.` },
    ],
    rule: `${X(V('x'), `−${V('a')}`)} = ${c2(F(1, X(V('x'), V('a'))))}`, end: `The minus means “one over”. Work out ${X(V('x'), V('a'))} first, then put it under a 1.`,
  }),
  circ: lesson({
    v: { x: 0, n: 0 },
    draw: v => { const r = 50, C = 60, X0 = 66, L = 2 * Math.PI * r, E = X0 + L, B = C + r + 1, P = 122, H = 30, all = `M${X0 - r} ${C}H${X0 + r}`, it = (s: string) => `<tspan class="v">${s}</tspan>`;
      const wheel = `<circle cx="${X0}" cy="${C}" r="${r}" class="k2"/>` + line(`M${X0} ${C}V${C + r}`, 'w2', `${on(0, 1)} style="transform-origin:${X0}px ${C}px;transform:rotate(${px(360 * v.x)}deg)"`)
        + line(all, 'w1', on(2, 3)) + line(all, 'w1', on(5)) + line(`M${X0} ${C}h${r}`, 'w0', on(4, 4)) + line(`M${X0} ${C}v${-r}`, 'w0', on(6)) + say(X0, C + 23, it('d'), 't1', on(6)) + say(X0 + 13, C - 18, it('r'), '', on(6));
      const name = (s: string, k: string, from: number, to: number) => say(X0 + r + 14, C + 7, s, 'st big2 ' + k, on(from, to));
      return les(190, line(`M${X0} ${B}H${px(X0 + L * v.x)}`, 'w2', on(0, 0)) + line(`M${X0} ${B}H${px(E)}`, 'w2', on(1)) + tapper('wheel', 'Lay the diameter along the line', wheel, `${drag('x', L, 0)} style="transform:translateX(${px(L * v.x)}px)"`)
        + name('diameter', 't1', 2, 3) + name('radius = 5', '', 4, 4) + name('diameter = 10', 't1', 5, 5)
        + [0, 1, 2].slice(0, v.n).map(j => box(X0 + j * 2 * r, P, 2 * r, H, 'k1') + say(X0 + (2 * j + 1) * r, P + 21, 'diameter', 't1', on(0, 4)) + say(X0 + (2 * j + 1) * r, P + 21, '10', 't1', on(5, 5)) + say(X0 + (2 * j + 1) * r, P + 21, it('d'), 't1', on(6))).join('') + box(X0 + 6 * r, P, L - 6 * r, H, 'k1', on(3))
        + say((X0 + E) / 2, 180, 'about 3.14 diameters', 'big2', on(3, 5)) + say((X0 + E) / 2, 180, `${it('C')} = π × ${it('d')}`, 'big2 t2', on(6)), 'A wheel on the ground'); },
    beats: [
      { q: 'Roll the wheel once all the way around.', slide: [['x', 'Roll the wheel', 0, 1, .01]], ok: v => v.x > .97, goal: { x: 1 },
        yes: 'The orange line is as long as the edge of the wheel. This length is called the circumference.' },
      { q: 'How many diameters fit on the orange line? Tap the wheel to lay them down.', start: { x: 0 }, tap: v => { v.n++; }, ok: v => v.n === 3, goal: { n: 3 },
        yes: 'It is 3 and a bit more, about 3.14. It is the same for every circle. This number is called π, said “pie”.' },
      { q: 'The radius of this wheel is 5. How long is the orange line?', pick: ['5π', '10π', '25π'], a: 1,
        no: { 0: 'π counts how many diameters fit. The diameter goes all the way across.', 2: 'That is 5 × 5 × π. The line is π diameters long. How long is the diameter?' },
        yes: 'The diameter is 2 × 5 = 10. So the line is π × 10 = 10π, about 31.4.' },
    ],
    rule: `${c2(V('C'))} = 2π${V('r')}, or π${c1(V('d'))}`, end: `Both are the same, because the diameter is 2 times the radius. Use 2π${V('r')} if you know the radius.`,
  }),
  atrap: lesson({
    v: { x: 0 },
    draw: v => { const u = 21, L = 14, T = 34, B = T + 4 * u, off = 78, H = L + u, mid = (a: number, b: number) => L + (a + b) / 2 * u, b = (n: number) => `<tspan class="v">b</tspan><tspan dy="5" style="font-size:.7em">${n}</tspan>`;
      const both = (x: number, y: number, asked: Html | number, rule: Html, k: string) => say(x, y, asked, k, on(0, 5)) + say(x, y, rule, k, on(6)), brace = line(`M${L} ${B + 34}v7H${L + 16 * u}v-7`, 'thin2', on(3));
      return les(188, shape([[L, B], [L + 10 * u, B], [L + 7 * u, T], [H, T]], 'k1') + line(`M${H} ${T}V${B}`, 'w0 dash') + both(H + 14, (T + B) / 2 + 7, 4, '<tspan class="v">h</tspan>', '') + both(mid(1, 7), T - 10, 'top 6', 'top ' + b(1), 't1') + both(mid(0, 10), B + 25, 'bottom 10', 'bottom ' + b(2), 't2')
        + G(`${drag('x', -off, 0)} style="transform:translateX(${px((1 - v.x) * off)}px)"`, shape([[L + 7 * u, T], [L + 17 * u, T], [L + 16 * u, B], [L + 10 * u, B]], 'k0') + both(mid(7, 17), T - 10, 10, b(2), 't2') + both(mid(10, 16), B + 25, 6, b(1), 't1'))
        + G(on(3), line(`M${L} ${B}H${L + 10 * u}`, 'w2') + line(`M${L + 10 * u} ${B}H${L + 16 * u}`, 'w1')) + brace + say(mid(0, 16), B + 61, 16, '', on(3, 5)) + say(mid(0, 16), B + 61, '<tspan class="t1">top</tspan> + <tspan class="t2">bottom</tspan>', '', on(6)), 'Two trapezoids of the same size, one of them upside down'); },
    beats: [
      { q: 'The gray shape is the blue one upside down. Slide it until the two fit together.', slide: [['x', 'Move the gray one', 0, 1, .01]], ok: v => v.x > .95, goal: { x: 1 },
        yes: 'Together they make a parallelogram. You know its area: base × height.' },
      { q: 'How long is the bottom of the whole parallelogram?', pick: ['10', '16', '20'], a: 1,
        no: { 0: 'That is only the blue one. The gray one has a side at the bottom too.', 2: 'The gray one is upside down. Which of its sides is at the bottom?' },
        yes: `Along the bottom, blue is ${c2('10')} and gray is ${c1('6')}. 10 + 6 = 16.` },
      { q: 'The parallelogram is 16 long and 4 tall. What is the area of the blue trapezoid?', pick: ['64', '20', '32'], a: 2,
        no: { 0: 'That is the blue one and the gray one together. You want only the blue one.', 1: 'That adds 16 and 4. Multiply them, then think about how much of it is blue.' },
        yes: 'Both together are 16 × 4 = 64. The blue one is half of that, 32.' },
    ],
    rule: `${V('A')} = ${F(1, 2)} × (${c1(`${V('b')}<sub>1</sub>`)} + ${c2(`${V('b')}<sub>2</sub>`)}) × ${V('h')}`, end: `${c1(`${V('b')}<sub>1</sub>`)} is the top and ${c2(`${V('b')}<sub>2</sub>`)} is the bottom. Without the ½ you get two trapezoids.`,
  }),
};
