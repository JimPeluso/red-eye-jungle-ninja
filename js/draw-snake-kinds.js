/* Drawing the newer snakes (kinds 11-15): their colours, sprites and animations, and the Fire Snake's flames. */
'use strict';
const NEW_SKIN = {
  drop: { o: '#2f4a12', a: '#a8c23a', b: '#c8d84a', s: '#5c7a1c', j: '#f0f5b0' },
  spring: { o: '#0e4a4a', a: '#ff9f43', b: '#2ec4b6', s: '#ffd166', j: '#ffe8c2' },
  fire: { o: '#4a0d06', a: '#b82a14', b: '#d63a18', s: '#ffd24a', j: '#ffd89a' },
  shield: { o: '#3a2410', a: '#8a6a3a', b: '#a07a4a', s: '#5c3e1c', j: '#e8d2a8' },
  ghost: { o: '#5a4a8a', a: '#d7c8ff', b: '#efe6ff', s: '#b8a6f0', j: '#ffffff' },
};
const newSkin = s =>
  s.drop
    ? NEW_SKIN.drop
    : s.spring
      ? NEW_SKIN.spring
      : s.fire
        ? NEW_SKIN.fire
        : s.shield
          ? NEW_SKIN.shield
          : s.ghost
            ? NEW_SKIN.ghost
            : null;

/** How see-through a Ghost Snake is right now (1 = solid). */
function ghostAlpha(s) {
  const k = ghostPhase(s);
  if (k < 110) return 1;
  if (k < 130) return 1 - ((k - 110) / 20) * 0.85;
  if (k < 180) return 0.15;
  return 0.15 + ((k - 180) / 20) * 0.85;
}

/* Drop Snake, still up on its vine: hangs head-down and sways; shakes hard just before it drops. */
function drawHanging(s, C) {
  const top = s.y - s.off - 62,
    shake = s.ns === 1 ? Math.sin(s.t * 1.4) * 3 : 0,
    sway = i => Math.sin(s.t * 0.05) * 5 * (i / 8) + shake;
  ctx.strokeStyle = '#2f5a14';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(s.x, TOP - 10);
  ctx.lineTo(s.x + sway(0), top);
  ctx.stroke();
  ctx.fillStyle = '#5aa52c';
  ell(s.x + 6, top - 40, 6, 3);
  ell(s.x - 6, top - 90, 6, 3);
  const pts = [];
  for (let i = 0; i <= 8; i++)
    pts.push([s.x + sway(i) + Math.sin(i * 0.9 + s.t * 0.1) * 2, top + i * 6.5, 8 - i * 0.25]);
  ctx.fillStyle = C.o;
  for (const [x, y, r] of pts) circle(x, y, r + 2.2);
  pts.forEach(([x, y, r], j) => {
    ctx.fillStyle = j % 2 ? C.a : C.b;
    circle(x, y, r);
  });
  const [hx, hy] = pts[8];
  ctx.fillStyle = C.o;
  ell(hx, hy + 8, 12, 14);
  ctx.fillStyle = C.b;
  ell(hx, hy + 8, 10, 12);
  ctx.fillStyle = s.ns === 1 ? '#ff3b30' : '#ffe14d';
  circle(hx - 4, hy + 10, 3);
  circle(hx + 4, hy + 10, 3);
  ctx.fillStyle = '#14110f';
  ell(hx - 4, hy + 10, 1, 2.4);
  ell(hx + 4, hy + 10, 1, 2.4);
  if (s.t % 70 < 12) {
    ctx.strokeStyle = '#e8302a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx, hy + 20);
    ctx.lineTo(hx, hy + 28);
    ctx.lineTo(hx - 3, hy + 32);
    ctx.moveTo(hx, hy + 28);
    ctx.lineTo(hx + 3, hy + 32);
    ctx.stroke();
  }
}

