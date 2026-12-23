// Checking what a student typed, and showing the right answer.
import { F } from '../cards/helpers';
import type { Html, NumberProblem, Problem } from '../cards/types';

const isDecimal = (x: number) => Math.abs(x * 1e4 - Math.round(x * 1e4)) < 1e-6;
/** Is x this answer? A decimal for a fraction may be rounded, such as 0.33 for 1/3. Another fraction that is close may not. */
export const same = (x: number, answer: number, { frac }: Pick<NumberProblem, 'frac'> = {}) => Math.abs(x - answer) <= (frac && isDecimal(x) ? Math.abs(answer) * .0101 : 1e-6);

function typed(p: NumberProblem): Html {
  const unit = p.unit ? (/^[a-z]/i.test(p.unit) ? ' ' : '') + p.unit : '';
  return p.show || (p.pre || '') + (p.a < 0 ? '−' : '') + Math.abs(p.a).toLocaleString('en-US', { maximumFractionDigits: 4 }) + unit;
}

/** Says what was right. */
export function answer(p: Problem): Html {
  if (p.kind === 'mistake') return `The mistake is in line ${p.a + 1}.`;
  if (p.kind === 'place') return `${p.show} is at the green mark.`;
  if (p.kind === 'all') { const fit = p.all.filter(o => o.fits).map(o => o.x); return `${fit.length > 1 ? 'These fit' : 'Only this fits'}: ${fit.join(fit.some(x => /,| and /.test(x)) ? '; ' : ', ')}${fit.at(-1)!.endsWith('…') ? '' : '.'}`; }
  if (p.choices && /^[A-Z][a-z]/.test(p.a)) return `The answer is “${p.a}”.`;
  return `The answer is ${p.choices ? p.a.replace(/^(-?\d+)\/(\d+)$/, (_, n, d) => F(n, d)) : typed(p)}.`;
}
