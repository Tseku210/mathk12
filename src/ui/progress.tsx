// How far the student is, and when each rule comes back.
import { Link } from '@tanstack/react-router';
import { byId } from '../cards/deck';
import { TOPICS } from '../cards/rules';
import type { Card } from '../cards/types';
import { LEVELS, level, status, today } from '../practice/progress';
import type { Level, Progress } from '../practice/progress';
import { mine } from '../practice/queue';
import { useApp } from './app';
import { Title } from './bits';
import { shelves } from './library';

const levels = Object.keys(LEVELS) as Level[];
const count = (p: Progress, cards: Card[]) => levels.map(l => [l, cards.filter(c => level(p, c.id) === l).length] as const);

const Meter = ({ p, cards }: { p: Progress; cards: Card[] }) => <span className="meter" aria-hidden="true">{count(p, cards).map(([l, n]) => n > 0 && <i key={l} className={l} style={{ flexGrow: n }} />)}</span>;

export function ProgressPage() {
  const { s: { progress } } = useApp(), d = today(progress), started = Object.keys(progress.cards).flatMap(id => byId[id] ?? []);
  const cards = mine(progress);
  // A rule that was explained and not tested yet comes back today.
  const due = (card: Card) => { const c = progress.cards[card.id]; return c?.s ? c.due : 0; };
  const groups: [string, Card[]][] = [
    ['Today', started.filter(c => due(c) <= d)], ['Tomorrow', started.filter(c => due(c) === d + 1)],
    ['This week', started.filter(c => due(c) > d + 1 && due(c) < d + 7)], ['Later', started.filter(c => due(c) >= d + 7)],
  ];
  return (
    <>
      <Title text="Progress" />
      <Meter p={progress} cards={cards} />
      <dl className="levels">{count(progress, cards).map(([l, n]) => <div key={l} className={l}><dt>{LEVELS[l]}</dt><dd>{n}</dd></div>)}</dl>
      <p className="note">A rule is strong when you would still remember it after 3 weeks.</p>
      <section>
        <h2>Topics</h2>
        <ul className="topics">{shelves(cards).map(([t, on]) => (
          <li key={t}><Link to="/cards" search={{ q: TOPICS[t] }}><b>{TOPICS[t]}</b><Meter p={progress} cards={on} /><span>{on.filter(c => progress.cards[c.id]).length} of {on.length} started</span></Link></li>
        ))}</ul>
      </section>
      <section>
        <h2>When rules come back</h2>
        {started.length ? groups.map(([name, on]) => on.length > 0 && (
          <div key={name}><h3>{name}</h3><ul className="rows">{on.sort((a, b) => due(a) - due(b)).map(c => (
            <li key={c.id}><Link to="/cards/$id" params={{ id: c.id }}><span>{c.name}</span><span>{name === 'Today' || name === 'Tomorrow' ? LEVELS[level(progress, c.id)] : status(progress, c.id)}</span></Link></li>
          ))}</ul></div>
        )) : <div className="empty"><p>Nothing here yet. The rules from your daily practice show up here.</p><Link to="/practice" className="btn main">Start practice</Link></div>}
      </section>
    </>
  );
}
