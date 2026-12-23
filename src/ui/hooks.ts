import { useEffectEvent, useLayoutEffect, useRef } from 'react';
import type { Html } from '../cards/types';

/** Runs once when the component appears, before the browser paints. The only effect hook in this app. */
export function useMountEffect(effect: () => void | (() => void)) {
  useLayoutEffect(effect, []);
}

/** Is this component on the page long enough to be pressed on purpose? A second tap right after the first was meant for what was here before. */
export function useSettled() {
  const since = useRef(Infinity);
  useMountEffect(() => { since.current = performance.now(); });
  return () => performance.now() - since.current > 350;
}

/** Props that fill an element with a card's own HTML. */
export const html = (s: Html) => ({ dangerouslySetInnerHTML: { __html: s } });

export type Keys = Record<string, () => void>;
export const isMain = (key: string) => key === ' ' || key === 'Enter';
/** Space and Enter press the main button. */
export const mainKeys = (press: () => void): Keys => ({ ' ': press, Enter: press });

/** What each key does while this component is on the page. */
export function useKeys(keys: Keys) {
  const settled = useSettled();
  const press = useEffectEvent((e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    // A focused button already reacts to these.
    if ((e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) && isMain(e.key)) return;
    // The arrows move the cursor in a text field and the knob of a slider.
    if (e.target instanceof HTMLInputElement && e.key.startsWith('Arrow')) return;
    const fn = keys[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!fn) return;
    e.preventDefault();
    if (!isMain(e.key) || settled()) fn();
  });
  useMountEffect(() => {
    const listen = (e: KeyboardEvent) => press(e);
    addEventListener('keydown', listen);
    return () => removeEventListener('keydown', listen);
  });
}
