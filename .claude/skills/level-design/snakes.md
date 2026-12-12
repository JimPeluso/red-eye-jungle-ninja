# Snakes

### Snake kinds (the 6th number in `sn`)

| Kind | Snake | Health | How it works |
|---|---|---|---|
| 0 | Green snake | 1 | Patrols back and forth |
| 1 | Sleeping snake | 1 | Asleep. Sneak up and hit it for an instant **sneak attack** (counted on the win screen). |
| 2 | Orange spitter | 2.2 | Stands still and spits venom (rate set by `L.spit`) |
| 3 | Blue cobra | 2.2 | Rears up taller when it's close |
| 7 | (was the ice snake) | 1 | Now just a green snake; ice was removed |
| 8 | Flying snake | 1 | Hovers about 110px up and swoops down at Red Eye |
| 9 | Two-headed snake | 2.2 | A head at each end that bites in both directions |
| 10 | Rock Snake | 2.2 | Hides as a mossy boulder: sword and stars just go "Clang!". Pops out with a "!" when you get close, chases for about 2.5 seconds, then hides again. Hit it while it's out. |
| 11 | Drop Snake | 2.2 | Hangs head-down from a vine 190px up. When Red Eye comes near it shakes for 30 frames ("!", leaves fall), drops, then races along. |
| 12 | Spring Snake | 2.2 | Coils up for 24 frames ("boing"), then hops at Red Eye in an arc (about 90px up, 100px forward). Stomping works. |
| 13 | Fire Snake | 2.2 | Leaves little flames behind it (ground spots, kind `flame`) that burn for 2 seconds and hurt. Beating it puts them out. |
| 14 | Shield Snake | 2.2 | Sword and stars clang off its front. It takes 40 frames to turn round, so jump over it and hit its back. |
| 15 | Ghost Snake | 2.2 | Fades out and back in (a 200-frame cycle). While faded it can't hurt Red Eye and can't be hit. |
| 4, 5, 6 | (were evil ninjas) | | `mkSnake` turns them into kinds 3, 2 and 0. Level 6 still lists them. |

Kinds 11-15 were added in November 2026 and are placed through the `NEW_SNAKES` list at the end of `js/levels.js` (level number + `sn` entry), so they're easy to move or take out without touching the levels themselves or the generator.

Health 2.2 for the special kinds comes from his rule: "special snakes have 10% more health" than 2 sword hits. Basic snakes take one hit.

**Enemy health ×1.3.** On November 28, 2026 he asked for "30% more heath enmes", for snakes and bosses. One setting, `ENEMY_HP = 1.3` in `js/state.js`, multiplies the health in this table and the boss table below (set it to 1 to undo). In the game:
- Basic snakes have 1.3 and special ones 2.86, so the sword (2 damage) still beats them in 1 and 2 hits.
- A basic snake now takes **2 stars or 2 stomps**; special ones still take 3.
- Sleeping snakes still die in one sneak attack.
- `tests/snakes.spec.mjs` checks the numbers.

**Adding a new snake kind:**
1. In `mkSnake` (state.js), add a flag and its health (special kinds go in `TOUGH`). New kinds' movement goes in `js/snake-kinds.js` and their drawing in `js/draw-snake-kinds.js`.
2. Give it a hit box in `ebox` (enemies.js).
3. Add its behaviour in `moveSnake`.
4. Add any special hit rules in `step()` (step.js). The hidden Rock Snake skip is the example to copy.
5. Draw it in `snake()` (draw-enemies.js) and give it a death-puff colour in `kill`.
6. Place it in levels. Optionally add it to the `genLevel` pool, but read the reshuffle warning above first.
7. Add a check to `tests/smoke.spec.mjs`, like the Rock Snake one. (The level model already checks every snake stands on solid ground.)

- **Sleeping snakes** must still die in one hit from `hitEnemy` (the sneak attack). Keep that when changing damage rules.
