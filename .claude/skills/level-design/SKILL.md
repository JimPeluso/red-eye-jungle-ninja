---
name: level-design
description: "How to build and change levels, snakes and Red Eye's moves in the Red Eye game: formats, jump limits, difficulty rules. Use when editing levels, snake behaviour, difficulty or weapon power."
---

# Level design

| Read this | When |
|---|---|
| [levels.md](levels.md) | Any level change: the format of every field, the generator, and the steps for adding a level |
| [snakes.md](snakes.md) | Placing, changing or adding a snake |
| [red-eye.md](red-eye.md) | Hearts, stars, weapons, the super meter |

## What makes a good level

- **Something new in each one.** A new snake, a trick with moving logs, a shortcut up high. The same jump ten times isn't longer, it's duller.
- **Teach, then test.** Show a new danger once where it's safe, then use it for real.
- **A breather before the gate.** The last stretch before a boss has a lantern and no ambush.
- **Harder as the levels go up**: wider gaps, more and faster snakes, quicker spitters. Never harder by surprise.
- **Coins show the way.** A line of coins is how a player learns where the good jump is.

## Limits

- The widest jump is 244px, so nothing wider without something to land on. The generator keeps gaps to 260px or less, with a log in any over 150px.
- A standing jump rises about 140px.
- Every lantern has ground or a log under it. The gate is on solid ground.
- A walking snake never patrols over a pit.
- Sign lines are about 12 characters (116px; a test measures them). The Story Narrator writes them; leave a plain placeholder.
- **Don't touch `genLevel` or its `pool` of snakes** unless the job says so. Changing them reshuffles every level from 11 up. To change which snakes appear, change the remix pass at the end of `js/levels.js`.
- Newer snakes (kinds 11–15) come from `NEW_SNAKES` and the remix pass (`remixSnakes()`), so they're easy to move.
- Boss and level numbers are positions in a list. Add at the end; never reorder.

## Check your work

`./dev npx playwright test tests/levels.spec.mjs` takes about a minute and names the level and the problem. Run it before you hand over.

If it shows a fault in a level that was already there, don't fix it by redesigning: report it. That's the designer's decision.
