/* What the bosses of Levels 24 to 39 wear or grow: antennae, a cherry, fins, horns, a pirate hat, wings, lanterns, bells,
   clocks. */
'use strict';
/* BOSS_DECO, by the name in a boss's `deco` (bosses.js). Each one can have:
   - back(b, pts): drawn behind the body (pts is bodyPts(b): wings, plates along its back),
   - body(b, pts): drawn over the body (plates, bells),
   - behind(b, x, y): drawn behind the hood, with the head at x, y,
   - front(b, x, y): drawn over the head (a hat, horns).
   The hood is an oval about 45 wide and 53 tall around (x + 8, y - 6); the eye is at (x - 24, y + 1). */
const BOSS_DECO = {
  alien: { front: alienHead }, // Nova
  candy: { front: cherryTop }, // Sugar
  fins: { back: backFins, behind: hoodFins }, // Reef
  dino: { back: backPlates, front: dinoHorns }, // Fossil
  pirate: { front: pirateHat }, // Barnacle
  bee: { back: beeWings, front: beeFeelers }, // Stinger
  dragon: { back: dragonWings, behind: dragonHorns, front: dragonSmoke }, // the Dragon Cobra
  neon: { front: neonBand }, // Neon (Level 31)
  lanterns: { back: bodyLanterns, front: headLantern }, // Glow (Level 32)
  slime: { back: bodyDrips, front: headDrips }, // Slime (Level 33)
  smoke: { back: bodyPuffs, front: puffHeadSmoke }, // Puff (Level 34)
  moon: { behind: moonGlow, front: crescentCrown }, // Luna (Level 35)
  robot: { body: robotPlates, front: robotHead }, // Gizmo (Level 36)
  bell: { body: bodyBells, front: headBell }, // Gong (Level 37)
  clock: { back: windUpKey, body: bodyCogs, behind: hoodCogs, front: headClock }, // Tick-Tock (Level 38)
  ghost: { back: ghostWisps, behind: ghostGlow, front: ghostCurl }, // Boo (Level 39; draw-boss.js makes him see-through)
};

/** A filled shape through points [x, y], outlined in colour o. */
function inked(pts, fill, o, lw = 3) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = o;
  ctx.lineWidth = lw * 2;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}
/** A curved horn from (x, y), w wide at the bottom, bending through (cx, cy) to its tip (tx, ty). */
function horn(x, y, w, cx, cy, tx, ty, fill, o) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(cx - w / 3, cy, tx, ty);
  ctx.quadraticCurveTo(cx + w / 3, cy, x + w / 2, y);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = o;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}
/** Two feelers on top of the head, with a ball on the end of each. */
function feelers(b, x, y, stalk, ball, glow) {
  for (const [dx, out] of [
    [-6, -24],
    [18, 26],
  ]) {
    const sway = Math.sin(b.tick * 0.08 + dx) * 4,
      tx = x + dx + out + sway,
      ty = y - 96 + Math.abs(sway);
    ctx.strokeStyle = stalk;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 52);
    ctx.quadraticCurveTo(x + dx, y - 80, tx, ty);
    ctx.stroke();
    if (glow) {
      ctx.fillStyle = glow;
      circle(tx, ty, 14);
    }
    ctx.fillStyle = stalk;
    circle(tx, ty, 9);
    ctx.fillStyle = ball;
    circle(tx, ty, 6.5);
  }
}

/** Nova: glowing feelers and a third eye where the other bosses have a diamond. */
function alienHead(b, x, y) {
  feelers(b, x, y, b.col.o, '#8affd8', 'rgba(138, 255, 216, 0.35)');
  ctx.fillStyle = b.col.o;
  ell(x + 6, y - 28, 11, 12);
  ctx.fillStyle = '#eafff8';
  ell(x + 6, y - 28, 8.5, 9.5);
  ctx.fillStyle = b.phase === 2 ? '#ff3b30' : '#1fae8a';
  circle(x + 4, y - 28, 5);
  ctx.fillStyle = '#0c0a2a';
  ell(x + 3.5, y - 28, 1.8, 4);
}

