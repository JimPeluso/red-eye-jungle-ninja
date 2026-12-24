/* The coin shop: the piggy bank (coins kept between games), colours for Red Eye, and upgrades and weapons for the
   next level. */
'use strict';
/* ---------- the piggy bank ----------
   Every coin Red Eye grabs goes into this game's count (p.coins, the score on the win screen) and into the piggy
   bank (`bank`), which is kept between games (localStorage 'redeye-bank') and spent in the shop.
   The bank is written whenever the game saves (saveGame), so the bank and the save always agree: coins grabbed after
   the last save come back in the level on Continue, and they aren't in the bank yet either. toTitle() reads it back.
   The first time, it starts with the coins in the saved game, if there is one.
   ---------- colours ----------
   Bought colours are kept forever (localStorage 'redeye-colours'; Dad's rule): Red Eye's outfit and his sword's
   trail. The headband stays red, because he's Red Eye.
   ---------- upgrades ----------
   Upgrades last for one level (Dad's rule). They're bought for the next level (the `kit`, localStorage
   'redeye-kit') and used up when it starts or is continued (useKit): then they're Red Eye's for that level and its
   boss fight (p.maxHearts, p.pouch, saved with the game, so Try again and Continue keep them), and the level after
   starts without them (newPlayer).
   ---------- weapons ----------
   The weapons and super swords (js/weapons.js) work like the upgrades: one is bought for the next level
   (kit.weapon), and Red Eye carries it for that level and its boss fight (p.weapon). One at a time: buying another
   swaps it for the difference in price (a weapon for a super sword is 60 more; the other way gives 60 back; double that once World 2 is open, see costNow).
   Anyone can edit saved values, so all three are checked when read.
   The shop opens from the title screen and the "Level clear!" screen. It has two tabs: "Next level" (upgrades,
   weapons, super swords) and "Colours" (outfit, sword trail). */
const BANK_KEY = 'redeye-bank',
  COLOURS_KEY = 'redeye-colours',
  KIT_KEY = 'redeye-kit',
  BANK_MAX = 1e7;
/** The upgrades, bought one at a time, at most `most` for a level. */
const UPGRADES = [
  { id: 'heart', name: 'Extra heart', price: 30, most: 2, about: 'One more heart for your next level.' },
  {
    id: 'stars',
    name: 'Star pack',
    price: 20,
    most: 1,
    about: 'Start your next level with 10 stars, and pouches give 5.',
  },
];
const MAX_HEARTS = 8, // 6, plus 2 extra hearts
  PACK_STARS = 10, // the star pack: stars to start the level with
  PACK_POUCH = 5; // and stars in each pouch (3 without it)
/** Everything in the shop, by kind. The first of each kind is what Red Eye starts with, free.
    outfit: `ink` (body) and `arm`. trail: `band` (the wide stroke) and `edge` (the thin one), or `rainbow`; `dot`
    is the colour on its shop button when it isn't the band's. */
const COLOURS = {
  outfit: [
    { id: 'black', name: 'Black', price: 0, ink: '#1d2033', arm: '#2b3049' },
    { id: 'blue', name: 'Blue', price: 80, ink: '#1f4c9c', arm: '#2d63bd' },
    { id: 'green', name: 'Green', price: 80, ink: '#1d6a3b', arm: '#2a8a4f' },
    { id: 'purple', name: 'Purple', price: 80, ink: '#4a2a80', arm: '#613b9f' },
    { id: 'white', name: 'White', price: 80, ink: '#e4e8f1', arm: '#c4cbdb' },
    { id: 'gold', name: 'Gold', price: 200, ink: '#c4931a', arm: '#e3b53a' },
  ],
  trail: [
    {
      id: 'yellow',
      name: 'Yellow',
      price: 0,
      band: 'rgba(255,255,255,.7)',
      edge: 'rgba(255,245,157,.85)',
      dot: '#fff39a',
    },
    { id: 'blue', name: 'Blue', price: 80, band: 'rgba(90,170,255,.8)', edge: 'rgba(205,232,255,.9)' },
    { id: 'green', name: 'Green', price: 80, band: 'rgba(70,220,115,.8)', edge: 'rgba(205,255,215,.9)' },
    { id: 'pink', name: 'Pink', price: 80, band: 'rgba(255,105,200,.8)', edge: 'rgba(255,215,240,.9)' },
    { id: 'rainbow', name: 'Rainbow', price: 200, rainbow: true },
  ],
};
const COLOUR_KEYS = Object.entries(COLOURS).flatMap(([kind, list]) =>
  list.filter(c => c.price).map(c => kind + ':' + c.id),
);
let bank = 0,
  wardrobe = { own: [], outfit: 'black', trail: 'yellow' },
  kit = { heart: 0, stars: 0, weapon: '' }, // upgrades and a weapon bought for the next level
  picked = null, // what's picked in the shop: { kind: 'outfit' | 'trail' | 'upgrade' | 'weapon', id }
  shopFrom = 'title', // the screen the shop was opened from, and goes back to
  shopTab = 'next'; // the shop's tab: 'next' (for the next level) or 'look' (colours)

