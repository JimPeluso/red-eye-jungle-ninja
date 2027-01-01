// Fire Snakes and the Fire Sword (kind 13; growFire, fitFire and fireBurst in js/snake-kinds.js): the sword feeds them,
// big ones fly, swoop and spit fireballs, a HUGE one swells and pops. Other weapons hurt them at any size.
/* global strike, hurt:writable, pops, ghostFaded, fireTop, blastSnakes, moveSnake, saveGame, continueGame, FIRE_CHAIN, FIRE_BURST_DMG --
   the game's own, inside page.evaluate */
import { test, expect, openGame, run, tick, shot } from './helpers.mjs';

/** Level 1 with one Fire Snake at sx (patrol sx +- 80), Red Eye at x facing right with `weapon`. */
async function arena(page, weapon = 'fire', { sx = 700, x = 300, a = sx - 80, b = sx + 80 } = {}) {
  await openGame(page);
  await page.evaluate(
    ({ weapon, sx, x, a, b }) => {
      __t.startLevel(0);
      __t.snakes.length = 0;
      __t.snakes.push(__t.mkSnake([sx, a, b, 460, 1.6, 13], 0));
      __t.respawnAt(x, 460);
      Object.assign(__t.p, { inv: 1e6, weapon, face: 1 });
    },
    { weapon, sx, x, a, b },
  );
  await run(page, 150);
}
const snake = page => page.evaluate(() => JSON.parse(JSON.stringify(__t.snakes[0])));
/** One sword swing from just in front of the snake (the snake held still while it lands). */
async function feed(page) {
  await page.evaluate(() => {
    const s = __t.snakes[0];
    Object.assign(s, { inv: 0, spit: 0, off: 0, ns: 0, nt: 99 }); // on the ground
    s.cd = Math.max(s.cd, 60);
    __t.spits.length = 0;
    __t.zones.length = 0;
    const half = 38 + 3 * (s.grow || 0);
    __t.respawnAt(s.x - half - 34 - 25, 460);
    Object.assign(__t.p, { inv: 1e6, face: 1, swcd: 0 });
  });
  await page.keyboard.press('KeyZ');
  await run(page, 18);
}
/** Feeds the snake n hits, the way the game does (HUGE takes 8). */
async function grow(page, n) {
  for (let i = 0; i < n; i++) await feed(page);
}

test('the Fire Sword makes it grow instead of hurting it: a size a swing up to 4, eight swings to HUGE, no burn', async ({
  page,
}) => {
  await arena(page);
  const start = await snake(page);
  for (const [i, size] of [1, 2, 3, 4, 4, 4, 4, 5].entries()) {
    await feed(page);
    const s = await snake(page);
    expect([s.grow, s.hp, s.alive, !!s.burn], `after ${i + 1} hits`).toEqual([size, start.hp, true, false]);
    if (size < 5) expect(s.boom, 'not swelling yet').toBeFalsy();
  }
  expect((await snake(page)).boom, 'HUGE: swelling').toBeGreaterThan(0);
});

test('every size looks different (pictures)', async ({ page }, testInfo) => {
  await arena(page, 'fire', { sx: 620 });
  // 0 to 4 are its sizes; 5 to 7 are the extra hits it holds at size 4, glowing hotter
  for (let g = 0; g <= 7; g++) {
    if (g) await feed(page);
    await page.evaluate(() => {
      const s = __t.snakes[0];
      Object.assign(s, { x: 620, dir: -1, cd: 999, spit: 0, off: 0, ns: 0, nt: 999 });
      __t.respawnAt(400, 460);
      __t.p.inv = 0;
      __t.p.face = 1;
      __t.zones.length = 0;
      __t.parts.length = 0;
    });
    await run(page, 1);
    await shot(page, testInfo, `fire-size-${g}`);
  }
});

test('other weapons, stars and stomps hurt a grown one, and it keeps its size', async ({ page }) => {
  await arena(page);
  await grow(page, 3);
  for (const weapon of ['blade', 'lightning', 'axe']) {
    await page.evaluate(w => {
      __t.p.weapon = w;
      const s = __t.snakes[0];
      s.hp = s.mhp = 20;
    }, weapon);
    await feed(page);
    const s = await snake(page);
    expect(s.hp, weapon).toBeLessThan(20);
    expect(s.grow, `${weapon}: size kept`).toBe(3);
  }
  // a star
  await page.evaluate(() => {
    const s = __t.snakes[0];
    Object.assign(s, { hp: 20, inv: 0, cd: 999, nt: 999 });
    __t.respawnAt(s.x - 200, 460);
    Object.assign(__t.p, { inv: 1e6, face: 1, stcd: 0, ammo: 3 });
  });
  await page.keyboard.press('KeyX');
  await run(page, 40);
  expect((await snake(page)).hp, 'star').toBeLessThan(20);
  // a stomp
  await page.evaluate(() => {
    const s = __t.snakes[0];
    Object.assign(s, { hp: 20, inv: 0, cd: 999, nt: 999 });
    __t.respawnAt(s.x - 17, 460);
    Object.assign(__t.p, { y: 460 - 56 - 90, vy: 4, on: false, inv: 1e6 });
    for (let i = 0; i < 30; i++) __t.step();
  });
  expect((await snake(page)).hp, 'stomp').toBeLessThan(20);
});

