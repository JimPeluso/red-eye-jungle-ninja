/* Red Eye's weapons: the Thunder Blade (his own, free) and the nine from the shop, how far they reach, how hard and
   fast they hit, and their powers (burning, zapping, blocking all round). Drawn by js/draw-weapons.js. */
'use strict';
/* ---------- the weapons ----------
   The designer picked each weapon's power (December 8, 2026). A shop weapon lasts one level, like the upgrades
   (Dad's rule): it's bought for the next level (kit.weapon, js/shop.js), and Red Eye carries it (p.weapon) for that
   level and its boss fight, through Try again and Continue. The level after starts with the Thunder Blade again.
   One weapon at a time.
   Numbers, all optional (the Thunder Blade's are the defaults):
     dmg    damage to snakes and bosses (2)
     cd     frames before he can swing again (22); every swing animates over 16 frames (p.sw)
     inv    frames a snake or boss can't be hit again after a hit, and a snake can't bite (24)
     reach  how far in front of him it hits (70 pixels past his front edge)
     move   how it moves: 'arc' (a slash, like the Thunder Blade), 'poke' (Spear), 'stabs' (Sai), 'spin' (Kamas)
   Powers: burn (Fire Sword), zap (Lightning Sword), guard (Sai: blocks all round while swinging), both sides (Kamas).
   `kind` is its row in the shop: 'weapon' or 'super' (the super swords). Weapons cost 60 and super swords twice
   that, 120 (Dad, December 8, 2026). */
const WEAPONS = [
  { id: 'blade', name: 'Thunder Blade', price: 0, about: 'Your own sword.' },
  { id: 'katana', name: 'Katana', kind: 'weapon', price: 60, cd: 16, inv: 17, about: 'Swings 30% faster.' },
  {
    id: 'spear',
    name: 'Spear',
    kind: 'weapon',
    price: 60,
    reach: 125,
    move: 'poke',
    about: 'A long poke that reaches snakes far away.',
  },
  { id: 'axe', name: 'Axe', kind: 'weapon', price: 60, dmg: 3, cd: 30, about: 'A heavy chop: slower, but 3 damage.' },
  {
    id: 'sai',
    name: 'Sai',
    kind: 'weapon',
    price: 60,
    dmg: 1,
    cd: 18,
    reach: 58,
    move: 'stabs',
    guard: true,
    about: 'Two quick stabs, and it blocks venom and spikes all round while you swing.',
  },
  {
    id: 'kamas',
    name: 'Kamas',
    kind: 'weapon',
    price: 60,
    reach: 64,
    move: 'spin',
    both: true,
    about: 'A spin that hits snakes on both sides.',
  },
  {
    id: 'fire',
    name: 'Fire Sword',
    kind: 'super',
    price: 120,
    burn: true,
    about: 'Snakes it hits catch fire and take extra damage.',
  },
  {
    id: 'lightning',
    name: 'Lightning Sword',
    kind: 'super',
    price: 120,
    zap: true,
    about: 'Every hit zaps the closest other snake too.',
  },
  { id: 'long', name: 'Long Sword', kind: 'super', price: 120, reach: 100, about: 'Reaches farther.' },
  { id: 'giant', name: 'Giant Sword', kind: 'super', price: 120, dmg: 4, about: 'Hits twice as hard, bosses too.' },
].map(w => ({ dmg: 2, cd: 22, inv: 24, reach: 70, move: 'arc', ...w }));
const BURN = 40, // frames after a Fire Sword hit until the fire does its extra damage (1)
  ZAP_RANGE = 400, // how far the Lightning Sword's zap jumps to the closest other snake
  ZAP_DMG = 2;
let zaps = []; // the Lightning Sword's zaps, drawn for a moment: { x, y, x2, y2, life }

/** The weapon with this id, or undefined. */
const weaponOf = id => WEAPONS.find(w => w.id === id);
/** Red Eye's weapon now. */
const weapon = () => weaponOf(p.weapon) || WEAPONS[0];

/** Starts a swing (the sword button): every weapon animates over 16 frames; `cd` is when he can swing again. */
function startSwing() {
  p.sw = 16;
  p.swcd = weapon().cd;
}
/** The part of the swing that hits: frames 3-12 of 16, or the Sai's two stabs (12-9 and 6-3). */
function swingHits() {
  if (weapon().move === 'stabs') return (p.sw >= 9 && p.sw <= 12) || (p.sw >= 3 && p.sw <= 6);
  return p.sw >= 3 && p.sw <= 12;
}
/** Whether the swing blocks venom, spikes and shock waves now: frames 3-12, the Sai's whole swing too. */
const swingBlocks = () => p.sw >= 3 && p.sw <= 12;
/** Where the weapon hits: in front of him, `reach` past his front edge (the Kamas: both sides). */
function weaponBox() {
  const w = weapon(),
    y = p.y - 10,
    h = p.h + 14;
  if (w.both) return { x: p.x - w.reach, y, w: p.w + 2 * w.reach, h };
  return { x: p.face > 0 ? p.x + p.w - 6 : p.x - w.reach, y, w: w.reach + 6, h };
}
/** What blocks venom, spikes and shock waves while swinging: where it hits, and the Sai guards all round him. */
function guardBox(box) {
  if (!weapon().guard) return box;
  const front = p.face > 0 ? box.x + box.w : box.x;
  const x0 = Math.min(front, p.x - 24),
    x1 = Math.max(front, p.x + p.w + 24);
  return { x: x0, y: p.y - 34, w: x1 - x0, h: p.h + 38 };
}

