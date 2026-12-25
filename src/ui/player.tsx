// The frame of a full screen activity: a bar with a way out, the activity, and the buttons at the bottom.
import { Link, useNavigate } from '@tanstack/react-router';
import type { LinkProps } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import type { Html } from '../cards/types';
import { html, useKeys, useMountEffect, useSettled } from './hooks';
import { Check, Close } from './icons';

/** Where the student goes when they close the activity. */
export type Exit = Pick<LinkProps, 'to' | 'params'>;

export function Top({ exit, children }: { exit: Exit; children?: ReactNode }) {
  const navigate = useNavigate();
  useKeys({ Escape: () => void navigate(exit) });
  return <header className="top"><Link {...exit} className="icon" aria-label="Close"><Close /></Link>{children}</header>;
}

/** done: in percent. */
export const Bar = ({ done, label, children }: { done: number; label: string; children: ReactNode }) => (
  <>
    <div id="bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(done)}><i style={{ transform: `translateX(${done - 100}%)` }} /></div>
    <span className="count">{children}</span>
  </>
);

/** One mark for each step. A step that was reached can be opened again. */
export const Steps = ({ names, at, reached, onOpen }: { names: string[]; at: number; reached: number; onOpen: (step: number) => void }) => (
  <nav className="steps" aria-label="Steps">{names.map((name, k) => (
    <button key={k} aria-label={name} title={name} aria-current={k === at ? 'step' : undefined} disabled={k > reached} onClick={() => onOpen(k)} />
  ))}</nav>
);

/** Scrolls up what the dock covers now that it says something. */
export function reveal(el: Element | null) {
  const dock = document.getElementById('dock');
  if (el && dock) scrollBy(0, Math.max(0, el.getBoundingClientRect().bottom + 12 - dock.getBoundingClientRect().top));
}

/** What the app says about an answer. */
export type Tone = 'good' | 'bad';

/** misses: how often the student was wrong here. The same words come in again after another miss, so that it never looks as if nothing happened. */
export function Dock({ tone, said, misses = 0, children }: { tone?: Tone; said?: Html; misses?: number; children?: ReactNode }) {
  const settled = useSettled();
  // The keyboard of an iPhone covers the bottom of the page instead of making it shorter.
  useMountEffect(() => {
    const view = window.visualViewport, { style } = document.documentElement;
    if (!view) return;
    const lift = () => style.setProperty('--keyboard', `${view.scale > 1.01 ? 0 : Math.max(0, Math.round(innerHeight - view.height - view.offsetTop))}px`);
    view.addEventListener('resize', lift);
    view.addEventListener('scroll', lift);
    return () => { view.removeEventListener('resize', lift); view.removeEventListener('scroll', lift); style.removeProperty('--keyboard'); };
  });
  return (
    <div id="dock" data-tone={tone}>
      <div id="fb" role="status">{said && <div className="said" key={`${misses} ${said}`}>{tone && <span className="mark">{tone === 'good' ? <Check /> : <Close />}</span>}<div {...html(said)} /></div>}</div>
      <div className="acts" onClickCapture={e => { if (!settled()) { e.preventDefault(); e.stopPropagation(); } }}>{children}</div>
    </div>
  );
}
