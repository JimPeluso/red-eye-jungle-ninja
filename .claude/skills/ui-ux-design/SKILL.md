---
name: ui-ux-design
description: "How the Red Eye game's menus, shop, on-screen buttons, keyboard, controller and sounds work, and the iPad rules they follow. Use when changing a screen, a button, a control, the shop or a sound."
---

# UI and UX design

| Read this | When |
|---|---|
| [controls.md](controls.md) | Touch pads, keyboard or game controller. The code is in `js/main.js`, which the Software Architect owns: change it only if your job says so. |
| [shop.md](shop.md) | The shop: prices, what was decided and by whom |

## Design for two thumbs

- The player holds an iPad sideways. Thumbs live in the bottom corners, so nothing important hides under them.
- Nothing to tap is smaller than 44px or sits closer than 24px to the bottom edge (the swipe-home strip).
- One thing to do per screen is the biggest button. The next button is where the last one was.
- A child reads the button, not the paragraph. Two words beat a sentence.
- Everything works by touch, keyboard and controller. Escape always goes back.
- Check 1024×768 first, then a laptop. Both must fit without scrolling during play.

## Rules that have bitten before

- **`[hidden]{display:none!important}` stays** in the CSS. Every menu screen relies on it.
- **`<svg>` has no `.hidden`.** Use `el.toggleAttribute('hidden', on)`.
- **Nothing from another website, and no inline code.** The security policy in `index.html` blocks `onclick="…"`, `style="…"`, `<style>` and outside fonts, scripts and pictures. Copy the file into the repo instead. Setting `element.style.x` from JS is fine.
- **The shop is a panel over the title or "Level clear!" screen, not a mode.** The game stays in `'title'` or `'win'` while it's open (`shopFrom` is where Back goes), so nothing can save a made-up game over the real save.
- **Enter and Space press the shop button you're on**, like any web page.
- **Sound starts only after a tap** (`initAudio()` on Play). That's an iPad rule.
- **Level buttons always call `startLevel(i)`.** No special cases. `data-i` counts from 0.
- **The title text and the level buttons show the planned 40 levels**, not `LEVELS.length`. All 40 are built; a button past the last built level would show "?" and do nothing (kept for later levels). A test checks.
- Sounds are made in code (`sfx` in `js/sound.js`); there are no sound files.
- Fonts are Lilita One and Nunito 700/800, Latin letters only, in `fonts/`.

## Check your work

`./dev npx playwright test tests/ui.spec.mjs`, and `tests/shop.spec.mjs` for the shop. Both run as an iPad too. Then look at the pictures in `tests/shots/webkit-ipad/`.
