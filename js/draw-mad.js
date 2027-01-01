/* Drawing the mad moves: their looks (LOOKS), and each part's drawing: ground spots, sky drops, the big wave, the
   sweep, the roller, the runners and the night. */
'use strict';
/* Looks: how each mad move looks and lands, by the name in its `look` (MAD in mad.js). A new move that reuses a part
   usually needs only a new look here: colours, and for something new one small drawing.
   - Ground spots: draw(z) draws the whole spot, the warning and the eruption.
   - Sky drops: ring is the colour of the warning ring and the bits trickling down ('r, g, b'), draw(x, y) draws the
     thing that falls.
   - Ground spots and sky drops, when they go off (erupt() in mad.js): shake (how hard the screen shakes), dust
     (puffs), spark, bits (the colours of the bits that fly up) and sound.
   - Big wave: draw(w) draws it, using cols (curlWave: edge, body, shine and foam; mudWave: edge, body, shine and
     blobs).
   - Sweep: glow is the colour of the guide line and trail ('r, g, b'), cols the thing's own colours (dark to
     light), and draw(w, y, r, L) draws it at height y and size r (r is 30 when it's fully formed). Optional: wide
     (the guide line runs across the whole screen, not just up to it), line (the line's height above the ground
     instead of the middle of the thing) and trail: false (no fading trail behind it).
   - Roller: draw(w) draws it all.
   - Runners: draw(w) draws one: its warning where it sets off (while w.warn > 0), then on its way. When it sets off
     it lands like a ground spot (shake, dust, spark, bits, sound), plus bolt (lightning strikes there) and trail
     (dust puffs as it goes).
   - Night: night: true; draw(z) draws one stretch of what comes up out of the ground, over the dark (drawNight). */
const LOOKS = {
  vines: { draw: drawVines, shake: 6, dust: 10, sound: 'whoosh' }, // Moss
  lightning: { draw: drawLightning, shake: 5, spark: true, sound: 'zap' }, // Thunder
  flame: { draw: drawFlame }, // the Fire Snake's little flames are ground spots too (draw-snake-kinds.js)
  fireball: {
    ring: '255, 170, 60', // orange sparks
    draw: drawFireball,
    shake: 4,
    dust: 10,
    bits: ['#ff6a2a', '#ffd24a', '#e8481c'],
    sound: 'thud',
  }, // Ember
  rock: {
    ring: '232, 224, 200', // dusty pebbles
    draw: drawFallingRock,
    shake: 7,
    dust: 10,
    bits: ['#6b6f6c', '#8a8f8b', '#4f5450'],
    sound: 'thud',
  }, // Shadow
  water: { draw: curlWave, cols: ['#0b3a40', '#1f8f8a', '#56c7bf', '#e3fff7'] }, // Tide
  fang: { glow: '199, 162, 255', cols: ['#3a2258', '#c7a2ff', '#ffffff'], draw: crescent }, // Master Fang
  spikes: { draw: drawSpikeBall }, // the Spike King
  fog: { glow: '170, 120, 240', cols: ['#2e1656', '#8456cf', '#c4a2ff'], draw: cloud, bubbles: true }, // Venom
  mud: { draw: mudWave, cols: ['#2a1a0a', '#6b4a24', '#94703f', '#4a3016'] }, // Bog
  sand: { glow: '230, 190, 120', cols: ['#7a4a1a', '#d4a258', '#f6dca0'], draw: cloud, streaks: true }, // Dune
  crystal: {
    ring: '150, 225, 255', // glints of crystal light
    draw: drawCrystal,
    shake: 4,
    dust: 6,
    bits: ['#8ae0ff', '#ffffff', '#4a6ae0'],
    sound: 'clang',
  }, // Crystal
  firewall: { draw: fireWall, cols: ['#e8481c', '#ff9f43', '#ffe14d'] }, // Inferno
  gas: { glow: '150, 230, 80', cols: ['#1f4a0a', '#6cc22e', '#d4ff8a'], draw: cloud, bubbles: true }, // Toxic
  // geysers: glow is the colour of the spot on the ground ('r, g, b'), cols edge, body, middle and core
  lava: {
    draw: drawGeyser,
    glow: '255, 120, 40',
    cols: ['#2a0804', '#e8481c', '#ff9f43', '#ffe14d'],
    bubbles: true, // the ground bubbles (or, without this, ripples)
    shake: 6,
    bits: ['#ff6a2a', '#ffd24a', '#e8481c'],
    sound: 'whoosh',
  }, // Magma
  geyser: {
    draw: drawGeyser,
    glow: '50, 130, 210', // deep blue, so the white ripples show up on bright grass
    cols: ['#1a3a5a', '#3a8ad0', '#86c8f0', '#ffffff'],
    shake: 4,
    bits: ['#86c8f0', '#ffffff', '#3a8ad0'],
    sound: 'whoosh',
  }, // Splash
  // cols: outline, cap, cap shine, and the spots and stem
  mushroom: {
    draw: drawMushroom,
    cols: ['#3a0a10', '#e84a50', '#ff8a8a', '#fff4e0'],
    shake: 5,
    dust: 8,
    bits: ['#fff4e0', '#ff8a8a', '#e84a50'],
    sound: 'boing',
  }, // Spore
  // cols: the cloud's edge, body and top
  storm: { draw: drawStormCloud, cols: ['#2a3a4a', '#4a5a70', '#7a8aa0'], shake: 5, spark: true, sound: 'zap' }, // Cyclone
  // Ninja City (World 2): runners
  firecracker: { draw: drawFirecracker, dust: 6, bits: ['#ff4f6a', '#ffd24a', '#ffffff'], trail: 2, sound: 'crackle' }, // Neon
  // Shapeshifter bursts out of his hiding place: his head in the boss's purple shoots up out of a 90 px spot
  burst: {
    draw: drawBurst,
    shake: 7,
    dust: 12,
    bits: ['#8a62c4', '#4a2a7a', '#f0e0ff'],
    sound: 'thud',
  },
  // Ninja City, Levels 32 to 35. Lantern Drop and Smoke Bombs are both sky drops: the lantern glows warm and lands
  // with a ring, the bomb is black with a fuse and lands as a grey cloud.
  lantern: {
    ring: '255, 176, 58', // warm orange ring round the shadow
    draw: drawLanternDrop,
    shake: 3,
    dust: 4,
    bits: ['#ffb03a', '#ffe9a0', '#ff5a3a'],
    sound: 'crack',
  }, // Glow
  smokebomb: {
    ring: '150, 146, 180', // darker ring so it shows on the grey sky
    draw: drawSmokeBomb,
    shake: 2,
    dust: 14,
    bits: ['#ffffff', '#e8e6f4', '#8a86a0'],
    sound: 'pop',
  }, // Puff
  // slime: a gooey geyser (drawSlimeGeyser): a wobbly column with blobs, drips, a splat on top and puddles
  slime: {
    draw: drawSlimeGeyser,
    glow: '120, 220, 60',
    cols: ['#0e2e0a', '#3f9a2a', '#7ad048', '#d4ff8a'],
    bubbles: true,
    shake: 4,
    bits: ['#7ad048', '#d4ff8a', '#3f9a2a'],
    sound: 'spit',
  }, // Slime
  moonbeam: { draw: drawMoonbeam, shake: 3, sound: 'zap' }, // Luna
  // Ninja City, Levels 36 to 39 (their drawings are in js/draw-mad-worlds.js): three sweeps to duck and one runner.
  // `wide` runs the guide line across the whole screen, `line` sets its height above the ground.
  laser: { glow: '255, 70, 70', cols: ['#4a0610', '#ff2a2a', '#ffffff'], draw: drawLaser, wide: true, trail: false }, // Gizmo
  gongwave: {
    glow: '255, 200, 90',
    cols: ['#5a3008', '#e8a830', '#ffe6a0'],
    draw: drawGongWave,
    wide: true,
    line: 46,
    trail: false,
  }, // Gong
  // clockhand swings there and back: what its drawing uses (hand, pivot, tip, rest) is above hangHands() in mad.js
  clockhand: {
    glow: '255, 220, 120',
    cols: ['#101a34', '#d8ac40', '#fff0c0'],
    draw: drawClockHand,
    wide: true,
    line: 46,
    trail: false,
  }, // Tick-Tock
  ghostsnake: { draw: drawGhostSnake, cols: ['#2a4474', '#d0e8ff', '#ffffff'], sound: 'boo' }, // Boo
  trio: { draw: drawTrioRunner, dust: 8, trail: 2, sound: 'roar' }, // Shapeshifter: one per head, its colours
  // runners. twister cols: outline, body, swirls and leaves
  twister: {
    draw: drawTwister,
    cols: ['#2a3448', '#6a7a92', '#dfe8f2', '#3f8f3a'],
    dust: 8,
    trail: 2,
    sound: 'whoosh',
  }, // Storm
  // cols: outline, stones and their shine; the hump itself is the arena's own dirt and grass
  quake: {
    draw: drawQuake,
    cols: ['#2a1a0a', '#8a8f8b', '#c8ccc8'],
    shake: 10,
    dust: 14,
    bits: ['#6b6f6c', '#8a8f8b', '#4f5450'],
    trail: 2,
    sound: 'thud',
  }, // Rex
  // cols: glow ('r, g, b'), lightning, its white core
  shock: {
    draw: drawShockRing,
    cols: ['255, 225, 77', '#ffe14d', '#fffde0'],
    shake: 6,
    spark: true,
    bolt: true,
    sound: 'zap',
  }, // Bolt
  // cols: outline, body, glow (a bright outline, so they show up on a night level)
  shade: { draw: drawShade, cols: ['#05081a', '#24346a', '#b0ff6a'], sound: 'hiss' }, // Nightshade
  gold: {
    ring: '255, 214, 90', // glints of gold
    draw: drawBigCoin,
    shake: 4,
    dust: 6,
    bits: ['#ffc928', '#d98a0b', '#fff3b0'],
    sound: 'clang',
  }, // Goldscale
  // cols: thorn, its edge, the glow at its tip, the row behind
  thorns: {
    draw: drawThorns,
    night: true,
    cols: ['#1e1038', '#8a66d8', '#e0ccff', '#0d0720'],
    shake: 8,
    sound: 'thud',
  }, // Dusk
  // Worlds 24 to 30: their drawings are in js/draw-mad-worlds.js
  meteor: {
    ring: '190, 150, 255', // purple sparks
    draw: drawMeteor,
    shake: 5,
    dust: 8,
    bits: ['#9a7cff', '#8affd8', '#5a4a7a'],
    sound: 'thud',
  }, // Nova
  choco: { draw: curlWave, cols: ['#3a1808', '#7a3e1a', '#b4713c', '#fff0dc'] }, // Sugar
  shark: {
    draw: drawShark,
    cols: ['#0c2a44', '#5f8fb0', '#e8f6ff'], // outline, skin, belly and teeth
    dust: 8,
    trail: 2,
    sound: 'whoosh',
  }, // Reef
  bones: {
    draw: drawBones,
    cols: ['#4a3a26', '#f3ead0', '#c9b88e'], // outline, bone, shade
    shake: 7,
    dust: 10,
    bits: ['#f3ead0', '#c9b88e', '#7a5a3a'],
    sound: 'thud',
  }, // Fossil
  cannonball: {
    ring: '255, 214, 120', // sparks from the cannon
    draw: drawCannonball,
    shake: 7,
    dust: 12,
    bits: ['#2a2a30', '#ff9f43', '#6b6f78'],
    sound: 'boom',
  }, // Barnacle
  bees: { glow: '255, 200, 40', cols: ['#2a1a04', '#ffc21a', '#ffffff'], draw: beeSwarm }, // Stinger
  venomdrop: {
    ring: '170, 255, 70', // venom dripping down
    draw: drawVenomDrop,
    shake: 3,
    dust: 4,
    bits: ['#c6ff3d', '#7ac81e', '#3d6b12'],
    sound: 'spit',
  }, // the Dragon Cobra
};

