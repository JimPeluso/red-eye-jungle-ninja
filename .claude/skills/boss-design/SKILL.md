---
name: boss-design
description: "How to design boss fights in the Red Eye game: attacks, mad moves, warnings, dodges, health and the fair-play rules. Use when adding or changing a boss or any of its moves."
---

# Boss design

| Read this | When |
|---|---|
| [bosses.md](bosses.md) | Any boss change: the fields, every boss and its health, the lunge, burrow and big finish |
| [shapeshifter.md](shapeshifter.md) | Anything about Shapeshifter: his three heads, his two tricks, the egg he hatches from |
| [mad-moves.md](mad-moves.md) | Adding or changing a mad move: every move, the seven parts they're built from, their options |

## Fair play

These are Dad's and the designer's rules, and the tests check most of them.

1. **At least 45 frames of warning** (0.75 s), that looks different from every other warning.
2. **One clear dodge**: step off, duck, jump, or stay out of the shadow.
3. **One heart** of damage, at most once per move.
4. **No free hit afterwards.** The boss goes straight back to fighting.
5. **No flashing.** A soft glow is fine.
6. **Dodgeable from the ground.** Only Master Fang and the big bosses (`final: true`: Dragon Cobra, Shapeshifter) have logs.
7. **About 10 frames of slack** on a jump. A move that needs the exact frame isn't hard, it's unfair.

## Adding a mad move

1. Pick the part that already does it (`spots`, `drops`, `wave`, `sweep`, `roller`, `runners`, `night`). A new look on an old part is far cheaper than a new part, and plays just as fresh.
2. Add one entry to `MAD`, with only the options that differ from the part's `def`.
3. Set the boss's `mad` field.
4. In your handoff, tell the Sprite Designer the look's name, its part, and what it should look like while it warns and when it lands. Tell the Story Narrator the dodge.
5. Tell QA the row to add to `MOVES` in `tests/mad.spec.mjs`.

The Dragon Cobra copies every move in `COPIES`, which fills itself in from `MAD`, but only World 1 moves (`w2: true` is left out). So a new move has to work in his fight too.

## Adding a boss

Append it to `BOSSES`; levels find bosses by position, so never reorder or delete. Give it colours that stand out from its world's background, and health between its neighbours' in the table.

## Check your work

- `./dev npx playwright test tests/mad.spec.mjs --project=chromium-laptop`
- `./dev node tests/look.mjs boss:24 mad:24` draws the boss and its mad move for Level 24 into one picture, `tests/shots/look.png`. Before the art is done, use it to check that the warning and the hit land where you meant.
