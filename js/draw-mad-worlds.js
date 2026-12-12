/* Drawing the mad moves of the bosses of Levels 24 to 30: meteors, sharks, bone spikes, cannonballs, bees and venom
   rain. LOOKS (draw-mad.js) uses them, so this file loads before it. (Sugar's Chocolate Wave is Tide's curling wave in
   brown.) */
'use strict';
/** Nova's Meteor Shower: a burning purple space rock with craters. */
function drawMeteor(x, y) {
  ctx.fillStyle = '#7a4aff';
  flameShape(x, y - 4, 13, 40);
  ctx.fillStyle = '#8affd8';
  flameShape(x, y - 2, 8, 28);
  ctx.fillStyle = '#1c1430';
  ell(x, y, 21, 18);
  ctx.fillStyle = '#6a5a90';
  ell(x - 1, y - 1, 18, 15);
  ctx.fillStyle = '#453a66';
  ell(x - 7, y - 5, 5, 4);
  ell(x + 6, y + 3, 6, 4.5);
  ell(x - 4, y + 7, 3, 2.4);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ell(x - 8, y - 10, 6, 2);
}

/** Barnacle's Cannonballs: a black iron ball with a lit fuse. */
function drawCannonball(x, y) {
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 4, y - 15);
  ctx.quadraticCurveTo(x + 8, y - 25, x + 14, y - 26);
  ctx.stroke();
  ctx.fillStyle = '#ff9f43';
  circle(x + 15, y - 27, 5 + Math.sin(T * 0.6));
  ctx.fillStyle = '#fff3a8';
  circle(x + 15, y - 27, 2.5);
  ctx.fillStyle = '#0c0c10';
  circle(x, y, 19);
  ctx.fillStyle = '#34343e';
  circle(x, y, 16.5);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ell(x - 6, y - 7, 5, 3.4);
}

/** The Dragon Cobra's Venom Rain: a big green drop of venom, point up. */
function drawVenomDrop(x, y) {
  const drop = (r, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 2.1);
    ctx.quadraticCurveTo(x + r * 0.35, y - r * 1.1, x + r * 0.88, y - r * 0.45);
    ctx.arc(x, y, r, -0.47, Math.PI + 0.47);
    ctx.quadraticCurveTo(x - r * 0.35, y - r * 1.1, x, y - r * 2.1);
    ctx.fill();
  };
  drop(17, '#274a08');
  drop(13.5, '#8fe01e');
  drop(8, '#c6ff3d');
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ell(x - 5, y - 3, 2.6, 4);
}

/* Fossil's Bone Spikes: the ground cracks and shakes with pebbles hopping, the tips of the bones poke out, then three
   giant bones stab up, knobbly ends on top, and sink back down. */
function drawBones(z) {
  const [edge, bone, shade] = LOOKS[z.kind].cols,
    up = z.t - z.warn,
    half = z.w / 2;
  /** A bone coming up at x, h tall and w wide, leaning a bit at the top. */
  const draw = (x, h, w, lean) => {
    const tx = x + lean,
      ty = GY - h;
    for (const [c, g] of [
      [edge, 3],
      [bone, 0],
    ]) {
      ctx.strokeStyle = ctx.fillStyle = c;
      ctx.lineWidth = w + 2 * g;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(x, GY + 4);
      ctx.lineTo(tx, ty + w);
      ctx.stroke();
      circle(tx - w * 0.55, ty + w * 0.8, w * 0.72 + g);
      circle(tx + w * 0.55, ty + w * 0.8, w * 0.72 + g);
    }
    ctx.strokeStyle = shade;
    ctx.lineWidth = w * 0.25;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.25, GY + 2);
    ctx.lineTo(tx + w * 0.25, ty + w * 1.6);
    ctx.stroke();
  };
  if (up < 0) {
    const k = z.t / z.warn;
    groundGlow(z, '255, 226, 150', k);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (const [dx, dy] of [
      [-1, 3],
      [-0.55, 7],
      [0.5, 7],
      [1, 2],
    ]) {
      ctx.moveTo(z.x, GY + 1);
      ctx.lineTo(z.x + dx * half * 0.5 * k + 3, GY + 1 + dy * 0.4);
      ctx.lineTo(z.x + dx * half * k, GY + 1 + dy);
    }
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? bone : shade;
      circle(z.x - half * 0.7 + i * half * 0.46, GY - 4 - Math.abs(Math.sin(T * 0.4 + i * 1.4)) * 11 * k, 3);
    }
    if (-up <= 14) for (const dx of [-0.6, 0, 0.6]) draw(z.x + dx * half, (12 * (14 + up)) / 14 + 4, 8, 0); // the tips
    return;
  }
  const h = z.h * spotUp(z);
  if (h < 6) return;
  draw(z.x - half * 0.6, h * 0.84, 11, -7);
  draw(z.x + half * 0.6, h * 0.8, 11, 7);
  draw(z.x, h, 14, 0);
}

