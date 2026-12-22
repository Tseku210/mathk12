import { useState } from 'react';
import type { ReactNode } from 'react';
import { advance, answered, closeList, openList, start } from '../practice/practice';
import type { State } from '../practice/practice';
import { CardView, Library } from './library';
import { Ask, Done, Explain, Learn, Reveal } from './practice';
import { ProblemView } from './problem';

/** Does one thing from practice.ts. Call it from an event handler. */
export type Act = (step: (s: State) => State) => void;

export function App() {
  const [s, setS] = useState(start), act: Act = step => setS(step(s));
  const { at } = s.screen;
  return (
    <Page bar={s.bar} footer={at === 'list' ? <button className="link" id="back" onClick={() => act(closeList)}>Back to practice</button>
      : at !== 'card' && <button className="link" id="all" onClick={() => act(s => openList(s))}>All cards</button>}>
      <View key={s.visit} s={s} act={act} />
    </Page>
  );
}

function View({ s, act }: { s: State; act: Act }) {
  const { screen } = s;
  switch (screen.at) {
    case 'learn': return <Learn card={screen.card} act={act} />;
    case 'ask': return <Ask card={screen.card} act={act} />;
    case 'reveal': return <Reveal screen={screen} act={act} />;
    case 'explain': return <Explain screen={screen} act={act} />;
    case 'problem': return <ProblemView screen={screen} onAnswer={(right, secondTry) => act(s => answered(s, screen, right, secondTry))} onNext={() => act(advance)} />;
    case 'done': return <Done s={s} minutes={screen.minutes} act={act} />;
    case 'list': return <Library s={s} y={screen.y} act={act} />;
    case 'card': return <CardView screen={screen} act={act} onBack={() => act(s => openList(s, screen.y))} />;
  }
}

/** What the server sends. Practice starts in the browser, because that is where the progress is saved. */
export const Loading = () => <Page><h1>Loading…</h1></Page>;

/** bar: how much of today's practice is done, in percent. */
function Page({ bar, footer, children }: { bar?: number; footer?: ReactNode; children: ReactNode }) {
  return (
    <>
      <div id="bar" role="progressbar" aria-label="Today’s practice" aria-valuemin={0} aria-valuemax={100} aria-valuenow={bar === undefined ? undefined : Math.round(bar)}><i style={{ width: `${bar ?? 0}%` }} /></div>
      <main id="m">{children}</main>
      <footer id="f">{footer}</footer>
    </>
  );
}
