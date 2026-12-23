// Mixed practice: a round of problems from rules that are easy to mix up. The student says which rule each one needs, then solves it.
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import type { Alike } from '../cards/alike';
import { byId, nameOf } from '../cards/deck';
import { shuffle } from '../cards/helpers';
import type { Card, Problem } from '../cards/types';
import type { Result } from '../practice/recall';
import { Title } from './bits';
import { html } from './hooks';
import { Dock, Top } from './player';
import type { Exit } from './player';
import { ProblemView } from './problem';

interface Question { card: Card; problem: Problem }

/** The rules take turns in a new order each time around, and never the same one twice in a row. */
function round({ rules }: Alike): Question[] {
  const cards = Object.keys(rules).flatMap(id => byId[id] ?? []), made = new Map<string, Question>();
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
  const begin = () => ({ questions: round(group), at: 0, solved: 0, mixedUp: 0 }), [{ questions, at, solved, mixedUp }, setRound] = useState(begin);
  const total = questions.length, over = at === total, ids = Object.keys(group.rules), change = (to: Partial<ReturnType<typeof begin>>) => setRound(now => ({ ...now, ...to }));
  return (
    <>
      <Top exit={EXIT}><span className="name">{group.name}</span>{!over && <span className="count"><span>Question </span>{at + 1} of {total}</span>}</Top>
      {over ? <>
        <main className="play-area ask">
          <Title text={`You knew the rule for ${total - mixedUp} of ${total}.`} />
          <p>You solved {solved} of {total}.</p>
          <Rules group={group} />
        </main>
        <Dock><button id="again" onClick={() => setRound(begin())}>Practice more</button><span className="gap" /><Link {...EXIT} id="done" className="btn main">Done</Link></Dock>
      </> : <ProblemView key={at} {...questions[at]} cold alike={ids} onMixUp={() => change({ mixedUp: mixedUp + 1 })} onAnswer={(result: Result) => { if (result !== 'missed') change({ solved: solved + 1 }); }} onNext={() => change({ at: at + 1 })} />}
    </>
  );
}

/** What each rule does, and how to tell that a problem needs it. */
const Rules = ({ group: { rules } }: { group: Alike }) => (
  <dl className="tell">{Object.entries(rules).map(([id, [label, when]]) => <div key={id}><dt {...html(label)} /><dd {...html(when)} /></div>)}</dl>
);