test('small ones never spit; from size 3, on the ground, it warns, then a fireball flies; a jump or a duck dodges it', async ({
  page,
}, testInfo) => {
  await arena(page);
  const watch = (frames, dodge) =>
    page.evaluate(
      ({ frames, dodge }) => {
        const s = __t.snakes[0];
        __t.zones.length = 0;
        __t.spits.length = 0;
        Object.assign(s, { x: 700, a: 699, b: 701, off: 0, ns: 0, nt: 999 });
        __t.respawnAt(420, 460);
        Object.assign(__t.p, { inv: 0, hearts: 6 });
        s.cd = 0;
        let warned = -1,
          flew = -1;
        for (let i = 0; i < frames; i++) {
          __t.zones.length = 0; // its little flames aren't what's tested here
          const ball = __t.spits.find(v => v.ball);
          if (s.spit > 0 && warned < 0) warned = i;
          if (ball && flew < 0) flew = i;
          __t.key.D = dodge === 'duck' && flew >= 0 ? 1 : 0;
          if (dodge === 'jump' && ball && __t.p.on && ball.x - __t.p.x < 100) window.press('J');
          __t.key.J = dodge === 'jump' && !__t.p.on ? 1 : 0;
          __t.step();
          if (flew >= 0 && !__t.spits.some(v => v.ball)) break;
        }
        __t.key.D = __t.key.J = 0;
        return { warned, flew, hearts: __t.p.hearts };
      },
      { frames, dodge },
    );
  await grow(page, 2);
  expect((await watch(300, 'stand')).warned, 'size 2 does not spit').toBe(-1);
  await grow(page, 1);
  const hitMe = await watch(200, 'stand');
  expect(hitMe.warned).toBeGreaterThanOrEqual(0);
  expect(hitMe.flew - hitMe.warned, 'frames of warning').toBeGreaterThanOrEqual(30);
  expect(hitMe.hearts, 'standing still gets hit').toBeLessThan(6);
  expect((await watch(200, 'duck')).hearts, 'ducked').toBe(6);
  expect((await watch(200, 'jump')).hearts, 'jumped').toBe(6);
  // the picture of the warning and the ball
  await page.evaluate(() => {
    const s = __t.snakes[0];
    __t.spits.length = 0;
    __t.respawnAt(440, 460);
    Object.assign(__t.p, { inv: 1e6, hearts: 6 });
    Object.assign(s, { cd: 0, off: 0, ns: 0, nt: 999 });
  });
  await tick(page, 20);
  await shot(page, testInfo, 'fire-spit-warning');
  await tick(page, 30);
  await shot(page, testInfo, 'fire-fireball');
});

for (const [how, hearts] of [
  ['stand', 4],
  ['run', 6],
  ['back', 6],
]) {
  test(`HUGE: it swells, then pops; ${how === 'stand' ? 'standing close hurts' : `running ${how === 'run' ? 'away' : 'past'} escapes`}`, async ({
    page,
  }) => {
    await arena(page, 'fire', how === 'back' ? { sx: 1250, x: 1100 } : {}); // running past needs ground on the far side
    await grow(page, 8);
    const r = await page.evaluate(how => {
      const s = __t.snakes[0];
      // the warning is just starting: Red Eye is right next to it
      __t.zones.length = 0;
      __t.respawnAt(s.x - 110, 460);
      Object.assign(__t.p, { inv: 0, hearts: 6 });
      const kills = __t.p.kills;
      let frames = 0;
      for (; frames < 200 && s.alive; frames++) {
        __t.zones.length = 0;
        // only the burst is measured, not the snake's own bite
        if (how === 'stand') __t.p.inv = s.boom > 1 ? 5 : 0;
        if (how === 'run') __t.key.L = 1;
        if (how === 'back') {
          // runs the other way: hops over it and keeps going
          __t.key.R = 1;
          if (__t.p.on && __t.p.x < s.x && s.x - __t.p.x < 130) window.press('J');
          __t.key.J = !__t.p.on ? 1 : 0;
          if (s.boom > 1)
            __t.p.inv = 5; // only the burst is measured, not a bump on the way over
          else if (s.boom === 1) __t.p.inv = 0;
        }
        __t.step();
      }
      __t.key.L = __t.key.R = __t.key.J = 0;
      return { frames, alive: s.alive, kills: __t.p.kills - kills, hearts: __t.p.hearts };
    }, how);
    expect(r.alive, 'the pop beats it').toBe(false);
    expect(r.kills).toBe(1);
    expect(r.frames, 'long enough to get away').toBeGreaterThanOrEqual(60);
    expect(r.hearts).toBe(hearts);
  });
}

