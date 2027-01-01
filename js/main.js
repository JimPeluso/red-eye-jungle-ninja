/* Screen size, HUD, the main loop, keyboard, touch and game-controller input, buttons and start-up. */
'use strict';
/* ---------- screen, HUD, loop ---------- */
function resize() {
  cw = cv.clientWidth || innerWidth;
  ch = cv.clientHeight || innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(cw * dpr);
  cv.height = Math.round(ch * dpr);
  sc = Math.min(ch / WH, cw / 600);
  offY = ch - WH * sc;
  viewW = cw / sc;
  TOP = -offY / sc;
}
const HE = [...document.querySelectorAll('#hearts svg')];
let hk = '';
function hud() {
  const bn = BN.t > 0 && mode === 'play',
    k =
      p.hearts +
      '/' +
      p.maxHearts +
      '|' +
      p.coins +
      '|' +
      p.ammo +
      '|' +
      (B ? B.hp : -1) +
      '|' +
      (B && B.pot != null ? B.pot : -1) +
      '|' +
      bn +
      '|' +
      li +
      '|' +
      boss +
      '|' +
      Math.floor(p.sp || 0);
  if (k === hk) return;
  hk = k;
  HE.forEach((h, i) => {
    h.toggleAttribute('hidden', i >= p.maxHearts); // 7 and 8 only with the shop's extra hearts
    h.classList.toggle('off', i >= p.hearts);
  });
  $('hc').textContent = p.coins;
  const pot = boss && B && B.pot != null; // the gold pot (Coin Storm)
  $('pot').hidden = !pot;
  if (pot) $('hpot').textContent = B.pot + '/' + POT_MAX;
  $('ha').textContent = p.ammo;
  const sp = p.sp || 0;
  $('supfill').style.width = sp + '%';
  $('sup').classList.toggle('full', sp >= 100);
  $('bU').classList.toggle('ready', sp >= 100);
  $('bV').classList.toggle('ready', sp >= 100);
  $('lvtag').textContent = boss
    ? B && B.cfg.ends === 'game'
      ? 'Final boss'
      : B && B.cfg.final
        ? 'Big boss'
        : B && B.cfg.rider
          ? 'Master Fang'
          : B && B.cfg.duel
            ? 'Boss duel'
            : 'Mini-boss'
    : isSecret(li)
      ? 'Secret level'
      : 'Level ' + (li + 1);
  if (B) $('bossfill').style.width = Math.max(0, (B.hp / B.max) * 100) + '%';
  $('banner').hidden = !bn;
}
let last = performance.now(),
  acc = 0;
function frame(now) {
  requestAnimationFrame(frame); // first, so an error in one frame skips that frame and doesn't freeze the game
  pollPad();
  acc += Math.min(100, now - last);
  last = now;
  while (acc >= STEP) {
    step();
    acc -= STEP;
  }
  render();
  hud();
}

/* ---------- controls ---------- */
function press(k) {
  if (p && p.frozen > 0 && mode === 'play') {
    p.frozen = Math.max(1, p.frozen - 7);
    sparkle(p.x + 17, p.y + 20);
    return;
  }
  if (k === 'J') jb = touchAssist ? 12 : 8; // a jump pressed just before landing still happens (longer on touch)
  if (k === 'S') swReq = 6;
  if (k === 'T') stReq = 6;
  if (k === 'U') suReq = 1;
  if (k === 'V') clReq = 1;
}
function newGame() {
  p = null;
  mode = 'title';
  startLevel(0);
}
function retry() {
  if (boss) {
    startBoss(bk);
    return;
  }
  initAudio();
  p.hearts = p.maxHearts;
  p.ammo = Math.max(p.ammo, 3);
  respawnAt(p.cp.x, p.cp.y);
  go('play');
}
function pause() {
  if (mode !== 'play') return;
  $('pC').textContent = p.coins;
  go('paused');
}
function resume() {
  initAudio();
  go('play');
}
function primary() {
  if (shopOpen()) closeShop();
  else if (mode === 'title' && readSave()) continueGame();
  else if (mode === 'champ' && champion())
    startNest(); // the designer's pick: on to The Snake Nest
  else if (mode === 'title' || mode === 'champ') newGame();
  else if (mode === 'win') nextFromWin();
  else if (mode === 'over') retry();
  else if (mode === 'paused') resume();
}
/** The buttons on the screen that's showing that primary() doesn't press: "Back to the start" on the champion screen
    and on The Snake Nest's win screen, and the secret levels' buttons on the title. Enter and A press one only when
    you're on it. */
