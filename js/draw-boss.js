/* Drawing the giant cobra boss and its temple. */
'use strict';
/* ---------- the giant cobra and its temple ---------- */
function wall(xa, xb, cap) {
  ctx.fillStyle = '#6f7d76';
  ctx.fillRect(xa, GY - 250, xb - xa, 252);
  ctx.strokeStyle = 'rgba(20,30,26,.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let r = 0; r < 6; r++) {
    const y = GY - 250 + r * 42;
    ctx.moveTo(xa, y);
    ctx.lineTo(xb, y);
    for (let x = 880 + (r % 2 ? 35 : 0); x < xb; x += 70)
      if (x > xa) {
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 42);
      }
  }
  ctx.stroke();
  ctx.fillStyle = '#4cc75a';
  if (cap) rr(xa - 6, GY - 258, xb - xa + 6, 14, 7);
  else ctx.fillRect(xa, GY - 258, xb - xa, 14);
}
function torch(x) {
  const y = GY - 165,
    f = Math.sin(T * 0.3 + x) * 2;
  const g = ctx.createRadialGradient(x, y - 8, 2, x, y - 8, 46);
  g.addColorStop(0, 'rgba(255,190,80,.6)');
  g.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 46, y - 54, 92, 92);
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(x - 3, y, 6, 26);
  ctx.fillStyle = '#ff8a1f';
  ell(x, y - 8, 6, 11 + f);
  ctx.fillStyle = '#ffd36b';
  ell(x, y - 5, 3, 6 + f * 0.5);
}
function templeBack() {
  wall(880, 1700, true);
  ctx.fillStyle = '#0b1a14';
  ctx.beginPath();
  ctx.moveTo(905, GY + 2);
  ctx.lineTo(905, GY - 120);
  ctx.quadraticCurveTo(960, GY - 195, 1015, GY - 120);
  ctx.lineTo(1015, GY + 2);
  ctx.fill();
  torch(893);
  ctx.fillStyle = '#6f7d76';
  rr(-60, GY - 210, 70, 214, 4);
  ctx.fillStyle = '#4cc75a';
  rr(-64, GY - 218, 78, 14, 7);
}
function templeFront() {
  wall(1015, 1700, false);
  torch(1040);
}
/** The circles that make up the cobra's body, [x, y, radius], from the neck to the tail (off into the temple). A
    beaten boss's body pops from the tail end (b.pop circles gone). */
function bodyPts(b) {
  if (guise(b).heads) return bodyPtsHeads(b);
  const hx = b.hx,
    hy = b.hy,
    bx = hx + 82,
    by = GY - 26,
    pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12,
      u = 1 - t;
    pts.push([
      u * u * (hx + 14) + 2 * u * t * (hx + 74) + t * t * bx,
      u * u * (hy + 18) + 2 * u * t * (hy + 34) + t * t * by,
      20 + t * 7,
    ]);
  }
  for (let x = bx + 22; x < 1080; x += 22) pts.push([x, by + Math.sin(x * 0.03 + b.tick * 0.08) * 4, 27]);
  return pts;
}
/** Where the coil is drawn: left of HEAD_ROOT so the whole body shows on an iPad (about 770 world px wide). */
function bodyRoot() {
  return { x: HEAD_ROOT.x - 85, y: HEAD_ROOT.y };
}
/** Shapeshifter's body: one big coil at HEAD_ROOT (boss.js; all of it at x 770 or less) and a tail going off to the
    right. His three necks are drawn by headNecks. */
function bodyPtsHeads(b) {
  const R = bodyRoot(),
    pts = [
      [R.x - 28, GY - 28, 34],
      [R.x, R.y, 46],
      [R.x + 30, GY - 30, 34],
    ];
  for (let x = R.x + 62; x < 1080; x += 22) pts.push([x, GY - 26 + Math.sin(x * 0.03 + b.tick * 0.08) * 4, 27]);
  return pts;
}
/** One neck: a thick, smooth quadratic curve of overlapping circles (28 wide at the body, 22 at the head), spaced a
    third of a radius apart so it's one tube, not balls. The outline first, then the fill, in the head's colours C. */
