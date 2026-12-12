---
name: sprite-art
description: "How to draw in the Red Eye game: the cartoon style, the canvas helpers, colours, and what keeps the iPad fast. Use when drawing or recolouring characters, snakes, bosses, weapons, worlds or effects."
---

# Sprite art

[palettes.md](palettes.md) has every colour field of a world. Read it for a new world or a recolour.

## The style

- **Cartoon.** Realistic art was tried and fully reverted.
- **A dark outline, two body tones, one highlight.** Round shapes and big eyes.
- **It must read at a glance on an iPad.** If you can't tell what it is at 60 pixels tall, use fewer details, not more.
- **Danger stands out from the background.** A red snake in a red world disappears.
- Snakes are normal size (`GS = 1`). The cobra's hood has a ring and a diamond, never two spots: they looked like a second pair of eyes.

## Red Eye

**Never draw him by hand.** Use `redEyeLook(pose)` with `fig`, and `drawOn` for another canvas, so the game and the shop always show the same ninja. He has a red headband and one glowing red eye, and neither changes colour.

## Where things go

| To draw | Put it in |
|---|---|
| A world's scenery | `WORLDS` in `js/draw-worlds.js`, named by the palette's `world` |
| What a boss wears | `BOSS_DECO` in `js/draw-boss-extras.js`, named by the boss's `deco` |
| A mad move | `LOOKS` in `js/draw-mad.js`; big new drawings in `js/draw-mad-worlds.js`. The comment above `LOOKS` says what each part needs. |
| A newer snake | `js/draw-snake-kinds.js` |
| A shop weapon | `WEAPON_LOOKS` in `js/draw-weapons.js` |

Start with the helpers in `js/draw-world.js` (`rr`, `circle`, `ell`, `star5`, `hills`, `layer`).

## Keep the iPad fast

- No new gradients or `shadowBlur` for each object in each frame. That dropped the game to 30 frames a second once.
- Draw sky and treetops from `TOP`, not 0: tall screens show more sky.
- Nothing flashes the whole screen.
- Use the game's clock (`T`, `LT`) for movement, never `Math.random()` while drawing, or it jitters.

## Check your work

Tests can't see ugly. `./dev node tests/look.mjs level:24 boss:24 mad:24` draws them all into one picture, `tests/shots/look.png`. Open it, look for pieces that float, overlap or vanish into the background, fix them, and look again. Say in your handoff what you looked at.
