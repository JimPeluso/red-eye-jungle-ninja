/* The scenery of Levels 24 to 39 (outer space, candy land, under the sea, dinosaurs, pirates, honey, dragons and
   Ninja City) and of the two secret levels. */
'use strict';
/* WORLDS, by the name in a palette's `world` (palettes.js). render() draws, from back to front:
   - sky(): things in the sky, right after the sun,
   - far(): things standing on the furthest hills,
   - back(it, x) and front(it, x): the two rows of "trees" (TB and TC in scenery.js: x, width w, top),
   - top(it, x) and hang(it, x): what hangs down over the top edge, in front of everything (or nothing).
   Every other world is the jungle: trees, leaves and vines. For the iPad: no gradients and no shadows here. */
const JUNGLE_WORLD = { back: treeB, front: treeC, top: canopy, hang: vine };
const WORLDS = {
  space: { sky: spaceSky, back: spaceRock, front: alienPlant },
  candy: { sky: puffyClouds, back: lollipopTree, front: candyTree, top: canopy, hang: vine },
  sea: { sky: seaLife, back: coralFan, front: kelp },
  dino: { sky: volcano, back: fernTree, front: dinoThing },
  pirate: { sky: puffyClouds, far: pirateShip, back: farPalm, front: palmTree },
  hive: { sky: honeycombSky, back: honeyBlob, front: honeyTower, top: honeyDrip, hang: honeyString },
  dragon: { sky: embers, back: rockSpike, front: dragonRock, top: stalactite, hang: chain },
  city: { sky: citySky, far: cityFar, back: cityTower, front: cityLanterns },
  // Ninja City, Levels 32 to 35: a festival street, the sewers, smoky rooftops and the tallest tower
  lantern: { sky: festivalSky, far: cityFar, back: cityTower, front: cityLanterns },
  sewer: { sky: sewerSky, far: sewerArches, back: sewerPipe, front: sewerValve },
  smoke: { sky: smokeSky, far: smokeRoofs, back: smokeStack, front: chimneyPuffs },
  moon: { sky: moonSky, far: moonSpires, back: cityTower, front: moonBanner },
  // Levels 36 to 39: the toy factory, the bell temple, the clock tower and the haunted house
  robot: { sky: factorySky, far: factoryFar, back: robotArm, front: toyStand },
  gong: { sky: bellSky, far: templeRoofs, back: templePillar, front: stoneLamp },
  clock: { sky: clockSky, far: clockBeams, back: gearPost, front: gearHeap },
  haunt: { sky: hauntSky, far: crookedHouse, back: bareTree, front: pumpkinFence },
  // The Snake Nest, the secret level
  nest: { sky: nestSky, far: nestTunnels, back: nestPillar, front: nestHeap, top: nestRoof, hang: nestRoot },
  // The Fire Nest, the second secret level
  firenest: {
    sky: fireNestSky,
    far: fireNestRocks,
    back: fireNestPillar,
    front: burntNest,
    top: ashRoof,
    hang: burntRoot,
  },
};

/** Where thing number i of a row that repeats every `gap` px is on the screen, scrolling at speed f. */
const drift = (i, gap, f, move = 0) => {
  const W = viewW + 2 * gap;
  return ((((i * gap * 1.37 - cam * f + move) % W) + W) % W) - gap;
};

/* ---------- Outer Space ---------- */
function spaceSky() {
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 70; i++) {
    const x = (((hh(i) * 1500 - cam * 0.03) % (viewW + 20)) + viewW + 20) % (viewW + 20);
    ctx.globalAlpha = 0.45 + 0.5 * hh(i + 200);
    circle(x, TOP + hh(i + 90) * (430 - TOP), 0.8 + hh(i + 40) * 1.6);
  }
  ctx.globalAlpha = 1;
  // a planet with a ring, then a little moon
  const px = viewW * 0.26 - cam * 0.012,
    py = 130;
  ctx.fillStyle = '#e0684a';
  circle(px, py, 46);
  ctx.fillStyle = '#f29a62';
  ell(px - 5, py - 16, 38, 8);
  ell(px + 2, py + 12, 42, 7);
  ctx.strokeStyle = '#ffe0a8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(px, py, 80, 17, -0.3, -0.35, Math.PI + 0.35); // only the half in front
  ctx.stroke();
  const mx = viewW * 0.84 - cam * 0.02;
  ctx.fillStyle = '#b8c8e8';
  circle(mx, 84, 24);
  ctx.fillStyle = '#93a4ca';
  circle(mx - 8, 78, 6);
  circle(mx + 8, 92, 4.5);
  circle(mx + 6, 74, 3);
}
function spaceRock(it, x) {
  const top = it.top + 90,
    w = it.w * 3.6;
  ctx.fillStyle = PAL.tB;
  ctx.beginPath();
  ctx.moveTo(x - w, 410);
  ctx.lineTo(x - w * 0.45, top + 40);
  ctx.lineTo(x - w * 0.1, top);
  ctx.lineTo(x + w * 0.35, top + 56);
  ctx.lineTo(x + w, 410);
  ctx.fill();
  ctx.fillStyle = 'rgba(200,180,255,.12)';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.1, top);
  ctx.lineTo(x - w * 0.45, top + 40);
  ctx.lineTo(x - w * 0.7, 410);
  ctx.lineTo(x - w * 0.2, 410);
  ctx.fill();
}
/** A tall alien plant: a curly stalk with glowing bulbs. */
function alienPlant(it, x) {
  const c = PAL.tC,
    top = it.top + 70,
    sway = Math.sin(T * 0.015 + it.x) * 5;
  ctx.strokeStyle = c[3];
  ctx.lineWidth = it.w * 0.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, 446);
  ctx.quadraticCurveTo(x - 34, (top + 440) / 2, x + sway, top);
  ctx.stroke();
  ctx.lineWidth = 6;
  for (const [dy, s] of [
    [0.35, 1],
    [0.6, -1],
  ]) {
    const y = top + (440 - top) * dy,
      ex = x - 14 + s * 52 + sway * 0.6;
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 16);
    ctx.quadraticCurveTo(x + s * 30, y + 18, ex, y - 12);
    ctx.stroke();
    bulb(ex, y - 18, 13);
  }
  bulb(x + sway, top - 8, 27);
}
function bulb(x, y, r) {
  const c = PAL.tC;
  ctx.fillStyle = 'rgba(138,255,216,.16)';
  circle(x, y, r * 1.6);
  ctx.fillStyle = c[0];
  circle(x, y, r);
  ctx.fillStyle = c[1];
  circle(x - r * 0.1, y - r * 0.1, r * 0.78);
  ctx.fillStyle = c[2];
  circle(x - r * 0.28, y - r * 0.3, r * 0.34);
}

