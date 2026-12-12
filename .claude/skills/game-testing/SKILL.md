---
name: game-testing
description: "How to test the Red Eye game: which checks to run and when, how to look at the pictures, how to report a problem to its owner. Use after any change to the game, or when writing or fixing a test."
---

# Game testing

[test-suites.md](test-suites.md) says what every test file checks, how the level model and the bot work, and what the test hook offers. Read the rows you need.

## In this order, cheapest first

1. `git status` and `git diff --stat`: what actually changed?
2. `./dev npm run lint` and `./dev npm run format:check`. If only the formatting is off, run `./dev npm run format`.
3. **The test files for this change**: `./dev npx playwright test tests/mad.spec.mjs`.
4. **Look at it**: `./dev node tests/look.mjs level:24 boss:24 mad:24`, then open `tests/shots/look.png`. Open a picture of **every** new thing, menus too. If something new is off the screen, cut off, floating or hard to read, that's a problem, not a footnote.
5. **Everything, once, at the end**, in two halves, because the whole run can take longer than one command is allowed (10 minutes). Give each the longest time limit (600000 ms), and start the second when the first is done:
   - `./dev npm test -- --project=chromium-laptop > tests/shots/full-chromium.log 2>&1; tail -20 tests/shots/full-chromium.log`
   - `./dev npm test -- --project=webkit-ipad > tests/shots/full-webkit.log 2>&1; tail -20 tests/shots/full-webkit.log`

If step 3 fails, report it now. Don't spend 8 minutes on the full run first.

## Rules

- **One Playwright run at a time.** Two share `test-results/` and break each other.
- Docker must be running. If `./dev` can't reach it, run `open -a Docker` and wait for it.
- Save long output to a file in `tests/shots/` and read only the failures. Keep your own scratch files there too: Playwright empties `test-results/`.
- **Never make a test pass by weakening it.** If the change is meant to alter what a test checks, update the test and say so. If not, the game is wrong.
- A new feature needs a test that fails without it.
- Ask "what would a ten-year-old do?": stand still, mash every button, run backwards, leave the app halfway through.

## Reporting

For each problem: what you did, what happened, what should have happened, the file and line if you know it, and the role that owns the file. Report what you ran and what you didn't. "Not tested on a real iPad" is always true, so say it whenever speed or touch changed.

Some faults only the designer can settle, such as a coin nobody can reach or a fight that's fair but no fun. Report those as questions for him, with 2–4 short options.
