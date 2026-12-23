import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { erase, pickGrade, pickPerDay } from '../practice/practice';
import { PER_DAY, save } from '../practice/progress';
import { unseen } from '../practice/queue';
import { useApp } from './app';
import { Grades, Title, plural } from './bits';
import { LOOKS, look, setLook } from './look';
import type { Look } from './look';

const KEYS: [keys: string[], what: string][] = [
  [['Space', 'Enter'], 'Press the main button'], [['1', '9'], 'Pick an answer or a piece'], [['←', '→'], 'Go back or forward in a lesson'],
  [['Backspace'], 'Take a piece back'], [['T'], 'Test me, on a new rule'], [['Esc'], 'Close'],
];

export function SettingsPage() {
  const { s: { progress }, act } = useApp(), { grades, perDay } = progress, left = unseen(progress).length, [saves] = useState(() => save(progress)), wipe = useRef<HTMLButtonElement>(null), [now, setNow] = useState(look), [sure, setSure] = useState(false), [erased, setErased] = useState(false);
  const close = (done: boolean) => { flushSync(() => { if (done) act(erase); setSure(false); setErased(done); }); wipe.current?.focus(); };
  return (
    <>
      <Title text="Settings" />
      <section>
        <h2 id="grades-name">Grades</h2>
        <p>Pick as many as you like. New rules come from these grades. Rules you have started keep coming back.</p>
        <Grades aria-labelledby="grades-name" on={grades} onPick={g => act(s => pickGrade(s, g))} />
      </section>
      <section>
        <h2 id="per-day-name">New rules a day</h2>
        <p>The more new rules you get, the more there is to practice again. {left > 0 && `You have ${plural(left, 'rule')} left to start. With ${perDay} a day, that takes ${plural(Math.ceil(left / perDay), 'day')}.`}</p>
        <div className="switch" role="group" aria-labelledby="per-day-name">
          {PER_DAY.map(n => <button key={n} aria-pressed={perDay === n} onClick={() => act(s => pickPerDay(s, n))}>{n}</button>)}
        </div>
      </section>
      <section>
        <h2 id="look-name">Colors</h2>
        <div className="switch" role="group" aria-labelledby="look-name">
          {(Object.keys(LOOKS) as Look[]).map(to => <button key={to} aria-pressed={now === to} onClick={() => { setLook(to); setNow(to); }}>{LOOKS[to]}</button>)}
        </div>
      </section>
      <section className="keyboard">
        <h2>Keyboard</h2>
        <dl className="keys">{KEYS.map(([keys, what]) => <div key={what}><dt>{keys.map((key, k) => <span key={key}>{k > 0 && (key === '9' ? ' to ' : ' or ')}<kbd>{key}</kbd></span>)}</dt><dd>{what}</dd></div>)}</dl>
      </section>
      <section>
        <h2>Your progress</h2>
        <p role="status">{erased ? 'Your progress is erased.' : sure ? 'This erases everything you have practiced. You can’t undo it.' : saves ? 'It is saved in this browser, on this device only.' : 'This browser does not let the app save. Your progress is gone when you close the page.'}</p>
        <div className="acts">
          {/* "Keep it" takes the place of the first button, so a double tap erases nothing. */}
          {sure ? <><button id="keep" autoFocus onClick={() => close(false)}>Keep it</button><button id="wipe" className="danger" onClick={() => close(true)}>Erase everything</button></>
            : <button id="erase" ref={wipe} onClick={() => { setSure(true); setErased(false); }}>Erase progress</button>}
        </div>
      </section>
    </>
  );
}