/* Spring Snake: a stack of rings with a head on top. Squashes while coiling, stretches in the air, wobbles on landing. */
function drawSpring(s, C) {
  const base = s.y - s.off;
  let k = 1;
  if (s.ns === 1) k = 1 - 0.42 * (1 - s.nt / 24);
  else if (s.ns === 2) k = 1.25;
  else if (s.nt > 0) k = 1 + Math.sin(s.nt * 0.9) * 0.12;
  if (!s.off) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ell(s.x, s.y + 1, 22, 4);
  }
  for (let i = 0; i < 5; i++) {
    const y = base - (6 + i * 9) * k;
    ctx.fillStyle = C.o;
    ell(s.x, y, 22 - i * 1.6, 7.5);
    ctx.fillStyle = i % 2 ? C.a : C.b;
    ell(s.x, y - 1, 20 - i * 1.6, 5.5);
  }
  const d = s.dir,
    hy = base - (6 + 5 * 9) * k - 8,
    hx = s.x + d * 6;
  ctx.fillStyle = C.o;
  ell(hx, hy, 15, 12);
  ctx.fillStyle = C.a;
  ell(hx, hy, 13, 10);
  ctx.fillStyle = C.j;
  ell(hx + d * 4, hy + 4, 8, 4);
  ctx.fillStyle = '#ffe14d';
  circle(hx + d * 5, hy - 3, 3.5);
  ctx.fillStyle = '#14110f';
  ell(hx + d * 5.5, hy - 3, 1.1, 2.6);
  if (s.ns === 1) {
    // "boing" lines while it winds up
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s.x + side * 28, base - 18);
      ctx.lineTo(s.x + side * 36, base - 30);
      ctx.stroke();
    }
  }
}

/** Extra bits drawn on top of a newer snake's body: the shield, the ghost's glow. */
function decorateNewSnake(s, hx, hy, d) {
  if (s.shield) {
    const near = p && Math.abs(p.x + 17 - s.x) < 220,
      x = hx + d * 10,
      y = hy - (near ? 8 : 4),
      r = near ? 19 : 17;
    ctx.fillStyle = s.inv > 0 ? '#fff6d0' : '#5c3e1c';
    circle(x, y, r + 3);
    ctx.fillStyle = '#b07a3c';
    circle(x, y, r);
    ctx.strokeStyle = '#7a5226';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.9, y - 5);
    ctx.lineTo(x + r * 0.9, y - 5);
    ctx.moveTo(x - r * 0.9, y + 5);
    ctx.lineTo(x + r * 0.9, y + 5);
    ctx.stroke();
    ctx.strokeStyle = '#c2261a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.45, 0.3, 5.6);
    ctx.stroke();
    ctx.fillStyle = '#ffd24a';
    circle(x, y, 3);
  }
  if (s.ghost) {
    // glowing eyes that stay visible even when it's faded
    const a = ctx.globalAlpha;
    ctx.globalAlpha = Math.max(a, 0.7);
    ctx.fillStyle = '#b8f2ff';
    circle(hx + d * 5, hy - 4, 5);
    ctx.fillStyle = '#ffffff';
    circle(hx + d * 5, hy - 4, 2.5);
    ctx.globalAlpha = a;
  }
}

/** A flame: a teardrop with its point up. */
function flameShape(x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.quadraticCurveTo(x - w, y - h * 0.6, x, y - h);
  ctx.quadraticCurveTo(x + w, y - h * 0.6, x + w, y);
  ctx.quadraticCurveTo(x, y + w * 0.6, x - w, y);
  ctx.fill();
}
/* The Fire Snake, at every size. The Fire Sword feeds it (s.grow 0 to FIRE_HUGE, js/snake-kinds.js), and each size
   looks different: 0 small with a flame crest; 1 fatter, more flames; 2 yellow cracks glow in its sides; 3 it rears
   up with horns and fire wings (now it flies and spits fireballs); 4 longer horns, burning tail (and hotter with each hit it
   holds, fireHeld); 5 HUGE, swelling until it pops. Its thick body
   stays about as big as its hit box (ebox); the thin tail sticks out past it, to 38 * fireScale each way. */
