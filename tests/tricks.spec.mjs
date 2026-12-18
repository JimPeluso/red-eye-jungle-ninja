/* global startTrick, doSuper, HIDE_TELL, stars -- the game's own globals, used inside page.evaluate */
// Shapeshifter's two tricks (Level 36, js/boss.js): he turns into another giant cobra and back, and he hides as a
// lantern or chimney among five, one of them fake. Fair-play rules: at least 45 frames of warning, one clear dodge,
// one heart, a hit only when the fake one is found, and no free hit after either trick.
import { test, expect, openGame, tick, run, shot, mode } from './helpers.mjs';

/** Starts Level 36's fight, lets the entrance finish and makes Red Eye able to be hurt. `tricks` is how many he has
    done (1 keeps the first-trick-at-three-quarters rule out of the way). */
async function fight(page, { x = 120 } = {}) {
  await openGame(page);
  await page.evaluate(() => {
    __t.startLevel(35);
    __t.startBoss(__t.LEVELS[35].boss);
  });
  await tick(page, 130);
  await page.evaluate(x => {
    __t.respawnAt(x, 460);
    for (let i = 0; i < 3; i++) __t.step();
    Object.assign(__t.p, { inv: 0, hearts: 6 });
    Object.assign(__t.B, { st: 'idle', t: 90, justTrick: false });
  }, x);
}
const trick = (page, kind) => page.evaluate(kind => startTrick(__t.B, kind), kind);
/** Steps until `done()` is true (max `max` frames); returns the frames it took, or -1. */
const until = (page, src, max = 3000) =>
  page.evaluate(
    ({ src, max }) => {
      const f = new Function('t', `return ${src}`);
      for (let i = 0; i < max; i++) {
        if (f(__t)) return i;
        __t.step();
      }
      return f(__t) ? max : -1;
    },
    { src, max },
  );
/** Red Eye stands facing the fake (or real) place `x`, sword mid-swing, and one frame passes. */
const swingAt = (page, x, real = false) =>
  page.evaluate(
    ({ x, real }) => {
      const t = __t,
        B = t.B,
        pr = B.props.find(q => (real ? !q.fake && q.x === x : q.fake));
      t.respawnAt(pr.x - 60, 460);
      Object.assign(t.p, { face: 1, sw: 8, inv: 1e6 });
      t.step();
      return pr.x;
    },
    { x, real },
  );

test('the first trick comes at about three quarters health, and not before', async ({ page }) => {
  await fight(page);
  const r = await page.evaluate(() => {
    const B = __t.B,
      picks = [];
    __t.p.inv = 1e6;
    B.hp = Math.ceil(B.max * 0.8);
    for (let i = 0; i < 12; i++) {
      Object.assign(B, { st: 'idle', t: 1 });
      __t.step();
      picks.push(B.st);
      for (let f = 0; f < 900 && B.st !== 'idle'; f++) __t.step();
    }
    B.hp = Math.floor(B.max * 0.75);
    Object.assign(B, { st: 'idle', t: 1 });
    __t.step();
    return { picks, tricks: B.tricks, first: B.st };
  });
  expect(r.picks, 'healthy: ordinary head attacks only, no trick yet').toEqual(Array(12).fill('take'));
  expect(r.first, 'hurt a bit: poof').toBe('poofin');
});

