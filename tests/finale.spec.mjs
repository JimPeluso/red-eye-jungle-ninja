// The big finish when a boss is beaten (startDefeat / defeatStep in js/boss.js): dizzy with X eyes, topples over,
// its body pops into fireworks from the tail to the head, confetti, then the win screen.
import { test, expect, openGame, tick, run, shot, mode } from './helpers.mjs';

const GY = 460;

/** Starts the boss fight of level n (1-based), lets the entrance finish and lands the winning hit. */
async function beatBoss(page, n) {
  await openGame(page);
  await page.evaluate(n => {
    __t.startLevel(n - 1);
    __t.startBoss(__t.LEVELS[n - 1].boss);
  }, n);
  await tick(page, 130);
  await page.evaluate(() => {
    __t.p.inv = 1e6;
    __t.B.hp = 1;
    __t.bossHit(2);
  });
}
/** Steps the game frame by frame inside the page until B.dt reaches dt, B.pop reaches pop, or the head has burst
    (gone), whichever is asked for; with none, until the finish is over. Returns B.dt. */
const stepUntil = (page, until = {}) =>
  page.evaluate(({ dt, pop, gone }) => {
    const done = b => (dt != null && b.dt >= dt) || (pop != null && b.pop >= pop) || (gone && b.gone);
    for (let i = 0; i < 400 && __t.mode === 'play' && !done(__t.B); i++) __t.step();
    return __t.B.dt;
  }, until);

test('a beaten boss gets dizzy, topples over, pops into fireworks tail to head, then the win screen', async ({
  page,
}, testInfo) => {
  await beatBoss(page, 1); // Moss
  expect(await page.evaluate(() => __t.B.st)).toBe('defeat');
  await run(page, 30);
  await shot(page, testInfo, 'finale-1-dizzy');
  const dizzy = await page.evaluate(() => [__t.B.hy, __t.B.pop, __t.B.gone]);
  expect(dizzy[0], 'still up, swaying').toBeLessThan(GY - 120);
  expect(dizzy.slice(1)).toEqual([0, false]);

  await stepUntil(page, { dt: 70 });
  expect(await page.evaluate(() => __t.B.hy), 'crashed down onto the ground').toBeGreaterThan(GY - 40);

  const firstPop = await stepUntil(page, { pop: 1 });
  expect(firstPop, 'the fireworks start after the crash').toBeGreaterThanOrEqual(76);
  await stepUntil(page, { pop: 15 });
  await shot(page, testInfo, 'finale-2-popping');

  const burst = await stepUntil(page, { gone: true });
  expect(burst, 'the head bursts last').toBeLessThan(160);
  await run(page, 12);
  await shot(page, testInfo, 'finale-3-fireworks');

  const end = await stepUntil(page);
  expect(await mode(page)).toBe('win');
  expect(end, 'about 3.3 seconds from the winning hit to the win screen').toBe(200);
});

test('a Thunder Strike during the finish does not start it over', async ({ page }) => {
  await beatBoss(page, 2);
  await run(page, 40);
  const [dt, hp] = await page.evaluate(() => {
    __t.bossHit(10);
    __t.step();
    return [__t.B.dt, __t.B.hp];
  });
  expect(dt).toBe(41);
  expect(hp, 'no more damage once beaten').toBe(-1);
});

test('Master Fang flies off his cobra, then the win screen', async ({ page }, testInfo) => {
  await beatBoss(page, 10);
  const fy = await page.evaluate(() => __t.B.fy);
  await run(page, 24);
  await shot(page, testInfo, 'finale-fang-flies-off');
  expect(await page.evaluate(() => __t.B.fy), 'up and away').not.toBe(fy);
  await stepUntil(page);
  expect(await mode(page)).toBe('win');
});

