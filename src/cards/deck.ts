// Puts the card files together. rules.ts and rules-more.ts say what a card teaches. visuals.ts has its type, tile label
// and picture, recall.ts how a student puts the rule back together, clear.ts the plainer answers, and lessons.ts,
// demos.ts and the walks folder what takes a student through it.
import { CLEAR } from './clear';
import { DEMOS } from './demos';
import { LESSONS } from './lessons';
import { RECALL } from './recall';
import { RULES } from './rules';
import { MORE_RULES } from './rules-more';
import type { Card, Kind, Picture, Recall, Rule } from './types';
import { FIG, KIND, KINDS, SYM } from './visuals';
import { walk } from './walk';
import { WALKS } from './walks';

const rules = [...RULES, ...MORE_RULES], ids = new Set(rules.map(r => r.id));
const kindOf = new Map((Object.keys(KINDS) as Kind[]).flatMap(kind => KIND[kind].split(' ').map(id => [id, kind] as const)));
for (const id of [...kindOf.keys(), ...Object.keys({ ...SYM, ...RECALL, ...CLEAR, ...LESSONS, ...DEMOS, ...WALKS })]) if (!ids.has(id)) throw Error(`There is no card called ${id}`);

function card(rule: Rule): Card {
  const { id } = rule, kind = kindOf.get(id), recall = RECALL[id] as Recall | undefined;
  if (!kind) throw Error(`Give ${id} a type in visuals.ts`);
  if (!recall) throw Error(`Say how to recall ${id} in recall.ts`);
  const said = { ...rule, ...CLEAR[id] };
  return { ...said, kind, recall, sym: SYM[id], fig: rule.fig ?? (id in FIG ? id as Picture : undefined), lesson: LESSONS[id] ?? (id in WALKS ? walk(WALKS[id], said.why) : undefined), demo: DEMOS[id] };
}

export const CARDS = rules.map(card);
export const byId: Partial<Record<string, Card>> = Object.fromEntries(CARDS.map(c => [c.id, c]));
