// Mixed practice: a round of problems from rules that are easy to mix up. The student says which rule each one needs, then solves it.
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import type { Alike } from '../cards/alike';
import { CARDS, nameOf } from '../cards/deck';
import { shuffle } from '../cards/helpers';
import type { Card, Problem } from '../cards/types';
import { metIn } from '../practice/queue';
import type { Result } from '../practice/recall';
import { useApp } from './app';
import { Title } from './bits';
import { html } from './hooks';
import { Dock, Top } from './player';
import type { Exit } from './player';
import { ProblemView } from './problem';

interface Question { card: Card; problem: Problem }

/** The rules take turns in a new order each time around, and never the same one twice in a row. */
function round(cards: Card[]): Question[] {
  const made = new Map<string, Question>();
  let left: Card[] = [], last: Card | undefined;
  for (let turn = 0; made.size < 10 && turn < 40; turn++) {
    if (!left.length) { left = shuffle(cards); if (left[0] === last) left.push(...left.splice(0, 1)); }
    const [card] = left.splice(0, 1);
    for (let tries = 0; tries < 20; tries++) {
      const problem = card.gen(), name = nameOf(problem);
      // Finding a mistake or picking all that fit is not about which rule to use.
      if (problem.kind || made.has(name)) continue;
      made.set(name, { card, problem });
      last = card;
      break;
    }
  }
  return [...made.values()];
}

const EXIT: Exit = { to: '/cards' };

export function MixPractice({ group }: { group: Alike }) {
  const { s: { progress } } = useApp(), [cards] = useState(() => { const met = metIn(progress, group); return met.length > 1 ? met : CARDS.filter(c => c.id in group.rules); }), ids = cards.map(c => c.id);
  const begin = () => ({ questions: round(cards), at: 0, solved: 0, mixedUp: 0 }), [{ questions, at, solved, mixedUp }, setRound] = useState(begin);
  const total = questions.length, over = at === total, change = (to: Partial<ReturnType<typeof begin>>) => setRound(now => ({ ...now, ...to }));
  return (
    <>
      <Top exit={EXIT}><span className="name">{group.name}</span>{!over && <span className="count"><span>Question </span>{at + 1} of {total}</span>}</Top>
      {over ? <>
        <main className="play-area ask">
          <Title text={`You knew the rule for ${total - mixedUp} of ${total}.`} />
          <p>You solved {solved} of {total}.</p>
          <Rules group={group} ids={ids} />
        </main>
        <Dock><button id="again" onClick={() => setRound(begin())}>Practice more</button><span className="gap" /><Link {...EXIT} id="done" className="btn main">Done</Link></Dock>
      </> : <ProblemView key={at} {...questions[at]} cold alike={ids} onMixUp={() => change({ mixedUp: mixedUp + 1 })} onAnswer={(result: Result) => { if (result !== 'missed') change({ solved: solved + 1 }); }} onNext={() => change({ at: at + 1 })} />}
    </>
  );
}

/** What each rule does, and how to tell that a problem needs it. */
const Rules = ({ group: { rules }, ids }: { group: Alike; ids: string[] }) => (
  <dl className="tell">{ids.map(id => <div key={id}><dt {...html(rules[id][0])} /><dd {...html(rules[id][1])} /></div>)}</dl>
);