test('Shapeshifter gets extra fireworks in the sky, then the champion screen', async ({ page }, testInfo) => {
  await beatBoss(page, 36);
  await stepUntil(page, { gone: true });
  const sparks = await page.evaluate(() => {
    let most = 0;
    for (let i = 0; i < 60; i++) {
      __t.step();
      most = Math.max(most, __t.parts.length);
    }
    return most;
  });
  expect(sparks, 'lots of sparks and confetti').toBeGreaterThan(80);
  await shot(page, testInfo, 'finale-final-fireworks');
  const end = await stepUntil(page);
  expect(await mode(page)).toBe('champ');
  expect(end, 'a bit longer than a normal boss').toBe(270);
});

test('the Dragon Cobra leaves an egg that hatches a baby, then World 1 beaten (not the champion screen)', async ({
  page,
}, testInfo) => {
  await beatBoss(page, 30);
  const hearts = await page.evaluate(() => __t.p.hearts);
  expect(await page.evaluate(() => __t.B.cfg.ends)).toBe('egg');
  await page.evaluate(() => {
    for (let i = 0; i < 4000 && __t.mode === 'play' && __t.B.egg < 1; i++) __t.step();
  });
  const seen = await page.evaluate(() => {
    const r = { cracks: 0, baby: false, run: false, start: __t.B.egg, end: 0, hp: [] };
    for (let i = 0; i < 600 && __t.mode === 'play'; i++) {
      __t.step();
      r.cracks = Math.max(r.cracks, __t.B.cracks || 0);
      if (__t.B.baby) r.baby = true;
      if (__t.B.baby?.run) r.run = true;
      r.end = __t.B.egg;
      r.hp.push(__t.p.hearts);
    }
    return r;
  });
  expect(seen.cracks, 'it cracks three times').toBe(3);
  expect(seen.baby && seen.run, 'a baby pops out and races off').toBe(true);
  expect(seen.end, 'about 5 seconds').toBeGreaterThanOrEqual(240);
  expect(seen.end).toBeLessThanOrEqual(360);
  expect(Math.min(...seen.hp), 'nothing in it can hurt Red Eye').toBe(hearts);
  expect(await mode(page)).toBe('win');
  await expect(page.locator('#wH')).toHaveText('World 1 beaten!');
  await expect(page.locator('#goW')).toHaveText('On to World 2');
  await shot(page, testInfo, 'finale-world1-beaten');
  expect(await page.evaluate(() => localStorage.getItem('redeye-unlock'))).toBe('30');
  await page.locator('#goW').click();
  expect(await page.evaluate(() => [__t.mode, __t.li])).toEqual(['play', 30]);
});

test('leaving the app during the egg does not lose the win', async ({ page }) => {
  await beatBoss(page, 30);
  await page.evaluate(() => {
    for (let i = 0; i < 4000 && __t.mode === 'play' && !(__t.B.egg > 60); i++) __t.step();
  });
  expect(await page.evaluate(() => __t.B.egg)).toBeGreaterThan(60);
  expect(await page.evaluate(() => localStorage.getItem('redeye-unlock')), 'the win is saved only once cleared').toBe(
    null,
  );
  await page.evaluate(() => {
    for (let i = 0; i < 4000 && __t.mode === 'play'; i++) __t.step();
  });
  expect(await mode(page)).toBe('win');
  expect(await page.evaluate(() => localStorage.getItem('redeye-unlock'))).toBe('30');
});

