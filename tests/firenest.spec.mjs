// The second secret level, The Fire Nest: locked until The Snake Nest is beaten, every way in (touch, keyboard,
// controller), what winning it gives, its saves, the free Fire Sword next to what he bought in the shop, its fire stars,
// and that nobody gets through by only running and jumping. Its layout is checked in levels.spec.mjs, its snakes in fire.spec.mjs, and the bot plays it in playthrough.spec.mjs.
/* global hit, ebox, zoneBox -- the game's own functions, inside page.evaluate */
import { test, expect, openGame, tick, run, shot, mode, finishBoss, reopen } from './helpers.mjs';

const stored = (page, key) => page.evaluate(k => localStorage.getItem(k), key);
const saved = (page, values) =>
  page.addInitScript(values => {
    for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
  }, values);
const where = page => page.evaluate(() => [__t.mode, __t.li]);
const OPEN = { 'redeye-champion': '1', 'redeye-nest': '1', 'redeye-unlock': '39' };
/** Walks Red Eye through the gate of the secret level he's in. */
async function throughGate(page) {
  await page.evaluate(() => {
    __t.respawnAt(__t.levelAt(__t.li).gate - 40, 460);
    __t.p.inv = 1e6;
    __t.key.R = 1;
    for (let i = 0; i < 90 && __t.mode === 'play'; i++) __t.step();
    __t.key.R = 0;
    __t.draw();
  });
}
/** Plays and wins The Snake Nest. */
async function beatNest(page) {
  await page.evaluate(() => __t.startNest());
  await throughGate(page);
  await expect(page.locator('#wH')).toHaveText('The Snake Nest beaten!');
}
async function die(page) {
  await page.evaluate(() => {
    Object.assign(__t.p, { hearts: 0, y: 900, inv: 0 });
    for (let i = 0; i < 200 && __t.mode === 'play'; i++) __t.step();
  });
  expect(await mode(page)).toBe('over');
}

test('locked until The Snake Nest is beaten, even for a champion; then its win screen opens it, and it is remembered', async ({
  page,
  site,
}, testInfo) => {
  await openGame(page, { url: site });
  await page.evaluate(() => {
    localStorage.setItem('redeye-champion', '1');
    localStorage.setItem('redeye-unlock', '39');
  });
  const again = await reopen(page);
  await expect(again.locator('#goNest')).toBeVisible();
  await expect(again.locator('#goFire')).toBeHidden();
  await again.evaluate(() => __t.startFireNest());
  expect(await mode(again), 'and it cannot be started').toBe('title');
  // starting The Snake Nest is not enough
  await again.locator('#goNest').click();
  await again.keyboard.press('Escape');
  await again.locator('#goQ').click();
  await expect(again.locator('#goFire')).toBeHidden();

  await beatNest(again);
  await expect(again.locator('#wP')).toContainText('The Fire Nest is open!');
  await expect(again.locator('#goW')).toHaveText('The Fire Nest');
  await expect(again.locator('#goWB')).toBeVisible();
  await shot(again, testInfo, 'firenest-open');
  await again.locator('#goW').click();
  expect(await where(again)).toEqual(['play', -2]);
  await tick(again, 20);
  await expect(again.locator('#lvtag')).toHaveText('Secret level');
  await expect(again.locator('#bnU')).toHaveText('Free Fire Sword + fire stars!');
  expect(await again.evaluate(() => [__t.p.weapon, __t.snakes.every(s => s.fire)])).toEqual(['fire', true]);
  await shot(again, testInfo, 'firenest-start');

  const third = await reopen(again);
  await expect(third.locator('#goFire'), 'remembered').toBeVisible();
  await shot(third, testInfo, 'firenest-title');
  await third.locator('#goFire').click();
  expect(await where(third)).toEqual(['play', -2]);
});

