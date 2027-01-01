# Levels

### Levels (`js/levels.js`)

```js
{ name, pal, segs, plats, grass, signs, lant, pouch, sn, end, gate, spit, boss, coins? }
```

| Field | Format | Notes |
|---|---|---|
| `segs` | `[[fromX, toX], …]` | Solid ground. Gaps between them are pits (water, lava or cloud depending on the palette). Falling costs a heart and respawns you. |
| `plats` | `[x, y, width, swingX, swingY, period, phase]` | Logs. If `swingX` or `swingY` is above 0, the log moves (`pp()`) and carries Red Eye. |
| `grass` | `[[fromX, toX], …]` | Tall grass. Crouching in it hides Red Eye. |
| `signs` | `[[x, 'line 1', 'line 2'], …]` | **Keep each line to about 12 characters** or it spills off the sign. |
| `lant` | `[[x, y], …]` | Lanterns, which are checkpoints. |
| `pouch` | `[[x, y], …]` | Throwing-star pouches (+3 stars). |
| `sn` | `[x, patrolFrom, patrolTo, y, speed, kind]` | Snakes (kinds below). Kind 2 walks a slow patrol, then stops to spit. `y` is usually `GY`; a smaller `y` puts the snake on a log. |
| `gate` | x | Walking past this starts the boss fight. |
| `end` | x | Right edge of the level. |
| `spit` | frames | Time between spitter shots. Lower means harder. |
| `boss` | index | Index into `BOSSES`. |
| `coins` | optional | Level 1 uses hand-placed `CO`. Every other level gets `autoCoins(L)` from the level shape. |

**Levels 1–10** are hand-made. **Levels 11–30** (World 1) come from `genLevel({seed, diff, pal, name, s1, s2, boss})`.

How the generator works:
- It's seeded, so the same seed gives the same layout every time.
- Every generated level has its gate at `GEN_GATE` (6750). Levels 1–10 have theirs between 6150 and 6750. All 30 were made about 1.5 times longer on December 11, 2026 (the designer: "more longer"), by adding to the end, so the first part of each one is as it was.
- `diff` (3–7 so far) controls gap width, snake speed, how many snakes there are, and how often spitters fire.
- It always keeps gaps at 260px or less, and any gap over 150px gets a stepping log or a moving log.
- **Changing the generator or its `pool` of snake kinds reshuffles every generated level** (the remix pass swaps kinds afterwards without moving layouts). That happened when the Rock Snake was added to `pool`. Run the tests and add a "For Dad:" note.

**The Snake Nest** (secret level, `NEST_LEVEL`) is built from `NEST_ROOMS`, one row per room, so a snake is one number to change. It isn't in `LEVELS`: no chip, no generator, `boss: -1`, palette `nest`.

**The Fire Nest** (`FIRE_NEST_LEVEL`, palette `firenest`) is built the same way (`buildNest`): `FIRE_ROOMS` has a row per room, `[[ground snake x, ...], [[x, y, width, snake 1 or 0], ...]]` (x from the room's left edge; its comment has the limits): 64 Fire Snakes (45 on the ground, 19 on logs) and 25 ledge logs. A log snake's flames burn on its log. There's no high road, on purpose: running past without fighting no longer has to work (designer's play test, December 31, 2026).

## Adding a level

It means:

- a `genLevel` line with a new seed (or a hand-made level)
- a palette if it's a new world, and its scenery in `WORLDS` if it isn't a jungle
- a boss appended to `BOSSES`
- the level added to `LEVELS`
- a level-select chip in `index.html` (`data-i` is the 0-based index)
- the title pill text updated
- `./dev npm test` (the level model checks the new level can be finished and everything in it reached)

`unlocked()` and save restore read `LEVELS.length` and `BOSSES.length`, so they adjust on their own.