function otherButtons() {
  if (shopOpen()) return [];
  const list =
    mode === 'champ'
      ? [$('goC')]
      : mode === 'win'
        ? [$('goWB')]
        : mode === 'title'
          ? [...document.querySelectorAll('#title [data-secret]')]
          : [];
  return list.filter(el => el.getClientRects().length); // only the ones you can see
}
const KM = {
  ArrowLeft: 'L',
  KeyA: 'L',
  ArrowRight: 'R',
  KeyD: 'R',
  ArrowDown: 'D',
  KeyS: 'D',
  Space: 'J',
  ArrowUp: 'J',
  KeyW: 'J',
  KeyZ: 'S',
  KeyJ: 'S',
  KeyX: 'T',
  KeyK: 'T',
  KeyC: 'U',
  KeyL: 'U',
  KeyV: 'V',
};
addEventListener('keydown', e => {
  if (shopOpen()) {
    // in the shop, Enter and Space press the button you're on, like any web page; Escape goes back
    if (e.code === 'Escape') closeShop();
    return;
  }
  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (mode === 'play') pause();
    else if (mode === 'paused') resume();
    return;
  }
  if ((e.code === 'Enter' || e.code === 'Space') && mode !== 'play') {
    if (otherButtons().includes(e.target)) return; // on another button they press it, not the big one
    e.preventDefault();
    primary();
    return;
  }
  const k = KM[e.code];
  if (!k) return;
  e.preventDefault();
  if (e.repeat) {
    key[k] = 1; // still held: it comes back if letting go of Cmd dropped it (below)
    return;
  }
  touchAssist = false;
  key[k] = 1;
  press(k);
});
addEventListener('keyup', e => {
  const k = KM[e.code];
  if (k) key[k] = 0;
  // A Mac never says a key was let go while Cmd is down, so Red Eye would run on by himself. Cmd is next to Space and
  // easy to hit by accident, so letting go of it lets go of every key. One that's still held comes back as it repeats.
  if (e.key === 'Meta') for (const held in key) key[held] = 0;
});
addEventListener('blur', () => releaseAll());
/* ---------- touch pads ----------
   Each pad is one big touch area, so a thumb never lands on a dead spot, and a thumb can slide onto another
   button without lifting: the button under it takes over.
   Left pad, like a d-pad: which side of the pad the thumb is on picks Left or Right, and pulling it down to the
   Sneak row adds Sneak. So sliding along the arrows never sneaks, and one thumb can sneak-walk (down + a side).
   Right pad: the nearest button wins, and the spot between Sword and Jump does both (an air attack, one thumb). */
const PADS = [$('padL'), $('padR')];
const thumbs = new Map(); // finger (pointerId) -> the keys it is holding
let thumbOn = new Set(); // keys held by any finger, to notice new presses
const centre = b => {
  const r = b.getBoundingClientRect();
  return { k: b.dataset.k, x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 };
};
function leftKeys(x, y) {
  const [L, D, R] = ['L', 'D', 'R'].map(k => centre(PADS[0].querySelector(`[data-k=${k}]`)));
  const mid = (L.x + R.x) / 2,
    side = ((R.x - L.x) / 2) * 0.25, // a narrow middle strip between the arrows means "don't run"
    keys = new Set();
  if (x < mid - side) keys.add('L');
  if (x > mid + side) keys.add('R');
  if (y > (L.y + D.y) / 2) keys.add('D');
  return keys;
}
function rightKeys(x, y) {
  const near = [...PADS[1].querySelectorAll('.b')]
    .map(centre)
    .map(c => ({ ...c, d: Math.hypot(x - c.x, y - c.y) }))
    .sort((a, b) => a.d - b.d);
  const keys = new Set([near[0].k]);
  const pair = near[0].k + near[1].k;
  if ((pair === 'SJ' || pair === 'JS') && near[1].d - near[0].d < Math.min(near[0].r, near[1].r) * 0.45)
    keys.add(near[1].k);
  return keys;
}
function syncThumbs() {
  const on = new Set();
  for (const ks of thumbs.values()) for (const k of ks) on.add(k);
  for (const k of on) if (!thumbOn.has(k)) press(k);
  thumbOn = on;
  for (const k of 'LRDJSTUV') tch[k] = on.has(k) ? 1 : 0;
  for (const b of document.querySelectorAll('.pad .b')) b.classList.toggle('on', on.has(b.dataset.k));
}
PADS.forEach((pad, i) => {
  const keysAt = e => (i ? rightKeys : leftKeys)(e.clientX, e.clientY);
  pad.addEventListener('pointerdown', e => {
    e.preventDefault();
    try {
      pad.setPointerCapture(e.pointerId);
    } catch (_) {}
    touchAssist = true;
    thumbs.set(e.pointerId, keysAt(e));
    syncThumbs();
    initAudio();
  });
  pad.addEventListener('pointermove', e => {
    if (!thumbs.has(e.pointerId)) return;
    thumbs.set(e.pointerId, keysAt(e));
    syncThumbs();
  });
  const up = e => {
    thumbs.delete(e.pointerId);
    syncThumbs();
  };
  pad.addEventListener('pointerup', up);
  pad.addEventListener('pointercancel', up);
  pad.addEventListener('lostpointercapture', up);
});

