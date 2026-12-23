import type { FIG } from './visuals';
import type { TOPICS } from './rules';

/** HTML written by hand in this folder. Never build one from what a person typed. */
export type Html = string;

/** School grade. 0 is kindergarten. */
export type Grade = number;
export type Topic = keyof typeof TOPICS;
/** The name of a picture in visuals.ts. */
export type Picture = keyof typeof FIG;
export type Kind = 'formula' | 'theorem' | 'rule' | 'trick' | 'fact';

/** A question whose answer is typed in. `show` is the answer as it should look. `frac` means a rounded decimal is fine too. */
export interface NumberProblem {
  q: Html;
  how: Html;
  a: number;
  show?: Html;
  frac?: 1;
  pre?: string;
  unit?: string;
  /** Answers that common mistakes lead to, and what to say about each. The first match is used. */
  miss?: [answer: number, why: Html][];
  /** How to start, said after any other wrong answer. */
  tip?: Html;
  choices?: undefined;
}
/** A question answered by picking one of `choices`. `a` is the text of the right one. */
export interface ChoiceProblem {
  q: Html;
  how: Html;
  a: string;
  choices: string[];
  /** What to say about a wrong choice. */
  no?: Record<string, Html>;
}
export type Problem = NumberProblem | ChoiceProblem;

/** What rules.ts and rules-more.ts say about a card. */
export interface Rule {
  id: string;
  g: Grade;
  t: Topic;
  /** The picture, when it is not the one named after the card. */
  fig?: Picture;
  name: string;
  /** The recall question. */
  ask: Html;
  /** Its answer. */
  rule: Html;
  why: Html;
  /** A worked example. */
  ex: Html;
  /** Makes a fresh problem. */
  gen: () => Problem;
}

/** What clear.ts can add to a card or replace on it. */
export interface Clearer extends Partial<Pick<Rule, 'ask' | 'rule' | 'why' | 'ex' | 'name'>> {
  /** Term and meaning. */
  words?: [Html, Html][];
  /** What is inside a picture shown only on the answer. */
  pic?: Html;
  /** Takes the place of the picture. */
  html?: Html;
}

/** The rule with blanks in it, and the pieces a student fills them with. */
export interface Recall {
  /** The HTML around the blanks. It has one more part than there are blanks. */
  around: Html[];
  /** What goes in each blank. The pieces marked `any` may trade places. */
  blanks: { piece: Html; any: boolean }[];
  /** Pieces that go in no blank. */
  extra: Html[];
  /** What to say about a piece in the wrong place. */
  no: Record<Html, Html>;
}

export interface Card extends Rule, Omit<Clearer, keyof Rule> {
  kind: Kind;
  recall: Recall;
  /** The short label on the list tile. */
  sym?: Html;
  /** What walks the student through the card: a lesson, a demo or neither. */
  lesson?: Lesson;
  demo?: Demo;
}

/** The numbers a picture is drawn from. */
export type Values = Record<string, number | string | number[]>;

/** A slider that changes the value called `key`. */
export type Slider = [key: string, label: string, min: number, max: number];

/** A worked example the student clicks through one step at a time, then changes. */
export interface Demo<V = Values> {
  start: V;
  /** One caption for each step. */
  steps(v: V): Html[];
  /** .inN appears at step N and .dimN fades at step N. CSS keys other motion on data-step. */
  draw(v: V): Html;
  /** Shown at the last step. A digit marked data-d can be clicked instead. */
  sliders?: Slider[];
  /** Puts the other value right after a slider moved. */
  fix?(v: V, moved: string): void;
  /** What to try at the end. */
  tip: Html;
  /** Set when the picture is tall enough to hold the tip and the sliders beside it. */
  side?: 1;
}

interface Asked<V> {
  plays?: undefined;
  q: Html;
  /** Said once it is answered. */
  yes: Html;
  /** Values set when it is asked. */
  start?: Partial<V>
  /** Values set when it is answered. */
  goal?: Partial<V>
}
interface PickBeat<V> extends Asked<V> {
  pick: Html[];
  /** The index of the right choice. */
  a: number;
  /** What to say about each wrong one. */
  no: Record<number, Html>
  /** Sliders to try things out with, before and after choosing. */
  slide?: [...Slider, step: number][];
  tap?: undefined;
}
interface SlideBeat<V> extends Asked<V> {
  slide: [...Slider, step: number][];
  /** Is it solved? */
  ok(v: V): boolean;
  pick?: undefined;
  tap?: undefined;
}
interface TapBeat<V> extends Asked<V> {
  /** Changes v. Returns a hint when the tap was wrong. */
  tap(v: V, what: string): string | void;
  ok(v: V): boolean;
  pick?: undefined;
  slide?: undefined;
}
/** A step that only shows something. */
interface ShowBeat {
  q: Html;
  /** Does something happen that the student may want to watch again? */
  plays?: boolean;
  yes?: undefined; start?: undefined; goal?: undefined; pick?: undefined; slide?: undefined; tap?: undefined;
}
/** One small step: a question about the picture, or something to look at. */
export type Beat<V = Values> = PickBeat<V> | SlideBeat<V> | TapBeat<V> | ShowBeat

/** A few small steps with one picture, and the rule comes last. lessons.ts asks at each step, and walk.ts only shows. */
export interface Lesson<V = Values> {
  v: V;
  /** The time in the picture is 2k when beat k is asked, 2k + 1 once it is answered, and 2n under the rule. A step that only shows something counts as answered. */
  draw(v: V): Html;
  beats: Beat<V>[];
  /** The card's rule, colored to match the picture. */
  rule?: Html;
  /** What is said under the rule. */
  end: Html;
}

// These two only check the types: v in a demo or a lesson has the values that entry starts with.
export const demo = <V extends Values>(d: Demo<V>): Demo => d as unknown as Demo;
export const lesson = <V extends Values>(l: { v: V; beats: Beat<NoInfer<V>>[] } & Omit<Lesson<NoInfer<V>>, 'v' | 'beats'>): Lesson => l as unknown as Lesson;