test('an ordinary win screen has no "Back to the start" and no fiery button', async ({ page }) => {
  await saved(page, OPEN);
  await openGame(page);
  await beatNest(page);
  await page.locator('#goWB').click();
  expect(await mode(page)).toBe('title');
  await page.evaluate(() => {
    __t.startLevel(0);
    __t.startBoss(__t.LEVELS[0].boss);
  });
  await run(page, 130);
  await page.evaluate(() => {
    __t.B.hp = 1;
    __t.bossHit(2);
  });
  await finishBoss(page);
  expect(await mode(page)).toBe('win');
  await expect(page.locator('#goWB')).toBeHidden();
  await expect(page.locator('#goW')).toHaveText('Next level');
  await expect(page.locator('#goW')).not.toHaveClass(/fire/);
});

test('winning: 120 coins, the save cleared, unlocked levels and chips as they were, and back to the title', async ({
  page,
}, testInfo) => {
  await saved(page, { ...OPEN, 'redeye-unlock': '12', 'redeye-bank': '10' });
  await openGame(page);
  const chips = () => page.locator('.chip').evaluateAll(c => c.map(x => [x.textContent, x.disabled, x.className]));
  const before = await chips();
  await page.locator('#goFire').click();
  await throughGate(page);
  expect(await page.evaluate(() => [__t.mode, !!__t.B, __t.bank, __t.p.coins])).toEqual(['win', false, 130, 120]);
  await expect(page.locator('#wH')).toHaveText('The Fire Nest beaten!');
  await expect(page.locator('#goWB')).toBeHidden();
  await shot(page, testInfo, 'firenest-win');
  expect(await stored(page, 'redeye-save')).toBe(null);
  expect(await stored(page, 'redeye-unlock')).toBe('12');
  await page.locator('#goW').click();
  expect(await mode(page)).toBe('title');
  await expect(page.locator('#goCont')).toBeHidden();
  expect(await chips()).toEqual(before);
});

test('bought things: hearts and stars are used, the Spear waits for the next ordinary level', async ({ page }) => {
  await saved(page, { ...OPEN, 'redeye-kit': JSON.stringify({ heart: 1, stars: 1, weapon: 'spear' }) });
  await openGame(page);
  await page.locator('#goFire').click();
  expect(await page.evaluate(() => [__t.p.weapon, __t.p.maxHearts, __t.p.ammo, { ...__t.kit }])).toEqual([
    'fire',
    7,
    10,
    { heart: 0, stars: 0, weapon: 'spear' },
  ]);
  await die(page);
  await page.locator('#goO').click();
  expect(await page.evaluate(() => [__t.li, __t.p.weapon, __t.kit.weapon]), 'Try again').toEqual([-2, 'fire', 'spear']);
  await throughGate(page);
  expect(JSON.parse(await stored(page, 'redeye-kit')).weapon, 'still saved').toBe('spear');
  await page.evaluate(() => __t.startLevel(0));
  expect(await page.evaluate(() => [__t.p.weapon, __t.p.maxHearts, __t.kit.weapon])).toEqual(['spear', 6, '']);
  await page.evaluate(() => __t.startLevel(1));
  expect(await page.evaluate(() => __t.p.weapon), 'one level only').toBe('blade');
});

test('the free sword does not follow him out', async ({ page }) => {
  await saved(page, OPEN);
  await openGame(page);
  for (const next of [() => __t.startLevel(0), () => __t.startNest()]) {
    await page.evaluate(() => __t.startFireNest());
    expect(await page.evaluate(() => __t.p.weapon)).toBe('fire');
    await page.evaluate(next);
    expect(await page.evaluate(() => __t.p.weapon)).toBe('blade');
  }
});

test('leaving halfway: Continue comes back to the lantern with the Fire Sword, even if the save was changed', async ({
  page,
  site,
}) => {
  await saved(page, OPEN);
  await openGame(page, { url: site });
  await page.locator('#goFire').click();
  const [x, y] = await page.evaluate(() => __t.FIRE_NEST_LEVEL.lant[1]);
  await page.evaluate(
    ([x, y]) => {
      __t.snakes[0].alive = false;
      __t.respawnAt(x, y);
      __t.p.inv = 1e6;
    },
    [x, y],
  );
  await run(page, 5);
  const again = await reopen(page);
  await expect(again.locator('#contInfo')).toHaveText('Secret level: The Fire Nest, checkpoint 2');
  await again.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('redeye-save'));
    localStorage.setItem('redeye-save', JSON.stringify({ ...s, weapon: 'axe' }));
  });
  await again.locator('#goCont').click();
  expect(await again.evaluate(() => [__t.li, __t.p.weapon, __t.snakes[0].alive])).toEqual([-2, 'fire', false]);
  expect(Math.abs((await again.evaluate(() => __t.p.x)) - x)).toBeLessThan(5);
});

