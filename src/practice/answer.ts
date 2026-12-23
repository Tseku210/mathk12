// Checking what a student typed, and showing the right answer.
import { F } from '../cards/helpers';
import type { Html, NumberProblem, Problem } from '../cards/types';

/** Is x this answer? A decimal for a fraction may be rounded or cut off, such as 0.67 or 0.66 for 2/3. With only one decimal it has to be close, such as 13.3 for 40/3. */
export function same(x: number, answer: number, { frac }: Pick<NumberProblem, 'frac'> = {}) {
  if (Math.abs(x - answer) <= 1e-6) return true;
  const decimals = String(x).split('.')[1]?.length;
  if (!frac || !decimals) return false;
  const shifted = answer * 10 ** decimals, digits = Math.round(x * 10 ** decimals);
  return (digits === Math.round(shifted) || digits === Math.trunc(shifted)) && (decimals > 1 || Math.abs(x - answer) <= Math.abs(answer) * .01);
}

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