/* ---------- Candy Land ---------- */
function puffyClouds() {
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 4; i++) {
    const x = drift(i, 260, 0.05, T * 0.08),
      y = 70 + hh(i + 3) * 90;
    circle(x, y, 24);
    circle(x + 28, y - 8, 30);
    circle(x + 58, y, 22);
    rr(x - 22, y, 100, 22, 11);
  }
}
/** A round sweet with a swirl of stripes, in colours a and b. */
function swirl(x, y, r, a, b, turn) {
  ctx.fillStyle = a;
  circle(x, y, r);
  ctx.fillStyle = b;
  for (let i = 0; i < 4; i++) {
    const t = turn + i * 1.5708,
      e = t + 0.85;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(t - 0.5) * r * 0.6,
      y + Math.sin(t - 0.5) * r * 0.6,
      x + Math.cos(t) * r,
      y + Math.sin(t) * r,
    );
    ctx.arc(x, y, r, t, e);
    ctx.quadraticCurveTo(x + Math.cos(e - 0.5) * r * 0.6, y + Math.sin(e - 0.5) * r * 0.6, x, y);
    ctx.fill();
  }
}
function lollipopTree(it, x) {
  ctx.fillStyle = '#fff6fa';
  ctx.fillRect(x - 4, it.top + 50, 8, 360 - it.top);
  swirl(x, it.top + 50, 30 + it.w, '#f7a8cc', '#ffd9e9', it.x);
}
/** Big lollipops, and candy canes in between. */
function candyTree(it, x) {
  const i = TC.indexOf(it);
  if (i % 2) {
    const top = it.top + 80;
    for (const [c, dash] of [
      ['#ffffff', []],
      ['#e8305f', [16, 16]],
    ]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = 22;
      ctx.lineCap = dash.length ? 'butt' : 'round';
      ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(x, 440);
      ctx.lineTo(x, top);
      ctx.arc(x + 34, top, 34, Math.PI, Math.PI * 2 + 0.2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    return;
  }
  const cols = i ? ['#7ad0ff', '#ffffff'] : ['#ff6fa6', '#fff2a8'];
  ctx.fillStyle = '#fffafc';
  ctx.fillRect(x - 6, it.top + 40, 12, 400 - it.top);
  ctx.fillStyle = 'rgba(180,60,110,.15)';
  ctx.fillRect(x, it.top + 40, 6, 400 - it.top);
  ctx.fillStyle = 'rgba(160,40,90,.35)';
  circle(x, it.top + 40, 59);
  swirl(x, it.top + 40, 55, cols[0], cols[1], it.x);
}

/* ---------- Under the Sea ---------- */
function seaLife() {
  // fish, swimming both ways
  for (let i = 0; i < 6; i++) {
    const d = i % 2 ? 1 : -1,
      x = drift(i, 190, 0.08, T * d * (0.4 + hh(i) * 0.5)),
      y = 90 + hh(i + 20) * 190 + Math.sin(T * 0.03 + i) * 8,
      s = 0.7 + hh(i + 7) * 0.6,
      c = ['#ffb347', '#ff7f6a', '#ffe06a'][i % 3];
    ctx.fillStyle = c;
    ell(x, y, 17 * s, 10 * s);
    ctx.beginPath();
    ctx.moveTo(x - d * 13 * s, y);
    ctx.lineTo(x - d * 27 * s, y - 10 * s);
    ctx.lineTo(x - d * 27 * s, y + 10 * s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    ctx.fillRect(x - 3 * s, y - 8 * s, 4 * s, 16 * s);
    ctx.fillStyle = '#0c2a44';
    circle(x + d * 10 * s, y - 2 * s, 2 * s);
  }
  // bubbles on their way up
  ctx.strokeStyle = 'rgba(230,250,255,.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const y = 430 - ((T * (0.6 + hh(i) * 0.7) + hh(i + 50) * 500) % (450 - TOP)),
      x = drift(i, 90, 0.2) + Math.sin(y * 0.03 + i) * 8;
    ctx.beginPath();
    ctx.arc(x, y, 3 + hh(i + 9) * 5, 0, 6.2832);
    ctx.stroke();
  }
}
/** A branch of coral: it forks `n` times. */
function coralBranch(x, y, len, a, n) {
  const ex = x + Math.cos(a) * len,
    ey = y + Math.sin(a) * len;
  ctx.moveTo(x, y);
  ctx.lineTo(ex, ey);
  if (n > 0) {
    coralBranch(ex, ey, len * 0.72, a - 0.45, n - 1);
    coralBranch(ex, ey, len * 0.72, a + 0.4, n - 1);
  }
}
function coralFan(it, x) {
  ctx.strokeStyle = TB.indexOf(it) % 2 ? '#b0578a' : '#3a8fae';
  ctx.lineWidth = it.w * 0.62;
  ctx.lineCap = 'round';
  ctx.beginPath();
  coralBranch(x, 405, 52 + (230 - it.top) * 0.4, -1.5708, 3);
  ctx.stroke();
}
/** Tall waving seaweed, and coral in between. */
function kelp(it, x) {
  const c = PAL.tC,
    i = TC.indexOf(it);
  if (i === 2) {
    for (const [col, lw] of [
      ['#a83050', 20],
      ['#ff6f7f', 13],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      coralBranch(x, 440, 70, -1.5708, 2);
      ctx.stroke();
    }
    return;
  }
  for (const [dx, h, col] of [
    [-26, 0.72, c[0]],
    [24, 0.84, c[1]],
    [0, 1, c[0]],
  ]) {
    const len = (440 - it.top) * h,
      at = k => x + dx + Math.sin(k * 5 + T * 0.025 + it.x) * 15 * k;
    ctx.strokeStyle = col;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let k = 0; k <= 1.001; k += 0.1) ctx.lineTo(at(k), 444 - len * k);
    ctx.stroke();
    ctx.fillStyle = col === c[0] ? c[1] : c[2];
    for (let k = 0.15; k < 1; k += 0.14) {
      const s = Math.round(k * 50) % 2 ? 1 : -1;
      ctx.beginPath();
      ctx.ellipse(at(k) + s * 13, 440 - len * k, 14, 6, s * -0.5, 0, 6.2832);
      ctx.fill();
    }
  }
}

/* ---------- Dinosaur Valley ---------- */
function volcano() {
  const x = viewW * 0.3 - cam * 0.025;
  for (let i = 0; i < 4; i++) {
    const f = (T / 400 + i / 4) % 1;
    ctx.fillStyle = `rgba(90,60,80,${(0.4 * (1 - f)).toFixed(3)})`;
    circle(x + f * 60, 112 - f * 90, 18 + f * 34);
  }
  ctx.fillStyle = '#7a4a52';
  ctx.beginPath();
  ctx.moveTo(x - 190, 340);
  ctx.quadraticCurveTo(x - 60, 270, x - 36, 120);
  ctx.lineTo(x + 36, 120);
  ctx.quadraticCurveTo(x + 60, 270, x + 190, 340);
  ctx.fill();
  ctx.fillStyle = '#ff8a3a';
  ell(x, 120, 36, 8);
  ctx.beginPath();
  ctx.moveTo(x - 16, 122);
  ctx.quadraticCurveTo(x - 20, 180, x - 34, 222);
  ctx.quadraticCurveTo(x - 14, 190, x - 2, 124);
  ctx.moveTo(x + 8, 122);
  ctx.quadraticCurveTo(x + 16, 160, x + 12, 190);
  ctx.quadraticCurveTo(x + 26, 160, x + 22, 122);
  ctx.fill();
  // pterodactyls gliding past
  ctx.fillStyle = '#5a3a4a';
  for (let i = 0; i < 2; i++) {
    const px = drift(i, 420, 0.05, T * 0.5),
      py = 80 + i * 60 + Math.sin(T * 0.03 + i) * 10,
      f = Math.sin(T * 0.1 + i * 2) * 12;
    ctx.beginPath();
    ctx.moveTo(px + 26, py - 2);
    ctx.lineTo(px + 6, py + 5);
    ctx.lineTo(px - 14, py - 14 - f);
    ctx.lineTo(px - 10, py + 4);
    ctx.lineTo(px - 24, py + 6);
    ctx.lineTo(px - 4, py - 4);
    ctx.lineTo(px + 8, py - 16 - f);
    ctx.lineTo(px + 10, py - 4);
    ctx.fill();
  }
}
/** Leaves fanning out from (x, y), each r long: n of them, drooping. */
function fronds(x, y, r, n, c1, c2) {
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (Math.PI * (i + 0.5)) / n,
      ex = x + Math.cos(a) * r,
      ey = y + Math.sin(a) * r * 0.5 + r * 0.34 * Math.abs(Math.cos(a)) + Math.sin(T * 0.02 + i) * 3;
    ctx.fillStyle = i % 2 ? c1 : c2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.95 - 10, ex, ey);
    ctx.quadraticCurveTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5 + 8, x, y);
    ctx.fill();
  }
}
function fernTree(it, x) {
  ctx.fillStyle = PAL.tB;
  ctx.fillRect(x - it.w / 2, it.top + 30, it.w, 380 - it.top);
  fronds(x, it.top + 34, 74, 7, PAL.tB, '#8f9c60');
}
/** Giant ferns, and the ribs and skull of a dinosaur in between. */
function dinoThing(it, x) {
  const c = PAL.tC;
  if (TC.indexOf(it) === 2) {
    for (const [col, lw] of [
      ['#8a7a5a', 15],
      ['#f3ead0', 9],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const rx = x - 60 + i * 34,
          h = 120 - Math.abs(i - 2) * 18;
        ctx.moveTo(rx, 444);
        ctx.quadraticCurveTo(rx - 34, 444 - h * 0.8, rx + 14, 444 - h);
      }
      ctx.moveTo(x - 70, 350);
      ctx.quadraticCurveTo(x, 306, x + 104, 350);
      ctx.stroke();
    }
    return;
  }
  ctx.strokeStyle = c[0];
  ctx.lineWidth = it.w;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(x - 8, 444);
  ctx.quadraticCurveTo(x - 16, 330, x, it.top + 40);
  ctx.stroke();
  ctx.strokeStyle = c[3];
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let y = it.top + 70; y < 430; y += 24) {
    ctx.moveTo(x - it.w / 2 - 6, y);
    ctx.lineTo(x + it.w / 2 - 6, y + 5);
  }
  ctx.stroke();
  fronds(x, it.top + 44, 118, 9, c[1], c[2]);
}

/* ---------- Pirate Cove ---------- */
function pirateShip() {
  const x = drift(1, 420, 0.07, T * 0.12),
    y = 306 + Math.sin(T * 0.025) * 4;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(T * 0.018) * 0.03);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-32, -118, 6, 124);
  ctx.fillRect(22, -136, 6, 142);
  ctx.fillStyle = '#fff6e4';
  for (const [sx, sy, w, h] of [
    [-29, -106, 44, 40],
    [-29, -60, 56, 44],
    [25, -122, 50, 46],
    [25, -70, 62, 52],
  ]) {
    ctx.beginPath();
    ctx.moveTo(sx - w / 2, sy);
    ctx.lineTo(sx + w / 2, sy);
    ctx.quadraticCurveTo(sx + w / 2 + 9, sy + h / 2, sx + w / 2, sy + h);
    ctx.lineTo(sx - w / 2, sy + h);
    ctx.quadraticCurveTo(sx - w / 2 + 9, sy + h / 2, sx - w / 2, sy);
    ctx.fill();
  }
  ctx.fillStyle = '#1a1418'; // the flag
  ctx.fillRect(28, -156, 34, 22);
  ctx.fillRect(22, -156, 6, 24);
  ctx.fillStyle = '#ffffff';
  circle(45, -147, 5);
  ctx.fillRect(42, -143, 6, 4);
  ctx.fillStyle = '#7a4a28';
  ctx.beginPath();
  ctx.moveTo(-84, -14);
  ctx.lineTo(84, -20);
  ctx.quadraticCurveTo(72, 30, 46, 34);
  ctx.lineTo(-50, 34);
  ctx.quadraticCurveTo(-76, 26, -84, -14);
  ctx.fill();
  ctx.fillStyle = '#ffd24a';
  ctx.fillRect(-80, -8, 158, 5);
  ctx.fillStyle = '#2a1810';
  for (let i = 0; i < 4; i++) circle(-48 + i * 32, 9, 5);
  ctx.restore();
}
function palm(x, top, w, lean, r, c) {
  ctx.strokeStyle = c[0];
  ctx.lineWidth = w;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(x - lean, 444);
  ctx.quadraticCurveTo(x - lean, (top + 444) / 2, x, top);
  ctx.stroke();
  fronds(x, top, r, 8, c[1], c[2]);
}
function farPalm(it, x) {
  if (TB.indexOf(it) % 2) return; // leave room to see the ship
  palm(x, it.top + 90, it.w * 0.6, 18, 52, ['#b08a58', '#5fb87a', '#7fcf8c']);
}
function palmTree(it, x) {
  const c = PAL.tC,
    i = TC.indexOf(it);
  palm(x, it.top + 60, it.w * 0.7, i % 2 ? -34 : 34, 108, c);
  ctx.fillStyle = '#6a3f1c'; // coconuts
  circle(x - 9, it.top + 68, 8);
  circle(x + 8, it.top + 70, 8);
  if (i === 1) {
    // a treasure chest under it, full of gold
    ctx.fillStyle = '#ffd24a';
    ell(x + 90, 402, 30, 12);
    ctx.fillStyle = '#7a4a28';
    rr(x + 56, 402, 68, 40, 5);
    ctx.fillStyle = '#5a3218';
    ctx.fillRect(x + 56, 414, 68, 5);
    ctx.fillStyle = '#ffd24a';
    rr(x + 83, 409, 14, 14, 3);
  }
}