function drawZones() {
  for (const z of zones)
    if (z.x < cam - 300 || z.x > cam + viewW + 300)
      continue; // off screen: nothing to draw
    else if (z.sky) drawSkyDrop(z, LOOKS[z.kind]);
    else if (!LOOKS[z.kind].night) LOOKS[z.kind].draw(z); // Nightfall's thorns are drawn over the dark (drawNight)
}
/* Moss's Vine Grab: a patch of leaves that rustles harder as the vines get closer, then four vines shoot up,
   sway, and sink back down. */
function drawVines(z) {
  const up = z.t - z.warn;
  if (up < 0) {
    const k = z.t / z.warn;
    ctx.fillStyle = 'rgba(40, 90, 20, 0.35)';
    ell(z.x, GY + 3, z.w / 2, 7);
    for (let i = 0; i < 5; i++) {
      const x = z.x - z.w / 2 + 10 + (i * (z.w - 20)) / 4;
      const wig = Math.sin(T * 0.9 + i * 1.7) * (0.08 + 0.3 * k);
      ctx.save();
      ctx.translate(x, GY + 2);
      ctx.rotate((i - 2) * 0.32 + wig);
      ctx.fillStyle = '#1d3d0f';
      ell(0, -9, 6.5, 12.5);
      ctx.fillStyle = i % 2 ? '#5aa52c' : '#7cc63f';
      ell(0, -9, 5, 11);
      ctx.restore();
    }
    return;
  }
  const rise = Math.min(1, up / 6);
  const sink = Math.min(1, (z.warn + z.act + 14 - z.t) / 14);
  const h = z.h * rise * sink;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const x = z.x - z.w / 2 + 12 + (i * (z.w - 24)) / 3;
    const sway = Math.sin(T * 0.2 + i * 1.3) * 6;
    ctx.beginPath();
    ctx.moveTo(x, GY + 4);
    ctx.quadraticCurveTo(x - 12 + sway, GY - h * 0.5, x + sway, GY - h);
    ctx.strokeStyle = '#1d3d0f';
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.strokeStyle = i % 2 ? '#4f9a2a' : '#62b034';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = '#86cc4e';
    ell(x + sway + 7, GY - h * 0.62, 7, 3.5);
    ell(x + sway - 7, GY - h * 0.34, 7, 3.5);
    ctx.fillStyle = '#d9f27a';
    circle(x + sway, GY - h, 3.5);
  }
}

/* Thunder's Lightning Call: a circle on the ground that glows and crackles (a gentle pulse, no flashing), then a bolt. */
function drawLightning(z) {
  const up = z.t - z.warn;
  if (up < 0) {
    const k = z.t / z.warn,
      pulse = 0.6 + 0.4 * Math.sin(z.t * 0.25);
    ctx.fillStyle = `rgba(255, 236, 120, ${(0.12 + 0.3 * k * pulse).toFixed(3)})`;
    ell(z.x, GY + 2, z.w / 2, 8);
    ctx.strokeStyle = `rgba(255, 245, 170, ${(0.35 + 0.5 * k).toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(z.x, GY + 2, z.w / 2, 8, 0, 0, 6.2832);
    ctx.stroke();
    if (z.t % 8 < 4) {
      ctx.strokeStyle = `rgba(255, 250, 200, ${(0.4 + 0.5 * k).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const x = z.x + Math.sin(z.t * 1.7) * z.w * 0.3;
      ctx.moveTo(x, GY - 2);
      ctx.lineTo(x + 5, GY - 10);
      ctx.lineTo(x - 2, GY - 14);
      ctx.lineTo(x + 4, GY - 22);
      ctx.stroke();
    }
    return;
  }
  if (up < z.act) bolt({ x: z.x, y: GY, life: Math.max(1, z.act - up) });
}

/** The top half of an ellipse, sitting on y: a bump coming up out of the ground. */
function dome(x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, Math.PI, 2 * Math.PI);
  ctx.fill();
}
/** A spot on the ground, glowing in the look's colour and ringed so it shows up on any ground (steady, no flashing). */
function groundGlow(z, rgb, k) {
  ctx.fillStyle = `rgba(${rgb}, ${(0.15 + 0.35 * k).toFixed(3)})`;
  ell(z.x, GY + 2, z.w / 2, 7);
  ctx.strokeStyle = `rgba(${rgb}, ${(0.35 + 0.5 * k).toFixed(3)})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(z.x, GY + 2, z.w / 2, 8, 0, 0, 6.2832);
  ctx.stroke();
}
/** Shapeshifter's Burst: the spot glows and rumbles, then a purple neck and head shoot up out of it and sink back. */
function drawBurst(z) {
  const up = z.t - z.warn;
  if (up < 0) {
    groundGlow(z, '190, 120, 255', z.t / z.warn);
    ctx.fillStyle = '#150a24';
    for (let i = 0; i < 4; i++) ell(z.x + (i - 1.5) * 18 + Math.sin(z.t * 1.3 + i) * 2, GY + 2, 6, 2.5);
    return;
  }
  const h = z.h * spotUp(z),
    C = finalBoss().col,
    hy = GY - h + 53;
  if (h < 4) return;
  ctx.fillStyle = '#2b2150';
  ell(z.x, GY + 3, z.w / 2 + 6, 9);
  neckTube(z.x + 6, GY + 8, z.x + 6, Math.min(hy, GY - 30), C);
  headDraw(z.x, Math.min(hy, GY - 30), C, { acting: true, warn: 0, max: 0 });
}
/** How far a ground spot is up once it erupts: shoots up over 6 frames, then sinks back over the last 14. */
const spotUp = z => Math.min(1, (z.t - z.warn) / 6) * Math.min(1, (z.warn + z.act + 14 - z.t) / 14);

/* Magma's Lava Geysers and Splash's Geysers: the spot bubbles (lava) or ripples (water), more and more, and bulges
   up just before it gushes. Then a column as wide as the spot shoots up, with a frothy top and drops falling off it,
   and sinks back down. */
function drawGeyser(z) {
  const L = LOOKS[z.kind],
    [edge, body, mid, core] = L.cols,
    up = z.t - z.warn,
    half = z.w / 2;
  if (up < 0) {
    const k = z.t / z.warn;
    groundGlow(z, L.glow, k);
    if (L.bubbles)
      // bubbles that grow and pop, bigger as it gets closer
      for (let i = 0; i < 5; i++) {
        const f = ((z.t + i * 7) % 16) / 16,
          r = f * (2 + 4 * k),
          x = z.x + (i - 2) * half * 0.36;
        ctx.fillStyle = edge;
        circle(x, GY - f * 4, r + 1.5);
        ctx.fillStyle = i % 2 ? mid : core;
        circle(x, GY - f * 4, r);
      }
    else
      // rings of ripples spreading out from the middle
      for (let i = 0; i < 3; i++) {
        const f = (z.t / 24 + i / 3) % 1;
        ctx.strokeStyle = `rgba(255, 255, 255, ${((1 - f) * (0.45 + 0.5 * k)).toFixed(3)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(z.x, GY + 2, half * (0.15 + 0.85 * f), 2 + 6 * f, 0, 0, 6.2832);
        ctx.stroke();
      }
    if (-up <= 12) {
      // it bulges up just before it gushes
      const d = ((12 + up) / 12) * 14;
      ctx.fillStyle = edge;
      dome(z.x, GY - 2, half * 0.45 + 3, d + 3);
      ctx.fillStyle = body;
      dome(z.x, GY - 2, half * 0.45, d);
      ctx.fillStyle = core;
      ell(z.x - 4, GY - 2 - d * 0.6, 4, d * 0.15);
    }
    return;
  }
  const h = z.h * spotUp(z);
  // its sides wobble a little as it gushes, and it narrows a bit towards the top
  const side = (wide, s, i) => {
    const y = (h * i) / 8;
    return [z.x + s * wide * (1 - (0.12 * y) / z.h) + Math.sin(T * 0.45 + i * 0.9 + s) * 2.5, GY + 4 - y];
  };
  const column = (wide, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) ctx.lineTo(...side(wide, -1, i));
    for (let i = 8; i >= 0; i--) ctx.lineTo(...side(wide, 1, i));
    ctx.closePath();
    ctx.fill();
  };
  ctx.fillStyle = body;
  dome(z.x, GY + 2, half + 10, 9); // a splash round its foot
  column(half + 3, edge);
  column(half, body);
  column(half * 0.6, mid);
  column(half * 0.25, core);
  // the frothy top, bobbing
  const top = GY + 4 - h,
    froth = [
      [-0.55, 4, 0.42],
      [0.55, 4, 0.42],
      [-0.2, -4, 0.48],
      [0.25, -2, 0.44],
    ];
  for (const [c, grow] of [
    [edge, 3],
    [body, 0],
  ])
    froth.forEach(([dx, dy, r], i) => {
      ctx.fillStyle = c;
      circle(z.x + dx * half, top + dy + Math.sin(T * 0.4 + i * 1.7) * 2, r * half + grow);
    });
  ctx.fillStyle = mid;
  circle(z.x - 4, top - 4, half * 0.3);
  ctx.fillStyle = core;
  circle(z.x - 8, top - 8, half * 0.14);
  // drops falling off both sides
  if (h > 30)
    for (let i = 0; i < 6; i++) {
      const f = ((up + i * 4) % 22) / 22,
        s = i % 2 ? 1 : -1;
      ctx.fillStyle = i % 3 ? body : mid;
      circle(z.x + s * (half * 0.8 + f * 24), Math.min(GY, top + f * f * h), 4 - f * 2);
    }
}

