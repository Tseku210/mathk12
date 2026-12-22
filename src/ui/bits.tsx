// Small pieces that several screens share.
import { useEffectEvent, useRef } from 'react';
import type { Card, Html } from '../cards/types';
import { FIG, KINDS } from '../cards/visuals';
import { GRADES } from '../cards/rules';
import { html, mainKeys, useKeys, useMountEffect } from './hooks';

/** The heading of a screen. When it appears, the page goes to the top and a screen reader starts here. */
export function Title({ text, small }: { text: Html; small?: boolean }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  useMountEffect(() => { h1.current?.focus({ preventScroll: true }); scrollTo(0, 0); });
  return <h1 ref={h1} tabIndex={-1} className={small ? 'sm' : undefined} {...html(text)} />;
}

/** Moves on with a key, or by itself after some milliseconds. */
export function Onward({ onNext, after }: { onNext: () => void; after?: number }) {
  const next = useEffectEvent(onNext);
  useKeys(mainKeys(onNext));
  useMountEffect(() => {
    if (!after) return;
    const timer = setTimeout(() => next(), after);
    return () => clearTimeout(timer);
  });
  return null;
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

/** The type and grade above a card from the library. */
export const Tag = ({ card }: { card: Card }) => <p className={`tag ${card.kind}`}><span className="k">{KINDS[card.kind][0]}</span> {GRADES[card.g]}</p>;
