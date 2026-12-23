// Light or dark colors. The browser remembers the choice.
const KEY = 'math-rules-look';

export const LOOKS = { auto: 'Same as the device', light: 'Light', dark: 'Dark' };
export type Look = keyof typeof LOOKS;

/** Runs in the head of the page, so that it never shows the wrong colors first. */
export const lookScript = `try{const l=localStorage.getItem('${KEY}');if(l==='light'||l==='dark')document.documentElement.dataset.theme=l}catch{}`;

export function look(): Look {
  const { theme } = document.documentElement.dataset;
  return theme === 'light' || theme === 'dark' ? theme : 'auto';
}

export function setLook(to: Look) {
  if (to === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = to;
  try { if (to === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, to); } catch { /* Storage is blocked. The choice still works until the page closes. */ }
}
