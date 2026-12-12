# Red Eye: Jungle Ninja — project notes for Claude

Red Eye is a ninja with a red headband fighting snakes in a jungle. It's a side-scrolling, Mario-style platformer that runs in the browser. There are 30 levels, and each one ends with a giant cobra boss. Master Fang rides his cobra on Level 10, the Spike King waits on Level 23, and the Dragon Cobra is the final boss on Level 30.

- **Who's who.** The **game designer is a 10-year-old boy**: the ideas, names and rules are his. His dad (the repo owner) runs the project, builds it with Claude and reviews the code.
- **Where it's played.** Mostly on an **iPad in landscape** with the on-screen touch buttons, sometimes on a laptop with the keyboard.
- **Play link.** <https://jimpeluso.github.io/red-eye-jungle-ninja/> (GitHub Pages, deployed by CI from `main` once the tests pass).
- **The repo is public.** Never put the kid's name, photos, school or any other personal details into code, commits or docs.

---

## 1. Working with the designer (read this first)

**He types short, misspelled requests.** Read them generously. Real examples:

| He typed | Meant |
|---|---|
| `relistek`, `relistec` | realistic (art style) |
| `eser` | easier |
| `ningas`, `nigas` | ninjas |
| `snaks`, `snak` | snakes, snake |
| `harts`, `haerts` | hearts |
| `leves`, `levls` | levels |
| `heath` | health |
| `dol` | duel |
| `spon` | spawn |
| `sice` | size |
| `miny boss` | mini-boss |
| `brind back master fand` | bring back Master Fang |
| `- enmes heath 40` | enemies have 40% less health |

**He answers with numbers.** If a request is ambiguous, offer **2–4 short numbered options** in kid language and he'll reply "2". If it's clear, just do it; don't quiz him.

**He changes his mind a lot.** Each of these has flipped back and forth at least once:

- Master Fang removed, added, moved and removed again, then brought back on Level 10 riding his cobra.
- Ice snakes and ice balls added, then removed.
- Giant snakes, then back to normal size.
- "Realistic" art at 40% and 100%, then reverted to cartoon.
- Evil ninjas added, then removed.

So:

- **Do big or risky changes on a branch** (art style, enemy rework) and only merge when he's happy. A revert should be one command.
- **Don't rip out code that might come back.** Switch it off and keep it: the sword duel (`js/duel.js`), the evil ninja drawing and the ice bits are still in the code, dormant.
- When he removes something, check the whole game for leftovers: title text, win/champion text, signs and level-select chips.

