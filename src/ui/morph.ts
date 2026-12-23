// Shows a calculation happening in a line of math.
//     2 + 12 ÷ <u>(5 − 2)</u> × 4    In the line above, <u> is the part to work on.
//   = 2 + 12 ÷ <b>3</b> × 4          In the new line, <b> is what came out.
// A copy of the line above moves down, its <u> closes up into the <b>, and the rest moves next to it. What is in both
// parts moves from one to the other. In 5 × 5 = <b>25</b> the work is in the same line, so it turns into the result there.

/** A number, a word or a sign. w: this is the line of a fraction, and it is this wide. */
interface Piece { text: string; x: number; y: number; w?: number; from: Element; part: Element | null; el?: HTMLElement }

const PIECES = /\d+(?:[.,]\d+)*|\p{L}+|\S/gu;
const MOVE = 'cubic-bezier(.645,.045,.355,1)', OUT = 'cubic-bezier(.23,1,.32,1)';
const middle = ({ left, top, width, height }: DOMRect) => ({ x: left + width / 2, y: top + height / 2 });
const texts = (line: Element) => {
  const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT), out: Text[] = [];
  while (walker.nextNode()) { const node = walker.currentNode; if (node instanceof Text && !node.parentElement?.closest('.hid')) out.push(node); }
  return out;
};
const bars = (line: Element, mark: string) => [...line.querySelectorAll('.fr>:last-child')].map((from): Piece => {
  const { left, top, width } = from.getBoundingClientRect();
  return { text: '/', x: left + width / 2, y: top + .75, w: width, from, part: from.closest(mark) };
});

/** The pieces of a line, and where they are. */
function read(line: Element, mark: string): Piece[] {
  const found = texts(line).flatMap(node => [...node.data.matchAll(PIECES)].map((m): Piece => {
    const range = document.createRange(), from = node.parentElement ?? line;
    range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
    return { text: m[0], ...middle(range.getBoundingClientRect()), from, part: from.closest(mark) };
  }));
  return [...found, ...bars(line, mark)];
}

/** The same, with an element around each piece, so that it can move. */
function split(line: HTMLElement, copy: (p: Piece, k?: string) => HTMLElement): Piece[] {
  const els = texts(line).flatMap(node => {
    const all = node.data.split(/(\s+)/).flatMap(s => s.trim() ? s.match(PIECES) ?? [] : [s]).map(s => {
      if (!s.trim()) return s;
      const el = document.createElement('span'); el.className = 'piece'; el.textContent = s;
      return el;
    }), from = node.parentElement ?? line;
    node.replaceWith(...all);
    return all.flatMap(el => typeof el === 'string' ? [] : [{ el, from }]);
  });
  const found = els.map(({ el, from }): Piece => ({ text: el.textContent ?? '', ...middle(el.getBoundingClientRect()), from, part: from.closest('b'), el }));
  // A border can't move, so a copy of it does.
  const lines = bars(line, 'b').map(p => ({ ...p, el: copy(p, p.part ? 'work' : '') }));
  lines.forEach(p => { if (p.from instanceof HTMLElement) p.from.style.borderColor = 'transparent'; });
  return [...found, ...lines];
}

/** Pairs the pieces that are in both. A < that becomes a > is the same sign, turned around. */
function pair(before: Piece[], after: Piece[]) {
  const left = [...before], pairs: [Piece, Piece][] = [], made: Piece[] = [];
  for (const q of after) {
    const k = left.findIndex(p => p.text === q.text || /^[<>]{2}$/.test(p.text + q.text));
    if (k < 0) made.push(q); else pairs.push([left.splice(k, 1)[0], q]);
  }
  return { pairs, made, used: left };
}