/** Sugar: whipped cream with a cherry on top, and sprinkles on the hood. */
function cherryTop(b, x, y) {
  for (const [c, g] of [
    [b.col.o, 3],
    ['#fffaf2', 0],
  ]) {
    ctx.fillStyle = c;
    circle(x - 10, y - 54, 13 + g);
    circle(x + 26, y - 54, 13 + g);
    circle(x + 8, y - 60, 17 + g);
    circle(x + 8, y - 74, 10 + g);
  }
  ctx.strokeStyle = '#3f7a2a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 9, y - 90);
  ctx.quadraticCurveTo(x + 12, y - 106, x + 22, y - 110);
  ctx.stroke();
  ctx.fillStyle = b.col.o;
  circle(x + 8, y - 87, 11);
  ctx.fillStyle = '#e81f3f';
  circle(x + 8, y - 87, 8.5);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  circle(x + 5, y - 90, 2.4);
  [
    [-18, -34, '#4ac8ff', 0.6],
    [32, -30, '#ffd23a', -0.5],
    [36, -4, '#7ae05a', 0.9],
    [26, 20, '#b07aff', -0.8],
    [20, -42, '#7ae05a', 0.2],
  ].forEach(([dx, dy, c, a]) => {
    ctx.save();
    ctx.translate(x + dx, y + dy);
    ctx.rotate(a);
    ctx.fillStyle = c;
    rr(-5, -2, 10, 4, 2);
    ctx.restore();
  });
}

/** A fin: a fan of spines from (x, y) with skin between them, opening from angle a0 to a1, r long. */
function fan(x, y, a0, a1, r, fill, o) {
  const tips = [0, 1, 2, 3].map(i => a0 + ((a1 - a0) * i) / 3);
  const pts = [[x, y]];
  tips.forEach((a, i) => {
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    if (i < 3) {
      const m = (a + tips[i + 1]) / 2; // the skin dips in between the spines
      pts.push([x + Math.cos(m) * r * 0.78, y + Math.sin(m) * r * 0.78]);
    }
  });
  inked(pts, fill, o);
  ctx.strokeStyle = o;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const a of tips) {
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9);
  }
  ctx.stroke();
}
/** Reef: fins fanning out from both sides of the hood and on top. */
function hoodFins(b, x, y) {
  const w = Math.sin(b.tick * 0.09) * 0.07;
  fan(x + 8, y - 30, -2.0 + w, -1.1 - w, 62, b.col.m, b.col.o);
  fan(x + 24, y - 8, -0.75 + w, 0.35 - w, 64, b.col.m, b.col.o);
  fan(x - 8, y - 8, -2.85 - w, -2.2 + w, 64, b.col.m, b.col.o);
}
/** Reef: a row of fins down its back. */
function backFins(b, pts) {
  pts.forEach(([x, y, r], i) => {
    if (i > 3 && i % 5 === 0) fan(x, y - r * 0.5, -2.1, -0.9, r + 22, b.col.m, b.col.o);
  });
}

/** Fossil: bony plates down its back, like a stegosaurus. */
function backPlates(b, pts) {
  pts.forEach(([x, y, r], i) => {
    if (i < 3 || i % 2) return;
    inked(
      [
        [x - 12, y - r * 0.6],
        [x - 15, y - r - 14],
        [x, y - r - 30],
        [x + 15, y - r - 14],
        [x + 12, y - r * 0.6],
      ],
      i % 4 ? '#e07a3a' : '#f09a4a',
      b.col.o,
    );
  });
}
/** Fossil: three horns, like a triceratops. */
function dinoHorns(b, x, y) {
  const bone = '#f6ecd0';
  horn(x + 22, y - 46, 17, x + 22, y - 78, x + 2, y - 96, bone, b.col.o);
  horn(x - 8, y - 42, 17, x - 12, y - 72, x - 34, y - 86, bone, b.col.o);
  horn(x - 34, y + 1, 13, x - 40, y - 14, x - 54, y - 22, bone, b.col.o);
}