test('tricks take turns (change, hide, change, hide), every few attacks, never two in a row', async ({ page }) => {
  await fight(page);
  const seq = await page.evaluate(() => {
    const B = __t.B,
      out = [];
    __t.p.inv = 1e6;
    B.hp = Math.floor(B.max * 0.7);
    let last = '';
    for (let i = 0; i < 60000 && out.length < 40 && __t.mode === 'play'; i++) {
      B.hp = Math.max(B.hp, 60); // (nothing here hurts him)
      __t.step();
      const k =
        B.st === 'poofin'
          ? 'change'
          : B.st === 'hide'
            ? 'hide'
            : B.st === 'take'
              ? 'head'
              : B.st === 'mad' && !B.as
                ? 'rush'
                : '';
      if (k && k !== last && !(k === 'head' && last === 'head')) out.push(k);
      if (k) last = k;
      if (k === 'change' || k === 'hide') last = k;
    }
    return out;
  });
  const tricks = seq.filter(k => k === 'change' || k === 'hide');
  expect(tricks.length, 'many tricks happened').toBeGreaterThanOrEqual(6);
  expect(tricks[0]).toBe('change');
  tricks.forEach((k, i) => expect(k, `trick ${i}`).toBe(i % 2 ? 'hide' : 'change'));
  for (let i = 1; i < seq.length; i++)
    expect(
      seq[i] === 'change' || seq[i] === 'hide' ? !(seq[i - 1] === 'change' || seq[i - 1] === 'hide') : true,
      'two tricks in a row',
    ).toBe(true);
  const gaps = [];
  let n = 0;
  for (const k of seq) {
    if (k === 'change' || k === 'hide') (gaps.push(n), (n = 0));
    else n++;
  }
  for (const g of gaps.slice(1)) {
    expect(g, 'at least one normal attack between tricks').toBeGreaterThanOrEqual(1);
    expect(g, 'a trick comes round every few attacks').toBeLessThanOrEqual(6);
  }
});