/* Reef's Shark Attack: a pool of water swirls in front of Reef with a fin going round in it. Then a shark swims
   through the ground like it's water: its fin and its open mouth stick out, with a splash at the front. */
function drawShark(w) {
  const [edge, skin, white] = LOOKS[w.look].cols,
    out = (w.x0 - w.x) / w.speed; // frames since it set off
  const fin = (x, h, g, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - 12 - g, GY + 3);
    ctx.quadraticCurveTo(x - 4 - g, GY - h * 0.75 - g, x + 15 + g, GY - h - g);
    ctx.quadraticCurveTo(x + 8 + g, GY - h * 0.4, x + 15 + g, GY + 3);
    ctx.fill();
  };
  if (w.warn > 0 || out < 14) {
    const k = w.warn > 0 ? runUp(w) : 1 - out / 14;
    if (k > 0) {
      ctx.fillStyle = `rgba(90, 210, 255, ${(0.35 + 0.4 * k).toFixed(3)})`;
      ell(w.x0, GY + 3, 18 + 28 * k, 5 + 4 * k);
      ctx.strokeStyle = white;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(w.x0, GY + 3, (18 + 28 * k) * (0.5 + 0.5 * ((T / 26) % 1)), 4 + 3 * k, 0, 0, 6.2832);
      ctx.stroke();
      if (w.warn > 0) {
        const x = w.x0 + Math.cos(T * 0.12) * 20 * k;
        fin(x, 20 * k, 2.5, edge);
        fin(x, 20 * k, 0, skin);
      }
    }
  }
  if (w.warn > 0) return;
  const x = w.x,
    bob = Math.sin(T * 0.3) * 1.5;
  ctx.fillStyle = 'rgba(90, 210, 255, 0.75)'; // the water it swims in
  ell(x + 4, GY + 3, 46, 8);
  fin(x + 8, 43 + bob, 3, edge);
  fin(x + 8, 43 + bob, 0, skin);
  // its back, then its head with the mouth open
  for (const [c, g] of [
    [edge, 3],
    [skin, 0],
  ]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - 34 - g, GY - 14 + bob - g);
    ctx.quadraticCurveTo(x - 12, GY - 34 + bob - g, x + 14, GY - 18 + bob - g);
    ctx.quadraticCurveTo(x + 28 + g, GY - 10, x + 34 + g, GY + 4);
    ctx.lineTo(x - 22 - g, GY + 4);
    ctx.lineTo(x - 16 - g, GY - 8 + bob + g);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = white;
  for (let i = 0; i < 3; i++) {
    const tx = x - 31 + i * 6,
      ty = GY - 13 + bob + i * 1.8;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + 5, ty + 1);
    ctx.lineTo(tx + 2, ty + 7);
    ctx.fill();
  }
  circle(x - 13, GY - 19 + bob, 4);
  ctx.fillStyle = edge;
  circle(x - 14, GY - 19 + bob, 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'; // the splash
  for (let i = 0; i < 5; i++) {
    const f = (T * 0.06 + i / 5) % 1;
    circle(x - 24 - f * 14 + i * 3, GY - Math.sin(f * Math.PI) * 16, 3.2 - f * 1.6);
  }
}

/** Stinger's Bee Swarm: a buzzing ball of nine stripy bees. Its bottom stays above a ducking Red Eye's head. */
function beeSwarm(w, y, r, L) {
  const s = r / 30,
    [dark, gold, white] = L.cols;
  ctx.fillStyle = `rgba(${L.glow}, 0.22)`;
  ell(w.x - 3, y - 2, 32 * s, 24 * s);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + T * 0.05,
      d = 6 + (i % 3) * 8,
      x = w.x - 3 + (Math.cos(a) * d * 1.25 + Math.sin(T * 0.5 + i * 2) * 2) * s,
      by = y - 3 + (Math.sin(a) * d * 0.8 + Math.cos(T * 0.6 + i) * 2) * s;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    const flap = 3 + 2 * Math.abs(Math.sin(T * 0.9 + i));
    ell(x + 1 * s, by - 6 * s, 3 * s, flap * s);
    ctx.fillStyle = dark;
    ell(x, by, 9 * s, 6.5 * s);
    ctx.fillStyle = gold;
    ell(x, by, 7.5 * s, 5 * s);
    ctx.fillStyle = dark;
    ctx.fillRect(x - 1 * s, by - 4.6 * s, 2.4 * s, 9.2 * s);
    ctx.fillRect(x + 3 * s, by - 3.8 * s, 2 * s, 7.6 * s);
    circle(x - 5 * s, by - 1 * s, 1.4 * s);
    ctx.fillStyle = white;
    circle(x - 5.4 * s, by - 1.4 * s, 0.6 * s);
  }
}