/** Barnacle: a pirate hat with a snake skull on it, and a gold earring. */
function pirateHat(b, x, y) {
  const cx = x + 6,
    cy = y - 44;
  for (const [c, g] of [
    ['#ffd24a', 3.5],
    ['#1a1418', 0],
  ]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(cx - 62 - g, cy + 2);
    ctx.quadraticCurveTo(cx - 50, cy - 34 - g, cx - 20, cy - 34 - g);
    ctx.quadraticCurveTo(cx, cy - 68 - g, cx + 20, cy - 34 - g);
    ctx.quadraticCurveTo(cx + 50, cy - 34 - g, cx + 62 + g, cy + 2);
    ctx.quadraticCurveTo(cx, cy + 18 + g * 2, cx - 62 - g, cy + 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f4f0e4';
  ctx.save();
  ctx.translate(cx, cy - 20);
  for (const a of [0.7, -0.7]) {
    ctx.save();
    ctx.rotate(a);
    rr(-18, 5, 36, 4, 2);
    ctx.restore();
  }
  circle(0, -4, 11);
  rr(-6, 2, 12, 9, 3);
  ctx.fillStyle = '#1a1418';
  circle(-4, -4, 3);
  circle(4, -4, 3);
  ctx.fillRect(-1, 5, 2, 5);
  ctx.restore();
  ctx.strokeStyle = '#ffd24a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 40, y + 20, 9, 0, 6.2832);
  ctx.stroke();
}

/** Stinger: two pairs of see-through wings buzzing behind its neck. */
function beeWings(b) {
  const x = b.hx + 46,
    y = b.hy + 6,
    buzz = Math.sin(b.tick * 0.8) * 0.12;
  for (const [a, l, w] of [
    [-0.95, 92, 27],
    [-0.35, 74, 22],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a + buzz);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ell(l * 0.55, 0, l * 0.55, w);
    ctx.strokeStyle = b.col.o;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(l * 0.55, 0, l * 0.55, w, 0, 0, 6.2832);
    ctx.moveTo(6, 0);
    ctx.lineTo(l, 0);
    ctx.moveTo(l * 0.35, 0);
    ctx.lineTo(l * 0.75, -w * 0.6);
    ctx.moveTo(l * 0.35, 0);
    ctx.lineTo(l * 0.75, w * 0.6);
    ctx.stroke();
    ctx.restore();
  }
}
function beeFeelers(b, x, y) {
  feelers(b, x, y, b.col.o, '#ffc21a');
}

/** The Dragon Cobra: two huge bat wings flapping slowly behind it (the far one darker). */
function dragonWings(b) {
  const flap = Math.sin(b.tick * 0.07) * 0.16,
    x = b.hx + 58,
    y = b.hy + 26;
  for (const [dx, a, skin, size] of [
    [26, 0.22, '#5e0c16', 0.9],
    [0, 0, '#c8321e', 1],
  ]) {
    ctx.save();
    ctx.translate(x + dx, y);
    ctx.rotate(a + flap);
    ctx.scale(size, size);
    // the arm goes up to the wrist, and four fingers spread out from it with skin between them
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(16, -112);
    ctx.lineTo(62, -146);
    ctx.quadraticCurveTo(88, -112, 128, -104);
    ctx.quadraticCurveTo(114, -72, 136, -42);
    ctx.quadraticCurveTo(100, -40, 96, -4);
    ctx.quadraticCurveTo(58, -18, 0, 14);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = b.col.o;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const [fx, fy] of [
      [62, -146],
      [128, -104],
      [136, -42],
      [96, -4],
    ]) {
      ctx.moveTo(16, -112);
      ctx.lineTo(fx, fy);
    }
    ctx.moveTo(0, 0);
    ctx.lineTo(16, -112);
    ctx.stroke();
    horn(16, -110, 12, 10, -126, -2, -136, '#ffd9a0', b.col.o); // the claw on its wrist
    ctx.restore();
  }
}
/** The Dragon Cobra: two long horns sweeping back. */
function dragonHorns(b, x, y) {
  horn(x + 30, y - 40, 24, x + 52, y - 84, x + 92, y - 104, '#ffd9a0', b.col.o);
  horn(x + 2, y - 48, 24, x + 8, y - 92, x + 42, y - 122, '#fff0cf', b.col.o);
}
/** The Dragon Cobra: smoke curling out of its nose, and little fangs. */
function dragonSmoke(b, x, y) {
  if (b.st === 'defeat') return;
  for (let i = 0; i < 3; i++) {
    const f = (b.tick / 50 + i / 3) % 1;
    ctx.fillStyle = `rgba(${b.phase === 2 ? '255, 150, 70' : '190, 180, 185'}, ${(0.5 * (1 - f)).toFixed(3)})`;
    circle(x - 44 - f * 16, y + 2 - f * 34 + Math.sin(f * 6 + i) * 3, 3 + f * 7);
  }
}

/** Neon: a ninja headband with a little red lantern for a crest, its tails flying out behind. */
function neonBand(b, x, y) {
  const cx = x + 6,
    cy = y - 30;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.12);
  ctx.fillStyle = b.col.o;
  rr(-40, -10, 84, 20, 6);
  ctx.fillStyle = '#ffd24a';
  rr(-37, -7, 78, 14, 4);
  ctx.fillStyle = '#ff4f6a'; // the lantern crest
  ell(2, 0, 9, 11);
  ctx.fillStyle = b.col.o;
  ctx.fillRect(-4, -12, 12, 3);
  ctx.fillRect(-4, 9, 12, 3);
  ctx.fillStyle = '#ffe9a0';
  ell(-1, -3, 2.5, 4);
  const w = Math.sin(b.tick * 0.08) * 4; // the tails of the band
  for (const [dy, l] of [
    [-3, 34],
    [4, 28],
  ]) {
    ctx.fillStyle = '#ffd24a';
    ctx.beginPath();
    ctx.moveTo(38, dy - 4);
    ctx.lineTo(38 + l, dy - 6 + w);
    ctx.lineTo(38 + l - 7, dy + 2 + w);
    ctx.lineTo(38, dy + 5);
    ctx.fill();
  }
  ctx.restore();
}