/** Plays how this new line came to be. slid: how far the line above just moved up. False when there is nothing to play. */
export function play(line: HTMLElement, slid = 0): boolean {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return false;
  const html = line.innerHTML, above = line.previousElementSibling, all: Animation[] = [], home = line.getBoundingClientRect();
  const run = (p: Piece, frames: Keyframe[], delay: number, duration: number, easing = 'linear') => { if (p.el) all.push(p.el.animate(frames, { delay, duration, easing, fill: 'both' })); };
  const copy = (p: Piece, k = '') => {
    const el = document.createElement('span'), { fontSize, fontStyle } = getComputedStyle(p.from);
    el.className = `copy ${p.w ? 'rule' : ''} ${k}`; el.ariaHidden = 'true';
    Object.assign(el.style, { left: `${p.x - home.left}px`, top: `${p.y - home.top}px`, fontSize, fontStyle }, p.w ? { width: `${p.w}px` } : {});
    if (!p.w) el.textContent = p.text;
    line.appendChild(el);
    return el;
  };
  const appear = (ps: Piece[], delay: number) => ps.forEach(p => run(p, [{ opacity: 0 }, { opacity: 1 }], delay, 250, 'ease'));
  const pop = (ps: Piece[], delay: number) => ps.forEach(p => run(p, [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], delay, 400, OUT));
  const by = (p: Piece, to: { x: number; y: number }, down = 0) => `translate(${p.x - to.x}px,${p.y + down - to.y}px)`;
  const size = (p: Piece) => parseFloat(getComputedStyle(p.from).fontSize);
  const same = (p: Piece, q: Piece) => p.text !== q.text ? 'rotate(180deg)' : p.w && q.w ? `scaleX(${p.w / q.w})` : `scale(${size(p) / size(q)})`;
  // Pieces that trade places go around each other: the one that goes right over the top, the other one below.
  const around = (pairs: [Piece, Piece][], delay: number, duration: number) => pairs.forEach(([p, q]) => {
    if (Math.abs(q.x - p.x) < .8 * size(q) || !pairs.some(([a, b]) => (p.x - a.x) * (q.x - b.x) < 0)) return;
    const y = (q.x > p.x ? -.55 : .55) * size(q);
    if (q.el) all.push(q.el.animate([{ transform: 'none', easing: 'ease-out' }, { transform: `translateY(${y}px)`, easing: 'ease-in' }, { transform: 'none' }], { delay, duration, composite: 'add' }));
  });
  const center = (ps: Piece[]) => { const xs = ps.map(p => p.x); return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: ps[0].y }; };

  const old = above && !above.classList.contains('off') ? read(above, 'u') : [], works = [...new Set(old.flatMap(p => p.part ?? []))];
  const now = split(line, copy), results = [...new Set(now.flatMap(p => p.part ?? []))];
  const [first, ...others] = now.filter(p => !p.part), stays = old.filter(p => !p.part), rest = first?.text === '=' && stays[0]?.text !== '=' ? others : first ? [first, ...others] : [];
  const goesOn = old.length > 0 && results.length > 0 && (works.length > 0 || stays.length > 0) && stays.map(p => p.text).join(' ') === rest.map(p => p.text).join(' ');

  if (goesOn && above) {
    // The line is there from the start, on top of the one above it.
    line.getAnimations().forEach(a => a.finish());
    const down = home.top - above.getBoundingClientRect().top, start = slid ? 350 : 200, landed = start + 450, turn = landed + 200, end = turn + 750;
    const path = (p: Piece, to: { x: number; y: number }, how: string, last: string): Keyframe[] => [
      { offset: 0, transform: `${by(p, to, slid)} ${how}`, easing: MOVE },
      { offset: (slid ? 300 : start) / end, transform: `${by(p, to)} ${how}` }, { offset: start / end, transform: `${by(p, to)} ${how}`, easing: MOVE },
      { offset: landed / end, transform: `${by(p, to, down)} ${how}` }, { offset: turn / end, transform: `${by(p, to, down)} ${how}`, easing: MOVE },
      { offset: 1, transform: last },
    ];
    const move = (p: Piece, q: Piece) => run(q, path(p, q, same(p, q), 'none'), 0, end);
    if (first && !rest.includes(first)) appear([first], start + 100);
    stays.forEach((p, k) => move(p, rest[k]));
    // Each part turns into its own result. If the numbers of them differ, all of them make one.
    const own = works.length === results.length;
    (own ? results : results.slice(0, 1)).forEach((result, k) => {
      const { pairs, made, used } = pair(old.filter(p => p.part && (!own || p.part === works[k])), now.filter(p => p.part && (!own || p.part === result)));
      pairs.forEach(([p, q]) => move(p, q));
      around(pairs, turn, end - turn);
      if (used.length) {
        const to = center(now.filter(q => q.part && (!own || q.part === result)));
        used.forEach(p => { const el = copy(p, 'work'), at = { x: p.x, y: p.y }; run({ ...p, el }, path(p, at, '', `translate(${to.x - p.x}px,${to.y - p.y}px) scale(.7)`), 0, end); run({ ...p, el }, [{ opacity: 1 }, { opacity: 0 }], turn + 300, 250, 'ease'); });
      }
      pop(made, used.length || pairs.length ? turn + 430 : turn);
    });
  } else {
    // Which results have their work right before the = in front of them?
    const text = now.filter(p => !p.w), lines = now.filter(p => p.w);
    let time = 0, said = 0;
    const show = (ps: Piece[], delay: number, how = appear) => how([...ps, ...lines.filter(l => ps.some(p => p.from.parentElement === l.from.parentElement && p.from !== l.from))], delay);
    for (const result of results) {
      const from = text.findIndex(p => p.part === result), to = text.findLastIndex(p => p.part === result) + 1;
      if (text[from - 1]?.text !== '=') continue;
      const cut = text.slice(said, from - 1).findLastIndex(p => /^[=,:]$/.test(p.text)), work = text.slice(said + cut + 1, from - 1).filter(p => !/^(and|so)$/.test(p.text));
      if (!work.some(p => /\d/.test(p.text))) continue;
      const { pairs, made, used } = pair(work, text.slice(from, to)), goal = center(text.slice(from, to));
      show(text.slice(said, from), time);
      used.forEach(p => { const el = copy(p, 'work'); run({ ...p, el }, [{ transform: 'none' }, { transform: `translate(${goal.x - p.x}px,${goal.y - p.y}px) scale(.7)` }], time + 550, 600, MOVE); run({ ...p, el }, [{ opacity: 0 }, { opacity: 1, offset: .02 }, { opacity: 1, offset: .6 }, { opacity: 0 }], time + 550, 600); });
      pairs.forEach(([p, q]) => { run(q, [{ transform: `${by(p, q)} ${same(p, q)}` }, { transform: 'none' }], time + 550, 600, MOVE); run(q, [{ opacity: 0 }, { opacity: 1 }], time + 550, 10); });
      around(pairs, time + 550, 600);
      show(made, time + 900, pop);
      said = to; time += 1000;
    }
    if (said) show(text.slice(said), time);
  }
  const done = () => { line.innerHTML = html; };
  if (!all.length) { done(); return false; }
  Promise.all(all.map(a => a.finished)).then(done, () => {});
  return true;
}
