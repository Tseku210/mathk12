import { useRef, useState } from 'react';
import type { SubmitEvent } from 'react';
import { F } from '../cards/helpers';
import type { ChoiceProblem, Html, NumberProblem } from '../cards/types';
import { parse, same, shown } from '../practice/answer';
import type { ProblemScreen } from '../practice/practice';
import type { Result } from '../practice/recall';
import { Onward, Rule, Title } from './bits';
import { html, useKeys, useMountEffect } from './hooks';

/** onAnswer: the problem is over. */
export function ProblemView({ screen, onAnswer, onNext }: { screen: ProblemScreen; onAnswer: (result: Result) => void; onNext: () => void }) {
  const { card, problem, guided, cold } = screen;
  const [over, setOver] = useState<Result>(), [said, setSaid] = useState<Html>('');
  // The working stays on the screen until the student moves on. A right answer needs it only the first time, right after the lesson.
  const stay = over === 'missed' || (!!over && guided);
  /** why: what the last answer got wrong. */
  const end = (result: Result, why: Html = '') => {
    setOver(result);
    setSaid(result !== 'missed' ? `<b class="ok">Right.</b>${guided ? ` ${problem.how}` : ''}` : `${why && `<p>${why}</p>`}<p><b class="ok">The answer is ${shown(problem)}.</b> ${problem.how}</p>${cold ? `<div class="rule">${card.rule}</div>` : ''}`);
    onAnswer(result);
  };
  return (
    <>
      {guided && <div className="guide"><Rule card={card} /></div>}
      {problem.choices ? <Choices problem={problem} over={!!over} onEnd={end} />
        : <Typed problem={problem} hint={guided ? 'Look at the rule again.' : `This is the rule.<div class="rule">${card.rule}</div>`} over={!!over} onEnd={end} say={setSaid} />}
      <div id="fb" role="status" {...html(said)} />
      <div className="acts" id="end">
        {stay && <button id="nx" className="main" onClick={onNext}>Next</button>}
        {!over && <button id="how" className="link" onClick={() => end('missed')}>I don’t know. Show me how.</button>}
      </div>
      {over && <Onward onNext={onNext} after={stay ? undefined : 650} />}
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
function Typed({ problem, hint, over, onEnd, say }: { problem: NumberProblem; hint: Html; over: boolean; onEnd: (result: Result, why?: Html) => void; say: (s: Html) => void }) {
  const input = useRef<HTMLInputElement>(null), [tries, setTries] = useState(0), [wrong, setWrong] = useState(false);
  useMountEffect(() => { scrollTo(0, 0); input.current?.focus(); });
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const box = input.current;
    if (over || !box) return;
    const x = parse(box.value);
    if (Number.isNaN(x)) return say(problem.frac ? 'Type a number or a fraction, such as 3/4.' : 'Type a number.');
    if (same(x, problem.a, problem)) return onEnd(tries ? 'second' : 'first');
    const why = problem.miss?.find(([answer]) => same(x, answer, problem))?.[1];
    setWrong(true);
    if (tries) { box.blur(); return onEnd('missed', why); }
    setTries(1);
    say(`<b class="bad">Not quite.</b> ${why ?? hint} ${why ? 'Try once more.' : ''}`);
    box.select();
  };
  return (
    <>
      <h1 {...html(problem.q)} />
      <form id="form" onSubmit={submit}>
        {problem.pre && <span>{problem.pre}</span>}
        <input id="ans" ref={input} className={wrong ? 'no' : undefined} readOnly={over} onChange={() => setWrong(false)} aria-label="Your answer" autoComplete="off" spellCheck={false} inputMode="text" />
        {problem.unit && <span>{problem.unit}</span>}
      </form>
    </>
  );
}
