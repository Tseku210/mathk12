# Math rules practice

Helps students remember the math formulas, theorems and tricks they keep forgetting, in a few minutes a day.

- **Who it's for:** middle school students first. It has cards for all of K–12.
- **What it does:** a student puts a rule back together from its pieces, uses it on a new problem, and sees it again just before they would forget it.
- **How it grades:** the app checks every answer and says what went wrong. Students never grade themselves.
- **How it explains:** a question and a picture come first, and the rule comes last, so students see why it works. Only some cards work this way so far.
- **What it isn't:** a full math course or mental math practice. Students already use other apps for those.

Keep it fast, clean and free of distractions.

## Run it

You need Node 22.19 or later and pnpm.

```sh
pnpm install
pnpm dev
```

`pnpm typecheck` checks the types, and `pnpm build` makes the production version. The app is built with TanStack Start and runs on Cloudflare Workers.

## Where things are

- `src/cards` has what the cards teach: rules, problems, pictures, lessons and demos.
- `src/practice` decides which card comes next, checks and grades answers, and saves progress in the browser.
- `src/ui` has the screens.

To add a card, put the rule in `rules.ts` or `rules-more.ts`, its pieces in `recall.ts` and its type in `visuals.ts`. The other files in `src/cards` are optional for a card.

Add `?test` to the address to get a button that jumps a day ahead. It shows on the "Done for today" screen.
