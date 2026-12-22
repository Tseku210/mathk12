import { useState } from 'react';
import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { GRADES } from '../cards/rules';
import type { Card, Kind } from '../cards/types';
import { FIG, KINDS } from '../cards/visuals';
import { closeList, erase, openCard, pickGrade, pickKind, why } from '../practice/practice';
import type { Screen, State } from '../practice/practice';
import { status } from '../practice/progress';
import { picked } from '../practice/queue';
import type { Act } from './app';
import { Body, Brief, Picture, Rule, Tag, Title, Words } from './bits';
import { DemoPlay, DemoStage, useDemo } from './demo';
import { html, mainKeys, useKeys, useMountEffect } from './hooks';

const kinds = Object.keys(KINDS) as Kind[];

export function Library({ s, y, act }: { s: State; y: number; act: Act }) {
  const [sure, setSure] = useState(false);
  const { grades } = s.progress, cards = picked(s.progress), shown = cards.filter(c => !s.kind || c.kind === s.kind);
  useMountEffect(() => {
    document.body.classList.add('list');
    if (y) scrollTo(0, y);
    return () => document.body.classList.remove('list');
  });
  useKeys({ Escape: () => act(closeList) });

  const grade = (g: number | 'all') => (e: MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    flushSync(() => { setSure(false); act(s => pickGrade(s, g)); });
    scrollTo(0, 0);
    button.focus();
  };
  // The page stays where it is, even when the list below gets shorter.
  const kind = (k: Kind) => (e: MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget, at = scrollY;
    flushSync(() => { setSure(false); act(s => pickKind(s, k)); });
    scrollTo(0, at);
    button.focus({ preventScroll: true });
  };
  return (
    <>
      <Title text="All cards" />
      <p>New cards come from the grades you pick. Cards already started keep coming back, whatever their grade.</p>
      <div id="grades">
        {GRADES.map((name, g) => <button key={g} aria-label={name} aria-pressed={grades.includes(g)} onClick={grade(g)}>{g || 'K'}</button>)}
        <button aria-pressed={grades.length === GRADES.length} onClick={grade('all')}>All</button>
      </div>
      <div id="kinds" aria-label="Show one type">
        {kinds.map(k => <button key={k} className={k} aria-pressed={s.kind === k} onClick={kind(k)}><b>{KINDS[k][0]} <span>{cards.filter(c => c.kind === k).length}</span></b><small>{KINDS[k][1]}</small></button>)}
      </div>
      <div id="list">
        {shown.length ? grades.map(g => <Grade key={g} name={GRADES[g]} cards={shown.filter(c => c.g === g)} s={s} act={act} />) : <p>None of this type in the grades you picked.</p>}
      </div>
      <p className="keys">Keyboard shortcuts: Space or Enter for the main button, T for Test me, the number keys to pick an answer or a piece, Backspace to take a piece back, Esc to go back.</p>
      <div className="acts"><button id="wipe" onClick={() => sure ? act(erase) : setSure(true)}>{sure ? 'Erase everything? Click again' : 'Erase progress'}</button></div>
    </>
  );
}

const Grade = ({ name, cards, s, act }: { name: string; cards: Card[]; s: State; act: Act }) => cards.length > 0 && (
  <>
    <h2>{name} <span>{cards.length}</span></h2>
    <div className="tiles">{kinds.flatMap(k => cards.filter(c => c.kind === k)).map(c => (
      <button key={c.id} className={`tile ${c.kind}`} onClick={() => act(s => openCard(s, c, scrollY))}>
        <span className="pic">
          {c.fig && <Picture inside={FIG[c.fig]} />}
          {c.sym && <span className={c.sym.replace(/<[^>]*>/g, '').length > 13 ? 'sym long' : 'sym'} {...html(c.sym)} />}
        </span>
        <b>{c.name}</b>
        <span className="meta"><span className="k">{KINDS[c.kind][0]}</span><span>{status(s.progress, c.id)}</span></span>
      </button>
    ))}</div>
  </>
);

type CardScreen = Extract<Screen, { at: 'card' }>;
interface CardProps { screen: CardScreen; act: Act; onBack: () => void }

/** A card opened from the library. */
export function CardView(props: CardProps) {
  const { card } = props.screen;
  return (
    <>
      <Tag card={card} />
      <Title text={card.name} />
      <p {...html(card.ask)} />
      {card.lesson ? <LessonCard {...props} /> : card.demo ? <DemoCard {...props} demo={card.demo} /> : <PlainCard {...props} />}
    </>
  );
}

const Back = ({ onBack }: { onBack: () => void }) => <button id="bk" onClick={onBack}>Back</button>;

function LessonCard({ screen, act, onBack }: CardProps) {
  const go = () => act(s => why(s, screen));
  useKeys({ ...mainKeys(go), Escape: onBack });
  return <><Brief card={screen.card} /><div className="acts"><button id="go" className="main" onClick={go}>Show me why it works</button><Back onBack={onBack} /></div></>;
}

function DemoCard({ screen: { card }, demo, onBack }: CardProps & { demo: NonNullable<Card['demo']> }) {
  const player = useDemo(demo), go = player.last ? player.again : player.next;
  useKeys({ ...mainKeys(go), Escape: onBack });
  return (
    <>
      <Words card={card} />
      <Rule card={card} />
      <DemoStage player={player} />
      <div className="acts"><button id="go" className="main" onClick={go}>{player.last ? 'Watch again' : 'Next step'}</button><Back onBack={onBack} /></div>
      <DemoPlay player={player} />
    </>
  );
}

function PlainCard({ screen: { card }, onBack }: CardProps) {
  useKeys({ Escape: onBack });
  return <><Body card={card} /><div className="acts"><Back onBack={onBack} /></div></>;
}
