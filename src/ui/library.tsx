// All cards, with a search and filters. The filters are in the address, so that the Back button brings them back.
import { Link } from '@tanstack/react-router';
import { useRef } from 'react';
import { ALIKE } from '../cards/alike';
import { CARDS } from '../cards/deck';
import { GRADES, TOPICS } from '../cards/rules';
import type { Card, Grade, Kind, Topic } from '../cards/types';
import { FIG, KINDS } from '../cards/visuals';
import { toggle } from '../practice/practice';
import { status } from '../practice/progress';
import type { Progress } from '../practice/progress';
import { metIn, mine } from '../practice/queue';
import { useApp } from './app';
import { Grades, Picture, Title } from './bits';
import { html } from './hooks';
import { Search } from './icons';

export interface Filter {
  /** The words searched for. */
  q?: string;
  /** Left out: the student's own cards. */
  grade?: Grade[];
  type?: Kind;
}

const ALL: Grade[] = GRADES.map((_, g) => g), kinds = Object.keys(KINDS) as Kind[], topics = Object.keys(TOPICS) as Topic[];

/** Reads the filter from an address, where anything can be written. */
export function readFilter({ q, grade, type }: Record<string, unknown>): Filter {
  const asked = grade === 'all' ? ALL : [grade].flat(), some = ALL.filter(g => asked.includes(g));
  return {
    q: q ? String(q) : undefined,
    grade: some.length ? some : undefined,
    type: kinds.find(k => k === type),
  };
}

/** The cards by topic, in the order they are shown. */
export const shelves = (cards: Card[]) => topics.map(t => [t, cards.filter(c => c.t === t).sort((a, b) => a.g - b.g)] as const).filter(([, on]) => on.length);

/** The cards before and after this one in the library. */
export function neighbors(p: Progress, card: Card): [Card | undefined, Card | undefined] {
  const cards = shelves(p.grades.includes(card.g) || p.cards[card.id] ? mine(p) : CARDS.filter(c => c.g === card.g)).flatMap(([, on]) => on), k = cards.indexOf(card);
  return [cards[k - 1], cards[k + 1]];
}

const plain = (s: string) => s.replace(/<[^>]*>/g, '').toLowerCase();
/** The name of a topic finds its cards. Other words are looked for in the name and the question. */
const matches = (card: Card, q: string) => { const topic = topics.find(t => TOPICS[t].toLowerCase() === q.toLowerCase()); if (topic) return card.t === topic; const text = plain(`${card.name} ${TOPICS[card.t]} ${card.ask}`); return q.toLowerCase().split(/\s+/).every(word => text.includes(word)); };

/** "grades 6, 7 and 8" */
function span(grades: Grade[]) {
  const names = grades.map(g => g || 'K');
  return names.length === GRADES.length ? 'all grades' : names.length === 1 ? `grade ${names[0]}` : `grades ${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

export function Library({ filter, onFilter }: { filter: Filter; onFilter: (to: Filter) => void }) {
  const { s: { progress } } = useApp(), { q, grade, type } = filter, grades = grade ?? progress.grades, box = useRef<HTMLInputElement>(null);
  const search = (cards: Card[]) => q ? cards.filter(c => matches(c, q)) : cards, ofType = (cards: Card[]) => type ? cards.filter(c => c.kind === type) : cards;
  const found = search(grade ? CARDS.filter(c => grade.includes(c.g)) : mine(progress)), shown = ofType(found), elsewhere = shown.length ? 0 : ofType(search(CARDS)).length;
  // The groups with at least two of these cards, and at least two that the student can have met.
  const alike = q || type ? [] : ALIKE.filter(group => shown.filter(c => c.id in group.rules).length > 1 && metIn(progress, group).length > 1);
  const clear = () => { if (box.current) box.current.value = ''; onFilter({}); };
  return (
    <>
      <Title text="Cards" />
      <div className="filters">
        <label className="search"><Search /><input ref={box} type="search" defaultValue={q} placeholder="Search, such as area or slope" aria-label="Search cards" onChange={e => onFilter({ ...filter, q: e.target.value.trim() || undefined })} /></label>
        <details className="pick">
          <summary>{grade ? 'Showing' : 'My cards:'} {span(grades)}</summary>
          <Grades aria-label="Grades to show" on={grades} onPick={g => onFilter({ ...filter, grade: toggle(grades, g) })} />
          {grade && <button id="mine" className="link" onClick={() => onFilter({ ...filter, grade: undefined })}>Show my cards</button>}
        </details>
      </div>
      <div className="kinds" role="group" aria-label="Type of card">
        {kinds.map(k => <button key={k} className={k} aria-pressed={type === k} onClick={() => onFilter({ ...filter, type: type === k ? undefined : k })}>{KINDS[k][0]} <span>{found.filter(c => c.kind === k).length}</span></button>)}
      </div>
      {type && <p className="about">{KINDS[type][0]}: {KINDS[type][1].toLowerCase()}.</p>}
      <div id="list">
        {alike.length > 0 && <section><h2>Easy to mix up</h2><p className="about">Get problems from rules that look alike, and tell which rule each one needs.</p><div className="mixes">{alike.map(({ id, name }) => <Link key={id} to="/mix/$id" params={{ id }} className="btn">{name}</Link>)}</div></section>}
        {shelves(shown).map(([t, cards]) => <section key={t}><h2>{TOPICS[t]} <span>{cards.length}</span></h2><div className="tiles">{cards.map(card => <Tile key={card.id} card={card} />)}</div></section>)}
        {!shown.length && (elsewhere ? <div className="empty"><p>Nothing here, but {elsewhere === 1 ? '1 card in another grade matches' : `${elsewhere} cards in other grades match`}.</p><button id="wider" onClick={() => onFilter({ ...filter, grade: ALL })}>Show {elsewhere === 1 ? 'it' : 'them'}</button></div>
          : <div className="empty"><p>No card matches that.</p><button id="clear" onClick={clear}>Show my cards</button></div>)}
      </div>
    </>
  );
}

export function Tile({ card }: { card: Card }) {
  const { s: { progress } } = useApp();
  return (
    <Link to="/cards/$id" params={{ id: card.id }} className={`tile ${card.kind}`}>
      <span className="pic">
        {card.fig && <Picture inside={FIG[card.fig]} />}
        {card.sym && <span className={plain(card.sym).length > 13 ? 'sym long' : 'sym'} {...html(card.sym)} />}
      </span>
      <b>{card.name}</b>
      <span className="meta"><span className="k">{KINDS[card.kind][0]}</span><span>{status(progress, card.id)}</span></span>
    </Link>
  );
}
