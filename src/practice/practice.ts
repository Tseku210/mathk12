// A practice session: the screen the student is on, and what each button does.
// Every function here takes the state and returns the next one. Some also save progress or make a random problem,
// so call them from event handlers, never while rendering.
import { byId } from '../cards/deck';
import { GRADES } from '../cards/rules';
import type { Card, Grade, Html, Kind, Problem } from '../cards/types';
import { review } from './fsrs';
import type { Score } from './fsrs';
import { fresh, load, save, today } from './progress';
import type { Progress } from './progress';
import { NEW_PER_DAY, build, later } from './queue';
import type { Item } from './queue';
import { pieces } from './recall';
import type { Result } from './recall';

export type Screen =
  /** A new card. The student can learn it, or be tested when they know it already. */
  | { at: 'learn'; card: Card }
  /** The rule with blanks in it. bank: the pieces to pick from. */
  | { at: 'ask'; card: Card; bank: Html[] }
  /** The answer, explained. then: what comes after it. */
  | { at: 'explain'; card: Card; then: 'problem' | Extract<Screen, { at: 'card' }> }
  | ProblemScreen
  | { at: 'done'; minutes: number }
  /** The library. y: how far down it opens. */
  | { at: 'list'; y: number }
  /** A card opened from the library, which was scrolled down to y. */
  | { at: 'card'; card: Card; y: number };

export interface ProblemScreen {
  at: 'problem';
  card: Card;
  problem: Problem;
  /** How recalling the rule went. */
  recalled: Result;
  /** Shows the rule above the problem. */
  guided?: true;
  /** Asked without the rule's question first, so the student has to pick the rule. */
  cold?: true;
}

export interface State {
  progress: Progress;
  /** What is left today. A card leaves the queue when its problem is over, even if the student has not moved on yet. */
  queue: Item[];
  /** Problems finished in this queue. */
  done: number;
  tally: { cards: string[]; right: number; asked: number };
  startedAt: number;
  /** New cards asked for on top of the daily ones. */
  extra: number;
  /** The grades changed in the library, so the queue has to be built again. */
  stale: boolean;
  /** The card type picked in the library. */
  kind: Kind | null;
  screen: Screen;
  /** Counts the screens shown, so that each one starts clean. */
  visit: number;
  /** How much of the queue is done, in percent. It moves only when the screen changes. */
  bar: number;
}

function show(s: State, screen: Screen): State {
  const all = s.done + s.queue.length;
  return { ...s, screen, visit: s.visit + 1, bar: all ? 100 * s.done / all : 100 };
}

function cardOf(item: Item): Card {
  const card = byId[item.id];
  if (!card) throw Error(`There is no card called ${item.id}`);
  return card;
}

function begin(s: State): State {
  const d = today(s.progress), progress = s.progress.newDay === d ? s.progress : { ...s.progress, newDay: d, newN: 0 };
  return next({ ...s, progress, queue: build(progress, s.extra), done: 0, tally: { cards: [], right: 0, asked: 0 }, startedAt: Date.now() });
}

/** Shows whatever is first in the queue. */
export function next(s: State): State {
  const [item] = s.queue;
  if (!item) return show(s, { at: 'done', minutes: Math.max(1, Math.round((Date.now() - s.startedAt) / 6e4)) });
  const card = cardOf(item), n = s.progress.cards[item.id]?.n ?? 0;
  if (item.stage === 'teach' || item.stage === 'missed') return show(s, { at: 'explain', card, then: 'problem' });
  if (item.mode === 'learn' && !item.stage) return show(s, { at: 'learn', card });
  // Every other review of a known rule shows only the problem, so the student has to pick the rule.
  if (item.mode === 'test' && n >= 2 && n % 2 === 0) return show(s, { at: 'problem', card, problem: card.gen(), recalled: 'first', cold: true });
  return show(s, { at: 'ask', card, bank: pieces(card.recall) });
}

export const start = () => begin({
  progress: load(), queue: [], done: 0, tally: { cards: [], right: 0, asked: 0 }, startedAt: 0,
  extra: 0, stale: false, kind: null, screen: { at: 'done', minutes: 0 }, visit: 0, bar: 0,
});