/** Slime's Geysers: the spot bubbles with slime and bulges, then a wobbly, lumpy column of goo shoots up (the same
    width and height as any geyser), with blobs bulging off its sides, drips falling off it, a splat on top, and
    puddles round its foot. Flat shapes only. */
function drawSlimeGeyser(z) {
  const [edge, body, mid, core] = LOOKS[z.kind].cols,
    up = z.t - z.warn,
    half = z.w / 2,
    blob = (x, y, r) => {
      ctx.fillStyle = edge;
      circle(x, y, r + 2.5);
      ctx.fillStyle = body;
      circle(x, y, r);
    };
  if (up < 0) {
    const k = z.t / z.warn;
    groundGlow(z, LOOKS[z.kind].glow, k);
    // a gooey puddle that spreads, with fat bubbles rising and popping
    ctx.fillStyle = edge;
    ell(z.x, GY + 3, half * (0.5 + 0.4 * k) + 3, 8);
    ctx.fillStyle = body;
    ell(z.x, GY + 3, half * (0.5 + 0.4 * k), 6);
    for (let i = 0; i < 6; i++) {
      const f = ((z.t + i * 5) % 20) / 20,
        r = 2 + f * (3 + 5 * k),
        x = z.x + (i - 2.5) * half * 0.3;
      blob(x, GY - f * 10, r);
      ctx.fillStyle = core;
      circle(x - r * 0.3, GY - f * 10 - r * 0.3, Math.max(1, r * 0.28));
    }
    if (-up <= 12) {
      // it swells into a wobbling lump just before it gushes
      const d = ((12 + up) / 12) * 16,
        w = Math.sin(T * 0.5) * 2;
      blob(z.x, GY - d * 0.4, half * 0.4 + w);
      blob(z.x - half * 0.3, GY - d * 0.2, half * 0.25);
      blob(z.x + half * 0.3 + w, GY - d * 0.25, half * 0.22);
      ctx.fillStyle = core;
      circle(z.x - 5, GY - d * 0.6, 3);
    }
    return;
  }
  const h = z.h * spotUp(z),
    top = GY + 4 - h,
    sp = Math.min(1, (up + 6) / 10); // the puddles spread as it gushes
  // gooey puddles where it lands, with a few blobs in them
  ctx.fillStyle = edge;
  ell(z.x, GY + 4, half + 26 * sp + 3, 10);
  ell(z.x - half - 22 * sp, GY + 6, 15 * sp + 1, 6);
  ell(z.x + half + 26 * sp, GY + 6, 12 * sp + 1, 5);
  ctx.fillStyle = body;
  ell(z.x, GY + 4, half + 26 * sp, 7.5);
  ell(z.x - half - 22 * sp, GY + 6, 13 * sp, 4);
  ell(z.x + half + 26 * sp, GY + 6, 10 * sp, 3);
  ctx.fillStyle = mid;
  ell(z.x - half * 0.5, GY + 2, half * 0.4, 2.5);
  if (h < 4) return;
  // the column: lumpy and wobbling, thinner in places
  const lump = (s, i) => {
    const y = (h * i) / 8,
      w = half * (1 - 0.1 * (y / z.h)) * (1 + 0.16 * Math.sin(T * 0.3 + i * 1.3 + s * 1.7));
    return [z.x + s * w + Math.sin(T * 0.4 + i * 0.8) * 3, GY + 4 - y];
  };
  const column = (k, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const [x, y] = lump(-1, i);
      ctx.lineTo(z.x + (x - z.x) * k, y);
    }
    for (let i = 8; i >= 0; i--) {
      const [x, y] = lump(1, i);
      ctx.lineTo(z.x + (x - z.x) * k, y);
    }
    ctx.closePath();
    ctx.fill();
  };
  column(1.12, edge);
  column(1, body);
  column(0.55, mid);
  // blobs bulging off the sides, wobbling in and out
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1,
      y = GY - h * (0.1 + i * 0.14),
      [x] = lump(s, 8 * (0.1 + i * 0.14)),
      r = half * (0.3 + 0.05 * ((i * 3) % 4)) + Math.sin(T * 0.35 + i * 2) * 1.5;
    blob(x + s * r * 0.5, y, r);
    ctx.fillStyle = mid;
    circle(x + s * r * 0.3 - r * 0.2, y - r * 0.25, r * 0.4);
  }
  // shine streaks down the column
  ctx.fillStyle = core;
  for (let i = 0; i < 3; i++) {
    const y = top + h * (0.2 + i * 0.28);
    ell(z.x - half * 0.3, y, 3, Math.min(12, h * 0.1) + 2);
  }
  // a big splat on top: a fat blob with lobes
  const ty = top + Math.sin(T * 0.4) * 2;
  [
    [0, -6, 0.62],
    [-0.62, 2, 0.38],
    [0.62, 0, 0.42],
    [-0.25, -14, 0.38],
    [0.3, -12, 0.34],
  ].forEach(([dx, dy, r], i) => blob(z.x + dx * half + Math.sin(T * 0.3 + i) * 2, ty + dy, r * half));
  ctx.fillStyle = mid;
  circle(z.x - half * 0.15, ty - 10, half * 0.28);
  ctx.fillStyle = core;
  circle(z.x - half * 0.28, ty - 15, half * 0.12);
  // drips sliding off the sides and falling, each a round drop with a tail
  if (h > 30)
    for (let i = 0; i < 7; i++) {
      const f = ((up + i * 5) % 26) / 26,
        s = i % 2 ? 1 : -1,
        x = z.x + s * (half * (0.75 + 0.12 * (i % 3)) + f * 5),
        y = Math.min(GY, top + 10 + f * f * (h - 10)),
        r = 5 - f * 2;
      ctx.fillStyle = edge;
      circle(x, y, r + 1.5);
      ctx.fillRect(x - 1.5, y - r * 2.2, 3, r * 2);
      ctx.fillStyle = body;
      circle(x, y, r);
      ctx.fillRect(x - 0.5, y - r * 2, 1.5, r * 1.8);
    }
}

/* Spore's Mushroom Pop: the ground bulges into a bump that wobbles harder and harder, cracks, and puffs out spores;
   just before it pops, the top of a red cap peeks out. Then a giant spotted mushroom springs up, boings, and sinks
   back down. */