function neckTube(x0, y0, x1, y1, C) {
  const cx = x0 + (x1 - x0) * 0.15,
    cy = y1 + (y0 - y1) * 0.2,
    len = Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy),
    n = Math.max(4, Math.ceil(len / 7)),
    at = j => {
      const t = j / n,
        u = 1 - t;
      return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1, 28 - t * 6];
    };
  ctx.fillStyle = C.o;
  for (let j = 0; j <= n; j++) {
    const [x, y, r] = at(j);
    circle(x, y, r + 3);
  }
  for (let j = 0; j <= n; j++) {
    const [x, y, r] = at(j);
    ctx.fillStyle = Math.floor(j / 3) % 2 ? C.a : C.b;
    circle(x, y, r);
  }
  ctx.fillStyle = C.bl;
  for (let j = 1; j < n; j += 2) {
    const [x, y, r] = at(j);
    circle(x - r * 0.38, y + r * 0.2, r * 0.3);
  }
  ctx.fillStyle = C.m;
  for (let j = 3; j < n - 2; j += 6) {
    const [x, y, r] = at(j);
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.5);
    ctx.lineTo(x + r * 0.28, y - r * 0.05);
    ctx.lineTo(x, y + r * 0.4);
    ctx.lineTo(x - r * 0.28, y - r * 0.05);
    ctx.fill();
  }
}
/** Three necks from the one body to the three heads, each in its head's own colour. The acting head's neck is drawn
    last, in front; each tucks behind its head. */
function headNecks(b) {
  const order = [0, 1, 2].filter(i => i !== b.head);
  order.push(b.head);
  for (const i of order) {
    const act = i === b.head;
    if (act ? b.gone : b.heads[i].gone) continue;
    const h = b.heads[i],
      hx = act ? b.hx : h.x,
      hy = act ? b.hy : h.y;
    neckTube(bodyRoot().x - 4 + (i - 1) * 8, bodyRoot().y - 6, hx + 12, hy + 16, guise(b).heads[i].col);
  }
}
/* Boo is see-through. His body is overlapping circles, so drawing them see-through would show every one: instead
   cobraBody() draws his body and head solid onto a canvas of their own, and stamps that on the screen once, a little
   see-through (solid when he can be hit). cobraHead() then has nothing left to do. So it all happens at the body's
   turn: snakes and hearts in front of him stay easy to see. */
const GHOST_ALPHA = 0.8;
let ghostCv = null,
  ghostCx = null;