test('Shapeshifter: a head is picked and glows (take, 45+ frames), then attacks; no head three times in a row', async ({
  page,
}) => {
  await openGame(page);
  await page.evaluate(() => {
    __t.startLevel(35);
    __t.startBoss(__t.LEVELS[35].boss);
  });
  await tick(page, 130);
  const r = await page.evaluate(() => {
    __t.p.inv = 1e6;
    const picks = [],
      problems = [],
      stuck = new Set();
    let prev = '',
      take = 0,
      warn = 0;
    for (let i = 0; i < 6000 && __t.mode === 'play'; i++) {
      __t.step();
      const B = __t.B;
      if (B.st === 'take') {
        take++;
        warn = Math.max(warn, B.heads[B.head].warn);
      } else if (prev === 'take') {
        if (B.st === 'take') continue;
        picks.push(B.head);
        if (B.heads[B.head].max < 45) problems.push(`head ${B.head} warned only ${B.heads[B.head].max}`);
        if (!['windup', 'spit', 'slam', 'summon', 'wave', 'spikes'].includes(B.st))
          problems.push('after take: ' + B.st);
      }
      if (B.st === 'stuck') {
        stuck.add(B.head);
        // a stuck head is low (hittable), on screen and clear of the other two
        if (B.hy < 460 - 80 && B.t < 40) problems.push(`head ${B.head} stuck high: ${Math.round(B.hy)}`);
      }
      if (!B.as && !B.hid && B.st !== 'defeat')
        for (let a = 0; a < 3; a++) {
          const A = a === B.head ? [B.hx, B.hy] : [B.heads[a].x, B.heads[a].y];
          if (A[0] < 90 || A[0] > 770 || A[1] < 40)
            problems.push(`head ${a} off screen in ${B.st}: ${A.map(Math.round)}`);
          for (let c = a + 1; c < 3; c++) {
            const C = c === B.head ? [B.hx, B.hy] : [B.heads[c].x, B.heads[c].y];
            if (Math.hypot(A[0] - C[0], A[1] - C[1]) < 85) problems.push(`heads ${a} and ${c} touch in ${B.st}`);
          }
        }
      prev = B.st;
    }
    return { picks, problems, take, warn, stuck: [...stuck] };
  });
  expect(r.take, 'heads were taken').toBeGreaterThan(5);
  expect(r.warn, 'the picked head glows').toBeGreaterThan(0);
  expect([...new Set(r.problems)].slice(0, 6)).toEqual([]);
  for (let i = 2; i < r.picks.length; i++)
    expect(r.picks[i] === r.picks[i - 1] && r.picks[i] === r.picks[i - 2], 'never 3 the same in a row').toBe(false);
  expect(
    r.stuck.sort(),
    'only the red head (its lunge) ends an attack stuck low; the blue and gold heads go back up',
  ).toEqual([0]);
});

test('Shapeshifter: after a spit or a slam the head goes back up (recover), never stuck, and a sword does nothing', async ({
  page,
}) => {
  await openGame(page);
  await page.evaluate(() => {
    __t.startLevel(__t.LEVELS.length - 1);
    __t.startBoss(__t.LEVELS[__t.LEVELS.length - 1].boss);
  });
  await tick(page, 130);
  const r = await page.evaluate(() => {
    const t = __t,
      problems = [],
      ends = { spit: 0, slam: 0 };
    let prev = '',
      prevHead = 0,
      swung = 0;
    t.p.inv = 1e6;
    for (let i = 0; i < 5000 && t.mode === 'play'; i++) {
      t.p.inv = 1e6;
      const B = t.B;
      if (B.st === 'stuck' && B.head !== 0) problems.push(`head ${B.head} stuck`);
      if ((prev === 'spit' || prev === 'slam') && B.st !== prev) {
        ends[prev]++;
        if (B.st !== 'recover') problems.push(`after ${prev}: ${B.st}`);
        if (B.hy > 460 - 80) problems.push(`after ${prev} the head is low: ${Math.round(B.hy)}`);
      }
      // a sword on a blue or gold head that is recovering does nothing
      if (B.st === 'recover' && B.head !== 0 && (prev === 'recover' || prev === 'spit' || prev === 'slam')) {
        t.respawnAt(B.hx - 80, B.hy + 40);
        Object.assign(t.p, { face: 1, sw: 8, inv: 1e6 });
        B.inv = 0;
        const hp = B.hp;
        t.step();
        swung++;
        if (t.B.hp !== hp) problems.push(`a sword hurt head ${prevHead} in recover`);
        prev = 'recover';
        continue;
      }
      prev = B.st;
      prevHead = B.head;
      t.step();
    }
    return { problems, ends, swung };
  });
  expect([...new Set(r.problems)].slice(0, 6)).toEqual([]);
  expect(r.ends.spit, 'saw spits end').toBeGreaterThan(0);
  expect(r.ends.slam, 'saw slams end').toBeGreaterThan(0);
  expect(r.swung, 'swung at recovering heads').toBeGreaterThan(10);
});
