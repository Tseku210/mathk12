// Shows a calculation happening in a line of math.
//     2 + 12 ÷ <u>(5 − 2)</u> × 4    In the newest line, <u> is the part to work on. It is marked.
//   = 2 + 12 ÷ <b>3</b> × 4          In the line that comes next, <b> is what came out.
// The new line starts where the line above it is, and covers it, so it looks as if that line itself changes. Its <u> comes
// together and turns into the <b>, and the rest closes up around it. Then the new line moves down, and the line above is
// there again. What is in both parts moves from one to the other.
//     5 × 5 = <b>25</b>              Here the work is in the same line.
// The same happens to the side: 5 × 5 turns into 25. Then 25 moves behind the =, and 5 × 5 is there again.

import type { Html } from '../cards/types';

/** A number, a word or a sign, and how it looks right now. x and y are its middle. bar: it is the line of a fraction. */
interface Piece { text: string; x: number; y: number; wide: number; bar?: true; size: number; color: string; from: Element; part: Element | null; el?: HTMLElement }
/** What was worked on, and what came out of it. pairs: what is in both. made: only in the result. used: only in the work. */
interface Turn { work: Piece[]; got: Piece[]; pairs: [Piece, Piece][]; made: Piece[]; used: Piece[] }
/** When a turn starts, and when its result comes. off: how far the result is from its own place. The copies of the work are in a line that is copyOff from its place. */
interface When { start: number; at: number; off: Offset; copyOff: Offset; /** The work is new too, and comes at this time. */ arrive?: number; /** What is around the work, before and after. */ stays?: [Piece, Piece][] }
interface Offset { x: number; y: number }

/** In ms. WAIT: the new words are seen first. LOOK: a new line is seen before something happens in it. */
const WAIT = 150, LOOK = 450, JOIN = 300, RESULT = 400, HOLD = 150, LEAVE = 300;
const MOVE = 'cubic-bezier(.645,.045,.355,1)', OUT = 'cubic-bezier(.23,1,.32,1)';
const NONE: Offset = { x: 0, y: 0 };

const PIECES = /\d+(?:[.,]\d+)*|\p{L}+|\S/gu;
const middle = ({ left, top, width, height }: DOMRect) => ({ x: left + width / 2, y: top + height / 2, wide: width });
const look = (from: Element, mark: string) => { const { fontSize, color } = getComputedStyle(from); return { size: parseFloat(fontSize), color, from, part: from.closest(mark) }; };
const texts = (line: Element) => {
  const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT), out: Text[] = [];
  while (walker.nextNode()) { const node = walker.currentNode; if (node instanceof Text && !node.parentElement?.closest('.hid')) out.push(node); }
  return out;
};
const bars = (line: Element, mark: string) => [...line.querySelectorAll('.fr>:last-child')].map((from): Piece => {
  const { left, top, width } = from.getBoundingClientRect();
  return { text: '/', x: left + width / 2, y: top + .75, wide: width, bar: true, ...look(from, mark) };
});

/** The pieces of a line, and where they are. */
function read(line: Element, mark: string): Piece[] {
  const found = texts(line).flatMap(node => [...node.data.matchAll(PIECES)].map((m): Piece => {
    const range = document.createRange();
    range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
    return { text: m[0], ...middle(range.getBoundingClientRect()), ...look(node.parentElement ?? line, mark) };
  }));
  return [...found, ...bars(line, mark)];
}

/** The same, with an element around each piece, so that it can move. */
function split(line: HTMLElement, copy: (p: Piece) => HTMLElement): Piece[] {
  const els = texts(line).flatMap(node => {
    const all = node.data.split(/(\s+)/).flatMap(s => s.trim() ? s.match(PIECES) ?? [] : [s]).map(s => {
      if (!s.trim()) return s;
      const el = document.createElement('span'); el.className = 'piece'; el.textContent = s;
      return el;
    }), from = node.parentElement ?? line;
    node.replaceWith(...all);
    return all.flatMap(el => typeof el === 'string' ? [] : [{ el, from }]);
  });
  const found = els.map(({ el, from }): Piece => ({ text: el.textContent ?? '', ...middle(el.getBoundingClientRect()), ...look(from, 'b'), el }));
  // A border can't move, so a copy of it does.
  const lines = bars(line, 'b').map(p => ({ ...p, el: copy(p) }));
  for (const { from } of lines) if (from instanceof HTMLElement) from.style.borderColor = 'transparent';
  return [...found, ...lines];
}

/** A < that becomes a > is the same sign, turned around. */
const same = (p: Piece, q: Piece) => p.text === q.text || /^[<>]{2}$/.test(p.text + q.text);

