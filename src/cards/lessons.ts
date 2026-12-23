import { G, arrow, box, line, mv, on, over, pow, px, say, shape } from './draw';
import type { Point } from './draw';
import { F, X } from './helpers';
import { lesson } from './types';
import type { Html, Lesson } from './types';

// A lesson asks before it tells: one small question at a time about one picture, and the rule comes last.
// types.ts says what a lesson is made of. What every lesson keeps to:
// - A question asks for one thing, and nothing on the screen gives the answer away.
// - A new word or symbol is explained where it first appears.
// - Under the rule, the picture shows the whole rule at once, with its letters and colors.
// - The last words add something: why it works, or how to use it.
const drag = (k: string, dx: number, dy: number) => `data-drag="${k},${dx},${dy}"`;         // dragging by (dx, dy) takes slider k from min to max
const c1 = (s: Html) => `<b class="c1">${s}</b>`, c2 = (s: Html) => `<b class="c2">${s}</b>`, V = (s: Html) => `<i>${s}</i>`;
const les = (h: number, s: Html, alt: string) => `<svg class="les" viewBox="0 0 460 ${h}" role="group" aria-label="${alt}">${s}</svg>`;
const tapper = (what: string | number, label: string, s: Html, a = '') => `<g data-tap="${what}" role="button" tabindex="0" aria-label="${label}" ${a}>${s}</g>`;
// A number in a box. Tappable when it is given a label.
const chip = (x: number, y: number, s: number, k: string, label?: string) => { const g = box(x, y, 46, 42, k, 'rx="8"') + say(x + 23, y + 28, s); return label ? tapper(s, label, g) : g; };