const isGhost = b => guise(b).deco === 'ghost';
function drawGhost() {
  const b = B;
  if (!ghostCv) {
    ghostCv = document.createElement('canvas');
    ghostCv.width = ghostCv.height = 0;
    ghostCx = ghostCv.getContext('2d');
  }
  const W = ctx.canvas.width,
    H = ctx.canvas.height,
    m = ctx.getTransform();
  // only the part of the screen he can be in is cleared and stamped, for the iPad (right of x 1015 the temple's
  // wall is in front of him anyway)
  const px = x => Math.max(0, Math.min(W, Math.round(m.a * x + m.e))),
    py = y => Math.max(0, Math.min(H, Math.round(m.d * y + m.f))),
    left = px(b.hx - 90),
    top = py(Math.min(b.hy - 115, GY - 140)),
    wide = px(1015) - left,
    high = py(GY + 10) - top;
  if (wide <= 0 || high <= 0) return;
  // the canvas is only as big as he needs (it grows in steps, so it isn't made again every frame): copying a
  // screen-sized one every frame is slow
  if (ghostCv.width < wide || ghostCv.height < high) {
    ghostCv.width = Math.max(ghostCv.width, Math.ceil(wide / 128) * 128);
    ghostCv.height = Math.max(ghostCv.height, Math.ceil(high / 128) * 128);
  }
  ghostCx.setTransform(1, 0, 0, 1, 0, 0);
  ghostCx.clearRect(0, 0, ghostCv.width, ghostCv.height);
  ghostCx.setTransform(m.a, m.b, m.c, m.d, m.e - left, m.f - top);
  drawOn(ghostCx, () => {
    solidBody();
    headDraw(b.hx, b.hy, b.col, null);
  });
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // the flicker when he's hit is here, for all of him at once
  ctx.globalAlpha = b.inv > 0 && (b.inv >> 2) % 2 ? 0.55 : b.st === 'stuck' || b.st === 'dazed' ? 1 : GHOST_ALPHA;
  ctx.drawImage(ghostCv, 0, 0, wide, high, left, top, wide, high);
  ctx.restore();
}
function cobraBody() {
  if (isGhost(B)) drawGhost();
  else solidBody();
}
function solidBody() {
  const b = B,
    g = guise(b),
    pts = bodyPts(b);
  if (b.st === 'defeat') pts.length = Math.max(0, pts.length - b.pop);
  if (g.heads && b.heads) headNecks(b);
  if (g.deco) BOSS_DECO[g.deco].back?.(b, pts); // wings and fins, behind it (js/draw-boss-extras.js)
  const C = b.col,
    spk = b.phase === 2 ? '#ff6a4d' : '#efe3c2';
  if (g.spikes)
    pts.forEach(([x, y, r], j) => {
      if (j % 2) return;
      ctx.fillStyle = C.o;
      ctx.beginPath();
      ctx.moveTo(x - r * 0.45, y - r * 0.5);
      ctx.lineTo(x, y - r - 19);
      ctx.lineTo(x + r * 0.45, y - r * 0.5);
      ctx.fill();
      ctx.fillStyle = spk;
      ctx.beginPath();
      ctx.moveTo(x - r * 0.3, y - r * 0.5);
      ctx.lineTo(x, y - r - 15);
      ctx.lineTo(x + r * 0.3, y - r * 0.5);
      ctx.fill();
    });
  ctx.fillStyle = C.o;
  for (const [x, y, r] of pts) circle(x, y, r + 3);
  pts.forEach(([x, y, r], j) => {
    ctx.fillStyle = j % 2 ? C.a : C.b;
    circle(x, y, r);
  });
  ctx.fillStyle = C.m;
  pts.forEach(([x, y, r], j) => {
    if (j % 2 === 0) {
      ctx.beginPath();
      ctx.moveTo(x, y - r * 0.8);
      ctx.lineTo(x + r * 0.4, y - r * 0.25);
      ctx.lineTo(x, y + r * 0.25);
      ctx.lineTo(x - r * 0.4, y - r * 0.25);
      ctx.fill();
    }
  });
  ctx.fillStyle = C.bl;
  for (let j = 0; j < Math.min(12, pts.length); j++) {
    const [x, y, r] = pts[j],
      k = g.heads ? 0.22 : 0.42; // Shapeshifter's coil keeps a small belly shine, not a white cloud
    circle(x - r * k, y + (g.heads ? r * 0.35 : 2), r * k);
  }
  if (g.deco) BOSS_DECO[g.deco].body?.(b, pts); // plates and bells, over it
}
/** The cobra's head. Shapeshifter has three: the two that aren't acting first (smaller, behind), then the
    acting one in front, each in its own colours (BOSSES[].heads[i].col). */
function cobraHead() {
  const b = B;
  if (isGhost(b)) return; // drawn with his body (drawGhost)
  if (!guise(b).heads || !b.heads) return headDraw(b.hx, b.hy, b.col, null);
  const order = [0, 1, 2].filter(i => i !== b.head).sort((i, j) => b.heads[i].y - b.heads[j].y);
  order.push(b.head);
  for (const i of order) {
    const h = b.heads[i],
      act = i === b.head;
    if (act ? b.gone : h.gone) continue;
    headDraw(act ? b.hx : h.x, act ? b.hy : h.y, guise(b).heads[i].col, { acting: act, warn: h.warn, max: h.max });
  }
}
/** One head at hx, hy in colours C. `hd` (Shapeshifter only) says if it's the acting one and, while it's
    about to attack (warn > 0), shows it: it rises, opens its mouth, and wears a steady ring in its own colour. */