for (const [what, li, keys, boss, ok] of [
  ['The Snake Nest, open', -1, ['redeye-champion'], false, true],
  ['The Fire Nest, open', -2, ['redeye-champion', 'redeye-nest'], false, true],
  ['The Fire Nest, locked', -2, ['redeye-champion'], false, false],
  ['a boss fight in The Fire Nest', -2, ['redeye-champion', 'redeye-nest'], true, false],
  ['a secret level that does not exist', -3, ['redeye-champion', 'redeye-nest'], false, false],
])
  test(`a save in ${what}: ${ok ? 'Continue' : 'thrown away'}`, async ({ page }) => {
    await saved(page, {
      ...Object.fromEntries(keys.map(k => [k, '1'])),
      'redeye-save': JSON.stringify({ v: 1, li, boss, cp: { x: 110, y: 460 } }),
    });
    await openGame(page);
    await expect(page.locator('#goCont')).toBeVisible({ visible: ok });
    await expect(page.locator('#goT')).toBeVisible({ visible: !ok });
    if (!ok) return;
    await page.locator('#goCont').click();
    expect(await where(page)).toEqual(['play', li]);
  });

test('?unlock opens it; Enter and Space on its button start it', async ({ page }) => {
  await openGame(page, { query: '?test&unlock' });
  for (const key of ['Enter', 'Space']) {
    await page.locator('#goFire').focus();
    await page.keyboard.press(key);
    expect(await where(page), key).toEqual(['play', -2]);
    await page.keyboard.press('Escape');
    await page.locator('#goQ').click();
  }
});

test("keyboard on The Snake Nest's win screen: Enter or Space goes on, and on the other button to the title", async ({
  page,
}) => {
  await saved(page, OPEN);
  await openGame(page);
  for (const key of ['Enter', 'Space']) {
    await beatNest(page);
    await page.keyboard.press(key);
    expect(await where(page), key).toEqual(['play', -2]);
    await beatNest(page);
    await page.locator('#goWB').focus();
    await page.keyboard.press(key);
    expect(await mode(page), `${key} on "Back to the start"`).toBe('title');
  }
});

test('controller: the d-pad steps through both secret buttons and off again, and A starts The Fire Nest', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const pad = {
      connected: true,
      mapping: 'standard',
      buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
      axes: [0, 0],
    };
    window.__pad = pad;
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad, null, null, null], configurable: true });
  });
  /** Presses a pad button; returns which button on the screen is picked after it. */
  const tap = i =>
    page.evaluate(i => {
      for (const down of [true, false]) {
        window.__pad.buttons[i].pressed = down;
        __t.pollPad();
      }
      return document.activeElement?.id || '';
    }, i);
  await openGame(page, { query: '?test&unlock' });
  const seen = [];
  for (const i of [15, 13, 15, 12, 14, 14]) seen.push(await tap(i));
  expect(seen).toEqual(['goNest', 'goFire', '', 'goFire', 'goNest', '']);
  await tap(14);
  await tap(0);
  expect(await where(page), 'A on its title button').toEqual(['play', -2]);
  await beatNest(page);
  await tap(0);
  expect(await where(page), 'A on the win screen').toEqual(['play', -2]);
  await beatNest(page);
  expect(await tap(15)).toBe('goWB');
  await tap(0);
  expect(await mode(page), 'A on "Back to the start"').toBe('title');
});

