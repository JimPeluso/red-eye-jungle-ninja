/* What the bosses of Levels 24 to 30 wear or grow: antennae, a cherry, fins, horns, a pirate hat, wings. */
'use strict';
/* BOSS_DECO, by the name in a boss's `deco` (bosses.js). Each one can have:
   - back(b, pts): drawn behind the body (pts is bodyPts(b): wings, plates along its back),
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
