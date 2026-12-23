// What every screen shares: the student's state, and the frame around the pages.
import { Link } from '@tanstack/react-router';
import { createContext, use, useEffectEvent, useState } from 'react';
import type { ReactNode } from 'react';
import { refresh, reload, start } from '../practice/practice';
import type { State } from '../practice/practice';
import { KEY } from '../practice/progress';
import { useMountEffect } from './hooks';
import { Cards, Chart, Gear, Today } from './icons';

/** Does one thing from practice.ts. Call it from an event handler. */
export type Act = (step: (s: State) => State) => void;

const Shared = createContext<{ s: State; act: Act } | null>(null);

export function useApp() {
  const shared = use(Shared);
  if (!shared) throw Error('Put this inside App');
  return shared;
}

export function App({ children }: { children: ReactNode }) {
  const [s, setS] = useState(start), act: Act = step => setS(step(s));
  const wake = useEffectEvent(() => { if (!document.hidden) act(refresh); });
  // Another tab saved something. Without this, the next save here would wipe it.
  const heard = useEffectEvent((e: StorageEvent) => { if (e.key === KEY || e.key === null) act(reload); });
  useMountEffect(() => {
    const onWake = () => wake(), onStorage = (e: StorageEvent) => heard(e);
    document.addEventListener('visibilitychange', onWake);
    addEventListener('storage', onStorage);
    return () => { document.removeEventListener('visibilitychange', onWake); removeEventListener('storage', onStorage); };
  });
  return <Shared value={{ s, act }}>{children}</Shared>;
}

/** The pages with the menu: on top of the page, or at the bottom of a phone. */
export const Pages = ({ children }: { children: ReactNode }) => (
  <>
    <header id="head">
      <Link to="/" className="brand">Math rules</Link>
      <nav id="nav" aria-label="Main">
        <Link to="/" activeOptions={{ exact: true }}><Today />Today</Link>
        <Link to="/cards"><Cards />Cards</Link>
        <Link to="/progress"><Chart />Progress</Link>
      </nav>
      <Link to="/settings" className="icon" aria-label="Settings"><Gear /></Link>
    </header>
    <main className="page">{children}</main>
  </>
);

/** What the server sends. The app starts in the browser, because that is where the progress is saved. */
export const Loading = () => <p className="loading">Loading…</p>;

export const Nothing = () => (
  <>
    <h1>There is nothing here.</h1>
    <p>The address may be wrong, or the page has moved.</p>
    <div className="acts"><Link to="/" className="btn main">Go to today’s practice</Link></div>
  </>
);
export const NotFound = () => <Pages><Nothing /></Pages>;

/** Shown when a screen breaks. A plain link loads everything again. */
export const Broken = () => (
  <main className="page">
    <h1>Something went wrong.</h1>
    <p>That is our mistake, not yours.</p>
    <div className="acts"><a href="/" className="btn main">Start again</a></div>
  </main>
);
