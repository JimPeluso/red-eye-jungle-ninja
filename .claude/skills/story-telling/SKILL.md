---
name: story-telling
description: "The Red Eye game's story, voice and where every word the player reads lives. Use when writing or changing names, signs, banners, dodge tips, win or Game Over messages, or the README's story."
---

# Story telling

## The story

Red Eye is a jungle ninja with a red headband, one glowing eye and the Thunder Blade. He fights giant snakes to make the jungle safe. He runs, jumps, sneaks and battles through his levels, each guarded by a giant cobra. Master Fang, who commands the snakes, rides his own cobra on Level 10. The Spike King waits on Level 23. The Dragon Cobra ends World 1 and copies every other boss's move; his egg hatches a baby three-headed cobra, **Shapeshifter**, who flees to Ninja City (World 2). There he grows into a giant, the last boss, who turns into other cobras and hides as a lantern or chimney.

That's all that's settled. The designer makes the rest up, so don't invent history, family or reasons for anyone: suggest it in your handoff as an idea for him.

## The voice

- Short, loud and clear. Words a ten-year-old says out loud.
- Say what's happening or what to do: "Duck!", "Jump both sharks!"
- Funny is good. Mean isn't: losing says "Ouch!", never "You failed".
- No blood and no killing words. Snakes are "beaten".
- **His names stay exactly as he gave them**, odd or not. Fix the spelling, keep the idea.

## Where the words are

| Words | Where | Room |
|---|---|---|
| Signs in a level | `signs` in `js/levels.js` (`s1`, `s2` from Level 11 on) | two lines, about 12 characters each (116px; a test measures them) |
| Level names | `name` in `js/levels.js` | about 20 characters |
| Boss names and titles | `name`, `sub` in `js/bosses.js` | `sub` starts "the giant …" |
| Mad moves and how to dodge them | `name`, `tip` in `js/mad.js` | name 1–2 words and "!"; tip up to about 40 characters |
| Banners | `showBanner(…)` in `js/state.js` and `js/mad.js` | three short lines |
| Win and Game Over messages | `js/player.js` | one or two sentences |
| Title, menus, champion screen | `index.html` | |
| Shop names and descriptions | `js/shop.js`, `js/weapons.js` | a few words |
| The story for visitors | `README.md` | |

## Writing a dodge tip

The tip is the most important sentence in a fight. It names the move the player makes, and the thing they're looking at: "Step off the cracks!", not "Avoid the attack!". Moves with the same dodge use the same words ("Stay out of the shadows!"), so he learns them once.

## Check your work

- Some tests look for exact words. Search `tests/` for the old text before you change it, and tell QA what changed.
- Use curly apostrophes (’) in signs, like the ones there.
- Look for leftovers: a renamed boss can be in the title text, the champion screen, a sign and the README.
