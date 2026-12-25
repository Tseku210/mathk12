// One problem: which rule it needs, the answer, and the working after a miss.
import { useRef, useState } from 'react';
import { alikeOf } from '../cards/alike';
import type { Alike } from '../cards/alike';
import { shuffle } from '../cards/helpers';
import type { Card, Html, Lesson, Problem } from '../cards/types';
import { walk } from '../cards/walk';
import { answer } from '../practice/answer';
import type { Result } from '../practice/recall';
import { All, Choices, Mistake, Place, Typed } from './answers';
import type { Said } from './answers';
import { Onward, Rule, Title } from './bits';
import { html, useKeys } from './hooks';
import { Again, Back } from './icons';
import { Dock, reveal } from './player';
import { draw } from './stage';

interface Props {
  card: Card;
  problem: Problem;
  /** Shows the rule above the problem. */
  guided?: boolean;
  /** The student had to find out which rule to use, so it is shown after a miss. */
  cold?: boolean;
  /** Asks first which of these cards the problem needs. They are all in one group of alike.ts. */
  alike?: string[];
  /** The first rule picked was wrong. */
  onMixUp?: () => void;
  /** The first try was wrong, and there is one more. */
  onSlip?: () => void;
  /** The problem is over. */
  onAnswer: (result: Result) => void;
  onNext: () => void;
}

export function ProblemView(props: Props) {
  const { card, problem, alike, onMixUp } = props, [found, setFound] = useState(false);
  return found || !alike ? <Solve {...props} /> : <Which card={card} problem={problem} alike={alike} onMixUp={onMixUp} onFound={() => setFound(true)} />;
}

const Figure = ({ problem: { pic } }: { problem: Problem }) => pic && <div className="figure" {...html(pic)} />;

/** Which rule does this problem need? The student picks until it is right. */
function Which({ card, problem, alike, onMixUp, onFound }: { card: Card; problem: Problem; alike: string[]; onMixUp?: () => void; onFound: () => void }) {
  const [ids] = useState(() => shuffle([card.id, ...shuffle(alike.filter(id => id !== card.id)).slice(0, 3)])), [tried, setTried] = useState<string[]>([]);
  const rules: Alike['rules'] = alikeOf(card.id)?.rules ?? {}, last = tried.at(-1), over = last === card.id;
  const choose = (id: string) => { if (over || tried.includes(id)) return; if (id !== card.id && !tried.length) onMixUp?.(); setTried([...tried, id]); };
  useKeys(over ? {} : Object.fromEntries(ids.map((id, k) => [k + 1, () => choose(id)])));
  return (
    <>
      <main className="play-area ask">
        <Title text={problem.q} />
        <Figure problem={problem} />
        <p className="new which">Which rule do you need?</p>
        <div className="choices rules">{ids.map(id => (
          <button key={id} className={!tried.includes(id) ? undefined : id === card.id ? 'yes' : 'no'} disabled={over} aria-disabled={tried.includes(id)} onClick={() => choose(id)}><span {...html(rules[id][0])} /></button>
        ))}</div>
      </main>
      <Dock tone={last === undefined ? undefined : over ? 'good' : 'bad'} said={last && `<b class="${over ? 'ok">Right' : 'bad">Not this one'}.</b> ${rules[last][1]}`}>
        <span className="gap" />
        {over && <Onward id="solve" onNext={onFound}>Now solve it</Onward>}
      </Dock>
    </>
  );
}

const startsInAnswer = (p: Problem) => p.kind === 'place' || !p.kind && !p.choices;
const needsCheck = (p: Problem) => p.kind === 'all' || startsInAnswer(p);

function Solve({ card, problem, guided, cold, onSlip, onAnswer, onNext }: Props) {
  const [over, setOver] = useState<Result>(), [{ said, nth }, setSaid] = useState<{ said: Said; nth: number }>({ said: { text: '' }, nth: 0 }), [working, setWorking] = useState<Lesson>(), [step, setStep] = useState(0), steps = working?.beats.length ?? 0;
  // A right answer moves on by itself, unless there is something to read.
  const praise = problem.kind === 'mistake' ? problem.why : guided ? problem.how : '', stay = over === 'missed' || !!praise;
  const say = (said: Said) => setSaid(({ nth }) => ({ said, nth: nth + 1 }));
  /** why: what the last answer got wrong. */
  const onEnd = (result: Result, why: Html = '') => {
    const missed = result === 'missed', plays = missed && problem.steps?.length ? walk(problem.steps, '') : undefined;
    setOver(result);
    setWorking(plays);
    say(!missed ? { tone: 'good', text: `<b class="ok">Right.</b> ${praise}` } : { text: `${why && `<p>${why}</p>`}<p><b>${answer(problem)}</b> ${plays ? '' : problem.how}</p>` });
    onAnswer(result);
  };
  const tip = 'tip' in problem ? problem.tip : undefined, hint = guided ? tip ?? 'Look at the rule again.' : `${tip ?? 'This is the rule.'}<div class="rule">${card.rule}</div>`;
  const shared = { over, hint, onSlip, onEnd, say };
  return (
    <>
      <main className="play-area ask">
        {guided && <div className="guide"><Rule card={card} /></div>}
        {startsInAnswer(problem) ? <h1 id="q" {...html(problem.q)} /> : <Title text={problem.q} />}
        <Figure problem={problem} />
        {problem.kind === 'mistake' ? <Mistake problem={problem} {...shared} />
          : problem.kind === 'place' ? <Place problem={problem} {...shared} />
          : problem.kind === 'all' ? <All problem={problem} {...shared} />
          : problem.choices ? <Choices problem={problem} {...shared} /> : <Typed problem={problem} {...shared} />}
        {over === 'missed' && cold && <Rule card={card} />}
        {working && <Working lesson={working} step={step} />}
      </main>
      <Dock tone={said.tone} said={said.text} nth={nth}>
        {!over && <button id="how" className="link" onClick={() => onEnd('missed', problem.kind === 'mistake' ? problem.why : '')}>I don’t know. Show me how.</button>}
        {step > 0 && <button id="prev" className="icon" aria-label="Back one step" onClick={() => setStep(step - 1)}><Back /></button>}
        {step + 1 < steps && <button id="skip" className="link" onClick={onNext}>Skip</button>}
        <span className="gap" />
        {step + 1 < steps ? <Onward id="step" key={step} onNext={() => setStep(step + 1)}>Next step</Onward>
          : over ? <Onward id="nx" onNext={onNext} after={stay ? undefined : 650}>Next</Onward>
          : needsCheck(problem) && <button id="check" className="main" form="form">Check</button>}
      </Dock>
    </>
  );
}

/** The solution of a missed problem, one calculation at a time. */
function Working({ lesson: { beats, draw: picture, v }, step }: { lesson: Lesson; step: number }) {
  const pic = useRef<HTMLDivElement>(null), drawn = useRef<number>(null), time = 2 * step + 1;
  const paint = (el: HTMLDivElement, was?: number) => { draw(el, picture(v), time, was); drawn.current = time; reveal(el); };
  return (
    <section className="working">
      <div className="now" aria-live="polite"><p key={step} {...html(beats[step].q)} />{beats[step].plays && <button className="icon" aria-label="Watch again" onClick={() => { if (pic.current) paint(pic.current, time - 2); }}><Again /></button>}</div>
      <div ref={el => { pic.current = el; if (el && drawn.current !== time) paint(el, drawn.current ?? undefined); }} />
    </section>
  );
}