function drawMushroom(z) {
  const [edge, cap, shine, cream] = LOOKS[z.kind].cols,
    up = z.t - z.warn,
    half = z.w / 2;
  if (up < 0) {
    const k = z.t / z.warn,
      wob = Math.sin(z.t * 0.55) * (0.05 + 0.15 * k), // a slow sway that grows, no flashing
      rx = half * (0.6 + 0.4 * k) * (1 + wob),
      ry = (3 + 11 * k) * (1 - wob),
      [, l1, l2] = PAL.lip; // the bump is the ground's own colour, outlined so it shows
    groundGlow(z, '232, 74, 80', k);
    ctx.fillStyle = edge;
    dome(z.x, GY - 4, rx + 2.5, ry + 2.5);
    ctx.fillStyle = l1;
    dome(z.x, GY - 4, rx, ry);
    ctx.fillStyle = l2;
    ell(z.x - rx * 0.35, GY - 4 - ry * 0.6, rx * 0.22, Math.max(1, ry * 0.18));
    if (k > 0.25) {
      // cracks in the bump
      const c = Math.min(1, (k - 0.25) / 0.5);
      ctx.strokeStyle = edge;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const a of [-0.9, 0, 0.8]) {
        ctx.moveTo(z.x + a * 4, GY - 4 - ry);
        ctx.lineTo(z.x + a * (4 + rx * 0.5 * c), GY - 4 - ry * (1 - 0.6 * c));
      }
      ctx.stroke();
    }
    // spores puffing out
    for (let i = 0; i < 4; i++) {
      const f = ((z.t + i * 9) % 30) / 30;
      ctx.fillStyle = `rgba(255, 244, 224, ${((1 - f) * (0.45 + 0.5 * k)).toFixed(3)})`;
      circle(z.x + (i - 1.5) * 9 + Math.sin(f * 6 + i) * 3, GY - 4 - ry - f * 34, 3.4 - f * 1.6);
    }
    if (-up <= 12) {
      // the top of the cap peeks out
      const d = ((12 + up) / 12) * 10;
      ctx.fillStyle = edge;
      dome(z.x, GY - 4 - ry * 0.6, half * 0.5 + 3, d + 3);
      ctx.fillStyle = cap;
      dome(z.x, GY - 4 - ry * 0.6, half * 0.5, d);
      ctx.fillStyle = cream;
      circle(z.x - 5, GY - 4 - ry * 0.6 - d * 0.5, 2.5);
    }
    return;
  }
  const h = z.h * spotUp(z),
    boing = 1 + 0.2 * Math.sin(up * 0.7) * Math.max(0, 1 - up / 24), // it springs like a jelly when it pops up
    ch = Math.min(34, h * 0.4) * boing, // the cap's height
    cw = (half + 6) * (1 + (1 - boing) * 0.8), // and half its width: wider when it squashes
    base = GY + 4 - h + ch, // the bottom of the cap
    sw = half * 0.36;
  // the stem
  ctx.fillStyle = edge;
  rr(z.x - sw - 3, base - 6, 2 * sw + 6, GY + 10 - base, sw * 0.7);
  ctx.fillStyle = cream;
  rr(z.x - sw, base - 6, 2 * sw, GY + 10 - base, sw * 0.6);
  ctx.fillStyle = 'rgba(160, 110, 90, 0.25)';
  rr(z.x + sw * 0.2, base, sw * 0.6, GY - base, sw * 0.3);
  // the cap: gills underneath, then the dome with its spots
  ctx.fillStyle = edge;
  ell(z.x, base, cw + 3, 8);
  ctx.fillStyle = '#e8c8b8';
  ell(z.x, base, cw * 0.9, 5);
  ctx.fillStyle = edge;
  dome(z.x, base, cw + 3, ch + 3);
  ctx.fillStyle = cap;
  dome(z.x, base, cw, ch);
  ctx.fillStyle = shine;
  ell(z.x - cw * 0.4, base - ch * 0.62, cw * 0.22, ch * 0.14);
  ctx.fillStyle = cream;
  for (const [dx, dy, r] of [
    [-0.55, 0.3, 0.13],
    [0.05, 0.72, 0.15],
    [0.55, 0.35, 0.12],
    [-0.15, 0.25, 0.09],
  ])
    ell(z.x + dx * cw, base - dy * ch, r * cw, r * cw * 0.75 * Math.min(1, ch / 20));
}

/* Cyclone's Lightning Clouds: a storm cloud gathers high over the spot, with rain falling from it, a slow glow
   inside (no flashing) and its shadow ringed on the ground. Then lightning strikes down from the cloud, and it
   shrinks away. */
function drawStormCloud(z) {
  const [dark, mid, light] = LOOKS[z.kind].cols,
    up = z.t - z.warn,
    k = Math.min(1, z.t / z.warn),
    fade = up < 0 ? Math.min(1, z.t / 12) : Math.min(1, (z.warn + z.act + 14 - z.t) / 14),
    s = up < 0 ? 0.3 + 0.7 * Math.min(1, z.t / 20) : fade, // the cloud grows as it gathers, then shrinks away
    cy = GY - 290, // well above a jump
    puffs = [
      [0, 0, 30],
      [-30, 8, 22],
      [30, 8, 22],
      [-14, -16, 22],
      [16, -14, 20],
      [-46, 14, 14],
      [46, 14, 14],
    ];
  ctx.save();
  ctx.globalAlpha *= fade; // the shadow and the rain fade in and out; the cloud itself stays solid
  groundGlow(z, '60, 80, 120', k); // the cloud's shadow
  if (up < 0) {
    // rain falling from the cloud onto the spot
    ctx.strokeStyle = 'rgba(150, 175, 220, 0.5)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const fall = GY - cy - 34;
    for (let i = 0; i < 6; i++) {
      const x = z.x - z.w / 2 + 8 + (i * (z.w - 16)) / 5,
        y = cy + 24 + ((z.t * 6 + i * 37) % fall);
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y + 12);
    }
    ctx.stroke();
  }
  ctx.restore();
  // each layer of the cloud is one shape: its edge, its body, and the light on top
  const layer = (c, list, dx0, dy0, grow, size) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    for (const [dx, dy, r] of list) {
      const x = z.x + (dx + dx0) * s,
        y = cy + (dy + dy0) * s;
      ctx.moveTo(x + (r * size + grow) * s, y);
      ctx.arc(x, y, (r * size + grow) * s, 0, 6.2832);
    }
    ctx.fill();
  };
  layer(dark, puffs, 0, 0, 3, 1);
  layer(mid, puffs, 0, 0, 0, 1);
  layer(light, puffs.slice(0, 5), -4, -6, 0, 0.45);
  if (up < 0) {
    ctx.fillStyle = `rgba(255, 240, 150, ${(0.1 + 0.3 * k * (0.75 + 0.25 * Math.sin(z.t * 0.15))).toFixed(3)})`;
    ell(z.x, cy + 8 * s, 24 * s, 12 * s);
  }
  if (up >= 0 && up < z.act) bolt({ x: z.x, y: GY, top: cy + 20, life: Math.max(1, z.act - up) });
}

/* Sky drops (Fire Rain, Cave-in): a shadow grows on the ground with bits trickling down onto it, then the thing
   drops in during the last 12 frames of the warning, lands, and fades. */