export const LESSONS: Record<string, Lesson> = {
  apar: lesson({
    v: { x: 0, s: 0 },
    draw: v => { const u = 24, T = 24, B = T + 4 * u, H = 110, L = H - 3 * u, R = L + 9 * u, E = H + 9 * u, M = (H + E) / 2, m = (T + B) / 2, s = v.s * u, far = s > 0 ? E : H, T2 = 22, B2 = T2 + 5 * u, X2 = 170, E2 = X2 + 7 * u, lean = -79, hx = X2 + 45;
      let grid = ''; for (let k = 1; k < 9; k++) grid += `M${H + k * u} ${T}V${B}`; for (let k = 1; k < 4; k++) grid += `M${H} ${T + k * u}H${E}`;
      return les(182, G(on(0, 3), shape([[H, B], [R, B], [E, T], [H, T]], 'k1') + G(`${drag('x', 9 * u, 0)} style="transform:translateX(${px(v.x * 9 * u)}px)"`, shape([[L, B], [H, B], [H, T]], 'k1 hi') + say(L + 51, T + 72, '5')) + line(grid, 'thin', on(2, 3))
          + line(`M${H} ${T}V${B}`, 'w2 dash') + say(H + 15, m + 7, '4', 't2') + G(mv({ 1: `translateX(${3 * u}px)` }), line(`M${L} ${B}H${R}`, 'w1') + say((L + R) / 2, B + 25, '9', 't1')))
        + G(on(4, 5), box(H, T, 9 * u, 4 * u, 'gone') + shape([[H, B], [E, B], [E + s, T], [H + s, T]], 'k1') + (Math.abs(s) > 1 ? shape([[far, B], [far + s, T], [far, T]], 'k1 hi') : '') + line(`M${M} ${T}V${B}`, 'w2 dash') + say(M + 15, m + 7, '4', 't2')
          + line(`M${H} ${B}H${E}`, 'w1') + say(M, B + 25, '9', 't1') + say((s < 0 ? H - 22 : E + 22) + s / 2, m + 7, +Math.hypot(4, v.s).toFixed(1))
          + G(drag('s', 7 * u, 0), `<circle cx="${px(E + s)}" cy="${T}" r="26" class="none"/><circle cx="${px(E + s)}" cy="${T}" r="9" class="ink"/>`) + say(M, B + 54, '<tspan class="t1">9</tspan> × <tspan class="t2">4</tspan> = 36', 'big2', on(5)))
        + G(on(6), shape([[X2, B2], [E2, B2], [E2 + lean, T2], [X2 + lean, T2]], 'k1') + line(`M${hx} ${T2}V${B2}`, 'w2 dash') + line(`M${X2} ${B2}H${E2}`, 'w1')
          + G(on(6, 7), say((X2 + E2) / 2, B2 + 25, '7', 't1') + say(hx + 15, (T2 + B2) / 2 + 7, '5', 't2') + say(E2 + lean / 2 + 20, (T2 + B2) / 2 + 7, '6')) + G(on(8), say((X2 + E2) / 2, B2 + 25, 'b', 'v t1') + say(hx + 15, (T2 + B2) / 2 + 7, 'h', 'v t2'))), 'A parallelogram with base 9, slanted side 5 and height 4'); },
    beats: [
      { q: 'This parallelogram leans. Slide the dark triangle over to the other end.', slide: [['x', 'Move the triangle', 0, 1, .01]], ok: v => v.x > .93, goal: { x: 1 },
        yes: 'It fits exactly. Now it is a rectangle. The triangle only moved, so the area is the same as before.' },
      { q: 'What is the area of the rectangle?', pick: ['9 × 4 = 36', '9 × 5 = 45', '9 + 4 = 13'], a: 0,
        no: { 1: '5 is the slanted side. Count how many rows of squares the rectangle has.', 2: 'That adds two sides. Think of 4 rows with 9 squares in each.' },
        yes: '4 rows of 9 squares is 36. So the area of the leaning shape was 36 too.' },
      { q: 'Drag the top corner to make the rectangle lean. What happens to its area?', slide: [['s', 'Lean left or right', -3, 4, .01]], pick: ['It grows as it leans', 'It stays 36', 'It shrinks as it leans'], a: 1,
        no: { 0: 'The slanted side does get longer. But look at the dark piece that sticks out, and at the gap on the other end.', 2: 'It does look thinner. But look at the dark piece that sticks out, and at the gap on the other end.' },
        yes: `The dark piece fits the gap exactly, so it is always ${c1('9')} × ${c2('4')} = 36. Only the slanted side changes. Drag again and see.` },
      { q: 'Here is a new parallelogram. What is its area?', pick: ['42', '35', '26'], a: 1,
        no: { 0: `That is ${c1('7')} × 6, and 6 is the slanted side. The height is the dashed line, straight up from the base.`, 2: 'That adds the sides, like the distance around. For the area you multiply.' },
        yes: `${c1('7')} × ${c2('5')} = 35. You never need the slanted side.` },
    ],
    rule: `${V('A')} = ${c1(V('b'))} × ${c2(V('h'))}`, end: `Why? Slide one end over and it is a rectangle, ${c1(V('b'))} long and ${c2(V('h'))} tall. The height ${c2(V('h'))} goes straight up from the base, never along the slanted side.`,
  }),
  pyth: lesson({
    v: { x: 0, a: 3 },
    draw: v => { const u = 27, X = 135, Y = 28, a = v.a, b = 7 - a, P = (p: number, q: number): Point => [X + p * u, Y + q * u], tri = (...p: Point[]) => shape(p.map(q => P(...q)), 'ink'), it = (s: string) => `<tspan class="v">${s}</tspan>`;
      const moved = (dx: number, dy: number, ...p: Point[]) => G(`${drag('x', dx * u, dy * u)} style="transform:translate(${px(v.x * dx * u)}px,${px(v.x * dy * u)}px)"`, tri(...p));
      const toMid = (p: number, q: number): Point => { const d = Math.hypot(3.5 - p, 3.5 - q); return P(p + .45 * (3.5 - p) / d, q + .45 * (3.5 - q) / d + .22); }, c = (p: number, q: number) => say(...toMid(p, q), 'c', 'v t2');
      const top = tri([0, 0], [a, 0], [0, b]) + tri([7, 0], [7, a], [a, 0]), frame = box(X, Y, 7 * u, 7 * u, 'k2'), hole = c((a + 7) / 2, a / 2) + c((7 + b) / 2, (a + 7) / 2) + c(b / 2, (b + 7) / 2) + c(a / 2, b / 2);
      const legs = (p: Html, q: Html, k = '') => say(X + a / 2 * u, Y - 8, p, k) + say(X + (a + b / 2) * u, Y - 8, q, k) + line(`M${X + a * u} ${Y - 7}v7`, 'w0');
      const inA = (s: Html | number, at = '', k = 'big2 t2') => say(X + a / 2 * u, Y + (b + a / 2) * u + 8, s, k, at), inB = (s: Html | number, at = '', k = 'big2 t2') => say(X + (a + b / 2) * u, Y + (a + b / 2) * u + 8, s, k, at), inC = (s: Html | number, at = '') => say(X + 3.5 * u, Y + 3.5 * u + 8, s, 'big2 t2', at);
      const big = frame + top + tri([7, 7], [b, 7], [7, a]) + tri([0, 7], [0, b], [b, 7]) + hole, cut = (at = '') => line(`M${X + a * u} ${Y + b * u}V${Y + 7 * u}`, 'w2 dash', at), is = (at = '') => say(X + 3.5 * u, Y + 3.5 * u + 9, '=', 'big', at), aside = (dx: number, s: Html) => G(`style="transform:translateX(${dx}px)"`, s);
      return les(226, G(on(0, 7), is(on(4, 5)) + is(on(7))
          + G(`${on(4)} ${mv({ 4: 'translateX(114px)' })}`, big + legs(`${a}`, `${b}`) + inC('25', on(4, 5)) + inC('?', on(6, 6)) + inC(a * a + b * b, on(7)))
          + G(mv({ 4: 'translateX(-114px)' }), frame + top + moved(-b, -a, [7, 7], [b, 7], [7, a]) + moved(a, -b, [0, 7], [0, b], [b, 7]) + (v.x < .02 ? hole : '') + legs(`${a}`, `${b}`) + cut(on(1)) + inA(a * a, on(3)) + inB(b * b, on(3)) + inA('side 3', on(2, 2), 't2') + inB('side 4', on(2, 2), 't2')))
        + G(on(8, 13), shape([[150, 72], [150, 180], [294, 180]], 'ink') + line('M150 166h14v14', 'w0', 'style="stroke:var(--bg)"') + G(on(8, 9), say(140, 133, 'leg', 'end') + say(236, 118, 'hypotenuse', 'st t2') + say(222, 206, 'leg'))
          + G(on(10), say(140, 133, 'leg 6', 'end') + say(236, 118, 'hypotenuse 10', 'st t2') + say(222, 206, 'leg ?', '', on(10, 12)) + say(222, 206, 'leg 8', '', on(13)) + say(230, 40, '36 + ? = 100', 'big', on(10, 10)) + say(230, 40, '36 + <tspan class="t1">64</tspan> = 100', 'big', on(11))))
        + G(on(14), is() + aside(114, big + legs('a', 'b', 'v') + inC(`${it('c')}²`)) + aside(-114, frame + top + tri([a, b], [0, b], [a, 0]) + tri([a, a], [a, 0], [7, a]) + legs('a', 'b', 'v') + cut() + inA(`${it('a')}²`) + inB(`${it('b')}²`))), 'Four copies of a right triangle inside a square frame'); },
    beats: [
      { q: 'Four right triangles lie in a frame. Slide the two bottom ones up until they fit against the others.', slide: [['x', 'Move the triangles', 0, 1, .01]], ok: v => v.x > .93, goal: { x: 1 },
        yes: 'The orange part was one square. Now it is two squares. Only the triangles moved, so the two together are as big as the one before.' },
      { q: 'One orange square has sides of 3, and the other has sides of 4. What is their area together?', pick: ['3 + 4 = 7', '9 + 16 = 25', '7 × 7 = 49'], a: 1,
        no: { 0: 'Those are the sides. Work out the area of each square first.', 2: 'That is the whole frame, with the triangles.' },
        yes: '3 × 3 = 9 and 4 × 4 = 16. Together that is 25.' },
      { q: `So the first orange square has an area of 25 too. Its sides are ${c2(V('c'))}, the long side of a triangle. How long is ${c2(V('c'))}?`, pick: ['5', '7', '12.5'], a: 0,
        no: { 1: 'That is 3 + 4. You want the number that gives 25 when you multiply it by itself.', 2: 'That is half of 25. You want the number that gives 25 when you multiply it by itself.' },
        yes: `5 × 5 = 25, so ${c2(V('c'))} = 5. Finding that number is called taking the square root: √25 = 5.` },
      { q: 'Slide to change the triangles. Both frames hold the same 4 triangles. What about the orange parts?', start: { a: 2 }, slide: [['a', 'Change the triangles', 1, 6, 1]], pick: ['Always the same area', 'Only the same for 3 and 4', 'More on the right'], a: 0,
        no: { 1: 'Slide and look. Both frames are the same size and hold the same 4 triangles. So how much is left over on each side?', 2: 'The square on the right looks big. But both frames are the same size and hold the same 4 triangles. So how much is left over?' },
        yes: 'The same frame with the same 4 triangles leaves the same area, every time. The two small squares together are as big as the big one. Slide again and check the numbers.' },
      { q: `The sides have names. The longest side is the ${c2('hypotenuse')}. The two short ones, at the square corner, are the legs.` },
      { q: 'Use it. The square on the hypotenuse is 10 × 10 = 100. The square on one leg is 6 × 6 = 36. How big is the square on the other leg?', start: { a: 3 }, pick: ['4', '64', '136'], a: 1,
        no: { 0: 'That is 10 − 6. Those are the sides. Use the squares, 100 and 36.', 2: 'That is 100 + 36. But the big square is only 100, and the two small ones make it together.' },
        yes: 'The two small squares make the big one. 36 + 64 = 100, so the other one is 64.' },
      { q: 'So the square on the missing leg has an area of 64. How long is that leg?', pick: ['8', '32', '64'], a: 0,
        no: { 1: 'That is half of 64. You want the number that gives 64 when you multiply it by itself.', 2: 'That is the area of the square. Which number gives 64 when you multiply it by itself?' },
        yes: '8 × 8 = 64, so the leg is 8.' },
    ],
    rule: `${V('a')}² + ${V('b')}² = ${c2(`${V('c')}²`)}<small>leg² + leg² = hypotenuse²</small>`, end: `Why? The two small squares fill the same space as the big one. To find ${c2(V('c'))}, add ${V('a')}² and ${V('b')}², then take the square root. To find a leg, subtract from ${c2(`${V('c')}²`)} instead.`,
  }),
  ymxb: lesson({
    v: { m: 2, b: 3 },
    draw: v => { const X = 78, B = 194, w = 66, h = 9.6, top = (k: number) => B - (v.b + k * v.m) * h, it = (s: string) => `<tspan class="v">${s}</tspan>`, tag = (k: number, a: string) => say(X + k * w, top(k) - 7, '$' + (v.b + k * v.m), 'sm', a);
      const col = (k: number) => { const x = X + k * w - 17; let s = box(x, B - v.b * h, 34, v.b * h, 'k2'); for (let j = 1; j <= k; j++) s += box(x, top(j), 34, v.m * h, 'k1'); return s; };
      const eq = (m: Html | number, b: Html | number, a: string) => `<text x="170" y="34" class="eq" ${a}>${it('y')} = <tspan class="t1">${m}</tspan>${it('x')} + <tspan class="t2">${b}</tspan></text>`;
      return les(222, [0, 1, 2, 3, 4, 5].map(k => G(k < 3 ? '' : on(1), col(k)) + say(X + k * w, B + 20, k, 'sm')).join('') + [0, 1, 2].map(k => tag(k, on(0, 2))).join('') + tag(5, on(1, 2)) + [0, 1, 2, 3].map(k => tag(k, on(6, 6))).join('')
        + say(X - 26, B + 20, 'week', 'sm end') + line(`M${X - 30} ${B}H440`, 'thin2') + [on(3, 5), on(7)].map(a => G(a, line(`M${X} ${B}V8`, 'thin2') + say(X - 14, 20, 'y', 'v') + say(450, B + 5, 'x', 'v'))).join('')
        + [on(3, 5), on(7)].map(a => G(a, line(`M${X} ${px(top(0))}L${X + 5 * w} ${px(top(5))}`, 'w0') + `<circle cx="${X}" cy="${px(top(0))}" r="5.5" class="dot2"/>`)).join('')
        + eq(v.m, v.b, on(3, 5)) + eq(v.m, v.b, on(7, 7)) + eq(it('m'), it('b'), on(8))
        + G(on(8), say(X - 36, top(0) + 2, 'b', 'v t2') + [1, 2, 3, 4, 5].map(k => say(X + k * w, top(k) + 22, 'm', 'v sm t1')).join('')), 'Money saved each week, as growing stacks'); },
    beats: [
      { q: `You start with ${c2('$3')} and save ${c1('$2')} every week. How much do you have after 5 weeks?`, pick: ['$10', '$13', '$25'], a: 1,
        no: { 0: 'That is what you saved in 5 weeks. What did you have before the first week?', 2: 'That adds $5 every week. The $3 comes only once, at the start.' },
        yes: `${c2('3')} at the start, and 5 × ${c1('2')} = 10 more. That makes 13.` },
      { q: `After ${V('x')} weeks you have ${V('y')} dollars. Which equation says that?`, pick: ['<i>y</i> = 3<i>x</i> + 2', '<i>y</i> = 5<i>x</i>', '<i>y</i> = 2<i>x</i> + 3'], a: 2,
        no: { 0: 'That one starts with $2 and saves $3 a week. It is the other way around.', 1: 'That one saves $5 a week and starts with nothing.' },
        yes: `${c1('2')} dollars for each of the ${V('x')} weeks is ${c1('2')}${V('x')}. Then add the ${c2('3')} from the start. The tops of the stacks make a straight line.` },
      { q: 'Move both sliders and watch the line. Which slider makes it steeper?', slide: [['m', 'Each week', 0, 3, 1], ['b', 'At the start', 0, 5, 1]], pick: ['Each week', 'At the start'], a: 0,
        no: { 1: 'That one moves the whole line up or down, but its tilt stays the same. Try the other slider.' },
        yes: `The more you save each week, the steeper the line. This number is called the ${c1('slope')}. It is the number in front of ${V('x')}.` },
      { q: 'Here is what a friend saved. Which equation fits?', start: { m: 3, b: 1 }, pick: ['<i>y</i> = <i>x</i> + 3', '<i>y</i> = 4<i>x</i> + 1', '<i>y</i> = 3<i>x</i> + 1'], a: 2,
        no: { 0: 'That one starts with $3 and adds $1 a week. Look at week 0 to see the start.', 1: '$4 is what your friend has after week 1. How much was added from week 0 to week 1?' },
        yes: `It climbs ${c1('3')} every week, so the slope is ${c1('3')}. It starts at ${c2('1')}, where the line crosses the ${V('y')}-axis. That start is called the ${c2(`${V('y')}-intercept`)}.` },
    ],
    rule: `${V('y')} = ${c1(V('m'))}${V('x')} + ${c2(V('b'))}`, end: `Why? ${V('x')} steps of ${c1(V('m'))} each make ${c1(V('m'))}${V('x')}, and ${c2(V('b'))} is what you have when ${V('x')} is 0. So the number in front of ${V('x')} is the ${c1('slope')}, and the number on its own is the ${c2(`${V('y')}-intercept`)}.`,
  }),
  mean: lesson({
    v: { a: 2, b: 9, c: 4, d: -1, n: '' },
    draw: v => { const B = 176, h = 14, W = 74, ks = ['a', 'b', 'c', 'd'] as const, now = ks.map(k => Math.round(v[k])).filter(n => n >= 0), sum = (s: number[]) => s.reduce((p, n) => p + n, 0);
      const share = (s: number[]) => Math.floor(sum(s) / s.length) + ['', '⅓', '⅔'][s.length === 3 ? sum(s) % 3 : 0];
      const pile = (s: number[], secret = -1) => { const X = 230 - s.length * W / 2; return s.map((n, k) => tapper(ks[k], k === secret ? 'Stack to find' : `Stack of ${n}`, box(X + k * W, 0, W, B + 28, 'none') + G(k === secret ? on(9) : '', [...Array(n)].map((_, j) => box(X + k * W + 10, B - (j + 1) * h, W - 20, h - 3, 'k1' + (ks[k] === v.n && j === n - 1 ? ' new' : ''), 'rx="3"')).join('') + say(X + k * W + W / 2, B + 24, n)) + (k === secret ? say(X + k * W + W / 2, B + 24, '?', '', on(8, 8)) : ''))).join('') + line(`M${X} ${B + .5}H${X + s.length * W}`, 'thin2'); };
      const level = (s: number[], a: string) => { const R = 230 + s.length * W / 2 + 10, y = px(B - sum(s) / s.length * h); return G(a, line(`M${460 - R} ${y}H${R}`, 'w2 dash') + say(R + 6, y + 6, 'mean', 'sm st t2')); };
      const work = (s: number[], a: string) => G(a, say(144, 230, `${s.join(' + ')} = ${sum(s)}`, 't1') + say(356, 230, `${sum(s)} ÷ <tspan class="t2">${s.length}</tspan> = ${share(s)}`));
      return les(240, G(on(0, 7), pile(now) + level(now, on(4, 5)) + work(now, on(5, 5))) + G(on(8, 9), pile([2, 9, 4], 2) + level([2, 9, 4], '') + G(on(9), say(144, 230, '3 × 5 = 15', 't1') + say(356, 230, '15 − 11 = 4')))
        + G(on(10), pile([2, 9, 4, 1]) + level([2, 9, 4, 1], '') + work([2, 9, 4, 1], '')), 'Stacks of candy, one for each friend'); },
    beats: [
      { q: 'Three friends want to share these candies fairly. Tap a stack to move one candy to the smallest stack.',
        tap: (v, t) => { const k = t as 'a' | 'b' | 'c', lo = (['a', 'b', 'c'] as const).reduce((p, q) => v[q] < v[p] ? q : p); if (v[k] - v[lo] < 2) return 'That stack has none to spare. Take from a taller one.'; v[k]--; v[lo]++; v.n = lo; }, ok: v => v.a === v.b && v.b === v.c, goal: { a: 5, b: 5, c: 5 },
        yes: 'Now everyone has 5. This fair share is called the mean, or the average.' },
      { q: 'How could you find the 5 without moving anything?', start: { a: 2, b: 9, c: 4, n: '' }, goal: { a: 5, b: 5, c: 5 }, pick: ['2 + 9 + 4 = 15, then 15 ÷ 3', '9 − 4 = 5', '2 + 9 + 4 = 15, then 15 ÷ 2'], a: 0,
        no: { 1: 'That gives 5 by luck. It leaves out the friend with 2.', 2: 'Adding is right. But count the friends who share the 15 candies.' },
        yes: `Put all ${c1('15')} candies in one pile, then share them equally among the ${c2('3')} friends.` },
      { q: 'The dashed line shows the mean. Give one friend 3 more candies. How far does the mean go up?', start: { a: 2, b: 9, c: 4 }, goal: { a: 5, b: 9, c: 4 }, slide: [['a', 'First friend', 0, 12, 1], ['b', 'Second friend', 0, 12, 1], ['c', 'Third friend', 0, 12, 1]], pick: ['By 3', 'By 1', 'Not at all'], a: 1,
        no: { 0: 'Only one stack gets the candies, but all three friends share them. Add 3 to a stack and watch the line.', 2: 'There are more candies to share now. Add 3 to a stack and watch the line.' },
        yes: `One stack goes up by 3, but the mean only by 1, because all ${c2('3')} friends share the 3 candies. The mean is always the ${c1('total')} divided by how many stacks there are.` },
      { q: 'A fourth friend comes with 1 candy. How do you find the mean now?', start: { a: 2, b: 9, c: 4, d: 1 }, goal: { a: 4, b: 4, c: 4, d: 4 }, pick: ['16 ÷ 3', '16 ÷ 4', '15 ÷ 4'], a: 1,
        no: { 0: '16 is the right total. But count the stacks it is shared among now.', 2: 'There are 4 friends now. But the new candy belongs in the total too.' },
        yes: `2 + 9 + 4 + 1 = ${c1('16')} candies, shared by ${c2('4')} friends. 16 ÷ 4 = 4, so the mean is 4.` },
      { q: 'Now go backward. Three friends have a mean of 5. Two of them have 2 and 9. How many does the third one have?', start: { a: 2, b: 9, c: 4, d: -1 }, pick: ['4', '5', '15'], a: 0,
        no: { 1: 'That is the mean. The friends do not all have the same.', 2: 'That is the total of all three. Take away what the first two have.' },
        yes: `The total is ${c2('3')} × 5 = ${c1('15')}. Two friends have 2 + 9 = 11. So the third has 15 − 11 = 4.` },
    ],
    rule: `${c1('Add')} all the numbers, then ${c2('divide')} by how many there are.`, end: 'Why? Adding puts everything in one pile, and dividing shares it out equally. Each stack is one number. Here there are 4 numbers, so you divide by 4.',
  }),
  gcflcm: lesson({
    v: { t: 0, a: 4, b: 6 },
    draw: v => { const X = 128, S = 54, W = 72, up = 24, dn = 92, row = (y: number, xs: number[], k: string) => xs.map((n, j) => { const hit = v.t === n; return chip(X + j * S, y, n, hit ? k : 'k0', `${n}`); }).join(''), lab = (y: number, s: Html, a = '') => say(0, y + 28, s, 'lab', a);
      const part = (c: number, r: 0 | 1, n: number, k: string, m?: Point) => G(m ? mv({ 5: `translate(${m[0] * W}px,${m[1] * (dn - up)}px)` }) : '', chip(X + c * W, r ? dn : up, n, 'k0') + G(on(5), chip(X + c * W, r ? dn : up, n, k))), times = (c: number, y: number, a = '') => say(X + c * W - 13, y + 28, '×', '', a);
      const gcf = (a: number, b: number): number => b ? gcf(b, a % b) : a, g = gcf(v.a, v.b), l = v.a * v.b / g, t1 = (s: Html | number) => `<tspan class="t1">${s}</tspan>`, t2 = (s: Html | number) => `<tspan class="t2">${s}</tspan>`;
      return les(180, G(on(0, 1), lab(up, 'Go into 4') + lab(dn, 'Go into 6') + row(up, [1, 2, 4], 'k1') + row(dn, [1, 2, 3, 6], 'k1'))
        + G(on(2, 3), lab(up, 'By 4s') + lab(dn, 'By 6s') + row(up, [4, 8, 12, 16, 20, 24], 'k2') + row(dn, [6, 12, 18, 24, 30, 36], 'k2'))
        + [on(4, 5), on(10)].map(t => G(t, box(X - 6, up - 7, 58, 56, 'gone', 'rx="12" ' + on(4, 4)) + lab(up, '4 is', on(4, 4)) + lab(dn, '6 is', on(4, 4)) + lab(up, 'GCF', on(5)) + lab(dn, 'LCM', on(5)) + part(0, 0, 2, 'k1') + part(1, 0, 2, 'k2', [0, 1]) + part(0, 1, 2, 'k2') + part(1, 1, 3, 'k2', [1, 0]) + times(1, up, on(4, 4)) + times(1, dn) + times(2, dn, on(5)) + say(X + 58, up + 28, '= 2', 'st', on(5)) + say(X + 2 * W + 58, dn + 28, '= 12', 'st', on(5)))).join('')
        + G(on(6, 7), say(230, 36, `${v.a} and ${v.b}`, 'big') + say(140, 80, `GCF ${g}`, 'big2 t1') + say(320, 80, `LCM ${l}`, 'big2 t2') + say(230, 124, `${t1('GCF')} × ${t2('LCM')} = ${t1(g)} × ${t2(l)} = ${g * l}`, 'big2') + say(230, 164, `${v.a} × ${v.b} = ${v.a * v.b}`, 'big2', on(7)))
        + G(on(8, 9), say(226, 62, '8 × 12 =', 'big end') + say(256, 62, 4, 'big t1') + say(292, 62, '×', 'big') + say(330, 62, '?', 'big t2', on(8, 8)) + say(330, 62, 24, 'big t2', on(9)) + say(256, 88, 'GCF', 'sm t1') + say(330, 88, 'LCM', 'sm t2') + say(230, 146, `96 ÷ ${t1(4)} = ${t2(24)}`, 'big', on(9)))
        + say(230, 170, `4 × 6 = ${t1(2)} × ${t2(12)}`, 'big2', on(10)), 'Two rows of numbers, one for each of two numbers'); },
    beats: [
      { q: 'These numbers go into 4 or into 6. Tap the biggest one that is in both rows.', tap: (v, t) => { v.t = +t; return t === '2' ? '' : t === '1' ? '1 is in both rows, but there is a bigger one.' : `${t} is only in one row.`; }, ok: v => v.t === 2, goal: { t: 2 },
        yes: `${c1('2')} is the biggest number that goes into both. It is the greatest common factor, or GCF.` },
      { q: 'Now count up by 4s and by 6s. Tap the first number that is in both rows.', start: { t: 0 }, tap: (v, t) => { v.t = +t; return t === '12' ? '' : t === '24' ? '24 is in both rows, but there is an earlier one.' : `${t} is only in one row.`; }, ok: v => v.t === 12, goal: { t: 12 },
        yes: `${c2('12')} is the first number they both reach. It is the least common multiple, or LCM.` },
      { q: 'Here 4 and 6 are split into small parts. The 2 in the box is the GCF. What do the other three parts make together?', pick: ['6', '12', '24'], a: 1,
        no: { 0: 'That is only 2 × 3. Three parts are left: 2, 2 and 3.', 2: 'That is all four parts. Leave out the 2 in the box.' },
        yes: `4 and 6 both go into the LCM, so it needs the parts of both. But the shared 2 is needed only once: 2 × 2 × 3 = ${c2('12')}.` },
      { q: 'Choose any two numbers. What is GCF × LCM always the same as?', start: { a: 4, b: 6 }, slide: [['a', 'First number', 4, 12, 1], ['b', 'Second number', 2, 9, 1]], pick: ['The two numbers added', 'The two numbers multiplied', 'The bigger number'], a: 1,
        no: { 0: 'Add the two numbers at the top. Is that the last number in the picture?', 2: 'Try 4 and 6. Then GCF × LCM is 24, and that is more than 6.' },
        yes: `${c1('GCF')} × ${c2('LCM')} has every part of both numbers, and no part is left out. So it works for every pair. Slide again and see.` },
      { q: 'Use it. Two numbers are 8 and 12, and their GCF is 4. What is their LCM?', pick: ['96', '48', '24'], a: 2,
        no: { 0: 'That is 8 × 12. It is the GCF times the LCM, so divide it by the GCF.', 1: 'That is 96 ÷ 2. But the GCF is 4.' },
        yes: `8 × 12 = 96, and 96 ÷ ${c1('4')} = ${c2('24')}.` },
    ],
    rule: `${c1('GCF')} × ${c2('LCM')} = the two numbers multiplied`, end: 'Why? 4 is 2 × 2, and 6 is 2 × 3. The GCF takes one 2, and the LCM takes all the other parts. No part is lost, so the two sides are the same. To find an LCM, multiply the two numbers, then divide by the GCF.',
  }),
  inverse: lesson({
    v: { t: 0 },
    draw: v => { const u = 22, X = 60, a = 52, b = 108, H = 42, x = '<tspan class="v">x</tspan>', t = Math.round(v.t), keep = 15 - t, xs = Math.min(6, keep), off = `<tspan class="t2">− ${t}</tspan>`;
      const bar = (x: number, y: number, n: number, s: Html | number, k: string, at = '') => G(at, box(X + x * u, y, n * u, H, k) + say(X + (x + n / 2) * u, y + 28, s)), eq = (s: Html, from: number, to: number) => `<text x="230" y="28" class="eq" ${on(from, to)}>${s}</text>`;
      const part = (x: number, y: number, n: number, s: Html | number, k: string, min = 1) => n > 0 ? box(X + x * u, y, n * u, H, k) + (n < min ? '' : say(X + (x + n / 2) * u, y + 28, s)) : '';
      const row = (k: number, s: Html, undo: string, n: number) => { const y = 62 + k * 36; return say(200, y, s, 'end') + box(214, y - 25, 72, 34, 'k2', 'rx="8"') + say(250, y, undo, 't2') + say(300, y, `${x} = ${n}`, 'st'); };
      return les(184, G(on(0, 1), eq(t ? `${x} + 9 ${off} = 15 ${off}` : `${x} + 9 = 15`, 0, 1) + part(0, a, xs, xs < 6 ? `${x} − ${6 - xs}` : x, 'k1', 3) + part(6, a, 9 - t, 9 - t, 'k2') + part(keep, a, t, t, 'gone') + part(0, b, keep, keep, 'k0') + part(keep, b, t, t, 'gone'))
        + eq(`3${x} = 12`, 2, 2) + eq(`${x} = 4`, 3, 3) + eq(`${x} − 5 = 8`, 4, 4) + eq(`${x} = 13`, 5, 5) + eq(`${x} ÷ 4 = 5`, 6, 6) + eq(`${x} = 20`, 7, 7)
        + G(on(2, 3), [0, 1, 2].map(k => bar(k * 4, a, 4, x, 'k1', k ? on(0, 2) : '') + (k ? bar(k * 4, a, 4, x, 'gone', on(3)) : '') + bar(k * 4, b, 4, '4', k ? 'gone' : 'k0', on(3))).join('') + bar(0, b, 12, '12', 'k0', on(0, 2)))
        + G(on(4, 5), bar(0, a, 13, x, 'k1', on(5)) + G(on(0, 4), box(X, a, 8 * u, H, 'k1') + box(X + 8 * u, a, 5 * u, H, 'gone') + say(X + 4 * u, a + 28, `${x} − 5`) + say(X + 10.5 * u, a + 28, '5')) + bar(0, b, 8, '8', 'k0') + bar(8, b, 5, '5', 'k2', on(5)))
        + G(on(6, 7), bar(0, a, 4, `${x} ÷ 4`, 'k1', on(0, 6)) + [1, 2, 3].map(k => bar(k * 4, a, 4, '', 'gone', on(0, 6)) + bar(k * 4, b, 4, '5', 'k2', on(7))).join('') + bar(0, a, 16, x, 'k1', on(7)) + bar(0, b, 4, '5', 'k0'))
        + G(on(8), say(250, 24, 'both sides', 'sm') + row(0, `${x} + 9 = 15`, '− 9', 6) + row(1, `3${x} = 12`, '÷ 3', 4) + row(2, `${x} − 5 = 8`, '+ 5', 13) + row(3, `${x} ÷ 4 = 5`, '× 4', 20)), 'Two bars of the same length, one for each side of the equation'); },
    beats: [
      { q: `Both bars are equally long. Slide to take the same off both. How much leaves only ${V('x')} on top?`, slide: [['t', 'Take off both', 0, 15, 1]], pick: ['6', '9', '15'], a: 1, goal: { t: 9 },
        no: { 0: `Slide to 6 and look at the top bar. Part of the 9 is still next to ${V('x')}.`, 2: `Slide to 15 and look. That takes away everything, even ${V('x')}.` },
        yes: `Take ${c2('9')} off both bars and they are still equal. So ${V('x')} is 6. You undid + 9 with ${c2('− 9')}.` },
      { q: `Now three ${V('x')}’s make 12. How do you get one ${V('x')}?`, pick: ['Subtract 3 from both', 'Multiply both by 3', 'Divide both by 3'], a: 2,
        no: { 0: `The 3 is not added on. It is 3 copies of ${V('x')}.`, 1: `That makes nine ${V('x')}’s. You want just one.` },
        yes: `Split both bars into 3 equal parts. One part is 4, so ${V('x')} is 4. You undid × 3 with ${c2('÷ 3')}.` },
      { q: `Now 5 was cut off ${V('x')}, and 8 is left. How do you get the whole ${V('x')} back?`, pick: ['Add 5 to both', 'Subtract 5 from both', 'Add 8 to both'], a: 0,
        no: { 1: 'That cuts off another 5. You want to put it back.', 2: '8 is what is left. What was cut off?' },
        yes: `Put the 5 back on both. So ${V('x')} is 13. You undid − 5 with ${c2('+ 5')}.` },
      { q: `Now ${V('x')} is divided by 4, and one part is 5. What is ${V('x')}?`, pick: ['9', '20', '1.25'], a: 1,
        no: { 0: `That adds 4. But ${V('x')} was divided by 4, and adding does not undo dividing.`, 2: `That divides by 4 once more. You want to undo the dividing.` },
        yes: `Multiply both sides by 4. Four parts of 5 make 20, so ${V('x')} is 20. You undid ÷ 4 with ${c2('× 4')}.` },
    ],
    rule: `Do the ${c2('opposite')} operation to both sides.`, end: `Why? Two equal sides stay equal when you do the same thing to both. So undo what was done to ${V('x')}: + with −, − with +, × with ÷, and ÷ with ×.`,
  }),
  negneg: lesson({
    v: { m: -4 },
    draw: v => { const Z = 396, u = 25, Y = 106, R = 34, k = -v.m, neg = (n: number) => n < 0 ? `(−${-n})` : n, m = (n: number) => n < 0 ? '−' + -n : n;
      let ticks = `M24 ${Y}H440`; for (let n = -14; n <= 1; n++) ticks += `M${Z + n * u} ${Y - 5}v10`;
      const jump = (j: number) => { const x = Z - 4 * u * j; return line(`M${x} ${Y - 8}Q${x - 2 * u} ${Y - 74} ${x - 4 * u + 5} ${Y - 12}m-1 -11v12l11 -4`, 'w1', on(1, 1)) + say(x - 2 * u, Y - 54, '−4', 't1', on(1, 1)); };
      const row = (n: number, j: number, q: number, a: number) => { const y = 26 + j * R; return G(on(q), say(224, y, `${neg(n)} × (−${k}) =`, 'end big') + say(234, y, '?', 'st big', on(0, a - 1)) + say(234, y, m(-k * n), 'st big ' + (n < 0 ? 't1' : ''), on(a))) + (j ? say(322, y - R / 2 + 4, `+ ${k}`, 'st sm t2', on(Math.max(3, a), 7)) : ''); };
      const group = (from: number, to: number, s: string, c: string) => line(`M300 ${6 + from * R}V${32 + to * R}`, c === 't1' ? 'w1' : 'w2') + say(312, 26 + (from + to) / 2 * R, s, 'st sm ' + c);
      return les(206, G(on(0, 1), line(ticks, 'thin2') + [-12, -8, -4, 0].map(n => say(Z + n * u, Y + 28, m(n), n === -12 ? 'end12' : '', n === -12 ? on(1) : '')).join('') + jump(0) + jump(1) + jump(2) + `<circle cx="${Z}" cy="${Y}" r="5.5" class="dot1"/>`)
        + [on(2, 7), on(14)].map(t => G(t, row(3, 0, 2, 2) + row(2, 1, 2, 2) + row(1, 2, 2, 2) + row(0, 3, 2, 2) + row(-1, 4, 4, 5) + row(-2, 5, 5, 5))).join('')
        + G(on(8, 9), say(230, 62, '(−6) × (−5) = ?', 'big', on(8, 8)) + G(on(9), say(230, 62, '(−6) × (−5) = <tspan class="t1">30</tspan>', 'big') + say(230, 116, '6 × 5 = 30', 'big2') + say(230, 150, 'same signs, so positive', 'big2 t1')))
        + G(on(10, 11), say(230, 62, '2 × (−4) = −8', 'big') + say(230, 116, '(−8) ÷ (−4) = ?', 'big', on(10, 10)) + say(230, 116, '(−8) ÷ (−4) = <tspan class="t1">2</tspan>', 'big', on(11)) + say(230, 160, 'same signs, so positive', 'big2 t1', on(11)))
        + G(on(12, 13), say(230, 62, '2 × (−4) = −8', 'big') + say(230, 116, '(−8) ÷ 2 = ?', 'big', on(12, 12)) + say(230, 116, '(−8) ÷ 2 = <tspan class="t2">−4</tspan>', 'big', on(13)) + say(230, 160, 'different signs, so negative', 'big2 t2', on(13)))
        + G(on(14), group(0, 2, 'different signs', 't2') + group(4, 5, 'same signs', 't1')), 'A number line, then a list of multiplications by a negative number'); },
    beats: [
      { q: '3 × (−4) means three jumps of −4, starting at 0. Where do you land?', pick: ['−12', '−7', '12'], a: 0,
        no: { 1: 'Each jump is 4 long, and you make three of them.', 2: 'Jumps of −4 go left, below 0.' },
        yes: 'Three jumps to the left land on −12. So a positive times a negative is negative.' },
      { q: 'Now make one jump fewer each time. What happens to the answer?', pick: ['It goes down by 4', 'It goes up by 4', 'It stays the same'], a: 1,
        no: { 0: 'Read the answers from top to bottom: −12, −8, −4, 0. Are they getting smaller or bigger?', 2: 'Read the answers from top to bottom: −12, −8, −4, 0. Each one is a different number.' },
        yes: 'With one jump fewer to the left, you end up 4 higher every time.' },
      { q: 'Keep the list going, one fewer again. What is (−1) × (−4)?', pick: ['−4', '0', '4'], a: 2,
        no: { 0: 'The answers went up by 4 at every step. What is 4 more than 0?', 1: 'That is the row above. Go up by 4 once more.' },
        yes: '−1 jumps means you undo one jump. Undo a jump of −4, and you end up 4 higher again. So the answer is 4, above 0.' },
      { q: 'Slide to multiply by other negative numbers. What is a negative times a negative?', slide: [['m', 'Multiply by', -9, -2, 1]], pick: ['Always positive', 'Always negative', 'It changes'], a: 0,
        no: { 1: 'Look at the two bottom rows. Both numbers are negative there. Are the answers above 0 or below 0?', 2: 'Slide and watch the two bottom rows. Do their answers ever drop below 0?' },
        yes: 'The list climbs past 0 every time. So a negative times a negative is always positive. Slide again and see.' },
      { q: 'Use it. What is (−6) × (−5)?', start: { m: -4 }, pick: ['−30', '30', '−11'], a: 1,
        no: { 0: 'The 30 is right. Now the sign: both numbers are negative. What did that give in the list?', 2: 'That adds them. Multiply 6 × 5 first, then choose the sign.' },
        yes: 'First 6 × 5 = 30. Both numbers are negative, so the answer is positive.' },
      { q: 'Dividing undoes multiplying. 2 × (−4) = −8, so what is (−8) ÷ (−4)?', pick: ['−2', '2', '4'], a: 1,
        no: { 0: 'Multiply back to check. (−2) × (−4) is 8, but you need −8.', 2: 'Multiply back to check. 4 × (−4) is −16, but you need −8.' },
        yes: 'Two jumps of −4 make −8. So same signs give a positive here too.' },
      { q: 'Now divide −8 by the other number. What is (−8) ÷ 2?', pick: ['−4', '4', '−16'], a: 0,
        no: { 1: 'Multiply back to check. 2 × 4 is 8, but you need −8.', 2: 'That is (−8) × 2. This one is ÷.' },
        yes: 'Different signs give a negative. So dividing follows the same rule as multiplying.' },
    ],
    rule: `When you multiply or divide, ${c1('same signs')} give a positive and ${c2('different signs')} give a negative.`, end: 'Why? Each row has one jump of −4 fewer, so it is 4 more. After the 0 row you undo jumps, and the answers are positive. To use it, multiply or divide the numbers without their signs. Then choose the sign.',
  }),
  acirc: lesson({
    v: { n: 4, R: 6 },
    draw: v => { const r = 11 * v.R, C = [78, 92], n = v.n, t = Math.PI / n, w = 2 * r * Math.sin(t), hh = r * Math.cos(t), X = 184, B = 92 + hh / 2, T = B - hh, f = px, R = +v.R.toFixed(1), it = '<tspan class="v">r</tspan>';
      let s = '', p = '', edge = '';
      for (let k = 0; k < n; k++) { const a = 2 * t * k - Math.PI / 2, b = a + 2 * t, up = k % 2 === 0, x = X + w / 2 + k * w / 2, arc = `${f(C[0] + r * Math.cos(a))} ${f(C[1] + r * Math.sin(a))}A${r} ${r} 0 0 1 ${f(C[0] + r * Math.cos(b))} ${f(C[1] + r * Math.sin(b))}`;
        s += line(`M${C}L${arc}Z`, up ? 'k1' : 'k2'); if (!up) edge += `M${arc}M${f(x - w / 2)} ${f(B)}A${r} ${r} 0 0 0 ${f(x + w / 2)} ${f(B)}`;
        p += up ? line(`M${f(x)} ${f(B)}L${f(x - w / 2)} ${f(T)}A${r} ${r} 0 0 1 ${f(x + w / 2)} ${f(T)}Z`, 'k1') : line(`M${f(x)} ${f(T)}L${f(x - w / 2)} ${f(B)}A${r} ${r} 0 0 0 ${f(x + w / 2)} ${f(B)}Z`, 'k2'); }
      const E = X + (n + 1) * w / 2, three = (x: number, y: number, k: string, from: number, name: Html, size: Html) => say(x, y, '?', k, on(from, from)) + say(x, y, name, k, on(from + 1, 5)) + say(x, y, size, k, on(6, 7)) + say(x, y, name, k, on(8));
      return les(190, G('style="stroke-width:' + (n > 16 ? 1 : 1.6) + '"', s + p) + line(edge, 'w2', on(4)) + G(on(2), line(`M${C[0]} ${C[1]}h${r}`, 'w9', 'style="stroke:var(--bg)"') + line(`M${C[0]} ${C[1]}h${r}`, 'w0')) + [[it, on(2, 5)], [R, on(6, 7)], [it, on(8)]].map(([s, at]) => say(C[0] + r / 2, C[1] - 9, s, '', at + ' style="paint-order:stroke;stroke:var(--bg);stroke-width:7px"')).join('')
        + line(`M${f(E + 12)} ${f(T)}V${f(B)}`, 'w0', on(2)) + three(E + 26, 98, '', 2, it, '' + R)
        + line(`M${X} ${f(B + 16)}H${f(E)}`, 'w2', on(4)) + three((X + E) / 2, B + 42, 't2', 4, `π × ${it}`, `π × ${R}`), 'A circle cut into slices, and the slices in a row'); },
    beats: [
      { q: 'Cut the circle into more and more slices. Stop when the row looks like a rectangle.', slide: [['n', 'Slices', 4, 32, 4]], ok: v => v.n >= 28, goal: { n: 32 },
        yes: 'The thinner the slices, the closer the row gets to a rectangle. The slices only moved, so its area is the area of the circle.' },
      { q: 'How tall is the rectangle? Change the circle and check.', slide: [['R', 'Circle size', 4, 6, .01]], pick: ['The radius <i>r</i>, from the middle to the edge', 'All the way across the circle'], a: 0,
        no: { 1: 'Each slice goes from the middle of the circle to the edge. That is only half the way across.' },
        yes: `Each slice goes from the middle to the edge, so the rectangle is always ${V('r')} tall. All the way across is the diameter, and that is twice as long.` },
      { q: `The whole way around the circle is 2 × π × ${V('r')}. How much of that lies along the bottom of the rectangle?`, slide: [['R', 'Circle size', 4, 6, .01]], pick: ['All of it', 'Half of it', 'A quarter of it'], a: 1,
        no: { 0: 'The blue slices have their round edges at the top. Which slices have them at the bottom?', 2: 'Every orange slice has its round edge at the bottom. How many of the slices are orange?' },
        yes: `Half of the slices are orange, with their round edges at the bottom. Half of 2 × π × ${V('r')} is ${c2('π × <i>r</i>')}. That is how wide the rectangle is.` },
      { q: 'This circle has a radius of 5. What is the area of the rectangle?', start: { R: 5 }, pick: ['10 × π', '25 × π', '5 × π'], a: 1,
        no: { 0: 'That is 2 × 5 × π, the distance around. Multiply how wide the rectangle is by how tall it is.', 2: 'That is only how wide the rectangle is. Multiply it by how tall it is.' },
        yes: `${c2('π × 5')} wide times 5 tall is π × 5 × 5 = 25π. The circle has the same area, about 78.5.` },
    ],
    rule: `${V('A')} = ${c2('π × <i>r</i>')} × ${V('r')} = π${V('r')}²`, end: `Why? The slices of a circle make a rectangle, ${c2('π × <i>r</i>')} wide and ${V('r')} tall. ${V('r')}² means ${V('r')} × ${V('r')}. So multiply the radius by itself, then by π.`,
  }),
  parl: lesson({
    v: { x: 0, t: '', a: 55 },
    draw: v => { const R = Math.PI / 180, lean = 46 / Math.tan(v.a * R), A: Point = [230 + lean, 54], D: Point = [230 - lean, 146], r = 31, dir = (a: number): Point => [Math.cos(a * R), -Math.sin(a * R)], O: Record<string, Point> = { ur: [0, v.a], ul: [v.a, 180], ll: [180, 180 + v.a], lr: [180 + v.a, 360] }, NAME: Record<string, string> = { ur: 'above right', ul: 'above left', ll: 'below left', lr: 'below right' };
      const wedge = ([x, y]: Point, k: string, cls: string, a = '') => { const p = dir(O[k][0]), q = dir(O[k][1]); return line(`M${px(x)} ${y}L${px(x + r * p[0])} ${px(y + r * p[1])}A${r} ${r} 0 0 0 ${px(x + r * q[0])} ${px(y + r * q[1])}Z`, cls, a); };
      const cross = (P: Point, live?: 1) => Object.keys(O).map(k => { const w = wedge(P, k, k === 'ur' || k === 'll' ? 'k1' : 'k2'); return live ? tapper(k, `Angle ${NAME[k]}`, w + (v.t === k ? wedge(P, k, 'ring') : '')) : w; }).join('');
      const e = dir(v.a), far = Math.max(56, 32 / Math.sin(v.a * R / 2)), nar = Math.round(v.a) + '°', wide = 180 - Math.round(v.a) + '°', z = (a: string) => line(`M60 ${A[1]}H${px(A[0])}L${px(D[0])} ${D[1]}H400`, 'w9', a);
      // The size of an angle, written inside it. The wide ones are orange and the narrow ones blue.
      const size = (P: Point, k: string, a: string, s = k === 'ul' ? wide : nar) => { const [to, d] = k === 'ul' ? [155, 66] : [k === 'll' ? 180 + v.a / 2 : v.a / 2, far], [x, y] = dir(to); return say(P[0] + d * x, P[1] + d * y + 7, s, k === 'ul' ? 't2' : 't1', a); };
      return les(200, line(`M40 ${A[1]}H420M40 ${D[1]}H420M${px(D[0] - 58 * e[0])} ${px(D[1] - 58 * e[1])}L${px(A[0] + 58 * e[0])} ${px(A[1] + 58 * e[1])}`, 'w0')
        + cross(A) + G(on(1), cross(D, 1)) + G(`${on(0, 0)} ${drag('x', D[0] - A[0], D[1] - A[1])} style="transform:translate(${px(v.x * (D[0] - A[0]))}px,${px(v.x * (D[1] - A[1]))}px)"`, cross(A))
        + wedge(A, 'ul', 'ring', on(2, 3)) + size(A, 'ul', on(2, 3)) + size(D, 'ul', on(3, 5)) + ['ur', 'll'].map(k => wedge(D, k, 'ring', on(4, 5)) + size(D, k, on(4, 4), '?') + size(D, k, on(5, 5))).join('')
        + wedge(A, 'll', 'ring', on(6, 7)) + size(A, 'll', on(6, 7)) + size(D, 'll', on(7, 7)) + size(D, 'ur', on(7, 7)) + z(on(7, 7))
        + [A, D].map(P => size(P, 'ul', on(8, 9)) + size(P, P === A ? 'll' : 'ur', on(8, 9))).join('')
        + wedge(D, 'ur', 'ring', on(10, 11)) + size(D, 'ur', on(10, 11)) + wedge(A, 'll', 'ring', on(10, 11)) + size(A, 'll', on(10, 10), '?') + size(A, 'll', on(11, 11)) + z(on(11, 11))
        + [A, D].map(P => wedge(P, 'ul', 'ring', on(12)) + size(P, 'ul', on(12)) + size(P, P === A ? 'll' : 'ur', on(12))).join('') + z(on(12)), 'A slanted line crossing two parallel lines'); },
    beats: [
      { q: 'The two flat lines are parallel. Slide the four angles down to the other crossing.', slide: [['x', 'Move the angles', 0, 1, .01]], ok: v => v.x > .95, goal: { x: 1 },
        yes: 'They fit exactly. Parallel lines never tilt toward each other, so the slanted line crosses both in the same way.' },
      { q: `The marked angle is ${c2('125°')}. Tap the angle in the same spot at the bottom crossing.`, tap: (v, t) => { v.t = t; return t === 'ul' ? '' : t === 'lr' ? 'That one is 125° too, but it is in the opposite spot. Look above the flat line, on the left.' : 'That is a narrow angle. Look above the flat line, on the left.'; }, ok: v => v.t === 'ul', goal: { t: 'ul' },
        yes: `Same spot, same size: ${c2('125°')}. These are called corresponding angles.` },
      { q: `At the bottom, each marked angle and the ${c2('125°')} make a straight line, 180°. How big is each one?`, start: { t: '' }, pick: ['55° and 55°', '55° and 125°', '65° and 65°'], a: 0,
        no: { 1: 'Do the same for both of them: take 125° away from 180°.', 2: 'Check it: 125 + 65 is 190. That is more than a straight line.' },
        yes: `180 − 125 = 55, for both of them. So angles right across from each other are equal: ${c1('55°')} and ${c1('55°')}.` },
      { q: `Now the marked angle is ${c1('55°')}. Tap its match between the flat lines, on the other side of the slanted line.`, tap: (v, t) => { v.t = t; return t === 'ur' ? '' : t === 'll' ? 'That is in the same spot. Look between the two flat lines.' : 'That one is 125°. You want a narrow one.'; }, ok: v => v.t === 'ur', goal: { t: 'ur' },
        yes: `It is ${c1('55°')} too, because it is right across from the angle in the same spot. These are called alternate interior angles. They sit in the two corners of a Z.` },
      { q: 'Tilt the slanted line with the slider. Do the matching angles stay equal?', start: { t: '' }, slide: [['a', 'Tilt the line', 45, 75, 1]], pick: ['Yes, at every tilt', 'Only at some tilts'], a: 0,
        no: { 1: 'Slide slowly and watch the numbers. Is there a tilt where the two blue angles are different?' },
        yes: `The lines stay parallel, so one crossing is always a copy of the other. The ${c1('blue')} angles are equal, and so are the ${c2('orange')} ones. Slide again and see.` },
      { q: `One angle is ${c1('70°')}. How big is the angle with the question mark?`, start: { a: 70 }, pick: ['20°', '70°', '110°'], a: 1,
        no: { 0: 'That takes 70° away from 90°. But there is no square corner here. Look for a Z.', 2: 'That is the wide orange angle next to it. The question mark is in the other corner of the Z.' },
        yes: `They are alternate interior angles, in the two corners of a Z. So both are ${c1('70°')}.` },
    ],
    rule: `${c2('Corresponding angles')} (same spot at each crossing) and ${c1('alternate interior angles')} (a Z shape) are equal.`, end: 'Why? The lines are parallel, so one crossing is a copy of the other, just moved. And at each crossing, angles across from each other are equal. To use it, find the angle in the same spot or in the other corner of the Z. It is the same size.',
  }),
  fdiv: lesson({
    v: { n: 3 },
    draw: v => { const Y = 40, H = 62, Z = 140, t1 = (s: Html | number) => `<tspan class="t1">${s}</tspan>`, t2 = (s: Html | number) => `<tspan class="t2">${s}</tspan>`;
      // n cups in a row, each cut into `cut` pieces, with `per` pieces to a serving. The servings are numbered.
      const cups = (n: number, cut: number, per: number, at: { whole?: string; cut: string; group: string; name?: Html }) => { const gap = n > 6 ? 6 : n > 3 ? 10 : 16, L = n > 6 ? 8 : 28, W = (460 - 2 * L - (n - 1) * gap) / n, w = W / cut, x = (k: number) => L + Math.floor(k / cut) * (W + gap) + (k % cut) * w, pieces = [...Array(n * cut)].map((_, k) => k);
        return [...Array(n)].map((_, k) => box(L + k * (W + gap), Y, W, H, 'k0') + (at.whole ? say(L + k * (W + gap) + W / 2, Y + 38, '1', '', at.whole) : '')).join('')
          + pieces.map(k => box(x(k), Y, w, H, 'none cut', at.cut) + box(x(k), Y, w, H, Math.floor(k / per) % 2 ? 'k0' : 'k2', at.group) + (at.name ? say(x(k) + w / 2, Y + 38, at.name, '', on(1, 2)) : '')).join('')
          + pieces.filter(k => k % per === Math.floor((per - 1) / 2)).map(k => say(x(k) + w / 2, Y + 38, Math.floor(k / per) + 1, 'sm', at.group)).join(''); };
      const top = (s: Html, t = '') => say(230, 24, s, '', t), frac = (x: number, y: number, a: Html | number, b: Html | number, flip?: 1) => say(x, y - 12, a, flip ? 't1' : 't2') + line(`M${x - 11} ${y - 6}h22`, 'w0') + say(x, y + 14, b, flip ? 't2' : 't1');
      // a ÷ b/c = a × c/b, and the answer when there is one.
      const flipped = (y: number, a: Html | number, b: Html | number, c: Html | number, to: Html | number = '') => say(142, y, `${a} ÷`, 'big2 end') + frac(162, y, b, c) + say(182, y, `= ${a} ×`, 'big2 st') + frac(262, y, c, b, 1) + (to === '' ? '' : say(282, y, `= ${to}`, 'big2 st'));
      return les(214, [on(0, 3), on(8)].map(t => G(t, cups(3, 4, 3, { whole: on(0, 0), cut: on(1), group: on(3), name: '¼' }) + top('3 cups', on(0, 0)) + top('12 quarters', on(1, 2)) + top('4 servings', on(3)))).join('')
        + say(230, Z, `3 ${t1('× 4')} = 12`, 'big2', on(1, 2)) + say(230, Z, `3 ${t1('× 4')} ${t2('÷ 3')} = 4`, 'big2', on(3, 3))
        + G(on(4, 5), cups(v.n, 4, 3, { cut: '', group: '' }) + top(`${v.n} cups make ${v.n * 4 / 3} servings`) + say(230, Z, `${v.n} ${t1('× 4')} ${t2('÷ 3')} = ${v.n * 4 / 3}`, 'big2', on(4, 4)) + G(on(5), flipped(Z, v.n, 3, 4, v.n * 4 / 3)))
        + G(on(6, 7), cups(4, 5, 2, { cut: '', group: on(7) }) + top('4 cups, cut into fifths', on(6, 6)) + top('10 servings', on(7)) + G(on(6, 6), say(222, Z, '4 ÷', 'big2 end') + frac(242, Z, 2, 5) + say(262, Z, '= ?', 'big2 st')) + G(on(7), flipped(Z, 4, 2, 5, 10)))
        + G(on(8), flipped(Z, 3, 3, 4, 4) + flipped(Z + 54, V('a'), V('b'), V('c')).replace(/<i>(\w)<\/i>/g, '<tspan class="v">$1</tspan>')), 'Cups of rice, cut into equal pieces'); },
    beats: [
      { q: 'You have 3 cups of rice. Cut every cup into quarters. How many quarters are there?', pick: ['4', '7', '12'], a: 2,
        no: { 0: 'That is just one cup. You have 3 of them.', 1: 'That adds 3 and 4. Each of the 3 cups gives 4 quarters.' },
        yes: `3 cups with 4 quarters each make 3 ${c1('× 4')} = 12 quarters.` },
      { q: `One serving is ${F(3, 4)} cup, and that is 3 quarters. How many servings can you make from 12 quarters?`, pick: ['4', '9', '36'], a: 0,
        no: { 1: 'That takes away 3 quarters just once. Keep making servings until the rice is used up.', 2: 'That multiplies. You are putting 12 quarters into groups of 3.' },
        yes: `12 ${c2('÷ 3')} = 4 servings. So 3 ÷ ${F(3, 4)} = 4.` },
      { q: `Change the number of cups. Each time it is ${c1('× 4')}, then ${c2('÷ 3')}. Which single step does the same?`, start: { n: 3 }, slide: [['n', 'Cups', 3, 9, 3]], pick: [`× ${F(3, 4)}`, `× ${F(4, 3)}`, '× 12'], a: 1,
        no: { 0: 'That multiplies by 3 and divides by 4. It is the other way around.', 2: 'That multiplies by 4 and by 3. But the second step divides by 3.' },
        yes: `${F(4, 3)} is ${F(3, 4)} turned upside down. That is called its reciprocal. Dividing by ${F(3, 4)} does the same as multiplying by ${F(4, 3)}. Slide again and see.` },
      { q: `Use it. Now one serving is ${F(2, 5)} cup, and you have 4 cups. What is <span style="white-space:nowrap">4 ÷ ${F(2, 5)}</span>?`, pick: [F(8, 5), '10', '20'], a: 1,
        no: { 0: `That is 4 × ${F(2, 5)}. Flip ${F(2, 5)} first, then multiply.`, 2: 'That is 4 × 5, the number of fifths. A serving is 2 fifths, so divide by 2 as well.' },
        yes: `4 × ${F(5, 2)} = 20 ÷ 2 = 10. There are 20 fifths, and every 2 of them make a serving.` },
    ],
    end: `Why? Cutting into quarters is ${c1('× 4')}, and making groups of 3 is ${c2('÷ 3')}. To use it, flip the second fraction, then multiply. It works the same when the first number is a fraction.`,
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
    draw: v => { const u = 25, X = 130, T = 40, B = T + 5 * u, R = X + 8 * u, P = X + v.a * u, m = (T + B) / 2, w = 20, X2 = 170, R2 = X2 + 6 * w, P2 = X2 + 2 * w, T2 = 24, B2 = T2 + 7 * w, m2 = (T2 + B2) / 2;
      let grid = ''; for (let k = 1; k < 8; k++) grid += `M${X + k * u} ${T}V${B}`; for (let k = 1; k < 5; k++) grid += `M${X} ${T + k * u}H${R}`;
      const corner = (S: number, n: 1 | -1) => shape([[S, T], [P, T], [S, B]], 'gone') + G(`${drag('x', (P - S) / 3, 5 * u / 3)} style="transform-origin:${px((S + P) / 2)}px ${m}px;transform:rotate(${px(n * 180 * v.x)}deg)"`, shape([[S, T], [P, T], [S, B]], 'mid'));
      const sizes = say((X + R) / 2, B + 27, '8', 't1') + say(X - 18, m + 7, '5', 't2');
      return les(200, G(on(0, 3), shape([[X, B], [R, B], [P, T]], 'k1') + corner(X, -1) + corner(R, 1) + line(grid, 'thin', on(2)) + line(`M${X} ${B}H${R}L${P} ${T}Z`, 'w1') + G(on(2), sizes))
        + G(on(4, 5), shape([[X, T], [P, T], [X, B]], 'mid') + shape([[R, T], [P, T], [R, B]], 'mid') + shape([[X, B], [R, B], [P, T]], 'k1') + line(`M${px(P)} ${T}V${B}`, 'w2 dash') + line(`M${X} ${B}H${R}`, 'w1') + sizes
          + G('data-drag="a,200,0"', `<circle cx="${px(P)}" cy="${T}" r="26" class="none"/><circle cx="${px(P)}" cy="${T}" r="9" class="ink"/>`) + say((X + R) / 2, 18, 'half of <tspan class="t1">8</tspan> × <tspan class="t2">5</tspan> = 20', 'big2', on(5)))
        + G(on(6), box(X2, T2, 6 * w, 7 * w, 'gone', on(8)) + shape([[X2, B2], [R2, B2], [P2, T2]], 'k1') + line(`M${P2} ${T2}V${B2}`, 'w2 dash') + line(`M${X2} ${B2}H${R2}`, 'w1')
          + G(on(6, 7), say((X2 + R2) / 2, B2 + 26, '6', 't1') + say(P2 + 15, m2 + 20, '7', 't2') + say((P2 + R2) / 2 + 20, m2 - 4, '8')) + G(on(8), say((X2 + R2) / 2, B2 + 26, 'b', 'v t1') + say(P2 + 15, m2 + 20, 'h', 'v t2'))), 'A triangle in a box that is 8 wide and 5 tall'); },
    beats: [
      { q: 'This triangle sits in a box. Turn the two gray corners inward. Do they cover the triangle?', slide: [['x', 'Turn the corners', 0, 1, .01]], ok: v => v.x > .95, goal: { x: 1 },
        yes: 'They cover it exactly. So the triangle is as big as the two corners together.' },
      { q: `The box is ${c1('8')} wide and ${c2('5')} tall. What is the area of the triangle?`, pick: ['20', '40', '13'], a: 0,
        no: { 1: 'That is the whole box. How much of it is the triangle?', 2: 'That adds the sides. Multiply them to get the area of the box first.' },
        yes: `The box is ${c1('8')} × ${c2('5')} = 40. The triangle is half of it, and that is 20.` },
      { q: 'Drag the top point left and right. What happens to the triangle’s area?', slide: [['a', 'Left or right', 0, 8, .01]], pick: ['It stays 20', 'Biggest with the top in the middle', 'Biggest with the top at one end'], a: 0,
        no: { 1: 'It looks widest there. But the dashed line splits the box into two parts. How much of each part is blue?', 2: 'One side gets very long there. But the dashed line splits the box into two parts. How much of each part is blue?' },
        yes: 'The dashed line splits the box into two parts, and half of each part is blue. So the triangle is always half of the box. Drag again and see.' },
      { q: 'Here is a new triangle. What is its area?', pick: ['42', '24', '21'], a: 2,
        no: { 0: `That is ${c1('6')} × ${c2('7')}, the whole box around it. How much of the box is the triangle?`, 1: 'That uses the slanted side, 8. The height is the dashed line that goes straight up.' },
        yes: `${c1('6')} × ${c2('7')} = 42 is the box around it. Half of that is 21. You don’t need the slanted side.` },
    ],
    rule: `${V('A')} = ${F(1, 2)} × ${c1(V('b'))} × ${c2(V('h'))}`, end: `Why? ${c1(V('b'))} × ${c2(V('h'))} is a box with the same base and height, and the triangle is half of it. The height ${c2(V('h'))} goes straight up from the base, never along a slanted side.`,
  }),
  dist: lesson({
    v: { a: 4, c: 3 },
    draw: v => { const X = 118, h = 26, P = 30, y = (k: number) => 34 + k * P, x = '<tspan class="v">x</tspan>', it = (s: string) => `<tspan class="v">${s}</tspan>`, n = (rows: number) => [...Array(rows).keys()], foot = (rows: number, x: number, s: Html | number, k: string, a = '') => say(x, y(rows) + 20, s, 'big2 ' + k, a);
      const count = (rows: number, s: Html | number) => line(`M${X - 10} ${y(0)}h-8V${y(rows - 1) + h}h8`, 'w0') + say(X - 34, (y(0) + y(rows - 1) + h) / 2 + 8, s);
      const meals = (a: string, rows: number, [b, c, lead, sum1]: (Html | number)[], drinks: Html) => G(a, count(rows, lead) + say(X + 72, 22, 'pizza', 'sm') + n(rows).map(k => box(X, y(k), 144, h, 'k1') + say(X + 72, y(k) + 20, b)).join('') + foot(rows, X + 72, sum1, 't1', on(2))
        + G(mv({ 2: 'translateX(38px)' }), say(X + 178, 22, 'drink', 'sm') + n(rows).map(k => box(X + 144, y(k), 68, h, 'k2') + say(X + 178, y(k) + 20, c)).join('') + drinks) + foot(rows, X + 163, '+', '', on(2)));
      const total = (s: Html | number, a: string) => foot(v.a, X + 178, s, 't2', a);
      return les(216, meals(on(0, 5), v.a, [x, v.c, v.a, v.a + x], total('?', on(2, 2)) + total(v.a * v.c, on(3)))
        + say(230, 208, `${v.a}(${x} + ${v.c}) = <tspan class="t1">${v.a}${x}</tspan> + <tspan class="t2">${v.a * v.c}</tspan>`, 'big2', on(5, 5))
        + meals(on(8), v.a, ['b', 'c', 'a', 'ab'].map(it), total(it('ac'), ''))
        + G(on(6, 7), count(4, 4) + say(X + 50, 22, 'pizza', 'sm') + say(X + 122, 22, 'off', 'sm') + n(4).map(k => box(X, y(k), 100, h, 'k1') + box(X + 100, y(k), 44, h, 'gone') + say(X + 50, y(k) + 20, x + ' − 2') + say(X + 122, y(k) + 20, '2', 't2')).join('') + G(on(7), foot(4, X + 50, '4' + x, 't1') + foot(4, X + 86, '−', '') + foot(4, X + 122, '8', 't2'))), 'One row for each lunch'); },
    beats: [
      { q: `One lunch is a pizza for ${c1('<i>x</i>')} dollars and a drink for ${c2('$3')}. What do you get in 4 lunches?`, pick: ['4 pizzas and 1 drink', '4 pizzas and 4 drinks', '1 pizza and 4 drinks'], a: 1,
        no: { 0: 'Every lunch comes with its own drink.', 2: 'Every lunch comes with its own pizza.' },
        yes: `You can write that as 4(${V('x')} + 3). The 4 in front means 4 of everything inside the parentheses.` },
      { q: `4 pizzas cost 4 × ${V('x')} dollars. We write ${c1('4<i>x</i>')}. How much do the 4 drinks cost?`, pick: ['$3', '$7', '$12'], a: 2,
        no: { 0: 'That is one drink. You bought 4.', 1: 'That adds 4 and 3. You pay $3, four times.' },
        yes: `4 × 3 = 12. So 4(${V('x')} + 3) = ${c1('4<i>x</i>')} + ${c2('12')}.` },
      { q: 'Change the lunches and the drink price. What does the number in front of the parentheses multiply?', start: { a: 3, c: 5 }, goal: { a: 3, c: 5 }, slide: [['a', 'Lunches', 2, 4, 1], ['c', 'Drink price', 1, 9, 1]], pick: ['Only the pizza price', 'Only the drink price', 'Both prices'], a: 2,
        no: { 0: 'Add a lunch and look at the orange boxes. Do you also pay for one more drink?', 1: 'Add a lunch and look at the blue boxes. Do you also pay for one more pizza?' },
        yes: `Every lunch adds one pizza and one drink. So 3 lunches with a $5 drink are 3(${V('x')} + 5) = ${c1('3<i>x</i>')} + ${c2('15')}, not 3${V('x')} + 5. Slide again and see.` },
      { q: `Now you buy 4 pizzas, and each one is ${c2('$2')} off. That is 4(${V('x')} − 2). What do you pay?`, pick: ['4<i>x</i> − 2', '<i>x</i> − 8', '4<i>x</i> − 8'], a: 2,
        no: { 0: 'That takes off $2 only once. Every pizza is $2 off.', 1: 'You still buy 4 pizzas, not one.' },
        yes: `$2 off, four times, is $8 off. So 4(${V('x')} − 2) = ${c1('4<i>x</i>')} − ${c2('8')}.` },
    ],
    rule: `${V('a')}(${c1(V('b'))} + ${c2(V('c'))}) = ${V('a')}${c1(V('b'))} + ${V('a')}${c2(V('c'))}`, end: `Why? ${V('a')} lunches have ${V('a')} of each part. ${V('ab')} means ${V('a')} × ${V('b')}. So multiply every part inside the parentheses by ${V('a')}, not only the first one.`,
  }),
  addneg: lesson({
    v: { p: [0, 0, 0], l: 5, w: 3 },
    draw: v => { const c = (j: number, y: number, s: string, k: string) => { const x = 114 + j * 58, off = v.p[j]; return tapper(s + j, s === '−' ? 'Lost point' : 'Won point', `<circle cx="${x}" cy="${y}" r="21" class="${off ? 'gone' : k}"/>` + (off ? '' : say(x, y + 8, s, 'big'))); };
      const u = 9, X = 82, H = 40, bar = (y: number, a: number, n: number, s: Html, k: string, t: string) => box(X + a * u, y, n * u, H, k, t) + say(X + (a + n / 2) * u, y + 27, s, '', t);
      // The points the student sets: each lost one cancels the won one below it, and the rest is left over.
      const both = Math.min(v.l, v.w), left = v.w - v.l, dot = (j: number, y: number, s: string, k: string) => `<circle cx="${96 + j * 42}" cy="${y}" r="17" class="${j < both ? 'gone' : k}"/>` + (j < both ? '' : say(96 + j * 42, y + 8, s));
      const free = [...Array(v.l)].map((_, j) => dot(j, 30, '−', 'k2')).join('') + [...Array(v.w)].map((_, j) => dot(j, 78, '+', 'k1')).join('') + [...Array(both)].map((_, j) => line(`M${96 + j * 42} 47v14`, 'thin2')).join('')
        + say(34, 38, '−' + v.l, 'big2 t2') + say(34, 86, '+' + v.w, 'big2 t1') + say(230, 136, `<tspan class="t2">−${v.l}</tspan> + <tspan class="t1">${v.w}</tspan> = ?`, 'eq', on(4, 4)) + say(230, 136, `<tspan class="t2">−${v.l}</tspan> + <tspan class="t1">${v.w}</tspan> = <tspan class="${left > 0 ? 't1' : left < 0 ? 't2' : ''}">${left < 0 ? '−' + -left : left}</tspan>`, 'eq', on(5));
      return les(152, G(on(0, 3), [0, 1, 2, 3, 4].map(j => c(j, 40, '−', 'k2')).join('') + [0, 1, 2].map(j => c(j, 102, '+', 'k1')).join('') + say(28, 46, '−5', 'big2 t2') + say(28, 108, '+3', 'big2 t1')) + G(on(4, 5), free)
        + G(on(6), say(34, 39, '−20', 'big2 t2') + say(34, 87, '+35', 'big2 t1') + bar(12, 0, 20, '20', 'k2', on(6, 6)) + bar(60, 0, 35, '35', 'k1', on(6, 6)) + bar(12, 0, 20, '20', 'gone', on(7)) + bar(60, 0, 20, '20', 'gone', on(7)) + bar(60, 20, 15, '15', 'k1', on(7))
          + say(230, 136, '<tspan class="t2">−20</tspan> + <tspan class="t1">35</tspan> = ?', 'eq', on(6, 6)) + say(230, 136, '<tspan class="t2">−20</tspan> + <tspan class="t1">35</tspan> = <tspan class="t1">15</tspan>', 'eq', on(7))), 'Lost points on top and won points below'); },
    beats: [
      { q: `You lost ${c2('5')} points and won ${c1('3')}. A lost point and a won point cancel out. Tap the pairs.`,
        tap: (v, t) => { const j = +t[1]; if (j > 2) return 'There is no won point below that one to cancel it.'; v.p[j] = 1; }, ok: v => v.p.every(Boolean), goal: { p: [1, 1, 1] },
        yes: 'All the won points are used up, and 2 lost points are left.' },
      { q: 'So what is −5 + 3?', pick: ['−8', '−2', '2'], a: 1,
        no: { 0: 'That is losing 3 more. But you won 3, and each won point cancels a lost one.', 2: 'There are 2 left. But are they won points or lost points?' },
        yes: `5 − 3 = 2 are left over, and they are lost points. So the answer is ${c2('−2')}.` },
      { q: 'Change both numbers. Which kind of point is left over?', slide: [['l', 'Lost points', 1, 9, 1], ['w', 'Won points', 3, 7, 1]], pick: ['Always lost points', 'The kind there is more of', 'Always won points'], a: 1, goal: { l: 5, w: 3 },
        no: { 0: 'Make the won number bigger than the lost number. Which kind is left over now?', 2: 'Make the lost number bigger than the won number. Which kind is left over now?' },
        yes: 'The kind there is more of is left over. −5 is 5 away from 0, and 3 is only 3 away. So the number farther from 0 decides the sign.' },
      { q: `Use it. You lose ${c2('20')} points, then win ${c1('35')}. What is −20 + 35?`, pick: ['55', '−15', '15'], a: 2,
        no: { 0: 'That adds 20 and 35. But the 20 lost points cancel 20 won points. How many are left?', 1: 'The 15 is right. Now the sign: are there more won points or more lost points?' },
        yes: `35 − 20 = 15 are left over, and they are won points. So the answer is ${c1('15')}.` },
    ],
    end: 'Why? Lost and won points cancel in pairs, and the kind there is more of is left over. To use it, subtract 35 − 20 = 15. Then keep the sign of 35, because 35 is farther from 0 than −20.',
  }),
  vcone: lesson({
    v: { n: 0, f: 0, e: 0, w: .77, t: 1 },
    draw: v => { const B = 180, r = px(30 + 26 * v.w), h = px(80 + 56 * v.t), T = B - h, e = px(r * .22), C = 84, D = 226, M = (T + B) / 2, ring = (x: number, y: number, k: string) => `<ellipse cx="${x}" cy="${px(y)}" rx="${r}" ry="${e}" class="${k}"/>`, lv = (n: number) => B - n * h / 3;
      const water = (n: number, m = n - 1) => line(`M${D - r} ${px(lv(n))}V${px(lv(m))}A${r} ${e} 0 0 0 ${D + r} ${px(lv(m))}V${px(lv(n))}Z`, 'k1') + ring(D, lv(n), 'k1');
      return les(212, tapper('cone', 'Pour a cone of water into the can', line(`M${C - r} ${T}L${C} ${B}L${C + r} ${T}A${r} ${e} 0 0 0 ${C - r} ${T}Z`, 'k0') + (v.e ? ring(C, T, 'rim') : G(`class="${v.f ? 'pour' : ''}" style="transform-origin:${C}px ${B}px"`, line(`M${C - r} ${T}L${C} ${B}L${C + r} ${T}Z`, 'k1') + ring(C, T, 'k1'))))
        + line(`M${D - r} ${T}V${B}A${r} ${e} 0 0 0 ${D + r} ${B}V${T}`, 'w0') + [1, 2, 3].slice(0, v.n).map(n => G(v.f && n === v.n ? 'class="fill"' : '', water(n) + [on(0, 1), on(6)].map(t => say(D, lv(n) + h / 6 + 11, n, '', t)).join(''))).join('') + G(on(4, 5), water(3, 0)) + ring(D, T, 'rim')
        + G(on(2, 3), arrow(C + r + 8, T + 14, D - C - 2 * r - 16, '') + line(`M${D - r - 9} ${px(lv(1))}h9M${D - r - 9} ${px(lv(2))}h9M${D + r} ${px(lv(1))}h9M${D + r} ${px(lv(2))}h9`, 'w0') + say(D + r + 16, lv(1) + 7, 'one third', 'st', on(3)))
        + G(on(4), line(`M${D} ${T}H${D + r}`, 'w2') + line(`M${D + r + 18} ${T}V${B}`, 'w2')) + say(D + r / 2, T - e - 8, '2', 't2', on(4, 5)) + say(D + r + 36, M + 7, '9', 't2', on(4, 5)) + say(D + r / 2, T - e - 8, 'r', 'v t2', on(6)) + say(D + r + 36, M + 7, 'h', 'v t2', on(6)), 'A cone of water next to an empty can, just as wide and just as tall'); },
    beats: [
      { q: 'How many cones of water fill the can? Make a guess, then tap the cone.', tap: v => { v.n++; v.f = 1; }, ok: v => v.n === 3, goal: { n: 3 },
        yes: 'It takes 3. The cone is just as wide and just as tall as the can, but it holds only a third as much.' },
      { q: 'Now one cone of water is in the can. Change the shape of both. How high does the water reach?', start: { n: 1, f: 0, e: 1 }, slide: [['w', 'Narrow or wide', 0, 1, .01], ['t', 'Short or tall', 0, 1, .01]], pick: ['Higher in a tall can', 'Always one third of the way up', 'Higher in a wide can'], a: 1,
        no: { 0: 'A tall can needs more water. But its cone is taller too, so it brings more. Slide and look at the marks on the can.', 2: 'A wide can needs more water. But its cone is wider too, so it brings more. Slide and look at the marks on the can.' },
        yes: 'One cone always fills a third of the can, whatever the shape. They only have to be just as wide and just as tall. Slide again and see.' },
      { q: `This can has radius ${c2('2')} and height ${c2('9')}. It holds π × 2 × 2 × 9 = 36π. How much does its cone hold?`, start: { n: 3, e: 0, w: 0, t: 1 }, pick: ['12π', '18π', '108π'], a: 0,
        no: { 1: 'That is half of the can. How many cones did it take to fill it?', 2: 'That is 3 cans. The cone holds less than one can.' },
        yes: '3 cones fill the can, so one cone holds 36π ÷ 3 = 12π.' },
    ],
    rule: `${V('V')} = ${F(1, 3)} × ${c2(`π${V('r')}²${V('h')}`)}`, end: `Why? The bottom of the can is a circle with an area of π${V('r')}², so the can holds ${c2(`π${V('r')}² × ${V('h')}`)}. Three cones of water fill it, so one cone is a third of that. The pouring shows it. Why it is exactly three takes harder math. To use it, work out the can first, then divide by 3.`,
  }),
  subneg: lesson({
    v: { p: [0, 0, 0], w: 7, l: 3 },
    draw: v => { const c = (j: number, y: number, s: string, k: string) => `<circle cx="${52 + j * 58}" cy="${y}" r="21" class="${k}"/>` + say(52 + j * 58, y + 8, s, 'big', k === 'gone' ? 'style="opacity:.3"' : ''), Y = 148, m = (n: number) => n < 0 ? '−' + -n : n;
      const at = (x: number, y: number, s: Html | number, k = '') => say(x, y, s, 'eq ' + k), name = (x: number, s: string) => say(x, Y + 25, s, 'sm');
      const won = (n: number) => [...Array(n)].map((_, j) => c(j, 88, '+', 'k1')).join(''), sum = (a: number, b: number) => at(84, Y, m(a)) + at(150, Y, '−') + at(216, Y, `(−${b})`, 't2') + at(290, Y, '=') + at(370, Y, m(a + b));
      const plus = (a: Html | number, b: Html | number, y: number, to: Html | number = '') => at(84, y, a) + at(150, y, '+', 't1') + at(216, y, b, 't1') + (to === '' ? '' : at(290, y, '=') + at(370, y, to));
      return les(216, G(on(0, 3), v.p.map((off, j) => off ? c(j, 30, '−', 'gone') : tapper(j, 'Lost point', c(j, 30, '−', 'k2'))).join('') + won(7) + say(292, 37, 'Score:', 'st') + say(362, 38, 4 + v.p.filter(Boolean).length, 'st big') + G(on(3), sum(4, 3)))
        + G(on(4, 5), [...Array(v.l)].map((_, j) => c(j, 30, '−', 'gone')).join('') + won(v.w) + sum(v.w - v.l, v.l) + name(84, 'score before') + name(216, 'taken away') + name(370, 'score now') + G(on(5), plus(m(v.w - v.l), v.l, Y + 58, v.w)))
        + G(on(6, 7), say(230, 62, '−2 − <tspan class="t2">(−6)</tspan> = ?', 'big', on(6, 6)) + G(on(7), say(230, 62, '−2 − <tspan class="t2">(−6)</tspan>', 'big') + say(230, 112, '= −2 <tspan class="t1">+ 6</tspan>', 'big') + say(230, 162, '= 4', 'big')))
        + G(on(8), [0, 1, 2].map(j => c(j, 30, '−', 'gone')).join('') + won(7) + at(84, Y, 4) + at(150, Y, '−') + at(216, Y, '(−3)', 't2') + at(290, Y, '=') + say(84, Y + 28, 'a', 'v') + say(216, Y + 28, 'b', 'v t2')
          + G('style="transform:translate(250px,0)"', at(84, Y, 4) + at(126, Y, '+', 't1') + at(168, Y, 3, 't1') + say(84, Y + 28, 'a', 'v') + say(168, Y + 28, 'b', 'v t1'))), 'Lost points above won points'); },
    beats: [
      { q: `You won ${c1('7')} points and lost ${c2('3')}, so your score is 4. The judge takes away one lost point. What happens to your score?`, pick: ['It goes down', 'It stays 4', 'It goes up'], a: 2, goal: { p: [1, 0, 0] },
        no: { 0: 'Taking away often leaves less. But here it is a lost point that goes away. Do you want to have lost points?', 1: 'Each lost point pulls your score down by 1. What if there is one lost point less?' },
        yes: 'Now it is 7 won and 2 lost, so the score is 5. Taking away a lost point adds 1 to the score.' },
      { q: 'Tap the other two lost points to take them away too.', tap: (v, t) => { v.p[+t] = 1; }, ok: v => v.p.every(Boolean), goal: { p: [1, 1, 1] },
        yes: `The judge took away ${c2('3 lost points')}, and the score went from 4 to 7. In math, that is 4 − ${c2('(−3)')} = 7.` },
      { q: 'Change the points. The judge takes away all the lost points. What happens to the score?', start: { w: 7, l: 3 }, slide: [['w', 'Won points', 0, 7, 1], ['l', 'Lost points', 1, 7, 1]], pick: ['It goes down by that many', 'It goes up by that many', 'It stays the same'], a: 1,
        no: { 0: 'Compare the score before with the score now. Did it go down or up?', 2: 'Slide and compare the score before with the score now. Are they ever the same?' },
        yes: `The score always goes up by the number of lost points. Subtracting a negative does the same as ${c1('adding')}. Slide again and see.` },
      { q: 'Use it. What is −2 − (−6)?', pick: ['−8', '4', '−4'], a: 1,
        no: { 0: 'That is −2 − 6. But subtracting −6 does the same as adding 6.', 2: 'The −2 at the front stays as it is. Only − (−6) changes, into + 6.' },
        yes: `− ${c2('(−6)')} becomes ${c1('+ 6')}, and −2 + 6 = 4.` },
    ],
    rule: `${V('a')} − ${c2(`(−${V('b')})`)} = ${V('a')} ${c1(`+ ${V('b')}`)}`, end: 'Why? Taking away lost points makes your score go up, just like winning that many points. To use it, change the two minus signs next to each other into a plus, then add.',
  }),
  ezero: lesson({
    v: { f: 3, n: 0, b: 5 },
    draw: v => { const u = 58, w = 82, L = 4, B = 198, folds = v.f, X0 = L, Y = [44, 90, 136, 182], cols = [4, 2, 2, 1][folds], rows = [2, 2, 1, 1][folds], across = folds !== 1;
      // One piece of the folded sheet, c by r squares, with its left edge at square x and its bottom edge at square y.
      const piece = (x: number, y: number, c: number, r: number) => { const W = c * u, H = r * w, l = X0 + x * u, t = B - y * w - H; let lines = ''; for (let k = 1; k < 6 * r; k++) lines += `M${l + 1} ${px(t + k * w / 6)}h${W - 2}`;
        return [...Array(2 ** folds)].map((_, j, all) => { const o = 3 * (all.length - 1 - j); return box(l + o, t - o, W, H, 'paper'); }).join('') + line(lines, 'thin', 'style="stroke:var(--pen)"'); };
      const turned = v.n ? piece(0, 0, across ? cols / 2 : cols, across ? rows : rows / 2) + G(`class="${across ? 'turnx' : 'turny'}" style="transform-origin:${X0 + cols / 2 * u}px ${B - rows / 2 * w}px"`, across ? piece(cols / 2, 0, cols / 2, rows) : piece(0, rows / 2, cols, rows / 2)) : piece(0, 0, cols, rows);
      let creases = ''; for (let k = 1; k < cols; k++) creases += `M${X0 + k * u} ${B}v${-rows * w}`; if (rows > 1) creases += `M${X0} ${B - w}h${cols * u}`;
      const list = (x: number, b: Html | number, vals: (Html | number)[], a: string) => G(a, vals.map((n, j) => say(x, Y[j], pow(b, 3 - j, n === '' ? '' : ` = ${n}`), 'st ' + (vals.length > 3 && j === 3 ? 't1 ' : ''))).join(''));
      return les(206, G(on(0, 3), tapper('paper', 'Open one fold', turned + line(creases, 'w0 dash')) + [3, 2, 1, 0].map((f, j) => f < folds ? '' : say(264, Y[j], f === 1 ? '1 fold' : f + ' folds', 'st sm') + say(346, Y[j], 2 ** f + (f ? ' layers' : ' layer'), 'st big2', on(0, 1)) + (f ? say(346, Y[j], pow(2, f, ` = ${2 ** f}`), 'st big2', on(2)) : say(346, Y[j], pow(2, 0, ' = ?'), 'st big2', on(2, 2)) + say(346, Y[j], pow(2, 0, ' = 1'), 'st big2 t1', on(3)))).join(''))
        + G(`class="huge" ${on(4, 5)}`, list(112, v.b, [v.b ** 3, v.b ** 2, v.b], '') + say(112, Y[3], pow(v.b, 0, ' = ?'), 'st', on(4, 4)) + say(112, Y[3], pow(v.b, 0, ' = 1'), 'st t1', on(5)) + [0, 1, 2].map(j => line(`M300 ${Y[j] - 4}v32m-6 -7l6 7l6 -7`, 'w2') + say(316, Y[j] + 19, `÷ ${v.b}`, 'st sm t2')).join(''))
        + G(`class="huge" ${on(6, 7)}`, say(230, 80, pow('6 × 37', 0, ' = ?'), '', on(6, 6)) + G(on(7), say(230, 80, pow('6 × 37', 0, ' '), '') + say(230, 130, '= 6 × <tspan class="t1">1</tspan>') + say(230, 180, '= 6')))
        + G(`class="large" ${on(8)}`, box(6, Y[3] - 30, 448, 42, 'k1', 'rx="8"') + list(28, 2, [8, 4, 2, 1], '') + list(172, 5, [125, 25, 5, 1], '') + list(346, '<tspan class="v">x</tspan>', ['', '', '', 1], '')), 'A sheet of paper that was folded in half three times'); },
    beats: [
      { q: 'This paper is folded 3 times. Tap it to open one fold at a time.', tap: v => { v.f--; v.n = 1; }, ok: v => v.f === 0, goal: { f: 0 },
        yes: '8, 4, 2, 1. Every time you open a fold, the number of layers is divided by 2.' },
      { q: `3 folds make ${X(2, 3)} = 8 layers. Now there are 0 folds. So what is ${X(2, 0)}?`, pick: ['0', '1', '2'], a: 1, start: { n: 0 },
        no: { 0: 'Is the paper gone? Count its layers.', 2: 'That is for 1 fold. All the folds are open now.' },
        yes: `A flat sheet is 1 layer. So ${X(2, 0)} = 1.` },
      { q: 'Slide to pick a number. Every step down divides by that number. What is the last row?', slide: [['b', 'Number', 2, 10, 1]], pick: ['Always 0', 'Always 1', 'The number itself'], a: 1,
        no: { 0: 'Look at the row above the last one. The last step divides that number by itself.', 2: 'That is the row above it. Divide by the number once more.' },
        yes: `The last step divides a number by itself, and that is always ${c1('1')}. Slide again and see.` },
      { q: `Use it. What is 6 × ${X(37, 0)}?`, pick: ['0', '6', '222'], a: 1,
        no: { 0: `${X(37, 0)} is not 0. Think of the last row: a number divided by itself.`, 2: `That is 6 × 37. But 37 is ${X(37, 1)}. ${X(37, 0)} is one step below it.` },
        yes: `${X(37, 0)} = ${c1('1')}, so 6 × 1 = 6.` },
    ],
    rule: `${X(V('x'), 0)} = ${c1('1')}`, end: `Why? Every step down divides by ${V('x')}, so the last step is ${V('x')} ÷ ${V('x')} = 1. It works for every number but 0, because you can’t divide by 0. To use it, write 1 in place of any number with a small raised 0.`,
  }),
  eneg: lesson({
    v: { b: 3 },
    draw: v => { const P = 56, u = 50, X0 = 222, Y = (j: number) => 34 + j * P, to = [1, 3, 3, 3, 3];
      // Rows for 2², 2¹, 2⁰, 2⁻¹ and 2⁻². Four of them show at a time, and the list moves up.
      const row = (j: number) => { const y = Y(j), small = j > 2, asked = 2 * (j - 3), d = 2 ** (j - 2);
        return G(on(small ? asked : 0, to[j]), say(134, y + 11, pow(2, j < 3 ? 2 - j : '−' + (j - 2)), 'end') + say(150, y + 9, '=') + (small ? say(188, y + 11, '?', '', on(asked, asked)) + over(188, y, 1, d, 't2', on(asked + 1)) : say(188, y + 11, 4 >> j)) + box(X0, y - 14, 4 * u / 2 ** j, 28, small ? 'k2' : 'k1', 'rx="2" ' + (small ? on(asked + 1) : '')))
          + (j ? G(on(small ? asked : 0, to[j - 1]), line(`M18 ${y - P + 8}v${P - 16}m-6 -7l6 7l6 -7`, 'w0') + say(30, y - P / 2 + 6, '÷ 2', 'st sm')) : ''); };
      // The same list for any number, or for the letter x.
      const table = (b: number | Html, sq: number | Html, top = sq) => { const y = [26, 66, 106, 154, 210];
        return [top, b, 1, b, sq].map((n, j) => say(204, y[j] + 11, pow(b, j < 3 ? 2 - j : '−' + (j - 2)), 'end') + say(222, y[j] + 9, '=') + (j > 2 ? over(260, y[j], 1, n, 't2') : say(244, y[j] + 11, n, 'st'))
          + (j ? line(`M82 ${y[j - 1] + 8}V${y[j] - 8}m-6 -7l6 7l6 -7`, 'w0') + say(94, (y[j - 1] + y[j]) / 2 + 6, `÷ ${b}`, 'st sm') : '')).join(''); }, x = '<tspan class="v">x</tspan>';
      return les(244, G(`class="huge" ${on(0, 3)} ${mv({ 2: `translateY(${-P}px)` })}`, [0, 1, 2, 3, 4].map(row).join('')) + G(`class="huge" ${on(4, 5)}`, table(v.b, v.b ** 2))
        + G(`class="huge" ${on(6, 7)}`, say(230, 111, pow(10, '−2', ' = ?'), '', on(6, 6)) + G(on(7), say(190, 111, pow(10, '−2', ' ='), 'end') + over(222, 100, 1, pow(10, 2), 't2') + say(256, 109, '=') + over(296, 100, 1, 100, 't2')))
        + G(`class="huge" ${on(8)}`, table(x, pow(x, 2), `${x} × ${x}`)), 'A list of powers. Each step down divides by the same number'); },
    beats: [
      { q: `Every step down divides by 2. What is ${X(2, '−1')}?`, pick: ['−2', '0', F(1, 2)], a: 2,
        no: { 0: 'The next step is 1 ÷ 2. Can half of 1 be less than 0?', 1: 'The next step is 1 ÷ 2. Half of the bar is short, but it is still there.' },
        yes: '1 ÷ 2 is one half. The small raised number is called the exponent. It is negative here, but the answer isn’t.' },
      { q: `One more step down. What is ${X(2, '−2')}?`, pick: [F(1, 4), '−4', '−' + F(1, 2)], a: 0,
        no: { 1: 'Divide by 2 again. What is half of a half?', 2: 'Divide by 2 again. A half of a half is still above 0.' },
        yes: `Half of a half is a quarter. And 4 is 2 × 2, or ${X(2, 2)}. So ${X(2, '−2')} is ${c2('1 over')} ${X(2, 2)}.` },
      { q: 'Slide to pick a number. What does the minus in the exponent do?', slide: [['b', 'Number', 2, 6, 1]], pick: ['It makes the answer negative', 'It means “1 over”', 'It makes the answer 0'], a: 1,
        no: { 0: 'Look at the two bottom rows. They are small, but is either of them below 0?', 2: 'The bottom rows get small, but they never reach 0. Compare the top row and the bottom row again.' },
        yes: `The bottom row is always ${c2('1 over')} the number in the top row. Slide again and see.` },
      { q: `Use it. What is ${X(10, '−2')}?`, pick: [F(1, 20), '−100', F(1, 100)], a: 2,
        no: { 0: `20 is 10 × 2. But ${X(10, 2)} is 10 × 10.`, 1: 'The minus means 1 over. It doesn’t make the answer negative.' },
        yes: `${X(10, 2)} is 100, so ${X(10, '−2')} is ${c2(F(1, 100))}.` },
    ],
    rule: `${X(V('x'), `−${V('a')}`)} = ${c2(F(1, X(V('x'), V('a'))))}`, end: `Why? Every step down divides by ${V('x')}. Below ${X(V('x'), 0)} = 1 that gives ${F(1, V('x'))}, then ${F(1, X(V('x'), 2))}. To use it, work out ${X(V('x'), V('a'))} first, then put it under a 1.`,
  }),
  circ: lesson({
    v: { x: 0, n: 0, d: 10 },
    draw: v => { const d = v.d, r = 5 * d, X0 = 66, B = 127, C = B - r - 1, L = 2 * Math.PI * r, E = X0 + L, P = B + 11, H = 30, all = `M${X0 - r} ${C}H${X0 + r}`, it = (s: string) => `<tspan class="v">${s}</tspan>`;
      const wheel = `<circle cx="${X0}" cy="${C}" r="${r}" class="k2"/>` + line(`M${X0} ${C}V${C + r}`, 'w2', `${on(0, 1)} style="transform-origin:${X0}px ${C}px;transform:rotate(${px(360 * v.x)}deg)"`)
        + line(all, 'w1', on(2, 5)) + line(all, 'w1', on(7)) + line(`M${X0} ${C}h${r}`, 'w0', on(6, 6)) + line(`M${X0} ${C}v${-r}`, 'w0', on(8)) + say(X0, C + 23, it('d'), 't1', on(8)) + say(X0 + 13, C - 18, it('r'), '', on(8));
      const name = (s: string, k: string, from: number, to: number) => say(X0 + r + 14, C + 7, s, 'st big2 ' + k, on(from, to)), inBox = (j: number, s: Html | number, from: number, to?: number) => say(X0 + (2 * j + 1) * r, P + 22, s, 't1', on(from, to)), under = (s: Html, k: string, from: number, to?: number) => say(Math.max(150, (X0 + E) / 2), P + H + 30, s, 'big2 ' + k, on(from, to));
      return les(206, line(`M${X0} ${B}H${px(X0 + L * v.x)}`, 'w2', on(0, 0)) + line(`M${X0} ${B}H${px(E)}`, 'w2', on(1)) + tapper('wheel', 'Lay the diameter along the line', wheel, `${drag('x', L, 0)} style="transform:translateX(${px(L * v.x)}px)"`)
        + name('diameter', 't1', 2, 3) + name(`diameter = ${d}`, 't1', 4, 5) + name(`radius = ${d / 2}`, '', 6, 6) + name(`diameter = ${d}`, 't1', 7, 7)
        + [0, 1, 2].slice(0, v.n).map(j => box(X0 + j * 2 * r, P, 2 * r, H, 'k1') + inBox(j, 'diameter', 0, 3) + inBox(j, d, 4, 5) + inBox(j, d, 7, 7) + inBox(j, it('d'), 8)).join('') + box(X0 + 6 * r, P, L - 6 * r, H, 'k1', on(3))
        + under('about 3.14 diameters', '', 3, 3) + under('about 3.14 diameters', '', 5, 5) + under(`π × ${d} = ${d}π`, '', 7, 7) + under(`${it('C')} = π × ${it('d')}`, 't2', 8), 'A wheel on the ground'); },
    beats: [
      { q: 'Roll the wheel once all the way around.', slide: [['x', 'Roll the wheel', 0, 1, .01]], ok: v => v.x > .97, goal: { x: 1 },
        yes: 'The orange line is as long as the edge of the wheel. This length is called the circumference.' },
      { q: 'The diameter goes straight across the wheel. How many fit on the orange line? Tap the wheel to check.', start: { x: 0 }, tap: v => { v.n++; }, ok: v => v.n === 3, goal: { n: 3 },
        yes: 'There are 3, and a bit more. It is about 3.14 diameters.' },
      { q: 'Make the wheel bigger or smaller. How many diameters fit along its edge now?', slide: [['d', 'Diameter', 4, 12, 1]], pick: ['More for a big wheel', 'Always 3 and a bit', 'More for a small wheel'], a: 1,
        no: { 0: 'A big wheel has a longer edge. But its diameter is longer too. Slide and count the blue boxes.', 2: 'A small wheel has a short diameter. But its edge is shorter too. Slide and count the blue boxes.' },
        yes: 'A bigger wheel is the same wheel zoomed in. So every circle is about 3.14 diameters around. This number is called π, said “pie”.' },
      { q: 'The radius of this wheel is 6. How long is the orange line?', start: { d: 12 }, pick: ['6 × π', '12 × π', '36 × π'], a: 1,
        no: { 0: 'π counts diameters, and 6 is the radius. The diameter goes all the way across.', 2: 'That is 6 × 6 × π. The line is π diameters long. How long is one diameter?' },
        yes: 'The diameter is 2 × 6 = 12. So the line is π × 12, written 12π. That is about 37.7.' },
    ],
    rule: `${c2(V('C'))} = 2π${V('r')}, or π${c1(V('d'))}`, end: `Why? π diameters fit around every circle. If you know the diameter, multiply it by π. If you know the radius, double it first.`,
  }),
  atrap: lesson({
    v: { x: 0, a: 6 },
    draw: v => { const u = 21, L = 14, T = 34, B = T + 4 * u, off = 78, H = L + u, a = v.a, mid = (p: number, q: number) => L + (p + q) / 2 * u, b = (n: number) => `<tspan class="v">b</tspan><tspan dy="5" style="font-size:.7em">${n}</tspan>`;
      const both = (x: number, y: number, asked: Html | number, rule: Html, k: string) => say(x, y, asked, k, on(0, 7)) + say(x, y, rule, k, on(8)), sum = (s: Html | number, at: string) => say(mid(0, 10 + a), B + 61, s, '', at);
      return les(188, shape([[L, B], [L + 10 * u, B], [L + (1 + a) * u, T], [H, T]], 'k1') + line(`M${H} ${T}V${B}`, 'w0 dash') + both(H + 14, (T + B) / 2 + 7, 4, '<tspan class="v">h</tspan>', '') + both(mid(1, 1 + a), T - 10, 'top ' + a, 'top ' + b(1), 't1') + both(mid(0, 10), B + 25, 'bottom 10', 'bottom ' + b(2), 't2')
        + G(`${drag('x', -off, 0)} style="transform:translateX(${px((1 - v.x) * off)}px)"`, shape([[L + (1 + a) * u, T], [L + (11 + a) * u, T], [L + (10 + a) * u, B], [L + 10 * u, B]], 'k0') + both(mid(1 + a, 11 + a), T - 10, 10, b(2), 't2') + both(mid(10, 10 + a), B + 25, a, b(1), 't1'))
        + G(on(3), line(`M${L} ${B}H${L + 10 * u}`, 'w2') + line(`M${L + 10 * u} ${B}H${L + (10 + a) * u}`, 'w1') + line(`M${L} ${B + 34}v7H${L + (10 + a) * u}v-7`, 'thin2')) + sum(16, on(3, 5)) + sum('?', on(6, 6)) + sum(`<tspan class="t2">10</tspan> + <tspan class="t1">${a}</tspan> = ${10 + a}`, on(7, 7)) + sum('<tspan class="t1">top</tspan> + <tspan class="t2">bottom</tspan>', on(8)), 'Two trapezoids of the same size, one of them upside down'); },
    beats: [
      { q: 'The gray shape is the blue trapezoid upside down. Slide it until the two fit together.', slide: [['x', 'Move the gray one', 0, 1, .01]], ok: v => v.x > .95, goal: { x: 1 },
        yes: 'Together they make a parallelogram. You know its area: base × height.' },
      { q: 'How long is the bottom of the whole parallelogram?', pick: ['10', '16', '20'], a: 1,
        no: { 0: 'That is only the blue one. The gray one has a side at the bottom too.', 2: 'The gray one is upside down. Which of its sides is at the bottom?' },
        yes: `Along the bottom, blue is ${c2('10')} and gray is ${c1('6')}. 10 + 6 = 16.` },
      { q: 'The parallelogram is 16 long and 4 tall. What is the area of the blue trapezoid?', pick: ['64', '20', '32'], a: 2,
        no: { 0: 'That is the blue one and the gray one together. You want only the blue one.', 1: 'That adds 16 and 4. Multiply them, then think about how much of it is blue.' },
        yes: 'Both together are 16 × 4 = 64. The blue one is half of that, 32.' },
      { q: 'Slide to change the top side. How long is the bottom of the two together, every time?', slide: [['a', 'Top side', 2, 9, 1]], pick: ['2 × top', 'top + bottom', '2 × bottom'], a: 1,
        no: { 0: 'Only the gray one has its top side down there. Which side of the blue one is at the bottom?', 2: 'The gray one is upside down. Which of its sides is at the bottom?' },
        yes: `It is always ${c1('top')} + ${c2('bottom')}, because the gray one is upside down. Multiply that by the height and take half, as you did before. Slide again and see.` },
    ],
    rule: `${V('A')} = ${F(1, 2)} × (${c1(`${V('b')}<sub>1</sub>`)} + ${c2(`${V('b')}<sub>2</sub>`)}) × ${V('h')}`, end: `Why? Two copies of the trapezoid make a parallelogram. It is as long as the top ${c1(`${V('b')}<sub>1</sub>`)} plus the bottom ${c2(`${V('b')}<sub>2</sub>`)}, and ${V('h')} tall. One trapezoid is half of it.`,
  }),
};
