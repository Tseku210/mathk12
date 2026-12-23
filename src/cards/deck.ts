// Puts the card files together. rules.ts and rules-more.ts say what a card teaches. visuals.ts has its type, tile label
// and picture, recall.ts how a student puts the rule back together, clear.ts the plainer answers, and lessons.ts,
// demos.ts and the walks folder what takes a student through it.
import { CLEAR } from './clear';
import { DEMOS } from './demos';
import { whole } from './helpers';
import { LESSONS } from './lessons';
import { RECALL } from './recall';
import { RULES } from './rules';
import { MORE_RULES } from './rules-more';
import type { Card, Kind, Picture, Problem, Recall, Rule } from './types';
import { FIG, KIND, KINDS, SYM } from './visuals';
import { walk } from './walk';
import { WALKS } from './walks';

const rules = [...RULES, ...MORE_RULES], ids = new Set(rules.map(r => r.id));
const kindOf = new Map((Object.keys(KINDS) as Kind[]).flatMap(kind => KIND[kind].split(' ').map(id => [id, kind] as const)));
for (const id of [...kindOf.keys(), ...Object.keys({ ...SYM, ...RECALL, ...CLEAR, ...LESSONS, ...DEMOS, ...WALKS })]) if (!ids.has(id)) throw Error(`There is no card called ${id}`);

function problem(p: Problem): Problem {
  const said = { q: whole(p.q), how: whole(p.how) };
  if (p.choices) return { ...p, ...said, no: p.no && Object.fromEntries(Object.entries(p.no).map(([choice, why]) => [choice, whole(why)])) };
  return { ...p, ...said, tip: p.tip && whole(p.tip), miss: p.miss?.map(([answer, why]) => [answer, whole(why)]) };
}

/** Makes problems, but not the same one twice in a row. */
function fresh(gen: Rule['gen']): Rule['gen'] {
  const name = (p: Problem) => `${p.q} ${p.a}`;
  let last = '';
  return () => {
    let next = gen();
    for (let tries = 0; name(next) === last && tries < 20; tries++) next = gen();
    last = name(next);
    return problem(next);
  };
}

function card(rule: Rule): Card {
  const { id } = rule, kind = kindOf.get(id), recall = RECALL[id] as Recall | undefined;
  if (!kind) throw Error(`Give ${id} a type in visuals.ts`);
  if (!recall) throw Error(`Say how to recall ${id} in recall.ts`);
  const text = { ...rule, ...CLEAR[id] }, said = { ...text, rule: whole(text.rule), why: whole(text.why), ex: whole(text.ex), gen: fresh(text.gen) };
  return { ...said, kind, recall, sym: SYM[id], fig: rule.fig ?? (id in FIG ? id as Picture : undefined), lesson: LESSONS[id] ?? (id in WALKS ? walk(WALKS[id], said.why) : undefined), demo: DEMOS[id] };
}

export const CARDS = rules.map(card);
export const byId: Partial<Record<string, Card>> = Object.fromEntries(CARDS.map(c => [c.id, c]));