/* ---------- The Honey Hive ---------- */
function hexPath(x, y, r) {
  for (let i = 0; i <= 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    if (i) ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    else ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
}
function honeycombSky() {
  const r = 34,
    w = r * Math.sqrt(3),
    off = (cam * 0.04) % w;
  ctx.strokeStyle = 'rgba(140,74,6,.3)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let j = 0, y = TOP; y < 330; j++, y += r * 1.5)
    for (let x = -off - w + (j % 2 ? w / 2 : 0); x < viewW + w; x += w) hexPath(x, y, r);
  ctx.stroke();
  // bees flying about
  for (let i = 0; i < 5; i++) {
    const x = drift(i, 220, 0.1, -T * (0.8 + hh(i))),
      y = 110 + hh(i + 4) * 170 + Math.sin(T * 0.06 + i * 2) * 16;
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ell(x + 2, y - 9, 5, 6 + 2 * Math.sin(T * 0.9 + i));
    ctx.fillStyle = '#2a1a04';
    ell(x, y, 12, 8);
    ctx.fillStyle = '#ffd02a';
    ctx.fillRect(x - 5, y - 7, 4, 14);
    ctx.fillRect(x + 3, y - 7, 4, 14);
  }
}
function honeyBlob(it, x) {
  ctx.fillStyle = PAL.tB;
  ell(x, 410, 40 + it.w * 2, 410 - it.top - 40);
  ctx.fillStyle = 'rgba(255,225,130,.25)';
  for (const [dx, dy] of [
    [-14, 0],
    [14, 0],
    [0, 26],
    [0, -26],
    [28, 26],
  ]) {
    ctx.beginPath();
    hexPath(x + dx, (it.top + 450) / 2 + dy, 13);
    ctx.fill();
  }
}
/** A stripy beehive on a stand of honeycomb, with a door. */
function honeyTower(it, x) {
  const c = PAL.tC,
    top = it.top + 50,
    n = 6,
    h = (446 - top) / n;
  for (let i = 0; i < n; i++) {
    const r = 34 + 46 * Math.sin(((i + 1.2) / (n + 1)) * Math.PI * 0.78);
    ctx.fillStyle = c[3];
    rr(x - r - 3, top + i * h - 3, 2 * r + 6, h + 6, h / 2);
    ctx.fillStyle = i % 2 ? c[1] : c[2];
    rr(x - r, top + i * h, 2 * r, h, h / 2);
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    rr(x - r * 0.8, top + i * h + h * 0.2, r * 0.7, h * 0.16, 3);
  }
  ctx.fillStyle = '#3a1f04';
  ell(x, top + h * 3.5, 19, 24);
}
function honeyDrip(it, x) {
  ctx.fillStyle = PAL.can[1];
  circle(x, TOP - 10, it.r);
  ctx.fillStyle = PAL.can[0];
  const l = it.r * 0.9 + Math.sin(T * 0.02 + it.x) * 5;
  rr(x - 9, TOP - 20, 18, l + 20, 9);
  rr(x + 13, TOP - 20, 12, l * 0.6 + 20, 6);
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  ell(x - 3, TOP + l * 0.5, 2, l * 0.2);
}
function honeyString(it, x) {
  const y0 = TOP - 4,
    L = it.len + Math.sin(T * 0.015 + it.ph) * 12;
  ctx.fillStyle = PAL.vine[0];
  ctx.beginPath();
  ctx.moveTo(x - 10, y0);
  ctx.quadraticCurveTo(x - 2, y0 + L * 0.3, x - 2.5, y0 + L);
  ctx.lineTo(x + 2.5, y0 + L);
  ctx.quadraticCurveTo(x + 2, y0 + L * 0.3, x + 10, y0);
  ctx.fill();
  ell(x, y0 + L, 7, 10);
  ctx.fillStyle = PAL.vine[1];
  ell(x - 2, y0 + L, 3, 5);
}

/* ---------- The Dragon's Lair ---------- */
function embers() {
  // a dragon flying far away, in front of the glow
  const x = drift(0, 460, 0.04, -T * 0.5),
    y = 120 + Math.sin(T * 0.02) * 22,
    f = Math.sin(T * 0.09) * 26;
  ctx.fillStyle = '#1c060c';
  ctx.beginPath();
  ctx.moveTo(x - 60, y - 8); // its head
  ctx.lineTo(x - 42, y - 16);
  ctx.quadraticCurveTo(x - 24, y - 4, x - 12, y - 7);
  ctx.lineTo(x - 2, y - 46 - f); // one wing
  ctx.quadraticCurveTo(x + 18, y - 36 - f, x + 46, y - 34 - f * 0.8);
  ctx.quadraticCurveTo(x + 26, y - 18, x + 20, y - 4);
  ctx.quadraticCurveTo(x + 48, y + 2, x + 80, y - 10); // its tail
  ctx.quadraticCurveTo(x + 46, y + 16, x + 8, y + 12);
  ctx.quadraticCurveTo(x - 26, y + 12, x - 44, y - 4);
  ctx.fill();
  for (let i = 0; i < 26; i++) {
    const up = (T * (0.5 + hh(i)) + hh(i + 30) * 460) % (450 - TOP),
      ey = 440 - up;
    ctx.fillStyle = i % 3 ? 'rgba(255,150,60,.8)' : 'rgba(255,220,120,.9)';
    circle(drift(i, 60, 0.15) + Math.sin(ey * 0.03 + i) * 12, ey, 1.2 + hh(i + 60) * 2);
  }
}
function spire(x, top, w, base) {
  ctx.beginPath();
  ctx.moveTo(x - w, base);
  ctx.quadraticCurveTo(x - w * 0.35, (top + base) / 2, x + w * 0.1, top);
  ctx.quadraticCurveTo(x + w * 0.3, (top + base) / 2, x + w, base);
  ctx.fill();
}
function rockSpike(it, x) {
  ctx.fillStyle = PAL.tB;
  spire(x, it.top + 20, it.w * 3.4, 410);
  spire(x + 34, it.top + 90, it.w * 2.4, 410);
}
/** Pointed black rocks with glowing cracks, and a nest of dragon eggs. */
function dragonRock(it, x) {
  const c = PAL.tC;
  if (TC.indexOf(it) === 2) {
    for (const [dx, s, col] of [
      [-44, 0.85, '#3a7a5a'],
      [42, 0.9, '#7a4a9a'],
      [0, 1.1, '#c2452e'],
    ]) {
      ctx.fillStyle = c[3];
      ell(x + dx, 406, 30 * s, 40 * s);
      ctx.fillStyle = col;
      ell(x + dx, 406, 26 * s, 36 * s);
      ctx.fillStyle = 'rgba(255,235,200,.35)';
      for (const [sx, sy] of [
        [-9, -16],
        [7, -6],
        [-5, 6],
        [10, -22],
      ])
        ell(x + dx + sx * s, 406 + sy * s, 4.5 * s, 5.5 * s);
    }
    ctx.strokeStyle = '#5a3a28';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      ctx.moveTo(x - 86 + i * 24, 438);
      ctx.lineTo(x - 56 + i * 24, 424 + (i % 2) * 12);
    }
    ctx.stroke();
    return;
  }
  ctx.fillStyle = c[0];
  spire(x + 46, it.top + 130, 44, 446);
  ctx.fillStyle = c[1];
  spire(x, it.top + 20, 62, 446);
  ctx.fillStyle = c[2];
  ctx.beginPath();
  ctx.moveTo(x + 6, it.top + 20);
  ctx.quadraticCurveTo(x - 12, (it.top + 466) / 2, x - 40, 446);
  ctx.lineTo(x - 20, 446);
  ctx.quadraticCurveTo(x - 4, (it.top + 466) / 2, x + 6, it.top + 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,130,50,.75)'; // lava in the cracks
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 8, it.top + 150);
  ctx.lineTo(x - 2, it.top + 185);
  ctx.lineTo(x + 12, it.top + 210);
  ctx.lineTo(x + 2, it.top + 250);
  ctx.stroke();
}
function stalactite(it, x) {
  ctx.fillStyle = PAL.can[0];
  ctx.beginPath();
  ctx.moveTo(x - 6, TOP - 6);
  ctx.lineTo(x + 18, TOP + it.r * 1.5);
  ctx.lineTo(x + 40, TOP - 6);
  ctx.fill();
  ctx.fillStyle = PAL.can[1];
  ctx.beginPath();
  ctx.moveTo(x - 28, TOP - 6);
  ctx.lineTo(x, TOP + it.r * 1.15);
  ctx.lineTo(x + 28, TOP - 6);
  ctx.fill();
}
function chain(it, x) {
  ctx.strokeStyle = PAL.vine[0];
  ctx.lineWidth = 4;
  const sw = Math.sin(T * 0.015 + it.ph) * 5;
  for (let y = 0; y < it.len; y += 15) {
    ctx.beginPath();
    ctx.ellipse(x + (sw * y) / it.len, TOP + y, (y / 15) % 2 ? 2 : 6, 9, 0, 0, 6.2832);
    ctx.stroke();
  }
}

