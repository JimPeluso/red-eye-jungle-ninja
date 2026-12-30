/* Giant cobra boss AI: picking attacks, summoning snakes, taking hits, the state machine. */
'use strict';
/* ---------- boss AI: every giant cobra, including Master Fang's ---------- */
/* Shapeshifter, the giant three-headed cobra (BOSSES[].heads), has three heads, but one acts at a time, so the state machine
   and step.js's hit rules stay the same: B.head is the head that attacks, B.hx/B.hy are ITS position. As for every other
   boss, only the red head's lunge ends with the head low and hittable ('stuck'); the blue head's spit and the gold head's
   slam end with it going back up to its spot ('recover', no free hit). The other two can't hurt or be hurt. All three always stay on an iPad
   screen (x 50..713 at camera 0), at least 90px apart and well to the right of Red Eye: at rest they hover at
   HEAD_IDLE, while one head attacks the other two wait high up at HEAD_HOLD, and for Three-Head Rush all three go to
   HEAD_STAGE. The necks all join one body at HEAD_ROOT (draw-boss.js draws it there).
   B.heads = [{x, y, warn, max, gone}, ...] is all three heads for drawing (updateHeads): `warn` counts down the frames
   until that head attacks (it's at least 45), `max` is where it started, and `gone` is a head that has burst.
   His two tricks (startTrick, every TRICK_EVERY attacks, first at three quarters health, change then hide, never two
   in a row):
   - change: st 'poofin' (24 frames of smoke over the three heads), then he is one of World 1's giant cobras (B.as is
     its BOSSES entry; B.col is its colours) and does that cobra's mad move once, st 'mad', then st 'poofout' (24 frames:
     B.as is null again, the heads are back at HEAD_IDLE with a puff each), then 'recover'. He can't be hit meanwhile.
   - hide: st 'hide'. B.hid is true, the cobra is parked at B.hx = 1500 and B.props has five lanterns and chimneys, one
     of them fake (pr.fake). The fake one tells (wiggles and blinks snake eyes) every HIDE_TELL.every frames, counted by
     B.hidT. A hit on the fake one (sword, star, Thunder Strike) reveals him (revealHim): st 'dazed', hittable, the hit
     counts. A hit on a real one only clangs or puffs (pokeProp). After HIDE_TIME frames he bursts out of the fake one
     (a 'burst' zone, 54 frames of warning), then poofs back to his rest place ('recover', no free hit). */
const TRICK_EVERY = 3, // head attacks and mad moves between tricks
  TRICK_FIRST = 0.75, // the first trick comes once he is this hurt
  HIDE_TIME = 420, // frames nobody finds him before he bursts out (7 s)
  HIDE_SLOTS = [220, 340, 460, 580, 700], // where the five hiding places stand
  HIDE_TELL = { first: 15, every: 60, len: 36 }; // the fake one's tell: starts 15 frames after the poof, then every 60
/** Every word of the two tricks, for the Story Narrator. The banner when he changes reads: `change`, the cobra's name
    + '!', the move's name and how to dodge it. */
const TRICK_WORDS = {
  change: 'Shapeshifter turns into',
  hideTop: 'Shapeshifter is hiding!',
  hideName: 'Find the fake one!',
  hideTip: 'It wiggles and blinks snake eyes. Hit it!',
  found: 'Found him!',
  notNow: 'Not now!',
  clang: 'Clang!',
};
const HEAD_ROOT = { x: 715, y: GY - 50 }, // where the three necks join one body
  HEAD_IDLE = [
    // red, blue, gold at rest
    { x: 600, y: GY - 185 },
    { x: 480, y: GY - 265 },
    { x: 690, y: GY - 255 },
  ],
  HEAD_HOLD = [
    // where the two heads that aren't attacking wait, higher than any attack can reach: no head crosses another
    { x: 570, y: GY - 305 },
    { x: 460, y: GY - 300 },
    { x: 680, y: GY - 300 },
  ],
  HEAD_STAGE = [
    // where the heads hover for Three-Head Rush (mad.js): runner i sets off from stage x - 50
    { x: 470, y: GY - 170 },
    { x: 570, y: GY - 235 },
    { x: 670, y: GY - 170 },
  ],
  HEAD_UP = ['take', 'windup', 'lunge', 'spit', 'slam', 'summon', 'spikes', 'stuck', 'dazed'], // the other two wait up high (and in the first part of 'recover')
  HEAD_GAP = 95, // heads never come closer than this (centre to centre); the fair-play floor is 90
  HEAD_TAKE = 46, // frames a head takes to glide to its place before it attacks: the first part of its warning
  RED_ODDS = 0.6; // the red head's chance each attack (its lunge is the only attack that leaves a head to hit)
