// The recall screen: the student puts the rule back together, and the app checks it.
import { useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import type { Card, Html } from '../cards/types';
import { forgot, next, use } from '../practice/practice';
import { begin, check, isFull, place, takeBack } from '../practice/recall';
import type { Try } from '../practice/recall';
import type { Act } from './app';
import { Onward, Title } from './bits';
import { html, mainKeys, useKeys } from './hooks';

const plain = (s: Html) => s.replace(/<sup>/g, ' to the power ').replace(/<\/span><span>/g, ' over ').replace(/<[^>]*>/g, '').replace(/"/g, '&quot;');

/** The rule with its blanks. Every blank is as big as the biggest piece, so nothing moves when one is filled. */
function drawn({ recall }: Card, bank: Html[], t: Try): Html {
  const size = [...new Set(bank)].map(piece => `<span aria-hidden="true">${piece}</span>`).join('');
  const blank = (k: number) => {
    const at = t.filled[k], done = !!t.over || t.fixed.includes(k);
    const piece = t.over === 'missed' ? recall.blanks[k].piece : at === null ? '' : bank[at];
    const look = done ? ' yes' : t.wrong.includes(k) ? ' no' : piece ? ' full' : '';
    return `<button type="button" class="blank${look}" data-k="${k}" ${done || !piece ? 'disabled' : ''} aria-label="Blank ${k + 1}: ${piece ? plain(piece) : 'empty'}">${size}<b>${piece}</b></button>`;
  };
  // The word joiner keeps a bracket or a comma on the same line as its blank.
  return recall.around.map((part, k) => (k ? blank(k - 1) + (/^\S/.test(part) ? '\u2060' : '') : '') + part + (/\S$/.test(part) ? '\u2060' : '')).join('');
}

export function Ask({ card, bank, act }: { card: Card; bank: Html[]; act: Act }) {
  const { recall } = card, [t, setT] = useState(() => begin(recall)), tiles = useRef<HTMLDivElement>(null), go = useRef<HTMLButtonElement>(null);
  const { over } = t, ready = isFull(t) && !t.wrong.length && !over, used = (at: number) => t.filled.includes(at) && !t.wrong.some(k => t.filled[k] === at);
  // The button that was pressed may be gone now, so the next useful one gets the focus.
  const move = (to: Try) => {
    if (to === t) return;
    flushSync(() => { setT(to); if (to.over === 'missed') act(forgot); });
    if (document.activeElement === document.body) (go.current ?? tiles.current?.querySelector<HTMLButtonElement>('button:enabled'))?.focus({ preventScroll: true });
    // On a small screen the main button can be below the fold.
    go.current?.scrollIntoView({ block: 'nearest' });
  };
  const put = (at: number) => move(place(recall, bank, t, at)), submit = () => move(check(recall, bank, t));
  const take = (e: MouseEvent) => { const blank = (e.target as Element).closest<HTMLElement>('[data-k]')?.dataset.k; if (blank !== undefined) move(takeBack(t, Number(blank))); };
  const undo = () => { const last = t.filled.findLastIndex((at, k) => at !== null && !t.fixed.includes(k)); if (last >= 0) move(takeBack(t, last)); };
  const onward = () => act(s => over && over !== 'missed' ? use(s, card, over) : next(forgot(s)));

  useKeys(over ? {} : { ...Object.fromEntries(bank.map((_, at) => [at + 1, () => put(at)])), Backspace: undo, ...(ready ? mainKeys(submit) : {}) });
  return (
    <>
      <Title text={card.ask} />
      <div className="rule" id="build" onClick={take} {...html(drawn(card, bank, t))} />
      {!over && <div id="bank" ref={tiles}>{bank.map((piece, at) => (
        <button key={at} className={t.out.includes(at) ? 'no' : used(at) ? 'used' : undefined} disabled={t.out.includes(at) || used(at)} onClick={() => put(at)} {...html(piece)} />
      ))}</div>}
      <div id="fb" role="status" {...html(over === 'missed' ? `<b class="ok">This is the rule.</b> ${t.said}` : t.said)} />
      <div className="acts">
        {over === 'missed' ? <button id="go" className="main" ref={go} onClick={onward}>Show me why</button> : <>
          {!over && recall.blanks.length > 1 && <button id="check" className="main" ref={ready ? go : undefined} disabled={!ready} onClick={submit}>Check</button>}
          {!over && <button id="forgot" className="link" onClick={onward}>I forgot</button>}
        </>}
      </div>
      {over && <Onward onNext={onward} after={over === 'missed' ? undefined : 1200} />}
    </>
  );
}