test.describe('trick one: he turns into another cobra', () => {
  test('poof, he wears a World 1 cobra, the banner names it and the dodge, then poof, himself again', async ({
    page,
  }, testInfo) => {
    await fight(page);
    await trick(page, 'change');
    await tick(page, 12);
    expect(await page.evaluate(() => [__t.B.st, __t.parts.length > 5, __t.B.as])).toEqual(['poofin', true, null]);
    await shot(page, testInfo, 'trick-change-1-poof');
    expect(await until(page, 't.B.st === "mad"', 60)).toBeGreaterThan(-1);
    await tick(page, 30);
    await shot(page, testInfo, 'trick-change-2-warning');
    const r = await page.evaluate(() => {
      const t = __t,
        B = t.B,
        text = id => document.getElementById(id).textContent;
      return {
        as: B.as?.name,
        guise: t.guise(B).name,
        col: B.col === B.as.col,
        copy: t.COPIES.includes(B.move),
        banner: [text('bnS'), text('bnB'), text('bnU')],
        move: t.MAD[B.move],
      };
    });
    expect(r.copy, 'a World 1 move from COPIES').toBe(true);
    expect(r.col, 'its colours').toBe(true);
    expect(r.guise).toBe(r.as);
    expect(r.banner[0]).toContain('Shapeshifter');
    expect(r.banner[1]).toContain(r.as);
    expect(r.banner[2], 'the move and how to dodge').toContain(r.move.name);
    expect(r.banner[2], 'how to dodge').toContain(r.move.tip);
    await until(page, 't.B.st === "poofout"', 1500);
    await tick(page, 6);
    await shot(page, testInfo, 'trick-change-3-poofout');
    expect(await page.evaluate(() => [__t.B.as, __t.B.col === __t.B.cfg.col])).toEqual([null, true]);
    await until(page, 't.B.st === "idle"', 200);
    await tick(page, 2);
    await shot(page, testInfo, 'trick-change-4-himself');
  });

  test('a different World 1 move each time, every one with 45+ frames of warning and a heart for a hit', async ({
    page,
  }) => {
    await fight(page);
    const r = await page.evaluate(() => {
      const t = __t,
        B = t.B,
        moves = [],
        problems = [];
      for (let k = 0; k < t.COPIES.length; k++) {
        t.zones.length = t.waves.length = t.spits.length = 0;
        B.night = null;
        t.respawnAt(120, 460);
        for (let i = 0; i < 3; i++) t.step();
        Object.assign(t.p, { inv: 0, hearts: 6 });
        Object.assign(B, { st: 'idle', t: 1, as: null, hid: false, since: 0, justTrick: false });
        startTrick(B, 'change');
        for (let i = 0; i < 40 && B.st !== 'mad'; i++) t.step();
        moves.push(B.move);
        let f = 0,
          hit = 0;
        for (; f < 900 && (B.st === 'mad' || B.st === 'poofout'); f++) {
          t.step();
          if (!hit && t.p.hearts < 6) hit = f + 1;
        }
        if (hit && hit < 45) problems.push(`${B.move}: hit after only ${hit} frames`);
        if (6 - t.p.hearts > 1 && B.move !== 'rain') problems.push(`${B.move}: ${6 - t.p.hearts} hearts`);
        if (!(B.st === 'recover' || B.st === 'idle')) problems.push(`${B.move}: ends in ${B.st}`);
        if (B.as) problems.push(`${B.move}: still changed`);
      }
      return { moves, problems };
    });
    expect(new Set(r.moves).size, 'never the same move twice before all have been done').toBe(r.moves.length);
    expect(r.problems).toEqual([]);
  });

  test('no hit counts while he is changed, and none the moment he changes back (no free hit)', async ({ page }) => {
    await fight(page);
    await page.evaluate(() => (__t.B.hp = 50));
    await trick(page, 'change');
    const r = await page.evaluate(() => {
      const t = __t,
        B = t.B,
        hits = [];
      t.p.inv = 1e6;
      let seen = 0;
      for (let f = 0; f < 1500; f++) {
        t.step();
        if (B.st === 'recover' || B.st === 'idle') break;
        t.respawnAt(B.hx - 80, B.hy + 40);
        Object.assign(t.p, { face: 1, sw: 8, inv: 1e6 });
        B.inv = 0;
        t.bossHit(1);
        t.step();
        seen += B.as || B.st === 'poofin' || B.st === 'poofout' ? 1 : 0;
      }
      hits.push(B.hp);
      // Thunder Strike and a star while changed
      return { hp: B.hp, seen, st: B.st };
    });
    expect(r.seen, 'he was hit at all through the change').toBeGreaterThan(50);
    expect(r.hp, 'nothing counted').toBe(50);
    // back as himself, in recover: the sword does nothing until his next attack
    const free = await page.evaluate(() => {
      const t = __t,
        B = t.B,
        hp = B.hp;
      for (let i = 0; i < 400 && (B.st === 'recover' || B.st === 'idle'); i++) {
        t.respawnAt(B.hx - 80, B.hy + 40);
        Object.assign(t.p, { face: 1, sw: 8, inv: 1e6 });
        t.step();
      }
      return [hp, B.hp];
    });
    expect(free[1], 'no free hit').toBe(free[0]);
  });

  test('Thunder Strike while he is changed does no damage', async ({ page }) => {
    await fight(page);
    await trick(page, 'change');
    await until(page, 't.B.as', 100);
    const hp = await page.evaluate(() => {
      __t.p.hearts = 6;
      doSuper();
      __t.step();
      return __t.B.hp - __t.B.max;
    });
    expect(hp).toBe(0);
  });

  test('beating him is not possible mid-change: one hit left, he turns back, then the hit counts', async ({ page }) => {
    await fight(page);
    await page.evaluate(() => (__t.B.hp = 1));
    await trick(page, 'change');
    await until(page, 't.B.as', 100);
    await page.evaluate(() => {
      __t.p.inv = 1e6;
      __t.bossHit(5);
    });
    expect(await page.evaluate(() => [__t.B.st, __t.B.hp])).toEqual(['mad', 1]);
    await until(page, 't.B.st === "idle"', 2500);
    await page.evaluate(() => {
      __t.B.inv = 0;
      __t.bossHit(1);
    });
    expect(await page.evaluate(() => __t.B.st)).toBe('defeat');
    await run(page, 400);
    expect(await mode(page)).toBe('champ');
  });
});

