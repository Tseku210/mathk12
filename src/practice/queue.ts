// Which cards come today, and in what order.
import { alikeOf } from '../cards/alike';
import type { Alike } from '../cards/alike';
import { CARDS, byId } from '../cards/deck';
import { TOPICS } from '../cards/rules';
import { recall } from './fsrs';
import { today } from './progress';
import type { Progress } from './progress';

/** learn: a new card. test: one that is due. again: one that was missed and not right since. */
export interface Item {
  id: string;
  mode: 'learn' | 'test' | 'again';
  /** How far the student got with this card. teach and test: what they picked for a new card. missed: they could not recall the rule. */
  stage?: 'teach' | 'test' | 'missed';
  /** The rule was explained, and only the problem about it is left. */
  read?: true;
  /** One example was not enough, so the student gets one more. */
  more?: true;
  /** They put the rule back together, and only the problem went wrong. So only a problem comes back. */
  recalled?: true;
  /** The first try was wrong. It still counts when the student leaves and gets another problem. */
  slipped?: true;
}

const topic = (id: string) => byId[id]?.t;

/** The cards in the grades the student picked. */
export const picked = (p: Progress) => CARDS.filter(r => p.grades.includes(r.g));

/** The student's cards: the ones in their grades, and the ones they started before they changed the grades. */
export const mine = (p: Progress) => CARDS.filter(r => p.grades.includes(r.g) || p.cards[r.id]);

/** The cards of a group that the student can have met: up to their highest grade, and the ones they started. */
export const metIn = (p: Progress, { rules }: Alike) => CARDS.filter(({ id, g }) => id in rules && (p.cards[id] || g <= Math.max(...p.grades)));

/** The cards not started yet: lowest grade first, one topic at a time in rotation. */
export function unseen(p: Progress) {
  const cards = picked(p).sort((a, b) => a.g - b.g), topics = Object.keys(TOPICS).map(t => cards.filter(r => r.t === t)), out: string[] = [];
  for (let k = 0; out.length < cards.length; k++) for (const x of topics) if (x[k]) out.push(x[k].id);
  return out.filter(id => !p.cards[id]);
}

/** Today's queue. extra: new cards asked for on top of the daily ones. */
export function build(p: Progress, extra: number): Item[] {
  const d = today(p), all = Object.entries(p.cards);
  // Most-forgotten first. Rules that are easy to mix up come together, so that the student has to tell them apart. Otherwise the topic changes from one card to the next.
  const due = all.flatMap(([id, c]) => c.s && c.due <= d ? [{ id, r: recall(d - c.last, c.s) }] : []).sort((a, b) => a.r - b.r).map(x => x.id);
  const mixed: string[] = [];
  while (due.length) {
    const last = mixed.at(-1) ?? '', rules = alikeOf(last)?.rules ?? {}, alike = due.findIndex(id => id in rules);
    mixed.push(...due.splice(Math.max(0, alike < 0 ? due.findIndex(id => topic(id) !== topic(last)) : alike), 1));
  }
  // Missed and not right since, because the student left. These come first. One that is due is tested, so that it gets a grade.
  const owed = all.flatMap(([id, c]): Item[] => c.owed ? [c.due <= d ? { id, mode: 'test' } : { id, mode: 'again', recalled: c.owed === 'problem' || undefined }] : []);
  // A lesson that was left before its problem starts again.
  const taught = all.flatMap(([id, c]): Item[] => c.s ? [] : [{ id, mode: 'test', stage: c.taught ? undefined : 'teach' }]);
  const reviews = [...mixed.filter(id => !p.cards[id].owed).map((id): Item => ({ id, mode: 'test' })), ...taught];
  const news = unseen(p).slice(0, Math.max(0, p.perDay + extra - p.newN)).map((id): Item => ({ id, mode: 'learn' }));
  // Two reviews, then a new card.
  const queue = owed;
  while (reviews.length || news.length) queue.push(...reviews.splice(0, 2), ...news.splice(0, 1));
  return queue;
}

/** Asks a card again after the next two. */
export const later = (queue: Item[], item: Item) => [...queue.slice(0, 2), item, ...queue.slice(2)];
