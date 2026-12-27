// What the browser remembers about a student between visits.
import { byId } from '../cards/deck';
import { GRADES } from '../cards/rules';
import type { Grade } from '../cards/types';
import type { Memory } from './fsrs';

export const KEY = 'math-rules-v1';

/** What a missed card still needs: the whole rule, or only a problem when the student put the rule back together. */
export type Owed = 'rule' | 'problem';

/** A card that was started. It has no memory until it is graded, and n counts its grades. taught: the student did the first problem after the explanation. owed: it was missed and not right since, so it comes first the next time. */
export type Started = (Memory & { n: number; owed?: Owed; taught?: undefined }) | { s?: undefined; n?: undefined; owed?: undefined; taught?: true };

export interface Progress {
  cards: Record<string, Started>;
  /** Days skipped with the test button. */
  shift: number;
  /** The last day of practice, and how many new cards that day had. */
  newDay: number;
  newN: number;
  /** The grades new cards come from. */
  grades: Grade[];
  /** How many new cards a day brings. */
  perDay: number;
  /** The days with a finished problem, oldest first. Only the last ones are kept. */
  days: number[];
  /** Has the student said which grade they are in? */
  welcomed: boolean;
}

/** What the student can pick from for perDay. */
export const PER_DAY = [1, 3, 5, 10];

export const fresh = (): Progress => ({ cards: {}, shift: 0, newDay: 0, newN: 0, grades: [6, 7, 8], perDay: 3, days: [], welcomed: false });

export function load(): Progress {
  const p = fresh();
  try {
    const o = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (o?.cards) {
      p.shift = +o.shift || 0; p.newDay = +o.newDay || 0; p.newN = +o.newN || 0; p.welcomed = o.welcomed !== false;
      if (PER_DAY.includes(o.perDay)) p.perDay = o.perDay;
      if (Array.isArray(o.days)) p.days = o.days.filter(Number.isInteger);
      if (Array.isArray(o.grades)) { const g = GRADES.map((_, k) => k).filter(k => o.grades.includes(k)); if (g.length) p.grades = g; }
      for (const id in o.cards) { const c = o.cards[id]; if (byId[id] && c) p.cards[id] = [c.s, c.d, c.last, c.due].every(Number.isFinite) ? { ...c, n: +c.n || 0, owed: ['rule', 'problem'].includes(c.owed) ? c.owed : undefined } : c.taught ? { taught: true } : {}; }
    }
  } catch { /* Storage is blocked or damaged, so start fresh. */ }
  return p;
}

/** False when the browser refuses. Practice still works then, until the page closes. */
export function save(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch { return false; }
}

/** Today as a day number, by the student's own clock. */
export function today(p: Progress) {
  const d = new Date();
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + p.shift;
}

/** Notes that the student practiced today. */
export function practiced(p: Progress): Progress {
  const d = today(p);
  return p.days.includes(d) ? p : { ...p, days: [...p.days.slice(-60), d] };
}

/** The day a started card comes back. 0 when it is waiting already: it was explained and not tested yet, or missed and not right since. */
export const dueDay = (c: Started) => c.s && !c.owed ? c.due : 0;

/** When a card comes back, in words. */
export function status(p: Progress, id: string) {
  const c = p.cards[id];
  if (!c) return '';
  if (!c.s) return 'Learning';
  const n = dueDay(c) - today(p);
  return n <= 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`;
}

export const LEVELS = { strong: 'Strong', learning: 'Learning', unseen: 'Not started' };
export type Level = keyof typeof LEVELS;

/** strong: the student would still remember it after three weeks. */
export function level(p: Progress, id: string): Level {
  const c = p.cards[id];
  return !c ? 'unseen' : c.s && c.s >= 21 ? 'strong' : 'learning';
}