function pickAttack() {
  const b = B,
    A = b.cfg.atk,
    small = snakes.filter(s => s.alive).length,
    r = Math.random();
  b.count++;
  if (b.cfg.heads) {
    // a trick is due every TRICK_EVERY attacks (and the first time he's hurt), but never two in a row
    const due = !b.justTrick && (b.tricks === 0 ? b.hp <= TRICK_FIRST * b.max : b.since >= TRICK_EVERY); // the first waits for 3/4 health
    if (due) {
      startTrick(b, b.tricks % 2 ? 'hide' : 'change');
      return;
    }
    b.justTrick = false;
  }
  if (b.phase === 2 && b.cfg.mad && --b.madIn <= 0) {
    b.madIn = MAD_EVERY;
    b.since++; // Three-Head Rush counts as a normal attack
    startMad(b);
    return;
  }
  if (b.cfg.heads) {
    b.since++;
    pickHead(b);
    return;
  }
  if (A.includes('burrow') && (b.count === 2 || (b.count > 3 && r > 0.5 && r < 0.85))) {
    b.st = 'dive';
    b.t = 34;
    b.ug = true;
    b.sink = 0;
    b.hole = null;
    sfx.hiss();
    pop(b.hx - 10, b.hy - 100, 'Into the ground!', '#d9c2ff');
    return;
  }
  if (A.includes('summon') && small < (b.phase === 2 ? 3 : 2) && r < 0.24 && b.count > 1) {
    b.st = 'summon';
    b.t = 46;
    b.raise = b.cfg.rider ? 1 : 0;
    sfx.roar();
    pop(b.hx + 6, b.hy - 150, b.cfg.rider ? 'Snakes, attack!' : 'Hisssss!', '#d9c2ff');
    return;
  }
  const other = A.filter(a => a !== 'lunge' && a !== 'summon' && a !== 'burrow');
  if (!other.length || r < 0.6 || b.count % 3 === 0) {
    b.st = 'windup';
    b.t = lungeFrames(b).windup;
    b.from = b.hx;
    sfx.hiss();
    return;
  }
  const k = other[Math.floor(Math.random() * other.length)];
  b.st = k;
  b.t = k === 'wave' ? 50 : k === 'slam' ? 40 : k === 'spikes' ? 46 : 30;
  if (k !== 'wave') sfx.hiss();
}
/** Shapeshifter picks which head attacks next, then the head glides out ('take') and does its attack.
    The heads take turns, with some luck in it, and never the same head three times in a row. The glow on that head
    from the moment it's picked is the warning: HEAD_TAKE frames of gliding, then the attack's own lead-up. */
function pickHead(b) {
  const H = b.cfg.heads,
    small = snakes.filter(s => s.alive).length;
  if (!b.heads) initHeads(b);
  let h = Math.random() < RED_ODDS ? 0 : 1 + Math.floor(Math.random() * 2);
  if (h === b.head && b.run >= 2) h = (h + 1 + Math.floor(Math.random() * 2)) % 3;
  b.run = h === b.head ? b.run + 1 : 1;
  if (h !== b.head) {
    b.head = h;
    b.hx = b.heads[h].x; // the new head carries on from where it hovers; the last one drifts back to its own spot
    b.hy = b.heads[h].y;
  }
  const k =
    b.cfg.atk.includes('summon') && small < (b.phase === 2 ? 3 : 2) && b.count > 1 && Math.random() < 0.2
      ? 'summon'
      : H[h].atk;
  const lead = k === 'lunge' ? lungeFrames(b).windup : k === 'slam' ? 32 : k === 'spit' ? 4 : 28;
  b.st = 'take';
  b.next = k;
  b.t = HEAD_TAKE;
  b.wn = b.wmax = HEAD_TAKE + lead;
  sfx.hiss();
}
/** The head's wind-up is over: start its attack (the same states pickAttack sets for any other boss). */
function launchAttack(b, k) {
  if (k === 'lunge') {
    b.st = 'windup';
    b.t = lungeFrames(b).windup;
    b.from = b.hx;
  } else if (k === 'summon') {
    b.st = 'summon';
    b.t = 46;
    b.raise = 0;
    sfx.roar();
    pop(b.hx + 6, b.hy - 150, 'Hisssss!', '#d9c2ff');
    return;
  } else {
    b.st = k;
    b.t = k === 'slam' ? 40 : 30;
  }
  sfx.hiss();
}
/** The heads for drawing, first time: head 0 is out front, the other two at their spots. */
function initHeads(b) {
  b.heads = HEAD_IDLE.map(s => ({ x: s.x, y: s.y, warn: 0, max: 0, gone: false }));
  b.heads[b.head].x = b.hx;
  b.heads[b.head].y = b.hy;
  b.run = 1; // how many attacks in a row the acting head has made
  b.wn = b.wmax = 0; // frames of warning left for the head that's about to attack
}
/** Keeps B.heads up to date, every frame. The acting head is at hx/hy; the other two sway at their spots: HEAD_IDLE at
    rest, HEAD_HOLD (high up) while the acting head attacks, HEAD_STAGE for Three-Head Rush, or huddled round the acting
    head once it's beaten. Then spreadHeads keeps every pair HEAD_GAP apart. While he's changed into another cobra the
    three heads wait at HEAD_IDLE (not drawn), and while he hides they're left alone (not drawn). */
function updateHeads(b) {
  const H = b.heads,
    t = b.tick;
  if (b.wn > 0) b.wn--;
  for (const h of H) h.warn = 0;
  if (b.hid) return;
  if (b.as) {
    H.forEach((h, i) => {
      h.x = HEAD_IDLE[i].x;
      h.y = HEAD_IDLE[i].y;
    });
    return;
  }
  const mad = b.st === 'mad',
    done = b.st === 'defeat',
    up = HEAD_UP.includes(b.st) || (b.st === 'recover' && b.t > 14);
  H.forEach((h, i) => {
    if (i === b.head) {
      h.x = b.hx;
      h.y = b.hy;
      return;
    }
    const j = (i - b.head + 3) % 3, // 1 or 2: the other two
      S = mad ? HEAD_STAGE[i] : up ? HEAD_HOLD[i] : HEAD_IDLE[i],
      tx = done ? b.hx + 20 + 45 * j : S.x,
      ty = done ? b.hy - 50 - 25 * j : S.y,
      sx = done || mad ? 5 : 3,
      sy = done || mad ? 7 : 5;
    h.x += (tx + Math.sin(t * 0.05 + i * 2.1) * sx - h.x) * 0.12;
    h.y += (ty + Math.sin(t * 0.07 + i * 1.7) * sy - h.y) * 0.12;
  });
  if (!done) spreadHeads(b);
  if (b.st === 'mad') {
    for (const w of waves)
      if (w.run && w.head != null && w.warn > 0 && w.warn <= MAD_WARN) {
        H[w.head].warn = w.warn; // its runner sets off when this reaches 0
        H[w.head].max = MAD_WARN;
      }
  } else if (b.wn > 0 && b.st !== 'defeat') {
    H[b.head].warn = b.wn;
    H[b.head].max = b.wmax;
  }
}
/** Pushes the two heads that aren't acting out of the way of the acting head and of each other, so every pair of heads
    is at least HEAD_GAP apart, whatever the timing, and keeps them in x 440-710 (room for Red Eye on the left, and on screen). */
