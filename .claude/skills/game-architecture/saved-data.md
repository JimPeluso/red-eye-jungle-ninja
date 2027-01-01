# Saved data

**Saved data** (in `localStorage`, always wrapped in try/catch)
- `redeye-unlock` is the highest unlocked level index; `redeye-mute` is the sound setting.
- `redeye-champion` is `'1'` once the last boss has been beaten: it opens The Snake Nest.
- `redeye-nest` is `'1'` once The Snake Nest has been beaten: it opens The Fire Nest.
- Saves of the secret levels have `li: -1` (Snake) or `-2` (Fire). Beating either clears the save. Wins from before these keys existed weren't recorded.
- `redeye-bank` is the **piggy bank** (`js/shop.js`): coins kept between games, spent in the shop.
  - Every coin goes into this game's count (`p.coins`, the score on the win and champion screens) and into the bank, through `earn(n)`: level coins, coins dropped by snakes, sneak attacks, and the gold pot when Goldscale is beaten.
  - The bank is written whenever the game saves (`saveGame` calls `saveBank`), so the bank and the save always agree. Coins grabbed after the last save come back in the level on Continue, and they aren't in the bank yet either: no double counting. `toTitle()` reads the bank back.
  - The first time, it starts with the coins in the saved game, so he could shop straight away.
  - New game and beating the game keep it. Replaying a level earns its coins again, which is normal for a shop game.
- `redeye-colours` is the colours he's bought (`own`, like `"outfit:gold"`) and is wearing (`outfit`, `trail`). Kept forever (Dad's rule).
- `redeye-kit` is the **upgrades and weapon** bought for the next level (`heart`: 0-2 extra hearts, `stars`: 0-1 star pack, `weapon`: a shop weapon's id or `''`). `useKit()` hands them to Red Eye when a level starts (`startLevel`) or is continued (`continueGame`), as far as they fit (8 hearts at most, one weapon; the rest waits for the next level, so in The Fire Nest hearts and the star pack are used and a bought weapon waits), then they're `p.maxHearts`, `p.pouch` and `p.weapon` for that level and its boss fight. Upgrades and weapons last one level (Dad's rule): the next level's `newPlayer()` starts without them (with the Thunder Blade, `weapon: 'blade'`).
- `redeye-save` is the game in progress (`js/save.js`), so the title screen can offer **Continue**.
  - **When it saves:** a level starts; a lantern checkpoint lights; a boss fight starts; a level is cleared (the save then points at the next level's start); the player leaves the app; **Quit to title** (on the pause and Game Over screens; a save made on Game Over comes back with full hearts).
  - **What it keeps:** the level, the last checkpoint, hearts (and the most he can have, `maxHearts`), the stars in a pouch (`pouch`), the weapon he's carrying (`weapon`), coins, stars, super meter, time, kills and sneak attacks, which snakes are beaten, and which coins, pouches and hearts were taken.
  - After a level is cleared, the save points at the next level's start with full hearts, no upgrades and the Thunder Blade, the same as pressing "Next level". (Before December 7, 2026, Continue there kept the hearts he finished the level with.)
  - **Continue** goes back to the last checkpoint, or the start of a boss fight. Beaten snakes stay beaten, like "Try again" after a Game Over.
  - **New game** starts over and keeps unlocked levels. **Beating the game** clears the save.
  - If the number of snakes doesn't fit (snakes added at the end and counted in `L.added` are padded first), the save is from another level that had this number, so all five "beaten / taken" lists are skipped (beaten, lit, coins, pouches, hearts). If only another list's length differs, just that list is skipped. A breaking change to the format needs a new `v` number.
- Saves are per web address. The game used to live at a claude.ai artifact link, so unlocks didn't carry over to GitHub Pages.
- Saved values are untrusted (anyone can edit them in their browser): `unlocked()`, `readSave()`, `readBank()`, `readColours()` and `readKit()` check and clamp them, and `tests/ui.spec.mjs`, `tests/save.spec.mjs`, `tests/shop.spec.mjs` and `tests/weapons.spec.mjs` check tampered values.

The old claude.ai artifact link is frozen at version 38. Its snapshot/restore code (`window.claude.hot`) was removed from this repo on November 27, 2026.