/* ---------- Ninja City (World 2) ---------- */
const NEON = ['#ff4fb8', '#3fe8f0', '#ffe14a'];
function citySky() {
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 50; i++) {
    const x = (((hh(i) * 1500 - cam * 0.02) % (viewW + 20)) + viewW + 20) % (viewW + 20);
    ctx.globalAlpha = 0.4 + 0.5 * hh(i + 200);
    circle(x, TOP + hh(i + 90) * (300 - TOP), 0.8 + hh(i + 40) * 1.3);
  }
  ctx.globalAlpha = 1;
  const mx = viewW * 0.7 - cam * 0.01,
    my = 150;
  ctx.fillStyle = '#fff2c8';
  circle(mx, my, 62);
  ctx.fillStyle = '#f0dca0'; // flat craters
  circle(mx - 20, my - 14, 12);
  circle(mx + 22, my + 10, 16);
  circle(mx - 8, my + 30, 7);
}
/** Far towers: dark shapes with a roof point and lit windows. */
function cityFar() {
  ctx.fillStyle = '#231a52';
  for (let i = 0; i < 9; i++) {
    const x = drift(i, 150, 0.08),
      w = 54 + hh(i + 5) * 40,
      h = 70 + hh(i + 9) * 90;
    ctx.fillRect(x - w / 2, 330 - h, w, h + 40);
    if (i % 3 === 0) {
      ctx.beginPath(); // a pagoda roof
      ctx.moveTo(x - w / 2 - 12, 330 - h);
      ctx.lineTo(x + w / 2 + 12, 330 - h);
      ctx.lineTo(x, 330 - h - 26);
      ctx.fill();
    } else ctx.fillRect(x - 2, 330 - h - 22, 4, 22);
  }
  ctx.fillStyle = '#ffd35a';
  for (let i = 0; i < 9; i++) {
    const x = drift(i, 150, 0.08),
      w = 54 + hh(i + 5) * 40,
      h = 70 + hh(i + 9) * 90;
    for (let k = 0; k < 6; k++)
      if (hh(i * 7 + k) > 0.45)
        ctx.fillRect(x - w / 2 + 8 + (k % 2) * (w / 2 - 6), 330 - h + 14 + Math.floor(k / 2) * 26, 8, 10);
  }
}
/** A neon sign made of flat shapes, no letters: 0 fish, 1 star, 2 snake, 3 lantern. */
function neon(x, y, kind, c) {
  ctx.fillStyle = '#0d0922';
  rr(x - 24, y - 24, 48, 48, 9);
  ctx.fillStyle = c;
  if (kind === 0) {
    ell(x - 3, y, 13, 8);
    ctx.beginPath();
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x + 19, y - 9);
    ctx.lineTo(x + 19, y + 9);
    ctx.fill();
    ctx.fillStyle = '#0d0922';
    circle(x - 9, y - 2, 2);
  } else if (kind === 1) star5(x, y + 1, 17);
  else if (kind === 2) {
    ctx.strokeStyle = c;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 15, y + 10);
    ctx.bezierCurveTo(x - 12, y - 14, x - 2, y + 16, x + 4, y - 2);
    ctx.quadraticCurveTo(x + 8, y - 12, x + 15, y - 8);
    ctx.stroke();
    ctx.lineCap = 'butt';
  } else {
    ell(x, y, 11, 14);
    ctx.fillRect(x - 5, y - 19, 10, 5);
    ctx.fillRect(x - 5, y + 14, 10, 5);
  }
}
/** A tall building with lit windows and, on some, a neon sign. */
function cityTower(it, x) {
  const w = 70 + it.w * 3,
    top = it.top + 30,
    s = Math.floor(hh(it.x) * 4);
  ctx.fillStyle = PAL.tC[2];
  ctx.fillRect(x - w / 2, top, w, 480 - top);
  ctx.fillStyle = PAL.tC[1];
  ctx.fillRect(x - w / 2 - 6, top - 8, w + 12, 10);
  ctx.fillStyle = PAL.tC[3];
  ctx.fillRect(x + w / 2 - 14, top, 14, 480 - top);
  for (let k = 0; k < 8; k++) {
    ctx.fillStyle = hh(it.x + k) > 0.4 ? '#ffd35a' : '#3a2e6a';
    ctx.fillRect(x - w / 2 + 9 + (k % 2) * (w / 2 - 8), top + 24 + Math.floor(k / 2) * 38 + (s % 2) * 60, 14, 16);
  }
  neon(x, top + 20 + (s % 2) * 8, s, NEON[s % 3]);
}
/** Paper lanterns hanging on a string, swaying a little. */
function cityLanterns(it, x) {
  const sag = 18 + it.w * 0.4,
    span = 150;
  ctx.strokeStyle = '#0d0922';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - span, it.top + 40);
  ctx.quadraticCurveTo(x, it.top + 40 + sag * 2, x + span, it.top + 40);
  ctx.stroke();
  for (let k = 0; k < 5; k++) {
    const t = (k + 0.5) / 5,
      lx = x - span + t * span * 2,
      ly = it.top + 40 + sag * 4 * t * (1 - t) + 2 + Math.sin(T * 0.03 + k + it.x) * 2;
    ctx.fillStyle = k % 2 ? '#ff4f6a' : '#ffb03a';
    ell(lx, ly + 14, 11, 14);
    ctx.fillStyle = '#ffe9a0';
    ell(lx - 3, ly + 10, 3, 6);
    ctx.fillStyle = '#3a1020';
    ctx.fillRect(lx - 5, ly - 1, 10, 3);
    ctx.fillRect(lx - 5, ly + 27, 10, 3);
  }
  ctx.fillStyle = PAL.hC; // a roof corner with up-curled ends under the lantern string
  ctx.beginPath();
  ctx.moveTo(x - 60, 432);
  ctx.lineTo(x + 60, 432);
  ctx.quadraticCurveTo(x + 50, 416, x + 66, 410);
  ctx.quadraticCurveTo(x, 424, x - 66, 410);
  ctx.quadraticCurveTo(x - 50, 416, x - 60, 432);
  ctx.fill();
}
/** The gap between two rooftops: dark, with the far lights of the city twinkling at the bottom. */
function cityGap(a, b) {
  if (PAL.world === 'sewer') return sewerGap(a, b);
  if (PAL.world === 'moon') return skyGap(a, b);
  if (PAL.world === 'robot') return machineGap(a, b, '#0a1624', '#3c5a74', '#ffd23a');
  if (PAL.world === 'clock') return machineGap(a, b, '#0a0a18', '#7a5a2a', '#e8b84a');
  if (PAL.world === 'gong') return templeGap(a, b);
  if (PAL.world === 'haunt') return mistGap(a, b);
  ctx.fillStyle = '#07041a';
  ctx.fillRect(a - 4, GY - 6, b - a + 8, WH - GY + 60);
  ctx.fillStyle = '#150f33'; // far rooftops
  for (let x = Math.floor(a / 40) * 40; x < b + 40; x += 40) {
    const h = 14 + hh(x * 0.1) * 26;
    ctx.fillRect(x, WH + 10 - h, 34, h + 30);
  }
  for (let x = Math.floor(a / 26) * 26; x < b + 26; x += 26) {
    const r = hh(x * 0.3);
    ctx.fillStyle = r > 0.66 ? '#ffd35a' : r > 0.33 ? '#ff7ac8' : '#5ae8f0';
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 0.03 + x);
    circle(x + 8, WH - 8 - hh(x) * 24, 2.2);
  }
  ctx.globalAlpha = 1;
}

/* ---------- Ninja City, Levels 32 to 35 ---------- */
/** Lantern Street: a small moon, stars, and long strings of paper lanterns across the sky. */
function festivalSky() {
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 25; i++) {
    ctx.globalAlpha = 0.3 + 0.4 * hh(i + 200);
    circle(drift(i, 60, 0.02), TOP + hh(i + 90) * (260 - TOP), 1 + hh(i + 40));
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffe9b0';
  circle(viewW * 0.8 - cam * 0.01, 120, 36);
  for (let i = 0; i < 3; i++) {
    const x0 = drift(i, 360, 0.04),
      y0 = TOP + 50 + i * 38;
    ctx.strokeStyle = '#1a0a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x0 + 170, y0 + 44, x0 + 340, y0);
    ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const t = (k + 0.5) / 6,
        lx = x0 + t * 340,
        ly = y0 + 44 * 2 * t * (1 - t) + 3 + Math.sin(T * 0.03 + k + i) * 1.5;
      ctx.fillStyle = (k + i) % 2 ? '#ff4f3a' : '#ffb03a';
      ell(lx, ly + 10, 8, 10);
      ctx.fillStyle = '#ffe9a0';
      ell(lx - 2, ly + 7, 2, 4);
    }
  }
}
/** The Sewers: a dark ceiling with fat pipes along it, drain lights glowing green, and slow drips. */
function sewerSky() {
  ctx.fillStyle = PAL.tC[2];
  ctx.fillRect(0, TOP, viewW, 22);
  for (let i = 0; i < 4; i++) {
    const y = TOP + 50 + i * 55;
    ctx.fillStyle = i % 2 ? PAL.tC[1] : PAL.tC[2];
    ctx.fillRect(0, y, viewW, 20);
    ctx.fillStyle = PAL.tC[3];
    ctx.fillRect(0, y + 14, viewW, 6);
    ctx.fillStyle = PAL.lip[1];
    for (let k = 0; k < 8; k++) ctx.fillRect(drift(k + i * 9, 150, 0.03 + i * 0.01) - 5, y - 3, 10, 26);
  }
  for (let i = 0; i < 5; i++) {
    const x = drift(i, 230, 0.05);
    ctx.fillStyle = 'rgba(122, 255, 192, 0.18)';
    circle(x, 200 + hh(i) * 80, 34);
    ctx.fillStyle = '#7affc0';
    circle(x, 200 + hh(i) * 80, 9);
    const f = ((T * 0.02 + i * 0.37) % 1) * 90;
    circle(x + 30, TOP + 20 + f * 2, 2.5);
  }
}
/** Far brick tunnel arches. */
function sewerArches() {
  ctx.fillStyle = PAL.tB;
  for (let i = 0; i < 7; i++) {
    const x = drift(i, 190, 0.08);
    ctx.fillRect(x - 50, 250, 100, 200);
    ctx.fillStyle = PAL.tC[3];
    ctx.beginPath();
    ctx.arc(x, 330, 36, Math.PI, 0);
    ctx.lineTo(x + 36, 450);
    ctx.lineTo(x - 36, 450);
    ctx.fill();
    ctx.fillStyle = PAL.tB;
  }
}
/** A tall vertical pipe with rings round it and a puddle of drips. */
function sewerPipe(it, x) {
  const w = 26 + it.w * 0.6,
    top = it.top + 20;
  ctx.fillStyle = PAL.tC[3];
  ctx.fillRect(x - w / 2 - 3, top, w + 6, 480 - top);
  ctx.fillStyle = PAL.tC[2];
  ctx.fillRect(x - w / 2, top, w, 480 - top);
  ctx.fillStyle = PAL.hA;
  ctx.fillRect(x - w / 2, top, 6, 480 - top);
  ctx.fillStyle = PAL.tC[1];
  for (let y = top + 24; y < 440; y += 70) ctx.fillRect(x - w / 2 - 6, y, w + 12, 12);
  ctx.fillStyle = '#7ad048';
  const f = ((T * 0.015 + hh(it.x)) % 1) * (440 - top - 40);
  circle(x + w / 2 - 6, top + 30 + f, 3);
}
/** A round valve on a short pipe, with a green lamp. */
function sewerValve(it, x) {
  const y = it.top + 60;
  ctx.fillStyle = '#0a201c';
  ctx.fillRect(x - 5, y, 10, 440 - y);
  ctx.fillStyle = PAL.log[1];
  circle(x, y, 22);
  ctx.fillStyle = PAL.log[0];
  circle(x, y, 17);
  ctx.fillStyle = PAL.tC[3];
  ctx.fillRect(x - 15, y - 3, 30, 6);
  ctx.fillRect(x - 3, y - 15, 6, 30);
  ctx.fillStyle = '#7affc0';
  circle(x + 30, y - 24, 4);
}
/** The sewer gap: a drain with green sludge and a few bubbles. */
function sewerGap(a, b) {
  ctx.fillStyle = '#04100e';
  ctx.fillRect(a - 4, GY - 6, b - a + 8, WH - GY + 60);
  ctx.fillStyle = '#2f8a3a';
  ctx.fillRect(a - 4, GY + 34, b - a + 8, WH - GY);
  ctx.fillStyle = '#7ad048';
  ctx.fillRect(a - 4, GY + 34, b - a + 8, 6);
  ctx.fillStyle = '#b8f070';
  for (let x = Math.floor(a / 34) * 34; x < b + 34; x += 34) {
    const f = (T * 0.02 + hh(x)) % 1;
    circle(x + 10, GY + 62 - f * 22, 2 + hh(x + 3) * 3);
  }
}
/** Smoky Rooftops: a dim moon behind slow columns of smoke. */
function smokeSky() {
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 18; i++) {
    ctx.globalAlpha = 0.25 + 0.3 * hh(i + 200);
    circle(drift(i, 80, 0.02), TOP + hh(i + 90) * (220 - TOP), 1 + hh(i + 40));
  }
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = '#d8d0e8';
  circle(viewW * 0.25 - cam * 0.01, 130, 42);
  ctx.fillStyle = '#6e6a80';
  for (let i = 0; i < 4; i++) {
    const x = drift(i, 300, 0.05);
    for (let k = 0; k < 6; k++) {
      const f = (T / 400 + k / 6 + hh(i)) % 1;
      ctx.globalAlpha = 0.5 * (1 - f);
      circle(x + Math.sin(f * 5 + i) * 18, 330 - f * 260, 14 + f * 26);
    }
  }
  ctx.globalAlpha = 1;
}
/** Far rooftops, each with a chimney. */
function smokeRoofs() {
  ctx.fillStyle = '#25223a';
  for (let i = 0; i < 9; i++) {
    const x = drift(i, 150, 0.08),
      w = 60 + hh(i + 5) * 40,
      h = 50 + hh(i + 9) * 70;
    ctx.fillRect(x - w / 2, 330 - h, w, h + 40);
    ctx.fillRect(x + w / 4, 330 - h - 24, 12, 26);
    ctx.fillRect(x + w / 4 - 3, 330 - h - 28, 18, 6);
  }
}
/** A building with a brick chimney on top, puffing smoke. */
function smokeStack(it, x) {
  const w = 70 + it.w * 3,
    top = it.top + 40;
  ctx.fillStyle = PAL.tC[2];
  ctx.fillRect(x - w / 2, top, w, 480 - top);
  ctx.fillStyle = PAL.tC[3];
  ctx.fillRect(x + w / 2 - 14, top, 14, 480 - top);
  ctx.fillStyle = PAL.tC[1];
  ctx.fillRect(x - w / 2 - 6, top - 8, w + 12, 10);
  ctx.fillStyle = '#4a3040'; // the chimney
  ctx.fillRect(x - 10, top - 52, 22, 46);
  ctx.fillStyle = '#2a1a2a';
  ctx.fillRect(x - 14, top - 58, 30, 8);
  for (let k = 0; k < 4; k++) {
    ctx.fillStyle = hh(it.x + k) > 0.45 ? '#ffc27a' : '#2a2840';
    ctx.fillRect(x - w / 2 + 10 + (k % 2) * (w / 2 - 8), top + 24 + Math.floor(k / 2) * 36, 14, 16);
  }
  chimneyPuffs(it, x, top - 58);
}
/** Round puffs of smoke rising from a point and spreading out. */
function chimneyPuffs(it, x, y = it.top + 40) {
  ctx.fillStyle = '#8a86a0';
  for (let k = 0; k < 4; k++) {
    const f = (T / 160 + k / 4 + hh(it.x)) % 1;
    ctx.globalAlpha = 0.6 * (1 - f);
    circle(x + 2 + Math.sin(f * 4 + it.x) * 10, y - f * 90, 8 + f * 16);
  }
  ctx.globalAlpha = 1;
}
/** Moon Tower: a huge full moon and lots of stars. */
function moonSky() {
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 60; i++) {
    ctx.globalAlpha = 0.4 + 0.5 * hh(i + 200);
    circle(drift(i, 50, 0.02), TOP + hh(i + 90) * (360 - TOP), 0.8 + hh(i + 40) * 1.5);
  }
  ctx.globalAlpha = 1;
  const mx = viewW * 0.62 - cam * 0.008,
    my = 190;
  ctx.fillStyle = 'rgba(210, 225, 255, 0.18)';
  circle(mx, my, 150);
  ctx.fillStyle = '#e6eeff';
  circle(mx, my, 118);
  ctx.fillStyle = '#c0d0ee';
  circle(mx - 40, my - 30, 22);
  circle(mx + 44, my + 20, 28);
  circle(mx - 12, my + 62, 13);
  circle(mx + 20, my - 60, 10);
}
/** Far tower spires with a little light at the top. */
function moonSpires() {
  ctx.fillStyle = '#10215a';
  for (let i = 0; i < 8; i++) {
    const x = drift(i, 170, 0.08),
      w = 30 + hh(i + 5) * 24,
      h = 90 + hh(i + 9) * 120;
    ctx.fillRect(x - w / 2, 340 - h, w, h + 40);
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 5, 340 - h);
    ctx.lineTo(x + w / 2 + 5, 340 - h);
    ctx.lineTo(x, 340 - h - 40);
    ctx.fill();
  }
  ctx.fillStyle = '#e8f0ff';
  for (let i = 0; i < 8; i++) if (i % 2) circle(drift(i, 170, 0.08), 340 - (90 + hh(i + 9) * 120) - 44, 2.5);
}
/** A pole with a silver banner and a moon on it. */
function moonBanner(it, x) {
  const y = it.top + 30;
  ctx.fillStyle = '#060e2a';
  ctx.fillRect(x - 3, y, 6, 440 - y);
  const sway = Math.sin(T * 0.03 + it.x) * 4;
  ctx.fillStyle = '#9ab4e0';
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 4);
  ctx.lineTo(x + 46 + sway, y + 10);
  ctx.lineTo(x + 40 + sway, y + 58);
  ctx.lineTo(x + 3, y + 54);
  ctx.fill();
  ctx.fillStyle = '#e8f0ff';
  circle(x + 22 + sway / 2, y + 32, 9);
  ctx.fillStyle = '#9ab4e0';
  circle(x + 26 + sway / 2, y + 30, 8);
}
/** The Moon Tower's gap is open sky: deep blue, stars and a drifting cloud, no rooftops. */
function skyGap(a, b) {
  ctx.fillStyle = '#0a1a50';
  ctx.fillRect(a - 4, GY - 6, b - a + 8, WH - GY + 60);
  ctx.fillStyle = '#ffffff';
  for (let x = Math.floor(a / 30) * 30; x < b + 30; x += 30) {
    ctx.globalAlpha = 0.4 + 0.4 * Math.sin(T * 0.03 + x);
    circle(x + 8, GY + 10 + hh(x) * 90, 1.6);
  }
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#6a86c8';
  for (let x = Math.floor(a / 120) * 120; x < b + 120; x += 120) ell(x + 40, WH - 30 - hh(x) * 30, 50, 10);
  ctx.globalAlpha = 1;
}