function drawSkyDrop(z, L) {
  const up = z.t - z.warn;
  if (up < 0) {
    const k = Math.min(1, z.t / Math.min(z.warn, 48)),
      rx = (z.w / 2) * (0.4 + 0.6 * k),
      rgb = L.ring;
    ctx.fillStyle = `rgba(0, 0, 0, ${(0.15 + 0.3 * k).toFixed(3)})`;
    ell(z.x, GY + 2, rx, 6);
    // a bright ring round the shadow, so it shows up on dark ground too (steady, never flashing)
    ctx.strokeStyle = `rgba(${rgb}, ${(0.35 + 0.55 * k).toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(z.x, GY + 2, rx + 2, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (-up <= 12) {
      const f = 1 - -up / 12;
      L.draw(z.x, TOP + (GY - 22 - TOP) * f * f);
    } else {
      // pebbles or sparks trickling down onto the spot: something is coming from up there
      ctx.fillStyle = `rgba(${rgb}, ${(0.4 + 0.5 * k).toFixed(3)})`;
      const fall = GY - 10 - TOP;
      for (let i = 0; i < 4; i++)
        circle(z.x + ((i * 23) % 36) - 18, TOP + ((z.t * 5 + i * fall * 0.25) % fall), 2.5 + (i % 2));
    }
    return;
  }
  const fade = Math.min(1, (z.warn + z.act + 14 - z.t) / 14);
  ctx.save();
  ctx.globalAlpha *= fade;
  L.draw(z.x, GY - 16);
  ctx.restore();
}
function drawFallingRock(x, y) {
  ctx.fillStyle = '#3e423f';
  ell(x, y, 22, 17);
  ctx.fillStyle = '#7a807b';
  ell(x - 1, y - 1, 19, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ell(x - 7, y - 7, 7, 3);
  ctx.strokeStyle = '#3e423f';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 2, y - 10);
  ctx.lineTo(x + 6, y);
  ctx.lineTo(x + 2, y + 6);
  ctx.stroke();
}
/** Crystal Rain: a crystal shard, point down, outlined, with a pale facet and a shine. */
function drawCrystal(x, y) {
  const shard = (w, h, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x - w, y - h * 0.2);
    ctx.lineTo(x - w * 0.45, y - h);
    ctx.lineTo(x + w * 0.45, y - h);
    ctx.lineTo(x + w, y - h * 0.2);
    ctx.closePath();
    ctx.fill();
  };
  shard(14, 24, '#101040');
  shard(11, 20.5, '#5ab8f0');
  ctx.fillStyle = '#d8f4ff';
  ctx.beginPath();
  ctx.moveTo(x, y + 20.5);
  ctx.lineTo(x - 11, y - 4);
  ctx.lineTo(x - 5, y - 20.5);
  ctx.lineTo(x, y - 20.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ell(x - 4, y - 12, 2, 5);
}
/** Coin Storm: a big gold coin (the little coins' look, bigger), spinning as it falls. */
function drawBigCoin(x, y) {
  const s = Math.max(0.25, Math.abs(Math.cos(T * 0.12 + x * 0.02)));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, 1);
  ctx.fillStyle = '#7a4a05';
  circle(0, 0, 21);
  ctx.fillStyle = '#d98a0b';
  circle(0, 0, 19);
  ctx.fillStyle = '#ffc928';
  circle(0, 0, 14.5);
  ctx.fillStyle = '#a8650a';
  ctx.fillRect(-5, -5, 10, 10);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  circle(-7, -7, 3);
  ctx.restore();
}
function drawFireball(x, y) {
  ctx.fillStyle = '#e8481c';
  flameShape(x, y - 6, 9, 30);
  ctx.fillStyle = '#ff6a2a';
  circle(x, y, 15);
  ctx.fillStyle = '#ffd24a';
  circle(x - 2, y - 2, 8);
}

/* A curling wave (Tide's Tidal Wave, Bog's Mud Wave): front edge on the left. While it's still rising (the warning)
   it stands behind the boss. */
function curlWave(w) {
  const x = w.x,
    h = Math.max(4, w.h),
    [edge, body, shine, foam] = LOOKS[w.look].cols;
  ctx.fillStyle = edge;
  ctx.beginPath();
  ctx.moveTo(x + 80, GY + 6);
  ctx.lineTo(x + 80, GY - h * 0.75);
  ctx.quadraticCurveTo(x + 35, GY - h * 1.08, x - 8, GY - h);
  ctx.quadraticCurveTo(x - 40, GY - h * 0.92, x - 34, GY - h * 0.52);
  ctx.quadraticCurveTo(x - 20, GY - h * 0.62, x - 14, GY - h * 0.42);
  ctx.lineTo(x - 34, GY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x + 76, GY + 6);
  ctx.lineTo(x + 76, GY - h * 0.7);
  ctx.quadraticCurveTo(x + 34, GY - h * 1.0, x - 6, GY - h * 0.92);
  ctx.quadraticCurveTo(x - 32, GY - h * 0.84, x - 28, GY - h * 0.55);
  ctx.lineTo(x - 28, GY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = shine;
  ell(x + 30, GY - h * 0.5, 24, h * 0.18);
  ctx.fillStyle = foam;
  for (let i = 0; i < 6; i++)
    circle(x - 26 + i * 16 + Math.sin(T * 0.3 + i) * 2, GY - h * (0.86 + 0.08 * Math.sin(i)), 4.5);
}

/* Bog's Mud Wave: a lumpy mound of mud with a sloping back and a lip curling forward, dark blobs in it and drips
   falling off the lip. Its crest is at its height (w.h) over the part that hurts. */
function mudWave(w) {
  const x = w.x,
    h = Math.max(4, w.h),
    [edge, body, shine, blob] = LOOKS[w.look].cols;
  const mound = grow => {
    ctx.beginPath();
    ctx.moveTo(x + 72 + grow, GY + 6);
    ctx.quadraticCurveTo(x + 50 + grow, GY - h * 0.6, x + 10, GY - h - grow);
    ctx.quadraticCurveTo(x - 24 - grow, GY - h * 1.06 - grow, x - 36 - grow, GY - h * 0.6);
    ctx.quadraticCurveTo(x - 24, GY - h * 0.66, x - 20 + grow, GY - h * 0.48);
    ctx.quadraticCurveTo(x - 34 - grow, GY - h * 0.15, x - 32 - grow, GY + 6);
    ctx.closePath();
    ctx.fill();
  };
  ctx.fillStyle = edge;
  mound(3);
  ctx.fillStyle = body;
  mound(0);
  ctx.fillStyle = shine;
  ell(x + 24, GY - h * 0.55, 18, h * 0.12);
  ctx.fillStyle = blob;
  for (const [dx, dy, r] of [
    [-8, 0.3, 6],
    [14, 0.75, 4.5],
    [36, 0.25, 5],
    [2, 0.85, 3.5],
  ])
    ell(x + dx, GY - h * dy, r, r * 0.7);
  // drips off the lip
  for (let i = 0; i < 3; i++) {
    const fall = (T * 1.6 + i * 9) % 26;
    circle(x - 34 + i * 5, GY - h * 0.6 + fall, 3 - fall * 0.08);
  }
}

/* Inferno's Fire Wall: a row of tall flickering flames on a glowing base, as wide as the part that hurts. The tips
   of the back flames never dip below its height, so it never looks lower than it is. */
function fireWall(w) {
  const h = Math.max(4, w.h),
    [red, orange, yellow] = LOOKS[w.look].cols;
  ctx.fillStyle = 'rgba(255, 120, 40, 0.35)';
  ell(w.x + 2, GY + 2, 42, 7);
  for (const [c, k, wide] of [
    [red, 1.2, 9],
    [orange, 0.85, 6.5],
    [yellow, 0.5, 3.5],
  ])
    for (let i = 0; i < 5; i++) {
      const flick = 0.95 + 0.07 * Math.sin(T * 0.5 + i * 2.1); // 0.88 to 1.02
      ctx.fillStyle = c;
      flameShape(w.x - 26 + i * 14, GY + 2, wide, h * k * flick * (i % 2 ? 0.95 : 1));
    }
}

/* The sweep (Master Fang's Fang Slash). While it forms (the warning) it grows in front of the boss and a dashed line
   shows how high it will fly; then it flies left with a fading trail. */
function drawSweep(w) {
  const L = LOOKS[w.look],
    y = GY - w.y,
    k = w.warn > 0 ? 1 - w.warn / MAD_WARN : 1,
    r = 30 * (0.35 + 0.65 * k);
  if (w.warn > 0) {
    const ly = L.line ? GY - L.line : y;
    ctx.save();
    ctx.strokeStyle = `rgba(${L.glow}, ${(0.25 + 0.4 * k).toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.moveTo(L.wide ? cam : Math.max(0, cam), ly);
    ctx.lineTo(L.wide ? cam + viewW : w.x - 24, ly);
    ctx.stroke();
    ctx.restore();
  } else if (L.trail !== false)
    for (let i = 1; i <= 3; i++) {
      ctx.fillStyle = `rgba(${L.glow}, ${(0.24 - i * 0.06).toFixed(3)})`;
      ell(w.x + 8 + i * 20, y, 24 - i * 4, 20 - i * 4);
    }
  L.draw(w, y, r, L);
}
/** Poison Fog, Poison Gas and the Sandstorm: a puffy cloud, outlined, with little bubbles (or streaks of sand). Its
    bottom stays 4px or more above a ducking Red Eye's head. */
function cloud(w, y, r, L) {
  const s = r / 30,
    cx = w.x - 3,
    [dark, mid, light] = L.cols,
    puffs = [
      [0, 0, 22],
      [-20, 3, 16],
      [20, 3, 16],
      [-9, -14, 15],
      [10, -13, 14],
    ];
  const bob = i => (Math.sin(T * 0.25 + i * 1.9) - 1) * 1.2; // only ever up, so the bottom stays put
  ctx.fillStyle = dark;
  puffs.forEach(([dx, dy, pr], i) => circle(cx + dx * s, y + (dy + bob(i)) * s, (pr + 3) * s));
  ctx.fillStyle = mid;
  puffs.forEach(([dx, dy, pr], i) => circle(cx + dx * s, y + (dy + bob(i)) * s, pr * s));
  ctx.fillStyle = light;
  puffs.forEach(([dx, dy, pr], i) => circle(cx + (dx - 3) * s, y + (dy - 4 + bob(i)) * s, pr * 0.45 * s));
  if (L.bubbles)
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? light : dark;
      circle(cx + (((T * 0.7 + i * 17) % 44) - 22) * s, y + (-18 - ((T * 0.4 + i * 11) % 14)) * s, 2.6 * s);
    }
  if (L.streaks) {
    ctx.strokeStyle = light;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const x = cx + (((T * 4 + i * 23) % 60) - 30) * s,
        yy = y + (i * 9 - 9) * s;
      ctx.beginPath();
      ctx.moveTo(x, yy);
      ctx.lineTo(x + 16 * s, yy);
      ctx.stroke();
    }
    ctx.fillStyle = dark;
    for (let i = 0; i < 5; i++) circle(cx + (((T * 5 + i * 29) % 70) - 35) * s, y + ((i * 13) % 34) * s - 17 * s, 1.5);
  }
}
/** Master Fang's sword wave: a crescent, outlined, with a bright edge. */
function crescent(w, y, r, L) {
  ctx.lineCap = 'round';
  for (const [c, lw, a0, a1] of [
    [L.cols[0], 13, 2.0, 4.28],
    [L.cols[1], 8, 2.0, 4.28],
    [L.cols[2], 3, 2.3, 3.98],
  ]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(w.x + r * 0.6, y, r, a0, a1);
    ctx.stroke();
  }
}

/* The Spike King's Spike Ball: the cobra curled up tight (a coiled spiral) inside a ring of spikes, with its angry
   eyes peeking out on top. It pops out of the poof and shakes while the spikes bristle (the warning), then rolls:
   the coil and spikes turn, the eyes stay on top looking where it's going. */
function drawSpikeBall(w) {
  const C = B.col,
    R = w.r,
    warm = w.warn > 0,
    s = warm ? 0.5 + 0.5 * Math.min(1, (MAD_WARN - w.warn) / 10) : 1,
    x = w.x + (warm ? Math.sin(T * 1.7) * 2.5 : 0),
    y = GY - R * s;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ell(w.x, GY + 2, R * 0.95, 6);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(w.spin);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283,
      tip = R + 15 + (warm ? 2 + Math.sin(T * 0.8 + i) * 2 : 0);
    for (const [c, wide, out] of [
      [C.o, 0.24, 3],
      ['#ff6a4d', 0.17, 0],
    ]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - wide) * (R - 3), Math.sin(a - wide) * (R - 3));
      ctx.lineTo(Math.cos(a) * (tip + out), Math.sin(a) * (tip + out));
      ctx.lineTo(Math.cos(a + wide) * (R - 3), Math.sin(a + wide) * (R - 3));
      ctx.fill();
    }
  }
  ctx.fillStyle = C.o;
  circle(0, 0, R + 3);
  ctx.fillStyle = C.b;
  circle(0, 0, R);
  // the coiled body: a spiral, outlined, with its belly stripe
  for (const [c, lw] of [
    [C.o, 11],
    [C.a, 8],
    [C.bl, 2.5],
  ]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let a = 0; a <= 11.5; a += 0.25) {
      const r = 3 + a * 2.6;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.stroke();
  }
  ctx.restore();
  // the head peeking out on top
  const d = w.vx > 0 ? 1 : -1,
    hx = x + d * 10 * s,
    hy = y - 14 * s;
  ctx.fillStyle = C.o;
  ell(hx, hy, 20 * s, 14 * s);
  ctx.fillStyle = C.h;
  ell(hx, hy, 17 * s, 11 * s);
  for (const e of [-7, 7]) {
    ctx.fillStyle = '#ff3b30';
    circle(hx + e * s, hy, 4.6 * s);
    ctx.fillStyle = '#14110f';
    ell(hx + (e + d * 1.2) * s, hy, 1.3 * s, 3.4 * s);
  }
  ctx.strokeStyle = C.o;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(hx - 12 * s, hy - 9 * s);
  ctx.lineTo(hx - 3 * s, hy - 5 * s);
  ctx.moveTo(hx + 12 * s, hy - 9 * s);
  ctx.lineTo(hx + 3 * s, hy - 5 * s);
  ctx.stroke();
}

