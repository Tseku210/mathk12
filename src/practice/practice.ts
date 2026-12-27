// A practice session: the screen the student is on, and what each button does.
// Every function here takes the state and returns the next one. Some also save progress or make a random problem,
// so call them from event handlers, never while rendering.
import { alikeOf } from '../cards/alike';
import { byId } from '../cards/deck';
import { GRADES } from '../cards/rules';
import type { Card, Grade, Html, Problem } from '../cards/types';
import { review } from './fsrs';
import type { Score } from './fsrs';
import { fresh, load, practiced, save, today } from './progress';
import type { Owed, Progress } from './progress';
import { build, later } from './queue';
import type { Item } from './queue';
import { pieces } from './recall';
import type { Result } from './recall';
import { spread } from './spread';

export type Screen =
  /** A new card. The student can learn it, or be tested when they know it already. */
  | { at: 'learn'; card: Card }
  /** The rule with blanks in it. bank: the pieces to pick from. */
  | { at: 'ask'; card: Card; bank: Html[] }
  /** The answer, explained. A problem comes after it. more: with one more example, because the problem after the first one went wrong. */
  | { at: 'explain'; card: Card; more?: true }
  | ProblemScreen
  | { at: 'done' };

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
  /** The rules that are easy to mix up with it, which the student knows too. They say first which one the problem needs. */
  alike?: string[];
}

export interface State {
  progress: Progress;
  /** The day the queue was built for. */
  day: number;
  /** What is left today. A card leaves the queue when its problem is over, even if the student has not moved on yet. */
  queue: Item[];
  /** Problems finished in this queue. */
  done: number;
  tally: { cards: string[]; right: number; asked: number };
  /** New cards asked for on top of the daily ones. */
  extra: number;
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
  return next({ ...s, progress, day: d, queue: build(progress, s.extra), done: 0, tally: { cards: [], right: 0, asked: 0 } });
}

/** Shows whatever is first in the queue. */
export function next(s: State): State {
  const [item] = s.queue;
  if (!item) return show(s, { at: 'done' });
  const card = cardOf(item), n = s.progress.cards[item.id]?.n ?? 0;
  if (item.stage === 'teach' || item.stage === 'missed') return item.read ? explained(s, card) : show(s, { at: 'explain', card, more: item.more });
  if (item.mode === 'learn' && !item.stage) return show(s, { at: 'learn', card });
  // Every other review of a known rule shows only the problem, so the student has to pick the rule.
  if (item.recalled || (item.mode === 'test' && n >= 2 && n % 2 === 0)) {
    const problem = card.gen(), alike = problem.kind ? [] : Object.keys(alikeOf(card.id)?.rules ?? {}).filter(id => id !== card.id && s.progress.cards[id]?.n);
    return show(s, { at: 'problem', card, problem, recalled: 'first', cold: true, alike: alike.length ? alike : undefined });
  }
  return show(s, { at: 'ask', card, bank: pieces(card.recall) });
}

export const start = () => begin({
  progress: load(), day: 0, queue: [], done: 0, tally: { cards: [], right: 0, asked: 0 },
  extra: 0, screen: { at: 'done' }, visit: 0, bar: 0,
});

/** Builds a new queue when a new day has started, for a page that was left open. */
export const refresh = (s: State) => s.day === today(s.progress) ? s : begin({ ...s, extra: 0 });

/** Starts over from what another tab saved. */
export const reload = (s: State) => begin({ ...s, progress: load() });

/** Comes back to practice after looking at something else. A problem that is over already is not asked again. */
export const enter = (s: State) => s.day === today(s.progress) ? next(s) : refresh(s);

/** Remembers how far the student got with the card on the screen, in case they leave and come back. */
function mark(queue: Item[], news: Partial<Item>): Item[] {
  const [item, ...rest] = queue;
  return [{ ...item, ...news }, ...rest];
}

function grade(p: Progress, id: string, g: Score): Progress {
  const old = p.cards[id], d = today(p), memory = review(old?.s ? old : null, g, d);
  // A missed rule keeps its exact day. Any other goes to the quietest day nearby.
  if (g > 1) memory.due = d + spread(memory.due - d, gap => Object.values(p.cards).filter(c => c.s && c.due === d + gap).length);
  return { ...p, cards: { ...p.cards, [id]: { ...memory, n: (old?.n ?? 0) + 1 } } };
}

/** Saves what a missed card still needs, in case the student leaves. Nothing when it went right. */
function owe(p: Progress, id: string, owed?: Owed): Progress {
  const card = p.cards[id];
  return card?.s ? { ...p, cards: { ...p.cards, [id]: { ...card, owed } } } : p;
}

// ---- Practice