/* ---------- game controllers: Bluetooth Xbox or PlayStation pads, read with the Gamepad API ----------
   A / Cross jump, X / Square sword, B / Circle star, Y / Triangle Thunder Strike, LB RB / L1 R1 Shadow Clones,
   d-pad or left stick to run, down to sneak. Start / Options pauses; on a menu, A or Start picks, and the d-pad
   steps through the other buttons (otherButtons) and off them again. */
const GP = { 0: 'J', 1: 'T', 2: 'S', 3: 'U', 4: 'V', 5: 'V', 12: 'J', 13: 'D', 14: 'L', 15: 'R' };
let gpBefore = [];
function pollPad() {
  const pad = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected);
  if (!pad) return;
  const now = pad.buttons.map(b => b.pressed),
    ax = pad.axes[0] || 0,
    ay = pad.axes[1] || 0,
    want = {};
  for (const [i, k] of Object.entries(GP)) if (now[i]) want[k] = 1;
  if (ax < -0.5) want.L = 1;
  if (ax > 0.5) want.R = 1;
  if (ay > 0.6) want.D = 1;
  if (now.some(Boolean) || Math.abs(ax) > 0.5 || ay > 0.6) {
    document.documentElement.classList.add('gamepad'); // the touch buttons get out of the way
    touchAssist = false;
  }
  const before = gpBefore;
  gpBefore = now;
  const fresh = i => now[i] && !before[i]; // pressed since the last poll
  if (mode !== 'play') {
    // stops: none of them (A presses the big button), then each other button; right and down go on, left and up back
    const stops = [null, ...otherButtons()],
      at = Math.max(0, stops.indexOf(document.activeElement)),
      dir = fresh(13) || fresh(15) ? 1 : fresh(12) || fresh(14) ? -1 : 0;
    if (dir && stops.length > 1) {
      const to = stops[(at + dir + stops.length) % stops.length];
      if (to) to.focus({ focusVisible: true });
      else stops[at].blur();
    } else if (fresh(0) || fresh(9)) {
      if (at) stops[at].click();
      else primary();
    }
    return;
  }
  if (fresh(9)) {
    pause();
    return;
  }
  for (const k of 'LRDJSTUV') {
    if (want[k] && !gp[k]) press(k);
    gp[k] = want[k] ? 1 : 0;
  }
}
/* let go of every key and button, e.g. when switching apps on the iPad, so Red Eye doesn't keep running */
function releaseAll() {
  for (const k in key) key[k] = 0;
  for (const k in gp) gp[k] = 0;
  thumbs.clear();
  syncThumbs();
}
addEventListener(
  'touchstart',
  () => {
    document.documentElement.classList.add('touch');
    document.documentElement.classList.remove('gamepad');
  },
  { passive: true },
);
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    releaseAll();
    pause();
    if (mode !== 'win') saveGame(); // on the win screen the save already points at the next level
  }
});
$('goT').onclick = newGame;
$('goCont').onclick = continueGame;
$('goN').onclick = newGame;
document.querySelectorAll('.chip').forEach(c =>
  c.addEventListener('click', () => {
    if (c.disabled) return;
    const i = +c.dataset.i;
    if (i >= LEVELS.length) return;
    p = null;
    mode = 'title';
    startLevel(i);
  }),
);
document.querySelectorAll('.wtab').forEach(t =>
  t.addEventListener('click', () => {
    tab = +t.dataset.w; // World 2 stays tappable when locked, so he can peek at it
    chips();
  }),
);
$('goO').onclick = retry;
$('goW').onclick = nextFromWin;
$('goW2').onclick = () => startLevel(li);
$('goWB').onclick = toTitle;
$('goC').onclick = toTitle;
document.querySelectorAll('[data-secret]').forEach(el => (el.onclick = () => startSecret(secretOf(el)))); // the secret levels' buttons
$('goP').onclick = resume;
/** "Quit to title" on the pause and Game Over screens. It saves first, like leaving the app: Continue comes back to
    the last checkpoint (with full hearts after a Game Over), and the coins so far go in the piggy bank. */
