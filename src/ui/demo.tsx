// A demo is clicked through one step at a time. At the last step the student can change its numbers.
import { useRef, useState } from 'react';
import type { ChangeEvent, MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { LAST } from '../cards/demos';
import { neg } from '../cards/helpers';
import type { Demo, Values } from '../cards/types';
import { html } from './hooks';

export function useDemo(demo: Demo) {
  const [v, setV] = useState(demo.start), [step, setStep] = useState(1);
  return { demo, v, setV, step, last: step === LAST, next: () => setStep(step + 1), again: () => setStep(1) };
}
type Player = ReturnType<typeof useDemo>;

export function DemoStage({ player }: { player: Player }) {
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

/** The tip and the sliders. They sit below the buttons, so that they never push them down. */
export const DemoPlay = ({ player }: { player: Player }) => !player.demo.side && <Play player={player} />;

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
