// FSRS-6 with its published default weights, day-based, aiming for 90% recall.
const w = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
const MAX = 365, clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const decay = -w[20], factor = 0.9 ** (1 / decay) - 1;
const d0 = (g: Score) => w[4] - Math.exp(w[5] * (g - 1)) + 1;

/** 1 forgot, 2 hard, 3 good, 4 easy. */
export type Score = 1 | 2 | 3 | 4;

export interface Memory {
  /** Stability: how many days until recall falls to 90%. */
  s: number;
  /** Difficulty, 1 to 10. */
  d: number;
  /** The day it was last graded, and the day it comes back. */
  last: number;
  due: number;
}

/** The chance of remembering a card of stability s after some days. */
export const recall = (days: number, s: number) => (1 + factor * days / s) ** decay;

/** The card's memory after a review. Pass null for a first review. */
export function review(card: Memory | null, g: Score, today: number): Memory {
  let s, d;
  if (!card) { s = w[g - 1]; d = clamp(d0(g), 1, 10); }
  else {
    const r = recall(Math.max(0, today - card.last), card.s);
    const moved = card.d - w[6] * (g - 3) * (10 - card.d) / 9;
    d = clamp(w[7] * d0(4) + (1 - w[7]) * moved, 1, 10);
    s = g === 1
      ? Math.min(card.s / Math.exp(w[17] * w[18]), w[11] * card.d ** -w[12] * ((card.s + 1) ** w[13] - 1) * Math.exp(w[14] * (1 - r)))
      : card.s * (1 + Math.exp(w[8]) * (11 - card.d) * card.s ** -w[9] * (Math.exp(w[10] * (1 - r)) - 1) * (g === 2 ? w[15] : 1) * (g === 4 ? w[16] : 1));
    s = Math.max(s, 0.001);
  }
  return { s, d, last: today, due: today + clamp(Math.round(s), 1, MAX) };
}
