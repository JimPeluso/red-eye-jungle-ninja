/* The newer snake kinds 11-15 (Drop, Spring, Fire, Shield and Ghost snakes): how they move and attack. */
'use strict';
/* ---------- newer snakes ----------
   The 6th number in a level's sn list picks the kind; mkSnake sets a flag for each:
   11 drop    Hangs head-down from a vine, DROP_HEIGHT up. When Red Eye comes near it shakes (30 frames, "!",
              leaves fall), drops onto the ground, then races along its patrol.
   12 spring  Coils up like a spring (24 frames, "boing"), then hops at Red Eye in an arc. Stomping it works.
   13 fire    Leaves little flames behind it (spots, kind 'flame', see mad.js; on the ground or on its log) that
              burn for 2 seconds.
   14 shield  Sword and stars clang off its front (shieldFront); it turns slowly to face Red Eye (40 frames),
              so jump over it and hit its back. Stomping it works.
   15 ghost   Fades out and back in; while faded (ghostFaded) it can't hurt Red Eye and can't be hit.
   All five take 2 sword hits (health 2.2: the designer's "special snakes have 10% more health" rule).
   s.off is how high above its ground line a snake is (hanging, hopping or floating); ebox and drawing use it. */
const DROP_HEIGHT = 190;
/* A Fire Snake fed by the Fire Sword (strike() in js/weapons.js). s.fed counts the hits and s.grow is its size: 0
   normal, FIRE_HUGE is HUGE. It grows a size a hit up to the one before HUGE, then holds more fire at that size, glowing
   hotter, until FIRE_HOLD hits. From FIRE_BIG it flies (fireFly) and spits fireballs; at FIRE_HUGE it comes down, swells
   (s.boom counts down from s.fuse) and bursts.
   With FIRE_CHAIN the burst hurts the other snakes within FIRE_BURST_R too (blastSnakes), and sets off every Fire
   Snake in it, whatever its size: it swells up fast and bursts FIRE_CHAIN_FUSE frames later, the next one
   FIRE_CHAIN_GAP after that, so they go off like dominoes. One chain hurts Red Eye with one burst at most. */
const FIRE_HOLD = 8, // hits it can hold (5 at first; the designer: "can hold more fire")
  FIRE_HUGE = 5,
  FIRE_BIG = 3,
  FIRE_SPIT_WARN = 36, // frames it stands still before a fireball flies
  FIRE_SPIT_GAP = 130, // frames from one warning to the next
  FIRE_FLY = 120, // how high a BIG one hovers: Red Eye (56 tall) runs under it, and a jump reaches it
  FIRE_DIVE_WARN = 45, // frames of warning before it swoops
  FIRE_DIVE = 26, // frames the swoop takes
  FIRE_REST = 130, // frames it stays on the ground afterwards, where the sword reaches it
  FIRE_BOOM = 100, // frames of swelling before the pop
  FIRE_BURST_R = 200,
  FIRE_BURST_DMG = 2,
  FIRE_CHAIN = true, // false = a pop only hurts Red Eye
  FIRE_CHAIN_FUSE = 60, // frames from set off to pop: running out of the ring takes about 38
  FIRE_CHAIN_GAP = 12; // each further snake set off by the same pop waits this much longer, nearest first
/** The chain going on now. growFire starts a fresh one when a snake is fed to HUGE and nothing else is swelling.
    hurt: a burst of it has hit Red Eye; said: "Chain reaction!" was shown; popped: its first burst has happened;
    popAt and boomAt: the frame (T) of the last burst, and of the last boom heard. */