/** How far a runner's warning has got: 0 until MAD_WARN frames before it sets off, then up to 1. */
const runUp = w => (w.warn > 0 ? Math.max(0, 1 - w.warn / MAD_WARN) : 1);

/* Rex's Rex Stomp: before each stomp the ground in front of Rex glows, cracks and bulges, with pebbles hopping on it.
   Then a hump of earth (the arena's own dirt, with its grass on top) rolls along the ground with stones flying off
   it. Its top is at its height (w.h), over the part that hurts. */
function drawQuake(w) {
  const [edge, stone, shine] = LOOKS[w.look].cols,
    [, grass] = PAL.lip,
    [dirt, dirtDark] = PAL.dirt;
  if (w.warn > 0) {
    const k = runUp(w);
    if (!k) return;
    groundGlow({ x: w.x0, w: 76 }, '255, 190, 80', k);
    ctx.fillStyle = edge;
    dome(w.x0, GY + 2, 22 + 8 * k, 3 + 9 * k);
    ctx.fillStyle = grass;
    dome(w.x0, GY + 2, 19 + 8 * k, 1 + 7 * k);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [dx, dy] of [
      [-1, 0.35],
      [-0.5, 1],
      [0.45, 1],
      [1, 0.3],
    ]) {
      const len = 10 + 28 * k;
      ctx.beginPath();
      ctx.moveTo(w.x0, GY + 2);
      ctx.lineTo(w.x0 + dx * len * 0.5 + 3, GY + 2 + dy * len * 0.4);
      ctx.lineTo(w.x0 + dx * len, GY + 2 + dy * len * 0.6);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const y = GY - 5 - Math.abs(Math.sin(T * 0.45 + i * 1.3)) * 10 * k;
      ctx.fillStyle = edge;
      circle(w.x0 - 21 + i * 14, y, 4.5);
      ctx.fillStyle = stone;
      circle(w.x0 - 21 + i * 14, y, 3);
    }
    return;
  }
  const x = w.x,
    h = w.h;
  const hump = (g, top) => {
    ctx.beginPath();
    ctx.moveTo(x - 27 - g, GY + 4);
    ctx.bezierCurveTo(x - 24 - g, GY - top * 0.7, x - 16 - g, GY - top - g, x - 2, GY - top - g);
    ctx.bezierCurveTo(x + 14 + g, GY - top - g, x + 24 + g, GY - top * 0.5, x + 40 + g, GY + 4);
    ctx.closePath();
    ctx.fill();
  };
  ctx.fillStyle = edge;
  hump(3, h);
  ctx.fillStyle = grass;
  hump(0, h);
  ctx.fillStyle = dirt;
  hump(-3, h - 9);
  ctx.fillStyle = dirtDark;
  for (const [dx, dy] of [
    [-10, 0.3],
    [8, 0.55],
    [22, 0.2],
  ])
    ell(x + dx, GY - (h - 9) * dy, 4, 2.6);
  // stones flying off the top
  for (let i = 0; i < 3; i++) {
    const f = (T * 0.05 + i / 3) % 1,
      sx = x + 10 - f * 36,
      sy = GY - h - 4 - Math.sin(f * Math.PI) * 18;
    ctx.fillStyle = edge;
    circle(sx, sy, 4.5);
    ctx.fillStyle = i % 2 ? stone : shine;
    circle(sx, sy, 3);
  }
}

/** A jagged line of lightning from (x, y0) to (x, y1), wiggling up to `wig` px either way. It changes shape every 3
    frames: it crackles, but never flashes. */