test('on the iPad and the laptop both secret buttons and the whole win card fit, clear of everything else', async ({
  page,
}) => {
  await openGame(page, { query: '?test&unlock' });
  const boxes = sel =>
    page.evaluate(
      sel =>
        [...document.querySelectorAll(sel)]
          .filter(el => el.getClientRects().length)
          .map(el => {
            const r = el.getBoundingClientRect();
            return { id: el.id || el.className, l: r.left, t: r.top, r: r.right, b: r.bottom };
          }),
      sel,
    );
  const check = (list, vw, vh) => {
    const bad = [];
    for (const [i, a] of list.entries()) {
      if (a.l < 0 || a.t < 0 || a.r > vw || a.b > vh) bad.push(`${a.id} is off the screen`);
      if (a.b - a.t < 44) bad.push(`${a.id} is under 44px tall`);
      for (const b of list.slice(i + 1))
        if (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) bad.push(`${a.id} covers ${b.id}`);
    }
    return bad;
  };
  const { width, height } = page.viewportSize();
  const title = await boxes('#title button:not(.chip)');
  expect(title.map(b => b.id)).toEqual(expect.arrayContaining(['goNest', 'goFire']));
  expect(check(title, width, height)).toEqual([]);
  await beatNest(page);
  expect(check(await boxes('#win button'), width, height)).toEqual([]);
});

/** One snake (Fire Snake by default) held still on the ground 150px ahead of Red Eye, in the level that's running; he
    throws `n` stars as fast as he can with the real button. Returns what happened after each star was gone. */
const throwStars = (page, n, kind = 13) =>
  page.evaluate(
    ({ n, kind }) => {
      __t.respawnAt(260, 460);
      __t.snakes.length = __t.zones.length = 0;
      const s = __t.mkSnake([410, 409, 411, 460, 0, kind], 0);
      __t.snakes.push(s);
      Object.assign(__t.p, { inv: 1e6, face: 1, ammo: n, stcd: 0 });
      const hp = s.hp,
        fed = [];
      for (let f = 0, was = 0; f < 16 * n + 60; f++) {
        if (s.alive && !s.boom) Object.assign(s, { x: 410, off: 0, ns: 0, nt: 99, cd: 99, spit: 0 });
        if (__t.p.ammo > 0 && __t.p.stcd <= 0) window.press('T');
        __t.step();
        if (s.fed > was) fed.push((was = s.fed));
      }
      return { fed, lost: hp - s.hp, burn: !!s.burn, swelling: s.boom > 0, alive: s.alive, left: __t.p.ammo };
    },
    { n, kind },
  );

test('fire stars: each one that hits feeds a Fire Snake, thrown as fast as he can; 8 make it pop; no damage', async ({
  page,
}) => {
  await saved(page, OPEN);
  await openGame(page);
  await page.evaluate(() => __t.startFireNest());
  expect(await throwStars(page, 7)).toEqual({
    fed: [1, 2, 3, 4, 5, 6, 7],
    lost: 0,
    burn: false,
    swelling: false,
    alive: true,
    left: 0,
  });
  const eight = await throwStars(page, 8);
  expect([eight.fed.length, eight.lost, eight.swelling]).toEqual([8, 0, true]);
  const kills = await page.evaluate(() => __t.p.kills);
  await run(page, 120);
  expect(await page.evaluate(() => [__t.snakes[0].alive, __t.p.kills]), 'popped').toEqual([false, kills + 1]);
});

test('fire stars: two do not make it fly, the third does', async ({ page }, testInfo) => {
  await saved(page, OPEN);
  await openGame(page);
  await page.evaluate(() => __t.startFireNest());
  const highest = () =>
    page.evaluate(() => {
      let off = 0;
      for (let i = 0; i < 120; i++) {
        __t.step();
        off = Math.max(off, __t.snakes[0].off);
      }
      return off;
    });
  await throwStars(page, 2);
  expect(await highest()).toBe(0);
  await throwStars(page, 3);
  expect(await highest()).toBeGreaterThan(90);
  // pictures: in the air, and hitting
  await throwStars(page, 1);
  await page.evaluate(() => {
    Object.assign(__t.p, { ammo: 1, stcd: 0 });
    window.press('T');
  });
  await tick(page, 5);
  await shot(page, testInfo, 'firenest-star');
  await tick(page, 7);
  await shot(page, testInfo, 'firenest-star-hit');
});

