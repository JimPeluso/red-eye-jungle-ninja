/* Save and Continue: remembers where Red Eye got to, so the title screen can offer "Continue". */
'use strict';
/* ---------- save and continue ----------
   The game saves by itself (in localStorage, key 'redeye-save'):
   - when a level starts, at each lantern checkpoint and when a boss fight starts,
   - when a level is cleared (the save then points at the start of the next level),
   - when the player leaves the app (switching apps, closing the tab).
   Continue goes back to the last checkpoint (or the start of the boss fight) with the hearts, coins, stars, super
   meter and time Red Eye had. Snakes he beat stay beaten and coins he took stay taken, like "Try again" after a
   Game Over. Beating the game (or a secret level) clears the save. "New game" starts over (unlocked levels are
   kept).
   Anyone can edit their browser's saved data, so readSave() checks every value and throws away anything odd. */
const SAVE_KEY = 'redeye-save';
const START = { x: 110, y: GY };

function saveGame({ next = false } = {}) {
  saveBank(); // the piggy bank is saved with the game, so the two always agree (js/shop.js)
  if (!p || mode === 'title' || mode === 'champ') return;
  const stats = {
    hearts: p.hearts,
    maxHearts: p.maxHearts,
    pouch: p.pouch,
    weapon: p.weapon,
    coins: p.coins,
    ammo: p.ammo,
    sp: Math.floor(p.sp || 0),
    time: p.time,
    kills: p.kills,
    sneaks: p.sneaks,
  };
  // the last big boss is beaten but the screen isn't up yet (the Dragon Cobra's egg scene): the win must not be lost
  const done = boss && B && B.st === 'defeat';
  if (done) {
    if (B.cfg.ends === 'game') crown(); // closing the app during the finish still opens The Snake Nest
    if (li + 1 >= LEVELS.length) {
      clearSave();
      return;
    }
    unlock(li + 1);
    next = true;
  }
  if (next && isSecret(li)) {
    clearSave(); // a secret level is beaten: there's no level after it
    return;
  }
  let s;
  if (next) {
    // a level was just cleared: Continue starts the next one
    if (li + 1 >= LEVELS.length) return;
    // a level was just cleared: Continue starts the next one, fresh (full hearts, and this level's upgrades and
    // weapon are over)
    s = { v: 1, li: li + 1, boss: false, cp: START, ...stats, hearts: 6, maxHearts: 6, pouch: 3, weapon: 'blade' };
  } else if (boss) {
    s = { v: 1, li, boss: true, cp: START, ...stats };
  } else {
    const L = levelAt(li);
    const flags = (list, n) => list.slice(0, n).map(q => (q.got || q.alive === false ? 1 : 0));
    s = {
      v: 1,
      li,
      boss: false,
      cp: p.cp,
      ...stats,
      lit: lit.map(on => (on ? 1 : 0)),
      beaten: snakes.slice(0, L.sn.length).map(q => (q.alive ? 0 : 1)),
      gotCoins: flags(coins, L.coins.length),
      gotPouches: flags(pouches, L.pouch.length),
      gotHearts: flags(items, L.lant.length),
    };
  }
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  } catch (e) {}
}

