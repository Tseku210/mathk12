// Figures that a student reads a problem from. The numbers are on the figure, and a screen reader hears the same ones.
// They are drawn in proportion, but a very long or flat shape is made less so, to leave room for its numbers.
import { G, arc, box, each, line, nline, polar, px, range, say, shape } from './draw';
import type { Point } from './draw';
import type { Html } from './types';

/** A length or an angle. [8, '?'] draws it 8 long and writes ? on it. The label is plain text, or a variable such as <i>x</i>. */
export type Size = number | [size: number, label: Html];
const size = (s: Size) => Array.isArray(s) ? s[0] : s;
const label = (s: Size) => Array.isArray(s) ? s[1] : `${s}`.replace('-', '−');

/** A label can have <i>x</i> in it. In a picture that is a tspan. */
export const letters = (s: Html) => s.replace(/<i>(.*?)<\/i>/g, '<tspan class="v">$1</tspan>');
const put = (x: number, y: number, s: Html, k = '') => say(x, y, letters(s), `${k} ${s === '?' ? 't2' : ''}`);
export const heard = (s: Html) => s === '?' ? 'unknown' : s.replace(/<[^>]+>/g, '');
/** words: what the figure is. parts: the name of each number on it. */
const figure = (h: number, words: string, parts: Record<string, Size | undefined>, s: Html) =>
  `<svg class="les wk" viewBox="0 0 320 ${h}" role="img" aria-label="${words}. ${Object.entries(parts).flatMap(([name, part]) => part === undefined ? [] : `${name}: ${heard(label(part))}.`).join(' ')}">${s}</svg>`;

/** Fits a shape in a box, and keeps it from getting too long or too flat. */
function fit(w: number, h: number, most = 200, tall = 130): [number, number] {
  const flat = Math.min(3, Math.max(.6, w / h)), W = Math.min(most, tall * flat);
  return [W, W / flat];
}
/** The small square of a right angle at (x, y). It opens to the right and up, unless turned. */
const square = (x: number, y: number, dx = 11, dy = -11) => line(`M${px(x + dx)} ${px(y)}v${dy}h${-dx}`, 'w0');

export function rectangle(w: Size, h: Size, inside?: Html) {
  const [W, H] = fit(size(w), size(h)), x = 160 - W / 2;
  return figure(H + 44, 'A rectangle', { 'Bottom': w, 'Side': h, ...inside && { 'Inside': [0, inside] } }, box(x, 8, W, H, 'k1') + put(160, H + 32, label(w)) + say(x + W + 12, H / 2 + 14, letters(label(h)), `st ${label(h) === '?' ? 't2' : ''}`) + (inside ? put(160, H / 2 + 15, inside) : ''));
}

/** left and right: the slanted sides. */
export function triangle(base: Size, height: Size, { left, right }: { left?: Size; right?: Size } = {}) {
  const [W, H] = fit(size(base), size(height)), x = 160 - W / 2, top = x + W * .36, y = H + 12;
  return figure(H + 46, 'A triangle', { 'Base': base, 'Height, straight up': height, 'Left side': left, 'Right side': right },
    shape([[x, y], [x + W, y], [top, 12]], 'k1') + line(`M${px(top)} 12V${px(y)}`, 'w2 dash') + square(top, y) + put(160, y + 25, label(base)) + say(top + 8, y - H * .3, letters(label(height)), 'st')
    + (left === undefined ? '' : say((x + top) / 2 - 10, 12 + H / 2, letters(label(left)), 'end')) + (right === undefined ? '' : say((x + W + top) / 2 + 12, 12 + H / 2, letters(label(right)), 'st')));
}

/** A triangle with a right angle. c: the longest side. */
export function rightTriangle(a: Size, b: Size, c: Size) {
  const [W, H] = fit(size(a), size(b)), x = 160 - W / 2, y = H + 12;
  return figure(H + 46, 'A right triangle', { 'Bottom': a, 'Side that goes straight up': b, 'Longest side': c },
    shape([[x, y], [x + W, y], [x, 12]], 'k1') + square(x, y) + put(160, y + 25, label(a)) + say(x - 10, y - H / 2 + 6, letters(label(b)), `end ${label(b) === '?' ? 't2' : ''}`) + say(160 + 12, y - H / 2 - 4, letters(label(c)), `st ${label(c) === '?' ? 't2' : ''}`));
}

