// Puts the card files together. rules.ts and rules-more.ts say what a card teaches. visuals.ts has its type, tile label
// and picture, recall.ts how a student puts the rule back together, clear.ts the plainer answers, and lessons.ts,
// demos.ts and the walks folder what takes a student through it. The problems folder makes the questions, and alike.ts says
// which rules are easy to mix up.
import { ALIKE } from './alike';
import { CLEAR } from './clear';
import { DEMOS } from './demos';
import { shuffle, whole } from './helpers';
import { LESSONS } from './lessons';
import { PROBLEMS } from './problems';
import { RECALL } from './recall';
import { RULES } from './rules';
import { MORE_RULES } from './rules-more';
import type { Card, Html, Kind, Make, Picture, Problem, Recall, Rule } from './types';
import { FIG, KIND, KINDS, SYM } from './visuals';
import { walk } from './walk';
import { WALKS } from './walks';

const rules = [...RULES, ...MORE_RULES], ids = new Set(rules.map(r => r.id));
const kindOf = new Map((Object.keys(KINDS) as Kind[]).flatMap(kind => KIND[kind].split(' ').map(id => [id, kind] as const)));
for (const id of [...kindOf.keys(), ...Object.keys({ ...SYM, ...RECALL, ...CLEAR, ...LESSONS, ...DEMOS, ...WALKS, ...PROBLEMS, ...Object.assign({}, ...ALIKE.map(group => group.rules)) })]) if (!ids.has(id)) throw Error(`There is no card called ${id}`);

const wrapped = <K,>(all?: [K, Html][]): [K, Html][] | undefined => all?.map(([answer, why]) => [answer, whole(why)]);
function problem(p: Problem): Problem {
  const said = { q: whole(p.q), how: whole(p.how) };
  if (p.kind === 'mistake') return { ...p, ...said, lines: p.lines.map(whole), why: whole(p.why) };
  if (p.kind === 'all') return { ...p, ...said, all: p.all.map(o => ({ ...o, x: whole(o.x), why: whole(o.why) })) };
  if (p.kind === 'place') return { ...p, ...said, tip: p.tip && whole(p.tip), miss: wrapped(p.miss) };
  if (p.choices) return { ...p, ...said, a: whole(p.a), choices: p.choices.map(whole), no: p.no && Object.fromEntries(Object.entries(p.no).map(([x, why]) => [whole(x), whole(why)])) };
  return { ...p, ...said, tip: p.tip && whole(p.tip), miss: wrapped(p.miss) };
}

/** Two problems with the same name are the same problem. */
export const nameOf = (p: Problem) => JSON.stringify([p.q, p.pic, p.kind === 'all' ? p.all.map(o => o.x) : p.kind === 'mistake' ? p.lines : p.a]);

/** Makes problems, but not the same one twice in a row. The kinds of question take turns, in a new order each time around. */
function turns(makes: Make[]): Make {
  let left: Make[] = [], last = '';
  return () => {
    if (!left.length) left = shuffle(makes);
    const [make] = left.splice(0, 1);
    let next = make();
    for (let tries = 0; nameOf(next) === last && tries < 20; tries++) next = make();
    last = nameOf(next);
    return problem(next);
  };
}

function card(rule: Rule): Card {
  const { id } = rule, kind = kindOf.get(id), recall = RECALL[id] as Recall | undefined, makes = PROBLEMS[id] as Make[] | undefined;
  if (!kind) throw Error(`Give ${id} a type in visuals.ts`);
  if (!recall) throw Error(`Say how to recall ${id} in recall.ts`);
  if (!makes?.length) throw Error(`Give ${id} a problem in the problems folder`);
  const text = { ...rule, ...CLEAR[id] }, said = { ...text, rule: whole(text.rule), why: whole(text.why), ex: whole(text.ex), gen: turns(makes), plain: turns(makes.slice(0, 1)) };
  return { ...said, kind, recall, sym: SYM[id], fig: rule.fig ?? (id in FIG ? id as Picture : undefined), lesson: LESSONS[id] ?? (id in WALKS ? walk(WALKS[id], said.why) : undefined), demo: DEMOS[id] };
}

export const CARDS = rules.map(card);
export const byId: Partial<Record<string, Card>> = Object.fromEntries(CARDS.map(c => [c.id, c]));
