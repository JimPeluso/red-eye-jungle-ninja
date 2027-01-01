# Red Eye: Jungle Ninja — project notes for Claude

Red Eye is a ninja with a red headband fighting snakes in a jungle. It's a side-scrolling, Mario-style platformer that runs in the browser. There are 36 levels so far, and each one ends with a giant cobra boss (plus two secret bonus levels). Master Fang rides his cobra on Level 10, the Spike King waits on Level 23, and the Dragon Cobra guards Level 30, the end of World 1. His egg hatches Shapeshifter, a baby three-headed cobra who runs off to World 2 (Ninja City) and is its last boss.

- **Who's who.** The **game designer is a 10-year-old boy**: the ideas, names and rules are his. His dad (the repo owner) runs the project, builds it with Claude and reviews the code.
- **Where it's played.** Mostly on an **iPad in landscape** with the on-screen touch buttons, sometimes on a laptop with the keyboard.
- **Play link.** <https://jimpeluso.github.io/red-eye-jungle-ninja/> (GitHub Pages, deployed by CI from `main` once the tests pass).
- **The repo is public.** Never put the kid's name, photos, school or any other personal details into code, commits or docs.

This file is for the main session, the one that talks to people. What every agent needs is in the house rules (§3), and each role's details are in its skill (§2). What happened is in [docs/HISTORY.md](docs/HISTORY.md) and what's planned in [docs/PLAN.md](docs/PLAN.md).

---

## 1. Working with the designer (read this first)

**He types fast, and his requests are short.** Read them generously and go by what he means, not the exact words. "Enemies health 40" meant 40% less health, not 40 health points.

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

Dad split the work into roles on December 12, 2026: **the team builds the changes to this game from now on.** Each role is an agent (`.claude/agents/`) that starts with the [house rules](.claude/skills/house-rules/SKILL.md) and its own skill (`.claude/skills/`).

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

## 3. House rules: the code and the canon

Every agent starts with these too. They live in one file, so change them there:

@.claude/skills/house-rules/SKILL.md

---

## 4. Run, test, ship

**Node is never installed on the Mac** (Dad keeps it clean): every npm, Node, ESLint, Prettier and Playwright command runs in the dev container (`compose.yaml`, the official Playwright image) through the `./dev` script. Don't `brew install node` or run `npm` directly on the Mac. git and `gh` run on the Mac.

**One-time setup**
- Docker Desktop must be running (`open -a Docker`).
- `./dev npm run setup` installs the packages and the test browsers into Docker volumes, not the repo folder (`node_modules/` on the Mac stays an empty mount point).
- VS Code can also "Reopen in Container" (`.devcontainer/`).
- To remove it all: `docker compose down -v`, then delete the image in Docker Desktop.

**Run it**
- Double-click `index.html`, or `./dev npm run serve`: <http://localhost:8000>.
- On the iPad before pushing: serve and open `http://<laptop-ip>:8000` on the same Wi-Fi.
- Helpers that only work from this computer's server (or a local file), never on the live site:
  - `?mad=15`: Play starts Level 15's boss fight with the boss one hit from getting mad, to try a mad move fast.
  - `?fps`: the frame rate at the top of the screen, and the lowest it got while a Nightfall was dark. Use it for
    the iPad frame-rate check: `http://<laptop-ip>:8000/?mad=15&fps`.
  - `?coins=600`: fills the piggy bank with 600 coins, to try the shop and the weapons. The live game's piggy bank is untouched.
  - `?unlock`: opens every level and both secret levels on the title screen, to try them. The live game's saves are untouched.

**Test it**
- `./dev npm test` runs everything (10 to 20 minutes), as a laptop in Chromium and an iPad in WebKit (Safari's engine). One test file: `./dev npx playwright test tests/ui.spec.mjs`. Only one run at a time.
- `./dev npm run lint` runs ESLint and checks the team's files. `./dev npm run format` runs Prettier.
- `./dev node tests/look.mjs level:24 boss:24 mad:24` draws those into one picture, `tests/shots/look.png`.
- What each test file covers: [test-suites.md](.claude/skills/game-testing/test-suites.md).

**Ship it**
- Push to `main` (or merge a pull request). CI (`.github/workflows/ci.yml`) runs lint, the format check and every test. If they pass, it deploys **only the game files** (`index.html`, `manifest.webmanifest`, `css/`, `js/`, `fonts/`, `icons/`) to GitHub Pages, usually 10 to 15 minutes after the push.
- If CI fails, nothing is deployed and the iPad keeps the last good version.
- On the iPad, "Add to Home Screen" makes it a full-screen app (via `manifest.webmanifest` and the `icons/` folder).
- **Dependabot** opens update pull requests on Mondays for the test tools, the GitHub Actions and the container image. Minor and patch updates to the npm tools merge themselves once CI passes. Everything else waits for Dad.
- The `main` branch blocks force-pushes and deletion, and requires the `test` check on pull requests. Dad (admin) can still push straight to `main`.

**Before every push:** `./dev npm test` passes, and you've looked at the screenshots for anything visual.