/** slant: the side that leans. */
export function parallelogram(base: Size, height: Size, slant?: Size) {
  const [W, H] = fit(size(base), size(height), 170, 110), lean = slant === undefined ? H * .5 : Math.min(H * .9, Math.max(H * .3, H / size(height) * Math.sqrt(Math.max(0, size(slant) ** 2 - size(height) ** 2)))), x = 160 - (W + lean) / 2, y = H + 12, foot = x + lean;
  return figure(H + 46, 'A parallelogram', { 'Base': base, 'Height, straight up': height, 'Slanted side': slant },
    shape([[x, y], [x + W, y], [x + W + lean, 12], [foot, 12]], 'k1') + line(`M${px(foot)} 12V${px(y)}`, 'w2 dash') + square(foot, y) + put(x + W / 2, y + 25, label(base)) + say(foot + 8, y - H * .4, letters(label(height)), 'st')
    + (slant === undefined ? '' : say(x + W + lean / 2 + 12, y - H / 2 + 12, letters(label(slant)), 'st')));
}

export function trapezoid(top: Size, bottom: Size, height: Size) {
  const [W, H] = fit(Math.max(size(top), size(bottom)), size(height), 210, 110), u = W / Math.max(size(top), size(bottom)), t = Math.max(34, u * size(top)), b = Math.max(34, u * size(bottom)), x = 160 - W / 2, l = x + (W - t) * .4, m = x + (W - b) * .4, y = H + 30, foot = Math.max(l, m) + 4;
  return figure(H + 64, 'A trapezoid', { 'Top': top, 'Bottom': bottom, 'Height, straight up': height },
    shape([[m, y], [m + b, y], [l + t, 30], [l, 30]], 'k1') + line(`M${px(foot)} 30V${px(y)}`, 'w2 dash') + square(foot, y) + put(l + t / 2, 21, label(top)) + put(m + b / 2, y + 25, label(bottom)) + say(foot + 8, y - H * .45, letters(label(height)), 'st'));
}

/** across: labels the whole width instead of the radius. */
export const circle = (s: Size, across = false) => figure(156, 'A circle', { [across ? 'Diameter, all the way across' : 'Radius, from the middle to the edge']: s },
  `<circle cx="160" cy="78" r="70" class="k1"/>` + line(`M${across ? 90 : 160} 78H230`, 'w2') + `<circle cx="160" cy="78" r="4" class="ink"/>` + put(across ? 160 : 195, 68, label(s)));

/** A box: how wide, how deep and how high. */
export function solidBox(w: Size, d: Size, h: Size) {
  const most = Math.max(size(w), size(d), size(h)), at = (s: Size, k: number) => Math.max(34, k * size(s) / most), W = at(w, 130), H = at(h, 110), D = at(d, 64), x = 160 - (W + D) / 2, y = D * .7 + 10;
  return figure(y + H + 34, 'A box', { 'Width': w, 'Depth': d, 'Height': h },
    box(x, y, W, H, 'k1') + shape([[x, y], [x + D, y - D * .7], [x + W + D, y - D * .7], [x + W, y]], 'k0') + shape([[x + W, y], [x + W + D, y - D * .7], [x + W + D, y - D * .7 + H], [x + W, y + H]], 'k2')
    + put(x + W / 2, y + H + 25, label(w)) + say(x + W + D / 2 + 8, y + H - D * .35 + 18, letters(label(d)), 'st') + say(x - 10, y + H / 2 + 6, letters(label(h)), 'end'));
}

const rim = (x: number, y: number, r: number, k = 'k1') => `<ellipse cx="${px(x)}" cy="${px(y)}" rx="${px(r)}" ry="${px(r * .3)}" class="${k}"/>`;
const round = (r: Size, h: Size): [number, number] => { const [W, H] = fit(2 * size(r), size(h), 150, 120); return [W / 2, H]; };