function headDraw(hx, hy, C, hd) {
  const b = B,
    g = guise(b),
    act = !hd || hd.acting,
    warn = hd ? hd.warn : 0,
    mad = act && (b.phase === 2 || b.st === 'windup' || b.st === 'lunge'),
    open =
      warn > 0 ||
      (act && (b.st === 'windup' || b.st === 'lunge' || b.st === 'spit' || b.st === 'spikes' || b.st === 'burst'));
  ctx.save();
  if (!act) hy -= warn > 0 ? 16 * Math.min(1, (hd.max - warn + 8) / 20) : 0; // the head about to attack rises
  if (hd && !act) {
    ctx.translate(hx, hy);
    ctx.scale(0.86, 0.86);
    ctx.translate(-hx, -hy);
  }
  if (act && b.inv > 0 && (b.inv >> 2) % 2 && !isGhost(b)) ctx.globalAlpha = 0.55;
  const ko = b.st === 'defeat',
    shk = b.st === 'windup' && act ? Math.sin(b.tick * 1.3) * 2 : ko && b.dt < KO.shock ? Math.sin(b.dt * 2.5) * 4 : 0;
  ctx.translate(shk, 0);
  if (warn > 0 && !ko) {
    // a steady, slow glow ring and a bobbing arrow above, in this head's own colour: no flashing
    const k = 0.5 + 0.1 * Math.sin(T * 0.06);
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = C.h;
    ell(hx + 4, hy - 6, 72, 80);
    ctx.globalAlpha = k + 0.3;
    ctx.strokeStyle = C.h;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(hx + 4, hy - 6, 60, 68, 0, 0, 6.2832);
    ctx.stroke();
    ctx.globalAlpha = 1;
    const ay = hy - 84 + Math.sin(T * 0.08) * 4;
    ctx.fillStyle = C.o;
    ctx.beginPath();
    ctx.moveTo(hx - 17, ay - 5);
    ctx.lineTo(hx + 25, ay - 5);
    ctx.lineTo(hx + 4, ay + 24);
    ctx.fill();
    ctx.fillStyle = C.h;
    ctx.beginPath();
    ctx.moveTo(hx - 9, ay);
    ctx.lineTo(hx + 17, ay);
    ctx.lineTo(hx + 4, ay + 16);
    ctx.fill();
  }
  const spk = b.phase === 2 ? '#ff6a4d' : '#efe3c2';
  if (g.spikes)
    for (const a of [-2.95, -2.6, -2.25, -0.9, -0.55, -0.2]) {
      const c = Math.cos(a),
        s = Math.sin(a),
        bx = hx + 8 + c * 40,
        by = hy - 6 + s * 48,
        tx = hx + 8 + c * 68,
        ty = hy - 6 + s * 76,
        nx = -s * 7,
        ny = c * 7;
      ctx.fillStyle = C.o;
      ctx.beginPath();
      ctx.moveTo(bx + nx * 1.3, by + ny * 1.3);
      ctx.lineTo(tx + c * 4, ty + s * 4);
      ctx.lineTo(bx - nx * 1.3, by - ny * 1.3);
      ctx.fill();
      ctx.fillStyle = spk;
      ctx.beginPath();
      ctx.moveTo(bx + nx, by + ny);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx - nx, by - ny);
      ctx.fill();
    }
  const deco = BOSS_DECO[g.deco];
  if (deco?.behind && !hd) deco.behind(b, hx, hy); // horns and the like, behind its hood (js/draw-boss-extras.js)
  ctx.fillStyle = C.o;
  ell(hx + 8, hy - 6, 45, 53);
  ctx.fillStyle = C.b;
  ell(hx + 8, hy - 6, 42, 50);
  ctx.fillStyle = C.h;
  ell(hx + 4, hy - 2, 28, 38);
  ctx.strokeStyle = C.m;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(hx + 4, hy - 2, 28, 38, 0, 0, 6.2832);
  ctx.stroke();
  ctx.fillStyle = C.m;
  ctx.beginPath();
  ctx.moveTo(hx + 6, hy - 38);
  ctx.lineTo(hx + 13, hy - 28);
  ctx.lineTo(hx + 6, hy - 18);
  ctx.lineTo(hx - 1, hy - 28);
  ctx.fill();
  ctx.fillStyle = C.o;
  ell(hx - 16, hy + 8, 28, 19);
  ctx.fillStyle = C.a;
  ell(hx - 16, hy + 8, 25, 16);
  ctx.fillStyle = C.bl;
  ell(hx - 20, hy + 16, 16, 6);
  if (open) {
    ctx.fillStyle = '#3a0d12';
    ctx.beginPath();
    ctx.moveTo(hx - 42, hy + 8);
    ctx.lineTo(hx - 6, hy + 12);
    ctx.lineTo(hx - 40, hy + 26);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(hx - 34, hy + 9);
    ctx.lineTo(hx - 29, hy + 9);
    ctx.lineTo(hx - 31.5, hy + 18);
    ctx.moveTo(hx - 22, hy + 10);
    ctx.lineTo(hx - 17, hy + 10.5);
    ctx.lineTo(hx - 19.5, hy + 18);
    ctx.fill();
  }
  if (ko) {
    // knocked out: X eyes
    ctx.fillStyle = '#fff';
    circle(hx - 24, hy + 1, 8);
    ctx.strokeStyle = '#14110f';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx - 28.5, hy - 3.5);
    ctx.lineTo(hx - 19.5, hy + 5.5);
    ctx.moveTo(hx - 19.5, hy - 3.5);
    ctx.lineTo(hx - 28.5, hy + 5.5);
    ctx.stroke();
  } else {
    ctx.fillStyle = mad || g.redEye ? '#ff3b30' : g.eye || '#ffe14d';
    circle(hx - 24, hy + 1, 7.5);
    ctx.fillStyle = '#14110f';
    ell(hx - 23.4, hy + 1, 2, 5.6);
    ctx.fillStyle = '#fff';
    circle(hx - 21.5, hy - 2, 1.6);
  }
  ctx.strokeStyle = C.o;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hx - 34, hy - 8);
  ctx.lineTo(hx - 14, hy - 4);
  ctx.stroke();
  if (ko) {
    // tongue hanging out
    ctx.strokeStyle = '#e8302a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx - 38, hy + 14);
    ctx.quadraticCurveTo(hx - 46, hy + 22, hx - 44, hy + 32);
    ctx.lineTo(hx - 48, hy + 37);
    ctx.moveTo(hx - 44, hy + 32);
    ctx.lineTo(hx - 40, hy + 37);
    ctx.stroke();
  } else if (!open && (!act || (b.st !== 'stuck' && b.st !== 'dazed')) && (b.tick + (hd ? 30 : 0)) % 90 < 16) {
    ctx.strokeStyle = '#e8302a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(hx - 40, hy + 12);
    ctx.lineTo(hx - 54, hy + 12);
    ctx.lineTo(hx - 60, hy + 8);
    ctx.moveTo(hx - 54, hy + 12);
    ctx.lineTo(hx - 60, hy + 16);
    ctx.stroke();
  }
  if (deco?.front && !hd) deco.front(b, hx, hy); // a hat, horns...
  if ((act && (b.st === 'stuck' || b.st === 'dazed')) || (ko && b.dt >= KO.shock)) {
    ctx.fillStyle = '#ffe14d';
    for (let i = 0; i < 3; i++) {
      const a = b.tick * 0.12 + i * 2.094;
      star5(hx - 12 + Math.cos(a) * 30, hy - 30 + Math.sin(a) * 8, 7);
    }
  }
  ctx.restore();
}
/* Shadow's burrow attack. underground(fn) draws the cobra cut off at ground level: sunk by b.sink while diving or rising,
   or as a neck coming out of the hole at b.hole after it bursts up. */