function spreadHeads(b) {
  const H = b.heads,
    at = i => (i === b.head ? { x: b.hx, y: b.hy } : H[i]);
  for (let n = 0; n < 10; n++)
    for (let i = 0; i < 3; i++)
      for (let j = i + 1; j < 3; j++) {
        const a = at(i),
          c = at(j);
        let dx = c.x - a.x,
          dy = c.y - a.y,
          d = Math.hypot(dx, dy);
        if (d >= HEAD_GAP) continue;
        if (d < 0.01) {
          dx = 0;
          dy = -1;
          d = 1;
        }
        const k = (HEAD_GAP - d) / d,
          fa = i === b.head ? 0 : j === b.head ? 1 : 0.5,
          fc = j === b.head ? 0 : i === b.head ? 1 : 0.5;
        if (i !== b.head) {
          a.x -= dx * k * fa;
          a.y -= dy * k * fa;
        }
        if (j !== b.head) {
          c.x += dx * k * fc;
          c.y += dy * k * fc;
        }
        for (const q of [i, j])
          if (q !== b.head) {
            H[q].x = Math.max(440, Math.min(710, H[q].x));
            H[q].y = Math.max(110, Math.min(GY - 90, H[q].y));
          }
      }
}
/** The acting head glides back to its own spot (HEAD_IDLE), swaying a little. */
function restHead(b, k) {
  const s = HEAD_IDLE[b.head];
  b.hx += (s.x + Math.sin(b.tick * 0.05 + b.head * 2.1) * 3 - b.hx) * k;
  b.hy += (s.y + Math.sin(b.tick * 0.07 + b.head * 1.7) * 5 - b.hy) * k;
}
/** The lunge's timing in frames: the wind-up (rearing back, the warning) and the strike. Dad asked for it 10% faster
    (December 7, 2026), and faster still on later levels: 10% faster on Level 1, 25% on Level 23, 30% on Level 30.
    The time the head stays stuck afterwards, when Red Eye can hit it, doesn't change. World 2 (Levels 31 and up) keeps
    Level 30's speed, which is the fair-play floor. */
function lungeFrames(b) {
  const k = 0.9 - (0.15 * Math.min(li, 29)) / 22; // Level 30's speed is the limit: World 2 doesn't go faster
  return { windup: Math.round((b.phase === 2 ? 32 : 46) * k), strike: Math.round(16 * k) };
}
function summon() {
  const b = B,
    n = b.phase === 2 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const hi = Math.max(150, b.hx - 150),
      x = 50 + Math.random() * (hi - 50);
    const s = mkSnake(
      [
        x,
        Math.max(30, x - 130),
        Math.max(x, Math.min(hi, x + 130)),
        GY,
        1.4 + Math.random() * 0.6,
        b.phase === 2 && i === 2 ? 3 : b.cfg.minion || 0,
      ],
      i,
    );
    s.dy = -380 - i * 90;
    s.dir = Math.random() < 0.5 ? -1 : 1;
    snakes.push(s);
  }
}
/** The boss takes d damage (1), then can't be hit again for `inv` frames (a Fire Sword's burn: 0, so it doesn't use
    up Red Eye's next hit). `say` replaces the usual "Ha!". */
function bossHit(d, { inv = 24, say } = {}) {
  const b = B;
  if (b.st === 'defeat') return; // already beaten (a Thunder Strike can land during the finish)
  if (b.as || b.st === 'poofin' || b.st === 'poofout') {
    // Shapeshifter is changed into another cobra: nothing hurts him (a burn, a clone, a star or Thunder Strike)
    if (b.tick - (b.nn ?? -99) > 40) pop(b.hx, b.hy - 130, TRICK_WORDS.notNow, '#dfe6ea');
    b.nn = b.tick;
    return;
  }
  if (b.hid) revealHim(b); // the hit that found him counts
  b.hp -= d || 1;
  b.inv = Math.max(b.inv, inv);
  gain(4);
  shake = Math.max(shake, 6);
  sfx.bossHit();
  puff(b.hx, b.hy - 30, '#c7a2ff', 12);
  pop(b.hx, b.hy - 130, say || ['Ha!', 'Hiyah!', 'Take that!'][((b.hp % 3) + 3) % 3], say ? '#ff9f43' : '#fff');
  if (b.hp <= 0) {
    startDefeat(b);
    return;
  }
  if (b.phase === 1 && b.hp <= b.max / 2) {
    b.phase = 2;
    if (b.cfg.mad) getMad(b);
    else pop(b.hx, b.hy - 160, b.cfg.name + ' is angry!', '#ff6b5e');
    sfx.roar();
    if (p.hearts < 6) items.push({ x: 170, y: GY - 30, dy: -400, vy: 0, got: false });
  }
}
/* ---------- the big finish: a beaten boss ----------
   0-12 frames   the winning hit throws its head back; it trembles, eyes turn to X's
   12-52         dizzy: the head sways in circles with stars round it
   52-70         it topples forward and crashes onto the ground
   76 on         its body pops into fireworks from the tail to the head, then the head bursts in the biggest one,
                 with confetti raining down. The final boss gets extra fireworks in the sky.
   Then the win screen (or the champion screen). Master Fang flies off his cobra as soon as it's beaten.
   Shapeshifter's two other heads burst with the first one, each in its own colours.
   The Dragon Cobra (ends: 'egg') isn't the end: once his finish is over an egg drops where he fell (eggStep). */