/** The saved game, checked and cleaned up, or null if there isn't a usable one. */
function readSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!s || s.v !== 1 || !Number.isInteger(s.li)) return null;
    if (isSecret(s.li)) {
      if (!secretOpen(s.li) || s.boss === true) return null; // a secret level has to be open, and has no boss
    } else if (s.li >= LEVELS.length || s.li > unlocked()) return null; // a level that isn't unlocked
    const L = levelAt(s.li);
    const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(v)) || 0));
    const flags = (a, n) => (Array.isArray(a) && a.length === n ? a.map(v => v === 1 || v === true) : null);
    const lantern = s.cp && L.lant.findIndex(([x, y]) => x === s.cp.x && y === s.cp.y),
      maxHearts = int(s.maxHearts, 6, MAX_HEARTS);
    // a level can get extra snakes at the end of its list (L.added): a save from before them keeps its beaten ones
    let beaten = s.beaten;
    if (L.added && Array.isArray(beaten) && beaten.length === L.sn.length - L.added)
      beaten = [...beaten, ...Array(L.added).fill(0)];
    beaten = flags(beaten, L.sn.length);
    // The wrong number of snakes means the save is from another level that had this number before (new levels go in
    // before Shapeshifter's). Then none of its lists count, even one that happens to be the right length: a lantern
    // that's already lit never becomes a checkpoint.
    const taken = (a, n) => (beaten ? flags(a, n) : null);
    return {
      li: s.li,
      boss: s.boss === true,
      checkpoint: lantern >= 0 ? lantern : -1, // -1: the start of the level
      maxHearts, // up to 8 with the shop's extra hearts (js/shop.js)
      pouch: s.pouch === PACK_POUCH ? PACK_POUCH : 3,
      // the level's own free weapon (The Fire Nest), or one from the shop, for this level (js/weapons.js)
      weapon: L.weapon || (weaponOf(s.weapon) ? s.weapon : 'blade'),
      hearts: int(s.hearts, 0, maxHearts) || maxHearts, // 0 means it was saved on Game Over: come back with full hearts
      coins: int(s.coins, 0, 1e7),
      ammo: int(s.ammo, 0, 999),
      sp: int(s.sp, 0, 100),
      time: int(s.time, 0, 1e9),
      kills: int(s.kills, 0, 1e7),
      sneaks: int(s.sneaks, 0, 1e7),
      // if the level has changed since the save (different numbers of snakes, coins...), these are left out
      beaten,
      lit: taken(s.lit, L.lant.length),
      gotCoins: taken(s.gotCoins, L.coins.length),
      gotPouches: taken(s.gotPouches, L.pouch.length),
      gotHearts: taken(s.gotHearts, L.lant.length),
    };
  } catch (e) {
    return null;
  }
}

function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (e) {}
}

function continueGame() {
  const s = readSave();
  if (!s) {
    newGame();
    return;
  }
  p = null;
  mode = 'title';
  startLevel(s.li, { kit: false }); // the upgrades are added below, after the saved ones
  if (s.boss) startBoss(levelAt(s.li).boss);
  else {
    s.lit?.forEach((on, i) => (lit[i] = on));
    s.beaten?.forEach((gone, i) => gone && (snakes[i].alive = false));
    s.gotCoins?.forEach((got, i) => (coins[i].got = got));
    s.gotPouches?.forEach((got, i) => (pouches[i].got = got));
    s.gotHearts?.forEach((got, i) => (items[i].got = got));
  }
  Object.assign(p, {
    maxHearts: s.maxHearts,
    pouch: s.pouch,
    weapon: s.weapon,
    hearts: s.hearts,
    coins: s.coins,
    ammo: s.boss ? Math.max(8, s.ammo) : s.ammo,
    sp: s.sp,
    time: s.time,
    kills: s.kills,
    sneaks: s.sneaks,
  });
  if (!s.boss && s.checkpoint >= 0) {
    const [x, y] = levelAt(s.li).lant[s.checkpoint];
    p.cp = { x, y };
    respawnAt(x, y);
  }
  useKit(); // upgrades bought since (in the shop on the title screen) are added for the rest of this level
  saveGame();
}

/** Title screen: "Continue" (with where you got to) and "New game" when there's a save, otherwise just "Play". */
function showContinue() {
  const s = readSave();
  $('goT').hidden = !!s;
  $('goCont').hidden = !s;
  $('goN').hidden = !s;
  if (s)
    $('contInfo').textContent =
      `${isSecret(s.li) ? 'Secret level' : 'Level ' + (s.li + 1)}: ${levelAt(s.li).name}` +
      (s.boss ? ', boss fight' : s.checkpoint >= 0 ? `, checkpoint ${s.checkpoint + 1}` : '');
}