function underground(fn) {
  const b = B;
  if (!b || !b.ug) {
    fn();
    return;
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(cam - 400, TOP - 400, viewW + 800, GY + 3 - (TOP - 400));
  ctx.clip();
  if (b.hole == null) ctx.translate(0, b.sink * 240);
  fn();
  ctx.restore();
}
function burrowNeck() {
  const b = B,
    C = b.col,
    x = b.hole + 14,
    pts = [];
  for (let y = GY + 40; y > b.hy + 18; y -= 15) pts.push([x + Math.sin(y * 0.06 + b.tick * 0.1) * 3, y, 23]);
  ctx.fillStyle = C.o;
  for (const [px, py, r] of pts) circle(px, py, r + 3);
  pts.forEach(([px, py, r], j) => {
    ctx.fillStyle = j % 2 ? C.a : C.b;
    circle(px, py, r);
  });
  ctx.fillStyle = C.bl;
  for (const [px, py, r] of pts) circle(px - r * 0.45, py, r * 0.42);
}
function burrowBack() {
  const b = B;
  if (b.st === 'under' || b.st === 'rumble') {
    const rm = b.st === 'rumble',
      x = b.mx + (rm ? Math.sin(b.tick * 1.9) * 3 : 0),
      h = rm ? 17 : 13,
      C = b.col;
    if (!rm) {
      const bob = Math.sin(b.tick * 0.25) * 3;
      ctx.fillStyle = C.o;
      ell(x + 6, GY - h + 2 + bob, 27, 15);
      ctx.fillStyle = C.b;
      ell(x + 6, GY - h + 2 + bob, 24, 12);
      ctx.fillStyle = C.m;
      ctx.beginPath();
      ctx.moveTo(x + 6, GY - h - 9 + bob);
      ctx.lineTo(x + 12, GY - h - 2 + bob);
      ctx.lineTo(x + 6, GY - h + 5 + bob);
      ctx.lineTo(x, GY - h - 2 + bob);
      ctx.fill();
    }
    ctx.fillStyle = '#4a3a2a';
    ell(x, GY + 3, 52, h + 4);
    ctx.fillStyle = '#8a7254';
    ell(x - 20, GY, 22, h - 2);
    ell(x + 24, GY + 1, 20, h - 4);
    ctx.fillStyle = '#b49a74';
    ell(x - 24, GY - h * 0.45, 10, 3);
    ell(x + 20, GY - h * 0.35, 8, 2.5);
    ctx.fillStyle = '#6a5640';
    circle(x - 40, GY - 2, 4.5);
    circle(x + 44, GY - 1, 4);
    circle(x - 6, GY - 3, 3);
    if (rm) {
      ctx.fillStyle = '#8a7254';
      ell(x, GY - 2, 30, h - 3);
      ctx.strokeStyle = '#14110f';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 16, GY - h + 4);
      ctx.lineTo(x - 4, GY - 4);
      ctx.lineTo(x + 8, GY - h + 2);
      ctx.lineTo(x + 18, GY - 3);
      ctx.stroke();
      ctx.fillStyle = '#14110f';
      ell(x, GY - 6, 14, 4.5);
      ctx.fillStyle = '#ff3b30';
      circle(x - 5, GY - 6, 2.6);
      circle(x + 5, GY - 6, 2.6);
    }
  }
  if (b.hole != null) {
    ctx.fillStyle = '#4a3a2a';
    ell(b.hole, GY + 1, 60, 15);
    ctx.fillStyle = '#0d0806';
    ell(b.hole, GY + 2, 48, 10);
  }
}
function burrowFront() {
  const b = B;
  if (b.hole == null) return;
  ctx.fillStyle = '#8a7254';
  ell(b.hole - 44, GY + 2, 16, 7);
  ell(b.hole + 46, GY + 3, 14, 6);
  ctx.fillStyle = '#6a5640';
  circle(b.hole - 60, GY - 1, 4.5);
  circle(b.hole + 62, GY, 4);
}

