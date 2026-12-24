# Red Eye: moves and numbers

**Starting stats.** 6 hearts and 5 throwing stars; each pouch gives +3 stars. With the shop's upgrades, for one level: up to 8 hearts (`p.maxHearts`), and the star pack (start with 10 stars, and pouches give 5: `p.pouch`).

**Sword (the Thunder Blade).** Does 2 damage to snakes and has extra reach.

**Weapons from the shop** (`js/weapons.js`, drawn by `js/draw-weapons.js`). The designer picked each one's power on December 8, 2026. He carries one at a time, for one level ([shop.md](../ui-ux-design/shop.md)); without one he has the Thunder Blade. The numbers are in `WEAPONS`; anything not listed is the Thunder Blade's.

| Weapon | Power | Numbers |
|---|---|---|
| Thunder Blade (his own) | | 2 damage, a swing every 22 frames, reaches 70 pixels past his front edge, a snake can't be hit again for 24 frames |
| Katana | swings 30% faster | a swing every 16 frames; a snake can be hit again after 17 |
| Spear | a long poke | reaches 125 |
| Axe | a heavy chop | 3 damage, a swing every 30 frames |
| Sai | two quick stabs, and blocks venom, spikes and shock waves **all round him** while swinging (the others only block in front) | 1 damage a stab, so 2 a swing; a swing every 18 frames; reaches 58. The first stab doesn't knock the snake back, so the second reaches it. |
| Kamas | a spin that hits snakes on both sides | reaches 64 each way |
| Fire Sword | what it hits catches fire and takes 1 more damage | `BURN` = 40 frames later; every hit's fire lands 40 frames after that hit, even if he hits again first (`x.fires`) |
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

Hearts are `p.hearts` out of `p.maxHearts`. `newPlayer()` starts at 6, and `retry()`, `champ()` ("5 of 8"), the lantern hearts and the HUD (8 heart icons, 7 and 8 hidden without upgrades) all read `p.maxHearts`, so change the starting number in `newPlayer()` only.
