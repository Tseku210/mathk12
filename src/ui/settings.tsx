import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { GRADES } from '../cards/rules';
import { erase, pickGrade } from '../practice/practice';
import { save } from '../practice/progress';
import { useApp } from './app';
import { Title } from './bits';
import { LOOKS, look, setLook } from './look';
import type { Look } from './look';

const KEYS: [keys: string[], what: string][] = [
  [['Space', 'Enter'], 'Press the main button'], [['1', '9'], 'Pick an answer or a piece'], [['←', '→'], 'Go back or forward in a lesson'],
  [['Backspace'], 'Take a piece back'], [['T'], 'Test me, on a new rule'], [['Esc'], 'Close'],
];

export function SettingsPage() {
  const { s: { progress }, act } = useApp(), { grades } = progress, [saves] = useState(() => save(progress)), wipe = useRef<HTMLButtonElement>(null), [now, setNow] = useState(look), [sure, setSure] = useState(false), [erased, setErased] = useState(false);
  const close = (done: boolean) => { flushSync(() => { if (done) act(erase); setSure(false); setErased(done); }); wipe.current?.focus(); };
  return (
    <>
      <Title text="Settings" />
      <section>
        <h2 id="grades-name">Grades</h2>
        <p>New rules come from the grades you pick. Rules you have started keep coming back.</p>
        <div id="grades" role="group" aria-labelledby="grades-name">
          {GRADES.map((name, g) => <button key={g} aria-label={name} aria-pressed={grades.includes(g)} onClick={() => act(s => pickGrade(s, g))}>{g || 'K'}</button>)}
          <button aria-pressed={grades.length === GRADES.length} onClick={() => act(s => pickGrade(s, 'all'))}>All</button>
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
