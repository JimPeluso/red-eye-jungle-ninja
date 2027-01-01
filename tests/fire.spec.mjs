// Fire Snakes and the Fire Sword (kind 13; growFire, fitFire and fireBurst in js/snake-kinds.js): the sword feeds them,
// big ones fly, swoop and spit fireballs, a HUGE one swells and pops. Other weapons hurt them at any size.
/* global strike -- the game's own function, inside page.evaluate */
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
