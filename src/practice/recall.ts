// Putting a rule back together: which piece is in which blank, and whether it is right.
import { shuffle } from '../cards/helpers';
import type { Html, Recall } from '../cards/types';

/** How a step went: right the first time, right the second time, or not. */
export type Result = 'first' | 'second' | 'missed';

/** The pieces to choose from, in a new order. */
export const pieces = ({ blanks, extra }: Recall): Html[] => shuffle([...blanks.map(b => b.piece), ...extra]);

export interface Try {
  /** The piece in each blank, as an index in the bank. */
  filled: (number | null)[];
  /** The blanks marked wrong. Their pieces go back to the bank when the student picks the next one. */
  wrong: number[];
  /** The blanks that were right in the first try. They keep their pieces. */
  fixed: number[];
  /** The pieces shown to go in no blank. */
  out: number[];
  tries: number;
  said: Html;
  over?: Result;
}

export const begin = ({ blanks }: Recall): Try => ({ filled: blanks.map(() => null), wrong: [], fixed: [], out: [], tries: 0, said: '' });

export const isFull = (t: Try) => !t.filled.includes(null);

/** The blanks that hold a wrong piece. */
function mistakes({ blanks }: Recall, bank: Html[], filled: Try['filled']): number[] {
  const free = blanks.filter(b => b.any).map(b => b.piece);
  return filled.flatMap((at, k) => {
    const piece = at === null ? undefined : bank[at], { piece: right, any } = blanks[k];
    if (!any) return piece === right ? [] : [k];
    const spot = piece === undefined ? -1 : free.indexOf(piece);
    if (spot < 0) return [k];
    free.splice(spot, 1);
    return [];
  });
}

/** Puts a piece in the first empty blank. A rule with one blank is checked at once. */
export function place(r: Recall, bank: Html[], t: Try, at: number): Try {
  const filled = t.filled.map((piece, k) => t.wrong.includes(k) ? null : piece), blank = filled.indexOf(null);
  if (t.over || blank < 0 || filled.includes(at) || t.out.includes(at)) return t;
  filled[blank] = at;
  const next = { ...t, filled, wrong: [], said: '' };
  return filled.length === 1 ? check(r, bank, next) : next;
}

/** Empties a blank. */
export const takeBack = (t: Try, blank: number): Try => t.over || t.fixed.includes(blank) ? t
  : { ...t, filled: t.filled.map((piece, k) => k === blank ? null : piece), wrong: t.wrong.filter(k => k !== blank), said: '' };

export function check(r: Recall, bank: Html[], t: Try): Try {
  if (t.over || !isFull(t) || t.wrong.length) return t;
  const wrong = mistakes(r, bank, t.filled);
  if (!wrong.length) return { ...t, over: t.tries ? 'second' : 'first', said: '<b class="ok">Right.</b>' };
  const reason = wrong.map(k => r.no[bank[t.filled[k] ?? -1]]).find(Boolean) ?? 'The red pieces are in the wrong place.';
  const out = [...t.out, ...wrong.flatMap(k => { const at = t.filled[k]; return at !== null && r.extra.includes(bank[at]) ? [at] : []; })];
  // A second try has to be a real choice.
  if (t.tries || (r.blanks.length === 1 && bank.length - out.length < 2)) return { ...t, wrong, over: 'missed', said: reason };
  return { ...t, wrong, fixed: t.filled.flatMap((_, k) => wrong.includes(k) ? [] : [k]), out, tries: 1, said: `<b class="bad">Not quite.</b> ${reason} Try once more.` };
}
