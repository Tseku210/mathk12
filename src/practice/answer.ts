// Checking what a student typed, and showing the right answer.
import { F } from '../cards/helpers';
import type { Html, NumberProblem, Problem } from '../cards/types';

/** How many decimals a typed number has. A fraction such as 3/4 has none. */
export const decimals = (text: string) => text.match(/^[^/]*\.(\d+)[^/]*$/)?.[1].length ?? 0;
/** Is x this answer? places: x may be rounded or cut off after this many decimals, such as 0.67 or 0.66 for 2/3. After only one it has to be close, such as 13.3 for 40/3. */
export function same(x: number, answer: number, places = 0) {
  const off = Math.abs(x - answer), shifted = Math.abs(answer) * 10 ** places + 1e-9, digits = Math.round(Math.abs(x) * 10 ** places);
  if (off <= 1e-6) return true;
  return places > 0 && digits > 0 && x * answer > 0 && (digits === Math.round(shifted) || digits === Math.trunc(shifted)) && (places > 1 || off <= Math.abs(answer) * .01);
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
