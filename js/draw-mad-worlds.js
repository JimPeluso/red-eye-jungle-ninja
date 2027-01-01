/* Drawing the mad moves of the bosses of Levels 24 to 30 (meteors, sharks, bone spikes, cannonballs, bees and venom
   rain) and 36 to 39 (the laser, the gong's sound wave, the clock hands and the ghost snakes). LOOKS (draw-mad.js) uses them, so this file loads before it. (Sugar's Chocolate Wave is Tide's curling wave in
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

/* ---------- Ninja City, Levels 36 to 39 ----------
   The three sweeps are ducks: nothing of theirs is drawn lower than 40 px above the ground. */
/** Gizmo's Laser Sweep: a long thin red beam with a white core. While it warns, a red ball of light charges up at
    Gizmo's eye and the beam grows out of it at the height it will fly. */
function drawLaser(w, y, r, L) {
  const [edge, red, core] = L.cols,
    s = Math.max(0, Math.min(1, r / 30)),
    x = w.x - 3,
    len = w.w * s;
  if (w.warn > 0 && B) {
    const k = 1 - w.warn / MAD_WARN,
      ex = B.hx - 24,
      ey = B.hy + 1;
    ctx.fillStyle = `rgba(${L.glow}, 0.3)`;
    circle(ex, ey, 10 + 14 * k);
    ctx.fillStyle = red;
    circle(ex, ey, 3 + 8 * k);
    ctx.fillStyle = core;
    circle(ex, ey, 1 + 4 * k);
    ctx.strokeStyle = red;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      // sparks drawn in towards the eye
      const a = i * 1.047 + T * 0.05,
        d = 14 + ((1 - ((T * 0.04 + i * 0.17) % 1)) * 22 + 4);
      ctx.moveTo(ex + Math.cos(a) * d, ey + Math.sin(a) * d);
      ctx.lineTo(ex + Math.cos(a) * (d + 7), ey + Math.sin(a) * (d + 7));
    }
    ctx.stroke();
  }
  ctx.fillStyle = `rgba(${L.glow}, 0.3)`;
  rr(x - len / 2 - 5, y - 11 * s, len + 10, 22 * s, 11 * s);
  for (const [c, h] of [
    [edge, 16],
    [red, 12],
    [core, 5],
  ]) {
    ctx.fillStyle = c;
    rr(x - len / 2, y - (h * s) / 2, len, h * s, (h * s) / 2);
  }
  ctx.fillStyle = core; // the bright front end
  circle(x - len / 2 + 6 * s, y, 5 * s);
}
/** Gong's Gong Blast: three big gold rings like a ((( of sound, filling the tall box that hurts. */
function drawGongWave(w, y, r, L) {
  const [edge, gold, shine] = L.cols,
    s = Math.max(0, Math.min(1, r / 30)),
    x = w.x - 3;
  ctx.fillStyle = `rgba(${L.glow}, 0.2)`;
  ell(x, y, 32 * s, 54 * s);
  ctx.lineCap = 'round';
  // [how far its middle is from x, half width, half height]: the biggest leads
  for (const [dx, rx, ry] of [
    [-1, 25, 47],
    [17, 20, 37],
    [31, 14, 26],
  ]) {
    const wob = 1 + 0.03 * Math.sin(T * 0.4 + dx);
    for (const [c, lw] of [
      [edge, 14],
      [gold, 9],
      [shine, 3],
    ]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = lw * s;
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y, rx * s * wob, ry * s, 0, Math.PI * 0.53, Math.PI * 1.47);
      ctx.stroke();
    }
  }
}
/** Tick-Tock's Clock Hands: a huge ornate minute hand swings across, then a short fat hour hand swings back. Each hangs
    from far above; the bottom 100 px (the part that hurts) is its fancy end. It comes down during the warning, and in
    the rest between them one lifts out and the other drops in. */
