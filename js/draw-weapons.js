/* Drawing Red Eye's weapons from the shop (js/weapons.js): each weapon, how it moves and its trail when he swings it,
   burning snakes, the Lightning Sword's zaps, and the weapons' pictures in the shop. The Thunder Blade is drawn by
   fig() itself (js/draw-ninjas.js), as before. */
'use strict';
/* ---------- how each weapon looks ----------
   Drawn along +x from his fist (the grip is at about x 10-24), with the cutting side on +y, which leads in a slash.
   from, to: where it starts and ends along x (for the shop's pictures)
   rest:     its angle when he's just holding it, standing (pointing forward and down, its tip just off the ground;
             the Axe is held up, ready to chop), and `low` when he's crouching (sneaking)
   zoom:     how much the shop's preview zooms out to fit it in */
const WEAPON_LOOKS = {
  katana: { from: 9, to: 67, rest: 0.5, low: 0.15 },
  spear: { from: -24, to: 104, rest: 0.28, low: 0.08, zoom: 1.6 },
  axe: { from: 8, to: 58, rest: -0.9, low: -0.9 },
  sai: { from: 10, to: 48, rest: 0.75, low: 0.2 },
  kamas: { from: 8, to: 46, rest: 0.3, low: 0 },
  fire: { from: 9, to: 62, rest: 0.5, low: 0.15 },
  lightning: { from: 9, to: 64, rest: 0.5, low: 0.15 },
  long: { from: 7, to: 88, rest: 0.38, low: 0.1 },
  giant: { from: 8, to: 76, rest: 0.45, low: 0.12 },
};
const POKE = 36, // how far the Spear thrusts out
  STAB = 16; // and each of the Sai's stabs