function quitToTitle() {
  saveGame();
  toTitle();
}
$('goQ').onclick = quitToTitle;
$('goO2').onclick = quitToTitle;
$('goS').onclick = () => {
  initAudio();
  openShop();
};
$('goWS').onclick = openShop; // the shop on the "Level clear!" screen
$('shopBack').onclick = closeShop;
$('shopBuy').onclick = buyPicked;
$('tabNext').onclick = () => shopShow('next');
$('tabLook').onclick = () => shopShow('look');
$('pz').onclick = () => {
  if (mode === 'play') pause();
  else if (mode === 'paused') resume();
};
$('snd').onclick = () => {
  muted = !muted;
  try {
    localStorage.setItem('redeye-mute', muted ? '1' : '0');
  } catch (e) {}
  setSnd();
  initAudio();
};

/* ---------- start-up ---------- */
load(L1);
resize();
const ro = new ResizeObserver(resize);
ro.observe(cv);
/* test hook for the tests in tests/: only when the page is opened with ?test from this computer (file:// or localhost), never on the live site */
const local = location.protocol === 'file:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
if (local && /[?&]test\b/.test(location.search))
  window.__t = {
    get p() {
      return p;
    },
    get snakes() {
      return snakes;
    },
    get B() {
      return B;
    },
    get mode() {
      return mode;
    },
    get li() {
      return li;
    },
    get lit() {
      return lit;
    },
    get coins() {
      return coins;
    },
    get LT() {
      return LT;
    },
    get spits() {
      return spits;
    },
    get waves() {
      return waves;
    },
    get zones() {
      return zones;
    },
    get parts() {
      return parts;
    },
    get bank() {
      return bank;
    },
    get tab() {
      return tab;
    },
    chips,
    WORLD1,
    startTrick: (...a) => startTrick(...a),
    guise: (...a) => guise(...a),
    get wardrobe() {
      return wardrobe;
    },
    get kit() {
      return kit;
    },
    get zaps() {
      return zaps;
    },
    key,
    tch,
    gp,
    pollPad,
    LEVELS,
    get NEST_LEVEL() {
      return NEST_LEVEL;
    },
    get FIRE_NEST_LEVEL() {
      return FIRE_NEST_LEVEL;
    },
    NEST_LI,
    FIRE_LI,
    levelAt,
    champion,
    nestBeaten,
    startNest,
    startFireNest,
    BOSSES,
    PALS,
    MAD,
    COPIES,
    PARTS,
    LOOKS,
    moverBox,
    nightDark,
    lungeFrames,
    COLOURS,
    UPGRADES,
    WEAPONS,
    WEAPON_LOOKS,
    weaponBox,
    BURN,
    PREVIEW,
    wearing,
    sfx,
    mkSnake,
    startLevel,
    startBoss,
    respawnAt,
    bossHit,
    unlocked,
    step,
    draw() {
      render();
      hud();
    },
  };
/* For trying things on the iPad from this computer's server (http://<laptop-ip>:8000), never on the live site:
   ?mad=15 makes Play start Level 15's boss fight with the boss one hit from getting mad, ?fps shows the frame
   rate at the top (and the lowest it got while a Nightfall was dark), ?coins=600 fills the piggy bank to try the
   shop, and ?unlock opens every level and both secret ones on the title screen (both only change this server's saved data: the browser
   keeps the live game's separately). */
const devHost = local || /^(10|192\.168)\./.test(location.hostname),
  madLevel = devHost ? +(/[?&]mad=(\d+)/.exec(location.search) || [])[1] : 0,
  devCoins = devHost ? (/[?&]coins=(\d+)/.exec(location.search) || [])[1] : undefined;
if (devCoins !== undefined)
  try {
    localStorage.setItem(BANK_KEY, String(Math.min(BANK_MAX, +devCoins))); // toTitle() below reads it
  } catch (e) {}
if (devHost && /[?&]unlock\b/.test(location.search)) {
  unlock(LEVELS.length - 1);
  crown();
  beatNest();
}
if (madLevel >= 1 && madLevel <= LEVELS.length)
  $('goT').onclick = () => {
    p = null;
    mode = 'title';
    startLevel(madLevel - 1);
    startBoss(LEVELS[madLevel - 1].boss);
    B.hp = Math.floor(B.max / 2) + 1;
  };
if (devHost && /[?&]fps\b/.test(location.search)) {
  const el = document.createElement('div');
  el.className = 'fps';
  document.body.append(el);
  let n = 0,
    t0 = performance.now(),
    low = Infinity;
  const count = now => {
    n++;
    if (now - t0 >= 1000) {
      const fps = Math.round((n * 1000) / (now - t0));
      if (B && B.night) low = Math.min(low, fps);
      el.textContent = fps + ' fps' + (low < Infinity ? ', lowest in the dark ' + low : '');
      n = 0;
      t0 = now;
    }
    requestAnimationFrame(count);
  };
  requestAnimationFrame(count);
}
toTitle();
requestAnimationFrame(frame);
