# Contributing

The most useful thing you can send is a correction: a source that says something else, a link that broke, or a better study. Open an issue with the link and the sentence it affects.

Please don't paste real client or company data. Issues are public.

## Changing the text

Keep it plain and short. Every number needs a link and its limits in `sources.md`. A step with good evidence against it gets rewritten or removed, and the changelog says so.

## Changing the planner

It's one file, `planner/index.html`, with no build step. You can open it straight from the folder. To run the tests you need Node 24:

```bash
npm ci
npm test
npx playwright install chromium
npm run test:e2e
```

`npm run artifact` builds the same planner as one file for a Claude artifact, `dist-artifact/index.html`, and the browser tests run on both pages. Don't edit that file by hand.

The sorting rules sit in the script called `rules`. The table in `tests/rules.test.mjs` is a second copy on purpose, so a change has to be made in both places.
