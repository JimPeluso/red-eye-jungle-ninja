# Red Eye: Jungle Ninja — project notes for Claude

Red Eye is a ninja with a red headband fighting snakes in a jungle. It's a side-scrolling, Mario-style platformer that runs in the browser. There are 36 levels so far, and each one ends with a giant cobra boss. Master Fang rides his cobra on Level 10, the Spike King waits on Level 23, and the Dragon Cobra guards Level 30, the end of World 1. His egg hatches Shapeshifter, a baby three-headed cobra who runs off to World 2 (Ninja City) and is its last boss.

- **Who's who.** The **game designer is a 10-year-old boy**: the ideas, names and rules are his. His dad (the repo owner) runs the project, builds it with Claude and reviews the code.
- **Where it's played.** Mostly on an **iPad in landscape** with the on-screen touch buttons, sometimes on a laptop with the keyboard.
- **Play link.** <https://jimpeluso.github.io/red-eye-jungle-ninja/> (GitHub Pages, deployed by CI from `main` once the tests pass).
- **The repo is public.** Never put the kid's name, photos, school or any other personal details into code, commits or docs.

This file is what everyone needs, every time. Each role's details are in its skill (§2); what happened is in [docs/HISTORY.md](docs/HISTORY.md) and what's planned in [docs/PLAN.md](docs/PLAN.md).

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
- collects coins, and **coins should buy new stuff in a shop**. The shop is built: a piggy bank, colours for Red Eye, and upgrades, weapons and super swords for the next level ([shop.md](.claude/skills/ui-ux-design/shop.md)).

He also once mentioned his own snake idea (option "4") but never described it. Ask him about it if snakes come up.

---

## 2. The team

Dad split the work into roles on December 12, 2026: **the team builds the changes to this game from now on.** Each role is an agent (`.claude/agents/`) with its own skill (`.claude/skills/`).

| Role | Agent | Skill | Owns |
|---|---|---|---|
| Software Architect | `software-architect` | [game-architecture](.claude/skills/game-architecture/SKILL.md) | Plans every change; the engine, saving, load order |
| Level Designer | `level-designer` | [level-design](.claude/skills/level-design/SKILL.md) | Levels, snakes, Red Eye's moves and weapons' power |
| Dragon Boss Designer | `dragon-boss-designer` | [boss-design](.claude/skills/boss-design/SKILL.md) | Bosses, their attacks and mad moves |
| Sprite Designer | `sprite-designer` | [sprite-art](.claude/skills/sprite-art/SKILL.md) | All drawing, colours, effects |
| UI/UX Designer | `ui-ux-designer` | [ui-ux-design](.claude/skills/ui-ux-design/SKILL.md) | Menus, the shop, controls, sound |
| Story Narrator | `story-narrator` | [story-telling](.claude/skills/story-telling/SKILL.md) | Every word the player reads |
| QA Analyst | `qa-analyst` | [game-testing](.claude/skills/game-testing/SKILL.md) | The tests; says what's broken and whose it is |
| Token Optimizer | `token-optimizer` | [token-budget](.claude/skills/token-budget/SKILL.md) | These notes, and what the team costs |

Each agent's file lists exactly which files it owns.

**How a change gets made** (you, the main session, are the one who talks to people)

1. **Understand the request** with the designer (§1). Settle anything unclear before starting, because the team can't ask him halfway.
2. **Run the team**: the `game-team` workflow (`/game-team <request>`), with his words and everything he decided. It plans, builds, tests and updates the notes, and uses only the roles the change needs. Dad has already asked for this, so don't ask again each time.
3. **If it comes back with questions**, ask them, then run it again with `{ request, answers }`.
4. **Look at the pictures yourself**, then tell the designer where to find the new thing and how to beat it.
5. **Ask before committing. Merge to `main` only on Dad's go**, because merging puts it on the iPad.

**Small things don't need the team.** For a typo, one number or one colour, load that role's skill, make the change and run the test file that covers it. For a job that's clearly one role's, send it to that agent, then to `qa-analyst`. The whole team costs many times more than the change is worth.

---

## 3. The code

