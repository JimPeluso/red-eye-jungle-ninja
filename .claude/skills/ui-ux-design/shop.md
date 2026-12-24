# The coin shop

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
| World 2 prices? | **Doubled again on the "Next level" tab once World 2 is open** (the Dragon Cobra, Level 30, is beaten: `unlocked() >= WORLD1`), because the longer levels doubled the coins (Dad, December 24, 2026: "Update the shop in the second half to be more expensive"). Upgrades, weapons and super swords only: heart 60, star pack 40, weapons 120, super swords 240. **Colours don't change** (kept forever). Progress decides, not the next level, so the title screen can't buy at the World 1 price and then start a World 2 level. `costNow(item)` in `js/shop.js` is the one place that knows: tags, Buy button, "you need N more coins" and the weapon swap difference all use it (a weapon for a super sword is 120 more in World 2). The base prices stay in `UPGRADES` and `WEAPONS`. The shop says "Ninja City prices!" when nothing is picked. |
| Weapon powers? | **The designer accepted all nine proposals** (December 8, 2026: "all good"). They're in [red-eye.md](../level-design/red-eye.md). |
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

1. **Piggy bank and the shop screen, with colours. Built November 29, 2026** (how it works: [saved-data.md](../game-architecture/saved-data.md), `js/shop.js`). Tap a colour to try it on (the preview and Red Eye behind the shop wear it), then Buy; colours he owns are free to swap.
2. **Upgrades for one level, and the shop on the "Level clear!" screen. Built December 7, 2026** ([saved-data.md](../game-architecture/saved-data.md), `redeye-kit`; [red-eye.md](../level-design/red-eye.md)). Tap an upgrade, then Buy; it's "ready" for the next level, and used up when that level starts or is continued.
3. **Weapons and super swords. Built December 8, 2026** ([red-eye.md](../level-design/red-eye.md); [saved-data.md](../game-architecture/saved-data.md), `kit.weapon` and the save's `weapon`). Two rows in the shop, "Weapons" and "Super swords", on its "Next level" tab (colours moved to a "Colours" tab, so it all fits on the iPad). Tap one to see it in the preview, then Buy; it's "Ready" for the next level. Picking another while one is ready swaps it for the difference in price: a weapon for a super sword is 60 more, and the other way gives 60 back.

The level model and the bot don't use upgrades or weapons, so they keep proving the game can be beaten without any.
