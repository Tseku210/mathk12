// Checks the content of the cards: makes many problems of every kind and looks for mistakes in them.
// It works out every sum it can read, in problems, solutions and explanations. Run: pnpm check, or pnpm check atri mean
import { runnerImport } from 'vite';

const load = async name => (await runnerImport(new URL(`../src/${name}.ts`, import.meta.url).pathname, { configFile: false, logLevel: 'error' })).module;
const [{ PROBLEMS }, { WALKS }, { CARDS, nameOf }, { ALIKE }, { same, decimals, answer }, { parse }] = await Promise.all(['cards/problems/index', 'cards/walks/index', 'cards/deck', 'cards/alike', 'practice/answer', 'cards/helpers'].map(load));

const RUNS = 300, asked = process.argv.slice(2), faults = new Map(), notes = new Map(), stepless = new Set(), silent = [];
const add = (to, where, what, sample) => { const key = `${where}: ${what}`; if (!to.has(key)) to.set(key, sample); };

// ---- Reading math

/** HTML as plain math, with fractions as (a)/(b) and powers as ^. */
const plain = html => html.replace(/(\d)(<span class="fr"><span>\d+<\/span><span>\d+<\/span><\/span>)/g, '($1+$2)').replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '(($1)/($2))').replace(/<sup>(.*?)<\/sup>/g, '^($1)').replace(/²/g, '^(2)').replace(/³/g, '^(3)').replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const code = text => text.replace(/(\d),(?=\d{3})/g, '$1').replace(/×|·/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/\^/g, '**').replace(/√\(([^()]*)\)/g, 'Math.sqrt($1)').replace(/√(\d+(\.\d+)?)/g, 'Math.sqrt($1)').replace(/∛(\d+)/g, 'Math.cbrt($1)').replace(/\|([^|]*)\|/g, 'Math.abs($1)').replace(/π/g, '(Math.PI)').replace(/[$°]/g, '');
/** What it is worth. Undefined when there is something in it besides numbers. */
function value(text) {
  let s = code(text.trim()).replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
  if (!/\d/.test(s) || !/^[\d\s.+*/()-]*$/.test(s.replace(/Math\.(sqrt|cbrt|abs|PI)/g, ''))) return;
  s = s.replace(/(\d|\))\s*(?=\(|Math)/g, (m, d, at) => /Math\.\w*$/.test(s.slice(0, at + m.length)) ? m : `${d}*`).replace(/\)\s*(?=\d)/g, ')*').replace(/(^|[^\w.)\s]|[(*/+-]\s*)\s*-\s*([\w.]+(?:\([^()]*\))?|\([^()]*\))\s*\*\*/g, '$1 -1*$2**');
  try { const n = Function(`return ${s}`)(); return Number.isFinite(n) ? n : undefined; } catch { return; }
}
const close = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a));
/** A sum in a sentence, such as "4 × 5 = 20". */
const SUM = /(?<![\w.,/^√∛)|%]|[<>+×÷−·%-]\s?)(?:[−|($√∛]|\d)[\d\s.,()+×÷−·|√∛$%^/π]*(?:=[\d\s.,()+×÷−·|√∛$%^/π]+)+/g;
const sums = html => [...plain(html).matchAll(SUM)].flatMap(m => {
  const next = plain(html).slice(m.index + m[0].length), before = plain(html).slice(0, m.index);
  // Part of something longer, such as 2x = 6, or 7 = 7x.
  if (/^\s?[\p{L}?<>≈…°(]/u.test(next) && !/^\s(and|so|or|is|of|to|in|left|with|cm|mm|m|km|g|kg|mg|L|mL|miles|hours|cents|square|cubic|more|times|for|because|which|that|parts|equal|on|then|here|a|the)\b/.test(next) || /\b(log|ln|sin|cos|tan)\S*\s$|[−+×÷]\s?$/.test(before) || m[0].startsWith('−') && /[\d)%]\s$/.test(before) || /[\p{L}?)]\s?$/u.test(before) && !/\s[\p{L}]{2,}\s$|[.,:]\s$/u.test(` ${before}`)) return [];
  return [m[0].replace(/[\s.,(]+$/, '')];
});
const falseSum = html => sums(html).find(sum => { const all = sum.split('=').map(value); return all.every(v => v !== undefined) && all.some(v => !close(v, all[0])) && !/left over|remainder/.test(html); });

// ---- What every text keeps to

const texts = o => typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(texts) : [];
function checkText(where, all, sample) {
  for (const text of all) {
    if (/NaN|undefined|Infinity|\[object/.test(text)) add(faults, where, 'says NaN or undefined', text);
    if (/[1-9]\d*\.\d{8,}|\d\.\d{12,}/.test(text.replace(/<svg.*?<\/svg>/gs, '').replace(/\w+="[^"]*"/g, ''))) add(faults, where, 'has a number that is not rounded', text);
    if (/—/.test(text)) add(faults, where, 'has a long dash', text);
    if (/\ba (8\d*|11|18)(?![\d,.]*\d)|\ban (?!8|11\b|18\b)\d/i.test(plain(text))) add(faults, where, 'says a for an, or an for a', text);
    const many = plain(text).match(/(?<![\d.,/)×÷+−^] ?)\b1 (?!less|is|was|has|plus|minus|times|across|goes|makes|gives|stays|comes|does|means|leaves|fits|divides|stands|says|as|changes|becomes|counts)([a-z]+s)\b(?! than)/); if (many) add(faults, where, 'says 1 of something in the plural', `${many[0]}   in   ${text}`);
    if (/(^|[^\d.])-\d/.test(text.replace(/<svg.*?<\/svg>/gs, '').replace(/<[^>]*>/g, ''))) add(faults, where, 'has a hyphen for a minus sign (use neg)', text);
    if (/\+ −\d|− −\d/.test(plain(text))) add(faults, where, 'has two signs in a row (use par)', text);
    const wrong = falseSum(text); if (wrong) add(faults, where, 'has a sum that is not true', `${wrong}   in   ${text}`);
  }
}

/** Lines of math: each one has to follow from the one above. */
function checkLines(where, stops) {
  let above, worth;
  stops.forEach(({ line, clear, say }, i) => {
    if (clear) above = worth = undefined;
    if (!say) add(faults, where, 'has a step that says nothing', line);
    if (!line) return;
    const bare = s => plain(s).replace(/^\s*=/, '').replace(/\s/g, ''), text = plain(line).trim();
    if (above?.includes('<u>') && line.includes('<b>') && bare(above.replace(/<u>.*?<\/u>/g, '')) !== bare(line.replace(/<b>.*?<\/b>/g, ''))) add(where.endsWith('walk') ? notes : faults, where, 'changes more in a line than what is in <u> and <b>', `${plain(above)}   →   ${text}`);
    if (above && !above.includes('<u>') && line.startsWith('= ')) add(notes, where, 'the line above a new one has nothing in <u>', `${plain(above)}   →   ${text}`);
    if (plain(line).length > (where.endsWith('walk') ? 40 : 32) && !line.includes('class="fr"')) add(notes, where, 'a line that is long for a phone', text);
    if (!/≈/.test(text)) {
      const sides = text.replace(/^=/, '').split('=').map(value), known = sides.filter(v => v !== undefined);
      if (known.some(v => !close(v, known[0])) && sides.length === known.length) add(faults, where, 'has a line that is not true', text);
      if (text.startsWith('=') && worth !== undefined && known.length && !close(known[0], worth)) add(faults, where, 'has a line that is not equal to the one above', `${plain(above)}   →   ${text}`);
      if (known.length) worth = known.at(-1); else worth = undefined;
    } else worth = undefined;
    above = line;
  });
}

// ---- Each kind of problem

const canType = (x, frac) => frac || Math.abs(x * 1e4 - Math.round(x * 1e4)) < 1e-6;
function checkProblem(where, p) {
  const bad = (what, sample = p.q) => add(faults, where, what, sample);
  const { steps, pic, lines, ...rest } = p;
  checkText(where, texts(p.kind === 'mistake' ? rest : { ...rest, lines }));
  if (!p.q || !p.how) bad('needs q and how');
  if (pic && !/role="img" aria-label="[^"]+"/.test(pic)) bad('has a picture without words for a screen reader (use figures.ts)');
  if (pic && /<text[^>]*>[^<]*<(i|sup|span)\b/.test(pic)) bad('has HTML in the text of a picture', pic.match(/<text[^>]*>[^<]*<(i|sup|span)\b.*?<\/text>/)?.[0]);
  if (!steps?.length) stepless.add(where);
  else {
    if (steps.some(s => s.ask || s.clear === 'more')) bad('has ask or more in its steps, which are for walks');
    if (!steps.some(s => s.line)) bad('has steps without a line of math');
    checkText(where, steps.map(s => s.say)); checkLines(where, steps);
    const end = steps.slice(-2).map(s => `${plain(s.line ?? '')} ${plain(s.say)}`).join(' ').replace(/(\d),(?=\d{3})/g, '$1');
    if (p.kind === undefined) { const a = p.choices ? plain(p.a) : p.show ? plain(p.show) : `${Math.abs(+p.a.toFixed(4))}`; if (!end.replace(/\s/g, '').includes(a.replace(/(\d),(?=\d{3})/g, '$1').replace(/\s/g, '').replace(/^[−$]/, ''))) add(notes, where, 'the answer is not in the last two steps', `${plain(p.q)} ${a} · ${end}`); }
  }
  checkText(where, [answer(p)]);
  if (p.kind === 'mistake') {
    if (!Number.isInteger(p.a) || p.a < 1 || p.a >= lines.length) bad('has its mistake in no line');
    if (new Set(lines).size < lines.length) bad('has the same line twice', lines.map(plain).join(' | '));
    if (lines.length < 3) bad('needs at least 3 lines');
    if (!p.why) bad('needs why');
    // Where the lines are sums, the first one that is off has to be the mistake.
    const worth = lines.map(l => { const all = plain(l).replace(/^\s*=/, '').split('=').map(value); return all.includes(undefined) || /≈/.test(l) ? undefined : all; });
    if (worth.every(Boolean)) {
      const chained = lines.slice(1).every(l => plain(l).trim().startsWith('=')), off = chained ? worth.findIndex((w, k) => k && !close(w[0], worth[k - 1].at(-1))) : worth.findIndex(w => w.some(v => !close(v, w[0])));
      if (off !== p.a && (off > 0 || chained)) bad('has its first wrong sum in another line', `${lines.map(plain).join(' | ')} (says line ${p.a + 1})`);
    }
  } else if (p.kind === 'place') {
    const near = p.near ?? 0, k = (p.a - p.from) / p.snap;
    if (!(p.from < p.to && p.a >= p.from && p.a <= p.to)) bad('has its answer off the line');
    if (Math.abs(k - Math.round(k)) > 1e-6 && near < p.snap / 2) bad('has an answer that the mark cannot reach');
    if ((p.to - p.from) / p.snap > 400) bad('has steps that are too small');
    if (p.marks.some(([n]) => n < p.from || n > p.to)) bad('has a number off the line');
    if (p.marks.some(([n]) => Math.abs(n - p.a) < 1e-9)) bad('has the answer written on the line');
    if (!p.show) bad('needs show');
  } else if (p.kind === 'all') {
    if (p.all.length < 3 || !p.all.some(o => o.fits) || p.all.every(o => o.fits)) bad('needs 3 or more things to pick from, and some that fit', p.all.map(o => plain(o.x)).join(' | '));
    if (new Set(p.all.map(o => o.x)).size < p.all.length) bad('has the same thing twice', p.all.map(o => plain(o.x)).join(' | '));
    if (p.all.some(o => !o.why)) bad('needs why for each');
  } else if (p.choices) {
    if (new Set(p.choices).size < p.choices.length) bad('has the same choice twice', p.choices.map(plain).join(' | '));
    if (!p.choices.includes(p.a)) bad('has no right choice', `${plain(p.q)} ${p.a}: ${p.choices.map(plain).join(' | ')}`);
  } else {
    if (!Number.isFinite(p.a)) bad('has no number for an answer');
    if (!canType(p.a, p.frac)) bad('has an answer that nobody can type (round it, or set frac)', `${plain(p.q)} ${p.a}`);
    if (p.show) { const shown = parse(plain(p.show).replace(/\(\((.*?)\)\/\((.*?)\)\)/, ' $1/$2').replace(p.unit ?? '', '')); if (Number.isFinite(shown) && !same(shown, p.a, decimals(p.show))) bad('shows another answer than it wants', `${plain(p.q)} ${p.a} ≠ ${plain(p.show)}`); }
  }
}

// ---- All cards

const only = id => !asked.length || asked.includes(id), kinds = {};
for (const card of CARDS) {
  const { id, g } = card;
  if (!only(id)) continue;
  const all = new Set(), what = [];
  PROBLEMS[id].forEach((make, k) => {
    const mine = new Set();
    for (let run = 0; run < RUNS; run++) {
      let p;
      try { p = make(); } catch (e) { add(faults, `${id} ${k + 1}`, 'throws', String(e)); break; }
      checkProblem(`${id} ${k + 1}`, p); mine.add(nameOf(p)); all.add(nameOf(p));
      if (!run) { const kind = p.kind ?? (p.choices ? 'choice' : 'number'); what.push(p.pic ? `${kind}+picture` : kind); }
    }
    if (mine.size < 3) add(notes, `${id} ${k + 1}`, `makes only ${mine.size} different problems`, '');
  });
  if (all.size < 10) add(notes, id, `makes only ${all.size} different problems, so its round is short`, '');
  const w = WALKS[id];
  if (w) { checkText(`${id} walk`, w.flatMap(s => [s.say, s.ask ?? '', ...(s.miss ?? []).map(m => m[1])])); checkLines(`${id} walk`, w); if (!w.some(s => s.ask)) silent.push(id); }
  (kinds[g] ??= []).push(`${id} (${what.join(', ')})`);
}
/** Times tricks: the number each one is for, or 0 when it is for many. A problem with the number of another one could be solved with that. */
const TRICKS = { x4: 4, x5: 5, x9: 9, x11: 11, x25: 25, x99: 99, sq5: 0 };
for (const id of Object.keys(TRICKS).filter(only)) for (const make of PROBLEMS[id]) for (let run = 0; run < RUNS; run++) {
  const p = make(), numbers = p.kind ? [] : plain(p.q).replace(/,(?=\d{3})/g, '').match(/\d+/g) ?? [], other = Object.keys(TRICKS).find(k => k !== id && numbers.includes(`${TRICKS[k]}`));
  if (other) add(faults, id, `can be solved with ${other}, and mixed practice asks which rule it needs`, p.q);
}
const inGroup = new Set();
for (const { id: group, rules } of ALIKE) for (const id of Object.keys(rules)) {
  if (inGroup.has(id)) add(faults, id, 'is in two groups of alike.ts', group); inGroup.add(id);
  if (Object.keys(rules).length < 2) add(faults, group, 'is a group of one', id);
  if (PROBLEMS[id][0]().kind) add(faults, id, 'has no plain question first, and mixed practice needs one', group);
}

for (const [g, list] of Object.entries(kinds)) console.log(`Grade ${+g || 'K'}: ${list.join(', ')}`);
const print = (title, all) => { if (all.size) console.log(`\n${title} (${all.size})\n${[...all].map(([what, sample]) => `  ${what}${sample ? `\n      ${plain(String(sample)).slice(0, 220)}` : ''}`).join('\n')}`); };
if (stepless.size) console.log(`\nNo steps: ${[...stepless].join(', ')}`);
if (silent.length) console.log(`\nWalks that ask nothing: ${silent.join(', ')}`);
print('To look at', notes); print('Wrong', faults);
if (faults.size) process.exit(1);
console.log(`\nNothing wrong in ${Object.values(kinds).flat().length} cards.`);
