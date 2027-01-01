# Code map

The rules for these files (one shared scope, load order, no build step) are in the [house rules](../house-rules/SKILL.md). ESLint builds each file's allowed globals from the top-level names the other files declare (`eslint.config.mjs`), so a typo in a name fails `./dev npm run lint`, with no list to keep up to date. `.git-blame-ignore-revs` hides the one big reformat from `git blame`.

| File | What's in it |
|---|---|
| `js/core.js` | `$`, the canvas `cv`/`ctx`, world constants `WH=580` (world height), `GY=460` (top of the ground), `STEP` (60 fps tick), `ARENA=960` (boss arena width), `drawOn` (borrow the drawing code for another canvas) |
| `js/palettes.js` | `PALS`: the colours of every world |
| `js/levels.js` | Levels 1–10 (hand-made), `genLevel()` and the levels it builds (11 on), `LEVELS`, the special snakes' places (`NEW_SNAKES`), `arena()`, `EXTRA_SNAKES`, the secret levels (`buildNest`; `NEST_ROOMS`, `fillNest`, `NEST_LEVEL`; `FIRE_ROOMS`, `fillFireNest`, `fireLedges`, `FIRE_NEST_LEVEL`) |
| `js/bosses.js` | `BOSSES`: every giant cobra |
| `js/scenery.js` | Coins (Level 1 hand-placed in `CO`, others via `autoCoins`), seeded background scenery, `load(level)` |
| `js/state.js` | Game state variables, helpers (`hit`, `rnd`, `pp`), `mkSnake`, `newPlayer`, `startLevel`, `startBoss`, `go(mode)`, banners, unlocks |
| `js/save.js` | Save and Continue: `saveGame`, `readSave` (checks every saved value; a defeated boss saves as 'next level'), `continueGame`, `clearSave`, `showContinue` (the title screen buttons) |
| `js/weapons.js` | Red Eye's weapons: `WEAPONS` (the Thunder Blade and the nine from the shop, with their numbers and powers), `weapon()` (his now), `startSwing`, `swingHits`, `swingBlocks`, `weaponBox`, `guardBox`, `strike` (a snake), `strikeBoss`, the Fire Sword's burning (`stepBurn`, `stepBossBurn`) and the Lightning Sword's zaps (`zapFrom`, `zaps`) |
| `js/shop.js` | The coin shop: the piggy bank (`bank`, `earn`, `loadBank`, `saveBank`), the colours (`COLOURS`, `wardrobe`, `wearing`), the upgrades and weapon for the next level (`UPGRADES`, `kit`, `useKit`) and the shop screen (`openShop`, `showShop`, its tabs `shopShow`, `pick`, `buyPicked`) |
| `js/effects.js` | Particles (`puff`, `dust`, `sparkle`, `firework`) and pop-up text (`pop`) |
| `js/sound.js` | All sound effects (`sfx.*`), synthesised with Web Audio. There are no sound files. |
| `js/enemies.js` | `ebox` (hit boxes), `moveSnake` (behaviour per kind), `hitEnemy`, `kill`, `gain` (super meter) |
| `js/player.js` | Shadow Clones, Thunder Strike, `hurt`, `fallen`, `over`, `levelClear`, `champ` |
| `js/mad.js` | Mad moves: `MAD` (each boss's extra attack once it's mad: a part plus options), `PARTS` (spots, drops, wave, sweep, roller, runners, night), `getMad`, `startMad`, the dazed state (the burrow's), ground spots (`zones`: warn, then erupt; also the Fire Snake's flames), the movers (`stepMover`, `moverBox`: the big wave, the sweep, the roller, the runners), the night (`B.night`, `nightDark`) and the gold pot (`POT_MAX`, `potCoins`, `payPot`) |
| `js/snake-kinds.js` | The newer snakes, kinds 11-15: `moveNewSnake`, `shieldFront`, `ghostFaded`, `clangOff`, the Fire Snake's growth and flying (`growFire`, `fireFly`, `fireScale`, `FIRE_*`) and its chain reaction (`blastSnakes`) |
| `js/boss.js` | Giant cobra AI: `pickAttack`, `summon`, `bossHit`, `bossStep` state machine, the big finish when it's beaten (`startDefeat`, `defeatStep`, `popBody`), the egg scene (`eggStep`), and Shapeshifter's heads and tricks (`updateHeads`, `startTrick`) |
| `js/duel.js` | Master Fang sword duel. **Not used** (he said "no duel"); kept switchable. |
| `js/step.js` | `step()`, one game tick: input, physics, collisions, enemies, items, camera |
| `js/draw-world.js` | Drawing helpers (`rr`, `circle`, `ell`), trees, ground, water/lava/clouds, logs, signs, lanterns, gate, coins, items |
| `js/draw-enemies.js` | `snake()` and the special snakes (`drawRock`, `twoHead`, flying wings) |
| `js/draw-ninjas.js` | `fig()` (any ninja), `ninja()` (Red Eye), `fang()`, plus dormant evil-ninja and duel drawing, `redEyeLook` (his look and shop colours, shared by the game and the shop's preview) |
| `js/draw-weapons.js` | The shop's weapons: `WEAPON_LOOKS`, `drawWeapon` (each one), how each moves (`swingAngle`, `heldWeapon`: slash, poke, two stabs, spin) and its trail (`weaponTrail`), burning flames (`burnFlames`), the burning throwing star (`fireStar`), zaps (`zapLine`) and the shop's weapon pictures (`weaponIcon`). The Thunder Blade is still drawn by `fig()` itself. |
| `js/draw-mad.js` | Drawing the mad moves: `LOOKS` (each move's colours, drawing and how it lands, by name), then each part's drawing: Moss's leaves and vines, Thunder's crackling circles and lightning, the falling fireballs and rocks with their shadows, the big wave, Fang's sword wave, the Spike Ball, the runners (the Twister, Rex's waves of earth, Bolt's rings of lightning, the Shadow Snakes), the big gold coins, and the night (`drawNight`: the dark, the fireflies, the shadow thorns); also the Fire Snake's flames |
| `js/draw-mad-worlds.js` | Drawing the mad moves of Levels 24–30 and 36–39: meteors, cannonballs, venom drops, bones, sharks, the bee swarm, and Ninja City part 3's laser, sound wave, clock hands and ghost snakes (their `LOOKS` entries are in `js/draw-mad.js`) |
| `js/draw-snake-kinds.js` | Drawing the newer snakes: their colours (`NEW_SKIN`), the hanging Drop Snake, the coiling Spring Snake, flame crests, shields, ghost fading |
| `js/draw-boss-extras.js` | What the bosses of Levels 24–30 wear or grow (`BOSS_DECO`): antennae, a cherry, fins, horns, a pirate hat, feelers, dragon wings; Ninja City's neon, lanterns, slime, smoke, moon, robot, bell, clock and ghost (some also draw over the body); and the egg scene (`drawEgg`) |
| `js/draw-worlds.js` | The scenery of Levels 24–30, Ninja City and The Fire Nest (also its ground, `fireNestGround`) (`WORLDS`: sky, hills, the two rows of "trees", what hangs from the top; `cityGap` draws Ninja City's pits) |
| `js/draw-boss.js` | The giant cobra body (`bodyPts`) and head (with X eyes when beaten), Boo's see-through drawing (`drawGhost`), temple walls and torches |
| `js/render.js` | Lightning bolts, health bars, shock waves, grass, then `world()` and `render()` |
| `js/main.js` | `resize`, `hud`, the main loop, keyboard, touch and game-controller input, buttons, start-up, the `?test` hook |

**Coordinates and camera**
- The world is 580 units tall, and the top of the ground is `GY=460`. The canvas is scaled by `sc` to fit the screen.
- `cam` is the camera's x position. `TOP` is the top of the visible area in world units; it goes negative on tall screens, so draw sky and canopy from `TOP`, not 0.
- Draw world things in world coordinates. The HUD is HTML, not canvas.

**Loop**
- `frame()` runs `step()` at a fixed 60 Hz using an accumulator, then `render()` once per animation frame.
- **All timers count frames** (60 = 1 second). That keeps game speed the same even when an iPad drops frames.

**Modes and level flow**
- `mode` is one of `'title' | 'play' | 'paused' | 'over' | 'win' | 'champ'`, and `go(m)` shows the matching screen.
- **Secret levels** are not in `LEVELS`: The Snake Nest (`NEST_LEVEL`, `li` = `NEST_LI`, -1) and The Fire Nest (`FIRE_NEST_LEVEL`, `FIRE_LI`, -2). Test with `isSecret(li)` and look levels up with `levelAt(li)`, not `LEVELS[li]`. Both have `boss: -1`; walking past the gate wins. `startSecret(i)` (`startNest()`, `startFireNest()`) opens one if `secretOpen(i)`: `champion()` (set by `crown()`) for the first, `nestBeaten()` (set by `beatNest()`) for the second. A `[data-secret]` button is hidden until its level is open (`go()`).
- A level's optional `weapon` is free for that level (The Fire Nest: `'fire'`), also after Try again and Continue. Its optional `stars: 'fire'` sets his stars on fire (`fireStars()`); it's read from the level, never saved.
- A normal level runs: `startLevel(i)` → walk past `L.gate` → `startBoss(L.boss)` in `arena(k)`.
- When the boss is beaten, `levelClear()` shows the win screen and unlocks the next level. `final:true` means big boss (the long finish). `ends` decides what follows: `'egg'` (Dragon Cobra) runs the egg scene inside the boss's `'defeat'` state (`B.egg`, `B.baby`, `drawEgg`) and then the "World 1 beaten" screen; `'game'` (Shapeshifter, last level) calls `champ()`, the "You beat the game!" screen.
- `WORLD1 = 30`. The title has world tabs (`tab`, `.wtab`; `chips()` shows the `.chips` group with the matching `data-w`; chips past `LEVELS.length` would show '?' and be inactive; all 40 are built). World 2 is locked until Level 30 is beaten. render.js: `PAL.city` uses `cityGap` for pits.
- During a boss fight, `boss` is `true` and `B` holds the fight state (`B.cfg` is the `BOSSES` entry).