/** The weapon hits snake s: its damage, and its power (but the Fire Sword only makes a Fire Snake grow). The Sai's first stab doesn't knock the snake back, so the
    second can hit it too. */
function strike(s) {
  if (s.inv > 0) return; // just hit: not again yet (and no second burn or zap)
  const w = weapon(),
    first = w.move === 'stabs' && p.sw >= 9;
  if (s.fire && w.burn) {
    // fire feeds a Fire Snake: no damage and no burn, it grows (js/snake-kinds.js)
    s.inv = w.inv;
    growFire(s);
    return;
  }
  hitEnemy(s, w.dmg, first ? 5 : w.inv, !first);
  if (w.burn && s.alive) {
    (s.fires ||= []).push(BURN);
    s.burn = BURN;
  }
  if (w.zap) zapFrom(s.x, s.y - 20, s);
}
/* Fire stars: a level with `stars: 'fire'` (The Fire Nest) sets Red Eye's throwing stars on fire, free, like its Fire
   Sword. It's read from the level, so nothing goes in p or the save. */
const FIRE_STARS_FEED = true; // false = they burn and hurt Fire Snakes instead
const fireStars = () => levelAt(li).stars === 'fire';
/** A throwing star st hits snake s. */
function starStrike(s, st) {
  if (!fireStars()) {
    hitEnemy(s);
    return;
  }
  puff(st.x, st.y, '#ff9f43', 5);
  puff(st.x, st.y, '#ffe14d', 3);
  if (s.inv > 0) return;
  if (s.fire && FIRE_STARS_FEED) {
    s.inv = 14; // under the 16 frames between throws, so every star that hits counts
    growFire(s);
    return;
  }
  hitEnemy(s);
  if (s.alive) {
    (s.fires ||= []).push(BURN);
    s.burn = BURN;
  }
}
/** The weapon hits the boss. */
function strikeBoss() {
  const w = weapon(),
    first = w.move === 'stabs' && p.sw >= 9;
  bossHit(w.dmg, { inv: first ? 5 : w.inv });
  if (w.burn && B.st !== 'defeat') {
    (B.fires ||= []).push(BURN);
    B.burn = BURN;
  }
  if (w.zap) zapFrom(B.hx, B.hy - 20, null);
}
/** The Lightning Sword's zap: from where it hit, to the closest other snake that's awake and can be hit. */
function zapFrom(x, y, from) {
  let best = null,
    bd = ZAP_RANGE;
  for (const s of snakes) {
    if (s === from || !s.alive || s.sleep || s.dy < 0 || ghostFaded(s) || (s.rock && !s.rk)) continue;
    const d = Math.hypot(s.x - x, s.y - 20 - y);
    if (d < bd) {
      bd = d;
      best = s;
    }
  }
  if (!best) return;
  zaps.push({ x, y, x2: best.x, y2: best.y - 20, life: 14 });
  sfx.zap();
  hitEnemy(best, ZAP_DMG);
}
/** Counts down every pending fire on x (a snake or the boss) and returns how many land this frame. Each hit's fire
    lands BURN frames after that hit, even if Red Eye hits again first. x.burn is the frames until the last one (0 =
    none pending; startTrick zeroing it cancels them). */
function fireTick(x) {
  if (!x.burn) {
    if (x.fires) x.fires.length = 0;
    return 0;
  }
  x.burn--;
  let landed = 0;
  const left = [];
  for (const f of x.fires || []) {
    if (f - 1 <= 0) landed++;
    else left.push(f - 1);
  }
  x.fires = left;
  return landed;
}
/** A burning snake: every fire that lands does 1 more damage. Every frame, for every snake. */
function stepBurn(s) {
  if (!s.burn && !(s.fires && s.fires.length)) return;
  const n = fireTick(s);
  for (let i = 0; i < n && s.alive; i++) {
    s.hp -= 1;
    puff(s.x, s.y - 24, '#ff8a3d', 10);
    pop(s.x, s.y - 56, 'Burn!', '#ff9f43');
    sfx.crackle();
    if (s.hp <= 0) kill(s);
  }
  if (!s.alive) {
    s.burn = 0;
    if (s.fires) s.fires.length = 0;
  }
}
/** The same for a burning boss. */
function stepBossBurn() {
  if (B.st === 'defeat') return;
  const n = fireTick(B);
  for (let i = 0; i < n && B.st !== 'defeat'; i++) {
    puff(B.hx, B.hy - 24, '#ff8a3d', 14);
    sfx.crackle();
    bossHit(1, { inv: 0, say: 'Burn!' });
  }
}
function stepZaps() {
  for (const z of zaps) z.life--;
  zaps = zaps.filter(z => z.life > 0);
}
