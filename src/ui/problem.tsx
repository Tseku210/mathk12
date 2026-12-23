import { useRef, useState } from 'react';
import type { SubmitEvent } from 'react';
import { flushSync } from 'react-dom';
import { F } from '../cards/helpers';
import type { Card, ChoiceProblem, Html, NumberProblem, Problem } from '../cards/types';
import { parse, same, shown } from '../practice/answer';
import type { Result } from '../practice/recall';
import { Onward, Rule, Title } from './bits';
import { html, useKeys, useMountEffect } from './hooks';
import { Dock, reveal } from './player';
import type { Tone } from './player';

interface Props {
  card: Card;
  problem: Problem;
  /** Shows the rule above the problem. */
  guided?: boolean;
  /** The student had to find out which rule to use, so it is shown after a miss. */
  cold?: boolean;
  /** The first try was wrong, and there is one more. */
  onSlip?: () => void;
  /** The problem is over. */
  onAnswer: (result: Result) => void;
  onNext: () => void;
}
interface Said { text: Html; tone?: Tone }

export function ProblemView({ card, problem, guided, cold, onSlip, onAnswer, onNext }: Props) {
  const [over, setOver] = useState<Result>(), [said, setSaid] = useState<Said>({ text: '' });
  // The working stays on the screen until the student moves on. A right answer needs it only the first time, right after the lesson.
  const stay = over === 'missed' || (!!over && guided);
  /** why: what the last answer got wrong. */
  const end = (result: Result, why: Html = '') => {
    setOver(result);
    setSaid(result !== 'missed' ? { tone: 'good', text: `<b class="ok">Right.</b>${guided ? ` ${problem.how}` : ''}` }
      : { text: `${why && `<p>${why}</p>`}<p><b>The answer is ${shown(problem)}.</b> ${problem.how}</p>${cold ? `<div class="rule">${card.rule}</div>` : ''}` });
    onAnswer(result);
  };
  return (
    <>
      <main className="play-area ask">
        {guided && <div className="guide"><Rule card={card} /></div>}
        {problem.choices ? <Choices problem={problem} over={!!over} onEnd={end} />
          : <Typed problem={problem} hint={guided ? problem.tip ?? 'Look at the rule again.' : `${problem.tip ?? 'This is the rule.'}<div class="rule">${card.rule}</div>`} over={over} onSlip={onSlip} onEnd={end} say={setSaid} />}
      </main>
      <Dock tone={said.tone} said={said.text}>
        {!over && <button id="how" className="link" onClick={() => end('missed')}>I don’t know. Show me how.</button>}
        <span className="gap" />
        {over ? <Onward id="nx" onNext={onNext} after={stay ? undefined : 650}>Next</Onward> : !problem.choices && <button id="check" className="main" form="form">Check</button>}
      </Dock>
    </>
  );
}

function Choices({ problem, over, onEnd }: { problem: ChoiceProblem; over: boolean; onEnd: (result: Result, why?: Html) => void }) {
  const [picked, setPicked] = useState<number>(), { a, choices, no } = problem;
  const choose = (k: number) => { if (over) return; setPicked(k); if (choices[k] === a) onEnd('first'); else onEnd('missed', no?.[choices[k]]); };
  useKeys(over ? {} : Object.fromEntries(choices.map((_, k) => [k + 1, () => choose(k)])));
  return (
    <>
      <Title text={problem.q} />
      <div className="choices">{choices.map((x, k) => {
        const [top, bottom] = x.split('/');
        return <button key={k} className={!over ? undefined : x === a ? 'yes' : k === picked ? 'no' : undefined} disabled={over} onClick={() => choose(k)} {...html(bottom === undefined ? x : F(top, bottom))} />;
      })}</div>
    </>
  );
}

/** hint: said after a wrong answer that is not a mistake the problem knows. */
function Typed({ problem, hint, over, onSlip, onEnd, say }: { problem: NumberProblem; hint: Html; over?: Result; onSlip?: () => void; onEnd: (result: Result, why?: Html) => void; say: (s: Said) => void }) {
  const input = useRef<HTMLInputElement>(null), [tried, setTried] = useState<number>(), [wrong, setWrong] = useState(false);
  useMountEffect(() => { scrollTo(0, 0); input.current?.focus(); });
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const box = input.current;
    if (over || !box) return;
    const x = parse(box.value);
    if (Number.isNaN(x)) return say({ text: problem.frac ? 'Type a number or a fraction, such as 3/4.' : 'Type a number.' });
    if (same(x, problem.a, problem)) return onEnd(tried === undefined ? 'first' : 'second');
    // The same answer again is a second press, not a second try.
    if (x === tried) return box.select();
    const why = problem.miss?.find(([answer]) => same(x, answer, problem))?.[1];
    setWrong(true);
    if (tried !== undefined) return onEnd('missed', why);
    setTried(x);
    onSlip?.();
    flushSync(() => say({ tone: 'bad', text: `<b class="bad">Not quite.</b> ${why ?? hint} ${why ? 'Try once more.' : ''}` }));
    box.select();
    reveal(box);
  };
  return (
    <>
      <h1 id="q" {...html(problem.q)} />
      <form id="form" onSubmit={submit}>
        {problem.pre && <span>{problem.pre}</span>}
        <input id="ans" ref={input} className={wrong ? 'no' : over && over !== 'missed' ? 'yes' : undefined} readOnly={!!over} onChange={() => setWrong(false)} aria-label="Your answer" aria-describedby="q" autoComplete="off" spellCheck={false} inputMode="text" enterKeyHint="go" />
        {problem.unit && <span>{problem.unit}</span>}
      </form>
    </>
  );
}
