// Small pieces that several screens share.
import { useEffectEvent, useRef } from 'react';
import type { ReactNode } from 'react';
import type { Card, Grade, Html } from '../cards/types';
import { FIG, KINDS } from '../cards/visuals';
import { GRADES, TOPICS } from '../cards/rules';
import { html, mainKeys, useKeys, useMountEffect, useSettled } from './hooks';

/** The heading of a screen. When it appears, the page goes to the top and a screen reader starts here. */
export function Title({ text, small }: { text: Html; small?: boolean }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  useMountEffect(() => { h1.current?.focus({ preventScroll: true }); scrollTo(0, 0); });
  return <h1 ref={h1} tabIndex={-1} className={small ? 'sm' : undefined} {...html(text)} />;
}

/** The button that moves on, which a key presses too. With `after` it moves on by itself after so many milliseconds. */
export function Onward({ onNext, after, id, children }: { onNext: () => void; after?: number; id: string; children: ReactNode }) {
  const next = useEffectEvent(onNext), settled = useSettled();
  useKeys(mainKeys(onNext));
  useMountEffect(() => {
    if (!after) return;
    const timer = setTimeout(() => next(), after);
    return () => clearTimeout(timer);
  });
  return <button id={id} className="main" disabled={!!after} autoFocus={!after} onClick={() => { if (settled()) onNext(); }}>{children}</button>;
}

export const Picture = ({ inside }: { inside: Html }) => <svg viewBox="0 0 230 152" aria-hidden="true" {...html(inside)} />;

/** The words a card explains. */
export const Words = ({ card }: { card: Card }) => card.words && (
  <dl className="words">{card.words.map(([term, meaning]) => <div key={term}><dt {...html(term)} /><dd {...html(meaning)} /></div>)}</dl>
);

export const Rule = ({ card }: { card: Card }) => <div className="rule" {...html(card.rule)} />;

/** The answer: words, rule, picture and example. */
export function Brief({ card }: { card: Card }) {
  const pic = card.pic || (card.fig && FIG[card.fig]);
  return (
    <>
      <Words card={card} />
      <Rule card={card} />
      <div className={pic || card.html ? 'duo' : undefined}>
        {card.html ? <div {...html(card.html)} /> : pic && <Picture inside={pic} />}
        <div className="ex" {...html(`<span>Example</span>${card.ex}`)} />
      </div>
    </>
  );
}

/** The answer and why it works. */
export const Body = ({ card }: { card: Card }) => <><Brief card={card} /><p className="why" {...html(card.why)} /></>;

/** A button for each grade. More than one can be on. */
export const Grades = ({ on, onPick, ...name }: { on: Grade[]; onPick: (g: Grade | 'all') => void; 'aria-label'?: string; 'aria-labelledby'?: string }) => (
  <div className="grades" role="group" {...name}>
    {GRADES.map((grade, g) => <button key={g} aria-label={grade} aria-pressed={on.includes(g)} onClick={() => onPick(g)}>{g || 'K'}</button>)}
    <button aria-pressed={on.length === GRADES.length} onClick={() => onPick('all')}>All</button>
  </div>
);

/** The type, topic and grade of a card. */
export const Tag = ({ card }: { card: Card }) => <p className={`tag ${card.kind}`}><span className="k">{KINDS[card.kind][0]}</span><span>{TOPICS[card.t]}</span><span>{GRADES[card.g]}</span></p>;

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