/** Finds the pieces that are in both: first as many as possible that are in the same order, then the ones that change places. */
function pair(work: Piece[], got: Piece[]): Turn {
  const most = Array.from({ length: work.length + 1 }, () => Array<number>(got.length + 1).fill(0));
  for (let i = work.length - 1; i >= 0; i--) for (let j = got.length - 1; j >= 0; j--) most[i][j] = same(work[i], got[j]) ? most[i + 1][j + 1] + 1 : Math.max(most[i + 1][j], most[i][j + 1]);
  const pairs: [Piece, Piece][] = [];
  for (let i = 0, j = 0; i < work.length && j < got.length;) if (same(work[i], got[j])) pairs.push([work[i++], got[j++]]); else if (most[i + 1][j] >= most[i][j + 1]) i++; else j++;
  const used = work.filter(p => !pairs.some(([o]) => o === p)), made: Piece[] = [];
  for (const q of got) if (!pairs.some(([, o]) => o === q)) {
    const k = used.findIndex(p => same(p, q));
    if (k < 0) made.push(q); else pairs.push([used.splice(k, 1)[0], q]);
  }
  return { work, got, pairs, made, used };
}

const edges = (ps: Piece[]) => { const left = Math.min(...ps.map(p => p.x - p.wide / 2)), right = Math.max(...ps.map(p => p.x + p.wide / 2)); return { left, wide: right - left, x: (left + right) / 2 }; };
/** How high these pieces are. The small ones, like an exponent, don't count. */
const height = (ps: Piece[]) => { const big = Math.max(...ps.map(p => p.size)), ys = ps.filter(p => p.size === big).map(p => p.y); return (Math.min(...ys) + Math.max(...ys)) / 2; };

/** What can happen in a line while a step plays. */
function stage(line: HTMLElement) {
  const all: Animation[] = [], home = line.getBoundingClientRect();
  const move = (el: Element | undefined, frames: Keyframe[], delay: number, duration: number, easing = 'ease', more: KeyframeAnimationOptions = {}) => { if (el) all.push(el.animate(frames, { delay, duration, easing, fill: 'both', ...more })); };
  const appear = (els: (Element | undefined)[], delay: number, duration = 200) => els.forEach(el => move(el, [{ opacity: 0 }, { opacity: 1 }], delay, duration));
  // Something that comes first can go again. Before that time the one that lets it come counts.
  const vanish = (el: Element, delay: number, duration: number) => move(el, [{ opacity: 1 }, { opacity: 0 }], delay, duration, 'ease', { fill: 'forwards' });
  const put = (kind: string, left: number, top: number, off: Offset, css: Partial<CSSStyleDeclaration>) => {
    const el = document.createElement('span'); el.className = kind; el.ariaHidden = 'true';
    Object.assign(el.style, { left: `${left - home.left - off.x}px`, top: `${top - home.top - off.y}px` }, css);
    line.appendChild(el);
    return el;
  };
  const copy = (p: Piece, off = NONE) => {
    if (p.bar) return put('copy bar', p.x, p.y, off, { width: `${p.wide}px`, color: p.color });
    const el = put('copy', p.x, p.y, off, { fontSize: `${p.size}px`, fontStyle: getComputedStyle(p.from).fontStyle, color: p.color }); el.textContent = p.text;
    return el;
  };
  /** Marks the part to work on until the work starts. */
  const mark = ({ left, top, width, height }: DOMRect, { start, copyOff, arrive }: When) => {
    const el = put('lit', left, top, copyOff, { width: `${width}px`, height: `${height}px` });
    if (arrive !== undefined) appear([el], arrive);
    vanish(el, start, JOIN);
  };
  /** A piece of the line above, or of the work, moves to where it is in the new line. */
  const go = (p: Piece, q: Piece, at: number, off: Offset) => {
    const shape = p.text !== q.text ? 'rotate(180deg)' : p.bar ? `scaleX(${p.wide / q.wide})` : `scale(${p.size / q.size})`;
    move(q.el, [{ transform: `translate(${p.x - q.x - off.x}px,${p.y - q.y - off.y}px) ${shape}` }, { transform: 'none' }], at, RESULT, MOVE);
    if (p.color !== q.color) move(q.el, [{ color: p.color }, { color: q.color }], at, RESULT / 2);
  };
  /** The work comes together and turns into its result. */
  const turn = ({ work, got, pairs, made, used }: Turn, { start, at, off, copyOff, arrive, stays = [] }: When) => {
    const heart = used.length ? edges(used).x : 0, others = [...pairs, ...stays];
    const between = (x: number, y: number) => others.some(([o]) => (o.x - x) * (y - o.x) > 0);
    if (arrive !== undefined) appear(pairs.map(([, q]) => q.el), arrive);
    for (const p of used) {
      const el = copy(p, copyOff);
      if (arrive !== undefined) appear([el], arrive);
      // It is gone before it gets there, so nothing piles up. It does not cross a piece that stays.
      if (!between(p.x, heart)) move(el, [{ transform: 'none' }, { transform: `translate(${.42 * (heart - p.x)}px)` }], start, JOIN, MOVE);
      if (p.color !== got[0].color) move(el, [{ color: p.color }, { color: got[0].color }], start, JOIN / 2);
      vanish(el, start + .4 * JOIN, .6 * JOIN);
    }
    for (const [p, q] of pairs) {
      go(p, q, at, off);
      // Pieces that trade places go around each other: one over the top and one below, or one on each side. What stays doesn't move away, so go farther around that.
      const x = q.x + off.x - p.x, y = q.y + off.y - p.y, across = Math.abs(x) > .8 * q.size, passes = (list: [Piece, Piece][], k: 'x' | 'y') => list.filter(([a, b]) => (p[k] - a[k]) * (q[k] - b[k]) < 0).map(([a]) => a.size);
      const past = across ? passes(stays, 'x') : [], met = across ? passes(pairs, 'x') : Math.abs(y) > .8 * q.size ? passes(pairs, 'y') : [];
      const far = Math.max(0, ...past.map(size => .85 * size), ...met.map(size => .55 * Math.max(size, q.size)));
      if (far) move(q.el, [{ transform: 'none', easing: 'ease-out' }, { transform: across ? `translateY(${x > 0 ? -far : far}px)` : `translateX(${y > 0 ? far : -far}px)`, easing: 'ease-in' }, { transform: 'none' }], at, RESULT, 'linear', { composite: 'add', fill: 'none' });
    }
    // The result appears where the work was. When there is no room for it yet, the rest moves out of the way first.
    const fits = used.length > 0 && !pairs.length && edges(got).wide < edges(work).wide + 2 && !between(edges(got).x + off.x, heart), late = fits ? 0 : .6 * RESULT;
    for (const { el } of made) {
      if (fits) move(el, [{ transform: `translate(${heart - edges(got).x - off.x}px)` }, { transform: 'none' }], at, RESULT, MOVE);
      move(el, [{ scale: .8 }, { scale: 1 }], at + late, RESULT - late, OUT);
    }
    appear(made.map(q => q.el), at + late, RESULT / 2);
  };
  return { all, move, appear, copy, mark, go, turn };
}