function drawClockHand(w, y, r, L) {
  const [edge, brass, shine] = L.cols,
    k = w.warn > 0 ? 1 - w.warn / MAD_WARN : 1,
    rest = w.rest || 0,
    lift = rest < 0.5 ? rest * 2 : (1 - rest) * 2,
    up = (1 - k) * (1 - k) * 420 + lift * 480,
    x = w.tip.x - 3,
    ty = w.tip.y - up,
    lean = Math.atan2(w.tip.x - w.pivot.x, w.tip.y - w.pivot.y),
    hour = w.hand === 'hour';
  /** Draws a shape twice, first fat in the edge colour, so the whole hand has one outline. */
  const inkedPath = (path, fill) => {
    ctx.beginPath();
    path();
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = edge;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const ring = (cx, cy, rad, thick) => {
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, 6.2832);
    ctx.strokeStyle = edge;
    ctx.lineWidth = thick + 6;
    ctx.stroke();
    ctx.strokeStyle = brass;
    ctx.lineWidth = thick;
    ctx.stroke();
  };
  ctx.save();
  ctx.translate(x, ty);
  ctx.rotate(-lean * 0.3); // it leans a little with the swing, round its tip
  // the rod or chains up to the pivot (in this leaning frame)
  const top = hour ? -190 : -96,
    px = w.pivot.x - x,
    py = w.pivot.y - ty,
    c = Math.cos(lean * 0.3),
    sn = Math.sin(lean * 0.3),
    rx = px * c - py * sn,
    ry = px * sn + py * c;
  for (const [col, lw] of [
    [edge, hour ? 11 : 20],
    [brass, hour ? 5 : 13],
  ]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (const dx of hour ? [-9, 9] : [0]) {
      ctx.moveTo(dx, top);
      ctx.lineTo(rx, ry);
    }
    ctx.stroke();
  }
  if (hour) {
    // short and fat: a thick blade with a big spade on the end
    inkedPath(() => {
      ctx.moveTo(-13, -60);
      ctx.lineTo(-19, -188);
      ctx.lineTo(19, -188);
      ctx.lineTo(13, -60);
    }, brass);
    ring(0, -190, 16, 10);
    inkedPath(() => {
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-10, -18, -33, -24, -27, -52);
      ctx.bezierCurveTo(-22, -74, -4, -70, -10, -96);
      ctx.lineTo(10, -96);
      ctx.bezierCurveTo(4, -70, 22, -74, 27, -52);
      ctx.bezierCurveTo(33, -24, 10, -18, 0, 0);
    }, brass);
    ctx.fillStyle = edge;
    circle(0, -44, 11);
    ctx.fillStyle = shine;
    circle(0, -44, 6);
  } else {
    // long and fancy: an arrow point, a big open ring and two curls
    inkedPath(() => {
      ctx.moveTo(0, 0);
      ctx.lineTo(-22, -40);
      ctx.lineTo(-7, -34);
      ctx.lineTo(-5, -48);
      ctx.lineTo(5, -48);
      ctx.lineTo(7, -34);
      ctx.lineTo(22, -40);
    }, brass);
    ring(0, -64, 17, 9);
    ring(-14, -88, 8, 5);
    ring(14, -88, 8, 5);
    inkedPath(() => {
      ctx.moveTo(-6, -82);
      ctx.lineTo(-6, -104);
      ctx.lineTo(6, -104);
      ctx.lineTo(6, -82);
    }, brass);
    ctx.fillStyle = shine;
    circle(0, -64, 5);
  }
  ctx.fillStyle = shine;
  ell(-4, -24, 2.5, 8);
  ctx.restore();
  // swoosh lines trailing behind it as it swings
  if (w.warn > 0 || up > 1 || Math.abs(w.vx) < 2) return;
  const back = -Math.sign(w.vx);
  ctx.strokeStyle = `rgba(${L.glow}, 0.55)`;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const [dy, len] of [
    [-78, 22],
    [-52, 36],
    [-26, 24],
  ]) {
    const sx = x + back * 36 - lean * dy * 0.3;
    ctx.moveTo(sx, w.tip.y + dy);
    ctx.lineTo(sx + back * len, w.tip.y + dy);
  }
  ctx.stroke();
}
/** Boo's Ghost Snakes: a pale glowing snake with a dark outline and a smiling face, as tall as its hit box. Where it
    sets off a ring of mist gathers first, and a pair of eyes opens in it. */
function drawGhostSnake(w) {
  const [edge, body, white] = LOOKS[w.look].cols,
    out = (w.x0 - w.x) / w.speed; // frames since it set off
  if (w.warn > 0 || out < 14) {
    const k = w.warn > 0 ? runUp(w) : 1 - out / 14;
    if (k > 0) {
      groundGlow({ x: w.x0, w: 44 + 40 * k }, '190, 225, 255', k);
      ctx.fillStyle = 'rgba(220, 240, 255, 0.5)';
      for (let i = 0; i < 4; i++) {
        const f = (T * 0.025 + i / 4) % 1;
        circle(w.x0 + (i - 1.5) * 15 + Math.sin(f * 6 + i) * 4, GY - 4 - f * 34 * k, (7 - f * 5) * k);
      }
      if (w.warn > 0 && k > 0.4)
        for (const dx of [-7, 7]) {
          ctx.fillStyle = edge;
          ell(w.x0 + dx, GY - 10, 5.5, 7 * k);
          ctx.fillStyle = white;
          circle(w.x0 + dx - 1.5, GY - 12, 2);
        }
    }
  }
  if (w.warn > 0) return;
  const head = w.x - w.w / 2 + 13,
    tail = w.x + w.w / 2,
    yAt = x => GY - 9 + Math.sin((x - w.x) * 0.15 + T * 0.4) * 2.5 * Math.min(1, (x - head) / 20),
    rad = x => 8.5 - (6 * Math.max(0, x - head - 8)) / (tail - head - 8);
  ctx.fillStyle = 'rgba(190, 225, 255, 0.25)'; // its glow
  ell(w.x - 4, GY - 14, w.w / 2 + 9, 19);
  ctx.fillStyle = 'rgba(210, 235, 255, 0.55)'; // wisps trailing behind
  for (let i = 0; i < 3; i++) circle(tail + 7 + i * 9 + ((T * 0.5) % 9), yAt(tail) - i * 3, 4.5 - i * 1.2);
  for (const [c, g] of [
    [edge, 3],
    [body, 0],
  ]) {
    ctx.fillStyle = c;
    for (let x = tail; x >= head; x -= 3) circle(x, yAt(x), rad(x) + g);
    ell(head, GY - 15, 13.5 + g, 12 + g); // the head, its top at the top of the hit box
  }
  ctx.fillStyle = white;
  for (let x = head + 16; x < tail - 4; x += 8) ell(x, yAt(x) - rad(x) * 0.35, rad(x) * 0.5, rad(x) * 0.3);
  // two big round eyes, rosy cheeks and a little grin
  for (const dx of [-7, 3]) {
    ctx.fillStyle = edge;
    ell(head + dx, GY - 18, 3.8, 4.8);
    ctx.fillStyle = white;
    circle(head + dx - 1.2, GY - 20, 1.7);
  }
  ctx.fillStyle = '#ff9ac0';
  ell(head + 8, GY - 12, 2.8, 2);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(head - 3, GY - 13, 5.5, 0.35, 2.6);
  ctx.stroke();
}