const FIRE_HEAD_Y = [13, 19, 26, 48, 52, 54]; // how high the head's middle is, by s.grow
/** How high above the ground a Fire Snake's drawing reaches, so its health bar sits above it (render.js). */
const fireTop = s => {
  const g = s.grow || 0;
  return FIRE_HEAD_Y[g] + 13 + 2.6 * g + (g >= 3 ? 18 + 2 * g : 10 + 2 * g);
};

/** A dashed circle made of short arcs: much cheaper to draw than a filled disc or a dashed line (for the iPad). */
function dashRing(x, y, r, col, lw, turn) {
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  for (let i = 0; i < 20; i++) {
    const a = turn + i * 0.31416;
    ctx.beginPath();
    ctx.arc(x, y, r, a, a + 0.2);
    ctx.stroke();
  }
}
/** The burst's reach, shown while it swells: a dashed ring, an orange one growing out from the snake to meet it, and a
    red flag on the ground at each end. When the two meet, it pops. */
function drawBurstWarning(s) {
  const k = 1 - s.boom / (s.fuse || FIRE_BOOM),
    x = s.x,
    y = s.y - 40,
    R = FIRE_BURST_R;
  dashRing(x, y, R, 'rgba(20,8,4,.8)', 8, T * 0.008);
  dashRing(x, y, R, '#ffd24a', 4, T * 0.008);
  dashRing(x, y, R * k, '#ff6a2a', 6, -T * 0.02);
  for (const side of [-1, 1]) {
    const fx = x + side * R;
    ctx.fillStyle = '#14110f';
    ctx.fillRect(fx - 3, s.y - 40, 6, 40);
    ctx.beginPath();
    ctx.moveTo(fx, s.y - 44);
    ctx.lineTo(fx + side * 26, s.y - 34);
    ctx.lineTo(fx, s.y - 22);
    ctx.fill();
    ctx.fillStyle = '#ff3b30';
    ctx.beginPath();
    ctx.moveTo(fx, s.y - 41);
    ctx.lineTo(fx + side * 21, s.y - 34);
    ctx.lineTo(fx, s.y - 25);
    ctx.fill();
  }
}

