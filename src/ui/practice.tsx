// A practice session: the screens of practice.ts, one at a time.
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { byId } from '../cards/deck';
import type { Card } from '../cards/types';
import { answered, enter, explained, jump, learnMore, next, slip, teach, test } from '../practice/practice';
import type { State } from '../practice/practice';
import { status } from '../practice/progress';
import { unseen } from '../practice/queue';
import { useApp } from './app';
import type { Act } from './app';
import { Body, Title, plural } from './bits';
import { DemoScreen } from './demo';
import { mainKeys, useKeys, useMountEffect } from './hooks';
import { LessonScreen } from './lesson';
import { Bar, Dock, Top } from './player';
import type { Exit } from './player';
import { ProblemView } from './problem';
import { Ask } from './recall';
import { WhatNext } from './today';

const HOME: Exit = { to: '/' };

export function Practice() {
  const { s, act } = useApp(), { screen, queue, visit } = s;
  useMountEffect(() => act(enter));
  if (screen.at === 'explain') return <Explain key={visit} card={screen.card} more={screen.more} exit={HOME} done="Try one" onDone={() => act(s => explained(s, screen.card))} />;
  return (
    <>
      {/* It stays from screen to screen, so that the bar moves. At the end it is full. */}
      <Top exit={HOME}><Bar done={s.bar} label="Today’s practice">{`${queue.length} left`}</Bar></Top>
      <Screen key={visit} screen={screen} act={act} />
    </>
  );
}

function Screen({ screen, act }: { screen: Exclude<State['screen'], { at: 'explain' }>; act: Act }) {
  if (screen.at === 'learn') return <Learn card={screen.card} act={act} />;
  if (screen.at === 'ask') return <Ask card={screen.card} bank={screen.bank} act={act} />;
  if (screen.at === 'problem') return <ProblemView {...screen} onMixUp={() => act(slip)} onSlip={() => act(slip)} onAnswer={result => act(s => answered(s, screen, result))} onNext={() => act(next)} />;
  return <Done />;
}

function Learn({ card, act }: { card: Card; act: Act }) {
  const onTeach = () => act(s => teach(s, card)), onTest = () => act(test);
  useKeys({ ...mainKeys(onTeach), t: onTest });
  return (
    <>
      <main className="play-area ask"><p className="new">New rule</p><Title text={card.ask} /></main>
      <Dock><button id="test" className="link" onClick={onTest}>I know this one. Test me.</button><span className="gap" /><button id="teach" className="main" onClick={onTeach}>Teach me</button></Dock>
    </>
  );
}

/** Explains a card. A lesson takes small steps to the rule. A demo walks through it. more: starts with one more example, because the first one was not enough. */
export function Explain({ more: starts, ...props }: { card: Card; exit: Exit; done: string; onDone: () => void; more?: boolean }) {
  const { card } = props, [more, setMore] = useState(starts);
  if (card.lesson) return <LessonScreen key={String(more)} {...props} lesson={card.lesson} more={more} onMore={() => setMore(true)} />;
  if (card.demo) return <DemoScreen {...props} demo={card.demo} />;
  return <ExplainPlain {...props} />;
}

function ExplainPlain({ card, exit, done, onDone }: { card: Card; exit: Exit; done: string; onDone: () => void }) {
  useKeys(mainKeys(onDone));
  return (
    <>
      <Top exit={exit} />
      <main className="play-area"><Title small text={card.ask} /><Body card={card} /></main>
      <Dock><span className="gap" /><button id="go" className="main" onClick={onDone}>{done}</button></Dock>
    </>
  );
}

function Done() {
  const { s, act } = useApp(), { tally, progress } = s, left = unseen(progress).length;
  // ?test in the address adds a button that jumps a day ahead.
  const testing = new URLSearchParams(location.search).has('test');
  return (
    <>
      <main className="play-area ask">
        <Title text="Done for today." />
        {tally.asked > 0 && <p>{plural(tally.cards.length, 'rule')} practiced, {tally.right} of {plural(tally.asked, 'problem')} right.</p>}
        {tally.cards.length > 0 && <ul className="rows">{tally.cards.map(id => <li key={id}><span>{byId[id]?.name}</span><span>{status(progress, id)}</span></li>)}</ul>}
        <WhatNext progress={progress} />
      </main>
      <Dock>
        {left > 0 && <button id="more" onClick={() => act(learnMore)}>Learn {Math.min(progress.perDay, left)} more</button>}
        {testing && <button id="skip" onClick={() => act(jump)}>Jump to tomorrow (for testing)</button>}
        <span className="gap" /><Link to="/" id="home" className="btn main">Done</Link>
      </Dock>
    </>
  );
}