const newFireChain = () => ({ hurt: false, said: false, popped: false, popAt: -1e9, boomAt: -1e9 });
let fireChain = newFireChain();
/** How big a Fire Snake is drawn (1 = normal, 2.8 = HUGE, 213 x 73px). Its hit box is in ebox() (js/enemies.js). */
const fireScale = s => 1 + 0.36 * (s.grow || 0);
const GHOST_CYCLE = 200; // frames: solid 0-109, fading 110-129, faded 130-179, coming back 180-199
const isNewSnake = s => s.drop || s.spring || s.fire || s.shield || s.ghost;
const ghostPhase = s => (s.t + s.ph) % GHOST_CYCLE;
const ghostFaded = s => s.ghost && ghostPhase(s) >= 118 && ghostPhase(s) < 186;
/** Is something at x in front of a shield snake (where its shield faces)? */
const shieldFront = (s, x) => s.shield && Math.sign(x - s.x) === s.dir;

/** Walks a snake along its patrol (a to b), turning at the ends. */
function patrol(s, speed) {
  s.x += s.dir * speed;
  s.moving = true;
  if (s.x < s.a) {
    s.x = s.a;
    s.dir = 1;
  } else if (s.x > s.b) {
    s.x = s.b;
    s.dir = -1;
  }
}

/** moveSnake() hands the newer kinds to this. play: Red Eye can be attacked; dxp: how far right of the snake he is. */
function moveNewSnake(s, play, dxp, same) {
  if (s.drop) {
    if (s.off > 0) {
      if (s.ns === 0) {
        // waiting on the vine for Red Eye to walk underneath
        if (play && Math.abs(dxp) < 140 && p.y + p.h > GY - 80) {
          s.ns = 1;
          s.nt = 30;
          pop(s.x, s.y - s.off - 78, '!', '#ffe14d');
          sfx.rustle();
        }
      } else if (s.ns === 1) {
        // shaking: the warning
        if (s.nt % 6 === 0)
          parts.push({
            x: s.x + rnd(-14, 14),
            y: s.y - s.off - 60,
            vx: rnd(-0.6, 0.6),
            vy: rnd(0.6, 1.4),
            g: 0.03,
            life: 40,
            max: 40,
            r: 3,
            c: '#7cc63f',
          });
        if (--s.nt <= 0) {
          s.ns = 2;
          s.vy = 0;
          sfx.whoosh();
        }
      } else {
        // falling
        s.vy += 0.9;
        s.off -= s.vy;
        if (s.off <= 0) {
          s.off = 0;
          s.vy = 0;
          s.ns = 3;
          s.dir = dxp < 0 ? -1 : 1;
          dust(s.x, s.y, 12);
          sfx.thud();
        }
      }
      return;
    }
    patrol(s, s.sp * 1.4);
    return;
  }

  if (s.spring) {
    if (s.cd > 0) s.cd--;
    if (s.ns === 1) {
      // coiling down: the warning
      if (--s.nt <= 0) {
        s.ns = 2;
        s.vy = -10.5;
        s.vx = s.dir * 3;
        sfx.jump();
      }
      return;
    }
    if (s.ns === 2) {
      // hopping: about 90px up and 100px forward
      s.vy += 0.6;
      s.off -= s.vy;
      s.x = Math.max(s.a, Math.min(s.b, s.x + s.vx));
      s.moving = true;
      if (s.off <= 0) {
        s.off = 0;
        s.ns = 0;
        s.cd = 70;
        s.nt = 14; // a wobble on landing
        dust(s.x, s.y, 8);
      }
      return;
    }
    if (s.nt > 0) s.nt--;
    if (play && same && Math.abs(dxp) < 260 && s.cd <= 0) {
      s.dir = dxp < 0 ? -1 : 1;
      s.ns = 1;
      s.nt = 24;
      sfx.boing();
      return;
    }
    patrol(s, s.sp * 0.5);
    return;
  }

  if (s.fire) {
    if (s.boom > 0) {
      // swelling: it comes down if it was flying, stands still, then bursts. One set off while still small grows a
      // size every 5 frames on the way
      if (s.grow < FIRE_HUGE && (s.fuse - s.boom) % 5 === 0) {
        s.grow++;
        fitFire(s);
      }
      s.off = Math.max(0, s.off - 10);
      if (--s.boom === 0) fireBurst(s, play);
      return;
    }
    if (s.grow >= FIRE_BIG && fireFly(s, play, dxp)) return;
    if (s.spit > 0) {
      // the fireball's warning: it stands still and faces Red Eye
      s.dir = dxp < 0 ? -1 : 1;
      if (--s.spit === 0) {
        // high enough to duck under, low enough to jump over
        spits.push({ x: s.x + s.dir * (ebox(s).w / 2 + 6), y: s.y - 48, vx: s.dir * 4.6, life: 150, ball: true });
        sfx.spit();
      }
      return;
    }
    if (s.grow >= FIRE_BIG) {
      if (s.cd > 0) s.cd--;
      else if (play && Math.abs(dxp) > 110 && Math.abs(dxp) < 440 && Math.abs(p.y + p.h - s.y) < 150) {
        s.dir = dxp < 0 ? -1 : 1;
        s.spit = FIRE_SPIT_WARN;
        s.cd = FIRE_SPIT_GAP - FIRE_SPIT_WARN;
        sfx.hiss();
        return;
      }
    }
    if (s.b - s.a > 4) patrol(s, s.sp);
    else s.dir = dxp < 0 ? -1 : 1; // too big for its spot to walk: it watches Red Eye
    // a little flame behind it every 24 frames, at most 6 burning at once, on its ground or its log (y)
    if (play && s.t % 24 === 0 && zones.filter(z => z.from === s.id).length < 6)
      zones.push({ kind: 'flame', x: flameX(s), y: s.y, w: 22, h: 26, t: 0, warn: 0, act: 120, from: s.id });
    return;
  }

  if (s.shield) {
    const near = play && same && Math.abs(dxp) < 220,
      want = dxp < 0 ? -1 : 1;
    // turns to face Red Eye, but slowly: 40 frames to get round
    if (near && want !== s.dir) {
      if (++s.nt >= 40) {
        s.dir = want;
        s.nt = 0;
        sfx.hiss();
      }
    } else s.nt = 0;
    s.x += s.dir * s.sp * (near ? 0.8 : 0.6);
    s.moving = true;
    if (s.x < s.a) {
      s.x = s.a;
      if (!near) s.dir = 1;
    } else if (s.x > s.b) {
      s.x = s.b;
      if (!near) s.dir = -1;
    }
    return;
  }

  if (s.ghost) {
    s.off = 8 + Math.sin(s.t * 0.08) * 6; // floats a little
    patrol(s, s.sp * 0.7);
    const k = ghostPhase(s);
    if (k > 180 && k % 4 === 0) sparkle(s.x + rnd(-30, 30), s.y - s.off - rnd(5, 30)); // shimmering back in
  }
}

