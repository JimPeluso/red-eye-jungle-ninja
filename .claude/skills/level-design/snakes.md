# Snakes

### Snake kinds (the 6th number in `sn`)

| Kind | Snake | Health | How it works |
|---|---|---|---|
| 0 | Green snake | 1 | Patrols back and forth |
| 1 | Sleeping snake | 1 | Asleep. Sneak up and hit it for an instant **sneak attack** (counted on the win screen). |
| 2 | Orange spitter | 2.2 | Walks its patrol slowly, then stops, rears up (24-frame warning), spits venom (rate set by `L.spit`), rests 20 frames and walks on. Never spits while walking. |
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

Kinds 11-15 were added in November 2026 and are placed through the `NEW_SNAKES` list at the end of `js/levels.js` (level number + `sn` entry). They are also swapped in by the remix pass below.

**Snake mix (December 2026, `remixSnakes()` in `js/levels.js`, runs after `NEW_SNAKES`):** Levels 1-3 are untouched. From Level 4 about a quarter of each level's snakes are kinds 11-15, from Level 11 a third, in Ninja City (31-40) about 40%, and green + blue are at most half. Kinds are swapped, never added, and no layout changes. `EXTRA_SNAKES` (after the pass) adds newer snakes to L8, L9, L16 and L31, which had too few green or blue ones to swap, so every level but L9 reaches its share (the designer kept two of L9's four, the ones next to solid ground; the other two are commented out in the list). They go on the end of `sn` and are counted in `L.added`, so old saves keep their beaten snakes; add any later ones the same way. The pass starts each level's kinds at `L.mix`, or else its index; Level 40's `mix = 0` keeps Shapeshifter's snakes as they were on Level 36. Don't touch `genLevel`.

Health 2.2 for the special kinds comes from his rule: "special snakes have 10% more health" than 2 sword hits. Basic snakes take one hit.

**Fire Snake growth** (designer, December 24, 2026; numbers are `FIRE_*` in `js/snake-kinds.js`). A Fire Sword hit does no damage or burn; it adds one to `s.fed`, which sets its size, `s.grow`. It holds 8 hits (`FIRE_HOLD`; 5 at first, then the designer asked for more the same day). Other weapons, stars and stomps hurt it, and it keeps its size. The exception is The Fire Nest, whose fire stars feed it like a sword hit (`FIRE_STARS_FEED` in `js/weapons.js`; `false` makes them burn and hurt).

| Hits | `s.grow` | What it does |
|---|---|---|
| 0-2 | 0-2 | Gets bigger (drawn `fireScale` = 1 + 0.36 a step; the hit box grows less than the drawing) |
| 3-4 | 3-4 | Flies (below), and spits a fireball after each landing: 36-frame warning; duck or jump |
| 5-7 | 4 | Same size, still flying, and glows hotter with each hit |
| 8 | 5 (HUGE) | Comes down, swells for 100 frames, then pops: that beats it, takes 2 hearts within 200px, and can start a chain (below) |

**Chain reaction** (the designer, January 1, 2027: "The explosions need to do damage to the other dragons around them. If it's another fire snake it should trigger a cascading explosion."). A pop does 2 damage to every other snake within 200px, through shields (faded Ghost Snakes and boulder Rock Snakes are left alone), and sets off any Fire Snake there, whatever its size: it swells for 60 frames, plus 12 for each further one, nearest first (`blastSnakes`).
Our defaults, not his words: one chain hurts Red Eye with one burst at most (2 hearts), snakes more than 200px off screen are left out, and "Chain reaction!" shows once. `FIRE_CHAIN = false` switches it all off. Fire Nest rooms are at least 530px apart snake to snake, so a chain clears a room at most: keep it so.

**Big ones fly** (the designer, December 24, 2026: only the big ones; `fireFly`). It hovers 120px up on fire wings, so Red Eye can run under it and a jump and slash reach it. Within 300px it warns for 45 frames, then swoops in 26 at the spot where he was when it set off: keep moving. Then it rests on the ground for 130 frames, where the sword reaches it, and takes off again.

`fitFire` keeps a grown one's patrol on its ground or log and away from lanterns, the gate and the start, and it never flies out of its patrol.

**Enemy health ×1.3.** On November 28, 2026 he asked for 30% more health for enemies, both snakes and bosses. One setting, `ENEMY_HP = 1.3` in `js/state.js`, multiplies the health in this table and the boss table below (set it to 1 to undo). In the game:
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