/** Remembers how far the student got with the card on the screen, in case they leave and come back. */
function mark(queue: Item[], stage: Item['stage']): Item[] {
  const [item, ...rest] = queue;
  return [{ ...item, stage }, ...rest];
}

// ---- Practice

/** "Teach me": explains the card, then asks a problem about it. */
export function teach(s: State, card: Card): State {
  const { cards, newN } = s.progress, progress = { ...s.progress, cards: { ...cards, [card.id]: cards[card.id] ?? {} }, newN: newN + 1 };
  save(progress);
  return next({ ...s, progress, queue: mark(s.queue, 'teach') });
}

/** "Test me", for a new card the student may know. It is saved together with the grade. */
export const test = (s: State) => next({ ...s, progress: { ...s.progress, newN: s.progress.newN + 1 }, queue: mark(s.queue, 'test') });

/** The student could not recall the rule, so it is explained next. The screen stays until they move on. */
export const forgot = (s: State): State => ({ ...s, queue: mark(s.queue, 'missed') });

/** Asks a problem about the rule the student just recalled. */
export const use = (s: State, card: Card, recalled: Result) => show(s, { at: 'problem', card, problem: card.gen(), recalled });

/** "Show me why it works", from a card in the library. */
export const why = (s: State, from: Extract<Screen, { at: 'card' }>) => show(s, { at: 'explain', card: from.card, then: from });

export const explained = (s: State, { card, then }: Extract<Screen, { at: 'explain' }>) => then !== 'problem' ? show(s, then)
  : show(s, { at: 'problem', card, problem: card.gen(), recalled: 'missed', guided: true });

/** The problem is over. The screen stays until the student moves on. */
export function answered(s: State, { card, recalled }: ProblemScreen, result: Result): State {
  const { id } = card, [item, ...rest] = s.queue, { tally } = s, both = [recalled, result], missed = both.includes('missed');
  let queue = rest, { progress } = s;
  if (item.stage === 'teach') queue = later(queue, { id, mode: 'test' });
  else if (item.mode === 'again') { if (missed) queue = later(queue, { id, mode: 'again' }); }
  else {
    const g: Score = missed ? 1 : both.includes('second') ? 2 : item.stage === 'test' ? 4 : 3, old = progress.cards[id];
    progress = { ...progress, cards: { ...progress.cards, [id]: { ...review(old?.s ? old : null, g, today(progress)), n: (old?.n ?? 0) + 1 } } };
    save(progress);
    if (missed) queue = later(queue, { id, mode: 'again' });
  }
  return { ...s, queue, progress, done: s.done + 1, tally: { cards: tally.cards.includes(id) ? tally.cards : [...tally.cards, id], right: tally.right + (result === 'missed' ? 0 : 1), asked: tally.asked + 1 } };
}

export const learnMore = (s: State) => begin({ ...s, extra: s.progress.newN - NEW_PER_DAY + 3 });

/** For testing: moves to tomorrow. */
export function jump(s: State): State {
  const progress = { ...s.progress, shift: s.progress.shift + 1 };
  save(progress);
  return begin({ ...s, progress, extra: 0 });
}

// ---- The library

export const openList = (s: State, y = 0) => show(s, { at: 'list', y });

export const openCard = (s: State, card: Card, y: number) => show(s, { at: 'card', card, y });

export const pickKind = (s: State, kind: Kind): State => ({ ...s, kind: s.kind === kind ? null : kind });

export function pickGrade(s: State, g: Grade | 'all'): State {
  const { grades } = s.progress, every = GRADES.map((_, k) => k);
  let picked = grades;
  if (g === 'all') picked = every;
  else if (grades.length === every.length) picked = [g];
  else if (!grades.includes(g)) picked = [...grades, g].sort((a, b) => a - b);
  else if (grades.length > 1) picked = grades.filter(k => k !== g);
  const progress = { ...s.progress, grades: picked };
  save(progress);
  return { ...s, progress, stale: true };
}

export function closeList(s: State): State {
  if (!s.stale) return next(s);
  const progress = { ...s.progress, newN: 0 };
  save(progress);
  return begin({ ...s, progress, extra: 0, stale: false });
}

/** Erases all progress, except for the grades the student picked. */
export function erase(s: State): State {
  const progress = { ...fresh(), grades: s.progress.grades };
  save(progress);
  return begin({ ...s, progress, extra: 0, stale: false });
}