export function cylinder(r: Size, h: Size, across = false) {
  const [R, H] = round(across ? [size(r) / 2, ''] : r, h), top = R * .3 + 26, y = top + H;
  return figure(y + R * .3 + 10, 'A cylinder', { [across ? 'Diameter of the top' : 'Radius of the top']: r, 'Height': h },
    line(`M${px(160 - R)} ${px(top)}V${px(y)}A${px(R)} ${px(R * .3)} 0 0 0 ${px(160 + R)} ${px(y)}V${px(top)}`, 'k1') + rim(160, top, R, 'k0') + line(`M${px(across ? 160 - R : 160)} ${px(top)}H${px(160 + R)}`, 'w2') + put(across ? 160 : 160 + R / 2, top - R * .3 - 7, label(r)) + say(172 + R, top + H / 2 + 6, letters(label(h)), 'st'));
}

/** slant: the side, from the tip to the edge. */
export function cone(r: Size, h: Size, slant?: Size) {
  const [R, H] = round(r, h), y = 12 + H;
  return figure(y + R * .3 + 34, 'A cone', { 'Radius of the bottom': r, 'Height, straight up': h, 'Slanted side': slant },
    line(`M${px(160 - R)} ${px(y)}L160 12L${px(160 + R)} ${px(y)}A${px(R)} ${px(R * .3)} 0 0 1 ${px(160 - R)} ${px(y)}Z`, 'k1') + line(`M${px(160 - R)} ${px(y)}A${px(R)} ${px(R * .3)} 0 0 1 ${px(160 + R)} ${px(y)}`, 'w0 dash') + line(`M160 12V${px(y)}`, 'w2 dash') + line(`M160 ${px(y)}H${px(160 + R)}`, 'w2')
    + put(160 + R / 2, y + R * .3 + 23, label(r)) + say(153, 12 + H * .62, letters(label(h)), 'end') + (slant === undefined ? '' : say(172 + R / 2, 12 + H / 2, letters(label(slant)), 'st')));
}

export const ball = (r: Size, across = false) => figure(156, 'A ball', { [across ? 'Diameter, all the way across' : 'Radius, from the middle to the edge']: r },
  `<circle cx="160" cy="78" r="70" class="k1"/>` + line('M90 78A70 18 0 0 0 230 78', 'w0') + line('M90 78A70 18 0 0 1 230 78', 'w0 dash') + line(`M${across ? 90 : 160} 78H230`, 'w2') + `<circle cx="160" cy="78" r="4" class="ink"/>` + put(across ? 160 : 195, 53, label(r)));

/** A pyramid with a square bottom. */
export function pyramid(side: Size, h: Size) {
  const [W, H] = fit(size(side) * 1.3, size(h), 170, 120), x = 160 - W / 2, y = 12 + H, d = W * .24, tip: Point = [160, 12], front: Point[] = [[x, y + d / 2], [x + W * .7, y + d / 2], [x + W, y - d / 2]];
  return figure(y + d / 2 + 34, 'A pyramid with a square bottom', { 'Side of the bottom': side, 'Height, straight up': h },
    shape([tip, front[0], front[1]], 'k1') + shape([tip, front[1], front[2]], 'k2') + line(`M160 12V${px(y)}`, 'w2 dash') + put(x + W * .35, y + d / 2 + 25, label(side)) + say(153, 12 + H * .66, letters(label(h)), 'end'));
}

/** Rays from one point. Each angle starts where the one before it ends, and has its label in it. */
function rays(x: number, y: number, from: number, angles: Size[], r: number, right = false) {
  let at = from;
  return line(`M${polar(x, y, r, at).map(px).join(' ')}L${x} ${y}`, 'w0') + angles.map((a, i) => {
    const start = at; at += size(a);
    const [lx, ly] = polar(x, y, size(a) < 40 ? 92 : 62, start + size(a) / 2), small = right && size(a) === 90;
    return line(`M${x} ${y}L${polar(x, y, r, at).map(px).join(' ')}`, 'w0') + (small ? '' : arc(x, y, i % 2 ? 40 : 34, start, at, i % 2 ? 'w2' : 'w1')) + put(lx, ly + 7, label(a));
  }).join('');
}
const angleParts = (angles: Size[]) => Object.fromEntries(angles.map((a, i) => [`Angle ${i + 1}`, a]));