const KO = { shock: 12, dizzy: 52, fall: 70, pops: 76, end: 200, finalEnd: 270 };
/** The egg scene's timeline, in frames since the egg began (B.egg). About 5 seconds; nothing in it can hurt Red Eye,
    and nothing flashes.
    0-26 drops in, 26-50 bounces once, 50-170 wobbles more and more (cracks at 80, 120, 160), 170 the top pops off,
    200 the baby hops out, 215 it squeaks, 250 it races off to the right, 300 the World 1 beaten screen. */
const EGG = { land: 26, bounce: 50, cracks: [80, 120, 160], pop: 170, hatch: 200, squeak: 215, run: 250, end: 300 };
function startDefeat(b) {
  b.st = 'defeat';
  b.dt = 0; // frames since the winning hit
  b.pop = 0; // body circles popped so far, from the tail end
  b.gone = false; // the head has burst
  b.kx = Math.max(300, Math.min(640, b.hx)); // where the head sways while dizzy
  b.t = 150; // only the dormant sword duel (duel.js) still counts this down
  b.inv = 0;
  b.as = null; // Shapeshifter's tricks end with him
  b.hid = false;
  b.props = null;
  b.col = b.cfg.col;
  b.ug = false;
  b.hole = null;
  b.sink = 0;
  b.fx = b.hx + 6;
  b.fy = b.hy - 40;
  b.fvy = -13;
  b.fr = 0;
  b.raise = 0;
  b.sw = 0;
  b.wn = 0;
  for (const s of snakes)
    if (s.alive) {
      s.alive = false;
      puff(s.x, s.y - 12, '#9fe34d', 8);
    }
  waves = [];
  spits = [];
  zones = [];
  payPot(b);
  if (b.night) b.night.t = Math.max(b.night.t, b.night.end - NIGHT_OUT); // the dark lifts (gently)
  shake = Math.max(shake, 16);
  firework(b.hx - 20, b.hy, ['#ffffff', '#ffe14d', '#fff3a8'], 20, 6); // the winning hit
  if (b.cfg.rider || b.cfg.duel) pop(b.hx, b.hy - 160, b.cfg.rider ? 'Nooo!' : 'Argh!', '#ffc928');
  sfx.roar();
}
function defeatStep(b) {
  const t = ++b.dt,
    end = b.cfg.final ? KO.finalEnd : KO.end;
  b.fvy += 0.5; // Master Fang tumbling through the air
  b.fy += b.fvy;
  b.fx += 4.5;
  b.fr += 0.22;
  if (!b.cfg.duel) {
    const cx = b.kx + 30,
      cy = GY - 160;
    if (t < KO.shock) {
      b.hx += (cx - b.hx) * 0.3;
      b.hy += (cy - b.hy) * 0.25;
    } else if (t < KO.dizzy) {
      const a = (t - KO.shock) * 0.22;
      b.hx = cx + Math.sin(a) * 16;
      b.hy = cy + (1 - Math.cos(a)) * 7;
      if (t === KO.shock) b.sx = b.hx;
    } else if (t <= KO.fall) {
      if (t === KO.dizzy) {
        b.sx = b.hx;
        b.sy = b.hy;
      }
      const k = (t - KO.dizzy) / (KO.fall - KO.dizzy),
        e = k * k; // falls faster and faster
      b.hx = b.sx + (b.kx - 50 - b.sx) * e;
      b.hy = b.sy + (GY - 32 - b.sy) * e;
      if (t === KO.fall) {
        shake = Math.max(shake, 14);
        dust(b.hx - 30, GY, 22);
        dust(b.hx + 50, GY, 14);
        sfx.thud();
      }
    } else if (t >= KO.pops && !b.gone && (t - KO.pops) % 5 === 0) popBody(b);
  }
  if (b.gone && t < end - 30) {
    // confetti in the boss's colours
    const C = b.col;
    for (let i = 0; i < 2; i++)
      parts.push({
        x: cam + rnd(0, viewW),
        y: TOP - 6,
        vx: rnd(-0.8, 0.8),
        vy: rnd(1.4, 2.8),
        g: 0.015,
        life: 110,
        max: 110,
        r: rnd(2.5, 4),
        c: [C.a, C.m, C.h, '#ffe14d', '#ffffff'][i + (t % 4)],
      });
    if (b.cfg.final && t % 14 === 0) {
      const cols = [
        ['#ff6a4d', '#ffe14d'],
        ['#7ad7ff', '#ffffff'],
        ['#c7a2ff', '#ffd1f0'],
        ['#9fe34d', '#ffe14d'],
      ][(t / 14) % 4];
      firework(cam + rnd(120, viewW - 120), rnd(Math.max(TOP + 60, 40), 260), cols, 28, 5);
      sfx.firework();
    }
  }
  if (t >= end) {
    if (b.cfg.ends === 'game') champ();
    else if (b.cfg.ends === 'egg') {
      eggStep(b);
      if (b.egg >= EGG.end) levelClear();
    } else levelClear();
  }
}
/** One frame of the egg that the Dragon Cobra leaves where he fell (b.kx - 50, on the ground). The drawing reads
    b.egg (the frame), b.cracks (0-3), b.shell (the pieces of the top: x, y, r (spin), k (which piece 0-2), s (size))
    and b.baby (x, y: its feet, vx, face: -1 looks left, 1 right; run: true once it races off). */