function stroke(c, w, x1, y1, x2, y2) {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
/** A plain sword grip with a crossguard: the Fire, Lightning, Long and Giant swords. */
function hilt(grip, guard, x0, x1, half, gw) {
  stroke(grip, gw + 0.5, x0, 0, x1, 0);
  stroke(guard, 3 + (gw - 4.5), x1, -half, x1, half);
}
/** One weapon, at the current origin and angle (see WEAPON_LOOKS). */
function drawWeapon(id) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  switch (id) {
    case 'katana': {
      stroke('#2b2f45', 5, 9, 0, 24, 0); // the wrapped grip
      ctx.strokeStyle = '#c9a43a';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let x = 12; x < 23; x += 4) {
        ctx.moveTo(x, -2.2);
        ctx.lineTo(x + 2, 2.2);
      }
      ctx.stroke();
      ctx.fillStyle = '#c9a43a';
      ell(25.5, 0, 2.2, 6.5); // the round guard
      ctx.fillStyle = '#eef4f7';
      ctx.beginPath(); // a long, thin blade, curving back at the tip
      ctx.moveTo(27, -2);
      ctx.quadraticCurveTo(48, -2.5, 67, -7.5);
      ctx.quadraticCurveTo(50, 2.6, 27, 2.3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(150,170,190,.9)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(29, 0.2);
      ctx.quadraticCurveTo(48, -0.4, 62, -4.6);
      ctx.stroke();
      break;
    }
    case 'spear': {
      stroke('#8a5a2b', 4, -24, 0, 86, 0); // the shaft
      stroke('#e8302a', 3, 78, 0, 84, 0); // a red binding
      ctx.fillStyle = '#e8302a'; // and a tassel
      ctx.beginPath();
      ctx.moveTo(82, 1);
      ctx.lineTo(74, 9 + Math.sin(T * 0.3) * 2);
      ctx.lineTo(79, 9 + Math.sin(T * 0.3 + 1) * 2);
      ctx.fill();
      ctx.fillStyle = '#dfe6ea'; // the leaf-shaped head
      ctx.beginPath();
      ctx.moveTo(85, 0);
      ctx.quadraticCurveTo(92, -7, 104, 0);
      ctx.quadraticCurveTo(92, 7, 85, 0);
      ctx.fill();
      stroke('rgba(140,160,175,.9)', 1, 88, 0, 101, 0);
      break;
    }
    case 'axe': {
      stroke('#7a4e26', 4.5, 8, 0, 56, 0); // the handle
      ctx.fillStyle = '#8f9aa3'; // the head, its blade on the leading side
      ctx.beginPath();
      ctx.moveTo(38, -4);
      ctx.lineTo(54, -4);
      ctx.lineTo(56, 5);
      ctx.quadraticCurveTo(58, 16, 52, 23);
      ctx.quadraticCurveTo(42, 18, 33, 22);
      ctx.quadraticCurveTo(36, 12, 38, 4);
      ctx.fill();
      ctx.strokeStyle = '#eef4f7'; // the sharp edge
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(52, 23);
      ctx.quadraticCurveTo(42, 18, 33, 22);
      ctx.stroke();
      break;
    }
    case 'sai': {
      stroke('#3a2a20', 4.5, 10, 0, 22, 0); // the grip
      ctx.strokeStyle = '#cfd8de'; // the two side prongs
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(31, -8);
      ctx.quadraticCurveTo(22, -7, 22, 0);
      ctx.quadraticCurveTo(22, 7, 31, 8);
      ctx.stroke();
      stroke('#e9f0f4', 3, 22, 0, 44, 0); // the middle prong
      ctx.fillStyle = '#e9f0f4';
      ctx.beginPath();
      ctx.moveTo(43, -1.6);
      ctx.lineTo(48, 0);
      ctx.lineTo(43, 1.6);
      ctx.fill();
      break;
    }
    case 'kamas': {
      stroke('#8a5a2b', 4.5, 8, 0, 34, 0); // the wooden handle
      ctx.fillStyle = '#dfe6ea'; // the curved sickle blade
      ctx.beginPath();
      ctx.moveTo(31, -3);
      ctx.quadraticCurveTo(48, 1, 44, 20);
      ctx.quadraticCurveTo(41, 8, 29, 3);
      ctx.fill();
      stroke('#ffffff', 1.2, 33, 2, 42, 14);
      break;
    }
    case 'fire': {
      hilt('#4a3421', '#ffc928', 12, 20, 5, 4.5);
      stroke('rgba(255,110,30,.55)', 11, 22, 0, 60, 0); // the glow
      stroke('#ffe3c2', 4, 22, 0, 58, 0);
      for (let i = 0; i < 5; i++) {
        // flames licking along it, flickering
        const x = 27 + i * 7.5,
          h = 7 + ((T * 0.7 + i * 3.1) % 5);
        ctx.fillStyle = i % 2 ? '#ff5a1f' : '#ffb020';
        ctx.beginPath();
        ctx.moveTo(x - 3.5, -1);
        ctx.quadraticCurveTo(x - 2, -h * 0.6, x + 1.5, -h);
        ctx.quadraticCurveTo(x + 3.5, -h * 0.4, x + 3.5, -1);
        ctx.fill();
      }
      break;
    }
    case 'lightning': {
      hilt('#3a2a5a', '#b48cff', 12, 20, 5.5, 4.5);
      stroke('rgba(170,120,255,.6)', 13, 22, 0, 62, 0); // the glow
      stroke('#fbf7ff', 4, 22, 0, 60, 0);
      for (const [c, w, amp] of [
        ['#fff59d', 1.8, 4],
        ['#d8c4ff', 1.3, 6],
      ]) {
        ctx.strokeStyle = c;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(23, 0);
        for (let k = 1; k <= 7; k++) ctx.lineTo(23 + k * 5.6, (k % 2 ? -1 : 1) * (amp - ((T + k * 2) % 3)));
        ctx.stroke();
      }
      ctx.fillStyle = '#fff59d';
      circle(62 + ((T * 1.3) % 3), -3 + ((T * 0.7) % 6), 1.6); // sparks at the tip
      circle(60 - ((T * 0.9) % 3), 3 - ((T * 1.1) % 5), 1.3);
      break;
    }
    case 'long': {
      ctx.fillStyle = '#ffc928';
      circle(8, 0, 3); // the pommel
      hilt('#4a3421', '#ffc928', 9, 26, 9, 4.5); // a long two-hand grip and a wide guard
      stroke('#eef4f7', 4.5, 28, 0, 82, 0);
      ctx.fillStyle = '#eef4f7';
      ctx.beginPath();
      ctx.moveTo(81, -2.25);
      ctx.lineTo(88, 0);
      ctx.lineTo(81, 2.25);
      ctx.fill();
      stroke('rgba(150,170,185,.9)', 1, 31, 0, 76, 0);
      break;
    }
    case 'giant': {
      ctx.fillStyle = '#ffc928';
      circle(8, 0, 4);
      hilt('#4a3421', '#ffc928', 9, 24, 12, 6.5);
      ctx.fillStyle = '#e6edf2'; // a huge, wide blade
      ctx.beginPath();
      ctx.moveTo(26, -6.5);
      ctx.lineTo(64, -6.5);
      ctx.lineTo(76, 0);
      ctx.lineTo(64, 6.5);
      ctx.lineTo(26, 6.5);
      ctx.fill();
      stroke('#ffffff', 1.4, 27, 5.8, 64, 5.8);
      stroke('#a9b6bf', 2, 28, 0, 62, 0);
      break;
    }
  }
}

