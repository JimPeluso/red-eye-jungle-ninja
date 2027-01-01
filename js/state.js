/* Game state, small helpers, mkSnake(), starting levels and bosses, screens and level unlocks. */
'use strict';
/* ---------- state ---------- */
let snakeIds = 0; // gives every snake an id (the Fire Snake's flames remember whose they are)
let p = null,
  B = null,
  bolts = [],
  flash = 0,
  suReq = 0,
  clones = [],
  cloneT = 0,
  clReq = 0,
  coins,
  snakes,
  stars,
  waves,
  zones,
  spits,
  items,
  parts,
  pops,
  lit,
  pouches,
  mode = 'title',
  T = 0,
  cam = 0,
  shake = 0,
  sc = 1,
  offY = 0,
  viewW = 800,
  TOP = 0,
  cw = 1,
  ch = 1,
  dpr = 1,
  jb = 0,
  swReq = 0,
  stReq = 0,
  BN = { t: 0 };
/* What's held down right now, per input: keyboard keys, touch buttons and a game controller (main.js fills them).
   touchAssist: the last input was a touch, so jumping is a little more forgiving (see step.js and press()). */
const key = {},
  tch = {},
  gp = {};
let touchAssist = false;
const held = k => !!(key[k] || tch[k] || gp[k]);
/* The secret levels. They aren't in LEVELS, so level numbers, chips and saves don't move: li is negative there, and
   levelAt(li) finds them (they're in js/levels.js). The Snake Nest opens once the last boss is beaten, and The Fire
   Nest once The Snake Nest is (secretOpen). Both give the same prize. */
const NEST_LI = -1,
  FIRE_LI = -2,
  NEST_PRIZE = 120;
const isSecret = i => i < 0;
const levelAt = i => (i === NEST_LI ? NEST_LEVEL : i === FIRE_LI ? FIRE_NEST_LEVEL : LEVELS[i]);
/** Which secret level a [data-secret] button starts. */
const secretOf = el => (el.dataset.secret === 'fire' ? FIRE_LI : NEST_LI);
const guise = b => b.as || b.cfg; // what a boss looks like now: the World 1 cobra he is dressed as, or himself
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const inGrass = x => GRASS.some(g => x > g[0] && x < g[1]);
const segAt = x => SEGS.find(s => x + 34 > s[0] && x < s[1]) || SEGS[0];
const pp = (q, t) => {
  if (!q[3] && !q[4]) return { x: q[0], y: q[1] };
  const a = (t * 6.2832) / (q[5] || 240) + (q[6] || 0);
  return { x: q[0] + (q[3] || 0) * Math.sin(a), y: q[1] + (q[4] || 0) * Math.sin(a) };
};
function camRange() {
  if (boss) {
    if (viewW >= ARENA) {
      const c = (ARENA - viewW) / 2;
      return [c, c];
    }
    return [0, ARENA - viewW];
  }
  return [0, Math.max(0, END + 260 - viewW)];
}
const clampCam = v => {
  const r = camRange();
  return Math.max(r[0], Math.min(r[1], v));
};
const rnd = (a, b) => a + Math.random() * (b - a);
/* special snakes take 2 sword hits: the designer's rule is 10% more health than 2 hits */
const TOUGH = [2, 3, 9, 10, 11, 12, 13, 14, 15];
/* "30% more health" for every enemy, snakes and bosses (November 28, 2026). The sword still beats a snake in the
   same number of hits; a basic snake now takes 2 stars or stomps. Set it back to 1 to undo. */