/** One of its fire wings: from (x, y) it spreads back towards the tail, `lift` radians up, with a ragged flame edge. */
function fireWing(x, y, d, span, lift, line, outer, inner) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(-d, 1);
  ctx.rotate(-lift);
  const wing = q => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(q * 0.3, -q * 0.5, q, -q * 0.42);
    ctx.quadraticCurveTo(q * 0.8, -q * 0.22, q * 0.9, 0);
    ctx.quadraticCurveTo(q * 0.66, -q * 0.1, q * 0.62, q * 0.2);
    ctx.quadraticCurveTo(q * 0.42, 0, q * 0.3, q * 0.22);
    ctx.quadraticCurveTo(q * 0.12, q * 0.12, 0, 0);
  };
  wing(span);
  ctx.strokeStyle = line;
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.fillStyle = outer;
  ctx.fill();
  ctx.translate(span * 0.1, -span * 0.04);
  wing(span * 0.62);
  ctx.fillStyle = inner;
  ctx.fill();
  ctx.restore();
}
function drawFireSnake(s, C) {
  const g = s.grow || 0,
    k = fireScale(s),
    d = s.dir,
    swell = s.boom > 0 ? 1 - s.boom / (s.fuse || FIRE_BOOM) : 0, // 0 to 1
    boom = s.boom > 0,
    held = fireHeld(s), // 0 to 3
    puffed = 1 + swell * 0.3,
    shakeX = boom ? Math.sin(T * 2.3) * (1.5 + swell * 6) : 0,
    half = ebox(s).w / 2,
    hr = (15 + 3.4 * g) * (1 + swell * 0.12), // head size, sideways
    hv = (11 + 2.7 * g) * (1 + swell * 0.12),
    x0 = s.x + shakeX,
    hx = x0 + d * (g ? half - hr * 0.55 : 30),
    hy = s.y - FIRE_HEAD_Y[g],
    tailX = x0 - d * (g ? 38 * k - 5 : 40),
    neckX = hx - d * hr * (g >= 3 ? 0.95 : 0.55),
    n = 10 + g,
    R = 10 + 2.9 * g,
    wig = 2 + g * 0.3,
    pts = [];
  if (boom) drawBurstWarning(s);
  if (g >= 3) {
    // a warm patch on the ground under a BIG one, smaller the higher it flies
    ctx.fillStyle = 'rgba(255,120,30,.22)';
    ell(x0, s.y, (half + 14) * (1 - s.off / 300), 7);
  }
  ctx.save();
  ctx.translate(0, -s.off);
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      rise = Math.pow(Math.max(0, (t - 0.68) / 0.32), 1.5), // the neck lifts to the head
      r = (t < 0.45 ? 4 + (R - 4) * (t / 0.45) : R - Math.max(0, t - 0.75) * R * 1.1) * (t > 0.3 ? puffed : 1),
      x = tailX + (neckX - tailX) * t,
      wave = Math.sin(s.t * 0.18 - (n - i) * 0.75) * wig * (1 - t * 0.6),
      y = s.y - r + Math.min(0, wave) - rise * Math.max(0, FIRE_HEAD_Y[g] - r - 2);
    pts.push([x, y, r]);
  }
  const wings = g >= 3 && !boom,
    [wx, wy] = pts[Math.round(n * 0.6)],
    span = 50 + 8 * (g - 3) + 4 * held,
    // how far up the wings are: beating in the air, swept up in a swoop, folded on the ground
    lift = s.ns === 3 ? 1 : s.off > 4 ? 0.35 + 0.65 * Math.sin(s.t * 0.3) : 0.3 + 0.06 * Math.sin(s.t * 0.08);
  if (wings)
    fireWing(wx + d * 9, wy - R * 0.5, d, span * (s.off > 4 ? 0.9 : 0.6), lift + 0.3, C.o, '#d9541a', '#ff9f43');
  ctx.fillStyle = C.o;
  for (const [x, y, r] of pts) circle(x, y, r + 2.4);
  // flames along its back, more and taller at each size (their feet are hidden by the body)
  const flames = 3 + Math.ceil(g / 2);
  for (let i = 0; i < flames; i++) {
    const [x, y, r] = pts[Math.round(n * (0.2 + (0.56 * i) / (flames - 1)))],
      h = (9 + 3 * g) * (1 + swell * 0.5 + held * 0.15) + Math.sin(T * 0.5 + i * 2) * (3 + g);
    ctx.fillStyle = '#ff8a2a';
    flameShape(x, y - r * 0.75, 4.5 + g * 0.7, h + 4);
    ctx.fillStyle = '#ffd24a';
    flameShape(x, y - r * 0.75, 2.5 + g * 0.4, h * 0.6);
  }
  if (g >= 4) {
    // its tail tip is on fire too
    ctx.fillStyle = '#ff9f43';
    flameShape(tailX, s.y - 4, 8, 20 + Math.sin(T * 0.7) * 5);
    ctx.fillStyle = '#ffe14d';
    flameShape(tailX, s.y - 4, 4, 11);
  }
  // back to front, each with its own outline edge and pale belly, so it reads as a snake's rings
  pts.forEach(([x, y, r], j) => {
    ctx.fillStyle = j % 2 ? C.a : C.b;
    circle(x, y, r);
    if (j % 2) return;
    ctx.fillStyle = C.j;
    ell(x, y + r * 0.68, r * 0.42, r * 0.2);
  });
  // a diamond on every third ring while small; from size 2 it's a glowing crack
  ctx.fillStyle = g >= 2 ? '#ffd24a' : '#ff9f43';
  pts.forEach(([x, y, r], j) => {
    if (j % 3 !== 1 || r < 6) return;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.65);
    ctx.lineTo(x + r * 0.32, y - r * 0.18);
    ctx.lineTo(x, y + r * 0.25);
    ctx.lineTo(x - r * 0.32, y - r * 0.18);
    ctx.fill();
  });
  // swelling: white-hot spots pulse faster and faster
  if (boom) {
    ctx.fillStyle = `rgba(255,245,160,${(0.15 + 0.5 * swell * (0.5 + 0.5 * Math.sin(swell * swell * 70))).toFixed(2)})`;
    pts.forEach(([x, y, r], j) => j > 2 && j % 2 && circle(x, y, r * 0.8));
  } else if (held) {
    // full of fire: the same spots glow, steadily, brighter with each hit
    ctx.fillStyle = `rgba(255,200,50,${(0.2 * held).toFixed(2)})`;
    pts.forEach(([x, y, r], j) => j > 2 && j % 2 && circle(x, y, r * 0.8));
  }
  if (wings) fireWing(wx, wy - R * 0.3, d, span * (s.off > 4 ? 1 : 0.7), lift, C.o, '#ff8a2a', '#ffd24a');
  // horns, from size 3
  if (g >= 3) {
    const len = 6 + 3.5 * (g - 2);
    for (const o of [-0.15, -0.65]) {
      const bx = hx + d * hr * o,
        by = hy - hv * 0.75;
      ctx.fillStyle = C.o;
      ctx.beginPath();
      ctx.moveTo(bx - d * 9, by + 4);
      ctx.quadraticCurveTo(bx - d * 9, by - len * 0.9, bx - d * (len + 3), by - len - 3);
      ctx.quadraticCurveTo(bx + d * 6, by - len * 0.6, bx + d * 8, by + 2);
      ctx.fill();
      ctx.fillStyle = '#ffe0a0';
      ctx.beginPath();
      ctx.moveTo(bx - d * 5, by + 1);
      ctx.quadraticCurveTo(bx - d * 6, by - len * 0.7, bx - d * len, by - len);
      ctx.quadraticCurveTo(bx + d * 3, by - len * 0.5, bx + d * 4, by);
      ctx.fill();
    }
  }
  const open = s.spit > 0 || boom || s.ns >= 2;
  ctx.fillStyle = C.o;
  ell(hx, hy, hr + 2.4, hv + 2.4);
  ctx.fillStyle = boom && Math.sin(swell * swell * 70) > 0 ? '#ffc04a' : C.b;
  ell(hx, hy, hr, hv);
  ctx.fillStyle = C.j;
  ell(hx + d * hr * 0.2, hy + hv * 0.45, hr * 0.65, hv * 0.4);
  // eyes: big and yellow; from size 3 a fierce brow
  const ex = hx + d * hr * 0.3,
    ey = hy - hv * 0.33,
    er = 3.6 + g * 0.8;
  ctx.fillStyle = C.o;
  circle(ex, ey, er + 1.6);
  ctx.fillStyle = boom ? '#ffffff' : '#ffe14d';
  circle(ex, ey, er);
  ctx.fillStyle = '#14110f';
  ell(ex + d, ey, er * 0.3, er * (boom ? 0.3 : 0.8));
  ctx.strokeStyle = C.o;
  ctx.lineWidth = 2.5 + g * 0.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ex - d * (er + 3), ey - er - (g >= 3 ? 5 : 3));
  ctx.lineTo(ex + d * (er + 1), ey - er + (g >= 3 ? 2 : 0));
  ctx.stroke();
  if (open) {
    // mouth wide open and glowing: the fireball grows in it before it flies
    const mx = hx + d * hr * 0.95,
      my = hy + hv * 0.35;
    ctx.fillStyle = '#3a0d12';
    ctx.beginPath();
    ctx.moveTo(mx + d * 3, my - hv * 0.4);
    ctx.lineTo(mx - d * hr * 0.6, my + 1);
    ctx.lineTo(mx + d * 2, my + hv * 0.55);
    ctx.fill();
    if (s.spit > 0) {
      const w = 1 - s.spit / FIRE_SPIT_WARN,
        r = 5 + w * 10;
      ctx.fillStyle = 'rgba(255,170,40,.35)';
      circle(mx + d * 4, my, r * 1.9);
      ctx.fillStyle = '#e8481c';
      circle(mx + d * 4, my, r);
      ctx.fillStyle = '#ffd24a';
      circle(mx + d * 4, my, r * 0.65);
      ctx.fillStyle = '#fffbe0';
      circle(mx + d * 4, my, r * 0.3);
      // sparks sucked in
      ctx.fillStyle = '#ffd24a';
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + T * 0.1,
          q = 34 * (1 - ((T / 14 + i / 6) % 1));
        circle(mx + d * 4 + Math.cos(a) * q, my + Math.sin(a) * q, 2.4);
      }
    }
  } else if (s.t % 80 < 14) {
    const tx = hx + d * hr;
    ctx.strokeStyle = '#ffb02a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx, hy + 3);
    ctx.lineTo(tx + d * 9, hy + 3);
    ctx.lineTo(tx + d * 13, hy);
    ctx.moveTo(tx + d * 9, hy + 3);
    ctx.lineTo(tx + d * 13, hy + 6);
    ctx.stroke();
  }
  // the warning mark, over a fireball, a swoop or a burst coming
  if (s.spit > 0 || boom || s.ns === 2) {
    const y = s.y - fireTop(s) - (s.hp < s.mhp ? 14 : 2) - (boom ? swell * 8 : 0);
    ctx.font = `${boom ? 40 : 30}px 'Lilita One',system-ui,sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#14110f';
    ctx.strokeText('!', hx, y);
    ctx.fillStyle = boom ? '#ff3b30' : '#ffe14d';
    ctx.fillText('!', hx, y);
  }
  ctx.restore();
}

/** A Fire Snake's fireball, flying (spits with v.ball). Its flames trail behind. */
function fireShot(v) {
  const back = v.vx > 0 ? -1 : 1;
  ctx.fillStyle = 'rgba(255,120,30,.3)';
  circle(v.x, v.y, 17);
  for (let i = 3; i >= 1; i--) {
    ctx.fillStyle = i > 1 ? '#e8481c' : '#ff9f43';
    circle(v.x + back * i * 9, v.y + Math.sin(T * 0.8 + i * 2) * 3, 10 - i * 2);
  }
  ctx.fillStyle = '#5a1408';
  circle(v.x, v.y, 12);
  ctx.fillStyle = '#ff6a2a';
  circle(v.x, v.y, 10);
  ctx.fillStyle = '#ffd24a';
  circle(v.x - back * 2, v.y, 6.5);
  ctx.fillStyle = '#fffbe0';
  circle(v.x - back * 3, v.y - 1, 3);
}
/* The Fire Snake's flames, on the ground or on the log it's on (z.y): flicker, then shrink away. */
function drawFlame(z) {
  const grow = Math.min(1, z.t / 6),
    left = Math.min(1, (z.warn + z.act + 14 - z.t) / 30),
    flick = 0.85 + Math.sin(T * 0.6 + z.x) * 0.15,
    h = z.h * grow * left * flick;
  ctx.fillStyle = '#e8481c';
  flameShape(z.x, (z.y ?? GY) + 2, z.w * 0.5, h);
  ctx.fillStyle = '#ff9f43';
  flameShape(z.x + 2, (z.y ?? GY) + 2, z.w * 0.34, h * 0.75);
  ctx.fillStyle = '#ffe14d';
  flameShape(z.x + 1, (z.y ?? GY) + 2, z.w * 0.18, h * 0.45);
}