/* Shapeshifter hides (his second trick): several lanterns and chimneys stand on the rooftop, and one of them is him.
   drawProps(b) draws them all (render.js calls it while b.hid). Real and fake look the same until the fake one tells:
   it wiggles and two yellow snake eyes blink open on it, every HIDE_TELL.every frames. */
/** The two yellow snake eyes, open by `k` (0 to 1), at (x, y) in the prop's own space. */
function propEyes(x, y, k) {
  if (k <= 0.05) return;
  for (const dx of [-8, 8]) {
    ctx.fillStyle = '#14110f';
    ell(x + dx, y, 7.5, 7.5 * k + 1);
    ctx.fillStyle = '#ffe14d';
    ell(x + dx, y, 6, 6 * k + 0.5);
    ctx.fillStyle = '#14110f';
    ell(x + dx, y, 1.8, 6 * k + 0.5);
  }
}
function drawProps(b) {
  const tell = typeof HIDE_TELL === 'object' ? HIDE_TELL : { first: 15, every: 60, len: 36 };
  (b.props || []).forEach((pr, i) => {
    const fake = pr.fake,
      ph = (b.hidT || 0) - tell.first,
      tg = fake && ph >= 0 && ph % tell.every < tell.len ? ph % tell.every : -1,
      eyes = tg < 0 ? 0 : Math.max(0, Math.min(1, tg / 5, (tell.len - tg) / 5)),
      warn = fake ? pr.warn || 0 : 0;
    if (fake && pr.go && warn <= 0) return; // he has burst out: the head is drawn by the burst spot
    let ang = 0,
      sx = 0;
    if (tg >= 0) ang = 0.12 * Math.sin(tg * 0.55);
    else if (pr.wob > 0) ang = 0.1 * Math.sin(pr.wob * 1.1) * (pr.wob / 14);
    if (warn > 0) sx = Math.sin(T * 1.7) * 2;
    const N = PROP_NEON[Math.round(pr.x / 97) % 3],
      lan = pr.kind !== 'chimney',
      cy = -pr.h * 0.62;
    ctx.save();
    ctx.translate(pr.x + sx, GY);
    ctx.rotate(ang);
    if (lan) {
      // a dark post, an arm, and a round paper lantern with a soft glow
      ctx.fillStyle =
        'rgba(' + (N[0] === '#ffd24a' ? '255,210,74' : N[0] === '#2ee6ff' ? '46,230,255' : '255,79,163') + ',.13)';
      circle(0, cy, 50);
      circle(0, cy, 36);
      ctx.fillStyle = '#2a2548';
      rr(-14, -9, 28, 11, 3);
      ctx.fillRect(-4, -pr.h + 18, 8, pr.h - 20);
      ctx.fillStyle = '#14102c';
      rr(-17, -pr.h + 2, 34, 8, 3);
      ctx.fillStyle = '#14102c';
      ell(0, cy, 25, 29);
      ctx.fillStyle = N[0];
      ell(0, cy, 22, 26);
      ctx.fillStyle = N[1];
      ell(0, cy - 2, 14, 19);
      ctx.strokeStyle = N[0];
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, cy, 22, 9, 0, 0, 6.2832);
      ctx.moveTo(0, cy - 26);
      ctx.lineTo(0, cy + 26);
      ctx.stroke();
      ctx.fillStyle = '#14102c';
      rr(-10, cy + 24, 20, 6, 2);
      ctx.fillRect(-1.5, cy + 28, 3, 9);
      propEyes(0, cy + 2, eyes);
    } else {
      // a brick chimney stack with a cap and a thin wisp of smoke
      ctx.fillStyle = '#14102c';
      rr(-21, -pr.h + 8, 42, pr.h - 8, 3);
      ctx.fillStyle = '#a8483a';
      rr(-18, -pr.h + 10, 36, pr.h - 11, 2);
      ctx.fillStyle = 'rgba(255,255,255,.14)';
      ctx.fillRect(-18, -pr.h + 10, 8, pr.h - 11);
      ctx.strokeStyle = '#6a2a26';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let r = 0; r < 6; r++) {
        const y = -pr.h + 22 + r * 11;
        ctx.moveTo(-18, y);
        ctx.lineTo(18, y);
        for (let x = r % 2 ? -6 : 4; x < 18; x += 14) {
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 11);
        }
      }
      ctx.stroke();
      ctx.fillStyle = '#14102c';
      rr(-25, -pr.h - 2, 50, 14, 3);
      ctx.fillStyle = '#6a5a9a';
      rr(-22, -pr.h + 1, 44, 9, 2);
      ctx.strokeStyle = 'rgba(220,214,240,.55)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let s = 0; s <= 8; s++) {
        const y = -pr.h - 6 - s * 4.5;
        s ? ctx.lineTo(Math.sin(T * 0.05 + s * 0.8 + i) * 5 + s, y) : ctx.moveTo(0, y);
      }
      ctx.stroke();
      propEyes(0, -pr.h * 0.5, eyes);
    }
    ctx.restore();
    if (warn > 0) {
      // a steady ring and a bobbing arrow: he is about to burst out of here (no flashing)
      const y = GY - pr.h / 2;
      ctx.fillStyle = 'rgba(190,120,255,.22)';
      ell(pr.x, y, 56, pr.h / 2 + 18);
      ctx.strokeStyle = 'rgba(210,160,255,.9)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(pr.x, y, 50, pr.h / 2 + 12, 0, 0, 6.2832);
      ctx.stroke();
      const ay = GY - pr.h - 62 + Math.sin(T * 0.08) * 4;
      ctx.fillStyle = '#150a24';
      ctx.beginPath();
      ctx.moveTo(pr.x - 18, ay - 5);
      ctx.lineTo(pr.x + 18, ay - 5);
      ctx.lineTo(pr.x, ay + 24);
      ctx.fill();
      ctx.fillStyle = '#c7a2ff';
      ctx.beginPath();
      ctx.moveTo(pr.x - 10, ay);
      ctx.lineTo(pr.x + 10, ay);
      ctx.lineTo(pr.x, ay + 16);
      ctx.fill();
    }
  });
}