/* ---------- the dragon egg after the Dragon Cobra (boss.js eggStep) ---------- */
/** The egg's outline, about 110 wide and 150 tall, with its bottom at (0, 0). */
function eggPath() {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-60, 0, -58, -78, -28, -128);
  ctx.bezierCurveTo(-16, -150, 16, -150, 28, -128);
  ctx.bezierCurveTo(58, -78, 60, 0, 0, 0);
  ctx.closePath();
}
function eggBody() {
  eggPath();
  ctx.fillStyle = '#5a1408';
  ctx.fill();
  ctx.save();
  ctx.scale(0.94, 0.95);
  eggPath();
  ctx.fillStyle = '#d8452a';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#f2b92a'; // a gold zigzag band and spots
  ctx.beginPath();
  ctx.moveTo(-70, -60);
  for (let i = 0; i < 8; i++) ctx.lineTo(-70 + i * 20 + 10, i % 2 ? -60 : -78);
  ctx.lineTo(70, -40);
  for (let i = 7; i >= 0; i--) ctx.lineTo(-70 + i * 20 + 10, i % 2 ? -40 : -58);
  ctx.fill();
  ctx.fillStyle = '#ffd966';
  for (const [sx, sy, r] of [
    [-24, -105, 7],
    [20, -112, 6],
    [-10, -20, 8],
    [30, -22, 6],
    [-38, -22, 5],
    [8, -128, 4],
  ])
    circle(sx, sy, r);
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ell(-24, -92, 8, 22);
  ctx.restore();
}
/** A tiny three-headed baby cobra, feet at (x, y). Its heads wear the grown boss's three colours. */
function babyCobra(b, m) {
  const H = finalBoss().heads,
    f = m.face,
    e = b.egg,
    squeak = e >= EGG.squeak && e < EGG.squeak + 26,
    t = e * (m.run ? 0.5 : 0.12),
    lean = m.run ? -f * 7 : 0;
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.scale(1.5, 1.5);
  ctx.fillStyle = '#150a24'; // coiled body
  ell(0, -10, 29, 13);
  ctx.fillStyle = '#5c3a92';
  ell(0, -11, 26, 10);
  ctx.fillStyle = '#8a62c4';
  ell(-f * 14, -15, 12, 7);
  ctx.fillStyle = '#5c3a92'; // a curly tail
  circle(-f * 30, -9 + Math.sin(t * 3) * 2, 4);
  circle(-f * 35, -15 + Math.sin(t * 3) * 3, 2.5);
  [-1, 0, 1].forEach((k, i) => {
    const C = H[i].col,
      hx = k * 17 + lean + f * 3,
      hy = -38 - (k === 0 ? 10 : 0) + Math.sin(t + i * 2) * 3,
      sq = squeak ? 1 : 0;
    ctx.strokeStyle = C.o;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(k * 8, -12);
    ctx.lineTo(hx, hy + 6);
    ctx.stroke();
    ctx.strokeStyle = C.b;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(k * 8, -12);
    ctx.lineTo(hx, hy + 6);
    ctx.stroke();
    ctx.fillStyle = C.o;
    circle(hx, hy, 12);
    ctx.fillStyle = C.b;
    circle(hx, hy, 10);
    ctx.fillStyle = C.h;
    circle(hx - 2, hy - 3, 5);
    ctx.fillStyle = '#fff'; // big eyes looking at Red Eye
    circle(hx + f * 3 - 4, hy - 1, 4.2);
    circle(hx + f * 3 + 4, hy - 1, 4.2);
    ctx.fillStyle = '#14110f';
    circle(hx + f * 4.5 - 4, hy - 1, 2.2);
    circle(hx + f * 4.5 + 4, hy - 1, 2.2);
    ctx.fillStyle = '#ff9aa8'; // pink cheeks
    circle(hx - 8, hy + 3, 2.2);
    circle(hx + 8, hy + 3, 2.2);
    if (sq) {
      ctx.fillStyle = '#3a0d12';
      ell(hx + f * 3, hy + 6, 3.4, 4);
    } else {
      ctx.strokeStyle = C.o;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(hx + f * 3, hy + 4, 3, 0.2, 2.9);
      ctx.stroke();
    }
  });
  ctx.restore();
}
/** A piece of the shell that popped off: a flat shard in the egg's colours. */
function eggShard(s) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.r);
  ctx.scale(s.s, s.s);
  const shapes = [
    [
      [-16, 10],
      [0, -16],
      [16, 10],
      [4, 4],
      [-6, 8],
    ],
    [
      [-18, 4],
      [-6, -12],
      [14, -8],
      [18, 8],
    ],
    [
      [-12, 10],
      [-14, -6],
      [4, -14],
      [14, 4],
      [2, 12],
    ],
  ][s.k % 3];
  ctx.lineJoin = 'round';
  ctx.beginPath();
  shapes.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.strokeStyle = '#5a1408';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#d8452a';
  ctx.fill();
  ctx.fillStyle = '#ffd966';
  circle(-2, 0, 4);
  ctx.restore();
}
/** The big dragon egg where the Dragon Cobra fell: drops in, bounces, wobbles more and more, cracks, loses its top,
    and the baby hops out. Slow movement only, nothing flashes. */
