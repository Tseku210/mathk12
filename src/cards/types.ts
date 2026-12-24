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

/** What every problem says. */
interface Asked {
  q: Html;
  /** The working in one or two sentences. Said when the answer was right, and after a miss when there are no steps. */
  how: Html;
  /** What the student reads the problem from. figures.ts draws most of them. */
  pic?: Html;
  /** The whole solution, one calculation at a time. After a miss it plays with the student's own numbers. walk.ts says how to write a step. */
  steps?: Stop[];
}
/** A question whose answer is typed in. `show` is the answer as it should look. `frac` means a rounded decimal is fine too. */
export interface NumberProblem extends Asked {
  kind?: undefined;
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
export interface ChoiceProblem extends Asked {
  kind?: undefined;
  a: string;
  choices: string[];
  /** What to say about a wrong choice. */
  no?: Record<string, Html>;
}
/** Someone's work with one mistake in it. The student taps the first line that is wrong. */
export interface MistakeProblem extends Asked {
  kind: 'mistake';
  lines: Html[];
  /** The index of the wrong line. It is never the first one, because that is the problem itself. */
  a: number;
  /** What went wrong in it. */
  why: Html;
}
/** A place on a number line. The student moves a mark there. */
export interface PlaceProblem extends Asked {
  kind: 'place';
  from: number;
  to: number;
  /** The mark moves in steps of this size. */
  snap: number;
  /** The numbers written on the line. */
  marks: [at: number, label: Html][];
  /** How far apart the small lines are. Without it only the marks have one. */
  every?: number;
  a: number;
  /** How far off still counts. For numbers such as √50. */
  near?: number;
  show: Html;
  miss?: [at: number, why: Html][];
  tip?: Html;
}
/** Some of these fit, and the student picks all of them. `why` says why one fits, or why it does not. */
export interface AllProblem extends Asked {
  kind: 'all';
  all: { x: Html; fits: boolean; why: Html }[];
}
export type Problem = NumberProblem | ChoiceProblem | MistakeProblem | PlaceProblem | AllProblem;
/** Makes a problem with new numbers. */
export type Make = () => Problem;

/** One step of a worked example. `pic` stays until a later step brings its own. `line` is one line of math, and lines pile up
    until a step that starts a new example clears them. In a line, <b> is what this step made, and <u> is what the next step
    works on. ui/morph.ts plays how the one becomes the other, so apart from them two such lines have to be the same. */
export interface Stop {
  say: Html;
  pic?: Html;
  line?: Html;
  /** Starts a new example. `more`: one that the student sees only when the first one was not enough. */
  clear?: true | 'more';
  /** Asks the student for what this step makes, which is the number in <b>. `say` is said once they have it. Only for walks. */
  ask?: Html;
  /** Answers to `ask` that common mistakes lead to, and what to say about each. */
  miss?: [answer: number, why: Html][];
}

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
  /** Makes a fresh problem. It takes turns with the kinds of question the card has. */
  gen: Make;
  /** The same, but always the plain question that the explanation leads to. */
  plain: Make;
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
}

interface Question<V> {
  q: Html;
  /** Said once it is answered. */
  yes: Html;
  /** Values set when it is asked. */
  start?: Partial<V>
  /** Values set when it is answered. */
  goal?: Partial<V>
}
interface PickBeat<V> extends Question<V> {
  plays?: undefined;
  type?: undefined;
  pick: Html[];
  /** The index of the right choice. */
  a: number;
  /** What to say about each wrong one. */
  no: Record<number, Html>
  /** Sliders to try things out with, before and after choosing. */
  slide?: [...Slider, step: number][];
  tap?: undefined;
}
interface SlideBeat<V> extends Question<V> {
  plays?: undefined;
  type?: undefined;
  slide: [...Slider, step: number][];
  /** Is it solved? */
  ok(v: V): boolean;
  pick?: undefined;
  tap?: undefined;
}
interface TapBeat<V> extends Question<V> {
  plays?: undefined;
  type?: undefined;
  /** Changes v. Returns a hint when the tap was wrong. */
  tap(v: V, what: string): string | void;
  ok(v: V): boolean;
  pick?: undefined;
  slide?: undefined;
}
/** The student types what comes out of a calculation. */
interface TypeBeat<V> extends Question<V> {
  plays: true;
  type: number;
  miss?: [answer: number, why: Html][];
  pick?: undefined;
  slide?: undefined;
  tap?: undefined;
}
/** A step that only shows something. */
interface ShowBeat {
  q: Html;
  /** Does something happen that the student may want to watch again? */
  plays?: boolean;
  yes?: undefined; start?: undefined; goal?: undefined; pick?: undefined; slide?: undefined; tap?: undefined; type?: undefined;
}
/** One small step: a question about the picture, or something to look at. */
export type Beat<V = Values> = PickBeat<V> | SlideBeat<V> | TapBeat<V> | TypeBeat<V> | ShowBeat;

/** A few small steps with one picture, and the rule comes last. lessons.ts asks at each step, and walk.ts mostly shows. */
export interface Lesson<V = Values> {
  v: V;
  /** The time in the picture is 2k when beat k is asked, 2k + 1 once it is answered, and 2n under the rule. A step that only shows something counts as answered. */
  draw(v: V): Html;
  beats: Beat<V>[];
  /** Where one more example starts. The student sees it only when they ask for it, or miss the first problem. */
  more?: number;
  /** The card's rule, colored to match the picture. */
  rule?: Html;
  /** What is said under the rule. */
  end: Html;
}

// These two only check the types: v in a demo or a lesson has the values that entry starts with.
export const demo = <V extends Values>(d: Demo<V>): Demo => d as unknown as Demo;
export const lesson = <V extends Values>(l: { v: V; beats: Beat<NoInfer<V>>[] } & Omit<Lesson<NoInfer<V>>, 'v' | 'beats'>): Lesson => l as unknown as Lesson;