/** A BIG one (3 hits) on open ground, about to take off, with Red Eye `gap` px to its left. Follows it for `frames`. */
async function flight(page, { gap = 200, frames = 500, dodge = '' } = {}) {
  await arena(page, 'fire', { sx: 1400, x: 1150, a: 1250, b: 1600 });
  await grow(page, 3);
  return page.evaluate(
    ({ gap, frames, dodge }) => {
      const s = __t.snakes[0],
        log = [];
      Object.assign(s, { x: 1400, a: 1250, b: 1600, nt: 1 });
      __t.respawnAt(1400 - gap, 460);
      Object.assign(__t.p, { inv: 0, hearts: 6 });
      for (let i = 0; i < frames; i++) {
        __t.zones.length = 0; // its little flames aren't what's tested here
        if (s.ns === 0 && s.off === 0 && log.some(q => q.ns === 3)) __t.p.inv = Math.max(__t.p.inv, 2); // only the swoop
        if (dodge === 'run') __t.key.L = s.ns === 3 ? 1 : 0;
        __t.step();
        log.push({ ns: s.ns, off: s.off, x: s.x, spit: s.spit, hearts: __t.p.hearts });
      }
      __t.key.L = 0;
      return log;
    },
    { gap, frames, dodge },
  );
}

test('three hits and it flies: high enough to run under, and it lands, spits once and takes off again', async ({
  page,
}) => {
  await arena(page);
  await grow(page, 2);
  await page.evaluate(() => {
    __t.snakes[0].nt = 0;
    for (let i = 0; i < 200; i++) __t.step();
  });
  expect((await snake(page)).off, 'a small one stays on the ground').toBe(0);
  const log = await flight(page);
  const up = log.filter(q => q.ns === 2);
  expect(Math.min(...up.map(q => q.off)), 'over the head of Red Eye (56px)').toBeGreaterThan(90);
  expect(up.length, 'frames of warning before the swoop').toBeGreaterThanOrEqual(45);
  const down = log.findIndex((q, i) => i > 0 && log[i - 1].ns === 3 && q.ns === 0);
  expect(down, 'it lands').toBeGreaterThan(0);
  const again = log.findIndex((q, i) => i > down && q.ns === 1);
  expect(again - down, 'time to hit it on the ground').toBeGreaterThanOrEqual(120);
  const spits = log.slice(down, again).filter((q, i, a) => i > 0 && q.spit > 0 && !a[i - 1].spit).length;
  expect(spits, 'one fireball each time it lands').toBe(1);
  for (const q of log) expect(q.x >= 1250 && q.x <= 1600, `stays on its patrol (${q.x})`).toBe(true);
});

test('the swoop: standing still gets hit once, running away dodges it', async ({ page }) => {
  const hearts = log => log[log.findIndex((q, i) => i > 0 && log[i - 1].ns === 3 && q.ns === 0)].hearts;
  expect(hearts(await flight(page, { gap: 100 })), 'standing still').toBe(5);
  expect(hearts(await flight(page, { gap: 100, dodge: 'run' })), 'running').toBe(6);
});

test('a jump and a slash reach a flying one, and a HUGE one comes down before it pops', async ({ page }) => {
  await flight(page, { gap: 700, frames: 90 }); // hovering, Red Eye too far away for a swoop
  await page.evaluate(() => {
    const s = __t.snakes[0];
    Object.assign(s, { a: s.x - 1, b: s.x + 1, inv: 0 });
    __t.respawnAt(s.x - 110, 460);
    Object.assign(__t.p, { inv: 1e6, face: 1, swcd: 0 });
    window.press('J');
    __t.key.J = 1;
    for (let i = 0; i < 40; i++) {
      if (i === 12) window.press('S');
      __t.step();
    }
    __t.key.J = 0;
  });
  expect((await snake(page)).fed, 'fed in the air').toBe(4);
  const off = await page.evaluate(() => {
    const s = __t.snakes[0];
    Object.assign(s, { off: 120, ns: 1, nt: 99 });
    for (let i = 0; i < 4; i++) {
      s.inv = 0;
      strike(s);
    }
    for (let i = 0; i < 20; i++) __t.step();
    return [s.grow, s.boom > 0, s.off];
  });
  expect(off, 'HUGE, swelling, on the ground').toEqual([5, true, 0]);
});

test('pictures: flying', async ({ page }, testInfo) => {
  await arena(page, 'fire', { sx: 1400, x: 1150, a: 1399, b: 1401 });
  await grow(page, 4);
  for (const [name, set] of [
    ['wings-up', { ns: 1, nt: 99, off: 120, t: 5 }],
    ['wings-down', { ns: 1, nt: 99, off: 120, t: 15 }],
    ['swoop-warning', { ns: 2, nt: 30, off: 120, t: 5 }],
    ['swooping', { ns: 3, nt: 14, off: 70, tx: 1300, a: 1250 }],
    ['landed', { ns: 0, nt: 99, off: 0, cd: 99 }],
  ]) {
    await page.evaluate(set => {
      __t.respawnAt(1230, 460);
      Object.assign(__t.p, { inv: 0, face: 1 });
      __t.zones.length = __t.parts.length = 0;
      Object.assign(__t.snakes[0], { x: 1400, dir: -1, spit: 0, inv: 0 }, set);
      __t.step();
    }, set);
    await shot(page, testInfo, `fire-fly-${name}`);
  }
});

