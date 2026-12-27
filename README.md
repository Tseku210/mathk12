# Math rules practice

Helps students remember the math formulas, theorems and tricks they keep forgetting, in a few minutes a day.

- **Who it's for:** middle school students first. It has cards for all of K–12.
- **What it does:** a student puts a rule back together from its pieces, uses it on a new problem, and sees it again just before they would forget it.
- **How it asks:** the same rule comes back in different ways. A student types an answer, picks one, picks everything that fits, puts a mark on a number line, or finds the wrong line in someone else's work. Some questions have a picture or a small story. Each card uses the ways that suit its rule.
- **How it grades:** the app checks every answer and says what went wrong. Students never grade themselves.
- **When a rule comes back:** a formula called FSRS plans the day. The review then moves to the nearby day with the fewest reviews, so they do not pile up. A missed rule keeps its planned day. If the student leaves before getting it right, it comes first the next time.
- **How it explains:** one small step at a time, with the numbers of the problem the student missed. Each step does one calculation or shows one picture, and the rule comes last. When a step calculates something, the math changes on the screen: `(5 − 2)` closes up and becomes `3`. Every card has an explanation like this, except 8 that have a picture students can play with instead. Near the end of most explanations the student does one calculation, and can then open one more example with the numbers left out.
- **What it isn't:** a full math course or mental math practice. Students already use other apps for those.

Keep it fast, clean and free of distractions.

## The pages

- **Today** (`/`) shows what is due and starts the practice.
- **Cards** (`/cards`) has every rule, with search and filters. Each card has its own page, with its explanation and rounds of up to 10 extra problems.
- **Mixed practice** (`/mix/…`) mixes rules that are easy to confuse, such as area and perimeter. The student first says which rule a problem needs, and then solves it. The Cards page and the cards themselves link to it.
- **Progress** (`/progress`) shows how well the student knows each topic.
- **Settings** (`/settings`) changes the grades, the number of new rules a day and the colors, and erases progress. Students can pick several grades.

An explanation goes one step at a time. Students can go back to any step they have seen, watch a calculation again, or skip to the rule.

## Run it

You need Node 22.19 or later and pnpm.

```sh
pnpm install
pnpm dev
```

`pnpm typecheck` checks the types, and `pnpm build` makes the production version. `pnpm check` makes 300 problems of every kind and looks for wrong sums, unclear choices and text that breaks the writing rules. Give it card names to check only those, such as `pnpm check atri mean`. The app is built with TanStack Start and runs on Cloudflare Workers.

## Where things are

- `src/cards` has what the cards teach: rules, problems, pictures, lessons and demos. `src/cards/walks` has the step-by-step examples, and `walk.ts` says how to write one.
- `src/cards/problems` has the questions of each card. `types.ts` describes the kinds of question, `parts.ts` has what the files share, and `figures.ts` draws the pictures.
- `src/cards/alike.ts` has the groups for mixed practice.
- `src/practice` decides which card comes next, checks and grades answers, and saves progress in the browser.
- `src/ui` has the screens. `morph.ts` moves the math from one line to the next. `ui.css` styles them, and `src/cards/pictures.css` styles the pictures in the cards.
- `src/routes` gives each page its address.

To add a card, put the rule in `rules.ts` or `rules-more.ts`, its pieces in `recall.ts`, its type in `visuals.ts` and its questions in `src/cards/problems`. The other files in `src/cards` are optional for a card. Then run `pnpm check` with its name.

Open `/practice?test` to get a button that jumps a day ahead. It shows when the practice for today is done.