function eggStep(b) {
  const e = ++b.egg,
    x = b.kx - 50;
  if (e === 1) {
    b.cracks = 0;
    b.shell = [];
    b.baby = null;
  }
  if (e === EGG.land || e === EGG.bounce) {
    // it lands, bounces, and settles
    const big = e === EGG.land;
    dust(x - 30, GY, big ? 10 : 6);
    dust(x + 30, GY, big ? 10 : 6);
    shake = Math.max(shake, big ? 8 : 4);
    sfx.thud();
  }
  const c = EGG.cracks.indexOf(e);
  if (c >= 0) {
    b.cracks = c + 1;
    (sfx.crack || sfx.thud)();
    dust(x, GY - 60, 5);
  }
  if (e === EGG.pop) {
    // the top pops off: shell pieces fly up and fall back, with a puff of dust and no flash
    for (let i = 0; i < 7; i++)
      b.shell.push({
        x: x + rnd(-24, 24),
        y: GY - 135,
        vx: rnd(-4, 4),
        vy: rnd(-11, -6),
        r: rnd(0, 6.28),
        vr: rnd(-0.3, 0.3),
        k: i % 3,
        s: rnd(0.7, 1.2),
      });
    puff(x, GY - 140, '#fff3d6', 14);
    dust(x, GY - 130, 10);
    shake = Math.max(shake, 6);
    sfx.boom();
  }
  for (const s of b.shell) {
    s.vy += 0.4;
    s.x += s.vx;
    s.y += s.vy;
    s.r += s.vr;
    if (s.y > GY - 5) {
      s.y = GY - 5;
      s.vy = Math.abs(s.vy) > 2 ? -s.vy * 0.35 : 0;
      s.vx *= 0.6;
      s.vr *= 0.5;
    }
  }
  if (e === EGG.hatch) b.baby = { x, y: GY - 110, vx: 1.6, vy: -6, face: -1, run: false }; // hops out of the egg
  const m = b.baby;
  if (!m) return;
  if (!m.run) {
    m.face = p.x + 17 < m.x ? -1 : 1; // its three heads look at Red Eye
    m.x += m.vx;
    m.vy += 0.45;
    m.y += m.vy;
    if (m.y >= GY) {
      if (m.vx) dust(m.x, GY, 5); // lands
      m.y = GY;
      m.vy = 0;
      m.vx = 0;
    }
  }
  if (e === EGG.squeak) {
    (sfx.squeak || sfx.hiss)();
    pop(m.x, m.y - 80, 'Eek!', '#ffd24a');
    pop(m.x, m.y - 125, 'It’s Shapeshifter!', '#c7a2ff');
  }
  if (e === EGG.run) {
    // races off to the right, out of the arena, and is gone before the screen ends
    m.run = true;
    m.face = 1;
    m.go = Math.max(9, (cam + viewW + 90 - m.x) / 34);
    sfx.whoosh();
  }
  if (m.run) {
    m.vx += (m.go - m.vx) * 0.2;
    m.x += m.vx;
    if (e % 3 === 0) dust(m.x - 16, GY, 2);
  }
}
/** Pops the next few circles of a beaten boss's body, tail first, each in a little firework; the last pop bursts
    the head. Circles hidden behind the temple wall go without a firework. */
function popBody(b) {
  const pts = bodyPts(b),
    C = b.col,
    cols = ['#ffe14d', C.m, C.h, '#ffffff'];
  while (b.pop < pts.length && pts[pts.length - 1 - b.pop][0] > 1000) b.pop++;
  for (let i = 0; i < 3 && b.pop < pts.length; i++) {
    const [x, y] = pts[pts.length - 1 - b.pop];
    b.pop++;
    firework(x, y, cols, 14, 4);
  }
  sfx.firework();
  if (b.pop < pts.length) return;
  b.gone = true;
  if (b.heads)
    b.heads.forEach((h, i) => {
      // Shapeshifter's other two heads burst too, each in its own colours
      if (i === b.head) return;
      const hc = b.cfg.heads[i].col;
      firework(h.x, h.y, ['#ffffff', hc.m, hc.h, '#ffe14d', hc.b, hc.a], 36, 6.5);
      puff(h.x, h.y, hc.b, 12);
      h.gone = true;
    });
  const K = b.cfg.heads ? b.cfg.heads[b.head].col : C; // Shapeshifter's acting head bursts in its own colours
  firework(b.hx, b.hy, ['#ffffff', K.m, K.h, '#ffe14d', K.b, '#ff6a4d'], 44, 7.5);
  firework(b.hx, b.hy, ['#ffe14d', '#ffffff', '#fff3a8'], 22, 3.5);
  puff(b.hx, b.hy, K.b, 16);
  flash = 10; // one soft flash, not a flicker
  shake = Math.max(shake, 12);
  sfx.boom();
  pop(b.hx, b.hy - 70, b.cfg.name + ' is beaten!', '#ffc928');
}