const ENEMY_HP = 1.3;
const snakeHp = k => (TOUGH.includes(k) ? 2.2 : 1) * ENEMY_HP;
const mkSnake = ([x, a, b, y, sp, k0], i) => {
  const k = k0 >= 4 && k0 <= 6 ? [3, 2, 0][k0 - 4] : k0;
  return {
    x,
    a,
    b,
    y,
    sp,
    type: k >= 7 && k <= 15 ? 0 : k || 0,
    fly: k === 8,
    two: k === 9,
    rock: k === 10,
    drop: k === 11,
    spring: k === 12,
    fire: k === 13,
    shield: k === 14,
    ghost: k === 15,
    off: k === 11 ? DROP_HEIGHT : 0,
    ns: 0,
    nt: 0,
    vx: 0,
    ph: i * 53,
    id: ++snakeIds,
    rk: 0,
    bite: 0,
    bdir: 1,
    home: y,
    ty: y,
    tx: x,
    ice: false,
    frost: false,
    sleep: k === 1,
    alive: true,
    dir: -1,
    t: i * 37,
    alert: 0,
    dy: 0,
    vy: 0,
    hp: snakeHp(k),
    mhp: snakeHp(k),
    inv: 0,
    cd: 40 + i * 17,
    spit: 0,
    atk: 0,
    fed: 0, // fire snakes: how many Fire Sword hits have fed them
    grow: 0, // and how big that makes them
    boom: 0, // fire snakes: frames of swelling before the pop
    fuse: 0, // fire snakes: how long this swelling lasts (boom counts down from it)
    cs: 0,
    ct: 0,
    rear: 0,
    moving: false,
    ...(k === 8 ? { y: y - 110 } : {}),
  };
};
function newPlayer() {
  return {
    x: 110,
    y: GY - 56,
    vx: 0,
    vy: 0,
    w: 34,
    h: 56,
    face: 1,
    on: true,
    plat: null,
    seg: SEGS[0],
    crouch: false,
    hidden: false,
    coy: 0,
    sw: 0,
    swcd: 0,
    stcd: 0,
    inv: 0,
    run: 0,
    hearts: 6,
    maxHearts: 6, // up to 8 with the shop's extra hearts, for one level (useKit in js/shop.js)
    pouch: 3, // stars in each pouch: 5 with the shop's star pack
    weapon: 'blade', // the Thunder Blade, or a weapon from the shop for one level (js/weapons.js)
    ammo: 5,
    sp: 0,
    sup: 0,
    coins: 0,
    kills: 0,
    sneaks: 0,
    cp: { x: 110, y: GY },
    safe: { x: 110, y: GY, seg: SEGS[0] },
    time: 0,
    lt: 0,
    dead: 0,
  };
}
function clearFx() {
  stars = [];
  waves = [];
  zones = [];
  spits = [];
  items = [];
  parts = [];
  pops = [];
  shake = 0;
  jb = swReq = stReq = suReq = clReq = 0;
  bolts = [];
  zaps = [];
  flash = 0;
  clones = [];
  cloneT = 0;
}
function keepStats() {
  return p && mode !== 'title'
    ? {
        coins: p.coins,
        kills: p.kills,
        sneaks: p.sneaks,
        time: p.time,
        lt: p.lt,
        sp: p.sp || 0,
        ammo: Math.max(5, p.ammo),
      }
    : null;
}
function setLevel(i) {
  li = i;
  boss = false;
  B = null;
  const L = levelAt(i);
  load(L);
  document.body.dataset.lv = 'lvl';
  p = newPlayer();
  p.weapon = L.weapon || 'blade'; // The Fire Nest gives him a free Fire Sword; one from the shop waits (useKit)
  coins = L.coins.map(([x, y]) => ({ x, y, got: false }));
  snakes = L.sn.map(mkSnake);
  pouches = L.pouch.map(([x, y]) => ({ x, y, got: false }));
  lit = LANT.map(() => false);
  clearFx();
  items = LANT.map(l => ({ x: l[0] + 50, y: l[1] - 30, dy: 0, vy: 0, got: false }));
  LT = 0;
  cam = 0;
}
/** Starts level i fresh. The upgrades from the shop come with it (useKit), unless Continue adds them itself. */
function startLevel(i, { kit = true } = {}) {
  initAudio();
  const k = keepStats();
  setLevel(i);
  if (k) Object.assign(p, k);
  if (kit) useKit();
  p.lt = 0;
  hk = '';
  go('play');
  const L = levelAt(i),
    free =
      L.stars === 'fire' ? 'Free Fire Sword + fire stars!' : L.weapon ? 'Free ' + weaponOf(L.weapon).name + '!' : '';
  showBanner(isSecret(i) ? 'Secret level' : 'Level ' + (i + 1), L.name, free, false);
  saveGame();
}
/** The secret buttons: starts secret level i, if it's open. */
function startSecret(i) {
  if (!secretOpen(i)) return;
  if (mode === 'title') p = null;
  startLevel(i);
}
const startNest = () => startSecret(NEST_LI);
const startFireNest = () => startSecret(FIRE_LI);
function startBoss(n) {
  initAudio();
  const k = keepStats();
  bk = n;
  // the level's upgrades and weapon last through its boss fight
  const cfg = BOSSES[n],
    up = k && { maxHearts: p.maxHearts, pouch: p.pouch, weapon: p.weapon };
  load(arena(n));
  boss = true;
  document.body.dataset.lv = 'boss';
  p = newPlayer();
  if (k) Object.assign(p, k, up, { hearts: up.maxHearts });
  p.x = 120;
  p.cp = { x: 120, y: GY };
  p.safe = { x: 120, y: GY, seg: SEGS[0] };
  p.ammo = Math.max(8, p.ammo);
  coins = [];
  snakes = [];
  pouches = [];
  lit = [];
  clearFx();
  LT = 0;
  B = {
    cfg,
    col: cfg.col,
    hp: Math.round(cfg.hp * ENEMY_HP),
    max: Math.round(cfg.hp * ENEMY_HP),
    hx: 990,
    hy: GY - 130,
    from: 0,
    to: 0,
    st: 'intro',
    t: 120,
    inv: 0,
    sw: 0,
    raise: 0,
    phase: 1,
    count: 0,
    tick: 0,
    fx: 0,
    fy: 0,
    fvy: 0,
    fr: 0,
    x: 1000,
    y: GY,
    dir: -1,
    vy: 0,
    on: true,
    moving: false,
    summoned: false,
    gone: false,
    lx: 0,
    head: 0, // Shapeshifter: which head is acting (js/bosses.js)
    heads: null, // Shapeshifter: the three heads' own state
    egg: 0, // the egg scene after the Dragon Cobra: frames since he fell (js/render.js drawEgg)
    baby: null, // the baby cobra that hatches from the egg
    as: null, // Shapeshifter: the World 1 BOSSES entry he is dressed as while changed, else null (js/boss.js)
    hid: false, // Shapeshifter: true while the cobra is gone and the lanterns and chimneys stand
    props: null, // Shapeshifter: the hiding places {x, w, h, kind, fake, warn, cd, wob}
    tricks: 0, // Shapeshifter: tricks done so far
    since: 0, // Shapeshifter: head attacks and mad moves since the last trick
  };
  $('bossName').textContent = cfg.name;
  $('bossfill').style.background = 'linear-gradient(' + cfg.col.h + ',' + cfg.col.a + ')';
  cam = clampCam(p.x + 17 - viewW * 0.45);
  hk = '';
  go('play');
  showBanner(
    cfg.ends === 'game'
      ? 'Final battle'
      : cfg.final
        ? 'Big boss'
        : cfg.rider
          ? 'Boss battle'
          : cfg.duel
            ? 'Boss duel'
            : 'Mini-boss',
    cfg.name,
    cfg.sub,
    true,
  );
  sfx.roar();
  saveGame();
}
function toTitle() {
  p = null;
  tab = -1; // a fresh title picks its world tab from progress (chips)
  setLevel(0);
  loadBank(); // coins grabbed since the last save aren't in the bank: they're back in the level on Continue
  go('title');
}
function respawnAt(x, y) {
  y = y || GY;
  p.crouch = false;
  p.h = 56;
  p.x = x;
  p.y = y - 56;
  p.vx = 0;
  p.vy = 0;
  p.on = true;
  p.plat = null;
  p.seg = segAt(x);
  p.safe = { x, y, seg: p.seg };
  p.inv = 90;
  p.dead = 0;
  p.frozen = 0;
  cam = clampCam(x + 17 - viewW * 0.4);
}
function go(m) {
  if (m === 'champ') crown(); // only champ() goes there: the last boss is beaten
  mode = m;
  document.body.dataset.mode = m;
  // Safari keeps a hidden button selected, so Enter would still press it the next time its screen shows
  document.activeElement?.blur();
  for (const id of ['title', 'over', 'win', 'paused', 'champ']) $(id).hidden = id !== m;
  $('shop').hidden = true; // the shop is a panel on the title screen (openShop)
  for (const el of document.querySelectorAll('[data-secret]')) el.hidden = !secretOpen(secretOf(el));
  if (m === 'title') {
    chips();
    showContinue();
  }
  if (m === 'title' || m === 'win') showBank(); // the Shop buttons show what's in the piggy bank
}
function showBanner(s, b, u, isBoss) {
  BN = { t: 140 };
  $('bnS').textContent = s;
  $('bnB').textContent = b;
  $('bnU').textContent = u;
  $('bnU').hidden = !u;
  $('banner').classList.toggle('boss', isBoss);
}
function unlocked() {
  try {
    return Math.max(0, Math.min(LEVELS.length - 1, parseInt(localStorage.getItem('redeye-unlock'), 10) || 0));
  } catch (e) {
    return 0;
  }
}
function unlock(n) {
  try {
    if (n > unlocked()) localStorage.setItem('redeye-unlock', String(n));
  } catch (e) {}
}
/* Has the last boss ever been beaten? That opens The Snake Nest. */
const CHAMP_KEY = 'redeye-champion';
function champion() {
  try {
    return localStorage.getItem(CHAMP_KEY) === '1';
  } catch (e) {
    return false;
  }
}
function crown() {
  try {
    localStorage.setItem(CHAMP_KEY, '1');
  } catch (e) {}
}
/* Has The Snake Nest ever been beaten? That opens The Fire Nest. (Wins from before The Fire Nest weren't recorded.) */
const NEST_KEY = 'redeye-nest';
function nestBeaten() {
  try {
    return localStorage.getItem(NEST_KEY) === '1';
  } catch (e) {
    return false;
  }
}
function beatNest() {
  try {
    localStorage.setItem(NEST_KEY, '1');
  } catch (e) {}
}
/** Is secret level i open? */
const secretOpen = i => (i === NEST_LI ? champion() : i === FIRE_LI ? nestBeaten() : false);
const WORLD1 = 30; // levels in World 1; World 2 starts at Level 31
let tab = -1; // the selected world tab on the title screen: 0 = World 1, 1 = World 2, -1 = pick from progress
function chips() {
  const u = unlocked();
  if (tab < 0) tab = u >= WORLD1 ? 1 : 0;
  document.querySelectorAll('.chip').forEach(c => {
    const i = +c.dataset.i;
    c.disabled = i > u;
    c.classList.toggle('soon', i >= LEVELS.length); // World 2 levels not built yet
    c.textContent = i >= LEVELS.length ? '?' : i + 1;
  });
  document.querySelectorAll('.chips').forEach(g => {
    g.hidden = +g.dataset.w !== tab;
  });
  document.querySelectorAll('.wtab').forEach(t => {
    const w = +t.dataset.w;
    t.classList.toggle('on', w === tab);
    t.classList.toggle('locked', w === 1 && u < WORLD1);
  });
  const n = $('wnote'); // the "beat the Dragon Cobra" note under a locked World 2 tab
  if (n) n.hidden = !(tab === 1 && u < WORLD1);
}