/** Angles that make a straight line together. The first one is on the right. */
export const onLine = (...angles: Size[]) => figure(166, 'Angles on a straight line', angleParts(angles), rays(160, 146, 0, angles, 136));
/** Angles that make a square corner together. */
export const inCorner = (...angles: Size[]) => figure(176, 'Angles in a square corner', angleParts(angles), G('', rays(100, 158, 0, angles, 146) + square(100, 158, 16, -16)));

/** Two lines that cross. a is the angle on the right, and each label goes in one of the four, starting there and going up. */
export function crossing(a: number, names: [right?: Html, top?: Html, left?: Html, bottom?: Html]) {
  const ends = (d: number) => `M${polar(160, 84, 140, d).map(px).join(' ')}L${polar(160, 84, 140, d + 180).map(px).join(' ')}`, mid = [0, 90, 180, 270], sizes = [a, 180 - a, a, 180 - a], starts = [-a / 2, a / 2, 180 - a / 2, 180 + a / 2];
  return figure(168, 'Two lines that cross', Object.fromEntries(['Right angle', 'Top angle', 'Left angle', 'Bottom angle'].map((w, i) => [w.replace(' angle', ''), names[i] === undefined ? undefined : [0, names[i]] as Size])),
    line(ends(a / 2), 'w0') + line(ends(-a / 2), 'w0') + names.map((n, i) => n === undefined ? '' : arc(160, 84, 28, starts[i], starts[i] + sizes[i], i % 2 ? 'w2' : 'w1') + (([x, y]) => put(x, y + 7, n))(polar(160, 84, sizes[i] < 50 ? 74 : 54, mid[i]))).join(''));
}

/** A triangle with its angles in it. a is on the left, b on the right and c at the top. outside: the angle next to b, on the line that goes on. */
export function angles(a: Size, b: Size, c: Size, outside?: Size) {
  const tan = (s: Size) => Math.tan(size(s) * Math.PI / 180), ratio = tan(a) * tan(b) / (tan(a) + tan(b)), wide = outside === undefined ? 250 : 190, H = Math.min(150, Math.max(70, wide * ratio)), W = H / ratio, x = outside === undefined ? 160 - W / 2 : Math.max(16, 130 - W / 2), y = H + 14, top: Point = [x + H / tan(a), 14];
  const mark = (px0: number, py: number, from: number, s: Size, k: string) => { const [lx, ly] = polar(px0, py, size(s) < 45 ? 54 : 42, from + size(s) / 2); return arc(px0, py, 24, from, from + size(s), k) + put(lx, ly + 6, label(s), 'sm'); };
  return figure(H + 28, 'A triangle with its angles', { 'Left': a, 'Right': b, 'Top': c, 'Outside, next to the right one': outside },
    shape([[x, y], [x + W, y], top], 'k0') + mark(x, y, 0, a, 'w1') + mark(x + W, y, 180 - size(b), b, 'w1') + mark(top[0], top[1], 180 + size(a), c, 'w1') + (outside === undefined ? '' : line(`M${px(x + W)} ${y}H312`, 'w0') + mark(x + W, y, 0, outside, 'w2')));
}