test('Try again and Continue keep the fire stars', async ({ page, site }) => {
  await saved(page, OPEN);
  await openGame(page, { url: site });
  await page.locator('#goFire').click();
  await die(page);
  await page.locator('#goO').click();
  expect((await throwStars(page, 1)).fed, 'Try again').toEqual([1]);
  await page.evaluate(() => __t.startFireNest());
  const again = await reopen(page);
  await again.locator('#goCont').click();
  expect(await where(again)).toEqual(['play', -2]);
  expect((await throwStars(again, 1)).fed, 'Continue').toEqual([1]);
});

test('everywhere else the stars are plain: they hurt a Fire Snake and never feed or burn it', async ({ page }) => {
  await saved(page, OPEN);
  await openGame(page);
  for (const [what, li, weapon] of [
    ['Level 1', 0, 'blade'],
    ["Level 1 with the shop's Fire Sword", 0, 'fire'],
    ['The Snake Nest', -1, 'blade'],
  ]) {
    await page.evaluate(
      ([li, weapon]) => {
        __t.startFireNest(); // straight from The Fire Nest, so nothing may follow him out
        __t.startLevel(li);
        __t.p.weapon = weapon;
      },
      [li, weapon],
    );
    const r = await throwStars(page, 1);
    expect([r.fed, r.lost > 0, r.burn], what).toEqual([[], true, false]);
  }
});

/** In the page: holds right from frame `wait` and jumps on every landing (jump let go at the top). */
const RUNNER = () => {
  window.runner = (f, wait) => {
    if (f < wait) return;
    __t.key.R = 1;
    if (__t.p.on) {
      window.press('J');
      __t.key.J = 1;
    } else if (__t.p.vy > 0) __t.key.J = 0;
  };
  window.letGo = () => {
    for (const k in __t.key) __t.key[k] = 0;
  };
};

test('holding right and jumping meets a Fire Snake or its flames in every room, whenever he sets off', async ({
  page,
}) => {
  await saved(page, OPEN);
  await openGame(page);
  await page.evaluate(RUNNER);
  const free = await page.evaluate(() => {
    const out = [];
    for (let r = 0; r < 17; r++)
      for (const wait of [0, 11, 23, 40]) {
        window.letGo();
        __t.startFireNest();
        const g = __t.FIRE_NEST_LEVEL.segs[r + 1];
        __t.respawnAt(g[0] + 10, 460);
        let met = false;
        for (let f = 0; f < 600 && __t.p.x < g[1] && !met; f++) {
          __t.p.inv = 1e6;
          window.runner(f, wait);
          __t.step();
          const me = { x: __t.p.x, y: __t.p.y, w: __t.p.w, h: __t.p.h };
          met =
            __t.snakes.some(s => s.alive && hit(me, ebox(s))) ||
            __t.zones.some(z => z.kind === 'flame' && hit(me, zoneBox(z)));
        }
        if (!met) out.push(`room ${r + 1}, setting off after ${wait} frames`);
      }
    window.letGo();
    return out;
  });
  expect(free).toEqual([]);
});

test('with normal hearts, holding right and jumping never gets to the gate', async ({ page }) => {
  await saved(page, OPEN);
  await openGame(page);
  await page.evaluate(RUNNER);
  const runs = await page.evaluate(() =>
    [0, 13, 29, 47, 71, 95].map(wait => {
      window.letGo();
      __t.startFireNest();
      let far = 0;
      for (let f = 0; f < 20000 && __t.mode === 'play'; f++) {
        window.runner(f, wait);
        __t.step();
        far = Math.max(far, __t.p.x);
      }
      window.letGo();
      return [__t.mode, far < __t.FIRE_NEST_LEVEL.gate];
    }),
  );
  for (const r of runs) expect(r).toEqual(['over', true]);
});

test('fair: after every pit he can stand still for 5 seconds without being hurt', async ({ page }) => {
  await saved(page, OPEN);
  await openGame(page);
  const hurt = await page.evaluate(() => {
    const out = [];
    for (const [g] of __t.FIRE_NEST_LEVEL.segs.slice(1))
      for (const dx of [10, 100]) {
        __t.startFireNest();
        __t.respawnAt(g + dx, 460);
        __t.p.inv = 0;
        for (let f = 0; f < 300; f++) __t.step();
        if (__t.p.hearts < 6) out.push(g + dx);
      }
    return out;
  });
  expect(hurt).toEqual([]);
});