function bossStep() {
  const b = B,
    ph2 = b.phase === 2;
  b.tick++;
  if (b.inv > 0) b.inv--;
  if (b.sw > 0) b.sw--;
  if (b.cfg.heads && !b.heads) initHeads(b);
  const rest = GY - 130 + Math.sin(b.tick * 0.05) * 6;
  switch (b.st) {
    case 'intro':
      if (b.cfg.heads) {
        b.hx += (HEAD_IDLE[b.head].x - b.hx) * 0.035;
        b.hy += (HEAD_IDLE[b.head].y - b.hy) * 0.05;
      } else {
        b.hx += (640 - b.hx) * 0.035;
        b.hy = rest;
      }
      if (--b.t <= 0) {
        b.st = 'idle';
        b.t = 50;
      }
      break;
    case 'idle': {
      if (b.cfg.heads)
        restHead(b, 0.12); // every head is back at its own spot
      else {
        const tx = Math.max(420, Math.min(700, p.x + 17 + 280));
        b.hx += Math.sign(tx - b.hx) * Math.min(Math.abs(tx - b.hx), ph2 ? 1.8 : 1.1);
        b.hy = rest;
      }
      if (--b.t <= 0) pickAttack();
      break;
    }
    case 'take': {
      // Shapeshifter's picked head glides out to Red Eye's side: its glow (B.heads[].warn) is the warning
      const tx = Math.max(420, Math.min(640, p.x + 17 + 280)); // (its right edge stays under 730)
      b.hx += (tx - b.hx) * 0.08;
      b.hy += (rest - b.hy) * 0.08;
      if (--b.t <= 0) launchAttack(b, b.next);
      break;
    }
    case 'windup':
      b.hy += (GY - 168 - b.hy) * 0.12;
      b.hx += (b.from + 26 - b.hx) * 0.1;
      if (--b.t <= 0) {
        b.st = 'lunge';
        b.t = b.strike = lungeFrames(b).strike;
        b.from = b.hx;
        b.to = Math.max(110, b.hx - 300);
        sfx.lunge();
      }
      break;
    case 'lunge': {
      const k = 1 - b.t / b.strike,
        e = 1 - (1 - k) * (1 - k);
      b.hx = b.from + (b.to - b.from) * e;
      b.hy = GY - 168 + 134 * e;
      if (--b.t <= 0) {
        b.st = 'stuck';
        b.t = ph2 ? 80 : 105;
        shake = 12;
        dust(b.hx - 20, GY, 16);
        sfx.thud();
      }
      break;
    }
    case 'stuck':
      b.hy = GY - 34; // (only a lunge ends here: the blue and gold heads go back up, see endAttack)
      if (--b.t <= 0) {
        b.st = 'recover';
        b.t = 40;
        b.to = Math.min(700, b.hx + 260);
      }
      break;
    case 'mad':
      madStep(b, rest);
      break;
    case 'dazed':
      dazedStep(b);
      break;
    case 'poofin': // Shapeshifter's first trick: smoke over the heads, then he's another cobra
      restHead(b, 0.12);
      if (--b.t <= 0) becomeCobra(b);
      break;
    case 'poofout': // ... and back: the heads reappear
      restHead(b, 0.12);
      if (--b.t <= 0) {
        b.st = 'recover'; // no free hit
        b.t = 40;
      }
      break;
    case 'hide': // his second trick
      hideStep(b);
      break;
    case 'recover':
      if (b.cfg.heads)
        restHead(b, 0.1); // back to its own spot
      else {
        b.hx += (b.to - b.hx) * 0.08;
        b.hy += (rest - b.hy) * 0.1;
      }
      if (--b.t <= 0) {
        b.st = 'idle';
        b.t = b.cfg.heads ? (ph2 ? 15 : 30) + rnd(0, 20) : ph2 ? 45 + rnd(0, 30) : 70 + rnd(0, 40); // (the next head's glow is the pause)
      }
      break;
    case 'wave':
      b.hy = rest;
      b.t--;
      if (b.t === 24 || (ph2 && b.t === 2)) b.sw = 16;
      if (b.sw === 10) {
        waves.push({ x: b.hx - 30, vx: ph2 ? -7 : -6, life: 220 });
        sfx.whoosh();
      }
      if (b.t <= -16) {
        b.st = 'idle';
        b.t = ph2 ? 45 : 75;
      }
      break;
    case 'summon':
      b.hy = rest;
      if (b.t === 18) summon();
      if (--b.t <= 0) {
        b.raise = 0;
        b.st = 'idle';
        b.t = ph2 ? 55 : 85;
      }
      break;
    case 'slam':
      b.t--;
      if (b.t > 14) b.hy += (GY - 195 - b.hy) * 0.12;
      else if (b.t > 8) b.hy += (GY - 48 - b.hy) * 0.55;
      else b.hy += (rest - b.hy) * 0.06; // (the gold head's 'recover' lifts it the rest of the way)
      if (b.t === 8) {
        waves.push({ x: b.hx - 46, vx: ph2 ? -7 : -6, life: 220, c: b.col.m });
        if (ph2) waves.push({ x: b.hx - 46, vx: -4, life: 280, c: b.col.m });
        shake = 12;
        dust(b.hx - 30, GY, 14);
        sfx.thud();
      }
      if (b.cfg.heads ? b.t <= -2 : b.t <= -24) endAttack(b);
      break;
    case 'spit':
      b.hy = rest;
      b.t--;
      if (b.t === 26 || b.t === 18 || b.t === 10 || (ph2 && b.t === 2)) {
        spits.push({
          x: b.hx - 40,
          y: b.hy + 12,
          vx: -(3.2 + ((26 - b.t) / 8) * 1.4 + Math.random() * 0.6),
          vy: -7.2,
          g: 0.25,
          life: 300,
        });
        sfx.spit();
      }
      if (b.t <= -16) endAttack(b);
      break;
    case 'spikes':
      b.t--;
      if (b.t > 24) b.hy += (GY - 178 - b.hy) * 0.12;
      else b.hy += (rest - b.hy) * 0.08;
      if (b.t === 24) {
        const n = ph2 ? 7 : 5;
        for (let i = 0; i < n; i++)
          spits.push({
            x: b.hx + 90 + i * 42,
            y: GY - 64,
            vx: -(2.5 + i * 1.6 + Math.random() * 0.8),
            vy: -(9 + Math.random() * 2),
            g: 0.3,
            life: 260,
            spike: true,
          });
        shake = 6;
        sfx.clang();
        sfx.whoosh();
      }
      if (b.t === 10) {
        const sx = b.hx - 40,
          sy = b.hy + 10,
          dx = p.x + 17 - sx,
          dy = p.y + p.h / 2 - sy,
          d = Math.hypot(dx, dy) || 1;
        spits.push({ x: sx, y: sy, vx: (dx / d) * 7.5, vy: (dy / d) * 7.5, life: 160, spike: true });
        if (ph2) spits.push({ x: sx, y: sy, vx: (dx / d) * 7.5, vy: (dy / d) * 7.5 - 1.4, life: 160, spike: true });
        sfx.spit();
      }
      if (b.t <= -16) {
        b.st = 'idle';
        b.t = ph2 ? 45 : 70;
      }
      break;
    /* burrow (Shadow): sink into the ground, chase Red Eye as a dirt mound, burst up under him, lie dazed (hit it!), then dive back home */
    case 'dive': {
      const k = 1 - b.t / 34;
      b.hy = rest;
      b.sink = k < 0.2 ? -k * 0.3 : Math.pow((k - 0.2) / 0.8, 2);
      if (b.t === 24) {
        dust(b.hx, GY, 18);
        dust(b.hx + 150, GY, 12);
        shake = 8;
        sfx.whoosh();
      }
      if (--b.t <= 0) {
        b.sink = 1;
        b.st = 'under';
        b.t = ph2 ? 70 : 95;
        b.mx = b.hx - 30;
        b.hy = GY + 150;
      }
      break;
    }
    case 'under': {
      const tx = Math.max(60, Math.min(720, p.x + 17));
      b.mx += Math.sign(tx - b.mx) * Math.min(Math.abs(tx - b.mx), ph2 ? 4.2 : 3.2);
      if (b.tick % 5 === 0) dust(b.mx, GY, 3);
      if (b.tick % 24 === 0) sfx.rumble();
      shake = Math.max(shake, 2);
      if (--b.t <= 0 || Math.abs(tx - b.mx) < 4) {
        b.st = 'rumble';
        b.t = ph2 ? 26 : 38;
        pop(b.mx, GY - 70, '!', '#ffe14d');
        sfx.hiss();
      }
      break;
    }
    case 'rumble':
      shake = Math.max(shake, 4);
      if (b.tick % 4 === 0) dust(b.mx + rnd(-30, 30), GY, 2);
      if (--b.t <= 0) {
        b.st = 'burst';
        b.t = 22;
        b.hole = b.mx;
        b.hx = b.mx;
        b.hy = GY + 90;
        shake = 16;
        dust(b.mx, GY, 26);
        for (let i = 0; i < 12; i++)
          parts.push({
            x: b.mx + rnd(-30, 30),
            y: GY - 4,
            vx: rnd(-4, 4),
            vy: rnd(-10, -4),
            g: 0.4,
            life: 40,
            max: 40,
            r: rnd(3, 6),
            c: PAL.dirt[i % 3],
          });
        sfx.roar();
        sfx.thud();
      }
      break;
    case 'burst':
      if (b.t > 10) b.hy += (GY - 175 - b.hy) * 0.45;
      else b.hy += (GY - 34 - b.hy) * 0.35;
      if (
        b.t > 8 &&
        p.inv <= 0 &&
        !p.dead &&
        hit({ x: p.x, y: p.y, w: p.w, h: p.h }, { x: b.hole - 44, y: b.hy - 50, w: 88, h: GY - b.hy + 50 })
      )
        hurt({ x: b.hole });
      if (--b.t <= 0) {
        b.st = 'dazed';
        b.t = ph2 ? 75 : 100;
        b.dazeTo = b.hx; // stays by its hole
        b.hy = GY - 34;
        shake = 10;
        dust(b.hx - 20, GY, 12);
        sfx.thud();
      }
      break;
    case 'redive':
      b.hy += (GY + 120 - b.hy) * 0.18;
      if (b.t === 20) dust(b.hole, GY, 14);
      if (--b.t <= 0) {
        b.hole = null;
        b.hx = Math.max(460, Math.min(700, p.x + 17 + 300));
        b.hy = rest;
        b.sink = 1;
        b.st = 'rise';
        b.t = 40;
        dust(b.hx, GY, 16);
        dust(b.hx + 160, GY, 12);
        sfx.whoosh();
      }
      break;
    case 'rise': {
      const k = 1 - b.t / 40;
      b.hy = rest;
      b.sink = (1 - k) * (1 - k);
      if (--b.t <= 0) {
        b.sink = 0;
        b.ug = false;
        b.st = 'idle';
        b.t = ph2 ? 45 : 70;
      }
      break;
    }
    case 'defeat':
      defeatStep(b);
      break;
  }
  if (b.heads) updateHeads(b);
}
/** A spit or a slam is over. Every other boss goes back to fighting ('idle'); Shapeshifter's blue and gold heads go back
    up to their own spot ('recover'), not hittable: no free hit. Only the red head's lunge leaves a head stuck low. */