const colour = (kind, id) => COLOURS[kind].find(c => c.id === id);
const owns = (kind, id, w = wardrobe) => colour(kind, id)?.price === 0 || w.own.includes(kind + ':' + id);

/** The piggy bank as saved, checked: a whole number from 0 to BANK_MAX. */
function readBank() {
  try {
    const v = localStorage.getItem(BANK_KEY);
    if (v === null) return Math.min(BANK_MAX, readSave()?.coins || 0); // the first time: the saved game's coins
    return Math.max(0, Math.min(BANK_MAX, Math.floor(Number(v)) || 0));
  } catch (e) {
    return 0;
  }
}
/** The colours as saved, checked: only real shop colours, and only ones he owns can be worn. */
function readColours() {
  const w = { own: [], outfit: COLOURS.outfit[0].id, trail: COLOURS.trail[0].id };
  try {
    const s = JSON.parse(localStorage.getItem(COLOURS_KEY));
    if (!s || typeof s !== 'object') return w;
    if (Array.isArray(s.own)) w.own = COLOUR_KEYS.filter(k => s.own.includes(k));
    for (const kind of ['outfit', 'trail']) if (colour(kind, s[kind]) && owns(kind, s[kind], w)) w[kind] = s[kind];
  } catch (e) {}
  return w;
}
/** The upgrades bought for the next level, as saved, checked: whole numbers from 0 to each one's `most`, and a
    weapon from the shop (or none). */
function readKit() {
  const k = { heart: 0, stars: 0, weapon: '' };
  try {
    const s = JSON.parse(localStorage.getItem(KIT_KEY));
    if (s && typeof s === 'object') {
      for (const u of UPGRADES) k[u.id] = Math.max(0, Math.min(u.most, Math.floor(Number(s[u.id])) || 0));
      if (typeof s.weapon === 'string' && weaponOf(s.weapon)?.price) k.weapon = s.weapon;
    }
  } catch (e) {}
  return k;
}
function loadBank() {
  bank = readBank();
  wardrobe = readColours();
  kit = readKit();
}
/** Saves the bank, the colours and the upgrades (with the game, and after anything is bought). */
function saveBank() {
  try {
    localStorage.setItem(BANK_KEY, String(bank));
    localStorage.setItem(COLOURS_KEY, JSON.stringify(wardrobe));
    localStorage.setItem(KIT_KEY, JSON.stringify(kit));
  } catch (e) {}
}
/** Red Eye grabbed n coins: this game's count and the piggy bank. */
function earn(n) {
  p.coins += n;
  bank = Math.min(BANK_MAX, bank + n);
}
/** What Red Eye wears now, or is trying on in the shop. */
function wearing(kind) {
  const id = picked && picked.kind === kind ? picked.id : wardrobe[kind];
  return colour(kind, id) || COLOURS[kind][0];
}
/** A level starts (or is continued): Red Eye gets the upgrades and weapon bought for it, as far as they fit (8
    hearts at most, one weapon); anything that doesn't fit waits for the next level. The caller saves the game, which
    saves the kit. */
function useKit() {
  const hearts = Math.min(kit.heart, MAX_HEARTS - p.maxHearts),
    stars = kit.stars > 0 && p.pouch < PACK_POUCH,
    arm = kit.weapon && p.weapon === 'blade' ? weaponOf(kit.weapon) : null;
  p.maxHearts += hearts;
  p.hearts += hearts;
  kit.heart -= hearts;
  if (stars) {
    p.pouch = PACK_POUCH;
    p.ammo = Math.max(p.ammo, PACK_STARS);
    kit.stars = 0;
  }
  if (arm) {
    p.weapon = arm.id;
    kit.weapon = '';
  }
  const got = [
    hearts ? '+' + hearts + (hearts === 1 ? ' heart' : ' hearts') : '',
    stars ? 'star pack' : '',
    arm ? arm.name : '',
  ];
  if (hearts || stars || arm) pop(p.x + 17, p.y - 30, got.filter(Boolean).join(', ') + '!', '#ffc928');
}

/* ---------- the shop screen ----------
   A panel over the title screen or the "Level clear!" screen. The game stays in that screen's mode ('title' or
   'win'), so nothing (like leaving the app) can save a made-up game while it's open. */
