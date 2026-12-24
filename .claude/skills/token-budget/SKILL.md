---
name: token-budget
description: "Keeps the Red Eye team's notes short, correct and in one place, and measures what each agent costs to start. Use after a change to update the notes, or when asked what the team costs."
---

# Token budget

## Measure first

`./dev npm run team` prints what each agent reads before it starts, checks every limit, link and file owner, and fails if something is off. It's also part of `npm run lint`, so CI runs it.

| Notes | Limit | Loaded |
|---|---|---|
| `CLAUDE.md` | 10 KB | by the main session; by an agent only if it works from a folder above the game's |
| The `house-rules` skill | 6 KB | by every agent and the main session, every time |
| An agent in `.claude/agents/` | 3 KB | each time that agent starts |
| A `SKILL.md` | 6 KB | each time its agent starts |
| Any other file in a skill folder | none | only when someone opens it |

## Where a fact goes

Write it once, in the first of these that fits:

1. **The code**, as a comment, if it explains one function.
2. **A skill's extra file** (`mad-moves.md`, `shop.md`), if one role needs it some of the time. Most facts go here.
3. **That role's `SKILL.md`**, if the role needs it every time.
4. **The `house-rules` skill**, only if every role needs it every time: a code rule, a team rule, a design decision in force.
5. **`CLAUDE.md`**, if only the main session needs it: talking to the designer, running the team, shipping.

Everywhere else, link to it. Two copies drift apart, and nobody can tell which one is right.

What happened goes in `docs/HISTORY.md`, one entry per date. What's planned goes in `docs/PLAN.md`. Nobody loads those by default.

## After a change

1. Read the handoffs, then `git diff --stat`.
2. Fix what's no longer true: counts, tables, file names. Search for the old number across `CLAUDE.md`, `README.md`, `docs/` and `.claude/`.
3. Add what the next person would get wrong without being told. Keep **who decided it and when** for rules from Dad or the designer, because that's why nobody may change them.
4. Delete what the code already says. Before removing a fact, make sure it's written somewhere else or wrong.
5. Run `./dev npm run team`.

## Where the team's tokens go

- **Agents that had nothing to do.** If one returned "no change needed", the plan should have left it out. Say so in your handoff.
- **Searching twice.** If two agents hunted for the same thing, the plan should have named it.
- **Long output.** Test logs go to a file; read the failures. One contact sheet (`tests/look.mjs`) replaces twenty screenshots.
- **The full test run**: once per change, at the end.

The team runs on the model in Dad's settings. Three agents name `model: opus` in their own file, because their mistakes cost the most to fix: `software-architect`, `dragon-boss-designer` and `qa-analyst`. Opus costs more per token, so don't add it to another agent without Dad's OK. If `CLAUDE_CODE_WORKFLOW_SUBAGENT_MODEL` is set, it overrides those lines whenever the `game-team` workflow runs.

Each agent's `effort` is in its own file: high for planning and boss fights, low for words and notes.