/* The Snake Nest: under the city, a huge burrow. Holes in the roof let the city's light down, tunnels with eyes in
   them run off into the earth, and there are eggs everywhere. Background eggs are dim so they don't look like things
   to pick up. */
function nestEgg(x, y, r, tilt, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.74, r, tilt, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,245,220,.22)';
  ell(x - r * 0.22, y - r * 0.38, r * 0.2, r * 0.32);
  ctx.fillStyle = 'rgba(60,20,30,.35)';
  ell(x + r * 0.2, y + r * 0.25, r * 0.13, r * 0.1);
  ell(x - r * 0.25, y + r * 0.4, r * 0.09, r * 0.07);
}
function nestSky() {
  // two ragged holes far up, with a shaft of light and the city's neon colours
  for (let i = 0; i < 2; i++) {
    const x = drift(i, 520, 0.04),
      y = TOP + 40 + i * 24;
    ctx.fillStyle = 'rgba(150,190,255,.07)';
    ctx.beginPath();
    ctx.moveTo(x - 30, y);
    ctx.lineTo(x + 30, y);
    ctx.lineTo(x + 110, 380);
    ctx.lineTo(x - 70, 380);
    ctx.fill();
    ctx.fillStyle = '#0c0608';
    ell(x, y, 52, 22);
    ctx.fillStyle = '#31406e';
    ell(x, y, 36, 14);
    ctx.fillStyle = NEON[i];
    circle(x - 14 + i * 20, y - 2, 3);
    circle(x + 12, y + 4, 2);
  }
}
/** Round tunnel mouths in the far wall, with a ring of packed earth, and now and then eyes looking out. */
function nestTunnels() {
  for (let i = 0; i < 6; i++) {
    const x = drift(i, 230, 0.1),
      r = 38 + hh(i + 3) * 26,
      y = 250 + hh(i + 11) * 80;
    ctx.fillStyle = '#5a3830';
    ell(x, y, r + 12, r + 8);
    ctx.fillStyle = '#44282a';
    ell(x, y + 2, r + 3, r);
    ctx.fillStyle = '#140a0e';
    ell(x + 3, y + 6, r - 9, r - 11);
    if (i % 2 === 0 && (T + i * 97) % 260 > 40) {
      ctx.fillStyle = '#c9b23a';
      ell(x - 6, y + 2, 4, 2.6);
      ell(x + 12, y + 2, 4, 2.6);
    }
  }
}
/** A pillar of earth with a burrow in it and eggs tucked into hollows. */
function nestPillar(it, x) {
  const w = it.w * 2.4,
    top = it.top - 10;
  ctx.fillStyle = PAL.tB;
  ctx.beginPath();
  ctx.moveTo(x - w * 1.3, 420);
  ctx.quadraticCurveTo(x - w * 0.3, 300, x - w * 0.6, top);
  ctx.quadraticCurveTo(x, top - 26, x + w * 0.6, top);
  ctx.quadraticCurveTo(x + w * 0.3, 300, x + w * 1.3, 420);
  ctx.fill();
  const hy = top + 50 + hh(it.x) * 60;
  ctx.fillStyle = '#12090c';
  ell(x, hy, w * 0.42, w * 0.34);
  nestEgg(x - 6, hy + 2, 9, -0.25, '#8d7a66');
  nestEgg(x + 7, hy + 3, 8, 0.3, '#9a8670');
}
/** A big nest of sticks on the near ledge, heaped with eggs; some rock as if something is moving inside. */
function nestHeap(it, x) {
  const y = 408 + hh(it.x) * 16,
    rock = hh(it.x + 2) > 0.5 && (T + it.x * 3) % 200 < 40 ? Math.sin(T * 0.6) * 0.18 : 0;
  ctx.fillStyle = PAL.tC[0];
  ell(x, y + 40, 92, 36);
  nestEgg(x - 34, y - 16, 24, -0.3, '#76665a');
  nestEgg(x + 34, y - 18, 26, 0.25 + rock, '#857361');
  nestEgg(x + 2, y - 28, 34, rock * 0.5, '#93816c');
  nestEgg(x - 56, y - 2, 16, -0.6, '#6a5a4e');
  nestEgg(x + 60, y, 15, 0.6, '#6a5a4e');
  ctx.fillStyle = '#4a2e1c';
  ell(x, y + 6, 70, 17);
  ctx.strokeStyle = '#6e4a2a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 9; i++) {
    const sx = x - 68 + i * 15;
    ctx.moveTo(sx, y + 2 + hh(i + it.x) * 14);
    ctx.lineTo(sx + 22, y + 16 - hh(i + it.x + 5) * 20);
  }
  ctx.stroke();
}
/** The burrow's roof: lumps of earth with root tips. */
function nestRoof(it, x) {
  ctx.fillStyle = '#1a0d12';
  circle(x + 18, TOP + it.r * 0.1, it.r * 0.7);
  ctx.fillStyle = '#2b171c';
  circle(x, TOP - 14, it.r * 0.9);
  ctx.beginPath();
  ctx.moveTo(x - 8, TOP);
  ctx.lineTo(x + 2, TOP + it.r * 1.25);
  ctx.lineTo(x + 10, TOP);
  ctx.fill();
}
/** A root hanging from the roof; every other one carries a shed snake skin. */
function nestRoot(it, x) {
  const sw = Math.sin(T * 0.015 + it.ph) * 4,
    y0 = TOP - 4,
    L = it.len * 0.8;
  ctx.strokeStyle = '#5a3f2a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.quadraticCurveTo(x - 14, y0 + L * 0.5, x + sw, y0 + L);
  ctx.moveTo(x - 7, y0 + L * 0.45);
  ctx.lineTo(x + 8, y0 + L * 0.65);
  ctx.stroke();
  if (it.n % 2) {
    ctx.strokeStyle = 'rgba(220,210,180,.45)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x + sw, y0 + L);
    ctx.bezierCurveTo(x + sw + 16, y0 + L + 16, x + sw - 14, y0 + L + 30, x + sw + 4, y0 + L + 46);
    ctx.stroke();
  }
}
/** The ground under your feet, cut open: tunnels, with clutches of eggs in them. */
function nestGround(s, a, b) {
  for (let x = Math.floor((a - 80) / 150) * 150; x < b + 80; x += 150) {
    const cx = x + 40 + hh(x) * 60,
      cy = GY + 52 + hh(x + 3) * 34;
    if (cx - 46 < s[0] || cx + 46 > s[1]) continue;
    ctx.fillStyle = '#5c3b2c';
    ell(cx, cy, 46, 23);
    ctx.fillStyle = '#160b0c';
    ell(cx, cy + 2, 39, 18);
    nestEgg(cx - 16, cy + 6, 11, -0.35, '#cdb996');
    nestEgg(cx + 15, cy + 7, 10, 0.3, '#bfa886');
    nestEgg(cx, cy + 3, 13, 0.05, '#e0cfa8');
  }
}

