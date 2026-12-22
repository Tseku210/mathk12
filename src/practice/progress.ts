// What the browser remembers about a student between visits.
import { byId } from '../cards/deck';
import { GRADES } from '../cards/rules';
import type { Grade } from '../cards/types';
import type { Memory } from './fsrs';

const KEY = 'math-rules-v1';

/** A card that was started. It has no memory until it is graded, and n counts its grades. */
export type Started = (Memory & { n: number }) | { s?: undefined; n?: undefined };

export interface Progress {
  cards: Record<string, Started>;
  /** Days skipped with the test button. */
  shift: number;
  /** The last day of practice, and how many new cards that day had. */
  newDay: number;
  newN: number;
  /** The grades new cards come from. */
  grades: Grade[];
}

export const fresh = (): Progress => ({ cards: {}, shift: 0, newDay: 0, newN: 0, grades: [6, 7, 8] });

export function load(): Progress {
  const p = fresh();
  try {
    const o = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (o?.cards) {
      p.shift = +o.shift || 0; p.newDay = +o.newDay || 0; p.newN = +o.newN || 0;
      if (Array.isArray(o.grades)) { const g = GRADES.map((_, k) => k).filter(k => o.grades.includes(k)); if (g.length) p.grades = g; }
      for (const id in o.cards) if (byId[id]) p.cards[id] = o.cards[id];
    }
  } catch { /* Storage is blocked or damaged, so start fresh. */ }
  return p;
}

export function save(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* Storage is blocked. Practice still works until the page closes. */ }
}

/** Today as a day number, by the student's own clock. */
export function today(p: Progress) {
  const d = new Date();
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + p.shift;
}

/** When a card comes back, in words. */
export function status(p: Progress, id: string) {
  const c = p.cards[id];
  if (!c) return '';
  if (!c.s) return 'Learning';
  const n = c.due - today(p);
  return n <= 0 ? 'Due now' : n === 1 ? 'Tomorrow' : `In ${n} days`;
}
