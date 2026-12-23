// One card: its page, and practice with only that rule.
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import type { Card } from '../cards/types';
import { status } from '../practice/progress';
import type { Result } from '../practice/recall';
import { useApp } from './app';
import { Body, Brief, Tag, Title } from './bits';
import { Back, Next } from './icons';
import { neighbors } from './library';
import { Top } from './player';
import { ProblemView } from './problem';

export function CardPage({ card }: { card: Card }) {
  const { s: { progress } } = useApp(), params = { id: card.id }, walks = !!(card.lesson || card.demo), when = status(progress, card.id), [before, after] = neighbors(progress, card);
  return (
    <article className="card">
      <Tag card={card} />
      <Title text={card.name} />
      {walks ? <Brief card={card} /> : <Body card={card} />}
      <div className="acts">
        {walks && <Link to="/cards/$id/lesson" params={params} id="go" className="btn main">See it step by step</Link>}
        <Link to="/cards/$id/practice" params={params} id="try" className={walks ? 'btn' : 'btn main'}>Practice this rule</Link>
      </div>
      <p className="when">{!when ? 'This rule has not come up in your daily practice yet.' : when === 'Learning' ? 'You are learning this rule.' : `You practice this rule again ${when === 'Today' ? 'today' : when === 'Tomorrow' ? 'tomorrow' : when.toLowerCase()}.`}</p>
      <nav className="turn" aria-label="More cards">
        {before && <Link to="/cards/$id" params={{ id: before.id }} className="prev"><Back /><span>{before.name}</span></Link>}
        {after && <Link to="/cards/$id" params={{ id: after.id }} className="next"><span>{after.name}</span><Next /></Link>}
      </nav>
    </article>
  );
}

/** One problem after another about the same rule, as many as the student wants. It does not change when the card comes back. */
export function FreePractice({ card }: { card: Card }) {
  const [round, setRound] = useState(() => ({ n: 0, problem: card.gen() })), [score, setScore] = useState({ right: 0, asked: 0 });
  const onAnswer = (result: Result) => setScore({ right: score.right + (result === 'missed' ? 0 : 1), asked: score.asked + 1 });
  return (
    <>
      <Top exit={{ to: '/cards/$id', params: { id: card.id } }}><span className="name">{card.name}</span><span className="count">{score.asked > 0 && `${score.right} of ${score.asked} right`}</span></Top>
      <ProblemView key={round.n} card={card} problem={round.problem} cold onAnswer={onAnswer} onNext={() => setRound({ n: round.n + 1, problem: card.gen() })} />
    </>
  );
}