/* The Fire Nest: an old nest burnt out inside hot rock. Charred sticks, cracked eggs, ash and smoke. Everything is
   dark and dull so the Fire Snakes, their fireballs and the burst rings stand out: no flames and nothing bright. */
/** A burnt egg broken open at the top, with the last of an ember deep inside. */
function charEgg(x, y, r, tilt, c) {
  nestEgg(x, y, r, tilt, c);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#0e080a';
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, -r * 0.62);
  ctx.quadraticCurveTo(0, -r * 1.12, r * 0.55, -r * 0.62);
  ctx.lineTo(r * 0.3, -r * 0.32);
  ctx.lineTo(r * 0.1, -r * 0.56);
  ctx.lineTo(-r * 0.12, -r * 0.22);
  ctx.lineTo(-r * 0.34, -r * 0.52);
  ctx.fill();
  ctx.fillStyle = '#702420';
  ell(0, -r * 0.61, r * 0.3, r * 0.14);
  ctx.strokeStyle = '#8c3428'; // a crack running down from the hole
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-r * 0.12, -r * 0.22);
  ctx.lineTo(r * 0.06, r * 0.05);
  ctx.lineTo(-r * 0.08, r * 0.32);
  ctx.stroke();
  ctx.restore();
}
/** Smoke rising from two vents in the rock far above, and a few flakes of ash drifting down. */
function fireNestSky() {
  for (let i = 0; i < 2; i++) {
    const x = drift(i, 520, 0.04),
      y = TOP + 44 + i * 30;
    const sw = Math.sin(T * 0.012 + i * 3) * 22;
    ctx.strokeStyle = 'rgba(150,125,150,.06)';
    ctx.lineCap = 'round';
    for (const lw of [64, 38, 16]) {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x - 20, 360);
      ctx.bezierCurveTo(x + 60 + sw, 270, x - 60 - sw, 180, x, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#08060a';
    ell(x, y, 54, 20);
  }
  ctx.fillStyle = 'rgba(190,175,185,.35)';
  for (let i = 0; i < 12; i++) {
    const down = (T * (0.25 + hh(i) * 0.3) + hh(i + 30) * 600) % (430 - TOP);
    ell(drift(i, 110, 0.15) + Math.sin(down * 0.03 + i) * 14, TOP + down, 2.6, 1.6);
  }
}
/** The far wall: flat-topped columns of black rock, with dull red seams where it's still hot. */
function fireNestRocks() {
  for (let i = 0; i < 6; i++) {
    const x = drift(i, 230, 0.1),
      top = 215 + hh(i + 7) * 75;
    for (const [dx, dy, c] of [
      [-44, 46, '#25161f'],
      [36, 70, '#25161f'],
      [0, 0, '#361f2a'],
    ]) {
      const y = top + dy;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(x + dx - 26, 400);
      ctx.lineTo(x + dx - 26, y);
      ctx.lineTo(x + dx - 12, y - 10);
      ctx.lineTo(x + dx + 16, y - 10);
      ctx.lineTo(x + dx + 26, y);
      ctx.lineTo(x + dx + 26, 400);
      ctx.fill();
    }
    ctx.strokeStyle = '#672830';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 8, top + 8);
    ctx.lineTo(x + 5, top + 34);
    ctx.lineTo(x - 6, top + 54);
    ctx.lineTo(x + 4, top + 86);
    ctx.stroke();
  }
}
/** A broken stump of hot rock. Every other one still has a burnt nest on top, with half a shell in it. */
function fireNestPillar(it, x) {
  const w = it.w * 2.2,
    top = it.top + 40,
    nest = hh(it.x) > 0.5;
  ctx.fillStyle = PAL.tB;
  ctx.beginPath();
  ctx.moveTo(x - w * 1.4, 420);
  ctx.lineTo(x - w * 0.7, top + 70);
  ctx.lineTo(x - w, top);
  ctx.lineTo(x - w * 0.4, top + 10);
  ctx.lineTo(x, top - 4);
  ctx.lineTo(x + w * 0.5, top + 12);
  ctx.lineTo(x + w, top - 8);
  ctx.lineTo(x + w * 0.6, top + 90);
  ctx.lineTo(x + w * 1.3, 420);
  ctx.fill();
  if (!nest) return;
  charEgg(x - 2, top - 4, 12, -0.3, '#4a3b43');
  ctx.fillStyle = '#140e12';
  ell(x, top + 7, w * 0.85, 7);
  ctx.strokeStyle = '#47363e';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const sx = x - w * 0.8 + i * w * 0.3;
    ctx.moveTo(sx, top + 5 + (i % 2) * 5);
    ctx.lineTo(sx + w * 0.45, top + 10 - (i % 2) * 5);
  }
  ctx.stroke();
}
/** A big burnt nest on the near ledge: a heap of ash, broken eggs and black sticks, some with a thread of smoke. */
function burntNest(it, x) {
  const y = 408 + hh(it.x) * 16;
  ctx.fillStyle = PAL.tC[2];
  ell(x, y + 40, 92, 36);
  charEgg(x - 34, y - 16, 23, -0.35, '#4a3c42');
  charEgg(x + 33, y - 17, 25, 0.3, '#52434a');
  charEgg(x + 1, y - 26, 31, 0.05, '#5d4d55');
  ctx.fillStyle = '#181014';
  ell(x, y + 6, 70, 16);
  ctx.lineCap = 'round';
  for (const [c, lw, dy] of [
    ['#181014', 5, 0],
    ['#5c4a52', 1.5, -2], // ash along the tops
  ]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const sx = x - 72 + i * 18;
      ctx.moveTo(sx, y - 2 + dy + hh(i + it.x) * 18);
      ctx.lineTo(sx + 26, y + 16 + dy - hh(i + it.x + 5) * 24);
    }
    ctx.stroke();
  }
  if (hh(it.x + 2) > 0.5) {
    const sw = Math.sin(T * 0.025 + it.x) * 12;
    ctx.strokeStyle = 'rgba(170,150,170,.11)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x + 14, y - 46);
    ctx.bezierCurveTo(x + 32 + sw, y - 80, x - 12 - sw, y - 105, x + 10 + sw, y - 146);
    ctx.stroke();
  }
}
/** The roof: rounded lumps of black rock crusted with ash. */
function ashRoof(it, x) {
  ctx.fillStyle = '#120c11';
  circle(x + 22, TOP + it.r * 0.15, it.r * 0.7);
  ctx.fillStyle = '#382a34';
  circle(x, TOP - 12, it.r * 0.95);
  ctx.fillStyle = '#20171e';
  circle(x, TOP - 18, it.r * 0.95);
}
/** A burnt root hanging from the roof, snapped off and grey at the ends. */
function burntRoot(it, x) {
  const sw = Math.sin(T * 0.015 + it.ph) * 3,
    y0 = TOP - 4,
    L = it.len * 0.7;
  ctx.strokeStyle = '#2d2026';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.lineTo(x - 9 + sw * 0.5, y0 + L * 0.55);
  ctx.lineTo(x + sw, y0 + L);
  ctx.moveTo(x - 9 + sw * 0.5, y0 + L * 0.55);
  ctx.lineTo(x - 21 + sw, y0 + L * 0.72);
  ctx.stroke();
  ctx.fillStyle = '#6d5f68';
  circle(x + sw, y0 + L, 3);
  circle(x - 21 + sw, y0 + L * 0.72, 2.5);
}
/** The ground cut open: hollows full of ash, with burnt eggs in them and an ember or two going out. */
function fireNestGround(s, a, b) {
  for (let x = Math.floor((a - 80) / 150) * 150; x < b + 80; x += 150) {
    const cx = x + 40 + hh(x) * 60,
      cy = GY + 52 + hh(x + 3) * 34;
    if (cx - 46 < s[0] || cx + 46 > s[1]) continue;
    ctx.fillStyle = '#4a3c43';
    ell(cx, cy, 46, 23);
    ctx.fillStyle = '#100a0d';
    ell(cx, cy + 2, 39, 18);
    charEgg(cx - 15, cy + 6, 11, -0.35, '#65565c');
    charEgg(cx + 11, cy + 5, 13, 0.25, '#756369');
    ctx.fillStyle = '#7c2a22';
    circle(cx + 30, cy + 10, 2.5);
    circle(cx - 31, cy + 5, 1.8);
  }
}

/* ---------- Ninja City, Levels 36 to 39 ---------- */
/** A cog seen face on, `teeth` teeth round it, turned by a, with a hole in the middle. */
function cog(x, y, r, teeth, a, c, hole) {
  ctx.fillStyle = c;
  ctx.beginPath();
  for (let i = 0; i < teeth * 4; i++) {
    const t = a + (i / (teeth * 4)) * 6.2832,
      R = i % 4 < 2 ? r : r * 0.82;
    ctx.lineTo(x + Math.cos(t) * R, y + Math.sin(t) * R);
  }
  ctx.fill();
  ctx.fillStyle = hole;
  circle(x, y, r * 0.32);
}
function nightStars(n, low) {
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = 0.25 + 0.4 * hh(i + 200);
    circle(drift(i, 60, 0.02), TOP + hh(i + 90) * (low - TOP), 0.8 + hh(i + 40));
  }
  ctx.globalAlpha = 1;
}
/** Yellow and dark hazard stripes in a strip from x0 to x1, h tall with its top at y. */
function hazard(x0, x1, y, h, yellow) {
  ctx.fillStyle = yellow;
  ctx.fillRect(x0, y, x1 - x0, h);
  ctx.fillStyle = '#0a1624';
  ctx.beginPath();
  for (let x = x0; x + 10 + h <= x1; x += 20) {
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + h, y);
    ctx.lineTo(x + h + 10, y);
    ctx.lineTo(x + 10, y + h);
  }
  ctx.fill();
}