/** Where a weapon points (its angle) part way (k, 0 to 1) through a swing. */
function swingAngle(W, k) {
  if (W.move === 'poke' || W.move === 'stabs') return 0.08;
  if (W.move === 'spin') return -1.6 + k * 6.283; // all the way round
  return -2.1 + k * 3; // a slash, like the Thunder Blade
}
/** His fist, then the weapon, at the current origin and angle. */
function fistAndWeapon(ink, id) {
  ctx.fillStyle = ink;
  rr(-2, -4, 16, 8, 4);
  drawWeapon(id);
}
/** Red Eye holding a shop weapon at angle `ang` (fig has moved to his hand), swinging (k, 0 to 1) or not (k null). */
function heldWeapon(o, W, ang, k) {
  ctx.rotate(ang);
  const swing = k !== null;
  if (W.move === 'poke') {
    ctx.translate(swing ? Math.sin(k * Math.PI) * POKE : 0, 0);
    fistAndWeapon(o.ink, W.id);
  } else if (W.move === 'stabs') {
    // one sai in each hand: the back hand stabs in the first half of the swing, the front hand in the second
    const a = swing && k < 0.5 ? Math.sin(k * 2 * Math.PI) * STAB : 0,
      b = swing && k >= 0.5 ? Math.sin((k * 2 - 1) * Math.PI) * STAB : 0;
    ctx.save();
    ctx.translate(a - 5, 6);
    fistAndWeapon(o.ink, W.id);
    ctx.restore();
    ctx.translate(b, -2);
    fistAndWeapon(o.ink, W.id);
  } else if (W.move === 'spin') {
    fistAndWeapon(o.ink, W.id); // a kama in each hand, spinning round
    ctx.rotate(Math.PI);
    if (swing) drawWeapon(W.id);
  } else fistAndWeapon(o.ink, W.id);
}
/** The trail behind a shop weapon as it swings, in the sword trail colour he's wearing, centred on his hand. */
function weaponTrail(o, W, ang, ax, ay, k) {
  const L = WEAPON_LOOKS[W.id],
    sc = L.to / 58, // longer weapons, wider arcs (the Thunder Blade's tip is at 58)
    bands = o.rainbow ? RAINBOW : null;
  ctx.lineCap = 'butt';
  if (W.move === 'poke' || W.move === 'stabs') {
    // straight streaks behind the point
    const out = W.move === 'poke' ? Math.sin(k * Math.PI) * POKE : STAB,
      x1 = L.to + out,
      x0 = x1 - (W.move === 'poke' ? 70 : 34);
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(ang);
    if (bands) bands.forEach((c, i) => stroke(c, 2.2, x0 + i * 4, -7 + i * 2.8, x1, -7 + i * 2.8));
    else {
      stroke(o.band || 'rgba(255,255,255,.7)', 9, x0, 0, x1 - 6, 0);
      stroke(o.slash || 'rgba(160,225,255,.55)', 2.5, x0 + 10, -7, x1, -7);
    }
    ctx.restore();
    return;
  }
  const a0 = W.move === 'spin' ? -1.6 : -2.1,
    big = W.id === 'giant' ? 1.5 : 1;
  if (bands)
    bands.forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = 3 * big;
      ctx.beginPath();
      ctx.arc(ax, ay, (36 + i * 3 * big) * sc, a0, ang);
      ctx.stroke();
    });
  else {
    ctx.strokeStyle = o.band || 'rgba(255,255,255,.7)';
    ctx.lineWidth = 10 * big;
    ctx.beginPath();
    ctx.arc(ax, ay, 42 * sc, a0, ang);
    ctx.stroke();
    ctx.strokeStyle = o.slash || 'rgba(160,225,255,.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ax, ay, 50 * sc, a0 + 0.1, ang);
    ctx.stroke();
  }
}