/** Where a Fire Snake's next little flame goes: behind it, but never past the ends of its log. */
function flameX(s) {
  const x = s.x - s.dir * 34,
    log = s.y !== GY && PLATS.find(q => q[1] === s.y && q[0] <= s.x && s.x <= q[0] + q[2]);
  return log ? Math.max(log[0] + 11, Math.min(log[0] + log[2] - 11, x)) : x;
}
/** A BIG Fire Snake flies (the designer: "can fly", December 24, 2026). True while it's in the air. s.ns: 0 on the
    ground for s.nt frames (it walks and spits there), 1 hovering, 2 the swoop's warning, 3 swooping at the spot where
    Red Eye was when it set off (s.tx). It never leaves its patrol, so it keeps clear of lanterns and the gate. */
function fireFly(s, play, dxp) {
  const face = dxp < 0 ? -1 : 1;
  if (s.ns === 0) {
    if (--s.nt > 0 || s.spit > 0) return false;
    s.ns = 1;
    s.nt = 60; // it gets up there before it can swoop
    dust(s.x, s.y, 10);
    sfx.whoosh();
  }
  s.moving = true;
  if (s.ns === 1) {
    s.off += (FIRE_FLY + Math.sin(s.t * 0.06) * 8 - s.off) * 0.08;
    if (s.b - s.a > 4) patrol(s, s.sp);
    else s.dir = face;
    if (s.nt > 0) s.nt--;
    else if (play && Math.abs(dxp) < 300 && Math.abs(p.y + p.h - s.y) < 150) {
      s.ns = 2;
      s.nt = FIRE_DIVE_WARN;
      sfx.hiss();
    }
  } else if (s.ns === 2) {
    s.dir = face;
    if (--s.nt <= 0) {
      s.ns = 3;
      s.nt = FIRE_DIVE;
      s.tx = s.x + dxp;
      sfx.lunge();
    }
  } else {
    s.x += (Math.max(s.a, Math.min(s.b, s.tx)) - s.x) / s.nt;
    s.off -= s.off / s.nt;
    if (--s.nt <= 0) {
      s.off = 0;
      s.ns = 0;
      s.nt = FIRE_REST;
      s.cd = 20; // a fireball soon after it lands
      dust(s.x, s.y, 14);
      sfx.thud();
    }
  }
  return true;
}
/** How many hits a Fire Snake holds past the last size before HUGE. */
const fireHeld = s => (s.boom ? 0 : Math.max(0, s.fed - (FIRE_HUGE - 1)));
/** The Fire Sword feeds a Fire Snake: one step bigger, or hotter once it's as big as it gets before HUGE. */
function growFire(s) {
  if (s.boom > 0 || s.grow >= FIRE_HUGE) return;
  s.fed++;
  s.grow = s.fed >= FIRE_HOLD ? FIRE_HUGE : Math.min(s.fed, FIRE_HUGE - 1);
  fitFire(s);
  puff(s.x, s.y - s.off - 20 * fireScale(s), '#ff8a3d', 12);
  sfx.crackle();
  // one pop-up at a time: the last hit's is still showing, and they'd be drawn over each other
  pops = pops.filter(q => !['Fire feeds it!', 'It can fly!'].includes(q.t) || Math.abs(q.x - s.x) > 200);
  const wings = s.fed === FIRE_BIG;
  if (wings) s.nt = 15; // then it takes off
  if (s.grow === FIRE_HUGE) {
    if (FIRE_CHAIN && !snakes.some(t => t !== s && t.alive && t.boom > 0)) fireChain = newFireChain();
    s.fuse = s.boom = FIRE_BOOM;
    s.spit = 0;
    pop(s.x, s.y - 150, 'It’ll pop! Run!', '#ffe14d');
    sfx.rumble();
  } else pop(s.x, s.y - s.off - 30 - 26 * fireScale(s), wings ? 'It can fly!' : 'Fire feeds it!', '#ff9f43');
}
/** Keeps a grown Fire Snake's body on its ground or log, and out of the lanterns, the gate and the start. */
function fitFire(s) {
  const half = 38 * fireScale(s);
  const under =
    s.y === GY
      ? SEGS.find(g => g[0] <= s.x && s.x <= g[1])
      : PLATS.filter(q => q[1] === s.y && q[0] <= s.x && s.x <= q[0] + q[2]).map(q => [q[0], q[0] + q[2]])[0];
  if (!under) return;
  let lo = under[0] + half,
    hi = under[1] - half;
  if (lo > hi) lo = hi = (under[0] + under[1]) / 2; // a log shorter than it is: it sits in the middle
  // cut out of lo..hi the spots too close to a lantern, the gate or the start
  let free = [[lo, hi]];
  const keepOut = [...LANT.map(([x]) => [x - half - 10, x + 60 + half]), [GATE - 60 - half, 1e9], [-1e9, 200 + half]];
  for (const [a, b] of keepOut)
    free = free.flatMap(([l, r]) =>
      b < l || a > r
        ? [[l, r]]
        : [
            [l, a],
            [b, r],
          ].filter(([u, v]) => u <= v),
    );
  const near = ([l, r]) => Math.abs(Math.max(l, Math.min(r, s.x)) - s.x);
  const [l, r] = free.sort((u, v) => near(u) - near(v))[0] || [lo, hi];
  s.a = Math.max(l, Math.min(r, s.a));
  s.b = Math.max(l, Math.min(r, s.b));
  s.x = Math.max(s.a, Math.min(s.b, s.x));
}
/** A HUGE Fire Snake pops: that beats it, and it hurts Red Eye if he's close (once a chain at most). With FIRE_CHAIN
    the blast reaches the other snakes too. Bursts close together are drawn lighter and share one boom. */