test('pictures: swelling and popping', async ({ page }, testInfo) => {
  await arena(page);
  await grow(page, 8);
  await page.evaluate(() => {
    const s = __t.snakes[0];
    s.x = 640;
    __t.zones.length = 0;
    __t.parts.length = 0;
    __t.respawnAt(420, 460);
    Object.assign(__t.p, { inv: 0, face: 1 });
    s.boom = 90;
  });
  await tick(page, 5);
  await shot(page, testInfo, 'fire-swelling-early');
  await tick(page, 70);
  await shot(page, testInfo, 'fire-swelling-late');
  await page.evaluate(() => (__t.p.x = 100));
  await tick(page, 18);
  await shot(page, testInfo, 'fire-pop');
  await tick(page, 10);
  await shot(page, testInfo, 'fire-pop-after');
});

test('a grown Fire Snake in any level stays out of the lanterns, the gate and the start, and on its ground', async ({
  page,
}) => {
  await openGame(page);
  const r = await page.evaluate(() => {
    const out = [],
      moved = [];
    let count = 0;
    const ids = [...__t.LEVELS.keys(), __t.NEST_LI, __t.FIRE_LI];
    localStorage.setItem('redeye-champion', '1');
    localStorage.setItem('redeye-nest', '1');
    for (const i of ids) {
      __t.startLevel(i);
      const L = __t.levelAt(i);
      __t.snakes.forEach((s, j) => {
        if (!s.fire) return;
        count++;
        const x0 = s.x;
        __t.startLevel(i);
        const q = __t.snakes[j];
        __t.p.weapon = 'fire';
        for (let k = 0; k < 8; k++) {
          q.inv = 0;
          strike(q);
        }
        const half = 38 * 2.8;
        const where = `level ${i + 1} fire snake at ${x0} (now ${Math.round(q.a)}..${Math.round(q.b)})`;
        for (const x of [q.a, q.x, q.b]) {
          for (const [lx] of L.lant) if (x + half > lx && x - half < lx + 50) out.push(`${where}: lantern ${lx}`);
          if (x + half > L.gate) out.push(`${where}: gate ${L.gate}`);
          if (x - half < 200) out.push(`${where}: start`);
        }
        if (Math.abs(q.x - x0) > 150) moved.push(`${where}: jumped ${Math.round(q.x - x0)}px`);
      });
    }
    return { count, out: [...new Set(out)], moved };
  });
  expect(r.count, 'The Fire Nest alone has 64').toBeGreaterThan(94);
  expect(r.out).toEqual([]);
  expect(r.moved).toEqual([]);
});

test('Fire Snakes on logs: growing, flying, swooping, resting, swelling and popping, and never off their log', async ({
  page,
}, testInfo) => {
  await openGame(page);
  const r = await page.evaluate(() => {
    localStorage.setItem('redeye-nest', '1');
    const L = __t.FIRE_NEST_LEVEL,
      bad = new Set(),
      seen = [];
    const ids = L.sn.map((s, i) => (s[3] !== 460 ? i : -1)).filter(i => i >= 0);
    for (const i of ids) {
      __t.startFireNest();
      const s = __t.snakes[i],
        [x0, y, w] = L.plats.find(q => q[1] === L.sn[i][3] && q[0] <= s.x && s.x <= q[0] + q[2]),
        did = new Set();
      const check = () => {
        const half = 38 * (1 + 0.36 * s.grow);
        if (s.y !== y || s.off < 0) bad.add(`snake ${i}: left its log's height`);
        if (half * 2 <= w ? s.x - half < x0 - 1 || s.x + half > x0 + w + 1 : Math.abs(s.x - x0 - w / 2) > 1)
          bad.add(`snake ${i}, size ${s.grow}: over the end of its log`);
        for (const z of __t.zones.filter(z => z.from === s.id))
          if (z.y !== y || z.x - z.w / 2 < x0 || z.x + z.w / 2 > x0 + w) bad.add(`snake ${i}: a flame off its log`);
          else did.add('flames');
      };
      for (let fed = 0; fed < 8; fed++) {
        for (let f = 0; f < (fed === 3 ? 700 : 60); f++) {
          // Red Eye stands on the ground near it, for it to spit and swoop at
          __t.respawnAt(s.x - 150, 460);
          __t.p.inv = 1e6;
          const was = s.ns;
          __t.step();
          check();
          if (s.ns === 1) did.add('fly');
          if (s.ns === 3) did.add('swoop');
          if (was === 3 && s.ns === 0) did.add('rest');
        }
        s.inv = 0;
        strike(s); // the Fire Sword's hit
      }
      for (let f = 0; f < 200 && s.alive; f++) {
        if (s.boom > 0) did.add('swell');
        __t.step();
        if (s.alive) check();
      }
      if (!s.alive) did.add('pop');
      seen.push([...did].sort().join(' '));
    }
    return { logs: ids.length, bad: [...bad], seen: [...new Set(seen)] };
  });
  expect(r.logs).toBeGreaterThanOrEqual(15);
  expect(r.bad).toEqual([]);
  expect(r.seen, 'every one did all of it').toEqual(['flames fly pop rest swell swoop']);

  // pictures: one on a log, small and grown
  for (const [name, fed] of [
    ['small', 0],
    ['grown', 2],
  ]) {
    await page.evaluate(fed => {
      __t.startFireNest();
      const s = __t.snakes.find(s => s.y !== 460);
      __t.respawnAt(s.x - 260, 460);
      __t.p.inv = 1e6;
      for (let i = 0; i < fed; i++) {
        s.inv = 0;
        strike(s);
      }
    }, fed);
    await run(page, 190);
    await page.evaluate(() => (__t.p.inv = 0));
    await shot(page, testInfo, `fire-log-${name}`);
  }
});