/** Robo Toy Factory: big gears turning slowly high up. */
function factorySky() {
  nightStars(20, 220);
  for (let i = 0; i < 3; i++) {
    const x = drift(i, 270, 0.04),
      y = 130 + i * 40,
      a = T * 0.006 * (i % 2 ? -1 : 1);
    cog(x, y, 66 - i * 8, 12, a, '#28506a', '#12293c');
    cog(x + 78 - i * 8, y + 46, 34, 8, -a * 2, '#1e4058', '#12293c');
  }
}
/** The factory's far wall, and a conveyor carrying wind-up toys and toy robots past. */
function factoryFar() {
  for (let i = 0; i < 6; i++) {
    const x = drift(i, 200, 0.08),
      h = 60 + hh(i + 9) * 60;
    ctx.fillStyle = '#183449';
    ctx.beginPath(); // a saw-tooth roof
    ctx.moveTo(x - 60, 380);
    ctx.lineTo(x - 60, 330 - h);
    ctx.lineTo(x - 20, 300 - h);
    ctx.lineTo(x - 20, 330 - h);
    ctx.lineTo(x + 20, 300 - h);
    ctx.lineTo(x + 20, 330 - h);
    ctx.lineTo(x + 60, 330 - h);
    ctx.lineTo(x + 60, 380);
    ctx.fill();
    ctx.fillStyle = '#3f9aae';
    for (let k = 0; k < 3; k++) ctx.fillRect(x - 46 + k * 36, 346 - h, 18, 10);
  }
  for (let i = 0; i < 9; i++) toyOnBelt(drift(i, 100, 0.12, T * 0.35), 348, i % 3);
  ctx.fillStyle = '#0a1624';
  ctx.fillRect(0, 348, viewW + 1, 16);
  hazard(0, viewW + 1, 354, 6, '#b89a34');
  ctx.fillStyle = '#4e6e86';
  for (let i = 0; i < 9; i++) circle(drift(i, 90, 0.12, T * 0.35), 351, 2.5);
}
/** One toy standing on the belt at y: 0 a toy robot, 1 a wind-up ball with a key, 2 a stack of blocks. */
function toyOnBelt(x, y, kind) {
  if (kind === 0) {
    ctx.fillStyle = '#6a8aa0';
    rr(x - 9, y - 18, 18, 18, 3);
    rr(x - 7, y - 31, 14, 11, 3);
    ctx.fillRect(x - 1, y - 37, 2, 6);
    ctx.fillStyle = '#5ae0f0';
    circle(x - 3, y - 26, 2);
    circle(x + 3, y - 26, 2);
    circle(x, y - 38, 2.5);
  } else if (kind === 1) {
    ctx.fillStyle = '#8a5a70';
    circle(x, y - 11, 11);
    ctx.fillStyle = '#c8b060';
    const t = Math.abs(Math.cos(T * 0.08));
    ell(x + 14, y - 14, 2 + 4 * t, 5);
    ctx.fillRect(x + 9, y - 15, 5, 2);
    ctx.fillRect(x - 10, y - 13, 20, 3);
  } else {
    ctx.fillStyle = '#5a8a6a';
    rr(x - 10, y - 13, 20, 13, 2);
    ctx.fillStyle = '#b89a50';
    rr(x - 7, y - 25, 14, 12, 2);
  }
}
/** A robot arm reaching and working slowly, or on some spots a steel post with a cog on it. */
function robotArm(it, x) {
  const top = it.top + 50;
  ctx.fillStyle = PAL.tC[2];
  rr(x - 20, 380, 40, 70, 5);
  if (hh(it.x) > 0.55) {
    ctx.fillRect(x - 6, top, 12, 390 - top);
    cog(x, top, 30 + it.w, 10, T * 0.01, '#3a6078', PAL.tC[1]);
    return;
  }
  const sway = Math.sin(T * 0.02 + it.x),
    ex = x - 38 + sway * 8,
    ey = top + 30,
    hx = ex + 56 + sway * 14,
    hy = top - 16 - sway * 12;
  ctx.strokeStyle = '#3a6078';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(x, 386);
  ctx.lineTo(ex, ey);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); // the claw
  ctx.moveTo(hx + 14, hy - 8);
  ctx.quadraticCurveTo(hx + 2, hy - 14, hx, hy);
  ctx.quadraticCurveTo(hx + 4, hy + 14, hx + 16, hy + 10);
  ctx.stroke();
  ctx.fillStyle = '#b89a34';
  circle(x, 386, 9);
  circle(ex, ey, 9);
  circle(hx, hy, 7);
}
/** A crate with hazard paint and a big toy robot or a cog on it, and now and then a lamp hanging from above. */
function toyStand(it, x) {
  ctx.fillStyle = PAL.tC[1];
  rr(x - 34, 390, 68, 50, 4);
  hazard(x - 30, x + 30, 394, 7, '#a88c30');
  if (hh(it.x) > 0.5) {
    ctx.fillStyle = '#3e5e76';
    rr(x - 18, 354, 36, 36, 6);
    rr(x - 14, 328 + Math.sin(T * 0.03 + it.x) * 2, 28, 22, 6);
    ctx.fillStyle = '#5ac8d8';
    circle(x - 6, 339 + Math.sin(T * 0.03 + it.x) * 2, 3.5);
    circle(x + 6, 339 + Math.sin(T * 0.03 + it.x) * 2, 3.5);
    ctx.fillStyle = '#a88c30';
    circle(x, 372, 7);
  } else cog(x, 372, 24, 9, -T * 0.015, '#3e5e76', PAL.tC[1]);
}
/** The factory's and the clock tower's gaps: a deep pit with cogs turning in it and hazard paint on the edges. */
function machineGap(a, b, dark, metal, paint) {
  ctx.fillStyle = dark;
  ctx.fillRect(a - 4, GY - 6, b - a + 8, WH - GY + 60);
  for (let x = Math.floor(a / 66) * 66; x < b + 66; x += 66)
    cog(x + 20, WH - 12 - hh(x) * 20, 30, 9, T * 0.02 * (Math.round(x / 66) % 2 ? 1 : -1), metal, dark);
  ctx.fillStyle = paint;
  for (let k = 0; k < 3; k++) {
    ctx.fillRect(a - 4, GY + 8 + k * 16, 9, 8);
    ctx.fillRect(b - 5, GY + 8 + k * 16, 9, 8);
  }
}

/** The Bell Temple: one giant bronze bell hanging in a red frame, swaying very slowly. */
function bellSky() {
  nightStars(35, 300);
  const x = viewW * 0.4 - cam * 0.025;
  ctx.fillStyle = '#5a1c1e';
  ctx.fillRect(x - 130, 112, 18, 270);
  ctx.fillRect(x + 112, 112, 18, 270);
  ctx.fillRect(x - 142, 128, 284, 12);
  ctx.beginPath(); // its little roof, curled up at the ends
  ctx.moveTo(x - 172, 100);
  ctx.quadraticCurveTo(x - 130, 112, x - 90, 84);
  ctx.lineTo(x + 90, 84);
  ctx.quadraticCurveTo(x + 130, 112, x + 172, 100);
  ctx.lineTo(x + 148, 124);
  ctx.lineTo(x - 148, 124);
  ctx.fill();
  ctx.fillStyle = '#c89a3a';
  ctx.fillRect(x - 90, 80, 180, 5);
  ctx.save();
  ctx.translate(x, 140);
  ctx.rotate(Math.sin(T * 0.018) * 0.035);
  ctx.fillStyle = '#c89a3a';
  ctx.fillRect(-5, 0, 10, 22);
  const shape = (g, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-84 - g, 168 + g);
    ctx.quadraticCurveTo(-60 - g, 150, -58 - g, 80);
    ctx.quadraticCurveTo(-56 - g, 16 - g, 0, 16 - g);
    ctx.quadraticCurveTo(56 + g, 16 - g, 58 + g, 80);
    ctx.quadraticCurveTo(60 + g, 150, 84 + g, 168 + g);
    ctx.closePath();
    ctx.fill();
  };
  shape(4, '#3a2410');
  shape(0, '#8a6228');
  ctx.fillStyle = '#b08838';
  ctx.fillRect(-58, 70, 116, 10);
  ctx.fillRect(-72, 146, 144, 10);
  ell(-32, 112, 7, 30);
  ctx.fillStyle = '#6a4a1c';
  for (let i = -2; i <= 2; i++) circle(i * 22, 100, 5);
  ctx.restore();
}
/** Far temple roofs in tiers, with gold tips. */
function templeRoofs() {
  for (let i = 0; i < 6; i++) {
    const x = drift(i, 210, 0.08),
      n = 2 + (i % 2),
      base = 385;
    ctx.fillStyle = '#0e4230';
    ctx.fillRect(x - 28, base - n * 44, 56, n * 44);
    for (let k = 1; k <= n; k++) {
      const y = base - k * 44,
        w = 72 - k * 11;
      ctx.fillStyle = '#4a1e22';
      ctx.beginPath();
      ctx.moveTo(x - w, y + 4);
      ctx.quadraticCurveTo(x - w * 0.5, y, x - 16, y - 16);
      ctx.lineTo(x + 16, y - 16);
      ctx.quadraticCurveTo(x + w * 0.5, y, x + w, y + 4);
      ctx.lineTo(x + w - 14, y + 10);
      ctx.lineTo(x - w + 14, y + 10);
      ctx.fill();
    }
    ctx.fillStyle = '#b89040';
    circle(x, base - n * 44 - 22, 5);
    ctx.fillRect(x - 12, base - 24, 8, 12);
    ctx.fillRect(x + 4, base - 24, 8, 12);
  }
}
/** A tall dark red pillar with gold bands and a small bell hanging from its beam. */
function templePillar(it, x) {
  if (hh(it.x + 2) < 0.4) return; // gaps between them, so the bell shows
  const top = it.top + 30;
  ctx.fillStyle = '#561a1e';
  ctx.fillRect(x - 10, top, 20, 450 - top);
  ctx.fillStyle = '#6e2628';
  ctx.fillRect(x - 10, top, 6, 450 - top);
  ctx.fillStyle = '#a8842e';
  ctx.fillRect(x - 13, top + 8, 26, 6);
  ctx.fillRect(x - 13, 396, 26, 8);
  ctx.fillStyle = '#561a1e';
  ctx.fillRect(x - 34, top - 6, 68, 10);
  const sw = Math.sin(T * 0.03 + it.x) * 2;
  ctx.fillStyle = '#a8842e';
  ctx.beginPath();
  ctx.moveTo(x + 22 + sw - 9, top + 26);
  ctx.quadraticCurveTo(x + 22 + sw, top - 2, x + 22 + sw + 9, top + 26);
  ctx.fill();
  circle(x + 22 + sw, top + 29, 3);
}
/** A stone lantern with a warm window, by a low red railing. */
function stoneLamp(it, x) {
  ctx.fillStyle = '#5a1c1e';
  ctx.fillRect(x - 70, 404, 140, 7);
  for (let k = -2; k <= 2; k++) ctx.fillRect(x + k * 32 - 3, 398, 6, 36);
  if (hh(it.x) < 0.4) return;
  ctx.fillStyle = '#365e4e';
  ctx.fillRect(x - 7, 380, 14, 40);
  rr(x - 18, 350, 36, 32, 4);
  ctx.beginPath();
  ctx.moveTo(x - 30, 352);
  ctx.lineTo(x, 328);
  ctx.lineTo(x + 30, 352);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 205, 90, 0.18)';
  circle(x, 366, 28);
  ctx.fillStyle = '#e8b850';
  rr(x - 9, 357, 18, 18, 3);
}
/** The Bell Temple's gap: a dark drop with little gold lamps far below. */
function templeGap(a, b) {
  ctx.fillStyle = '#03140f';
  ctx.fillRect(a - 4, GY - 6, b - a + 8, WH - GY + 60);
  for (let x = Math.floor(a / 34) * 34; x < b + 34; x += 34) {
    const y = WH - 10 - hh(x) * 34;
    ctx.fillStyle = '#4a1e22';
    ctx.fillRect(x - 2, y + 5, 22, 60);
    ctx.fillStyle = '#ffcc55';
    circle(x + 9, y, 2.5);
  }
}

