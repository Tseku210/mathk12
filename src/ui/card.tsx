// One card: its page, and practice with only that rule.
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { alikeOf } from '../cards/alike';
import { nameOf } from '../cards/deck';
import type { Card, Problem } from '../cards/types';
import { status } from '../practice/progress';
import { metIn } from '../practice/queue';
import type { Result } from '../practice/recall';
import { useApp } from './app';
import { Body, Brief, Rule, Tag, Title } from './bits';
import { Back, Next } from './icons';
import { neighbors } from './library';
import { Dock, Top } from './player';
import { ProblemView } from './problem';

export function CardPage({ card }: { card: Card }) {
  const { s: { progress } } = useApp(), params = { id: card.id }, walks = !!(card.lesson || card.demo), when = status(progress, card.id), [before, after] = neighbors(progress, card);
  const alike = alikeOf(card.id), met = alike ? metIn(progress, alike) : [];
  return (
    <article className="card">
      <Tag card={card} />
      <Title text={card.name} />
      {walks ? <Brief card={card} /> : <Body card={card} />}
      <div className="acts">
        {walks && <Link to="/cards/$id/lesson" params={params} id="go" className="btn main">See it step by step</Link>}
        <Link to="/cards/$id/practice" params={params} id="try" className={walks ? 'btn' : 'btn main'}>Practice this rule</Link>
        {alike && met.length > 1 && met.includes(card) && <Link to="/mix/$id" params={{ id: alike.id }} id="mix" className="btn">Mix with rules like it</Link>}
      </div>
      <p className="when">{!when ? 'This rule has not come up in your daily practice yet.' : when === 'Learning' ? 'You are learning this rule.' : `You practice this rule again ${when === 'Today' ? 'today' : when === 'Tomorrow' ? 'tomorrow' : when.toLowerCase()}.`}</p>
      <nav className="turn" aria-label="More cards">
        {before && <Link to="/cards/$id" params={{ id: before.id }} className="prev"><Back /><span>{before.name}</span></Link>}
        {after && <Link to="/cards/$id" params={{ id: after.id }} className="next"><span>{after.name}</span><Next /></Link>}
      </nav>
    </article>
  );
}

/** The problems of one round, all different. The plain question comes first. A card that has fewer than 10 gets a shorter round. */
function round(card: Card): Problem[] {
  const made = new Map<string, Problem>();
  for (let tries = 0; made.size < 10 && tries < 300; tries++) { const problem = tries ? card.gen() : card.plain(); made.set(nameOf(problem), problem); }
  return [...made.values()];
}

/** A round of problems about the same rule. The student can ask for another one. It does not change when the card comes back. */
export function FreePractice({ card }: { card: Card }) {
  const begin = () => ({ problems: round(card), at: 0, right: 0 }), [{ problems, at, right }, setRound] = useState(begin);
  const exit = { to: '/cards/$id', params: { id: card.id } } as const, total = problems.length, over = at === total;
  const onAnswer = (result: Result) => { if (result !== 'missed') setRound({ problems, at, right: right + 1 }); };
  return (
    <>
      <Top exit={exit}><span className="name">{card.name}</span>{!over && <span className="count"><span>Question </span>{at + 1} of {total}</span>}</Top>
      {over ? <>
        <main className="play-area ask"><Title text={`${right} of ${total} right.`} />{right < total && <Rule card={card} />}</main>
        <Dock><button id="again" onClick={() => setRound(begin())}>Practice more</button><span className="gap" /><Link {...exit} id="done" className="btn main">Done</Link></Dock>
      </> : <ProblemView key={at} card={card} problem={problems[at]} cold onAnswer={onAnswer} onNext={() => setRound({ problems, at: at + 1, right })} />}
    </>
  );
}