/** Flames on something the Fire Sword set on fire: a burning snake (size 1) or boss (about 2), standing at x, y. */
function burnFlames(x, y, size) {
  for (let i = 0; i < 4; i++) {
    const fx = x + (i - 1.5) * 9 * size,
      h = (12 + ((T * 0.8 + i * 5) % 7)) * size,
      w = 5 * size;
    ctx.fillStyle = i % 2 ? 'rgba(255,90,31,.9)' : 'rgba(255,176,32,.9)';
    ctx.beginPath();
    ctx.moveTo(fx - w, y);
    ctx.quadraticCurveTo(fx - w, y - h * 0.6, fx + Math.sin(T * 0.4 + i) * 2, y - h);
    ctx.quadraticCurveTo(fx + w, y - h * 0.6, fx + w, y);
    ctx.fill();
  }
}
/** A throwing star on fire (The Fire Nest): the usual spinning star in a hot glow, with flames streaming out behind. */
function fireStar(s) {
  const flick = Math.sin(T * 0.9 + s.x * 0.05);
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.vx > 0 ? -Math.PI / 2 : Math.PI / 2); // a flame's point is up: turn it to point back
  ctx.fillStyle = '#e8481c';
  flameShape(0, 0, 10, 36 + flick * 6);
  flameShape(-6, 0, 4, 22 - flick * 5); // two small tongues at its sides
  flameShape(6, 0, 4, 22 + flick * 5);
  ctx.fillStyle = '#ff9f43';
  flameShape(0, 0, 8, 26 - flick * 4);
  ctx.fillStyle = '#ffe14d';
  flameShape(0, 0, 5, 16 + flick * 3);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,120,30,.35)';
  circle(s.x, s.y, 16 + flick);
  ctx.fillStyle = 'rgba(255,210,60,.6)';
  circle(s.x, s.y, 12);
  shuriken(s.x, s.y, 10, s.r);
}
/** A Lightning Sword zap: a jagged bolt from where the sword hit to the snake it jumped to. */
function zapLine(z) {
  const n = 8,
    pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      j = i === 0 || i === n ? 0 : (hh(i * 13 + Math.floor(z.life / 2)) - 0.5) * 26;
    pts.push([z.x + (z.x2 - z.x) * t, z.y + (z.y2 - z.y) * t + j]);
  }
  ctx.globalAlpha = Math.min(1, z.life / 8);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const [c, w] of [
    ['rgba(170,120,255,.6)', 10],
    ['#fffde0', 3],
  ]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** A weapon's picture for its shop button: drawn by drawWeapon, corner to corner on a small canvas. */
function weaponIcon(id) {
  const c = document.createElement('canvas'),
    size = 40,
    dpr = Math.min(3, window.devicePixelRatio || 1),
    L = WEAPON_LOOKS[id],
    k = (size * 1.2) / (L.to - L.from); // the weapon's length fits along the diagonal
  c.className = 'wicon';
  c.width = c.height = Math.round(size * dpr);
  const g = c.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.translate(size * 0.12, size * 0.88);
  g.rotate(-Math.PI / 4);
  g.scale(k, k);
  g.translate(-L.from, 0);
  drawOn(g, () => drawWeapon(id));
  return c;
}