function zigzag(x, y0, y1, wig, seed) {
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) {
    const dx = i === 0 || i === 5 ? 0 : (hh(seed + i * 7 + Math.floor(T / 3)) - 0.5) * 2 * wig;
    if (i) ctx.lineTo(x + dx, y0 + ((y1 - y0) * i) / 5);
    else ctx.moveTo(x + dx, y0);
  }
}
/** Strokes the last path as lightning: a soft glow, the bolt, and its white core. */
function strokeZap(L, wide) {
  const [glow, bolt, core] = L.cols;
  for (const [c, lw] of [
    [`rgba(${glow}, 0.45)`, wide * 2.4],
    [bolt, wide],
    [core, wide * 0.4],
  ]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

/* Bolt's Thunder Clap: before each clap, sparks crackle on a glowing ring in front of Bolt. Then lightning strikes it
   and a ring of lightning spreads out along the ground, the half that faces Red Eye. Its front is a crackling
   fence of lightning as tall as the part that hurts (w.h). */
function drawShockRing(w) {
  const L = LOOKS[w.look];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (w.warn > 0) {
    const k = runUp(w);
    if (!k) return;
    groundGlow({ x: w.x0, w: 30 + 40 * k }, L.cols[0], k);
    for (let i = 0; i < 5; i++) {
      const sx = w.x0 + Math.cos(i * 1.26 + T * 0.08) * (12 + 18 * k);
      zigzag(sx, GY + 2, GY - 6 - 18 * k * hh(i * 31 + Math.floor(T / 4)), 4, i * 13);
      strokeZap(L, 2);
    }
    return;
  }
  const rx = Math.max(8, w.x0 - w.x),
    ry = Math.min(16, 6 + rx * 0.04);
  ctx.beginPath();
  ctx.ellipse(w.x0, GY + 2, rx, ry, 0, Math.PI / 2, (3 * Math.PI) / 2);
  strokeZap(L, 4);
  ctx.fillStyle = `rgba(${L.cols[0]}, 0.2)`;
  ell(w.x, GY - w.h / 2, w.w / 2 + 8, w.h / 2 + 8);
  [
    [-w.w / 2 + 4, 0.8],
    [0, 1],
    [w.w / 2 - 4, 0.85],
  ].forEach(([dx, k], i) => {
    zigzag(w.x + dx, GY + 2, GY - w.h * k, 5, i * 17 + 3);
    strokeZap(L, 3.5);
  });
}

/* Storm's Twister: a little funnel grows out of the ground in front of Storm, then spins across the arena, lumpy
   and swaying, with streaks of wind going round it and leaves whirling. Its top is at its height (w.h). It's stubby,
   so its sides stay close to the part that hurts (w.w wide): a little inside it at the ground, a little outside at
   the top. */
function drawTwister(w) {
  const [edge, body, swirl, leaf] = LOOKS[w.look].cols,
    k = runUp(w);
  if (!k) return;
  const n = 8,
    x = w.x,
    h = w.h * k - 5.5, // the top band's puff adds the rest
    s = 0.3 + 0.7 * k,
    half = i => (13 + (w.w / 2 - 7) * (i / n)) * s, // 13 at the ground, 26 at the top (the box: 20 each side)
    lump = i => half(i) * (1 + 0.07 * Math.sin(T * 0.4 + i * 1.7)),
    puff = i => 3 + 2.5 * (i / n),
    sway = i => Math.sin(T * 0.18 + i * 0.5) * 5 * (i / n),
    yAt = i => GY - (h * i) / n;
  ctx.fillStyle = 'rgba(200, 190, 170, 0.5)';
  ell(x, GY + 1, 20 * s, 5);
  for (const [c, g] of [
    [edge, 2.5],
    [body, 0],
  ]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) ctx.lineTo(x + sway(i) - half(i) * 0.9 - g, yAt(i));
    for (let i = n; i >= 0; i--) ctx.lineTo(x + sway(i) + half(i) * 0.9 + g, yAt(i));
    ctx.closePath();
    ctx.fill();
    for (let i = 1; i <= n; i++) ell(x + sway(i), yAt(i), lump(i) + g, puff(i) + g);
  }
  // streaks of wind going round: two on each band, only seen while they're on the front
  ctx.strokeStyle = swirl;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (let i = 1; i <= n; i++)
    for (const off of [0, Math.PI]) {
      const a = (T * 0.3 + i * 1.1 + off) % 6.2832,
        a0 = Math.max(0.2, a - 1.2),
        a1 = Math.min(Math.PI - 0.2, a);
      if (a1 <= a0) continue;
      ctx.beginPath();
      ctx.ellipse(x + sway(i), yAt(i), lump(i) * 0.85, puff(i) * 0.8, 0, a0, a1);
      ctx.stroke();
    }
  for (let i = 0; i < 3; i++) {
    const j = 2 + i * 2,
      a = T * 0.22 + i * 2.1,
      lx = x + sway(j) + Math.cos(a) * (half(j) + 6),
      ly = yAt(j) + Math.sin(a) * 5;
    ctx.fillStyle = edge;
    ell(lx, ly, 5, 3.4);
    ctx.fillStyle = leaf;
    ell(lx, ly, 3.6, 2.2);
  }
}

/* Nightshade's Shadow Snakes: a dark pool spreads on the ground in front of Nightshade with glowing eyes in it. Then
   a shadow snake slithers out of it, low along the ground, outlined in glowing green so it shows up at night. Its
   head is as tall as the part that hurts (w.h). */
function drawShade(w) {
  const [dark, body, glow] = LOOKS[w.look].cols,
    out = (w.x0 - w.x) / w.speed; // frames since it set off
  if (w.warn > 0 || out < 14) {
    const k = w.warn > 0 ? runUp(w) : 1 - out / 14;
    if (k > 0) {
      ctx.fillStyle = 'rgba(176, 255, 106, 0.35)';
      ell(w.x0, GY + 2, 17 + 30 * k, 6 + 5 * k);
      ctx.fillStyle = dark;
      ell(w.x0, GY + 2, 14 + 30 * k, 4 + 5 * k);
      if (w.warn > 0 && k > 0.4) {
        ctx.fillStyle = glow;
        for (const dx of [-14, 10]) {
          circle(w.x0 + dx - 3, GY + 1, 1.8);
          circle(w.x0 + dx + 3, GY + 1, 1.8);
        }
      }
    }
  }
  if (w.warn > 0) return;
  const head = w.x - w.w / 2 + 16,
    tail = w.x + w.w / 2,
    yAt = x => GY - 7 + Math.sin((x - w.x) * 0.16 + T * 0.45) * 3,
    r = x => 6.5 - (4.5 * (x - head)) / (tail - head); // thick behind the head, thin at the tail
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ell(w.x, GY + 2, w.w / 2, 4);
  // wisps of shadow trailing behind
  ctx.fillStyle = 'rgba(60, 40, 120, 0.35)';
  for (let i = 0; i < 3; i++) circle(tail + 6 + i * 9 + ((T * 0.6) % 9), yAt(tail) - i * 2, 5 - i * 1.4);
  for (const [c, g] of [
    [glow, 2.5],
    [dark, 0],
  ]) {
    ctx.fillStyle = c;
    for (let x = tail; x >= head; x -= 3) circle(x, yAt(x), r(x) + g);
    // the head, up on its neck, with a pointed snout
    ell(head - 5, GY - 14, 14 + g, 8.5 + g);
    ctx.beginPath();
    ctx.moveTo(head - 2, GY - 7 + g);
    ctx.quadraticCurveTo(head + 4, GY - 10, head + 2, GY - 18 - g);
    ctx.lineTo(head + 10, GY - 8);
    ctx.fill();
  }
  ctx.fillStyle = body;
  for (let x = tail - 3; x >= head + 6; x -= 6) ell(x, yAt(x) - r(x) * 0.25, r(x) * 0.5, r(x) * 0.3);
  ctx.fillStyle = glow;
  ell(head - 9, GY - 16, 3.6, 3);
  ctx.fillStyle = dark;
  ell(head - 9.5, GY - 16, 1, 2.4);
  if (Math.floor(T / 12) % 3 === 0) {
    // its tongue flicks out
    ctx.strokeStyle = '#ff4a6a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(head - 18, GY - 12);
    ctx.lineTo(head - 25, GY - 12);
    ctx.lineTo(head - 28, GY - 15);
    ctx.moveTo(head - 25, GY - 12);
    ctx.lineTo(head - 28, GY - 9);
    ctx.stroke();
  }
}

/* ---------- the night (Dusk's Nightfall) ----------
   One dark layer over the whole screen with soft holes in it: Red Eye's glow, the boss's head, any snakes and the
   safe spots. It's drawn small (NIGHT_W px wide) on a canvas of its own and stretched over the screen, which softens
   the edges of the holes for free: no shadows, and no big gradients on the screen itself. Over it: the safe spots'
   glow on the ground, the thorns, the fireflies and the boss's glowing eye. render() calls it last, over the canopy.
   Cost, measured without a graphics chip (the tests' browsers): WebKit about +4 ms a frame, Chromium more. On the
   iPad the stretching is done by the graphics chip, so it should be much less: check with ?fps (CLAUDE.md). If it
   ever needs to be cheaper: cutting the holes straight out of the dark in a few see-through layers (even-odd fills)
   measured +0.7 ms in WebKit, but the edges of the light come out as hard rings. */
const NIGHT_W = 160;
let nightCv = null,
  nightCx = null;
function drawNight() {
  const n = B.night,
    k = nightDark(n),
    lit = Math.min(1, Math.max(0, (n.t - 18) / 30)); // the spots light up as the fireflies get there
  if (!nightCv) {
    nightCv = document.createElement('canvas');
    nightCx = nightCv.getContext('2d');
  }
  const c = nightCx,
    f = NIGHT_W / viewW,
    H = Math.max(1, Math.round((WH - TOP) * f));
  if (nightCv.width !== NIGHT_W || nightCv.height !== H) {
    nightCv.width = NIGHT_W;
    nightCv.height = H;
  }
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, NIGHT_W, H);
  c.fillStyle = `rgba(4, 6, 26, ${(0.92 * k).toFixed(3)})`;
  c.fillRect(0, 0, NIGHT_W, H);
  c.globalCompositeOperation = 'destination-out';
  const holes = [
    [p.x + p.w / 2, p.y + 28, 95, 1],
    [B.hx - 10, B.hy, 70, 0.6],
    ...snakes.filter(q => q.alive).map(q => [q.x, q.y - 16, 50, 0.7]), // so a snake can't sneak up in the dark
    ...n.spots.map(x => [x, GY - 40, n.w / 2 + 36, lit]),
  ];
  for (const [x, y, r, a] of holes) {
    if (a <= 0) continue;
    const X = (x - cam) * f,
      Y = (y - TOP) * f,
      R = r * f,
      g = c.createRadialGradient(X, Y, 0, X, Y, R);
    g.addColorStop(0, `rgba(0, 0, 0, ${a})`);
    g.addColorStop(0.5, `rgba(0, 0, 0, ${(a * 0.8).toFixed(3)})`);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = g;
    c.fillRect(X - R, Y - R, 2 * R, 2 * R);
  }
  ctx.drawImage(nightCv, 0, TOP, viewW, WH - TOP);
  ctx.save();
  ctx.translate(-cam, 0);
  // the safe spots glow on the ground, exactly as wide as the gaps in the thorns
  ctx.fillStyle = `rgba(220, 255, 140, ${(0.35 * lit * k).toFixed(3)})`;
  for (const x of n.spots) ell(x, GY + 3, n.w / 2, 7);
  for (const z of zones) if (LOOKS[z.kind].night) LOOKS[z.kind].draw(z);
  fireflies(n);
  if (B.st !== 'defeat') {
    ctx.fillStyle = `rgba(255, 80, 60, ${(0.3 * k).toFixed(3)})`;
    circle(B.hx - 24, B.hy + 1, 14); // its eye glows
  }
  ctx.restore();
}
/** Nightfall's fireflies: they fly out from Red Eye in a little arc to the safe spots and circle there, glowing
    steadily (never blinking), until the thorns have gone. Then they float away. */
function fireflies(n) {
  const per = 7,
    away = Math.max(0, n.t - n.lift) / NIGHT_OUT;
  if (away >= 1) return;
  n.spots.forEach((sx, s) => {
    for (let i = 0; i < per; i++) {
      const j = s * per + i,
        u = Math.min(1, Math.max(0, (n.t - 4 - i * 3) / 34)),
        e = u * u * (3 - 2 * u),
        a = T * 0.06 * (j % 2 ? 1 : -1) + j * 2.4,
        tx = sx + Math.cos(a) * n.w * 0.32,
        ty = GY - 30 - hh(j) * 44 + Math.sin(a * 1.3) * 10,
        ox = n.x + (hh(j + 7) - 0.5) * 50,
        oy = n.y + (hh(j + 3) - 0.5) * 40,
        x = ox + (tx - ox) * e + Math.sin(T * 0.11 + j) * 3,
        y = oy + (ty - oy) * e - Math.sin(e * Math.PI) * 50 - away * 90;
      ctx.fillStyle = `rgba(220, 255, 120, ${(0.25 * (1 - away)).toFixed(3)})`;
      circle(x, y, 8);
      ctx.fillStyle = `rgba(246, 255, 170, ${(1 - away).toFixed(3)})`;
      circle(x, y, 2.6);
    }
  });
}
/* Nightfall's shadow thorns, a wall of them: in the last 36 frames of the warning their tips poke up all along the
   stretch; then they shoot up, taller than a jump, and sink back down. A shorter, darker row stands behind, and each
   front thorn has two little barbs. */
