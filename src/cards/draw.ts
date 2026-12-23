// The pieces that pictures are drawn with. pictures.css has their colors: 1 is blue, 2 is orange and 0 is gray.
import type { Html } from './types';

export type Point = [x: number, y: number];
export const px = (n: number) => +n.toFixed(2);

/** Visible from one time to another. types.ts says what the times are. */
export const on = (from: number, to = 99) => `data-on="${from},${to}"`;
/** { time: CSS transform }. Each one stays until the next. */
export const mv = (at: Record<number, string>) => `data-mv='${JSON.stringify(at)}'`;

export const G = (a: string, s: Html) => `<g ${a}>${s}</g>`;
export const box = (x: number, y: number, w: number, h: number, k: string, a = '') => `<rect x="${px(x)}" y="${px(y)}" width="${px(w)}" height="${px(h)}" class="${k}" ${a}/>`;
export const shape = (ps: Point[], k: string, a = '') => `<path d="M${ps.map(p => p.map(px).join(' ')).join('L')}Z" class="${k}" ${a}/>`;
export const line = (d: string, k: string, a = '') => `<path d="${d}" class="${k}" ${a}/>`;
export const arrow = (x: number, y: number, w: number, a = '') => line(`M${px(x)} ${y}h${w}m-7 -5l7 5l-7 5`, 'w0', a);
export const say = (x: number, y: number, s: Html | number, k = '', a = '') => `<text x="${px(x)}" y="${px(y)}" class="${k}" ${a}>${s}</text>`;
/** A fraction. y is where its line is. */
export const over = (x: number, y: number, n: Html | number, d: Html | number, k = '', a = '') => G(a, say(x, y - 6, n, 'big2 ' + k) + line(`M${px(x - 15)} ${y}h30`, 'w0') + say(x, y + 21, d, 'big2 ' + k));
// A power, and what follows it on the line. The exponent is bigger than the ready-made characters, so that a minus in it is easy to see.
export const pow = (base: Html | number, e: Html | number, rest = '') => `${base}<tspan dy="-.5em" style="font-size:.72em">${e}</tspan>${rest && `<tspan dy=".36em">${rest}</tspan>`}`;

export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const each = (n: number, s: (i: number) => Html) => range(n).map(s).join('');
export const dot = (x: number, y: number, k = 'dot1', r = 8, a = '') => `<circle cx="${px(x)}" cy="${px(y)}" r="${r}" class="${k}" ${a}/>`;
/** n dots in rows of `per`. (x, y) is the middle of the first one. */
export const dots = (n: number, per: number, x: number, y: number, k: string | ((i: number) => string) = 'dot1', gap = 24, r = 8) => each(n, i => dot(x + gap * (i % per), y + gap * Math.floor(i / per), typeof k === 'string' ? k : k(i), r));
/** Crosses something out. */
export const cross = (x: number, y: number, r = 11, a = '') => line(`M${px(x - r)} ${px(y - r)}l${2 * r} ${2 * r}m0 ${-2 * r}l${-2 * r} ${2 * r}`, 'cross', a);
export const slash = (x: number, y: number, r = 17, a = '') => line(`M${px(x - r)} ${px(y + r)}l${2 * r} ${-2 * r}`, 'cross', a);
/** A box cut into squares. */
export const grid = (x: number, y: number, cols: number, rows: number, u: number, k = 'k1', a = '') => G(a, box(x, y, cols * u, rows * u, k) + line(each(cols - 1, i => `M${px(x + u * (i + 1))} ${px(y)}v${px(rows * u)}`) + each(rows - 1, i => `M${px(x)} ${px(y + u * (i + 1))}h${px(cols * u)}`), 'thin'));
/** A bar cut into n equal parts, with some of them filled. */
export const bar = (y: number, n: number, filled = 0, { x = 20, w = 280, h = 46, k = 'k1', a = '' } = {}) => G(a, each(n, i => box(x + i * w / n, y, w / n, h, i < filled ? k : 'k0')));
/** A number line. at(n) is where n sits on it. show: which numbers it names. */
export function nline(from: number, to: number, y: number, { x = 24, w = 272, every = 1, show = (_: number): boolean => true } = {}) {
  const at = (n: number) => px(x + w * (n - from) / (to - from)), ticks = range((to - from) / every + 1).map(i => from + i * every);
  return { at, draw: line(`M${x - 14} ${y}h${w + 28}`, 'w0') + ticks.map(n => line(`M${at(n)} ${y - 5}v10`, 'w0') + (show(n) ? say(at(n), y + 25, n < 0 ? `−${-n}` : n, 'sm') : '')).join('') };
}
/** A jump from one place to another, with an arrow at the end. */
export const hop = (x1: number, x2: number, y: number, h: number, k = 'w1', a = '') => { const d = Math.sign(x2 - x1); return line(`M${px(x1)} ${y}Q${px((x1 + x2) / 2)} ${y - 2 * h} ${px(x2)} ${y}m${-9 * d} -3l${9 * d} 3l${d} -10`, k, a); };
/** The point r away from (x, y). The angle is in degrees: 0 is to the right, and 90 is up. */
export const polar = (x: number, y: number, r: number, d: number): Point => [x + r * Math.cos(d * Math.PI / 180), y - r * Math.sin(d * Math.PI / 180)];
/** The part of a circle between two angles. close: draws it as a slice. */
export const arc = (x: number, y: number, r: number, from: number, to: number, k: string, a = '', close = false) => {
  const p = (d: number) => polar(x, y, r, d).map(px).join(' ');
  return line(`${close ? `M${x} ${y}L` : 'M'}${p(from)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 0 ${p(to)}${close ? 'Z' : ''}`, k, a);
};