**How to reply** (when he's the one asking):

- Short and excited.
- Say **where to find the new thing** ("Level 7!") and **how to beat it**.
- If something affects Dad (saved progress resets, layouts reshuffle, a setting to change), add one line starting **"For Dad:"**.

**His original vision**, from the first interview (still the north star):

- adventure, ninja hero, jungle setting, stop the bad guy
- villains are giant snakes
- fights with a mix of sword, throwing stars and sneaking
- runs and jumps side to side like Mario
- collects coins, and **coins should buy new stuff in a shop**. The shop is built (a piggy bank, colours for Red Eye, and upgrades for the next level); new weapons and super swords are planned in §9.

He also once mentioned his own snake idea (option "4") but never described it. Ask him about it if snakes come up.

---

## 2. Run, test, ship

There's **no build step**.

**Node is never installed on the Mac.** Dad wants the Mac kept clean, so every npm, Node, ESLint, Prettier and Playwright command runs in the dev container (`compose.yaml`, the official Playwright image) through the `./dev` script. Don't `brew install node` or run `npm` directly on the Mac. git and `gh` run on the Mac as usual.

**One-time setup**
- Docker Desktop must be running (`open -a Docker`).
- `./dev npm run setup` installs the packages and the test browsers into Docker volumes, not the repo folder (`node_modules/` on the Mac stays an empty mount point).
- VS Code can also "Reopen in Container" (`.devcontainer/`).
- To remove it all: `docker compose down -v`, then delete the image in Docker Desktop.

**Run it**
- Double-click `index.html`, or `./dev npm run serve` and go to <http://localhost:8000>.
- To try it on the iPad before pushing: serve it and open `http://<laptop-ip>:8000` on the same Wi-Fi.
- Helpers that only work from this computer's server (or a local file), never on the live site:
  - `?mad=15`: Play starts Level 15's boss fight with the boss one hit from getting mad, to try a mad move fast.
  - `?fps`: the frame rate at the top of the screen, and the lowest it got while a Nightfall was dark. Use it for
    the iPad frame-rate check: `http://<laptop-ip>:8000/?mad=15&fps`.
  - `?coins=600`: fills the piggy bank with 600 coins, to try the shop and the weapons. It only changes that
    server's piggy bank: the browser keeps the live game's separately, so the real one is untouched.
  - `?unlock`: opens every level on the title screen, to try the last ones. Like `?coins`, it only changes that
    server's saved data.

**Test it**
- `./dev npm test` runs everything (3 to 8 minutes, depending on how busy the Mac is): Chromium as a laptop with a keyboard, and WebKit (Safari's engine) as an iPad in landscape.
- `./dev npm run lint` runs ESLint. `./dev npm run format` runs Prettier (CI runs `format:check` and fails on unformatted code).

| Test file | What it checks |
|---|---|
| `tests/smoke.spec.mjs` | Quick checks: the Rock Snake, the boss lunge's timing on early and late levels, the burrowing bosses (Ember, Shadow) go underground, burst up and can be hit while dazed, every level and boss starts, level flow (Master Fang → Level 11, final boss → "You beat the game!"), no two files declare the same top-level name. |
| `tests/levels.spec.mjs` | The **level model** (below), one test per level: the boss gate can be reached, no dead ends, every coin, pouch and heart can be collected, checkpoints are safe, no snake patrols over a pit, sign text fits, builder rules. |
| `tests/playthrough.spec.mjs` | A **bot** plays the real game from the title to "You beat the game!" and beats every boss with real hits. It also checks the model against the engine: both say the widest jumpable gap is 244px. |
| `tests/mad.spec.mjs` | Mad moves: only once mad and then every 3rd attack, bosses without one just get angry, every move has a name, tip, part, look and sound, and every boss with one is in the test table (`MOVES`; the Dragon Cobra has his own two tests: he copies every other boss's move once before any comes back, with Venom Rain in between, and each one can be dodged against him too). For each move: the banner says how to dodge, the warning lasts at least 45 frames, standing still gets hit, a real dodge works, and the boss can't be hit afterwards until its next attack (no free hit). The dodges (walk to safe ground, duck, jump it) are in `tests/dodges.mjs`, played with real key presses. Also Coin Storm's gold pot (at most 10, empty again after "Try again", paid out on the win) and Nightfall's dark (falls and lifts gently, safe only in the fireflies' light). |
| `tests/finale.spec.mjs` | The big finish when a boss is beaten: dizzy, topples, the body pops tail to head, the win screen at 200 frames; a Thunder Strike can't restart it; Master Fang flies off; the final boss's sky fireworks and the champion screen at 270 frames. |
| `tests/snakes.spec.mjs` | The newer snakes (11-15): each one's warning, attack and how it's beaten, that they're placed in the levels, and a "snake zoo" screenshot. |
| `tests/save.spec.mjs` | Save and Continue: the checkpoint round trip, next level after a clear, leaving mid-boss, New game, beating the game clears the save, broken and tampered saves. |
| `tests/shop.spec.mjs` | The coin shop: the piggy bank starts with the saved game's coins, every coin goes in (saved with the game, so Quit to title shows it), the gold pot pays in; trying a colour on, "you need N more coins", buying, wearing, kept after reopening; screenshots of Red Eye in shop colours; the shop on the "Level clear!" screen; upgrades (2 hearts at most, the star pack, used up by the next level, kept through Try again, the boss fight and Continue, gone the level after); tampered bank, colours and upgrades; the two tabs; Escape leaves the shop; beating the game keeps the bank; Game Over → Quit to title → Continue. |
| `tests/weapons.spec.mjs` | The weapons from the shop: each one's power in the real game (damage, speed, reach, the Sai's two stabs and all-round block, the Kamas hitting behind, the Fire Sword's burn and the Lightning Sword's zap, on snakes and on a boss), that the Thunder Blade is unchanged; buying one for the next level, swapping it, carried through Try again, the boss fight and Continue, gone the level after; tampered saved weapons; screenshots of each one held, sneaking and swinging, and in the shop's preview. |
| `tests/ui.spec.mjs` | Every key; the iPad touch pads (no dead spots, sliding never sneaks, one-thumb sneak-walk, Sword-to-Jump roll and jump attack, touch timing help); the game controller (a pretend one); pause, saving, tampered saves, Game Over → Try again, the HUD, the boss-defeat regression, security (no outside requests, no CSP violations, also with the shop open, no test hook on the live site), and the `?mad`, `?fps`, `?coins` and `?unlock` try-it helpers. |

- Every test fails on any page error or failed file load.
- To check that something is remembered (a save, the piggy bank, the sound setting): open the game from the test web server, `openGame(page, { url: site })` (the `site` fixture in `tests/helpers.mjs`), then close and reopen it with `reopen(page)`, which opens it again in a new tab at the same address. **Not from the file, and not with `page.reload()`**: in the test browser, Chromium sometimes opens a local file (`file://`) with empty storage, in a reload or a new tab alike (about 1 time in 24). That once failed CI on `main` and held back a deploy. WebKit and the real https site don't do this.
- Tests use a seeded `Math.random` and Playwright's clock paused, so runs are identical. `tick(page, n)` in `tests/helpers.mjs` moves the game n frames (60 = 1 second). `run(page, n)` does the same without drawing: drawing an iPad-sized frame is slow in WebKit, so use `run`, or a loop inside `page.evaluate`, for anything longer than a few frames.
- Screenshots go to `tests/shots/<browser>/` (gitignored). **Look at them after any visual change.** Tests prove things work, not that they look right.
- The `?test` hook, `window.__t`, only exists when the page is opened from a local file or `localhost`, never on the live site. It has getters for `p`, `snakes`, `B`, `mode`, `li`, `lit`, `coins`, `LT`, `spits`, `waves`, `zones`, `parts`, `bank`, `wardrobe`, `kit` and `zaps`, the `key` and `tch` inputs, and `LEVELS`, `BOSSES`, `PALS`, `MAD`, `COPIES`, `PARTS`, `LOOKS`, `moverBox`, `nightDark`, `lungeFrames`, `COLOURS`, `UPGRADES`, `WEAPONS`, `WEAPON_LOOKS`, `weaponBox`, `BURN`, `PREVIEW`, `wearing`, `sfx`, `mkSnake`, `startLevel`, `startBoss`, `respawnAt`, `bossHit`, `unlocked`, `step` and `draw`.

**The level model** (`tests/model/`)
- `measure.mjs` records Red Eye's jumps and falls frame by frame from the real `step()`, so changes to jumping or running are picked up automatically.
- `reach.mjs` uses those with the landing rules of `step.js` (one-way logs, moving logs, which surface catches him first, coyote jumps, pit walls) to find every surface he can reach and everything he can collect. If you change the landing rules in `step.js`, update `reach.mjs` to match.
- `bot.mjs` follows the model's map in the real engine: it tries a jump, checks where Red Eye actually landed, and rewinds if it went wrong.
- When a level change breaks a test, the message names the level and the problem, e.g. "coin 12 at (1450, 300)". **Level fixes are the designer's call:** show him the problem and offer options.

**Ship it**
- Push to `main` (or merge a pull request). CI (`.github/workflows/ci.yml`) runs lint, the format check and every test. If they pass, it deploys **only the game files** (`index.html`, `manifest.webmanifest`, `css/`, `js/`, `fonts/`, `icons/`) to GitHub Pages, about 5 minutes after the push.
- If CI fails, nothing is deployed and the iPad keeps the last good version.
- On the iPad, "Add to Home Screen" makes it a full-screen app (via `manifest.webmanifest` and the `icons/` folder).
- **Dependabot** opens update pull requests on Mondays for the test tools, the GitHub Actions and the container image. Minor and patch updates to the npm tools merge themselves once CI passes. Everything else waits for Dad.
- The `main` branch blocks force-pushes and deletion, and requires the `test` check on pull requests. Dad (admin) can still push straight to `main`.

**Before every push:** `./dev npm test` passes, and you've looked at the screenshots for anything visual.

---

## 3. How the code is put together

Every file in `js/` is a **plain classic `<script>`**, not a module. They all share **one global scope** and are loaded **in order** by `index.html`. Classic scripts were chosen on purpose so the game still works when you double-click `index.html` (ES modules don't load over `file://`).

Rules that follow from that:

- **Top-level code in a file can only use things from files loaded before it.** Functions can call anything when they run.
- **Never declare the same top-level name in two files.** That's a SyntaxError and the whole game goes blank. ESLint and the smoke test both catch it.
- **Adding a file means adding a `<script>` tag** in the right place in `index.html`.
- **Every file starts with its one-line header comment, then `'use strict';`.**
- ESLint builds each file's allowed globals from the top-level names the other files declare (`eslint.config.mjs`), so a typo in a name fails `./dev npm run lint`. No list to keep up to date.
- Formatting is Prettier (`.prettierrc.json`, 120 columns): one statement per line. Don't hand-compress code. `.git-blame-ignore-revs` hides the one big reformat from `git blame`.

| File | What's in it |
|---|---|
| `js/core.js` | `$`, the canvas `cv`/`ctx`, world constants `WH=580` (world height), `GY=460` (top of the ground), `STEP` (60 fps tick), `ARENA=960` (boss arena width), `drawOn` (borrow the drawing code for another canvas) |
| `js/palettes.js` | `PALS`: the colours of every world |
| `js/levels.js` | Levels 1–10 (hand-made), `genLevel()` and Levels 11–30, `LEVELS`, the special snakes' places (`NEW_SNAKES`), `arena()` |
| `js/bosses.js` | `BOSSES`: every giant cobra |
| `js/scenery.js` | Coins (Level 1 hand-placed in `CO`, others via `autoCoins`), seeded background scenery, `load(level)` |
| `js/state.js` | Game state variables, helpers (`hit`, `rnd`, `pp`), `mkSnake`, `newPlayer`, `startLevel`, `startBoss`, `go(mode)`, banners, unlocks |
| `js/save.js` | Save and Continue: `saveGame`, `readSave` (checks every saved value), `continueGame`, `clearSave`, `showContinue` (the title screen buttons) |
| `js/weapons.js` | Red Eye's weapons: `WEAPONS` (the Thunder Blade and the nine from the shop, with their numbers and powers), `weapon()` (his now), `startSwing`, `swingHits`, `swingBlocks`, `weaponBox`, `guardBox`, `strike` (a snake), `strikeBoss`, the Fire Sword's burning (`stepBurn`, `stepBossBurn`) and the Lightning Sword's zaps (`zapFrom`, `zaps`) |
| `js/shop.js` | The coin shop: the piggy bank (`bank`, `earn`, `loadBank`, `saveBank`), the colours (`COLOURS`, `wardrobe`, `wearing`), the upgrades and weapon for the next level (`UPGRADES`, `kit`, `useKit`) and the shop screen (`openShop`, `showShop`, its tabs `shopShow`, `pick`, `buyPicked`) |
| `js/effects.js` | Particles (`puff`, `dust`, `sparkle`, `firework`) and pop-up text (`pop`) |
| `js/sound.js` | All sound effects (`sfx.*`), synthesised with Web Audio. There are no sound files. |
| `js/enemies.js` | `ebox` (hit boxes), `moveSnake` (behaviour per kind), `hitEnemy`, `kill`, `gain` (super meter) |
| `js/player.js` | Shadow Clones, Thunder Strike, `hurt`, `fallen`, `over`, `levelClear`, `champ` |
| `js/mad.js` | Mad moves: `MAD` (each boss's extra attack once it's mad: a part plus options), `PARTS` (spots, drops, wave, sweep, roller, runners, night), `getMad`, `startMad`, the dazed state (the burrow's), ground spots (`zones`: warn, then erupt; also the Fire Snake's flames), the movers (`stepMover`, `moverBox`: the big wave, the sweep, the roller, the runners), the night (`B.night`, `nightDark`) and the gold pot (`POT_MAX`, `potCoins`, `payPot`) |
| `js/snake-kinds.js` | The newer snakes, kinds 11-15: `moveNewSnake`, `shieldFront`, `ghostFaded`, `clangOff` |
| `js/boss.js` | Giant cobra AI: `pickAttack`, `summon`, `bossHit`, `bossStep` state machine, and the big finish when it's beaten (`startDefeat`, `defeatStep`, `popBody`) |
| `js/duel.js` | Master Fang sword duel. **Not used** (he said "no duel"); kept switchable. |
| `js/step.js` | `step()`, one game tick: input, physics, collisions, enemies, items, camera |
| `js/draw-world.js` | Drawing helpers (`rr`, `circle`, `ell`), trees, ground, water/lava/clouds, logs, signs, lanterns, gate, coins, items |
| `js/draw-enemies.js` | `snake()` and the special snakes (`drawRock`, `twoHead`, flying wings) |
| `js/draw-ninjas.js` | `fig()` (any ninja), `ninja()` (Red Eye), `fang()`, plus dormant evil-ninja and duel drawing, `redEyeLook` (his look and shop colours, shared by the game and the shop's preview) |
| `js/draw-weapons.js` | The shop's weapons: `WEAPON_LOOKS`, `drawWeapon` (each one), how each moves (`swingAngle`, `heldWeapon`: slash, poke, two stabs, spin) and its trail (`weaponTrail`), burning flames (`burnFlames`), zaps (`zapLine`) and the shop's weapon pictures (`weaponIcon`). The Thunder Blade is still drawn by `fig()` itself. |
| `js/draw-mad.js` | Drawing the mad moves: `LOOKS` (each move's colours, drawing and how it lands, by name), then each part's drawing: Moss's leaves and vines, Thunder's crackling circles and lightning, the falling fireballs and rocks with their shadows, the big wave, Fang's sword wave, the Spike Ball, the runners (the Twister, Rex's waves of earth, Bolt's rings of lightning, the Shadow Snakes), the big gold coins, and the night (`drawNight`: the dark, the fireflies, the shadow thorns); also the Fire Snake's flames |
| `js/draw-mad-worlds.js` | Drawing the mad moves of Levels 24–30: meteors, cannonballs, venom drops, bones, sharks, the bee swarm (their `LOOKS` entries are in `js/draw-mad.js`) |
| `js/draw-snake-kinds.js` | Drawing the newer snakes: their colours (`NEW_SKIN`), the hanging Drop Snake, the coiling Spring Snake, flame crests, shields, ghost fading |
| `js/draw-boss-extras.js` | What the bosses of Levels 24–30 wear or grow (`BOSS_DECO`): antennae, a cherry, fins, horns, a pirate hat, feelers, dragon wings |
| `js/draw-worlds.js` | The scenery of Levels 24–30 (`WORLDS`: sky, hills, the two rows of "trees", what hangs from the top) |
| `js/draw-boss.js` | The giant cobra body (`bodyPts`) and head (with X eyes when beaten), temple walls and torches |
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
- A normal level runs: `startLevel(i)` → walk past `L.gate` → `startBoss(L.boss)` in `arena(k)`.
- When the boss is beaten, `levelClear()` shows the win screen and unlocks the next level. If the boss has `final:true`, `champ()` shows the "You beat the game!" screen instead.
- During a boss fight, `boss` is `true` and `B` holds the fight state (`B.cfg` is the `BOSSES` entry).

**Saved data** (in `localStorage`, always wrapped in try/catch)
- `redeye-unlock` is the highest unlocked level index; `redeye-mute` is the sound setting.
- `redeye-bank` is the **piggy bank** (`js/shop.js`): coins kept between games, spent in the shop.
  - Every coin goes into this game's count (`p.coins`, the score on the win and champion screens) and into the bank, through `earn(n)`: level coins, coins dropped by snakes, sneak attacks, and the gold pot when Goldscale is beaten.
  - The bank is written whenever the game saves (`saveGame` calls `saveBank`), so the bank and the save always agree. Coins grabbed after the last save come back in the level on Continue, and they aren't in the bank yet either: no double counting. `toTitle()` reads the bank back.
  - The first time, it starts with the coins in the saved game, so he could shop straight away.
  - New game and beating the game keep it. Replaying a level earns its coins again, which is normal for a shop game.
- `redeye-colours` is the colours he's bought (`own`, like `"outfit:gold"`) and is wearing (`outfit`, `trail`). Kept forever (Dad's rule).
- `redeye-kit` is the **upgrades and weapon** bought for the next level (`heart`: 0-2 extra hearts, `stars`: 0-1 star pack, `weapon`: a shop weapon's id or `''`). `useKit()` hands them to Red Eye when a level starts (`startLevel`) or is continued (`continueGame`), as far as they fit (8 hearts at most, one weapon; the rest waits for the next level), then they're `p.maxHearts`, `p.pouch` and `p.weapon` for that level and its boss fight. Upgrades and weapons last one level (Dad's rule): the next level's `newPlayer()` starts without them (with the Thunder Blade, `weapon: 'blade'`).
- `redeye-save` is the game in progress (`js/save.js`), so the title screen can offer **Continue**.
  - **When it saves:** a level starts; a lantern checkpoint lights; a boss fight starts; a level is cleared (the save then points at the next level's start); the player leaves the app; **Quit to title** (on the pause and Game Over screens; a save made on Game Over comes back with full hearts).
  - **What it keeps:** the level, the last checkpoint, hearts (and the most he can have, `maxHearts`), the stars in a pouch (`pouch`), the weapon he's carrying (`weapon`), coins, stars, super meter, time, kills and sneak attacks, which snakes are beaten, and which coins, pouches and hearts were taken.
  - After a level is cleared, the save points at the next level's start with full hearts, no upgrades and the Thunder Blade, the same as pressing "Next level". (Before December 7, 2026, Continue there kept the hearts he finished the level with.)
  - **Continue** goes back to the last checkpoint, or the start of a boss fight. Beaten snakes stay beaten, like "Try again" after a Game Over.
  - **New game** starts over and keeps unlocked levels. **Beating the game** clears the save.
  - If a level's snakes, coins or lanterns change, old saves skip the "beaten / taken" lists for that level but keep the rest. A breaking change to the format needs a new `v` number.
- Saves are per web address. The game used to live at a claude.ai artifact link, so unlocks didn't carry over to GitHub Pages.
- Saved values are untrusted (anyone can edit them in their browser): `unlocked()`, `readSave()`, `readBank()`, `readColours()` and `readKit()` check and clamp them, and `tests/ui.spec.mjs`, `tests/save.spec.mjs`, `tests/shop.spec.mjs` and `tests/weapons.spec.mjs` check tampered values.

The old claude.ai artifact link is frozen at version 38. Its snapshot/restore code (`window.claude.hot`) was removed from this repo on November 27, 2026.

---

## 4. Data formats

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
| `sn` | `[x, patrolFrom, patrolTo, y, speed, kind]` | Snakes (kinds below). `y` is usually `GY`; a smaller `y` puts the snake on a log. |
| `gate` | x | Walking past this starts the boss fight. |
| `end` | x | Right edge of the level. |
| `spit` | frames | Time between spitter shots. Lower means harder. |
| `boss` | index | Index into `BOSSES`. |
| `coins` | optional | Level 1 uses hand-placed `CO`. Every other level gets `autoCoins(L)` from the level shape. |

**Levels 1–10** are hand-made. **Levels 11–30** come from `genLevel({seed, diff, pal, name, s1, s2, boss})`.

How the generator works:
- It's seeded, so the same seed gives the same layout every time.
- Every generated level has its gate at `GEN_GATE` (6750). Levels 1–10 have theirs between 6150 and 6750. All 30 were made about 1.5 times longer on December 11, 2026 (the designer: "more longer"), by adding to the end, so the first part of each one is as it was.
- `diff` (3–7 so far) controls gap width, snake speed, how many snakes there are, and how often spitters fire.
- It always keeps gaps at 260px or less, and any gap over 150px gets a stepping log or a moving log.
- **Changing the generator or its `pool` of snake kinds reshuffles every generated level.** That happened when the Rock Snake was added to `pool`. Run the tests and add a "For Dad:" note.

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

### Bosses (`js/bosses.js`)

```js
{ name, sub, pal, hp, minion, atk, mad, col:{o,a,b,h,m,bl}, rider?, spikes?, final?, redEye?, eye?, deco?, duel? }
```

| Field | Meaning |
|---|---|
| `atk` | Any of `'lunge'`, `'slam'`, `'spit'`, `'wave'` (ground shock wave), `'spikes'` (shoots spikes), `'summon'` (calls snakes), `'burrow'` (goes underground; see below) |
| `minion` | Snake kind it summons (0–3) |
| `col` | Colours: `o` outline, `a`/`b` body, `h` highlight, `m` hood markings, `bl` belly |
| `rider` | Master Fang sits on its head (his own hit box, and he shouts "Snakes, attack!") |
| `final` | Beating it shows the "You beat the game!" screen |
| `redEye` / `eye` | Eye colour |
| `spikes` | Spiky look |
| `deco` | What it wears or grows, by name in `BOSS_DECO` (`js/draw-boss-extras.js`): `'alien'`, `'candy'`, `'fins'`, `'dino'`, `'pirate'`, `'bee'`, `'dragon'` |

The hood markings are a ring and a diamond. They once looked like a second pair of eyes, so keep them that way.

**Bosses are referenced by index, so never reorder or delete entries. Add new bosses at the end.**

The health below is `hp` in `bosses.js`. The game gives every boss 30% more (`ENEMY_HP`, rounded), so Moss really has 39, Master Fang 104, the Spike King 182 and the Dragon Cobra 208.

| Index | Boss | Level | Health |
|---|---|---|---|
| 0 | Moss | 1 | 30 |
| 1 | Thunder | 2 | 35 |
| 2 | Tide | 3 | 40 |
| 3 | Ember (also **burrows**) | 4 | 45 |
| 4 | Shadow (the one that **burrows**) | 5 | 50 |
| 11 | Venom | 6 | 60 |
| 8 | Magma | 7 | 55 |
| 9 | Bog | 8 | 60 |
| 10 | Storm | 9 | 65 |
| **5** | **Master Fang on his giant cobra** (`rider`, attacks: lunge, wave, summon) | **10** | **80** |
| 13 | Rex | 11 | 72 |
| 14 | Dune | 12 | 76 |
| 15 | Crystal | 13 | 80 |
| 16 | Bolt | 14 | 85 |
| 17 | Dusk | 15 | 88 |
| 18 | Splash | 16 | 92 |
| 19 | Spore | 17 | 96 |
| 20 | Nightshade | 18 | 100 |
| 21 | Goldscale | 19 | 104 |
| 22 | Inferno | 20 | 108 |
| 23 | Cyclone | 21 | 112 |
| 24 | Toxic | 22 | 116 |
| **7** | **Spike King** (shoots spikes; the final boss until December 2026) | **23** | **140** |
| 25 | Nova | 24 | 120 |
| 26 | Sugar | 25 | 124 |
| 27 | Reef | 26 | 128 |
| 28 | Fossil | 27 | 132 |
| 29 | Barnacle | 28 | 136 |
| 30 | Stinger | 29 | 140 |
| **31** | **Dragon Cobra** (`final`, copies the other bosses' mad moves, shoots spikes) | **30** | **160** |
| 6 | Master Fang sword duel (`duel`) | unused | 100 |
| 12 | Thorn, the castle cobra | unused (Master Fang took Level 10) | 68 |

Boss fight mechanics:
- **No logs against a mini-boss** (the designer, December 11, 2026: "delete" them). Only Master Fang's fight and the final boss's still have the two logs (`ARENA_LOGS` and `arena(k)` in `js/levels.js`); he was asked, and chose to keep those. So every mad move must be dodgeable from the ground. Tide's wave was 95px tall, made for hopping on a log, so it came down to 60px.
- Every boss has a **phase 2** below half health: faster, more snakes.
- **Mad moves** (`js/mad.js`): a boss with a `mad` field gets mad at phase 2. A banner names the move ("Moss is mad! Vine Grab!"), the move comes straight away, then every 3rd attack. The designer picked one for every boss (November 28, 2026), and every boss a level uses has its move now. The last seven came with Levels 24–30 (December 11, 2026). In level order:

  | Boss | `mad` | Move | Warning | Dodge |
  |---|---|---|---|---|
  | Moss (1) | `vines` | **Vine Grab** | leaves rustle on two patches, one under Red Eye | step off the leaves |
  | Thunder (2) | `lightning` | **Lightning Call** | three circles crackle and glow | step out of the circles (it can't be jumped) |
  | Tide (3) | `tide` | **Tidal Wave** | water rises behind Tide | jump it (60px tall: about 10 frames of slack) |
  | Ember (4) | `fire` | **Fire Rain** | four shadows grow on the ground, one after another | stay out of the shadows |
  | Shadow (5) | `rocks` | **Cave-in** | five shadows grow, one after another | stay out of the shadows |
  | Venom (6) | `fog` | **Poison Fog** | a purple cloud forms in front of Venom and a dashed line shows its height | duck (Sneak) |
  | Magma (7) | `lava` | **Lava Geysers** | three spots glow and bubble, then bulge | step off them (150px tall: a jump can't clear them) |
  | Bog (8) | `mud` | **Mud Wave** | a wave of mud rises behind Bog | jump it (about 10 frames of timing slack) |
  | Storm (9) | `twister` | **Twister** | a little tornado grows out of the ground in front of Storm | jump it (about 10 frames of slack) |
  | Master Fang (10) | `slash` | **Fang Slash** | he raises his sword, a purple crescent forms and a dashed line shows its height | duck (Sneak); a log works too |
  | Dune (12) | `sand` | **Sandstorm** | a sand cloud forms, with a dashed line; it flies fast | duck (Sneak) |
  | Rex (11) | `stomp` | **Rex Stomp** | the ground cracks, glows and bulges in front of Rex; he rears up, then stomps, three times | jump all three waves of earth (about 17 frames of slack each) |
  | Crystal (13) | `crystals` | **Crystal Rain** | shadows ringed in crystal light, closer together than Cave-in | stay out of the shadows |
  | Bolt (14) | `clap` | **Thunder Clap** | sparks crackle on a glowing ring in front of Bolt; he rears up, then slams down and lightning strikes, twice | jump both rings of lightning (about 17 frames of slack each) |
  | Dusk (15) | `nightfall` | **Nightfall** | night falls: the screen goes dark (Red Eye's glow and Dusk's head still show) and fireflies fly from Red Eye to two safe spots, which light up | stand in the fireflies' light (the shadow thorns are taller than a jump) |
  | Splash (16) | `geysers` | **Geysers** | ripples spread on three wide spots, then they bulge | step off them (150px tall) |
  | Spore (17) | `mushrooms` | **Mushroom Pop** | the ground bulges and wobbles, cracks and puffs spores; a red cap peeks out | step off it (130px tall: no standing jump gets through) |
  | Nightshade (18) | `shadows` | **Shadow Snakes** | a dark pool spreads in front of Nightshade, with glowing eyes in it | jump the three snakes (about 16 frames of slack each) |
  | Goldscale (19) | `coinstorm` | **Coin Storm** | four shadows grow, glinting gold, one after another; then big gold coins drop in | stay out of the shadows; then grab the little coins (below) |
  | Inferno (20) | `firewall` | **Fire Wall** | a row of flames rises behind Inferno | jump it (about 9 frames of slack) |
  | Cyclone (21) | `clouds` | **Lightning Clouds** | storm clouds gather high over three wide ringed spots, with rain | get out from under them (it can't be jumped) |
  | Toxic (22) | `gas` | **Poison Gas** | a green cloud forms, with a dashed line | duck (Sneak) |
  | Spike King (23) | `ball` | **Spike Ball** | poof, he curls into a spiky ball that shakes and growls | jump over it, there and back (it hurts at most once) |
  | Nova (24) | `meteors` | **Meteor Shower** | six shadows grow, close together | stay out of the shadows |
  | Sugar (25) | `choco` | **Chocolate Wave** | a wave of chocolate rises behind Sugar | jump it (about 9 frames of slack) |
  | Reef (26) | `sharks` | **Shark Attack** | a fin circles in a pool in front of Reef, twice | jump both sharks (about 15 frames of slack each) |
  | Fossil (27) | `bones` | **Bone Spikes** | the ground cracks on three wide spots and bone tips poke out | step off them (150px tall) |
  | Barnacle (28) | `cannons` | **Cannonballs** | five shadows grow, one after another | stay out of the shadows |
  | Stinger (29) | `bees` | **Bee Swarm** | a swarm gathers in front of Stinger, with a dashed line | duck (Sneak) |
  | Dragon Cobra (30) | `copycat` | **Copycat**, then his own `venomrain`, **Venom Rain** | the copied move's own; Venom Rain: seven shadows, close together | the copied move's own; Venom Rain: stay out of the shadows |

  **Copycat** (the Dragon Cobra). His `MAD` entry has `copies: true` and `own: 'venomrain'` instead of a part. `nextMove(b)` picks each mad move: a copied one, then Venom Rain, then another copied one. He copies every move in `COPIES` once, in a random order, before any comes back. `COPIES` fills itself in from `MAD`, so a new boss's move is copied too; Coin Storm is left out, because the gold pot is Goldscale's. `b.move` is the move going on now. The banner names it and gives its tip each time ("Dragon Cobra copies / Shark Attack! / Jump both sharks!"), because it's always a different dodge.

  **The gold pot** (Coin Storm; Dad's rule): each big coin bursts into 2 little coins, and the ones Red Eye grabs go into a pot shown in the HUD (`B.pot`, "3/10"), not into his coins. The pot is paid out when Goldscale is beaten ("Gold pot! +8"). At most `POT_MAX` (10) coins a fight: once the pot and the coins lying around add up to 10, the big coins leave no more. "Try again" starts a fresh fight with an empty pot. Without this he could farm coins, because a mad move comes back every 3rd attack and "Try again" keeps the coins he has.

  **The dark** (Nightfall; Dad's rule: check the frame rate on the real iPad before merging, the same risk that sank the "realistic" art). It's one small canvas (160px wide) with soft holes in it (Red Eye's glow, the boss's head, snakes, the safe spots), stretched over the screen: one image a frame, with no shadows or big gradients (`drawNight`; its comment has the measurements and a cheaper fallback). It falls over 30 frames and lifts over 40, never in a flash.

  The banner's third line is the move's `tip`, how to dodge it ("Duck! (Sneak)").

  **How a move is built.** Each `MAD` entry is one **part** with its options, plus a **look**:

  | Part (`PARTS`) | What happens | Options | Used by |
  |---|---|---|---|
  | `spots` | ground spots (`zones`) appear around Red Eye, one right under him, warn, then erupt | `n`, `gap`, `w`, `h`, `act`, `stay` | Vine Grab, Lightning Call, Lava Geysers, Geysers, Mushroom Pop, Lightning Clouds, Bone Spikes |
  | `drops` | shadows grow one after another, then something drops into each (zones with `sky: true`) | `n`, `gap`, `coins` (little coins each one bursts into, for the gold pot) | Fire Rain, Cave-in, Crystal Rain, Coin Storm, Meteor Shower, Cannonballs, Venom Rain |
  | `wave` | a big wave rises behind the boss, then rolls across (`waves`, `big: true`); can't be blocked | `h`, `speed` | Tidal Wave, Mud Wave, Fire Wall, Chocolate Wave |
  | `sweep` | something forms in front of the boss, then flies across (`waves`, `sweep: true`) | `y` (70 = head height), `speed`, `sword` | Fang Slash, Poison Fog, Sandstorm, Poison Gas, Bee Swarm |
  | `roller` | the boss curls into a ball that rolls there and back (`waves`, `roll: true`) | `r`, `speed` | Spike Ball |
  | `runners` | things come along the ground from just in front of the boss, one after another, each with its own warning where it sets off (`waves`, `run: true`); sword and stars clang off them | `n`, `every` (frames between them), `w`, `h`, `speed`, `slam` (the boss rears up and stomps as each one goes) | Twister, Rex Stomp, Thunder Clap, Shadow Snakes, Shark Attack |
  | `night` | night falls (`B.night`, drawn by `drawNight`), fireflies fly from Red Eye to safe spots, then the ground everywhere else erupts (wide zones with a `night: true` look, drawn over the dark) | `n` (safe spots), `w`, `h`, `warn` (84 frames: longer, because it's dark), `act` | Nightfall |

  - A move only lists the options that differ from its part's `def`, plus `sound` (the `sfx` played when it starts).
  - `look` names an entry in `LOOKS` (`js/draw-mad.js`): its colours, its drawing and how it lands (shake, dust, bits, sound). The comment above `LOOKS` says what each part's looks need.
  - **A new move that reuses a part** is one `MAD` line, a new `LOOKS` entry if it needs a new look, the boss's `mad` field, and a line in the `MOVES` table in `tests/mad.spec.mjs`. If it needs a new kind of dodge, add it to `tests/dodges.mjs`.
  - Movers (wave, sweep, roller, runners) are moved by `stepMover`. A move hurts at most once, however many movers it has (the runners share one `one.hurt` flag). `moverBox(w)` is the part that hurts.
  - While the Spike King is a ball (`curled()`), the cobra isn't drawn and can't be hit; sword and stars clang off the ball.
  - Ember and Shadow still burrow as a normal attack too.
- **The big finish** when a boss is beaten (his request: "make something flashier" than coiling back to its cave). The winning hit throws its head back, its eyes turn to X's and it sways, dizzy, with stars; it topples and crashes onto the ground; its body pops into little fireworks from the tail to the head; the head bursts in the biggest one (one soft flash) with confetti in its colours; then the win screen, 200 frames (3.3 s) after the hit. The final boss gets extra fireworks in the sky and 270 frames. Master Fang flies off his cobra. `KO` in `js/boss.js` has the timings.
- **Fair-play rules for mad moves** (keep them): at least 45 frames (0.75 s) of warning; one clear way to dodge; 1 heart of damage; no flashing; **no free hit afterwards**: the boss goes straight back to its place (`recover`) and fights on. That last one is Dad's rule (November 29, 2026); before that the boss lay dazed after its move and could be hit. `tests/mad.spec.mjs` checks the warning, the dodge, and that swinging the sword right at the boss's head does nothing until its next attack.
- **Burrow** (Ember on Level 4 and Shadow on Level 5; his idea: "cave snake can go underground", then "a snake on Level 4 too"). The sequence:
  1. `dive`: the cobra sinks into the ground.
  2. `under`: a dirt mound, with the cobra's back poking out, chases Red Eye.
  3. `rumble`: it stops under him with a "!" and red eyes in the crack. That's the warning to move.
  4. `burst`: the head erupts out of a hole and hurts him if he's standing on it.
  5. `dazed`: the head lies on the ground with stars, and **can be hit** like `stuck`.
  6. `redive` and `rise`: it sinks back and comes up at its usual spot.

  State lives on `B`: `ug` (underground), `sink` (0 to 1), `mx` (mound x), `hole` (x of the hole). The drawing is `underground()`, `burrowBack()`, `burrowNeck()` and `burrowFront()` in draw-boss.js, which clip the cobra at ground level. While `B.ug` is true there's no neck wall, only a soft wall at x=760. It's always picked as the second attack (so you see it early), then about 35% of the time. To give another boss the attack, add `'burrow'` to its `atk`.
- The **lunge**: the boss rears back (the wind-up, which is the warning), then strikes, then its head stays stuck on the ground (when Red Eye can hit it). Dad asked for it 10% faster, and faster on later levels (December 7, 2026): `lungeFrames(b)` scales the wind-up and the strike from 10% faster on Level 1 to 25% faster on Level 23 (wind-up 41 → 35 frames, 29 → 24 once the boss is mad; strike 14 → 12) and 30% on Level 30 (32, 22 and 11). The stuck time doesn't change.
- The **lunge** counts as a hit with knockback. Its invisible "neck wall" only blocks near ground height and pushes gently (6px per frame). There used to be a bug where the wall dragged and pinned Red Eye during the lunge ("I freeze and get stuck"), so **don't bring back a hard wall**.

### Palettes (`js/palettes.js`)

`PALS.<name>` has these fields:

| Field | What it colours |
|---|---|
| `sky` | Gradient, 4 stops |
| `sun` | `'r,g,b'` |
| `sunA` | Sun opacity |
| `hA` | Distant hills |
| `tB`, `tC` | Back and front trees |
| `hC` | Near hills |
| `can` | Canopy |
| `vine` | Vines |
| `lip` | Grass edge, 3 shades |
| `dirt` | Ground |
| `log` | Logs |
| `mist` | Haze |

Flags:
- `dark`: dark level, so Red Eye gets a glow
- `water` / `lava` / `clouds`: what's in the pits
- `wcol`: pit liquid colours `[top, bottom, shine]`
- `world`: the world's own scenery instead of trees and vines, by name in `WORLDS` (`js/draw-worlds.js`). Levels 24–30 have one each; the others are all the jungle's.

Make variants with `Object.assign({}, BASE, {...})`, the way `PALS.sunset`, `PALS.toxic` and the others are built.

---

## 5. Red Eye: moves and numbers

**Starting stats.** 6 hearts and 5 throwing stars; each pouch gives +3 stars. With the shop's upgrades, for one level: up to 8 hearts (`p.maxHearts`), and the star pack (start with 10 stars, and pouches give 5: `p.pouch`).

**Sword (the Thunder Blade).** Does 2 damage to snakes and has extra reach.

**Weapons from the shop** (`js/weapons.js`, drawn by `js/draw-weapons.js`). The designer picked each one's power on December 8, 2026. He carries one at a time, for one level (§9); without one he has the Thunder Blade. The numbers are in `WEAPONS`; anything not listed is the Thunder Blade's.

| Weapon | Power | Numbers |
|---|---|---|
| Thunder Blade (his own) | | 2 damage, a swing every 22 frames, reaches 70 pixels past his front edge, a snake can't be hit again for 24 frames |
| Katana | swings 30% faster | a swing every 16 frames; a snake can be hit again after 17 |
| Spear | a long poke | reaches 125 |
| Axe | a heavy chop | 3 damage, a swing every 30 frames |
| Sai | two quick stabs, and blocks venom, spikes and shock waves **all round him** while swinging (the others only block in front) | 1 damage a stab, so 2 a swing; a swing every 18 frames; reaches 58. The first stab doesn't knock the snake back, so the second reaches it. |
| Kamas | a spin that hits snakes on both sides | reaches 64 each way |
| Fire Sword | what it hits catches fire and takes 1 more damage | `BURN` = 40 frames later |
| Lightning Sword | every hit also zaps the closest other snake | 2 damage (`ZAP_DMG`) to the closest awake snake within 400 pixels (`ZAP_RANGE`); never the boss |
| Long Sword | reaches farther | reaches 100 |
| Giant Sword | hits twice as hard, bosses too | 4 damage |

- Every power works on bosses too where it makes sense: the boss takes the weapon's damage, burns, and its hit zaps a small snake.
- Every swing animates over 16 frames (`p.sw`). `swingHits()` says when it hits and `weaponBox()` where. `swingBlocks()` and `guardBox()` say what blocks venom, spikes and shock waves.
- He holds a shop weapon in his hand (`WEAPON_LOOKS`: `rest`, and `low` when sneaking), with the Thunder Blade still on his back. The Thunder Blade's own drawing in `fig()` hasn't changed.

**Super meter** (`p.sp`, 0–100):
- It fills from hits and kills (`gain()`) and doesn't fill while clones are out.
- When it's full, he can use one of two super moves:

| Super move | Key / button | What it does |
|---|---|---|
| Thunder Strike | C or L / **Super** | Lightning hits every enemy on screen: 8 damage to snakes, 10 to a boss |
| Shadow Clones | V / **Clones** | Two shadow Red Eyes fight for 8 seconds (`cloneT=480`) |

**Sneaking.** Crouching in tall grass hides him, and a sleeping snake dies in one hit (a sneak attack).

**Getting hurt.** `hurt(src)` takes `src.dmg || 1` hearts and knocks him back. Falling in a pit costs a heart and returns him to the last safe spot. At 0 hearts it's Game Over: **Try again** (back to the last checkpoint, or the start of the boss fight) or **Quit to title** (saves first, so Continue does the same).

**His colours.** `ninja()` draws him in the outfit and sword trail he's wearing from the shop (`wearing()`): the outfit is `ink` and `arm`, the trail is `band` and `edge` (or `rainbow`, six thin bands). The headband and his one glowing eye stay red. His whole look comes from `redEyeLook(pose)`, and the shop's preview draws him with it too (through `drawOn`), so the shop always shows the same Red Eye as the game. Don't hand-draw him anywhere else.

**Keyboard**

| Action | Keys |
|---|---|
| Run | ← / → or A / D |
| Jump | Space, ↑ or W |
| Sneak | ↓ or S |
| Sword | Z or J |
| Star | X or K |
| Thunder | C or L |
| Clones | V |

**Touch** (redesigned November 2026 because the iPad was much harder than the keyboard; the measurements are in the `touch-controls` pull request)
- **Each pad is one touch area** (`PADS`, `leftKeys`, `rightKeys` and `syncThumbs` in `js/main.js`). There are no dead spots: a thumb anywhere in a pad works a button. Sliding onto another button takes over without lifting the thumb.
- **Left pad, like a d-pad:** Left and Right on top, Sneak below. Which side of the pad the thumb is on picks Left or Right, with a narrow "don't run" strip in the middle. Pulling the thumb down to the Sneak row adds Sneak. So sliding along the arrows never sneaks, and one thumb can **sneak-walk** (down and to one side).
- **Right pad:** Clones, Super, Star, Sword and Jump (the biggest). The nearest button wins. **Between Sword and Jump does both**, an air attack with one thumb.
- **Touch is a little more forgiving** (`touchAssist`, set by the last input): Red Eye can still jump 10 frames after running off an edge (keyboard: 7), and an early Jump is remembered for 12 frames before landing (keyboard: 8). The level model uses the keyboard numbers.
- The buttons sit 24px above the bottom edge (the iPad's swipe-home strip), are see-through so snakes behind them stay visible, and only show while playing.
- Icon sizes use `calc(var(--s)*.44)`, not percentages, which made them tiny on iPad.

**Game controller** (Bluetooth Xbox or PlayStation pads on the iPad, through the Gamepad API; `pollPad()` in `js/main.js`, read once per frame)

| Action | Xbox | PlayStation |
|---|---|---|
| Run, sneak | Left stick or d-pad (down = sneak) | same |
| Jump | A (or d-pad up) | Cross |
| Sword | X | Square |
| Star | B | Circle |
| Thunder Strike | Y | Triangle |
| Shadow Clones | LB or RB | L1 or R1 |
| Pause; pick on menus | Start (A also picks) | Options (Cross also picks) |

Using a controller hides the touch buttons; touching the screen brings them back. `tests/ui.spec.mjs` tests the controller with a pretend one.

Hearts are `p.hearts` out of `p.maxHearts`. `newPlayer()` starts at 6, and `retry()`, `champ()` ("5 of 8"), the lantern hearts and the HUD (8 heart icons, 7 and 8 hidden without upgrades) all read `p.maxHearts`, so change the starting number in `newPlayer()` only.

---

## 6. Current design decisions (the canon right now)

- **30 levels**, each with its own world and giant cobra boss. They get harder as you go: tougher bosses, faster and more numerous snakes, wider gaps that always have something to land on.
- **Level 10: Master Fang riding his giant spiked cobra.** It's a boss battle, not the final boss, and there's no sword duel and no throwing stars for Master Fang. He was made easier once already.
- **Level 23: the Spike King.** He has spikes and shoots spikes. He was the final boss until the designer asked for 7 more levels.
- **Level 30: the Dragon Cobra** is the final boss, in a burning dragon lair. His super move is **Copycat** (he steals a different boss's mad move every time), and in between he does his own, **Venom Rain**.
- **Levels 24–30** are worlds the designer picked: Outer Space, Candy Land, Under the Sea, Dinosaur Valley, Pirate Cove, the Honey Hive and the Dragon's Lair.
- **Levels 4 and 5: Ember and Shadow go underground** and burst up under Red Eye.
- **Snakes are normal size** (`GS=1`). Giant snakes were tried and reverted.
- **Cartoon art.** "Realistic" art was tried and fully reverted.
- **No evil ninjas, no ice snakes or ice balls.** Removed by request; the code is dormant.
- **6 hearts** (up to 8 for one level with the shop's extra hearts).
- **The coin shop** is on the title screen and the "Level clear!" screen: a piggy bank that keeps coins between games, colours for Red Eye that are kept forever, and upgrades that last one level. Weapons and super swords come next (§9).
- Title pill: "30 levels, Master Fang and the Dragon Cobra". If the level count or the villains change, update it, the champion text and the level-select chips.

---

## 7. Gotchas

- **Adding a level** means:
  - a `genLevel` line with a new seed (or a hand-made level)
  - a palette if it's a new world, and its scenery in `WORLDS` if it isn't a jungle
  - a boss appended to `BOSSES`
  - the level added to `LEVELS`
  - a level-select chip in `index.html` (`data-i` is the 0-based index)
  - the title pill text updated
  - `./dev npm test` (the level model checks the new level can be finished and everything in it reached)

  `unlocked()` and save restore read `LEVELS.length` and `BOSSES.length`, so they adjust on their own.
- **`[hidden]{display:none!important}` must stay** in the CSS. All menu screens rely on it.
- **The shop is a panel over the title or "Level clear!" screen, not a mode.** The game stays in `'title'` or `'win'` while it's open (`shopFrom` is where Back goes), so nothing (like leaving the app) can save a made-up game over the real save. Enter and Space press the shop button you're on, like any web page; Escape goes back.
- **Sounds need a tap first.** Audio only starts after a tap or click (`initAudio()` on Play); that's an iPad rule.
- **iPad performance.** Avoid creating lots of gradients or shadows per object per frame. The "realistic" art dropped to about 30 fps at Retina resolution. The fixed timestep keeps the game speed right, but it looks choppy.
- **Fonts** are stored in `fonts/` (Lilita One and Nunito 700/800, Latin letters, SIL Open Font License), so the game never contacts another website.
- **Security rules (Content-Security-Policy in `index.html`).** The page may only load its own files and can't run inline code: no `<script>` without `src`, no `onclick="…"` or `style="…"` attributes in the HTML, no `<style>` tags. Setting `element.style.x` from JS is fine. Anything from another website (a font, script or image) would need the policy changed, so copy the file into the repo instead.
- **`<svg>` elements have no `.hidden` property.** Use `el.toggleAttribute('hidden', on)`. (The mute icon never changed because of this.)
- **Boss pop-up text** indexes with `((hp%3)+3)%3`, because health can go negative from multi-damage hits.
- **Level-select chips** always call `startLevel(i)`. A leftover special case once made chip 7 start the Master Fang duel.
- **Sleeping snakes** must still die in one hit from `hitEnemy` (the sneak attack). Keep that when changing damage rules.

---

## 8. History

- **November 2026:** started as a claude.ai artifact (38 versions) through an interview with the designer.
- **November 27, 2026:** moved to this repo. The game was split from one 113 KB HTML file into `css/` and `js/`, with no behaviour changes. Added the smoke test, the app icon and manifest, and GitHub Pages.
- **November 27, 2026 (later):** security review and QA pass.
  - Tooling: dev container, ESLint and Prettier, CI that deploys only when the tests pass, Dependabot.
  - Security: fonts copied into the repo, a Content-Security-Policy, the test hook made local-only.
  - Tests: the level model and the bot playthrough.
  - Fixed: Game Over during a boss's defeat animation, the mute icon never changing, touch buttons staying "held" after switching apps.
- **November 27, 2026 (evening):** Save and Continue, five new snakes (kinds 11-15), mad moves for the first five bosses (plus the burrow for Ember and Shadow), then Fang Slash, the Spike Ball and the big finish when a boss is beaten. The Pages deploy was split into its own `pages` and `deploy` jobs after one deploy ran a moment too early.
- **November 28, 2026:** the designer picked a mad move for each of the other 16 bosses, built in four batches, so every boss a level uses has one now. Enemies got 30% more health (`ENEMY_HP`).
- **November 29, 2026:** mad moves stopped giving a free hit (Dad's rule). The coin shop was planned (§9), and its first phase built: the piggy bank and colours for Red Eye. Game Over got a "Quit to title" button, and Quit to title saves now, like leaving the app.
- **December 7, 2026:** the shop's second phase: upgrades for one level (extra hearts and the star pack) and a Shop button on the "Level clear!" screen. Prices doubled. The boss lunge got 10% faster, and faster still on later levels. Tests that check something is remembered run over a local web address (see §2).
- **December 8, 2026:** the shop's third phase: weapons and super swords for one level (Katana, Spear, Axe, Sai, Kamas; Fire, Lightning, Long and Giant swords), each with the power the designer picked (§5). The shop got two tabs, "Next level" and "Colours", to fit them on the iPad. Weapons cost 60 and super swords 120 (Dad: double). `?coins=600` fills the piggy bank to try them from this computer's server (§2).
- **December 11, 2026:** 7 more levels (24–30) with new worlds, bosses and mad moves, and every level about 1.5 times longer, all the designer's request. The Dragon Cobra is the new final boss, with Copycat and Venom Rain; the Spike King stays on Level 23. `?unlock` opens every level to try them from this computer's server (§2).

---

## 9. What's next (the plan)

Plans agreed with Dad and the designer, in the order they'll be built. Each phase is its own branch and pull request: the designer tries it on the iPad, and it merges only on Dad's go. When a phase merges, move it to §8 and update the sections it changed. Add new plans here.

### The coin shop

His original idea from the first interview: "coins should buy new stuff in a shop". Dad started it on November 28, 2026.

**Decided**

| Question | Answer |
|---|---|
| Where is the shop? | A **Shop** button on the title screen (the designer), and on the **"Level clear!" screen** after every level, so upgrades can be bought for the next one (Dad, December 7, 2026). |
| What can you buy? | **Upgrades**, **new colours**, **new weapons** and **super swords**. Not power-ups for the next level. |
| Do coins stay saved? | **Yes, a piggy bank**: coins are saved between games, so he can save up (the designer). |
| Do upgrades stay? | **Never for good. Upgrades, weapons and super swords only last for one level** (Dad, November 29 and December 7, 2026): that level and its boss fight, through Try again and Continue. They're gone once the level is cleared. |
| Colours? | **Kept forever** once bought (Dad, November 29, 2026). They only change how Red Eye looks. |
| Prices? | **Doubled** on December 7, 2026 (Dad: "too inexpensive"). |
| Weapon powers? | **The designer accepted all nine proposals** (December 8, 2026: "all good"). They're in §5. |
| Weapons? | **Katana, Spear, Axe, Sai and Kamas** ("Commas" in Dad's message, read as kamas, the paired sickles), **and** the four super swords: Fire Sword, Lightning Sword, Long Sword, Giant Sword (Dad, December 7, 2026: "both"). Red Eye carries one at a time, picked in the shop; his Thunder Blade is the free one. No ice sword: ice was removed by request. |

**Still to decide** (ask before building the phase that needs it)

1. **Balance.** A stronger weapon partly undoes the 30% more health. Check with the playthrough bot. The Giant Sword (4 damage, normal speed) and the Fire Sword (2, plus 1 from the fire) both beat the Axe (3 damage, slower). Now that super swords cost double, that's fair, but he may still want the Axe stronger than the other 60-coin weapons.

**Prices.** Each level has about 100 coins, and the whole game has 3,039 (it was 64 and 1,474 before the levels got longer and there were 7 more, so everything is easier to afford now; `__t.LEVELS.map(L => L.coins.length)`), plus up to 10 from Goldscale's gold pot. Doubled on December 7, 2026.

| What | Price | Lasts | Phase |
|---|---|---|---|
| Outfit colour: blue, green, purple or white | 80 each | forever | 1 (built) |
| Gold outfit | 200 | forever | 1 (built) |
| Sword trail colour: blue, green or pink | 80 each | forever | 1 (built) |
| Rainbow sword trail | 200 | forever | 1 (built) |
| Extra heart, up to 2 (8 hearts) | 30 each | one level | 2 (built) |
| Star pack: start with 10 stars, and pouches give 5 instead of 3 | 20 | one level | 2 (built) |
| A weapon: Katana, Spear, Axe, Sai or Kamas | 60 each | one level | 3 (built) |
| A super sword: Fire, Lightning, Long or Giant | 120 each (double: Dad, December 8, 2026) | one level | 3 (built) |

- A fully powered-up level (2 hearts, the star pack and a weapon) costs 140 coins, about a level and a half's worth, or 200 (2 levels' worth) with a super sword.
- The headband stays red, because he's Red Eye.
- Prices are in `COLOURS` and `UPGRADES` at the top of `js/shop.js`, and in `WEAPONS` (`js/weapons.js`).

**Phases**

1. **Piggy bank and the shop screen, with colours. Built November 29, 2026** (how it works: §3 "Saved data", `js/shop.js`). Tap a colour to try it on (the preview and Red Eye behind the shop wear it), then Buy; colours he owns are free to swap.
2. **Upgrades for one level, and the shop on the "Level clear!" screen. Built December 7, 2026** (§3 "Saved data", `redeye-kit`; §5). Tap an upgrade, then Buy; it's "ready" for the next level, and used up when that level starts or is continued.
3. **Weapons and super swords. Built December 8, 2026** (§5; §3 "Saved data", `kit.weapon` and the save's `weapon`). Two rows in the shop, "Weapons" and "Super swords", on its "Next level" tab (colours moved to a "Colours" tab, so it all fits on the iPad). Tap one to see it in the preview, then Buy; it's "Ready" for the next level. Picking another while one is ready swaps it for the difference in price: a weapon for a super sword is 60 more, and the other way gives 60 back.

The level model and the bot don't use upgrades or weapons, so they keep proving the game can be beaten without any.

### Other things on the list

- **Nightfall's iPad frame-rate check** (Dusk, Level 15). It merged without one. Serve the game, open `http://<laptop-ip>:8000/?mad=15&fps` on the iPad, and read "lowest in the dark". If it's choppy, a cheaper way to draw the dark is described in `drawNight`'s comment (`js/draw-mad.js`).
- **His own snake idea** ("option 4" in the first interview, never described). Ask him about it when snakes come up.
