// Reading what a student typed, and showing the right answer.
import type { Html, NumberProblem, Problem } from '../cards/types';

/** The number in "3/4", "1 1/2", "−2", "1,200" or "$5". NaN when there is none. */
export function parse(text: string) {
  const s = text.trim().replace(/[−–]/g, '-').replace(/[,$%°π\s]*$/, '').replace(/^\$/, '').replace(/,(?=\d{3})/g, '');
  const k = s.match(/^(-?)(?:(\d+)\s+)?(\d+)\s*\/\s*(-?\d+)$/);
  if (k) return +k[4] ? (k[1] ? -1 : 1) * ((+k[2] || 0) + +k[3] / +k[4]) : NaN;
  return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN;
}

const isDecimal = (x: number) => Math.abs(x * 1e4 - Math.round(x * 1e4)) < 1e-6;
/** Is x this answer? A decimal for a fraction may be rounded, such as 0.33 for 1/3. Another fraction that is close may not. */
export const same = (x: number, answer: number, { frac }: NumberProblem) => Math.abs(x - answer) <= (frac && isDecimal(x) ? Math.abs(answer) * .0101 : 1e-6);

export function shown(p: Problem): Html {
  if (p.choices) return p.a;
  const unit = p.unit ? (/^[a-z]/i.test(p.unit) ? ' ' : '') + p.unit : '';
  return p.show || (p.pre || '') + (p.a < 0 ? '−' : '') + Math.abs(p.a).toLocaleString('en-US', { maximumFractionDigits: 4 }) + unit;
}
