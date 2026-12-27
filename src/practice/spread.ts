// Moves a review to a quieter day nearby, so that many rules do not come back together.
const MAX = 365;

/** How far a review can move, in days either way: up to 2 after a week, 3 after three weeks, 5 after two months and 9 after five months. Anki uses the same ranges. */
const reach = (gap: number) => 1 + 0.15 * (Math.min(gap, 7) - 2.5) + 0.1 * Math.max(0, Math.min(gap, 20) - 7) + 0.05 * Math.max(0, gap - 20);

/** The first and the last gap a review can get. One day stays one day, and two days can become three. */
export function range(gap: number): [number, number] {
  if (gap < 2) return [gap, gap];
  if (gap === 2) return [2, 3];
  return [Math.round(gap - reach(gap)), Math.min(MAX, Math.round(gap + reach(gap)))];
}

/** The gap whose day has the fewest reviews. When days tie, the one closest to the planned gap wins, and then the earlier one. load: how many reviews the day after a gap has already. */
export function spread(gap: number, load: (gap: number) => number): number {
  const [from, to] = range(gap), gaps = Array.from({ length: to - from + 1 }, (_, k) => from + k);
  return gaps.sort((a, b) => load(a) - load(b) || Math.abs(a - gap) - Math.abs(b - gap) || a - b)[0];
}
