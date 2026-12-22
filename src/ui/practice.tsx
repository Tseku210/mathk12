// The screens of a practice session, except for the problem itself.
import type { Card, Demo } from '../cards/types';
import { explained, had, jump, know, learnMore, missed, reveal, teach, why } from '../practice/practice';
import type { Screen, State } from '../practice/practice';
import { today } from '../practice/progress';
import { NEW_PER_DAY, unseen } from '../practice/queue';
import type { Act } from './app';
import { Body, Brief, Rule, Title, Words } from './bits';
import { DemoPlay, DemoStage, useDemo } from './demo';
import { mainKeys, useKeys } from './hooks';
import { LessonScreen } from './lesson';

type At<K extends Screen['at']> = Extract<Screen, { at: K }>;

export function Learn({ card, act }: { card: Card; act: Act }) {
  const onNew = () => act(s => teach(s, card)), onKnow = () => act(s => know(s, card));
  useKeys({ ...mainKeys(onNew), k: onKnow });
  return <><Title text={card.ask} /><div className="acts"><button id="teach" className="main" onClick={onNew}>New to me</button><button id="know" onClick={onKnow}>I know this</button></div></>;
}

export function Ask({ card, act }: { card: Card; act: Act }) {
  const show = () => act(s => reveal(s, card));
  useKeys(mainKeys(show));
  return <><Title text={card.ask} /><div className="acts"><button id="rev" className="main" onClick={show}>Show the answer</button></div></>;
}

export function Reveal({ screen, act }: { screen: At<'reveal'>; act: Act }) {
  const { card } = screen, walk = card.lesson || card.demo;
  const onMiss = () => act(s => missed(s, card)), onHad = () => act(s => had(s, card));
  useKeys({ ArrowLeft: onMiss, ArrowRight: onHad });
  return (
    <>
      <Title small text={card.ask} />
      {walk ? <Brief card={card} /> : <Body card={card} />}
      <div className="acts">
        <button id="miss" onClick={onMiss}>I missed it</button>
        <button id="had" onClick={onHad}>I got it</button>
        {walk && <button className="link" id="why" onClick={() => act(s => why(s, screen))}>Show me why it works</button>}
      </div>
    </>
  );
}

/** The answer, explained. A lesson asks its way to the rule. A demo walks through it one step at a time. */
export function Explain({ screen, act }: { screen: At<'explain'>; act: Act }) {
  const { card } = screen, onDone = () => act(s => explained(s, screen)), done = screen.then === 'problem' ? 'Try one' : 'Back to the card';
  if (card.lesson) return <LessonScreen card={card} lesson={card.lesson} done={done} onDone={onDone} />;
  if (card.demo) return <ExplainDemo card={card} demo={card.demo} done={done} onDone={onDone} />;
  return <ExplainPlain card={card} onDone={onDone} />;
}

function ExplainPlain({ card, onDone }: { card: Card; onDone: () => void }) {
  useKeys(mainKeys(onDone));
  return <><Title small text={card.ask} /><Body card={card} /><div className="acts"><button id="go" className="main" onClick={onDone}>Try one</button></div></>;
}

function ExplainDemo({ card, demo, done, onDone }: { card: Card; demo: Demo; done: string; onDone: () => void }) {
  const player = useDemo(demo), go = player.last ? onDone : player.next;
  useKeys(mainKeys(go));
  return (
    <>
      <Title small text={card.ask} />
      <Words card={card} />
      <Rule card={card} />
      <DemoStage player={player} />
      <div className="acts"><button id="go" className="main" onClick={go}>{player.last ? done : 'Next step'}</button><button id="skip" hidden={player.last} onClick={onDone}>Skip</button></div>
      <DemoPlay player={player} />
    </>
  );
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function Done({ s, minutes, act }: { s: State; minutes: number; act: Act }) {
  const { tally, progress } = s, d = today(progress), left = unseen(progress).length;
  const dues = Object.values(progress.cards).flatMap(c => c.s ? [c.due] : []), first = dues.length ? Math.min(...dues) : 0;
  const by = (day: number) => plural(dues.filter(due => due <= day).length, 'review');
  // ?test in the address adds a button that jumps a day ahead.
  const test = new URLSearchParams(location.search).has('test');
  return (
    <>
      <Title text="Done for today." />
      {tally.asked > 0 && <p>{plural(tally.cards.length, 'card')} in {plural(minutes, 'minute')}, {tally.right} of {tally.asked} problems right.</p>}
      <p>{left
        ? `Tomorrow: ${by(d + 1)} and ${plural(Math.min(NEW_PER_DAY, left), 'new card')}.`
        : `Next: ${by(Math.max(first, d + 1))} ${first - d === 1 ? 'tomorrow' : `in ${first - d} days`}.`}</p>
      {left === 0 && <p>You have started every card in the grades you picked.</p>}
      {(left > 0 || test) && <div className="acts">
        {left > 0 && <button id="more" onClick={() => act(learnMore)}>Learn 3 more</button>}
        {test && <button id="skip" onClick={() => act(jump)}>Jump to tomorrow (for testing)</button>}
      </div>}
    </>
  );
}