/* ---------- the chain: a pop hurts the other snakes around it and sets off Fire Snakes (blastSnakes) ---------- */
/** The Fire Nest with only these snakes, each held on its spot: [x from the room's left edge, y, kind, fields to set].
    Red Eye stands at x = `at` in the room and can't be hurt. Room 5 (index 4) has three Fire Snakes' worth of ground. */
const ROOM = 700 + 1200 * 4;
async function chainArena(page, list, { at = 100, url } = {}) {
  await openGame(page, url ? { url } : {});
  await page.evaluate(
    ({ list, at, ROOM }) => {
      localStorage.setItem('redeye-nest', '1');
      __t.startFireNest();
      __t.snakes.length = 0;
      list.forEach(([x, y, kind, set], i) => {
        const s = __t.mkSnake([ROOM + x, ROOM + x, ROOM + x, y, 0, kind], i);
        __t.snakes.push(Object.assign(s, { nt: 999, cd: 999 }, set));
      });
      __t.respawnAt(ROOM + at, 460);
      Object.assign(__t.p, { inv: 1e6, weapon: 'fire' });
    },
    { list, at, ROOM },
  );
}
/** The level's name card is long gone when he gets to a chain, so it's kept out of the pictures. */
const hideCard = page => page.evaluate(() => (document.getElementById('banner').style.display = 'none'));
/** Feeds snake i to HUGE with real Fire Sword hits, then lets it pop on the next frame. */
const popNow = (page, i = 0) =>
  page.evaluate(i => {
    const s = __t.snakes[i];
    for (let k = 0; k < 8; k++) {
      s.inv = 0;
      strike(s);
    }
    s.boom = 1;
    __t.step();
  }, i);

test('a pop hurts the other snakes within 200px: basic ones are beaten, tough ones nearly, shields do not help', async ({
  page,
}) => {
  const list = [
    [500, 460, 13],
    [600, 460, 0], // green
    [400, 460, 3], // blue cobra
    [350, 460, 14, { dir: 1 }], // a Shield Snake facing the blast
    [620, 460, 2, { inv: 20 }], // a spitter hit a moment ago
    [560, 460, 1], // asleep
    [450, 460, 15, { t: 149, ph: 0 }], // a faded Ghost Snake
    [550, 460, 15, { t: 20, ph: 0 }], // a solid one
    [440, 460, 10], // a Rock Snake hiding as a boulder
    [720, 460, 0], // too far
    [280, 460, 13], // too far, a Fire Snake
  ];
  await chainArena(page, list);
  const before = await page.evaluate(() => [ghostFaded(__t.snakes[6]), ghostFaded(__t.snakes[7]), __t.p.sneaks]);
  expect(before.slice(0, 2)).toEqual([true, false]);
  await popNow(page);
  const r = await page.evaluate(() => ({
    alive: __t.snakes.map(s => s.alive),
    lost: __t.snakes.map(s => +(s.mhp - s.hp).toFixed(2)),
    booms: __t.snakes.map(s => s.boom),
    kills: __t.p.kills,
    sneaks: __t.p.sneaks,
    words: pops.map(q => q.t),
  }));
  expect(r.alive, 'beaten: the popped one, the green one, the sleeping one').toEqual(
    list.map((_, i) => ![0, 1, 5].includes(i)),
  );
  expect(r.lost.slice(2), 'damage to the ones still there').toEqual([2, 2, 2, r.lost[5], 0, 2, 0, 0, 0]);
  expect(r.booms.every(b => !b)).toBe(true);
  expect(r.kills).toBe(3);
  expect(r.sneaks, 'a sleeping one is not a sneak attack').toBe(before[2]);
  expect(r.words.filter(t => /Sneak|Chain/.test(t))).toEqual([]);
});