const shopOpen = () => !$('shop').hidden;
function openShop() {
  picked = null;
  shopTab = 'next';
  shopFrom = mode === 'win' ? 'win' : 'title';
  $(shopFrom).hidden = true;
  $('shop').hidden = false;
  showShop();
}
function closeShop() {
  picked = null;
  $('shop').hidden = true;
  $(shopFrom).hidden = false;
  showBank();
}
/** The Shop buttons on the title and "Level clear!" screens, with what's in the piggy bank. */
function showBank() {
  const coins = bank + (bank === 1 ? ' coin' : ' coins');
  $('bankInfo').textContent = coins;
  $('bankWin').textContent = coins;
}
/** One of the shop's tabs: 'next' (upgrades and weapons for the next level) or 'look' (colours). */
function shopShow(tab) {
  shopTab = tab;
  picked = null;
  showShop();
}
/** A tap on something in the shop: a colour he owns is worn straight away; anything else is picked (then Buy). */
function pick(kind, id) {
  if ((kind === 'outfit' || kind === 'trail') && owns(kind, id)) {
    wardrobe[kind] = id;
    picked = null;
    saveBank();
    sfx.chime();
  } else picked = { kind, id };
  showShop();
}
/** What an upgrade, weapon or super sword costs now: its price, doubled once World 2 is open (the Dragon Cobra, Level
    30, is beaten; Dad, December 24, 2026: the longer levels doubled the coins). Colours never change. Every price
    tag, button and message uses this, never the raw `price`. */
const worldTwo = () => unlocked() >= WORLD1;
const costNow = item => item.price * (worldTwo() ? 2 : 1);
/** What buying weapon w costs now: its price, or (to swap the one that's ready for another) the difference, which is
    less than nothing for a cheaper one: those coins come back. */
const weaponCost = w => costNow(w) - (kit.weapon ? costNow(weaponOf(kit.weapon)) : 0);
/** Buys what's picked, if there are enough coins in the bank. */
function buyPicked() {
  if (!picked) return false;
  if (picked.kind === 'weapon') {
    const w = weaponOf(picked.id),
      cost = weaponCost(w);
    if (kit.weapon === w.id || bank < cost) return false;
    bank = Math.min(BANK_MAX, bank - cost);
    kit.weapon = w.id;
    saveBank();
    sfx.win();
    showShop(w.name + ' ready for your next level!' + (cost < 0 ? ' You got ' + -cost + ' coins back.' : ''));
    return true;
  }
  if (picked.kind === 'upgrade') {
    const u = UPGRADES.find(x => x.id === picked.id);
    if (kit[u.id] >= u.most || bank < costNow(u)) return false;
    bank -= costNow(u);
    kit[u.id]++;
    saveBank();
    sfx.win();
    showShop(u.name + ' ready for your next level!'); // still picked, so another heart is one more tap
    return true;
  }
  const c = colour(picked.kind, picked.id);
  if (owns(picked.kind, picked.id) || bank < c.price) return false;
  bank -= c.price;
  wardrobe.own.push(picked.kind + ':' + picked.id);
  wardrobe[picked.kind] = picked.id;
  picked = null;
  saveBank();
  sfx.win();
  showShop('You got it!');
  return true;
}
/** The shop's preview: the world units it shows, and where Red Eye's feet go. */
const PREVIEW = { w: 120, h: 124, x: 46, fy: 114 };
/** The weapon the preview shows: the one picked, or the one ready for the next level, or the Thunder Blade. */
const previewWeapon = () => (picked?.kind === 'weapon' ? picked.id : kit.weapon || 'blade');
/** Draws the preview: Red Eye by the game's own code (fig and redEyeLook, js/draw-ninjas.js) in what he's wearing
    or trying on, mid-swing so his weapon's trail shows. Long weapons zoom it out a little to fit. */
