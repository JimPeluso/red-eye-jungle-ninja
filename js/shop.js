/* The coin shop: the piggy bank (coins kept between games) and colours for Red Eye, bought on the title screen. */
'use strict';
/* ---------- the piggy bank ----------
   Every coin Red Eye grabs goes into this game's count (p.coins, the score on the win screen) and into the piggy
   bank (`bank`), which is kept between games (localStorage 'redeye-bank') and spent in the shop.
   The bank is written whenever the game saves (saveGame), so the bank and the save always agree: coins grabbed after
   the last save come back in the level on Continue, and they aren't in the bank yet either. toTitle() reads it back.
   The first time, it starts with the coins in the saved game, if there is one.
   ---------- colours ----------
   Bought colours are kept forever (localStorage 'redeye-colours'; Dad's rule): Red Eye's outfit and his sword's
   trail. The headband stays red, because he's Red Eye. Anyone can edit saved values, so both are checked when read.
   The rest of the shop (upgrades for one level, super swords) is planned in CLAUDE.md §9. */
const BANK_KEY = 'redeye-bank',
  COLOURS_KEY = 'redeye-colours',
  BANK_MAX = 1e7;
/** Everything in the shop, by kind. The first of each kind is what Red Eye starts with, free.
    outfit: `ink` (body) and `arm`. trail: `band` (the wide stroke) and `edge` (the thin one), or `rainbow`; `dot`
    is the colour on its shop button when it isn't the band's. */
const COLOURS = {
  outfit: [
    { id: 'black', name: 'Black', price: 0, ink: '#1d2033', arm: '#2b3049' },
    { id: 'blue', name: 'Blue', price: 40, ink: '#1f4c9c', arm: '#2d63bd' },
    { id: 'green', name: 'Green', price: 40, ink: '#1d6a3b', arm: '#2a8a4f' },
    { id: 'purple', name: 'Purple', price: 40, ink: '#4a2a80', arm: '#613b9f' },
    { id: 'white', name: 'White', price: 40, ink: '#e4e8f1', arm: '#c4cbdb' },
    { id: 'gold', name: 'Gold', price: 100, ink: '#c4931a', arm: '#e3b53a' },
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
    { id: 'blue', name: 'Blue', price: 40, band: 'rgba(90,170,255,.8)', edge: 'rgba(205,232,255,.9)' },
    { id: 'green', name: 'Green', price: 40, band: 'rgba(70,220,115,.8)', edge: 'rgba(205,255,215,.9)' },
    { id: 'pink', name: 'Pink', price: 40, band: 'rgba(255,105,200,.8)', edge: 'rgba(255,215,240,.9)' },
    { id: 'rainbow', name: 'Rainbow', price: 100, rainbow: true },
  ],
};
const COLOUR_KEYS = Object.entries(COLOURS).flatMap(([kind, list]) =>
  list.filter(c => c.price).map(c => kind + ':' + c.id),
);
let bank = 0,
  wardrobe = { own: [], outfit: 'black', trail: 'yellow' },
  tryOn = null; // the colour being tried on in the shop: { kind, id }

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
function loadBank() {
  bank = readBank();
  wardrobe = readColours();
}
function saveBank() {
  try {
    localStorage.setItem(BANK_KEY, String(bank));
    localStorage.setItem(COLOURS_KEY, JSON.stringify(wardrobe));
  } catch (e) {}
}
/** Red Eye grabbed n coins: this game's count and the piggy bank. */
function earn(n) {
  p.coins += n;
  bank = Math.min(BANK_MAX, bank + n);
}
/** What Red Eye wears now, or is trying on in the shop. */
function wearing(kind) {
  const id = tryOn && tryOn.kind === kind ? tryOn.id : wardrobe[kind];
  return colour(kind, id) || COLOURS[kind][0];
}

