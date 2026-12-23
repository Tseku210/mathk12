import type { ReactNode } from 'react';

const icon = (inside: ReactNode) => () => <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">{inside}</svg>;

export const Close = icon(<path d="M6 6l12 12M18 6L6 18" />);
export const Back = icon(<path d="M19 12H5m6-6l-6 6 6 6" />);
export const Next = icon(<path d="M5 12h14m-6-6l6 6-6 6" />);
export const Again = icon(<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" />);
export const Check = icon(<path d="M5 12.5l4.5 4.5L19 7.5" />);
export const Search = icon(<><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>);
export const Today = icon(<><circle cx="12" cy="12" r="4" /><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6L7 7m10 10l1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4" /></>);
export const Cards = icon(<><rect x="3.5" y="7" width="12" height="13.5" rx="2.5" /><path d="M8 3.5h9.5a3 3 0 0 1 3 3V16" /></>);
export const Chart = icon(<path d="M5 20v-6m7 6V4m7 16V9.5" />);
export const Gear = icon(<><circle cx="12" cy="12" r="3" /><path d="M10.3 3.5h3.4l.5 2.4 1.7 1 2.4-.8 1.7 3-1.9 1.6v2.6l1.9 1.6-1.7 3-2.4-.8-1.7 1-.5 2.4h-3.4l-.5-2.4-1.7-1-2.4.8-1.7-3 1.9-1.6v-2.6L4 9.1l1.7-3 2.4.8 1.7-1z" /></>);