function endAttack(b) {
  if (b.cfg.heads) {
    b.st = 'recover';
    b.t = 40;
  } else {
    b.st = 'idle';
    b.t = b.phase === 2 ? 45 : 75;
  }
}

/* ---------- Shapeshifter's tricks ---------- */
/** Starts a trick, 'change' or 'hide' (pickAttack when one is due; the tests call it too). */
function startTrick(b, kind) {
  if (b.st === 'defeat' || b.as || b.hid) return;
  if (!b.heads) initHeads(b);
  b.since = 0;
  b.tricks++;
  b.burn = 0;
  b.inv = 0;
  b.justTrick = true; // the next pick is a normal attack
  b.wn = 0;
  b.raise = 0;
  b.ug = false;
  b.hole = null;
  headPuffs(b);
  sfx.whoosh();
  if (kind === 'hide') startHide(b);
  else {
    b.st = 'poofin';
    b.t = 24;
  }
}
/** A grey puff over each of the three heads (no flash). */
function headPuffs(b) {
  b.heads.forEach((h, i) => puff(i === b.head ? b.hx : h.x, i === b.head ? b.hy : h.y, '#b9b3c9', 12));
}
/** Trick one, after the smoke: he's one of World 1's giant cobras and does its mad move once. A different one each
    time (copyMove, mad.js: the same deck the Dragon Cobra copies from). */