/* ---------- the shop screen (a panel on the title screen: the game stays in 'title' mode) ---------- */
const shopOpen = () => !$('shop').hidden;
function openShop() {
  tryOn = null;
  $('title').hidden = true;
  $('shop').hidden = false;
  showShop();
}
function closeShop() {
  tryOn = null;
  $('shop').hidden = true;
  $('title').hidden = false;
  showBank();
}
/** The Shop button on the title screen, with what's in the piggy bank. */
function showBank() {
  $('bankInfo').textContent = bank + (bank === 1 ? ' coin' : ' coins');
}
/** A tap on a colour: wear it if he owns it, otherwise try it on (then Buy). */
function pickColour(kind, id) {
  if (owns(kind, id)) {
    wardrobe[kind] = id;
    tryOn = null;
    saveBank();
    sfx.chime();
  } else tryOn = { kind, id };
  showShop();
}
/** Buys the colour being tried on, if there are enough coins in the bank. */
function buyColour() {
  const c = tryOn && colour(tryOn.kind, tryOn.id);
  if (!c || owns(tryOn.kind, tryOn.id) || bank < c.price) return false;
  bank -= c.price;
  wardrobe.own.push(tryOn.kind + ':' + tryOn.id);
  wardrobe[tryOn.kind] = tryOn.id;
  tryOn = null;
  saveBank();
  sfx.win();
  showShop('You got it!');
  return true;
}
/** The shop's preview: the world units it shows, and where Red Eye's feet go. */
const PREVIEW = { w: 120, h: 124, x: 46, fy: 114 };
/** Draws the preview: Red Eye by the game's own code (fig and redEyeLook, js/draw-ninjas.js) in what he's wearing
    or trying on, mid-swing so his sword's trail shows. */
function drawPreview() {
  const c = $('preview'),
    dpr = Math.min(3, window.devicePixelRatio || 1);
  c.width = Math.round(c.clientWidth * dpr); // sharp on the iPad's Retina screen (this also clears it)
  c.height = Math.round(c.clientHeight * dpr);
  const g = c.getContext('2d'),
    k = c.width / PREVIEW.w;
  g.setTransform(k, 0, 0, k, 0, 0);
  drawOn(g, () => {
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ell(PREVIEW.x, PREVIEW.fy + 1, 17, 4);
    fig(redEyeLook({ x: PREVIEW.x, fy: PREVIEW.fy, face: 1, on: true, run: 0, vx: 0, sw: 6, stcd: 0 }));
  });
}
/** Draws the shop: the bank, the preview of Red Eye, every colour, and Buy (or how many more coins it needs). */
function showShop(msg) {
  $('bankN').textContent = bank;
  drawPreview();
  for (const kind of ['outfit', 'trail']) {
    const list = $(kind === 'outfit' ? 'shopOutfit' : 'shopTrail');
    list.replaceChildren(
      ...COLOURS[kind].map(c => {
        const b = document.createElement('button'),
          dot = document.createElement('i'),
          label = document.createElement('span'),
          tag = document.createElement('small'),
          mine = owns(kind, c.id),
          on = wearing(kind).id === c.id;
        b.className = 'swatch' + (on ? ' on' : '');
        b.dataset.kind = kind;
        b.dataset.id = c.id;
        dot.className = 'dot' + (c.rainbow ? ' rainbow' : '');
        if (!c.rainbow) dot.style.background = kind === 'outfit' ? c.ink : c.dot || c.band;
        label.textContent = c.name;
        tag.textContent = wardrobe[kind] === c.id ? 'Wearing' : mine ? 'Wear' : c.price + ' coins';
        b.append(dot, label, tag);
        b.addEventListener('click', () => pickColour(kind, c.id));
        return b;
      }),
    );
  }
  const c = tryOn && colour(tryOn.kind, tryOn.id),
    short = c ? c.price - bank : 0;
  $('shopBuy').hidden = !c || short > 0;
  if (c) $('shopBuy').textContent = 'Buy ' + c.name + ' for ' + c.price;
  $('shopMsg').textContent =
    msg ||
    (!c
      ? 'Tap a colour to try it on.'
      : short > 0
        ? 'You need ' + short + ' more ' + (short === 1 ? 'coin' : 'coins') + ' for that one. Keep playing!'
        : 'Looking good!');
}
