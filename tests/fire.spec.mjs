// Fire Snakes and the Fire Sword (kind 13; growFire, fitFire and fireBurst in js/snake-kinds.js): the sword feeds them,
// big ones spit fireballs, a HUGE one swells and pops. Other weapons hurt them at any size.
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
    s.inv = 0;
    s.spit = 0;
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
/** Sets the snake's size the way the game does (by feeding it). */
async function grow(page, n) {
  for (let i = 0; i < n; i++) await feed(page);
}

test('the Fire Sword makes it grow instead of hurting it: one step a swing, five to HUGE, no burn', async ({
  page,
}) => {
  await arena(page);
  const start = await snake(page);
  for (let g = 1; g <= 5; g++) {
    await feed(page);
    const s = await snake(page);
    expect([s.grow, s.hp, s.alive, !!s.burn], `after ${g} hits`).toEqual([g, start.hp, true, false]);
  }
  expect((await snake(page)).boom, 'HUGE: swelling').toBeGreaterThan(0);
});

test('every size looks different (pictures)', async ({ page }, testInfo) => {
  await arena(page, 'fire', { sx: 620 });
  for (let g = 0; g <= 4; g++) {
    if (g) await feed(page);
    await page.evaluate(() => {
      const s = __t.snakes[0];
      s.x = 620;
      s.dir = -1;
      s.cd = 999;
      s.spit = 0;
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
    Object.assign(s, { hp: 20, inv: 0, cd: 999 });
    __t.respawnAt(s.x - 200, 460);
    Object.assign(__t.p, { inv: 1e6, face: 1, stcd: 0, ammo: 3 });
  });
  await page.keyboard.press('KeyX');
  await run(page, 40);
  expect((await snake(page)).hp, 'star').toBeLessThan(20);
  // a stomp
  await page.evaluate(() => {
    const s = __t.snakes[0];
    Object.assign(s, { hp: 20, inv: 0, cd: 999 });
    __t.respawnAt(s.x - 17, 460);
    Object.assign(__t.p, { y: 460 - 56 - 90, vy: 4, on: false, inv: 1e6 });
    for (let i = 0; i < 30; i++) __t.step();
  });
  expect((await snake(page)).hp, 'stomp').toBeLessThan(20);
});

test('small ones never spit; from size 3 it warns, then a fireball flies; a jump or a duck dodges it', async ({
  page,
}, testInfo) => {
  await arena(page);
  const watch = (frames, dodge) =>
    page.evaluate(
      ({ frames, dodge }) => {
        const s = __t.snakes[0];
        __t.zones.length = 0;
        __t.spits.length = 0;
        s.x = 700;
        s.a = 699;
        s.b = 701;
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
    s.cd = 0;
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
    await arena(page);
    await grow(page, 5);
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

test('pictures: swelling and popping', async ({ page }, testInfo) => {
  await arena(page);
  await grow(page, 5);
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
    const ids = [...__t.LEVELS.keys(), __t.NEST_LI];
    localStorage.setItem('redeye-champion', '1');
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
        for (let k = 0; k < 5; k++) {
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
  expect(r.count).toBeGreaterThan(30);
  expect(r.out).toEqual([]);
  expect(r.moved).toEqual([]);
});