/** Puts the line back together when everything has moved. html: what was in it. */
function after(all: Animation[], line: HTMLElement, html?: Html) {
  const done = () => { if (html !== undefined) line.innerHTML = html; all.forEach(a => a.cancel()); line.getBoundingClientRect(); line.classList.remove('busy'); };
  Promise.all(all.map(a => a.finished)).then(done, () => {});
}

/** Shows a new line, and plays how it came to be. show: sets the new time. The lines above are read before that. A line where the student types has no result yet, so it only comes in. */
export function play(line: HTMLElement, show: () => void) {
  const lines = [...line.parentElement?.querySelectorAll<HTMLElement>('.ln') ?? []], earlier = lines.slice(0, lines.indexOf(line)), above = earlier.at(-1);
  const were = earlier.map(l => l.getBoundingClientRect()), old = above ? read(above, 'u') : [], marked = [...above?.querySelectorAll('u') ?? []].map(u => u.getBoundingClientRect());
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return show();
  // The mark on the part that comes next waits until this step is done.
  line.classList.add('busy');
  show();
  line.getAnimations({ subtree: true }).forEach(a => a.finish());
  const asks = line.classList.contains('asks'), html = line.innerHTML, { all, move, appear, copy, mark, go, turn } = stage(line);

  const now = asks ? [] : split(line, copy), works = [...new Set(old.flatMap(p => p.part ?? []))], results = [...new Set(now.flatMap(p => p.part ?? []))];
  const [first, ...others] = now.filter(p => !p.part), stays = old.filter(p => !p.part), leads = first?.text === '=' && stays[0]?.text !== '=', rest = leads ? others : first ? [first, ...others] : [];
  const goesOn = results.length > 0 && (works.length > 0 || stays.length > 0) && stays.map(p => p.text).join(' ') === rest.map(p => p.text).join(' ');
  // On a short phone the oldest line leaves, and the others move to where it was.
  const makeRoom = (delay: number) => earlier.filter((l, k) => {
    const { left, top } = l.getBoundingClientRect(), x = were[k].left - left, y = were[k].top - top, moves = !!l.offsetParent && !!(x || y);
    if (moves) move(l, [{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], delay, LEAVE, MOVE);
    return moves;
  }).length > 0;

  if (goesOn && above) {
    // Each part turns into its own result. If the numbers of them differ, all of them make one.
    const own = works.length === results.length;
    const turns = (own ? results : [undefined]).map((result, k) => pair(old.filter(p => p.part && (!own || p.part === works[k])), now.filter(q => q.part && (!own || q.part === result))));
    // Where the line starts: what stays in it is then as high as it is in the line above.
    const off = { x: were[were.length - 1].left - above.getBoundingClientRect().left, y: stays.length ? height(stays) - height(rest) : height(turns[0].work) - height(turns[0].got) };
    const at = WAIT + (turns.some(t => t.used.length) ? .8 * JOIN : 0), leave = at + RESULT + HOLD, when = { start: WAIT, at, off, copyOff: off, stays: stays.map((p, k): [Piece, Piece] => [p, rest[k]]) };
    marked.forEach(u => mark(u, when));
    stays.forEach((p, k) => go(p, rest[k], at, off));
    turns.forEach(t => turn(t, when));
    if (leads) appear([first.el], leave, LEAVE);
    // The line above is uncovered from its top, not faster than the new line moves down. So they are never on top of each other.
    move(line, [{ transform: `translate(${off.x}px,${off.y}px)` }, { transform: 'none' }], leave, LEAVE, MOVE);
    move(above, [{ clipPath: 'inset(0px -99px 100%)' }, { clipPath: 'inset(-9px -99px)' }], leave, LEAVE, MOVE);
    makeRoom(leave);
  } else {
    // Which results have their work right before the = in front of them?
    const text = now.filter(p => !p.bar), lines = now.filter(p => p.bar), withBars = (ps: Piece[]) => [...ps, ...lines.filter(l => ps.some(p => l.from.parentElement?.contains(p.from)))];
    // The new line comes when there is room for it.
    let time = makeRoom(0) ? .7 * LEAVE : 0, said = 0;
    for (const result of results) {
      const from = text.findIndex(p => p.part === result), to = text.findLastIndex(p => p.part === result) + 1, sign = text[from - 1];
      if (sign?.text !== '=') continue;
      const lead = text.slice(said, from - 1), cut = lead.findLastIndex(p => /^[=,:]$/.test(p.text)), work = lead.slice(cut + 1).filter(p => !/^(and|so)$/.test(p.text));
      if (!work.some(p => /\d/.test(p.text))) continue;
      const t = pair(withBars(work), withBars(text.slice(from, to))), was = edges(t.work), is = edges(t.got), rects = t.work.flatMap(p => p.el?.getBoundingClientRect() ?? []), top = Math.min(...rects.map(r => r.top));
      // The result starts in the middle of the work. A longer one starts where the work starts.
      const off = { x: Math.max(was.x - is.x, was.left - is.left), y: 0 }, start = time + LOOK, at = start + (t.used.length ? .8 * JOIN : 0), leave = at + RESULT + HOLD, when = { start, at, off, copyOff: NONE, arrive: time };
      appear(withBars(lead.filter(p => !work.includes(p))).map(p => p.el), time);
      mark(new DOMRect(was.left, top, was.wide, Math.max(...rects.map(r => r.bottom)) - top), when);
      turn(t, when);
      for (const { el } of t.got) move(el, [{ translate: `${off.x}px` }, { translate: '0px' }], leave, LEAVE, MOVE, { composite: 'add' });
      // The work is uncovered from the left, not faster than the result moves away.
      for (const p of [...t.work, sign]) { const right = p.x + p.wide / 2; move(p.el, [was.left - 9, is.left].map(edge => ({ clipPath: `inset(-9px ${right - edge}px -9px -9px)` })), leave, LEAVE, MOVE); }
      said = to; time = leave + LEAVE;
    }
    if (said) appear(withBars(text.slice(said)).map(p => p.el), time - LEAVE / 2); else appear([line], time, 300);
  }
  after(all, line, asks ? undefined : html);
}

/** The student typed the result. It stays where they typed it. Its box goes, and the line closes up around it. */
export function settle(line: HTMLElement, show: () => void) {
  const box = line.querySelector('.slot')?.getBoundingClientRect(), were = read(line, 'b').filter(p => !p.part);
  if (!box || matchMedia('(prefers-reduced-motion:reduce)').matches) return show();
  line.classList.add('busy');
  show();
  const html = line.innerHTML, { all, move, copy, mark, go } = stage(line), now = split(line, copy), got = now.filter(p => p.part), x = middle(box).x - edges(got).x;
  now.filter(p => !p.part).forEach((q, k) => go(were[k], q, 0, NONE));
  for (const { el } of got) move(el, [{ transform: `translateX(${x}px)` }, { transform: 'none' }], 0, RESULT, MOVE);
  mark(box, { start: 0, at: 0, off: NONE, copyOff: NONE });
  after(all, line, html);
}