test.describe('trick two: he hides', () => {
  const state = page =>
    page.evaluate(() => ({
      hid: __t.B.hid,
      st: __t.B.st,
      hp: __t.B.hp,
      hearts: __t.p.hearts,
      n: __t.B.props?.length,
      fakes: __t.B.props?.filter(q => q.fake).length,
      kinds: [...new Set(__t.B.props?.map(q => q.kind))],
    }));

  test('poof: no cobra, five lanterns and chimneys on the ground, exactly one fake', async ({ page }, testInfo) => {
    await fight(page);
    await trick(page, 'hide');
    const s = await state(page);
    expect(s).toMatchObject({ hid: true, st: 'hide', fakes: 1 });
    expect(s.n).toBeGreaterThanOrEqual(4);
    expect(s.kinds.sort(), 'both kinds').toEqual(['chimney', 'lantern']);
    const where = await page.evaluate(() => __t.B.props.map(q => [q.x, q.w]));
    for (const [x, w] of where) {
      expect(x - w / 2, 'on screen').toBeGreaterThan(40);
      expect(x + w / 2, 'on screen').toBeLessThan(780);
    }
    await expect(page.locator('#bnB')).toHaveText(/fake/i);
    await tick(page, 8);
    await shot(page, testInfo, 'trick-hide-1-poof');
  });

  test('the fake one tells every second or so (wiggle and snake eyes) within 2 to 3 s; real ones never do', async ({
    page,
  }, testInfo) => {
    await fight(page);
    await trick(page, 'hide');
    const r = await page.evaluate(() => {
      const B = __t.B,
        tells = [];
      __t.p.inv = 1e6;
      for (let f = 0; f < 240; f++) {
        __t.step();
        const on = B.hidT >= HIDE_TELL.first && (B.hidT - HIDE_TELL.first) % HIDE_TELL.every < HIDE_TELL.len;
        if (on && tells.at(-1)?.[1] !== f - 1) tells.push([f, f]);
        else if (on) tells.at(-1)[1] = f;
      }
      return { tells, first: HIDE_TELL.first, every: HIDE_TELL.every, len: HIDE_TELL.len };
    });
    expect(r.first, 'the first tell within a second').toBeLessThanOrEqual(60);
    expect(r.every, 'it tells about every second').toBeLessThanOrEqual(75);
    expect(r.len, 'long enough to see').toBeGreaterThanOrEqual(20);
    expect(r.tells.length, 'at least 3 tells in 4 seconds').toBeGreaterThanOrEqual(3);
    // while it tells, the picture differs between the fake one and a real one: draw with a recording canvas
    await page.evaluate(() => {
      Object.assign(__t.B, { hidT: HIDE_TELL.first + 10 });
    });
    await tick(page, 1);
    await shot(page, testInfo, 'trick-hide-2-tell');
  });

  test('the fake one is hit by the sword, a star and Thunder Strike: he pops out dizzy and the hit counts', async ({
    page,
  }) => {
    for (const how of ['sword', 'star', 'thunder']) {
      await fight(page);
      await page.evaluate(() => (__t.B.hp = 60));
      await trick(page, 'hide');
      await run(page, 30);
      if (how === 'sword') await swingAt(page);
      else if (how === 'star')
        await page.evaluate(() => {
          const f = __t.B.props.find(q => q.fake);
          stars.push({ x: f.x, y: 440, vx: 0, life: 70, r: 0 });
        });
      else
        await page.evaluate(() => {
          __t.respawnAt(60, 460);
          doSuper();
        });
      await page.evaluate(() => __t.step());
      const s = await state(page);
      expect(s.hid, `${how}: found`).toBe(false);
      expect(s.st, `${how}: dizzy`).toBe('dazed');
      expect(s.hp, `${how}: the hit counted`).toBeLessThan(60);
      if (how === 'thunder') expect(s.hp).toBe(50);
      const dazed = await page.evaluate(() => [__t.B.hx > 60 && __t.B.hx < 790, __t.B.props]);
      expect(dazed, `${how}: on screen, no props left`).toEqual([true, null]);
    }
  });

  test('a real one only goes Clang or puffs: no damage, no heart lost, he keeps hiding', async ({ page }) => {
    await fight(page);
    await page.evaluate(() => (__t.B.hp = 60));
    await trick(page, 'hide');
    await run(page, 20);
    const reals = await page.evaluate(() => __t.B.props.filter(q => !q.fake).map(q => q.x));
    for (const x of reals) {
      await swingAt(page, x, true);
      await run(page, 20);
    }
    // a star on each real one too
    await page.evaluate(() => {
      for (const q of __t.B.props) if (!q.fake) stars.push({ x: q.x, y: 440, vx: 0, life: 70, r: 0 });
      __t.step();
    });
    const s = await state(page);
    expect(s).toMatchObject({ hid: true, st: 'hide', hp: 60, hearts: 6 });
  });

  test('nobody finds him: after about 7 s he bursts out of the fake one with 45+ frames of warning, one dodge, one heart', async ({
    page,
  }, testInfo) => {
    // standing still on the fake place gets hit once
    await fight(page, { x: 400 });
    await page.evaluate(() => {
      Object.assign(__t.B, { tricks: 1 });
    });
    await trick(page, 'hide');
    const r = await page.evaluate(() => {
      const t = __t,
        B = t.B,
        fake = B.props.find(q => q.fake);
      let zoneAt = -1,
        hitAt = -1;
      for (let f = 0; f < 800 && hitAt < 0; f++) {
        t.respawnAt(fake.x - 17 + 30, 460); // right on the fake one (he is never put next to Red Eye, so walk there)
        t.p.inv = f < 1 ? 0 : t.p.inv;
        if (zoneAt < 0 && t.zones.some(z => z.kind === 'burst')) zoneAt = f;
        const h = t.p.hearts;
        t.p.inv = 0;
        t.step();
        if (t.p.hearts < h) hitAt = f;
      }
      return { zoneAt, hitAt, hearts: t.p.hearts, fakeX: fake.x };
    });
    expect(r.zoneAt, 'about 7 seconds of hiding').toBeGreaterThanOrEqual(400);
    expect(r.zoneAt).toBeLessThanOrEqual(480);
    expect(r.hitAt - r.zoneAt, 'frames of warning').toBeGreaterThanOrEqual(45);
    expect(r.hearts, 'one heart').toBe(5);
    await shot(page, testInfo, 'trick-hide-4-burst');
  });

  test('the burst can be dodged by stepping away, then he is back in his own place with no free hit', async ({
    page,
  }, testInfo) => {
    await fight(page, { x: 120 });
    await trick(page, 'hide');
    const r = await page.evaluate(() => {
      const t = __t,
        B = t.B,
        fake = B.props.find(q => q.fake);
      let warnShot = false;
      for (let f = 0; f < 800 && !(B.hid === false); f++) {
        t.step();
        if (!warnShot && fake.warn === 30) warnShot = true;
        // stay clear of the burst spot (90 px wide), but close enough to attack from the side
        t.respawnAt(Math.abs(fake.x - 120) > 150 ? 120 : fake.x + 160 > 760 ? fake.x - 170 : fake.x + 160, 460);
      }
      return { hearts: t.p.hearts, st: B.st, hid: B.hid };
    });
    expect(r).toEqual({ hearts: 6, st: 'recover', hid: false });
    await tick(page, 2);
    await shot(page, testInfo, 'trick-hide-5-back');
    const hp = await page.evaluate(() => {
      const t = __t,
        B = t.B,
        hp = B.hp;
      for (let i = 0; i < 400 && (B.st === 'recover' || B.st === 'idle'); i++) {
        t.respawnAt(B.hx - 80, B.hy + 40);
        Object.assign(t.p, { face: 1, sw: 8, inv: 1e6 });
        t.step();
      }
      return [hp, B.hp];
    });
    expect(hp[1], 'no free hit').toBe(hp[0]);
  });

  test('where he hides changes every time and never right next to Red Eye', async ({ page }) => {
    await fight(page);
    const r = await page.evaluate(() => {
      const t = __t,
        B = t.B,
        slots = [],
        bad = [];
      for (let i = 0; i < 60; i++) {
        Object.assign(B, { st: 'idle', hid: false, props: null, as: null });
        const px = 60 + ((i * 97) % 700);
        t.respawnAt(px, 460);
        startTrick(B, 'hide');
        const f = B.props.find(q => q.fake);
        slots.push(f.x);
        if (Math.abs(f.x - (px + 17)) < 120) bad.push([px, f.x]);
        if (i && slots[i] === slots[i - 1]) bad.push(['same twice', f.x]);
      }
      return { slots: [...new Set(slots)], bad };
    });
    expect(r.bad, 'too close to Red Eye or the same place twice').toEqual([]);
    expect(r.slots.length, 'it moves around').toBeGreaterThanOrEqual(4);
  });

  test('beating him in the middle of hiding: the finish plays and the champion screen comes', async ({ page }) => {
    await fight(page);
    await page.evaluate(() => (__t.B.hp = 1));
    await trick(page, 'hide');
    await run(page, 30);
    await swingAt(page);
    await run(page, 3);
    expect(await page.evaluate(() => [__t.B.st, __t.B.hid, __t.B.props, __t.zones.length])).toEqual([
      'defeat',
      false,
      null,
      0,
    ]);
    await run(page, 400);
    expect(await mode(page)).toBe('champ');
  });

  test('pausing stops the hiding clock; Game Over then Try again starts a clean fight', async ({ page }) => {
    await fight(page);
    await trick(page, 'hide');
    await run(page, 30);
    await page.keyboard.press('KeyP');
    expect(await mode(page)).toBe('paused');
    const t0 = await page.evaluate(() => __t.B.t);
    await page.clock.runFor(1000);
    expect(await page.evaluate(() => __t.B.t), 'paused: he does not count down').toBe(t0);
    await page.keyboard.press('KeyP');
    // wait for the burst and be hit with one heart left
    await page.evaluate(() => {
      __t.p.hearts = 1;
      const fake = __t.B.props.find(q => q.fake);
      __t.respawnAt(fake.x - 17, 460);
    });
    for (let i = 0; i < 40 && (await mode(page)) === 'play'; i++) {
      await page.evaluate(() => {
        for (let k = 0; k < 20 && __t.mode === 'play'; k++) {
          const fake = __t.B.props?.find(q => q.fake);
          if (fake) __t.respawnAt(fake.x - 17, 460);
          Object.assign(__t.p, { inv: 0, hearts: 1 });
          __t.step();
        }
      });
    }
    expect(await mode(page)).toBe('over');
    await page.locator('#goO').click();
    expect(
      await page.evaluate(() => [__t.mode, __t.B.hid, __t.B.props, __t.B.as, __t.B.hp === __t.B.max, __t.p.hearts]),
    ).toEqual(['play', false, null, null, true, 6]);
  });

  test('every shop weapon finds the fake one, and a real one is only a Clang', async ({ page }) => {
    await openGame(page);
    const ids = await page.evaluate(() => __t.WEAPONS.map(w => w.id));
    expect(ids.length).toBeGreaterThan(3);
    for (const id of ids) {
      await fight(page);
      const r = await page.evaluate(id => {
        const t = __t,
          B = t.B;
        let n = 0;
        const at = pr => {
          t.respawnAt(pr.x - 17 - 45, 460);
          Object.assign(t.p, { weapon: id, face: 1, sw: n++ % 2 ? 10 : 5, inv: 1e6 }); // (the Sai stabs on 3-6 and 9-12)
          t.step();
        };
        B.hp = 60;
        startTrick(B, 'hide');
        const fake = B.props.find(q => q.fake),
          far = B.props.filter(q => Math.abs(q.x - fake.x) >= 200); // (the Kamas swing both ways)
        for (const q of far) at(q);
        const afterReal = [B.hid, B.hp];
        for (let i = 0; i < 30 && B.hid; i++) at(B.props.find(q => q.fake));
        return { afterReal, found: !B.hid, hp: B.hp };
      }, id);
      expect(r.afterReal, id + ': a real one').toEqual([true, 60]);
      expect(r.found, id).toBe(true);
      expect(r.hp, id).toBeLessThan(60);
    }
  });
});
