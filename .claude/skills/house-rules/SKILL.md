---
name: house-rules
description: "What everyone who changes the Red Eye game has to know: who decides, whose files are whose, the code rules, how to run things, and the design decisions in force. Every agent starts with it. Load it before changing the game yourself."
---

# House rules

Red Eye: Jungle Ninja is a side-scrolling platformer for the browser, played mostly on an **iPad in landscape** with touch buttons, sometimes on a laptop with the keyboard.

## Working in the team

- **The ideas, names and rules belong to the game designer**, a 10-year-old boy. Build what was asked. Where he left something open, pick the simplest choice that fits the canon below, and say so in your handoff.
- **Change only your own files**, the ones your agent file lists. If someone else's file needs a change, describe it in your handoff. Two exceptions: your job names the file, or you're the Story Narrator changing words.
- **Your handoff is all the next agent gets.** They can't see your work, so give the names, numbers and decisions they need. Say what you ran and what you saw, and what you didn't check.
- **Never commit, push, merge, or stop a server you didn't start.** The main session does that, on Dad's go. Dad owns the repo and reviews the code.
- **The repo is public:** no names, photos, school or other personal details.
- Read what your job needs, and search before opening a whole file.

## The code

Every file in `js/` is a plain classic `<script>`, not a module. They share **one global scope** and load **in order** from `index.html`, so the game still works when you double-click it. There's no build step.

- **Never declare the same top-level name in two files.** That's a SyntaxError and the whole game goes blank.
- **Top-level code can only use things from files loaded before it.** Functions can call anything when they run.
- **A new file needs a `<script>` tag** in the right place, a one-line header comment, then `'use strict';`.
- **All timers count frames** (60 = 1 second), never milliseconds.
- **Nothing loads from another website.** The security policy in `index.html` blocks it, and inline code too.
- **Switch old features off; don't delete them.** He often wants them back.
- Formatting is Prettier (120 columns). Don't hand-compress code.

Every file and what's in it: [code-map.md](../game-architecture/code-map.md).

## Running things

- Work in the game's folder, the one with `index.html` and `compose.yaml`.
- **Node isn't on the Mac, and Dad wants it kept that way.** Run every npm, Node and Playwright command through `./dev`, like `./dev npm run lint`. git runs on the Mac. If `./dev` can't reach Docker, run `open -a Docker` and wait for it.
- **One Playwright run at a time.** Two share `test-results/` and break each other.
- Scratch files and long logs go in `tests/shots/`, which git and the tests ignore.

## The canon (design decisions in force)

- **World 1 is 30 levels**, each with its own world and giant cobra boss. They get harder as you go; gaps always have something to land on.
- **Level 10: Master Fang riding his giant spiked cobra.** No sword duel and no throwing stars for Master Fang. He was made easier once already.
- **Level 23: the Spike King.** He has spikes and shoots spikes.
- **Level 30: the Dragon Cobra** is the end of World 1, in a burning dragon lair. When he falls, an egg hatches Shapeshifter as a baby (designer, December 12, 2026). His super move is **Copycat** (he steals a different boss's mad move every time), and in between he does his own, **Venom Rain**.
- **Levels 24–30** are worlds the designer picked: Outer Space, Candy Land, Under the Sea, Dinosaur Valley, Pirate Cove, the Honey Hive and the Dragon's Lair.
- **World 2: Ninja City** (Levels 31-40, night rooftops, lanterns, neon signs with pictures only; the designer, December 12, 2026). All built; Shapeshifter is on Level 40.
- **The last level is always Shapeshifter's**, the giant three-headed cobra. He turns into World 1's cobras and hides as a lantern or chimney (the designer's name and tricks).
- **The Snake Nest** is a secret bonus level outside `LEVELS`, opened by beating the last level (whatever its number). About 100 snakes and **no boss**. It moves no level number, chip or save (designer, December 24, 2026).
- **The Fire Nest**, a second secret level like it, opened by beating The Snake Nest: every snake a Fire Snake, a free Fire Sword for that level only, no boss (designer, December 24, 2026). His stars are on fire there too, free, in that level only (designer, December 31, 2026).
- **Fire Snakes:** the Fire Sword doesn't hurt them; each hit makes one grow. From 3 hits it flies, swoops and spits fireballs; at 8 it bursts. Other weapons hurt it (designer, December 24, 2026). The burst hurts the snakes around it and sets off other Fire Snakes in a chain (designer, January 1, 2027). The Fire Nest's fire stars feed it too: our reading of his "fire powered" (December 31, 2026), not his words.
- **Levels 4 and 5: Ember and Shadow go underground** and burst up under Red Eye.
- **Snakes are normal size** (`GS=1`).
- **Cartoon art.** "Realistic" art was tried and fully reverted.
- **No evil ninjas, no ice snakes or ice balls.** Removed by request; the code is dormant.
- **6 hearts** (up to 8 for one level with the shop's extra hearts).
- **The coin shop** is on the title screen and the "Level clear!" screen. Coins and colours are kept forever; upgrades, weapons and super swords last one level ([shop.md](../ui-ux-design/shop.md)).
- Title pill: "40 levels, ...". If the level count or villains change, update it, the champion text and the chips.
