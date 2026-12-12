---
name: game-architecture
description: "How the Red Eye game's code fits together, how to plan a change and split it into jobs for the team. Use when planning a change, or editing the game loop, physics, saving or load order."
---

# Game architecture

| Read this | When |
|---|---|
| [code-map.md](code-map.md) | Always when planning: every file in `js/`, the load order, camera, loop and modes |
| [saved-data.md](saved-data.md) | The change touches saves, coins, the shop or anything kept between games |
| [PLAN.md](../../../docs/PLAN.md) | The request sounds like something already planned |

## Planning a change

1. **Say what the player will see**, in one or two sentences. If you can't, the request isn't clear enough: return a question with 2–4 short options a 10-year-old can pick by number.
2. **Find the code it touches.** Search for names, then read those parts.
3. **Give each job to the role that owns the files** (the table in `CLAUDE.md`). Leave out every role that has nothing to do: a new sign needs the Story Narrator and nobody else.
4. **Write each job so the agent can start at once**: what to build, the files and function names, the numbers that are decided, and which existing thing to copy. An agent that has to search for what you already found costs twice.
5. **Name the tests** that cover it, by file. QA runs those first.

The jobs run one after another in this order, and each agent sees the handoffs before it: architect, level, boss, sprite, UI/UX, story, then QA and the Token Optimizer. So the boss exists before it's drawn, and is drawn before its words are polished.

Ask a question only when the answer changes what gets built and only the designer can give it: a name, a look, what a power does. Everything else has a sensible default, so pick it and say so.

## What usually needs whom

| Request | Roles |
|---|---|
| A new level with a new world | architect (load order), level, boss, sprite, UI/UX (level button, title text), story |
| A new mad move | boss, sprite, story for its name and tip |
| A new snake | architect (`mkSnake` in `state.js`, special hit rules in `step.js`), level, sprite |
| Something new in the shop | UI/UX, plus level for a weapon's power and sprite for its look |
| "Too hard" or "too easy" | level or boss, whichever it is |

The Token Optimizer is only needed when the change makes a note untrue or adds something the notes should say.

## Building in the engine

- The game must still work when `index.html` is double-clicked: classic scripts, one shared global scope, no modules, no build step.
- Never declare the same top-level name in two files. The whole game goes blank.
- A new file needs a `<script>` tag in `index.html` in the right place, an owner in `.claude/agents/`, and a row in [code-map.md](code-map.md).
- Timers count frames (60 = 1 second), never milliseconds.
- If you change a landing rule in `step.js`, change `tests/model/reach.mjs` to match.
- Saved values are untrusted. Check and clamp anything you read back.
- Switch old features off; don't delete them. He often wants them back.