function drawThorns(z) {
  const [dark, edge, tip, back] = LOOKS[z.kind].cols,
    up = z.t - z.warn,
    n = Math.max(1, Math.round(z.w / 24)),
    gap = z.w / n,
    top = up < 0 ? 12 * (1 - -up / 36) : z.h * spotUp(z);
  if (top <= 0.5) return;
  ctx.lineJoin = 'round';
  const thorn = (x, h, bw, lean) => {
    ctx.beginPath();
    ctx.moveTo(x - bw, GY + 2);
    ctx.quadraticCurveTo(x - bw * 0.3, GY - h * 0.55, x + lean, GY - h);
    ctx.quadraticCurveTo(x + bw * 0.3, GY - h * 0.55, x + bw, GY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  ctx.fillStyle = back;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.5;
  for (let i = 1; i < n; i++) {
    const x = z.x - z.w / 2 + gap * i;
    thorn(x, top * (0.62 + 0.12 * hh(Math.round(x) * 0.71)), gap * 0.5, 0);
  }
  for (let i = 0; i < n; i++) {
    const x = z.x - z.w / 2 + gap * (i + 0.5),
      r = hh(Math.round(x) * 0.37),
      h = top * (up < 0 ? 0.6 + 0.4 * r : 0.82 + 0.18 * r),
      lean = (r - 0.5) * 12 * (h / z.h),
      bw = gap * 0.62;
    ctx.fillStyle = dark;
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    thorn(x, h, bw, lean);
    if (h > 60)
      for (const [q, side] of [
        [0.38, r < 0.5 ? 1 : -1],
        [0.62, r < 0.5 ? -1 : 1],
      ]) {
        // a barb: on the thorn's side at height q, pointing up and out
        const y = GY - h * q,
          sx = x + lean * q + side * bw * 0.42 * (1 - q);
        ctx.beginPath();
        ctx.moveTo(sx, y + 7);
        ctx.lineTo(sx + side * 13, y - 13);
        ctx.lineTo(sx - side * 1, y - 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    ctx.fillStyle = tip;
    circle(x + lean, GY - h + 2, 2.4);
  }
}

/* Neon's Firecracker Run: where each one sets off, the ground glows orange and a bundle of firecrackers pops up with
   a fizzing fuse. Then it skids along the ground: two red crackers tied together, a gold band, a spark on the fuse. */
function drawFirecracker(w) {
  const k = runUp(w);
  if (!k) return;
  const x = w.warn > 0 ? w.x0 : w.x,
    s = w.warn > 0 ? 0.4 + 0.6 * k : 1;
  if (w.warn > 0) groundGlow({ x, w: 76 }, '255, 140, 60', k);
  ctx.save();
  ctx.translate(x, GY);
  ctx.scale(s, s);
  for (const [dx, tilt] of [
    [-8, -0.08],
    [8, 0.1],
  ]) {
    ctx.save();
    ctx.translate(dx, 0);
    ctx.rotate(tilt);
    ctx.fillStyle = '#4a0a14';
    rr(-11, -w.h - 2, 22, w.h + 3, 6);
    ctx.fillStyle = '#ff3a4a';
    rr(-9, -w.h, 18, w.h - 1, 5);
    ctx.fillStyle = '#ffd24a';
    ctx.fillRect(-9, -w.h * 0.62, 18, 6);
    ctx.fillRect(-9, -w.h * 0.22, 18, 4);
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    ctx.fillRect(-6, -w.h + 4, 3, w.h * 0.55);
    ctx.restore();
  }
  ctx.strokeStyle = '#2a1a10'; // the fuse, with a fizzing spark that moves a little
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -w.h);
  ctx.quadraticCurveTo(5, -w.h - 10, -2, -w.h - 15);
  ctx.stroke();
  ctx.fillStyle = '#ffd24a';
  star5(-2, -w.h - 16, 6 + (Math.floor(T / 4) % 2) * 2);
  ctx.fillStyle = '#fff6c8';
  circle(-2, -w.h - 16, 2);
  ctx.restore();
}
/* Shapeshifter's Three-Head Rush: each head sends a little runner in its own colour, so red, blue and gold
   come one after another. Before it sets off, a ring in the head's colour grows on the ground. */
function drawTrioRunner(w) {
  const k = runUp(w);
  if (!k) return;
  const C = finalBoss().heads[w.head].col,
    x = w.warn > 0 ? w.x0 : w.x,
    s = w.warn > 0 ? 0.4 + 0.6 * k : 1,
    r = w.h / 2;
  if (w.warn > 0) {
    ctx.fillStyle = C.h;
    ctx.globalAlpha = 0.18 + 0.3 * k;
    ell(x, GY + 2, 38, 8);
    ctx.globalAlpha = 0.35 + 0.5 * k;
    ctx.strokeStyle = C.h;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, GY + 2, 38, 8, 0, 0, 6.2832);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.translate(x, GY - r * s);
  ctx.scale(s, s);
  ctx.fillStyle = C.o; // a round little snake head rolling along, facing left
  circle(0, 0, r + 3);
  ctx.fillStyle = C.b;
  circle(0, 0, r);
  ctx.fillStyle = C.h;
  circle(3, -4, r * 0.62);
  ctx.fillStyle = C.m;
  ctx.beginPath();
  ctx.moveTo(4, -r + 2);
  ctx.lineTo(10, -r * 0.45);
  ctx.lineTo(4, -r * 0.1);
  ctx.lineTo(-2, -r * 0.45);
  ctx.fill();
  ctx.fillStyle = '#fff';
  circle(-8, 0, 7);
  ctx.fillStyle = '#14110f';
  circle(-10, 1, 3.4);
  ctx.strokeStyle = C.o;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, -7);
  ctx.lineTo(-3, -4);
  ctx.stroke();
  ctx.fillStyle = '#fff'; // two little fangs
  ctx.beginPath();
  ctx.moveTo(-r + 3, r * 0.35);
  ctx.lineTo(-r + 8, r * 0.35);
  ctx.lineTo(-r + 5.5, r * 0.35 + 8);
  ctx.moveTo(-r + 14, r * 0.45);
  ctx.lineTo(-r + 19, r * 0.45);
  ctx.lineTo(-r + 16.5, r * 0.45 + 8);
  ctx.fill();
  ctx.restore();
}

/** Glow's Lantern Drop: a paper lantern with a warm glow. Once it has landed, a warm ring spreads round it. */
function drawLanternDrop(x, y) {
  const landed = y >= GY - 17;
  ctx.fillStyle = 'rgba(255, 190, 70, 0.25)';
  circle(x, y, landed ? 38 : 30);
  if (landed) {
    ctx.strokeStyle = 'rgba(255, 210, 110, 0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, GY + 2, 50, 10, 0, 0, 6.2832);
    ctx.stroke();
  }
  ctx.fillStyle = '#5a1a10';
  ell(x, y, 19, 23);
  ctx.fillStyle = '#ff7a2a';
  ell(x, y, 16, 20);
  ctx.fillStyle = '#ffd35a';
  ell(x, y, 10, 15);
  ctx.fillStyle = '#fff4c0';
  ell(x - 2, y - 2, 4, 8);
  ctx.fillStyle = '#5a1a10';
  ctx.fillRect(x - 9, y - 26, 18, 5);
  ctx.fillRect(x - 9, y + 21, 18, 5);
  ctx.fillRect(x - 1, y - 33, 2, 8);
  ctx.fillRect(x - 17, y - 1, 34, 2); // a rib round the middle
}
/** Puff's Smoke Bombs: a round black bomb with a fuse and a spark; when it lands, a white poof cloud. */
function drawSmokeBomb(x, y) {
  if (y >= GY - 17) {
    const wob = Math.sin(T * 0.2) * 2,
      puffs = [
        [x, y - 4 + wob, 25],
        [x - 27, y + 4, 18],
        [x + 27, y + 4, 18],
        [x - 11, y - 22 - wob, 17],
        [x + 13, y - 20, 16],
      ];
    // a darker edge, then clear white, so the cloud stands out from a grey sky
    ctx.fillStyle = '#6a6688';
    for (const [px, py, r] of puffs) circle(px, py, r + 2.5);
    ctx.fillStyle = '#ffffff';
    for (const [px, py, r] of puffs) circle(px, py - 2, r - 1);
    ctx.fillStyle = '#dcdaf0';
    circle(x + 6, y + 4, 11);
    circle(x - 24, y + 8, 7);
    circle(x + 26, y + 8, 7);
    return;
  }
  ctx.fillStyle = '#0a0a12';
  circle(x, y, 17);
  ctx.fillStyle = '#2a2a38';
  circle(x, y + 1, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ell(x - 6, y - 7, 4, 2.5);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 3, y - 15);
  ctx.quadraticCurveTo(x + 10, y - 26, x + 4, y - 32);
  ctx.stroke();
  ctx.fillStyle = '#ffd24a';
  circle(x + 4, y - 33, 4 + (T % 6 < 3 ? 1 : 0));
  ctx.fillStyle = '#ff7a2a';
  circle(x + 4, y - 33, 2);
}
/** Luna's Moonbeams: a pale circle on the ground that glows more and more (a gentle pulse, no flashing), then a tall
    beam of silver-white moonlight, which narrows away. */
function drawMoonbeam(z) {
  const up = z.t - z.warn,
    half = z.w / 2;
  if (up < 0) {
    const k = z.t / z.warn;
    ctx.fillStyle = `rgba(210, 230, 255, ${(0.15 + 0.3 * k).toFixed(3)})`;
    ell(z.x, GY + 2, half, 8);
    ctx.strokeStyle = `rgba(235, 245, 255, ${(0.4 + 0.5 * k).toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(z.x, GY + 2, half, 8, 0, 0, 6.2832);
    ctx.stroke();
    const f = (z.t / 30) % 1; // a ring that shrinks into the middle
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.6 * (1 - f)).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(z.x, GY + 2, half * (1 - f * 0.8), 8 * (1 - f * 0.8), 0, 0, 6.2832);
    ctx.stroke();
    ctx.fillStyle = `rgba(235, 245, 255, ${(0.3 + 0.5 * k).toFixed(3)})`;
    for (let i = 0; i < 4; i++) circle(z.x + (i - 1.5) * half * 0.4, GY - ((z.t * 0.6 + i * 9) % 30), 2);
    return;
  }
  const s = spotUp(z),
    top = GY - z.h;
  for (const [wide, c] of [
    [half + 4, 'rgba(160, 190, 255, 0.35)'],
    [half * 0.75, 'rgba(215, 232, 255, 0.7)'],
    [half * 0.3, 'rgba(255, 255, 255, 0.95)'],
  ]) {
    const w = wide * s;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(z.x - w * 0.55, top);
    ctx.lineTo(z.x + w * 0.55, top);
    ctx.lineTo(z.x + w, GY + 2);
    ctx.lineTo(z.x - w, GY + 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(235, 245, 255, 0.8)';
  ell(z.x, GY + 2, (half + 14) * s, 9 * s);
}
