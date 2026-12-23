import { pick, rnd, slips } from '../helpers';
import type { Make } from '../types';
import { one } from './parts';

export const GRADEK2: Record<string, Make[]> = {
  ten: [
    () => { const k = rnd(1, 9); return { q: `${k} + ? = 10`, a: 10 - k, tip: `Hold up 10 fingers. Fold ${k} down. How many are still up?`, how: `${k} and ${10 - k} make 10.` }; },
  ],
  teen: [
    () => { const k = rnd(1, 9); return pick([{ q: `10 + ${k} = ?`, a: 10 + k, tip: `One ten and ${k} ones. Put the ${k} on top of the 0.`, how: `One ten and ${k} more is ${10 + k}.` }, { q: `${10 + k} is 10 and how many more?`, a: k, tip: 'The 1 in front is the ten. Look at the number behind it.', how: `${10 + k} is one ten and ${k} more.` }]); },
  ],
  onemore: [
    () => { const k = rnd(2, 19), up = pick([1, 1, -1]); return { q: `What is one ${up > 0 ? 'more' : 'less'} than ${k}?`, a: k + up, miss: [[k - up, up > 0 ? 'That is one less. Say the number that comes next.' : 'That is one more. Say the number before.']], how: up > 0 ? `The next number after ${k} is ${k + 1}.` : `The number before ${k} is ${k - 1}.` }; },
  ],
  plus0: [
    () => { const k = rnd(1, 10), f = pick([0, 1]); return { q: f ? `${k} + 0 = ?` : `0 + ${k} = ?`, a: k, how: `Adding 0 changes nothing, so it is still ${k}.` }; },
  ],
  sides: [
    () => { const [s, k] = pick([['triangle', 3], ['square', 4], ['rectangle', 4], ['hexagon', 6]]); return { q: `How many sides does a ${s} have?`, a: k, tip: 'Go around the shape and count every side.', how: `Go around and count: ${[1, 2, 3, 4, 5, 6].slice(0, k).join(', ')}. A ${s} has ${k} sides.` }; },
  ],
  flip: [
    () => { const p = rnd(1, 4), q = rnd(6, 9); return { q: `${p} + ${q} = ?`, a: p + q, tip: `${q} is bigger. Start there and count ${p} more.`, how: `Start at ${q} and count ${p} more: ${[1, 2, 3, 4].slice(0, p).map(k => q + k).join(', ')}.` }; },
  ],
  make10: [
    () => { const p = rnd(7, 9), q = rnd(12 - p, 9), big = Math.max(p, q), small = Math.min(p, q), need = 10 - big, other = `the ${p === q ? 'other ' : ''}${small}`; return { q: `${p} + ${q} = ?`, a: p + q, tip: `How many does ${big} need to make 10? Take them from ${other}.`, how: `${big} needs ${need} to make 10. Take ${need} from ${other}. That leaves ${small - need}. 10 + ${small - need} = ${p + q}.` }; },
  ],
  dbl1: [
    () => { const p = rnd(3, 9); return { q: `${p} + ${p + 1} = ?`, a: 2 * p + 1, miss: [[2 * p, `That is ${p} + ${p}. Add 1 more.`]], tip: `Start with ${p} + ${p}. Then add 1.`, how: `${p} + ${p} = ${2 * p}, and 1 more is ${2 * p + 1}.` }; },
  ],
  subadd: [
    () => { const p = rnd(6, 9), q = rnd(2, 9); return { q: `${p + q} − ${p} = ?`, a: q, miss: [[q + 1, `Do not count the ${p}. The first number you count is ${p + 1}.`]], tip: `Start at ${p} and count up to ${p + q}. How many more is that?`, how: `Think ${p} + ? = ${p + q}. Count up from ${p}: ${Array.from({ length: q }, (_, k) => p + 1 + k).join(', ')}. That is ${q} more. So ${p + q} − ${p} = ${q}.` }; },
  ],
  plus10: [
    () => { const k = rnd(11, 88), up = pick([1, 1, -1]); const t = Math.floor(k / 10), o = k % 10, stays = `The ones digit stays ${o}. That is ${k + 10 * up}.`; return { q: `${k} ${up > 0 ? '+' : '−'} 10 = ?`, a: k + 10 * up, miss: [[k - 10 * up, up > 0 ? 'You add a ten, so the tens digit goes up.' : 'You take a ten away, so the tens digit goes down.']], tip: '10 is one ten and no ones. So only the tens digit changes.', how: up > 0 ? `Add one ten: the tens digit goes from ${t} to ${t + 1}. ${stays}` : t > 1 ? `Take one ten away: the tens digit goes from ${t} to ${t - 1}. ${stays}` : `${k} has only 1 ten. Take it away. Just the ${o} is left.` }; },
  ],
  equal: [
    () => { const p = rnd(3, 9), q = rnd(2, 8), s = rnd(1, p + q - 1); return { q: `${p} + ${q} = ${s} + ?`, a: p + q - s, how: `The left side is ${p + q}, and ${s} + ${p + q - s} = ${p + q}.` }; },
  ],
  even: [
    () => { const e = pick([0, 1]), k = 2 * rnd(6, 48) + e; const bad = new Set<number>(); while (bad.size < 3) bad.add(2 * rnd(6, 48) + 1 - e); return { q: `Which number is ${e ? 'odd' : 'even'}?`, ...one(k, bad), no: Object.fromEntries([...bad].map(z => [z, `${z} ends in ${z % 10}, so it is ${e ? 'even' : 'odd'}.`])), how: `${k} ends in ${k % 10}, so it is ${e ? 'odd' : 'even'}.` }; },
  ],
  evenadd: [
    () => { const p = rnd(11, 89), q = rnd(11, 89); return { q: `Is ${p} + ${q} even or odd?`, a: (p + q) % 2 ? 'odd' : 'even', choices: ['even', 'odd'], how: `${p} is ${p % 2 ? 'odd' : 'even'} and ${q} is ${q % 2 ? 'odd' : 'even'}. ${(p + q) % 2 ? 'One of each gives odd' : 'Two alike give even'}.` }; },
  ],
  add9: [
    () => { const k = rnd(14, 88); return { q: `${k} + 9 = ?`, a: k + 9, how: `${k} + 10 = ${k + 10}, minus 1 is ${k + 9}.` }; },
  ],
  coins: [
    () => { const Q = rnd(0, 3), D = rnd(1, 3), N = rnd(1, 3), w = (k: number, s: string) => k ? `${k} ${s}${k > 1 ? 's' : ''}` : '', a = 25 * Q + 10 * D + 5 * N; let sum = 0; const count = ([[Q, 25, 'quarter'], [D, 10, 'dime'], [N, 5, 'nickel']] as const).filter(([k]) => k).map(([k, worth, s]) => `${sum ? 'Add' : 'Start with'} the ${k > 1 ? w(k, s) : s}: ${Array.from({ length: k }, () => sum += worth).join(', ')}.`).join(' '); return { q: `How many cents are ${[w(Q, 'quarter'), w(D, 'dime'), w(N, 'nickel')].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1')}?`, a, unit: '¢', miss: slips(a, [[25 * Q + 5 * D + 10 * N, 'You mixed up two coins. A dime is 10¢ and a nickel is 5¢.']]), tip: `${Q ? 'A quarter is 25¢, a' : 'A'} dime is 10¢ and a nickel is 5¢. Start with the coins worth the most and count on.`, how: `${count} That is ${a}¢.` }; },
  ],
  clock: [
    () => { const k = rnd(1, 11), fives = Array.from({ length: k }, (_, i) => 5 * i + 5); return { q: `The minute hand points at ${k}. How many minutes past the hour is it?`, a: 5 * k, miss: [[k, `The ${k} is a number on the clock. From one number to the next is 5 minutes.`]], tip: 'Say 5 at the 1 and 10 at the 2. Go on like this to the hand.', how: `Count by fives from the 12: ${fives.join(', ')}. It is ${5 * k} minutes past the hour.` }; },
  ],
  feet: [
    () => { const k = rnd(2, 5); return pick([{ q: `How many inches are in ${k} feet?`, a: 12 * k, miss: [[10 * k, 'A foot has 12 inches, not 10.']], tip: 'Add 12 for each foot.', how: `Each foot is 12 inches. Add 12 for each: ${[12, 24, 36, 48, 60].slice(0, k).join(', ')}.` }, { q: `How many centimeters are in ${k} meters?`, a: 100 * k, miss: [[10 * k, 'A meter has 100 centimeters, not 10.']], tip: 'Add 100 for each meter.', how: `Each meter is 100 centimeters. Add 100 for each: ${[100, 200, 300, 400, 500].slice(0, k).join(', ')}.` }]); },
  ],
};
