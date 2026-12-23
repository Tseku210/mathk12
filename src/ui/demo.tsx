// A demo is clicked through one step at a time. At the last step the student can change its numbers.
import { useRef, useState } from 'react';
import type { ChangeEvent, MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { LAST } from '../cards/demos';
import { neg } from '../cards/helpers';
import type { Card, Demo, Values } from '../cards/types';
import { Rule, Title, Words } from './bits';
import { html, mainKeys, useKeys } from './hooks';
import { Back } from './icons';
import { Dock, Steps, Top } from './player';
import type { Exit } from './player';

interface Player { demo: Demo; v: Values; setV: (v: Values) => void; step: number; last: boolean }

export function DemoScreen({ card, demo, exit, done, onDone }: { card: Card; demo: Demo; exit: Exit; done: string; onDone: () => void }) {
  const [v, setV] = useState(demo.start), [step, setStep] = useState(1), [reached, setReached] = useState(1);
  const last = step === LAST, player = { demo, v, setV, step, last };
  const open = (to: number) => { setStep(to); setReached(Math.max(reached, to)); }, onward = () => last ? onDone() : open(step + 1);
  useKeys({ ...mainKeys(onward), ArrowLeft: () => { if (step > 1) open(step - 1); }, ArrowRight: () => { if (!last) open(step + 1); } });
  return (
    <>
      <Top exit={exit}><Steps names={Array.from({ length: LAST }, (_, k) => `Step ${k + 1}`)} at={step - 1} reached={reached - 1} onOpen={k => open(k + 1)} /></Top>
      <main className="play-area">
        <Title small text={card.ask} />
        <Words card={card} />
        <Rule card={card} />
        <DemoStage player={player} />
        {!demo.side && <Play player={player} />}
      </main>
      <Dock>
        {step > 1 && <button id="prev" className="icon" aria-label="Back one step" onClick={() => open(step - 1)}><Back /></button>}
        {!last && <button id="skip" className="link" onClick={onDone}>Skip</button>}
        <span className="gap" />
        <button id="go" className="main" onClick={onward}>{last ? done : 'Next step'}</button>
      </Dock>
    </>
  );
}

function DemoStage({ player }: { player: Player }) {
  const { demo, v, setV, step, last } = player, stage = useRef<HTMLDivElement>(null);
  // CSS animates the picture from one data-step to the next. Step 1 animates in from step 0, which is never shown.
  const sync = (el: HTMLDivElement) => {
    if (el.dataset.step !== String(step)) {
      if (step === 1) el.dataset.step = '0';
      el.getBoundingClientRect();
      el.dataset.step = String(step);
    }
    el.querySelectorAll<HTMLButtonElement>('[data-d]').forEach(digit => { digit.disabled = !last; });
  };
  // Clicking a digit counts it up. The picture is drawn again, so a digit pressed with the keyboard needs its focus back.
  const count = (e: MouseEvent) => {
    const digit = (e.target as Element).closest<HTMLElement>('[data-d]');
    if (!digit) return;
    const k = Number(digit.dataset.d), d = [...v.d as number[]];
    d[k] = d[k] === 9 ? Number(digit.dataset.lo) : d[k] + 1;
    flushSync(() => setV({ ...v, d }));
    if (!e.detail) stage.current?.querySelector<HTMLElement>(`[data-d="${k}"]`)?.focus();
  };
  return (
    <div id="demo">
      <div className="stage" data-step={0} ref={el => { stage.current = el; if (el) sync(el); }} onClick={count} {...html(demo.draw(v))} />
      <p className="cap" aria-live="polite" {...html(demo.steps(v)[step - 1])} />
      {demo.side && <Play player={player} />}
    </div>
  );
}

/** What to try at the end, and the sliders for it. */
function Play({ player: { demo, v, setV, last } }: { player: Player }) {
  const slide = (key: string) => (e: ChangeEvent<HTMLInputElement>) => {
    const w: Values = { ...v, [key]: e.target.valueAsNumber };
    demo.fix?.(w, key);
    setV(w);
  };
  return (
    <div className="play" id="play" hidden={!last}>
      <p {...html(demo.tip)} />
      {demo.sliders?.map(([key, label, min, max]) => (
        <label key={key}><span>{label}</span><input type="range" id={`s-${key}`} min={min} max={max} value={Number(v[key])} onChange={slide(key)} /><output>{neg(Number(v[key]))}</output></label>
      ))}
    </div>
  );
}