test('chain reaction: small Fire Snakes are set off one after another, and it says so once', async ({ page }) => {
  await chainArena(page, [
    [300, 460, 13],
    [450, 460, 13],
    [600, 460, 13],
    [750, 460, 13],
  ]);
  const r = await page.evaluate(() => {
    const S = __t.snakes,
      lit = S.map(() => -1),
      popped = S.map(() => -1),
      size = S.map(() => 0),
      over = new Set();
    let said = 0,
      last = null;
    for (let k = 0; k < 8; k++) {
      S[0].inv = 0;
      strike(S[0]);
    }
    const coins = __t.coins.length;
    for (let f = 0; f < 500; f++) {
      __t.step();
      S.forEach((s, i) => {
        if (lit[i] < 0 && s.boom > 0) lit[i] = f;
        if (popped[i] < 0 && !s.alive) popped[i] = f;
        size[i] = s.grow;
      });
      const c = pops.find(q => q.t === 'Chain reaction!');
      if (c && c !== last) said++;
      last = c || last;
      // words over it: about 11px a letter, 20px high
      if (c)
        for (const q of pops)
          if (q !== c && Math.abs(q.y - c.y) < 20 && Math.abs(q.x - c.x) < (q.t.length + c.t.length) * 5.5)
            over.add(q.t);
    }
    return { lit, popped, size, said, over: [...over], kills: __t.p.kills, coins: __t.coins.length - coins };
  });
  expect(new Set(r.popped).size, 'on different frames').toBe(4);
  expect(r.popped, 'in order').toEqual([...r.popped].sort((a, b) => a - b));
  for (let i = 1; i < 4; i++) {
    expect(r.lit[i], `${i} is set off by the one before`).toBe(r.popped[i - 1]);
    expect(r.popped[i] - r.lit[i], 'frames of warning').toBeGreaterThanOrEqual(45);
    expect(r.popped[i] - r.lit[i], 'quicker than a fed one').toBeLessThan(100);
  }
  expect(r.size, 'all HUGE').toEqual([5, 5, 5, 5]);
  expect([r.said, r.over]).toEqual([1, []]);
  expect([r.kills, r.coins], 'each one counts and drops its coin').toEqual([4, 4]);
});

test('set off by one pop, they do not all go at once; one already swelling keeps its own countdown', async ({
  page,
}) => {
  await chainArena(page, [
    [500, 460, 13],
    [400, 460, 13],
    [620, 460, 13],
    [560, 460, 13, { fed: 8, grow: 5, boom: 80, fuse: 100 }],
  ]);
  await popNow(page);
  const r = await page.evaluate(() => {
    const S = __t.snakes,
      start = S.map(s => s.boom);
    // the Fire Sword hits one that was set off: it goes on swelling
    S[1].inv = 0;
    strike(S[1]);
    const fed = [S[1].boom, S[1].fuse];
    const at = S.map(() => 0);
    let prev = 0;
    let shrank = false;
    for (let f = 1; f < 200; f++) {
      __t.step();
      if (S[1].alive && S[1].grow < prev) shrank = true;
      prev = S[1].grow;
      S.forEach((s, i) => !s.alive && !at[i] && (at[i] = f));
    }
    return { start, fed, at, shrank };
  });
  expect(r.fed[0]).toBe(r.start[1]);
  expect(r.shrank).toBe(false);
  expect(r.start[3], 'the swelling one: only the frame that passed').toBeGreaterThanOrEqual(79);
  expect(r.at[3]).toBe(r.start[3]);
  expect(r.at[1]).toBe(r.start[1]);
  expect(new Set(r.at.slice(1)).size).toBe(3);
});

test('one far off the screen is not set off or hurt', async ({ page }) => {
  await chainArena(page, [
    [500, 460, 13],
    [650, 460, 13],
    [660, 460, 0],
  ]);
  const r = await page.evaluate(ROOM => {
    const S = __t.snakes;
    for (let k = 0; k < 8; k++) {
      S[0].inv = 0;
      strike(S[0]);
    }
    S[0].boom = 1;
    __t.respawnAt(ROOM - 1200 * 3, 460); // three rooms back
    __t.step();
    return [S[0].alive, S[1].boom, S[2].alive];
  }, ROOM);
  expect(r).toEqual([false, 0, true]);
});

test('every Fire Snake set off small, flying or on a log grows in place: on its ground, clear of lanterns and gate', async ({
  page,
}) => {
  await openGame(page);
  const r = await page.evaluate(() => {
    localStorage.setItem('redeye-champion', '1');
    localStorage.setItem('redeye-nest', '1');
    const bad = new Set();
    let count = 0;
    for (const li of [...__t.LEVELS.keys(), __t.NEST_LI, __t.FIRE_LI]) {
      const L = __t.levelAt(li);
      L.sn.forEach((e, j) => {
        if (e[5] !== 13) return;
        for (const off of [0, 120]) {
          __t.startLevel(li);
          const s = __t.snakes[j];
          __t.snakes.length = 0;
          __t.snakes.push(s);
          s.off = off;
          const ground =
            s.y === 460
              ? L.segs.find(g => g[0] <= s.x && s.x <= g[1])
              : L.plats.filter(q => q[1] === s.y && q[0] <= s.x && s.x <= q[0] + q[2]).map(q => [q[0], q[0] + q[2]])[0];
          count++;
          __t.respawnAt(s.x - 300, 460);
          Object.assign(__t.p, { inv: 1e6 });
          const y = s.y,
            where = `level ${li + 1}, snake at ${Math.round(s.x)}`;
          blastSnakes({ x: s.x, y: s.y });
          if (!s.boom) bad.add(`${where}: not set off`);
          for (let f = 0; f < 59; f++) {
            moveSnake(s);
            const half = 38 * (1 + 0.36 * s.grow);
            if (!s.alive || s.y !== y) bad.add(`${where}: gone or moved`);
            if (ground && half * 2 <= ground[1] - ground[0])
              if (s.x - half < ground[0] - 1 || s.x + half > ground[1] + 1) bad.add(`${where}: over the edge`);
            if (s.grow)
              for (const [lx] of L.lant) if (s.x + half > lx && s.x - half < lx + 50) bad.add(`${where}: lantern`);
            if (s.x + half > L.gate) bad.add(`${where}: gate`);
          }
          if (s.off !== 0 || s.grow !== 5) bad.add(`${where}: off ${s.off}, size ${s.grow}`);
          moveSnake(s);
          if (s.alive) bad.add(`${where}: did not pop`);
        }
      });
    }
    return { count, bad: [...bad] };
  });
  expect(r.count).toBeGreaterThan(188);
  expect(r.bad).toEqual([]);
});