function drawEgg(b) {
  const e = b.egg,
    x = b.kx - 50,
    popped = e >= EGG.pop;
  let dy = 0,
    ang = 0;
  if (e < EGG.land) dy = -Math.pow(1 - e / EGG.land, 2) * 480;
  else if (e < EGG.bounce) dy = -Math.sin(((e - EGG.land) / (EGG.bounce - EGG.land)) * Math.PI) * 34;
  else if (!popped) ang = Math.sin(e * 0.4) * Math.min(1, (e - EGG.bounce) / 100) * 0.26;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; // a flat shadow on the ground
  ell(x, GY + 2, 58 + dy * 0.05, 9);
  ctx.save();
  ctx.translate(x, GY + dy);
  ctx.rotate(ang);
  ctx.save();
  if (popped) {
    ctx.beginPath(); // keep only the bottom, with a ragged top edge
    ctx.moveTo(-80, 10);
    ctx.lineTo(-80, -90);
    for (let i = 0; i < 9; i++) ctx.lineTo(-64 + i * 16, i % 2 ? -78 : -100);
    ctx.lineTo(80, -90);
    ctx.lineTo(80, 10);
    ctx.closePath();
    ctx.clip();
  }
  eggBody();
  const cr = [
    [
      [-6, -135],
      [4, -118],
      [-8, -104],
      [2, -90],
    ],
    [
      [26, -96],
      [14, -84],
      [24, -70],
      [10, -60],
    ],
    [
      [-30, -80],
      [-18, -66],
      [-32, -52],
      [-20, -40],
    ],
  ];
  ctx.strokeStyle = '#3a0c06';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (let c = 0; c < Math.min(3, b.cracks || 0); c++) {
    ctx.beginPath();
    cr[c].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.stroke();
  }
  ctx.restore();
  if (popped) {
    ctx.fillStyle = '#5a1408'; // the inside of the shell, under the ragged edge
    ell(0, -92, 44, 9);
    ctx.fillStyle = '#ffe8b0';
    ell(0, -91, 40, 6);
  }
  ctx.restore();
  for (const s of b.shell || []) eggShard(s);
  if (b.baby) babyCobra(b, b.baby);
}