function fireBurst(s, play) {
  const x = s.x,
    y = s.y - 40,
    later = FIRE_CHAIN && fireChain.popped;
  burstFx(x, y, FIRE_BURST_R, FIRE_CHAIN && T - fireChain.popAt < 40);
  fireChain.popAt = T;
  fireChain.popped = true;
  if (!FIRE_CHAIN || T - fireChain.boomAt >= 20) {
    fireChain.boomAt = T;
    sfx.boom();
  }
  const near = Math.hypot(p.x + p.w / 2 - x, p.y + p.h / 2 - y) < FIRE_BURST_R;
  if (play && p.inv <= 0 && near && !(FIRE_CHAIN && fireChain.hurt)) {
    fireChain.hurt = true;
    hurt({ x, dmg: FIRE_BURST_DMG });
  }
  kill(s);
  shake = Math.max(shake, later ? 9 : 14);
  if (FIRE_CHAIN) blastSnakes(s);
}
/** What s's burst does to the other snakes within FIRE_BURST_R: a Fire Snake is set off, any other is hurt, through a
    shield too. A faded Ghost Snake, a Rock Snake hiding as a boulder and snakes far off the screen are left alone. */
function blastSnakes(s) {
  const y = s.y - 40,
    dist = t => Math.hypot(t.x - s.x, t.y - t.off - 20 - y),
    lit = [];
  for (const t of snakes) {
    if (!t.alive || t.dy < 0 || ghostFaded(t) || (t.rock && !t.rk)) continue;
    if (t.x < cam - FIRE_BURST_R || t.x > cam + viewW + FIRE_BURST_R || dist(t) >= FIRE_BURST_R) continue;
    if (t.fire) {
      if (!(t.boom > 0)) lit.push(t);
    } else {
      t.sleep = false; // so it isn't paid as a sneak attack
      t.inv = 0; // one just hit still takes it
      hitEnemy(t, FIRE_BURST_DMG, 24, false);
    }
  }
  if (!lit.length) return;
  lit.sort((a, b) => dist(a) - dist(b));
  lit.forEach((t, i) => {
    t.fuse = t.boom = FIRE_CHAIN_FUSE + i * FIRE_CHAIN_GAP;
    t.spit = t.ns = t.nt = 0;
  });
  sfx.rumble();
  if (fireChain.said) return;
  fireChain.said = true;
  // the words go above the "!" of every swelling snake, as high as it will be once HUGE (a log snake's is high up)
  const over = fireTop({ grow: FIRE_HUGE }) + 64,
    wy = Math.min(s.y - 150, ...snakes.filter(t => t.alive && t.boom > 0).map(t => t.y - t.off - over));
  pops = pops.filter(q => Math.abs(q.x - s.x) > 200 || Math.abs(q.y - wy) > 50);
  pop(s.x, wy, 'Chain reaction!', '#ffe14d');
}

/** Sword on a Shield Snake's front: clang, no damage. */
function clangOff(s) {
  if (s.inv > 0) return;
  s.inv = 14;
  pop(s.x, s.y - 50, 'Clang!', '#dfe6ea');
  sparkle(s.x + s.dir * 30, s.y - 20);
  sfx.clang();
}

/** The colour of the puff when a newer snake is beaten (null for the older kinds). */
function newSnakeColor(s) {
  return s.drop
    ? '#c8d84a'
    : s.spring
      ? '#ff9f43'
      : s.fire
        ? '#ff6a2a'
        : s.shield
          ? '#a07a4a'
          : s.ghost
            ? '#d7c8ff'
            : null;
}