test('standing still through the fullest rooms of The Fire Nest: a whole chain takes one burst, 2 hearts', async ({
  page,
}) => {
  await openGame(page);
  const r = await page.evaluate(() => {
    localStorage.setItem('redeye-nest', '1');
    const out = [];
    const real = hurt;
    for (const room of [12, 14, 16]) {
      const g = 700 + 1200 * room;
      for (const first of [0, 1, 2, 3, 4]) {
        __t.startFireNest();
        const mine = __t.snakes.filter(s => s.x > g && s.x < g + 1000);
        __t.snakes.splice(0, 1e9, ...mine);
        // somewhere on their patrols, different each time
        mine.forEach((s, i) => (s.x = s.a + ((first * 2 + i * 3) % 7) * ((s.b - s.a) / 6)));
        __t.respawnAt(mine[first].x - 60, 460);
        let bursts = 0,
          popped = 0;
        for (let k = 0; k < 8; k++) {
          mine[first].inv = 0;
          __t.p.weapon = 'fire';
          strike(mine[first]);
        }
        // only the explosions are measured: everything else goes past him
        hurt = src => {
          if (src.dmg === FIRE_BURST_DMG) bursts++;
        };
        for (let f = 0; f < 700; f++) {
          __t.p.hearts = 6;
          __t.p.inv = 0;
          __t.zones.length = __t.spits.length = 0;
          __t.step();
          popped = mine.filter(s => !s.alive).length;
        }
        hurt = real;
        out.push({ room, first, bursts, popped });
      }
    }
    return out;
  });
  for (const q of r) expect(q.bursts, JSON.stringify(q)).toBeLessThanOrEqual(1);
  expect(Math.max(...r.map(q => q.popped)), 'whole rooms go off').toBeGreaterThanOrEqual(3);
  expect(Math.max(...r.map(q => q.popped)), 'but never more than a room').toBeLessThanOrEqual(5);
});

test('FIRE_CHAIN = false: a pop only hurts Red Eye, as before', async ({ page, site }) => {
  await page.route('**/js/snake-kinds.js', async route => {
    const res = await route.fetch();
    const body = (await res.text()).replace('FIRE_CHAIN = true', 'FIRE_CHAIN = false');
    await route.fulfill({ response: res, body });
  });
  const list = [
    [500, 460, 13],
    [600, 460, 13],
    [400, 460, 0],
  ];
  await chainArena(page, list, { url: site });
  expect(await page.evaluate(() => FIRE_CHAIN)).toBe(false);
  await page.evaluate(() => {
    __t.p.x = __t.snakes[0].x - 100;
    for (let k = 0; k < 8; k++) {
      __t.snakes[0].inv = 0;
      strike(__t.snakes[0]);
    }
    __t.snakes[0].boom = 1;
    __t.p.inv = 0;
    __t.step();
  });
  const r = await page.evaluate(() => [__t.snakes.map(s => s.alive), __t.snakes[1].boom, __t.p.hearts]);
  expect(r).toEqual([[false, true, true], 0, 4]);
});