function drawPreview() {
  const c = $('preview'),
    dpr = Math.min(3, window.devicePixelRatio || 1),
    weapon = previewWeapon(),
    zoom = WEAPON_LOOKS[weapon]?.zoom || 1;
  c.width = Math.round(c.clientWidth * dpr); // sharp on the iPad's Retina screen (this also clears it)
  c.height = Math.round(c.clientHeight * dpr);
  const g = c.getContext('2d'),
    k = c.width / PREVIEW.w / zoom,
    fy = PREVIEW.fy + (PREVIEW.h * (zoom - 1)) / 2; // zoomed out: still in the middle, top to bottom
  g.setTransform(k, 0, 0, k, 0, 0);
  drawOn(g, () => {
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ell(PREVIEW.x, fy + 1, 17, 4);
    fig(redEyeLook({ x: PREVIEW.x, fy, face: 1, on: true, run: 0, vx: 0, sw: 6, stcd: 0, weapon }));
  });
}
/** One button in the shop: its picture (a coloured dot, or the HUD's heart or star), name and tag. */
function shopButton(kind, id, name, tag, on, picture) {
  const b = document.createElement('button'),
    label = document.createElement('span'),
    small = document.createElement('small');
  b.className = 'swatch' + (on ? ' on' : '');
  b.dataset.kind = kind;
  b.dataset.id = id;
  label.textContent = name;
  small.textContent = tag;
  b.append(picture, label, small);
  b.addEventListener('click', () => pick(kind, id));
  return b;
}
/** The HUD's own heart or star, for an upgrade's button. */
function upgradeIcon(id) {
  const svg = (id === 'heart' ? $('hearts') : $('ha').parentElement).querySelector('svg').cloneNode(true);
  svg.removeAttribute('hidden');
  svg.classList.add('upicon', id);
  return svg;
}
/** Draws the shop: the bank, the tabs, the preview of Red Eye, the upgrades, weapons and colours, and Buy (or why
    not). */
function showShop(msg) {
  $('bankN').textContent = bank;
  for (const [tab, el] of [
    ['next', 'tabNext'],
    ['look', 'tabLook'],
  ]) {
    $(el).setAttribute('aria-selected', String(shopTab === tab));
    $(tab === 'next' ? 'shopNext' : 'shopLook').hidden = shopTab !== tab;
  }
  drawPreview();
  for (const [kind, el] of [
    ['weapon', 'shopWeapons'],
    ['super', 'shopSwords'],
  ])
    $(el).replaceChildren(
      ...WEAPONS.filter(w => w.kind === kind).map(w =>
        shopButton(
          'weapon',
          w.id,
          w.name,
          kit.weapon === w.id ? 'Ready' : costNow(w) + ' coins',
          picked?.kind === 'weapon' && picked.id === w.id,
          weaponIcon(w.id),
        ),
      ),
    );
  $('shopUp').replaceChildren(
    ...UPGRADES.map(u => {
      const tag = !kit[u.id] ? costNow(u) + ' coins' : u.most > 1 ? kit[u.id] + ' ready' : 'Ready';
      return shopButton(
        'upgrade',
        u.id,
        u.name,
        tag,
        picked?.kind === 'upgrade' && picked.id === u.id,
        upgradeIcon(u.id),
      );
    }),
  );
  for (const kind of ['outfit', 'trail'])
    $(kind === 'outfit' ? 'shopOutfit' : 'shopTrail').replaceChildren(
      ...COLOURS[kind].map(c => {
        const dot = document.createElement('i'),
          tag = wardrobe[kind] === c.id ? 'Wearing' : owns(kind, c.id) ? 'Wear' : c.price + ' coins';
        dot.className = 'dot' + (c.rainbow ? ' rainbow' : '');
        if (!c.rainbow) dot.style.background = kind === 'outfit' ? c.ink : c.dot || c.band;
        return shopButton(kind, c.id, c.name, tag, wearing(kind).id === c.id, dot);
      }),
    );
  const up = picked?.kind === 'upgrade' && UPGRADES.find(u => u.id === picked.id),
    arm = picked?.kind === 'weapon' && weaponOf(picked.id),
    swap = arm && kit.weapon && kit.weapon !== arm.id && weaponOf(kit.weapon),
    item = up || arm || (picked && colour(picked.kind, picked.id)),
    full = (up && kit[up.id] >= up.most) || (arm && kit.weapon === arm.id),
    cost = arm ? weaponCost(arm) : up ? costNow(up) : item?.price,
    short = item ? cost - bank : 0;
  $('shopBuy').hidden = !item || full || short > 0;
  if (item)
    $('shopBuy').textContent = swap
      ? 'Swap for the ' + arm.name + (cost > 0 ? ' for ' + cost : '')
      : 'Buy ' + item.name + ' for ' + cost;
  $('shopMsg').textContent =
    msg ||
    (!item
      ? shopTab === 'next'
        ? worldTwo()
          ? 'Ninja City prices! Tap one for your next level.'
          : 'Tap an upgrade or a weapon for your next level.'
        : 'Tap a colour to try it on.'
      : full
        ? arm
          ? 'Ready for your next level!'
          : "That's the most for one level!"
        : short > 0
          ? 'You need ' + short + ' more ' + (short === 1 ? 'coin' : 'coins') + ' for that one. Keep playing!'
          : swap
            ? arm.about +
              ' You carry one weapon at a time, so it swaps the ' +
              swap.name +
              (cost > 0 ? ' for ' + cost + ' more coins.' : cost < 0 ? ', and you get ' + -cost + ' coins back.' : '.')
            : up || arm
              ? item.about
              : 'Looking good!');
}