/** A line that crosses two parallel lines. a: how it leans. names: the labels, by place. Places 1 to 4 are at the upper line: right above, left above, left below, right below. 5 to 8 are the same at the lower one. */
export function parallels(a: number, names: Partial<Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, Html>>) {
  const lean = 40 / Math.tan(a * Math.PI / 180), points: Point[] = [[160 + lean, 56], [160 - lean, 136]], [dx, dy] = polar(0, 0, 60, a), places = ['right above', 'left above', 'left below', 'right below'];
  const spots = Object.entries(names).map(([n, s]) => { const k = Number(n) - 1, start = [0, a, 180, 180 + a][k % 4], wide = k % 2 ? 180 - a : a; return { k, s, start, wide }; });
  return figure(192, 'Two parallel lines and a line that crosses them', Object.fromEntries(spots.map(({ k, s }) => [`${k < 4 ? 'Upper' : 'Lower'} line, ${places[k % 4]}`, [0, s] as Size])),
    line('M20 56H300M20 136H300', 'w0') + line('M262 51l8 5l-8 5M262 131l8 5l-8 5', 'w0') + line(`M${px(points[0][0] + dx)} ${px(points[0][1] + dy)}L${px(points[1][0] - dx)} ${px(points[1][1] - dy)}`, 'w0')
    + spots.map(({ k, s, start, wide }) => { const [x, y] = points[k < 4 ? 0 : 1], [lx, ly] = polar(x, y, wide < 50 ? 56 : 42, start + wide / 2); return arc(x, y, 20, start, start + wide, k < 4 ? 'w1' : 'w2') + put(lx, ly + 6, s, 'sm'); }).join(''));
}

/** Two triangles of the same shape. Each gets its bottom and its right side. */
export function twoTriangles(small: [Size, Size], big: [Size, Size]) {
  const k = Math.min(1, Math.max(.45, size(small[0]) / size(big[0]))), W = 150, H = 110, draw = (x: number, u: number, [a, b]: [Size, Size]) => { const y = H + 14; return shape([[x, y], [x + W * u, y], [x + W * u * .3, y - H * u]], u < 1 ? 'k2' : 'k1') + put(x + W * u / 2, y + 24, label(a)) + say(x + W * u * .65 + 10, y - H * u / 2 - 2, letters(label(b)), `st ${label(b) === '?' ? 't2' : ''}`); };
  return figure(H + 48, 'Two triangles of the same shape', { 'Bottom of the small one': small[0], 'Right side of the small one': small[1], 'Bottom of the big one': big[0], 'Right side of the big one': big[1] }, draw(10, k, small) + draw(150, 1, big));
}