/** A giant clock face lit from behind, its hands creeping round. */
function clockFace(x, y, r, seed) {
  ctx.fillStyle = 'rgba(255, 205, 110, 0.14)';
  circle(x, y, r * 1.35);
  ctx.fillStyle = '#5a4020';
  circle(x, y, r + 9);
  ctx.fillStyle = '#a8843a';
  circle(x, y, r + 4);
  ctx.fillStyle = '#c8b078';
  circle(x, y, r - 3);
  ctx.strokeStyle = '#4a3418';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236;
    ctx.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72);
    ctx.lineTo(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86);
  }
  for (const [speed, len] of [
    [0.004, 0.68],
    [0.00033, 0.45],
  ]) {
    const a = T * speed + seed;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r * len, y + Math.sin(a) * r * len);
  }
  ctx.stroke();
}
function clockSky() {
  nightStars(30, 300);
  for (let i = 0; i < 2; i++) {
    const x = drift(i, 340, 0.04),
      y = 170 + i * 20;
    cog(x - 90, y + 50, 46, 10, T * 0.006, '#3a2c20', '#0a1230');
    cog(x + 84, y - 44, 32, 8, -T * 0.009, '#3a2c20', '#0a1230');
    // the pendulum hangs under the clock and swings
    const a = Math.sin(T * 0.035 + i * 2) * 0.34,
      px = x + Math.sin(a) * 180,
      py = y + Math.cos(a) * 180;
    ctx.strokeStyle = '#6a5028';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.fillStyle = '#5a4020';
    circle(px, py, 24);
    ctx.fillStyle = '#9a7a34';
    circle(px, py, 19);
    clockFace(x, y, 76 - i * 10, i * 2.3);
  }
}
/** The tower's wooden beams, far off. */
function clockBeams() {
  ctx.strokeStyle = '#231a24';
  ctx.lineWidth = 14;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const x = drift(i, 200, 0.08);
    ctx.moveTo(x, 290);
    ctx.lineTo(x, 450);
    ctx.moveTo(x - 70, 302);
    ctx.lineTo(x + 70, 302);
    ctx.moveTo(x, 370);
    ctx.lineTo(x + 60, 305);
  }
  ctx.stroke();
}
/** A wooden post with brass bands and a cog turning on it. */
function gearPost(it, x) {
  if (hh(it.x + 3) < 0.35) return; // gaps between them, for the clocks
  const top = it.top + 90;
  ctx.fillStyle = '#34221a';
  ctx.fillRect(x - 11, top, 22, 450 - top);
  ctx.fillStyle = '#48301f';
  ctx.fillRect(x - 11, top, 7, 450 - top);
  ctx.fillStyle = '#8a6a2c';
  ctx.fillRect(x - 13, top + 46, 26, 7);
  cog(x, top, 16 + it.w, 10, T * 0.012 * (hh(it.x) > 0.5 ? 1 : -1), '#574020', '#34221a');
}
/** Cogs and a wooden rail low down. */
function gearHeap(it, x) {
  ctx.fillStyle = '#2a1c14';
  ctx.fillRect(x - 100, 402, 200, 9);
  ctx.fillRect(x - 4, 402, 9, 30);
  const s = hh(it.x) > 0.5 ? 1 : -1;
  cog(x - 24 * s, 406, 30, 10, T * 0.01, '#4a361c', '#2a1c14');
  cog(x + 20 * s, 418, 20, 8, -T * 0.015, '#584222', '#2a1c14');
}

/** A small friendly ghost: a white blob with a wavy hem, two dot eyes and a smile. */
function tinyGhost(x, y, s) {
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#e8fff0';
  ctx.beginPath();
  ctx.arc(x, y, 11 * s, Math.PI, 0);
  ctx.lineTo(x + 11 * s, y + 14 * s);
  for (let i = 1; i <= 3; i++)
    ctx.quadraticCurveTo(x + (11 - i * 7.33 + 3.66) * s, y + 7 * s, x + (11 - i * 7.33) * s, y + 14 * s);
  ctx.fill();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = '#2a1c48';
  circle(x - 4 * s, y - 2 * s, 1.8 * s);
  circle(x + 4 * s, y - 2 * s, 1.8 * s);
  ctx.strokeStyle = '#2a1c48';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y + 1 * s, 4 * s, 0.4, 2.7);
  ctx.stroke();
  ctx.globalAlpha = 1;
}
function hauntSky() {
  nightStars(30, 300);
  const mx = viewW * 0.68 - cam * 0.01;
  ctx.fillStyle = 'rgba(160, 255, 180, 0.12)';
  circle(mx, 150, 76);
  ctx.fillStyle = '#e4ffd8';
  circle(mx, 150, 48);
  ctx.fillStyle = '#c4e8c0';
  circle(mx - 14, 138, 9);
  circle(mx + 16, 164, 12);
  ctx.fillStyle = 'rgba(130, 240, 160, 0.09)';
  for (let i = 0; i < 5; i++) ell(drift(i, 190, 0.05, T * 0.12), 250 + hh(i) * 70, 120, 18);
  for (let i = 0; i < 3; i++)
    tinyGhost(drift(i, 260, 0.06, T * 0.15), 150 + i * 28 + Math.sin(T * 0.025 + i * 2) * 10, 0.9);
}
/** The crooked house on its hill, windows lit. */
function crookedHouse() {
  const x = drift(1, 520, 0.08);
  ctx.fillStyle = '#180c30';
  ctx.beginPath(); // a leaning body, a tall tower and two pointed roofs, none of them straight
  ctx.moveTo(x - 80, 420);
  ctx.lineTo(x - 70, 270);
  ctx.lineTo(x - 90, 274);
  ctx.lineTo(x - 30, 206);
  ctx.lineTo(x + 16, 262);
  ctx.lineTo(x + 22, 188);
  ctx.lineTo(x + 8, 192);
  ctx.lineTo(x + 58, 122);
  ctx.lineTo(x + 86, 184);
  ctx.lineTo(x + 72, 184);
  ctx.lineTo(x + 86, 420);
  ctx.strokeStyle = '#7a5aa8'; // a pale edge, so it stands out from the night
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.fill();
  ctx.fillRect(x - 58, 206, 14, 40);
  ctx.fillStyle = '#ffd35a';
  for (const [dx, dy, a] of [
    [-48, 298, -0.08],
    [-14, 300, 0.07],
    [40, 214, 0.1],
    [46, 276, -0.06],
    [-34, 240, 0.12],
  ]) {
    ctx.save();
    ctx.translate(x + dx, dy);
    ctx.rotate(a);
    ctx.fillRect(-8, -10, 16, 20);
    ctx.fillStyle = '#180c30';
    ctx.fillRect(-1, -10, 2, 20);
    ctx.fillRect(-8, -1, 16, 2);
    ctx.fillStyle = '#ffd35a';
    ctx.restore();
  }
}
/** A bare tree with crooked branches. */
function bareTree(it, x) {
  if (hh(it.x + 1) < 0.4) return; // gaps between them, so the house shows
  const top = it.top + 30,
    lean = (hh(it.x) - 0.5) * 24;
  ctx.strokeStyle = '#231240';
  ctx.lineCap = 'round';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, 450);
  ctx.quadraticCurveTo(x - lean, 320, x + lean, top);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, 330);
  ctx.quadraticCurveTo(x - 30, 320, x - 36, 284);
  ctx.lineTo(x - 52, 272);
  ctx.moveTo(x, 290);
  ctx.quadraticCurveTo(x + 32, 278, x + 34, 244);
  ctx.lineTo(x + 50, 236);
  ctx.moveTo(x + lean, top);
  ctx.lineTo(x + lean - 22, top - 30);
  ctx.moveTo(x + lean, top);
  ctx.lineTo(x + lean + 18, top - 34);
  ctx.stroke();
}
/** An old iron fence with a pumpkin or a rounded gravestone beside it. */
function pumpkinFence(it, x) {
  ctx.fillStyle = '#0e0620';
  ctx.fillRect(x - 96, 404, 192, 4);
  for (let k = -5; k <= 5; k++) {
    ctx.fillRect(x + k * 18 - 2, 392, 4, 44);
    circle(x + k * 18, 391, 4);
  }
  if (hh(it.x) > 0.75) {
    ctx.fillStyle = '#4a3c6a';
    rr(x - 18, 376, 36, 54, 17);
    ctx.fillStyle = '#6a5a90';
    ctx.fillRect(x - 8, 392, 16, 4);
    return;
  }
  const y = 404;
  ctx.fillStyle = '#4a7a3a';
  ctx.fillRect(x - 3, y - 24, 6, 9);
  ctx.fillStyle = '#c8651e';
  ell(x, y, 24, 18);
  ctx.fillStyle = '#e07c28';
  ell(x, y, 14, 18);
  ctx.fillStyle = '#ffe070';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + s * 13, y - 1);
    ctx.lineTo(x + s * 4, y - 1);
    ctx.lineTo(x + s * 9, y - 9);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(x - 13, y + 5);
  ctx.quadraticCurveTo(x, y + 17, x + 13, y + 5);
  ctx.quadraticCurveTo(x, y + 9, x - 13, y + 5);
  ctx.fill();
}
/** The Haunted House's gap: soft green mist curling in the dark. */
function mistGap(a, b) {
  ctx.fillStyle = '#0a0418';
  ctx.fillRect(a - 4, GY - 6, b - a + 8, WH - GY + 60);
  ctx.fillStyle = 'rgba(130, 240, 160, 0.22)';
  for (let x = Math.floor(a / 44) * 44; x < b + 44; x += 44) {
    const r = 18 + hh(x) * 14;
    ell(x + 10 + Math.sin(T * 0.02 + x) * 8, WH - 16 - hh(x + 2) * 22, r * 1.4, r * 0.6);
  }
}