function becomeCobra(b) {
  b.move = copyMove(b);
  b.as = BOSSES.find(c => c.mad === b.move && !c.duel);
  b.col = b.as.col;
  b.hx = 650;
  b.hy = GY - 130;
  b.wn = 0;
  b.heads.forEach((h, i) => {
    h.x = HEAD_IDLE[i].x;
    h.y = HEAD_IDLE[i].y;
  });
  puff(b.hx, b.hy, '#b9b3c9', 16);
  puff(b.hx + 60, GY - 60, '#b9b3c9', 10);
  sfx.whoosh();
  const m = madMove(b);
  showBanner(TRICK_WORDS.change, b.as.name + '!', MAD[b.move].name + ' ' + MAD[b.move].tip, true);
  BN.t = 100;
  b.st = 'mad';
  PARTS[m.part].start(b, m);
  sfx[m.sound]();
}
/** His move is over (madStep): poof, he's himself again with the three heads at their own spots. */
function endChange(b) {
  puff(b.hx, b.hy, '#b9b3c9', 16);
  b.as = null;
  b.col = b.cfg.col;
  b.raise = 0;
  b.sw = 0;
  b.hx = HEAD_IDLE[b.head].x;
  b.hy = HEAD_IDLE[b.head].y;
  b.heads.forEach((h, i) => {
    h.x = HEAD_IDLE[i].x;
    h.y = HEAD_IDLE[i].y;
  });
  headPuffs(b);
  sfx.whoosh();
  b.st = 'poofout';
  b.t = 24;
}
/** Trick two: five lanterns and chimneys across the rooftop, one fake; the cobra is parked far off screen. */
function startHide(b) {
  const a = p.x + 17,
    kinds = ['lantern', 'lantern', 'chimney', 'chimney', Math.random() < 0.5 ? 'lantern' : 'chimney'];
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  let ok = HIDE_SLOTS.filter(x => Math.abs(x - a) >= 150 && x !== b.slot);
  if (!ok.length) ok = HIDE_SLOTS.filter(x => Math.abs(x - a) >= 150);
  if (!ok.length) ok = HIDE_SLOTS;
  b.slot = ok[Math.floor(Math.random() * ok.length)];
  b.props = HIDE_SLOTS.map((x, i) => ({ x, w: 46, h: 78, kind: kinds[i], fake: x === b.slot, warn: 0, cd: 0, wob: 0 }));
  b.hid = true;
  b.hidT = 0;
  b.hx = 1500;
  b.hy = GY - 34;
  b.st = 'hide';
  b.t = HIDE_TIME;
  showBanner(TRICK_WORDS.hideTop, TRICK_WORDS.hideName, TRICK_WORDS.hideTip, true);
  BN.t = 100;
}
/** One frame of hiding: the tell, then after HIDE_TIME the burst out of the fake one (54 frames of warning, one dodge:
    step out of the 90px spot), then he poofs back to his rest place. */
function hideStep(b) {
  b.hidT++;
  const fake = b.props.find(q => q.fake);
  for (const q of b.props) {
    if (q.wob > 0) q.wob--;
    if (q.cd > 0) q.cd--;
  }
  if (fake.warn > 0) fake.warn--;
  if (--b.t > 0) return;
  if (!fake.go) {
    fake.go = true;
    fake.warn = 54;
    zones.push({ kind: 'burst', x: fake.x, w: 90, h: 150, t: 0, warn: 54, act: 20 });
    b.t = 54 + 20 + 8;
    sfx.rumble();
    return;
  }
  puff(fake.x, GY - 40, '#b9b3c9', 14);
  sfx.whoosh();
  b.hid = false;
  b.props = null;
  b.hx = HEAD_IDLE[b.head].x;
  b.hy = HEAD_IDLE[b.head].y;
  headPuffs(b);
  b.st = 'recover'; // no free hit
  b.t = 40;
}
/** A sword or star hits hiding place `pr`: the fake one gives him away (true), a real one only clangs or puffs. */
function pokeProp(b, pr, by) {
  if (pr.fake) return true;
  if (pr.cd > 0) return false;
  pr.wob = 14;
  pr.cd = 12;
  if (pr.kind === 'chimney') {
    pop(pr.x, GY - pr.h - 10, TRICK_WORDS.clang, '#dfe6ea');
    sparkle(pr.x, GY - pr.h / 2);
    sfx.clang();
  } else {
    puff(pr.x, GY - pr.h / 2, '#ffd9a0', 8);
    sfx.whoosh();
  }
  return false;
}
/** He's found: he pops out dizzy at the fake one, and the hit that found him goes through (bossHit). */
function revealHim(b) {
  const fake = b.props.find(q => q.fake),
    x = Math.max(110, Math.min(700, fake.x + 20)); // (a head's right edge stays on screen)
  b.hid = false;
  b.props = null;
  BN.t = 0; // the 'Find the fake one!' banner is done
  zones = zones.filter(z => z.kind !== 'burst');
  b.hx = x;
  b.hy = GY - 34;
  b.heads.forEach((h, i) => {
    if (i === b.head) {
      h.x = x;
      h.y = GY - 34;
    }
  });
  puff(fake.x, GY - 40, '#b9b3c9', 14);
  puff(x, GY - 40, '#b9b3c9', 10);
  sfx.whoosh();
  pop(fake.x, GY - 130, TRICK_WORDS.found, '#ffe14d');
  b.st = 'dazed';
  b.dazeTo = b.hx;
  b.hole = null;
  b.t = 70;
}
