# Math rules practice

Helps students remember the math formulas, theorems and tricks they keep forgetting, in a few minutes a day.

- **Who it's for:** middle school students first. It has cards for all of K–12.
- **What it does:** a student puts a rule back together from its pieces, uses it on a new problem, and sees it again just before they would forget it.
- **How it grades:** the app checks every answer and says what went wrong. Students never grade themselves.
- **How it explains:** one small step at a time. Each step does one calculation or shows one picture, and the rule comes last. When a step calculates something, the math changes on the screen: `(5 − 2)` closes up and becomes `3`. All cards for grades 6 to 8 work this way. Many cards for other grades still show only the rule, a picture and an example.
- **What it isn't:** a full math course or mental math practice. Students already use other apps for those.

Keep it fast, clean and free of distractions.

## The pages

- **Today** (`/`) shows what is due and starts the practice.
- **Cards** (`/cards`) has every rule, with search and filters. Each card has its own page, with its explanation and extra problems.
- **Progress** (`/progress`) shows how well the student knows each topic.
- **Settings** (`/settings`) changes the grades, the number of new rules a day and the colors, and erases progress. Students can pick several grades.

An explanation goes one step at a time. Students can go back to any step they have seen, watch a calculation again, or skip to the rule.

## Run it

You need Node 22.19 or later and pnpm.

```sh
pnpm install
pnpm dev
```

`pnpm typecheck` checks the types, and `pnpm build` makes the production version. The app is built with TanStack Start and runs on Cloudflare Workers.

## Where things are

- `src/cards` has what the cards teach: rules, problems, pictures, lessons and demos. `src/cards/walks` has the step-by-step examples, and `walk.ts` says how to write one.
- `src/practice` decides which card comes next, checks and grades answers, and saves progress in the browser.
- `src/ui` has the screens. `morph.ts` moves the math from one line to the next. `ui.css` styles them, and `src/cards/pictures.css` styles the pictures in the cards.
- `src/routes` gives each page its address.

To add a card, put the rule in `rules.ts` or `rules-more.ts`, its pieces in `recall.ts` and its type in `visuals.ts`. The other files in `src/cards` are optional for a card.

Open `/practice?test` to get a button that jumps a day ahead. It shows when the practice for today is done.