/** The coordinate plane. lines: [slope, where it crosses the y-axis]. points: with a label, if they need one. The numbers go from -n to n. */
export function plane(n: number, { lines = [], points = [], curve }: { lines?: [m: number, b: number][]; points?: [x: number, y: number, label?: Html][]; curve?: (x: number) => number } = {}, words = '') {
  const u = 116 / n, X = (x: number) => px(160 + u * x), Y = (y: number) => px(130 - u * y), every = n > 6 ? 2 : 1, edge = n + .4;
  const cut = ([m, b]: [number, number]) => { const ends = m ? [-edge, edge, (-edge - b) / m, (edge - b) / m].filter(x => Math.abs(x) <= edge + 1e-6 && Math.abs(m * x + b) <= edge + 1e-6).sort((p, q) => p - q) : [-edge, edge]; return line(`M${X(ends[0])} ${Y(m * ends[0] + b)}L${X(ends[ends.length - 1])} ${Y(m * ends[ends.length - 1] + b)}`, 'w1'); };
  const bend = (f: (x: number) => number) => { let pen = false; return line(range(161).map(k => { const x = -edge + 2 * edge * k / 160, y = f(x), on = Math.abs(y) <= edge, d = on ? `${pen ? 'L' : 'M'}${X(x)} ${Y(y)}` : ''; pen = on; return d; }).join(''), 'w1'); };
  const heardPoints = points.map(([x, y, s]) => `${s && !s.includes('(') ? `${heard(s)} at ` : 'A point at '}(${x}, ${y})`).join('. '), heardLines = lines.map(([m, b]) => `A line through (0, ${+b.toFixed(2)}) and (1, ${+(m + b).toFixed(2)})`).join('. ');
  return `<svg class="les wk" viewBox="0 0 320 262" role="img" aria-label="${[words || 'A coordinate plane', heardLines, heardPoints].filter(Boolean).join('. ')}.">`
    + line(each(2 * n + 1, i => `M${X(i - n)} ${Y(n)}V${Y(-n)}M${X(-n)} ${Y(i - n)}H${X(n)}`), 'thin') + line(`M${X(-edge)} ${Y(0)}H${X(edge)}M${X(0)} ${Y(edge)}V${Y(-edge)}`, 'w0')
    + range(2 * n + 1).map(i => i - n).filter(k => k && k % every === 0).map(k => { const s = `<tspan class="tiny">${k < 0 ? `−${-k}` : k}</tspan>`; return say(X(k), Y(0) + 15, s, 'mute halo') + say(X(0) - 5, Y(k) + 5, s, 'mute halo end'); }).join('')
    + lines.map(cut).join('') + (curve ? bend(curve) : '') + points.map(([x, y, s]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="5.5" class="dot2"/>` + (s ? say(X(x) + (x > n / 2 ? -9 : 9), Y(y) - 9, letters(s), `halo ${x > n / 2 ? 'end' : 'st'}`) : '')).join('') + '</svg>';
}

/** A number line with marks on it. dots: filled, or open for a number that is not in it. */
export function numberLine(from: number, to: number, points: [at: number, label?: Html][], { every = 1, names = (_: number): boolean => true } = {}) {
  const at = (n: number) => px(22 + 276 * (n - from) / (to - from)), ticks = range(Math.round((to - from) / every) + 1).map(i => +(from + i * every).toFixed(4)), text = (n: number) => `${n}`.replace('-', '−');
  return `<svg class="les wk" viewBox="0 0 320 86" role="img" aria-label="A number line from ${text(from)} to ${text(to)}, with a mark every ${every}. ${points.map(([n, s]) => `${s ? heard(s) : 'A dot'} is ${ticks.includes(n) ? `on mark ${ticks.indexOf(n) + 1}, counted from the left` : 'between two marks'}.`).join(' ')}">`
    + line('M6 46H314', 'w0') + ticks.map(n => line(`M${at(n)} 40v12`, 'w0') + (names(n) ? say(at(n), 74, text(n), 'sm') : '')).join('') + points.map(([n, s]) => `<circle cx="${at(n)}" cy="46" r="7" class="dot1"/>` + (s ? put(at(n), 28, s) : '')).join('') + '</svg>';
}

/** An inequality on a number line: a circle at n, open when n is not in it, and an arrow to one side. */
export function halfLine(from: number, to: number, n: number, open: boolean, right?: boolean) {
  const { at, draw } = nline(from, to, 46, { show: k => k === n || k === 0 || k === from || k === to });
  return `<svg class="les wk" viewBox="0 0 320 86" role="img" aria-label="A number line with ${open ? 'an open' : 'a filled'} circle at ${`${n}`.replace('-', '−')}${right === undefined ? '' : ` and an arrow to the ${right ? 'right' : 'left'}`}.">${draw}`
    + (right === undefined ? '' : line(right ? `M${at(n)} 46H308m-9 -7l9 7l-9 7` : `M${at(n)} 46H12m9 -7l-9 7l9 7`, 'w1 w9')) + `<circle cx="${at(n)}" cy="46" r="8" class="${open ? 'open' : 'dot1'}"/></svg>`;
}

/** A bar cut into equal parts, with some of them filled. */
export const parts = (n: number, filled: number) => figure(64, `A bar cut into ${n} equal parts, ${filled} of them filled`, {}, each(n, i => box(20 + 280 * i / n, 8, 280 / n, 46, i < filled ? 'k1 hi' : 'k0')));

/** Bars of different lengths, with a name in front of each. */
export function bars(rows: [name: string, length: number, label?: Html][]) {
  const most = Math.max(...rows.map(r => r[1]));
  return figure(rows.length * 42 + 6, 'Bars', Object.fromEntries(rows.map(([name, n, s]) => [name, [n, s ?? `${n}`] as Size])), rows.map(([name, n, s], i) => say(70, 32 + 42 * i, name, 'sm end') + box(80, 10 + 42 * i, 200 * n / most, 32, i % 2 ? 'k2' : 'k1') + say(88 + 200 * n / most, 32 + 42 * i, letters(s ?? `${n}`), 'st')).join(''));
}