Every file in `js/` is a **plain classic `<script>`**, not a module. They share **one global scope** and load **in order** from `index.html`, so the game still works when you double-click it. There's no build step.

- **Never declare the same top-level name in two files.** That's a SyntaxError and the whole game goes blank.
- **Top-level code can only use things from files loaded before it.** Functions can call anything when they run.
- **A new file needs a `<script>` tag** in the right place, a one-line header comment, then `'use strict';`.
- **All timers count frames** (60 = 1 second).
- **Nothing loads from another website.** The security policy in `index.html` blocks it, and inline code too.
- Formatting is Prettier (120 columns). Don't hand-compress code.

Every file and what's in it: [code-map.md](.claude/skills/game-architecture/code-map.md).

---

## 4. Run, test, ship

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
- `./dev npm test` runs everything (3 to 8 minutes), as a laptop in Chromium and an iPad in WebKit (Safari's engine). One test file: `./dev npx playwright test tests/ui.spec.mjs`. Only one run at a time.
- `./dev npm run lint` runs ESLint and checks the team's files. `./dev npm run format` runs Prettier.
- `./dev node tests/look.mjs level:24 boss:24 mad:24` draws those into one picture, `tests/shots/look.png`.
- What each test file covers: [test-suites.md](.claude/skills/game-testing/test-suites.md).

**Ship it**
- Push to `main` (or merge a pull request). CI (`.github/workflows/ci.yml`) runs lint, the format check and every test. If they pass, it deploys **only the game files** (`index.html`, `manifest.webmanifest`, `css/`, `js/`, `fonts/`, `icons/`) to GitHub Pages, about 5 minutes after the push.
- If CI fails, nothing is deployed and the iPad keeps the last good version.
- On the iPad, "Add to Home Screen" makes it a full-screen app (via `manifest.webmanifest` and the `icons/` folder).
- **Dependabot** opens update pull requests on Mondays for the test tools, the GitHub Actions and the container image. Minor and patch updates to the npm tools merge themselves once CI passes. Everything else waits for Dad.
- The `main` branch blocks force-pushes and deletion, and requires the `test` check on pull requests. Dad (admin) can still push straight to `main`.

**Before every push:** `./dev npm test` passes, and you've looked at the screenshots for anything visual.

---

## 5. Current design decisions (the canon right now)

- **World 1 is 30 levels**, each with its own world and giant cobra boss. They get harder as you go; gaps always have something to land on.
- **Level 10: Master Fang riding his giant spiked cobra.** No sword duel and no throwing stars for Master Fang. He was made easier once already.
- **Level 23: the Spike King.** He has spikes and shoots spikes.
- **Level 30: the Dragon Cobra** is the end of World 1, in a burning dragon lair. When he falls, an egg hatches Shapeshifter as a baby (designer, December 12, 2026). His super move is **Copycat** (he steals a different boss's mad move every time), and in between he does his own, **Venom Rain**.
- **Levels 24–30** are worlds the designer picked: Outer Space, Candy Land, Under the Sea, Dinosaur Valley, Pirate Cove, the Honey Hive and the Dragon's Lair.
- **World 2: Ninja City** (Levels 31-40, night rooftops, lanterns, neon signs with pictures only; the designer, December 12, 2026). Parts 1 and 2 are built (Levels 31-35; Shapeshifter is on 36). Part 3 adds 4 before him ([PLAN](docs/PLAN.md)).
- **The last level is always Shapeshifter's**, the giant three-headed cobra. He turns into World 1's cobras and hides as a lantern or chimney (the designer's name and tricks).
- **Levels 4 and 5: Ember and Shadow go underground** and burst up under Red Eye.
- **Snakes are normal size** (`GS=1`).
- **Cartoon art.** "Realistic" art was tried and fully reverted.
- **No evil ninjas, no ice snakes or ice balls.** Removed by request; the code is dormant.
- **6 hearts** (up to 8 for one level with the shop's extra hearts).
- **The coin shop** is on the title screen and the "Level clear!" screen: a piggy bank that keeps coins between games, colours for Red Eye that are kept forever, and upgrades, weapons and super swords that last one level.
- Title pill: "40 levels, ...". If the level count or villains change, update it, the champion text and the chips.