/** One glowing paper lantern hanging from (x, y): a soft halo, a body, ribs, and a cap on each end. */
function paperLantern(b, x, y, s, hue) {
  const sway = Math.sin(b.tick * 0.06 + x * 0.05) * 2;
  x += sway;
  ctx.fillStyle = hue === 1 ? 'rgba(255, 90, 60, 0.22)' : 'rgba(255, 190, 70, 0.25)';
  circle(x, y + 12 * s, 19 * s);
  ctx.fillStyle = b.col.o;
  ell(x, y + 12 * s, 11 * s + 2, 13 * s + 2);
  ctx.fillStyle = hue === 1 ? '#ff5a3a' : '#ffb03a';
  ell(x, y + 12 * s, 11 * s, 13 * s);
  ctx.fillStyle = '#ffe9a0';
  ell(x - 2 * s, y + 10 * s, 5 * s, 8 * s);
  ctx.fillStyle = b.col.o;
  ctx.fillRect(x - 5 * s, y - 1 * s, 10 * s, 3 * s);
  ctx.fillRect(x - 5 * s, y + 23 * s, 10 * s, 3 * s);
  ctx.fillRect(x - 1, y - 6 * s, 2, 6 * s);
}
/** Glow: paper lanterns hanging along its body. */
function bodyLanterns(b, pts) {
  pts.forEach(([x, y, r], i) => {
    if (i < 2 || i % 3) return;
    paperLantern(b, x, y + r - 6, 0.85, (i / 3) % 2);
  });
}
/** Glow: two big lanterns on its head, one over each side of the hood. */
function headLantern(b, x, y) {
  paperLantern(b, x + 24, y - 64, 1.1, 0);
  paperLantern(b, x - 8, y - 56, 0.9, 1);
}
/** A slime drip: a drop on a string of goo, growing and falling. */
function slimeDrip(b, x, y, i) {
  const f = (b.tick / 90 + i * 0.31) % 1,
    len = 6 + f * 16;
  ctx.fillStyle = '#7ad048';
  ctx.fillRect(x - 2.5, y, 5, len);
  circle(x, y + len, 4.5 + f * 2);
  ctx.fillStyle = '#d4ff8a';
  circle(x - 1.5, y + len - 1.5, 1.5);
}
/** Slime: green goo dripping off its body. */
function bodyDrips(b, pts) {
  pts.forEach(([x, y, r], i) => {
    if (i < 1 || i % 2) return;
    slimeDrip(b, x, y + r - 3, i);
  });
}
/** Slime: a blob of goo on top of its head, with drips down the hood. */
function headDrips(b, x, y) {
  ctx.fillStyle = '#3a8a24';
  ell(x + 10, y - 56, 22, 11);
  circle(x - 2, y - 62, 9);
  circle(x + 22, y - 64, 7);
  ctx.fillStyle = '#7ad048';
  ell(x + 8, y - 59, 19, 8);
  ctx.fillStyle = '#d4ff8a';
  ell(x + 2, y - 62, 6, 2.5);
  for (let i = 0; i < 3; i++) slimeDrip(b, x - 6 + i * 16, y - 48, i + 1);
}
/** A puff of white smoke in a few round blobs, with a soft grey edge. */
function smokePuff(x, y, r, a) {
  ctx.fillStyle = `rgba(110, 106, 140, ${(a * 0.85).toFixed(3)})`;
  circle(x, y, r + 2);
  circle(x - r * 0.8, y + r * 0.3, r * 0.7 + 2);
  circle(x + r * 0.8, y + r * 0.3, r * 0.7 + 2);
  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, a * 1.15).toFixed(3)})`;
  circle(x, y, r);
  circle(x - r * 0.8, y + r * 0.3, r * 0.7);
  circle(x + r * 0.8, y + r * 0.3, r * 0.7);
  ctx.fillStyle = `rgba(214, 212, 236, ${(a * 0.7).toFixed(3)})`;
  circle(x + r * 0.2, y + r * 0.35, r * 0.45);
}
/** Puff: puffs of smoke bobbing round its body. */
function bodyPuffs(b, pts) {
  pts.forEach(([x, y, r], i) => {
    if (i < 2 || i % 3) return;
    const f = (b.tick / 70 + i * 0.27) % 1;
    smokePuff(x + Math.sin(f * 6 + i) * 6, y - r - f * 22, 9 + f * 5, 0.8 * (1 - f * 0.6));
  });
}
/** Puff: smoke curling up round its head. */
function puffHeadSmoke(b, x, y) {
  if (b.st === 'defeat') return;
  for (let i = 0; i < 4; i++) {
    const f = (b.tick / 60 + i / 4) % 1;
    smokePuff(x + 4 + (i - 1.5) * 14 + Math.sin(f * 5 + i) * 5, y - 52 - f * 36, 10 + f * 9, 0.95 * (1 - f * f));
  }
}
/** Luna: a soft silver glow round the head, behind the hood. */
function moonGlow(b, x, y) {
  ctx.fillStyle = 'rgba(210, 228, 255, 0.16)';
  circle(x + 8, y - 6, 62);
  ctx.fillStyle = 'rgba(230, 240, 255, 0.2)';
  circle(x + 8, y - 6, 48);
}
/** Luna: a silver crescent moon on the forehead, and two little stars. */
function crescentCrown(b, x, y) {
  const cx = x + 8,
    cy = y - 62;
  ctx.save(); // a circle with a bite out of it: clip to everything but the bite
  ctx.beginPath();
  ctx.rect(cx - 60, cy - 60, 120, 120);
  ctx.arc(cx + 9, cy - 3, 15, 0, 6.2832);
  ctx.clip('evenodd');
  ctx.fillStyle = b.col.o;
  circle(cx, cy, 20);
  ctx.fillStyle = '#e8f0ff';
  circle(cx, cy, 17);
  ctx.restore();
  const tw = 0.7 + 0.3 * Math.sin(b.tick * 0.08);
  star5(cx + 22, cy - 8, 5 * tw);
  star5(cx - 24, cy + 6, 4);
}

/** Gizmo: metal plate seams and bolts along the body. */
function robotPlates(b, pts) {
  pts.forEach(([x, y, r], i) => {
    if (i < 1 || i % 2) return;
    ctx.strokeStyle = b.col.o;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x - r * 0.9, y, r * 0.9, r, 0, -0.9, 0.9);
    ctx.stroke();
    for (const dy of [-0.55, 0.5]) bolt2(b, x + r * 0.25, y + r * dy, 3.6);
  });
}
/** A round bolt head with a slot. */
function bolt2(b, x, y, r) {
  ctx.fillStyle = b.col.o;
  circle(x, y, r + 1.5);
  ctx.fillStyle = '#e2eef6';
  circle(x, y, r);
  ctx.fillStyle = b.col.o;
  ctx.fillRect(x - r, y - 0.8, r * 2, 1.6);
}
/** Gizmo: an antenna with a lamp, bolts on the hood and a cyan visor round the eye. */
function robotHead(b, x, y) {
  ctx.lineCap = 'round';
  for (const [c, lw] of [
    [b.col.o, 9],
    ['#a2b4c4', 4],
  ]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x + 14, y - 54);
    ctx.lineTo(x + 20, y - 70);
    ctx.lineTo(x + 14, y - 82);
    ctx.lineTo(x + 20, y - 94);
    ctx.stroke();
  }
  const glow = 0.5 + 0.5 * Math.sin(b.tick * 0.07);
  ctx.fillStyle = `rgba(255, 80, 80, ${(0.15 + 0.2 * glow).toFixed(3)})`;
  circle(x + 20, y - 98, 17);
  ctx.fillStyle = b.col.o;
  circle(x + 20, y - 98, 11);
  ctx.fillStyle = '#ff3b3b';
  circle(x + 20, y - 98, 8);
  ctx.fillStyle = '#ffd0d0';
  circle(x + 17, y - 101, 2.5);
  bolt2(b, x + 37, y - 22, 4);
  bolt2(b, x + 35, y + 24, 4);
  bolt2(b, x - 6, y - 47, 4);
  // the visor: a see-through cyan band across the face with a thick frame
  ctx.fillStyle = 'rgba(70, 232, 255, 0.28)';
  rr(x - 40, y - 10, 46, 21, 9);
  rrp(x - 40, y - 10, 46, 21, 9);
  ctx.strokeStyle = b.col.o;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = '#46e8ff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = b.col.o;
  rr(x + 3, y - 7, 36, 7, 3);
}
/** A bronze bell hanging from (x, y), s big, tipped by a. */
function bellShape(b, x, y, s, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-16, 24);
  ctx.quadraticCurveTo(-11, 20, -11, 10);
  ctx.quadraticCurveTo(-10, 0, 0, 0);
  ctx.quadraticCurveTo(10, 0, 11, 10);
  ctx.quadraticCurveTo(11, 20, 16, 24);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = b.col.o;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#ffc23a';
  ctx.fill();
  ctx.fillStyle = b.col.o;
  circle(0, 27, 4);
  ctx.fillRect(-12, 17, 24, 2.5);
  ctx.fillStyle = '#fff0b0';
  ell(-5, 9, 2.5, 6);
  ctx.restore();
}
/** Gong: little bells on a red cord all along the body. */
function bodyBells(b, pts) {
  pts.forEach(([x, y, r], i) => {
    if (i < 2 || i % 3 !== 2) return;
    ctx.strokeStyle = '#a82222';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(x - 4, y - r * 0.15, r * 0.35, r * 0.85, 0, -1.2, 1.2);
    ctx.stroke();
    bellShape(b, x + r * 0.1, y - 2, 0.75, Math.sin(b.tick * 0.09 + i) * 0.18);
  });
}
/** Gong: a big bell on top of his head, which rings (swings more) while he's doing his move. */
function headBell(b, x, y) {
  const a = Math.sin(b.tick * 0.07) * (b.st === 'mad' ? 0.22 : 0.07);
  ctx.fillStyle = '#a82222';
  rr(x - 14, y - 62, 46, 11, 5);
  bellShape(b, x + 9, y - 104, 1.9, a);
  ctx.strokeStyle = '#a82222';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 9, y - 108, 6, 0, 6.2832);
  ctx.stroke();
}
/** A brass cog with the boss's outline. */
function brassCog(b, x, y, r, a) {
  cog(x, y, r + 3, 9, a, b.col.o, b.col.o);
  cog(x, y, r, 9, a, '#d8ac40', b.col.o);
}
/** Tick-Tock: a big wind-up key turning in his back. */
function windUpKey(b, pts) {
  if (pts.length < 15) return;
  const [x, y, r] = pts[14],
    turn = 0.25 + 0.75 * Math.abs(Math.cos(b.tick * 0.05)),
    ky = y - r - 34;
  ctx.fillStyle = b.col.o;
  ctx.fillRect(x - 7, ky, 14, 40);
  ctx.fillStyle = '#d8ac40';
  ctx.fillRect(x - 3.5, ky, 7, 40);
  for (const s of [-1, 1])
    for (const [c, lw] of [
      [b.col.o, 13],
      ['#f0dc92', 7],
    ]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.ellipse(x + s * 17 * turn, ky - 6, 13 * turn, 13, 0, 0, 6.2832);
      ctx.stroke();
    }
}
/** Tick-Tock: small cogs turning on his side. */
function bodyCogs(b, pts) {
  pts.forEach(([x, y, r], i) => {
    if (i < 5 || i % 4 !== 1) return;
    brassCog(b, x + 2, y + r * 0.25, 10, b.tick * 0.03 * (i % 8 === 1 ? 1 : -1));
  });
}
/** Tick-Tock: two cogs sticking out from behind his hood. */
function hoodCogs(b, x, y) {
  brassCog(b, x + 44, y - 32, 24, b.tick * 0.02);
  brassCog(b, x + 2, y - 58, 16, -b.tick * 0.03);
}
/** Tick-Tock: a clock face on his forehead, its hands going round. */
function headClock(b, x, y) {
  const cx = x + 9,
    cy = y - 34;
  ctx.fillStyle = b.col.o;
  circle(cx, cy, 21);
  ctx.fillStyle = '#e8b840';
  circle(cx, cy, 18.5);
  ctx.fillStyle = '#fffaea';
  circle(cx, cy, 14.5);
  ctx.fillStyle = b.col.o;
  for (let i = 0; i < 12; i++) circle(cx + Math.cos(i * 0.5236) * 11.5, cy + Math.sin(i * 0.5236) * 11.5, 1.1);
  ctx.strokeStyle = b.col.o;
  ctx.lineCap = 'round';
  for (const [speed, len, lw] of [
    [0.06, 11, 2.2],
    [0.005, 7, 3.4],
  ]) {
    const a = b.tick * speed - 1.57;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.stroke();
  }
}
/** A curling wisp: a teardrop from (x, y), h tall, its tip swaying to one side. */
function wisp(b, x, y, w, h, sway) {
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.bezierCurveTo(x - w * 1.4, y - h * 0.7, x + sway * 0.2, y - h * 0.45, x + sway, y - h);
  ctx.bezierCurveTo(x + sway * 0.6, y - h * 0.6, x + w * 1.6, y - h * 0.5, x + w, y);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = b.col.o;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = b.col.b;
  ctx.fill();
}
/** Boo: wispy tails streaming up off the back of his body. */
function ghostWisps(b, pts) {
  pts.forEach(([x, y, r], i) => {
    if (i < 4 || i % 3) return;
    wisp(b, x, y - r * 0.5, 12, r + 16 + Math.sin(b.tick * 0.08 + i) * 6, 20 + Math.sin(b.tick * 0.06 + i) * 10);
  });
}
/** Boo: a little glow round his head. */
function ghostGlow(b, x, y) {
  ctx.fillStyle = 'rgba(190, 230, 255, 0.2)';
  circle(x + 2, y - 4, 74);
  ctx.fillStyle = 'rgba(200, 240, 255, 0.25)';
  circle(x + 2, y - 4, 62);
}
/** Boo: a ghostly curl on top of his head and rosy cheeks, so he looks friendly. */
function ghostCurl(b, x, y) {
  wisp(b, x + 10, y - 54, 11, 32, 18 + Math.sin(b.tick * 0.07) * 8);
  ctx.fillStyle = b.col.b; // covers the outline where the curl joins the hood
  ell(x + 10, y - 51, 10, 5);
  if (b.st === 'defeat') return;
  ctx.fillStyle = 'rgba(255, 130, 180, 0.6)';
  ell(x - 10, y + 13, 7, 4);
}