test('leaving or falling in the middle of a chain: popped ones stay beaten, swelling ones come back small', async ({
  page,
}) => {
  await openGame(page);
  const r = await page.evaluate(() => {
    localStorage.setItem('redeye-champion', '1');
    localStorage.setItem('redeye-nest', '1');
    localStorage.setItem('redeye-unlock', '39');
    __t.startFireNest();
    const ids = __t.snakes.map((s, i) => (s.x > 700 + 1200 * 12 && s.x < 700 + 1200 * 12 + 1000 ? i : -1));
    const room = ids.filter(i => i >= 0);
    for (const i of room) __t.snakes[i].sp = 0;
    const first = __t.snakes[room[1]];
    for (const i of room) {
      const s = __t.snakes[i];
      if (s.y === 460) s.x = s.a = s.b = first.x + (i - room[1]) * 150;
    }
    __t.respawnAt(first.x - 250, 460);
    __t.p.inv = 1e6;
    __t.p.weapon = 'fire';
    for (let k = 0; k < 8; k++) {
      first.inv = 0;
      strike(first);
    }
    for (let f = 0; f < 400 && !(!first.alive && room.some(i => __t.snakes[i].boom > 0 && __t.snakes[i].grow > 1)); f++)
      __t.step();
    const state = () => room.map(i => [__t.snakes[i].alive, __t.snakes[i].grow, __t.snakes[i].boom]);
    const before = state();
    saveGame();
    continueGame();
    const after = state();
    for (let f = 0; f < 200; f++) __t.step();
    return { before, after, mode: __t.mode };
  });
  expect(r.before.filter(s => s[2] > 0).length, 'some were swelling').toBeGreaterThan(0);
  expect(r.after).toEqual(r.before.map(([alive]) => (alive ? [true, 0, 0] : [false, 0, 0])));
  expect(r.mode).toBe('play');

  // Try again in the middle of one
  await page.evaluate(() => {
    const s = __t.snakes.find(s => s.alive && s.fire);
    __t.respawnAt(s.x - 250, 460);
    blastSnakes(s);
    for (let i = 0; i < 20; i++) __t.step();
    Object.assign(__t.p, { hearts: 1, inv: 0, y: 900 });
    for (let i = 0; i < 200 && __t.mode === 'play'; i++) __t.step();
  });
  expect(await page.evaluate(() => __t.mode)).toBe('over');
  await page.locator('#goO').click();
  await run(page, 200);
  expect(await page.evaluate(() => [__t.mode, __t.snakes.filter(s => s.alive && s.boom > 0).length])).toEqual([
    'play',
    0,
  ]);
});

test('pictures: a chain in a full room', async ({ page }, testInfo) => {
  await openGame(page);
  await page.evaluate(() => {
    localStorage.setItem('redeye-nest', '1');
    __t.startFireNest();
    const g = 700 + 1200 * 12;
    const ground = __t.snakes.filter(s => s.x > g && s.x < g + 1000 && s.y === 460);
    ground.forEach((s, i) =>
      Object.assign(s, { sp: 0, x: g + 500 + i * 150, a: g + 500 + i * 150, b: g + 500 + i * 150 }),
    );
    const s = ground[0];
    __t.respawnAt(s.x - 190, 460);
    Object.assign(__t.p, { inv: 1e6, weapon: 'fire' });
    for (let k = 0; k < 8; k++) {
      s.inv = 0;
      strike(s);
    }
    for (let i = 0; i < 300 && s.alive; i++) __t.step();
  });
  await hideCard(page);
  for (const [name, n] of [
    ['start', 3],
    ['rings', 42],
    ['bursts', 18],
    ['bursts-2', 12],
    ['bursts-3', 30],
  ]) {
    await tick(page, n);
    await page.evaluate(() => (__t.p.inv = 0));
    await shot(page, testInfo, `fire-chain-${name}`);
    await page.evaluate(() => (__t.p.inv = 1e6));
  }
});

test('the words "Chain reaction!" stay clear of the red "!" of every swelling snake, logs too, and on the screen', async ({
  page,
}, testInfo) => {
  for (const [name, list] of [
    [
      'log',
      [
        [500, 460, 13],
        [460, 370, 13],
      ],
    ],
    [
      'flying',
      [
        [500, 460, 13],
        [560, 460, 13, { fed: 4, grow: 4, off: 120 }],
      ],
    ],
    [
      'from-log',
      [
        [500, 370, 13],
        [440, 460, 13],
        [560, 370, 13],
      ],
    ],
    [
      'flying-over-log',
      [
        [500, 370, 13],
        [560, 370, 13, { fed: 4, grow: 4, off: 120 }],
      ],
    ],
  ]) {
    await chainArena(page, list, { at: 250 });
    await hideCard(page);
    await popNow(page);
    const look = n =>
      page.evaluate(n => {
        const gaps = [],
          ys = [];
        let pic = 0;
        for (let f = 0; f < n; f++) {
          const c = pops.find(q => q.t === 'Chain reaction!');
          if (c) {
            pic++;
            ys.push(c.y);
            // the "!" stands on the snake's top (up to 14px over it, 8 more as it swells) and is 30px high
            for (const s of __t.snakes)
              if (s.alive && s.boom > 0) {
                const top = fireTop(s) + (s.hp < s.mhp ? 14 : 2) + 8 * (1 - s.boom / s.fuse) + 30;
                gaps.push(Math.round(s.y - s.off - top - c.y));
              }
          }
          __t.step();
        }
        return { gaps, ys, pic };
      }, n);
    const early = await look(3);
    await shot(page, testInfo, `fire-chain-words-${name}`);
    const late = await look(50);
    expect(early.pic, name).toBe(3);
    const gaps = [...early.gaps, ...late.gaps];
    expect(gaps.length, name).toBeGreaterThan(3);
    expect(Math.min(...gaps), name).toBeGreaterThanOrEqual(4);
    expect(Math.min(...early.ys, ...late.ys), `${name}: on the screen`).toBeGreaterThan(0);
  }
});