/** "Teach me": explains the card, then asks a problem about it. */
export function teach(s: State, card: Card): State {
  const { cards, newN } = s.progress, progress = { ...s.progress, cards: { ...cards, [card.id]: cards[card.id] ?? {} }, newN: newN + 1 };
  save(progress);
  return next({ ...s, progress, queue: mark(s.queue, { stage: 'teach' }) });
}

/** "Test me", for a new card the student may know. It is saved together with the grade. */
export const test = (s: State) => next({ ...s, progress: { ...s.progress, newN: s.progress.newN + 1 }, queue: mark(s.queue, { stage: 'test' }) });

/** The student could not recall the rule, so it is explained next. The grade is saved now, because the answer is on the screen. The screen stays until they move on. */
export function forgot(s: State): State {
  const [{ id, mode }] = s.queue, progress = mode === 'again' ? s.progress : owe(grade(s.progress, id, 1), id, 'rule');
  save(progress);
  return { ...s, progress, queue: mark(s.queue, { mode: 'again', stage: 'missed' }) };
}

/** The first try was wrong, and the student gets another one. */
export const slip = (s: State): State => ({ ...s, queue: mark(s.queue, { slipped: true }) });

/** Asks a problem about the rule the student just recalled. */
export const use = (s: State, card: Card, recalled: Result) => show(s, { at: 'problem', card, problem: card.gen(), recalled });

/** Asks a problem about the rule that was just explained. */
export const explained = (s: State, card: Card) => show({ ...s, queue: mark(s.queue, { read: true }) }, { at: 'problem', card, problem: card.plain(), recalled: 'missed', guided: true });

/** The problem is over. The screen stays until the student moves on. When the first problem after an explanation went wrong, one more example comes next, if the card has one. */
export function answered(s: State, { card, recalled, guided }: ProblemScreen, result: Result): State {
  const { id } = card, [item, ...rest] = s.queue, { tally } = s, both = [recalled, result], missed = both.includes('missed');
  let queue = rest, progress = practiced(s.progress);
  const again: Item = { id, mode: 'again', recalled: recalled === 'missed' ? undefined : true }, more = guided && result === 'missed' && !!card.lesson?.more && !item.more;
  if (more) queue = mark(s.queue, { read: undefined, more: true });
  else if (item.stage === 'teach') { progress = { ...progress, cards: { ...progress.cards, [id]: { taught: true } } }; queue = later(queue, { id, mode: 'test' }); }
  else {
    if (item.mode !== 'again') progress = grade(progress, id, missed ? 1 : item.slipped || both.includes('second') ? 2 : item.stage === 'test' ? 4 : 3);
    progress = owe(progress, id, missed ? again.recalled ? 'problem' : 'rule' : undefined);
    if (missed) queue = later(queue, again);
  }
  save(progress);
  return { ...s, queue, progress, done: s.done + (more ? 0 : 1), tally: { cards: tally.cards.includes(id) ? tally.cards : [...tally.cards, id], right: tally.right + (result === 'missed' ? 0 : 1), asked: tally.asked + 1 } };
}

/** Brings as many new cards as a new day does. */
export const learnMore = (s: State) => begin({ ...s, extra: s.progress.newN });

/** For testing: moves to tomorrow. */
export function jump(s: State): State {
  const progress = { ...s.progress, shift: s.progress.shift + 1 };
  save(progress);
  return begin({ ...s, progress, extra: 0 });
}

// ---- Settings

/** The first question to a new student. */
export function welcome(s: State, grades: Grade[]): State {
  const progress = { ...s.progress, welcomed: true, grades };
  save(progress);
  return begin({ ...s, progress });
}

const EVERY = GRADES.map((_, k) => k);
/** Picks a grade or drops it. One always stays. When all are picked, it leaves only this one. */
export function toggle(grades: Grade[], g: Grade | 'all'): Grade[] {
  if (g === 'all') return EVERY;
  if (grades.length === EVERY.length) return [g];
  if (!grades.includes(g)) return [...grades, g].sort((a, b) => a - b);
  return grades.length > 1 ? grades.filter(k => k !== g) : grades;
}

/** Changes the grades new cards come from. Today's new cards are chosen again. A new student is not asked for their grade after this. */
export function pickGrade(s: State, g: Grade | 'all'): State {
  const { grades } = s.progress, picked = toggle(grades, g);
  if (picked.length === grades.length) return s;
  const progress = { ...s.progress, welcomed: true, grades: picked, newN: 0 };
  save(progress);
  return begin({ ...s, progress, extra: 0 });
}

/** Changes how many new cards a day brings, starting today. */
export function pickPerDay(s: State, perDay: number): State {
  const progress = { ...s.progress, perDay };
  save(progress);
  return begin({ ...s, progress, extra: 0 });
}

/** Erases all progress, except for what the student picked in the settings. */
export function erase(s: State): State {
  const progress = { ...fresh(), welcomed: true, grades: s.progress.grades, perDay: s.progress.perDay };
  save(progress);
  return begin({ ...s, progress, extra: 0 });
}
