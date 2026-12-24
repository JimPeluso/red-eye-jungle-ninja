// Red Eye's weapons from the shop (js/weapons.js, drawn by js/draw-weapons.js): each one's power in the real game,
// buying them (one level, one at a time), and screenshots of each one swinging.
// The designer picked the powers on December 8, 2026 (.claude/skills/level-design/red-eye.md).
import { test, expect, openGame, tick, run, shot, finishBoss, mode, reopen } from './helpers.mjs';

const GY = 460; // the ground
const saved = (page, values) =>
  page.addInitScript(values => {
    for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
  }, values);
const stored = (page, key) => page.evaluate(k => localStorage.getItem(k), key);
const swatch = (page, id) => page.locator(`.swatch[data-kind="weapon"][data-id="${id}"]`);

/** Level 1 with only the given snakes (green snakes standing still, with `hp` health so hits can be counted), and
    Red Eye at x facing right with `weapon`, unhurt by anything. Snakes are [x]. */
async function arena(page, weapon, sns, { x = 300, hp = 20 } = {}) {
  await openGame(page);
  await page.evaluate(
    ({ weapon, sns, x, hp }) => {
      __t.startLevel(0);
      __t.snakes.length = 0;
      sns.forEach(([sx], i) => {
        const s = __t.mkSnake([sx, sx - 1, sx + 1, 460, 0.01, 0], i);
        s.hp = s.mhp = hp;
        __t.snakes.push(s);
      });
      __t.respawnAt(x, 460);
      Object.assign(__t.p, { inv: 1e6, weapon, face: 1 });
    },
    { weapon, sns, x, hp },
  );
  await run(page, 150); // the level's name goes away (nothing else moves: the snakes stand still, he can't be hurt)
}
/** A screenshot without the blinking that shows Red Eye can't be hurt. */
async function still(page, testInfo, name) {
  await page.evaluate(() => (__t.p.inv = 0));
  await shot(page, testInfo, name);
  await page.evaluate(() => (__t.p.inv = 1e6));
}
/** Each snake's health lost so far. */
const lost = page => page.evaluate(() => __t.snakes.map(s => (s.alive ? s.mhp - s.hp : 'beaten')));
/** One swing, all the way through. */
async function swing(page) {
  await page.keyboard.press('KeyZ');
  await run(page, 18);
}
/** Swings as fast as the weapon allows (the button pressed every 4 frames) for n frames. */
async function mash(page, n) {
  for (let t = 0; t < n; t += 4) {
    await page.keyboard.press('KeyZ');
    await run(page, 4);
  }
}

// Red Eye's front edge is at x 334 (he stands at 300 and is 34 wide); a snake is 76 wide, so one at 334 + 38 + d
// starts d pixels in front of him.
const ahead = d => 334 + 38 + d;

test("the Thunder Blade (no weapon from the shop) is unchanged: 2 damage, 70 pixels' reach, a swing every 22 frames", async ({
  page,
}) => {
  await arena(page, 'blade', [[ahead(10)], [ahead(75)]]);
  await page.keyboard.press('KeyZ');
  await run(page, 1);
  expect(await page.evaluate(() => __t.p.swcd)).toBe(22);
  await run(page, 17);
  expect(await lost(page), 'the near snake, not the one 75 pixels away').toEqual([2, 0]);
});

test('each weapon: damage, how fast it swings again, how far it reaches', async ({ page }) => {
  await openGame(page);
  const W = await page.evaluate(() =>
    Object.fromEntries(__t.WEAPONS.map(w => [w.id, [w.dmg, w.cd, w.reach, w.price, w.kind]])),
  );
  expect(W).toEqual({
    blade: [2, 22, 70, 0, undefined],
    katana: [2, 16, 70, 60, 'weapon'],
    spear: [2, 22, 125, 60, 'weapon'],
    axe: [3, 30, 70, 60, 'weapon'],
    sai: [1, 18, 58, 60, 'weapon'],
    kamas: [2, 22, 64, 60, 'weapon'],
    fire: [2, 22, 70, 120, 'super'],
    lightning: [2, 22, 70, 120, 'super'],
    long: [2, 22, 100, 120, 'super'],
    giant: [4, 22, 70, 120, 'super'],
  });
});

test('Katana: swings 30% faster, so it lands more hits than the Thunder Blade in the same time', async ({ page }) => {
  const hits = {};
  for (const w of ['blade', 'katana']) {
    await arena(page, w, [[ahead(10)]], { hp: 100 });
    await mash(page, 240);
    hits[w] = (await lost(page))[0] / 2;
  }
  expect(hits.katana, `Katana ${hits.katana} hits, Thunder Blade ${hits.blade}`).toBeGreaterThanOrEqual(
    Math.floor(hits.blade * 1.3),
  );
});

test('Spear and Long Sword reach farther: the Long Sword 100 pixels, the Spear 125', async ({ page }) => {
  const reached = {};
  for (const w of ['blade', 'long', 'spear']) {
    await arena(page, w, [[ahead(80)], [ahead(110)]]);
    await swing(page);
    reached[w] = (await lost(page)).map(n => n > 0);
  }
  expect(reached).toEqual({ blade: [false, false], long: [true, false], spear: [true, true] });
});

test('Axe: 3 damage a hit, but slower to swing again', async ({ page }) => {
  await arena(page, 'axe', [[ahead(10)]]);
  await page.keyboard.press('KeyZ');
  await run(page, 1);
  expect(await page.evaluate(() => __t.p.swcd)).toBe(30);
  await run(page, 17);
  expect(await lost(page)).toEqual([3]);
});

test('Giant Sword: 4 damage to a snake, and to a boss', async ({ page }) => {
  await arena(page, 'giant', [[ahead(10)]]);
  await swing(page);
  expect(await lost(page)).toEqual([4]);
  await bossArena(page, 'giant');
  await swing(page);
  expect(await page.evaluate(() => __t.B.max - __t.B.hp)).toBe(4);
});

test('Sai: two quick stabs in one swing, a hit each', async ({ page }) => {
  await arena(page, 'sai', [[ahead(10)]]);
  const hp = [];
  await page.keyboard.press('KeyZ');
  for (let i = 0; i < 16; i++) {
    await run(page, 1);
    hp.push((await lost(page))[0]);
  }
  expect(hp[hp.length - 1], 'two stabs').toBe(2);
  expect(hp.indexOf(2) - hp.indexOf(1), 'one after the other').toBeGreaterThanOrEqual(4);
  await bossArena(page, 'sai');
  await swing(page);
  expect(await page.evaluate(() => __t.B.max - __t.B.hp), 'a boss takes both stabs too').toBe(2);
});

test('Sai: blocks venom coming from behind while swinging (the Thunder Blade only blocks in front)', async ({
  page,
}) => {
  const hearts = {};
  for (const w of ['blade', 'sai']) {
    await arena(page, w, []);
    await page.evaluate(() => {
      const p = __t.p;
      p.inv = 0;
      __t.spits.push({ x: p.x - 30, y: p.y + 28, vx: 4, life: 60 }); // venom from behind
    });
    await page.keyboard.press('KeyZ');
    await run(page, 20);
    hearts[w] = await page.evaluate(() => __t.p.hearts);
  }
  expect(hearts).toEqual({ blade: 5, sai: 6 });
});

test('Kamas: the spin hits snakes on both sides', async ({ page }) => {
  for (const [w, expected] of [
    ['blade', [2, 0]],
    ['kamas', [2, 2]],
  ]) {
    await arena(page, w, [[ahead(10)], [300 - 38 - 10]]); // one in front, one just behind him
    await swing(page);
    expect(await lost(page), w).toEqual(expected);
  }
});

test('Fire Sword: a snake it hits catches fire and takes 1 more damage, and so does a boss', async ({
  page,
}, testInfo) => {
  await arena(page, 'fire', [[ahead(10)]]);
  await page.keyboard.press('KeyZ');
  await run(page, 10);
  expect(await page.evaluate(() => __t.snakes[0].burn), 'on fire').toBeGreaterThan(0);
  await tick(page, 4);
  await still(page, testInfo, 'weapon-fire-burning');
  const burn = await page.evaluate(() => __t.BURN);
  await run(page, burn);
  expect(await lost(page), 'the hit, then the fire').toEqual([3]);
  expect(await page.evaluate(() => __t.snakes[0].burn), 'the fire went out').toBe(0);

  await bossArena(page, 'fire');
  await swing(page);
  await run(page, burn);
  expect(await page.evaluate(() => __t.B.max - __t.B.hp), 'the boss: the hit, then the fire').toBe(3);
});

/** Holds the sword on Level 1's boss for one 105-frame stuck window (head kept stuck right in front of him), then lets
    BURN more frames pass with no swings so every fire lands. Returns the damage taken and the number of hits. */
async function stuckWindow(page, weapon) {
  await bossArena(page, weapon);
  return page.evaluate(() => {
    const B = __t.B;
    B.hp = B.max = 999;
    const hp0 = B.hp;
    let hits = 0,
      prev = -1;
    for (let f = 0; f < 105 + __t.BURN + 5; f++) {
      Object.assign(__t.p, { hearts: 6, inv: 1e6, face: 1 });
      if (f < 105) {
        B.hx = __t.p.x + __t.p.w + 40;
        B.st = 'stuck';
        B.t = 50;
        // eslint-disable-next-line no-undef -- the game's own swing request, a page global
        if (f % 4 === 0) swReq = 6;
      } else if (B.st === 'stuck') {
        B.st = 'recover';
        B.t = 999;
      }
      __t.step();
      if (B.inv > 0 && B.inv !== prev && f < 105) hits++;
      prev = B.inv;
    }
    return { dmg: hp0 - B.hp, hits };
  });
}

test('Fire Sword: every hit on a stuck boss burns too, even when Red Eye keeps swinging', async ({ page }) => {
  await openGame(page);
  const blade = await stuckWindow(page, 'blade');
  const fire = await stuckWindow(page, 'fire');
  expect(blade.dmg, 'the Blade hit it').toBeGreaterThan(8);
  // the same swing speed, so 1.5 times the damage: 2 + 1 per hit (it used to be 2 per hit plus one fire)
  expect(fire.dmg, 'Fire Sword vs Blade').toBe(Math.round(blade.dmg * 1.5));
  expect(fire.dmg, 'at least 3 per hit').toBeGreaterThanOrEqual(3 * Math.floor(blade.dmg / 2));
});

test('Fire Sword: every hit on a snake burns too, so 3 per hit while he keeps swinging', async ({ page }) => {
  await arena(page, 'blade', [[ahead(10)]], { hp: 60 });
  await mash(page, 60);
  await run(page, 10);
  const [b] = await lost(page);
  await arena(page, 'fire', [[ahead(10)]], { hp: 60 });
  await mash(page, 60);
  await run(page, 50); // every fire lands
  const [f] = await lost(page);
  expect(b, 'the Blade hit it').toBeGreaterThanOrEqual(4);
  expect(f, '3 per hit, not 2 per hit plus 1').toBe(b * 1.5);
});

test('Lightning Sword: every hit also zaps the closest other snake', async ({ page }, testInfo) => {
  await arena(page, 'lightning', [[ahead(10)], [700], [1000]]);
  await page.keyboard.press('KeyZ');
  await run(page, 7);
  await tick(page, 1);
  await still(page, testInfo, 'weapon-lightning-zap');
  expect(await page.evaluate(() => __t.zaps.length), 'a zap').toBe(1);
  await run(page, 10);
  expect(await lost(page), 'the one hit, and the closest other one').toEqual([2, 2, 0]);

  await bossArena(page, 'lightning', [[800]]);
  await swing(page);
  expect(await page.evaluate(() => [__t.B.max - __t.B.hp, __t.snakes[0].mhp - __t.snakes[0].hp])).toEqual([2, 2]);
});

/** Level 1's boss fight, its head stuck on the ground just in front of Red Eye (when it can be hit), with only the
    given snakes ([x]). */
async function bossArena(page, weapon, sns = []) {
  await page.evaluate(
    ({ weapon, sns }) => {
      __t.startLevel(0);
      __t.startBoss(__t.LEVELS[0].boss);
      for (let i = 0; i < 200 && __t.B.st === 'intro'; i++) __t.step();
      __t.snakes.length = 0;
      sns.forEach(([x], i) => {
        const s = __t.mkSnake([x, x - 1, x + 1, 460, 0.01, 0], i);
        s.hp = s.mhp = 20;
        __t.snakes.push(s);
      });
      __t.respawnAt(400, 460);
      Object.assign(__t.p, { inv: 1e6, weapon, face: 1 });
      Object.assign(__t.B, { st: 'stuck', t: 105, hx: 400 + 17 + 90, hy: 460 - 34 });
    },
    { weapon, sns },
  );
}

test('every weapon, held and swinging (screenshots)', async ({ page }, testInfo) => {
  const ids = await (async () => {
    await openGame(page);
    return page.evaluate(() => __t.WEAPONS.map(w => w.id));
  })();
  for (const id of ids) {
    await arena(page, id, [[ahead(30)], [250 - 30]]);
    await still(page, testInfo, `weapon-${id}-held`);
    await page.keyboard.down('ArrowDown');
    await run(page, 2);
    await still(page, testInfo, `weapon-${id}-sneaking`);
    await page.keyboard.up('ArrowDown');
    await run(page, 2);
    await page.keyboard.press('KeyZ');
    await run(page, 7);
    await still(page, testInfo, `weapon-${id}-swing`);
  }
});

// Buying them. Like the upgrades: bought for the next level, they last that level and its boss fight.
/** Beats level n's boss straight away (n counts from 0), to get to the "Level clear!" screen. */
async function clearLevel(page, n) {
  await page.evaluate(n => {
    __t.startLevel(n);
    __t.startBoss(__t.LEVELS[n].boss);
  }, n);
  await tick(page, 130);
  await page.evaluate(() => {
    __t.B.hp = 1;
    __t.bossHit(2);
  });
  await finishBoss(page);
  expect(await mode(page)).toBe('win');
}
/** Red Eye on his last heart, hit by venom: Game Over. */
async function gameOver(page) {
  await page.evaluate(() => {
    const p = __t.p;
    p.hearts = 1;
    p.inv = 0;
    __t.spits.push({ x: p.x + 17 + 40, y: p.y + 28, vx: -4, life: 200 });
  });
  for (let t = 0; t < 20 && (await mode(page)) === 'play'; t++) await tick(page, 10);
  expect(await mode(page)).toBe('over');
}
const carrying = page => page.evaluate(() => [__t.p.weapon, __t.kit.weapon]);

test('weapons in the shop: buy one for the next level, swap it, and it lasts that level and its boss fight', async ({
  page,
}, testInfo) => {
  await saved(page, { 'redeye-bank': '160' });
  await openGame(page);
  await clearLevel(page, 0);
  await page.locator('#goWS').click();
  await expect(page.locator('#tabNext')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#shopWeapons .swatch')).toHaveCount(5);
  await expect(page.locator('#shopSwords .swatch')).toHaveCount(4);
  await expect(page.locator('#shopWeapons .swatch span')).toHaveText(['Katana', 'Spear', 'Axe', 'Sai', 'Kamas']);
  await expect(page.locator('#shopSwords .swatch span')).toHaveText([
    'Fire Sword',
    'Lightning Sword',
    'Long Sword',
    'Giant Sword',
  ]);
  await expect(swatch(page, 'katana').locator('small')).toHaveText('60 coins');
  await expect(swatch(page, 'giant').locator('small')).toHaveText('120 coins'); // super swords cost double
  await expect(page.locator('#shopMsg')).toHaveText('Tap an upgrade or a weapon for your next level.');

  // buy the Katana
  await swatch(page, 'katana').click();
  await expect(page.locator('#shopMsg')).toHaveText('Swings 30% faster.');
  await expect(page.locator('#shopBuy')).toHaveText('Buy Katana for 60');
  await page.locator('#shopBuy').click();
  await expect(page.locator('#shopMsg')).toHaveText('Katana ready for your next level!');
  await expect(page.locator('#bankN')).toHaveText('100');
  await expect(swatch(page, 'katana').locator('small')).toHaveText('Ready');
  await expect(page.locator('#shopBuy')).toBeHidden();
  await swatch(page, 'katana').click();
  await expect(page.locator('#shopMsg')).toHaveText('Ready for your next level!');

  // one at a time: picking another swaps it for the difference: same price, free
  await swatch(page, 'spear').click();
  await expect(page.locator('#shopBuy')).toHaveText('Swap for the Spear');
  await expect(page.locator('#shopMsg')).toHaveText(
    'A long poke that reaches snakes far away. You carry one weapon at a time, so it swaps the Katana.',
  );
  // a super sword: 60 more
  await swatch(page, 'giant').click();
  await expect(page.locator('#shopBuy')).toHaveText('Swap for the Giant Sword for 60');
  await expect(page.locator('#shopMsg')).toHaveText(
    'Hits twice as hard, bosses too. You carry one weapon at a time, so it swaps the Katana for 60 more coins.',
  );
  await page.locator('#shopBuy').click();
  await expect(page.locator('#bankN')).toHaveText('40');
  await expect(swatch(page, 'katana').locator('small')).toHaveText('60 coins');
  await expect(swatch(page, 'giant').locator('small')).toHaveText('Ready');
  // and back: 60 coins back
  await swatch(page, 'axe').click();
  await expect(page.locator('#shopBuy')).toHaveText('Swap for the Axe');
  await expect(page.locator('#shopMsg')).toHaveText(
    'A heavy chop: slower, but 3 damage. You carry one weapon at a time, so it swaps the Giant Sword, and you get 60 coins back.',
  );
  await page.locator('#shopBuy').click();
  await expect(page.locator('#shopMsg')).toHaveText('Axe ready for your next level! You got 60 coins back.');
  await expect(page.locator('#bankN')).toHaveText('100');
  // and a super sword again, for the rest of the test
  await swatch(page, 'giant').click();
  await page.locator('#shopBuy').click();
  await expect(page.locator('#bankN')).toHaveText('40');
  await expect(swatch(page, 'giant').locator('small')).toHaveText('Ready');
  expect(JSON.parse(await stored(page, 'redeye-kit'))).toEqual({ heart: 0, stars: 0, weapon: 'giant' });
  await shot(page, testInfo, 'shop-weapons');
  // the whole shop fits on the screen (the iPad is 768 tall), Back and all, without scrolling
  const back = await page.locator('#shopBack').boundingBox();
  expect(back.y + back.height, 'the bottom of the Back button').toBeLessThanOrEqual(page.viewportSize().height - 8);

  // the next level: he carries it, and it's saved with the game
  await page.locator('#shopBack').click();
  await page.locator('#goW').click();
  expect(await carrying(page)).toEqual(['giant', '']);
  expect(JSON.parse(await stored(page, 'redeye-save')).weapon).toBe('giant');

  // Try again keeps it, and so does the boss fight
  await gameOver(page);
  await page.locator('#goO').click();
  expect(await carrying(page), 'Try again').toEqual(['giant', '']);
  await page.evaluate(() => __t.startBoss(__t.LEVELS[1].boss));
  expect(await carrying(page), 'the boss fight').toEqual(['giant', '']);

  // the level after: the Thunder Blade again
  await tick(page, 130);
  await page.evaluate(() => {
    __t.B.hp = 1;
    __t.bossHit(2);
  });
  await finishBoss(page);
  await page.locator('#goW').click();
  expect(await carrying(page), 'Level 3').toEqual(['blade', '']);
});

test('a weapon bought on the title screen: Continue keeps it, and one bought while carrying it waits', async ({
  page,
  site,
}) => {
  await saved(page, { 'redeye-bank': '190' });
  await openGame(page, { url: site });
  await page.locator('#goS').click();
  await swatch(page, 'spear').click();
  await page.locator('#shopBuy').click();
  await page.locator('#shopBack').click();
  await page.locator('#goT').click();
  expect(await carrying(page)).toEqual(['spear', '']);
  // light the first lantern (a checkpoint, which saves)
  await page.evaluate(() => {
    __t.respawnAt(2090, 460);
    __t.p.inv = 1e6;
  });
  await page.keyboard.down('ArrowRight');
  await tick(page, 6);
  await page.keyboard.up('ArrowRight');
  expect(await page.evaluate(() => __t.lit[0])).toBe(true);

  const again = await reopen(page);
  await again.locator('#goS').click();
  await swatch(again, 'fire').click();
  await again.locator('#shopBuy').click();
  await again.locator('#shopBack').click();
  await again.locator('#goCont').click();
  expect(await carrying(again), 'still the Spear; the Fire Sword waits for the next level').toEqual(['spear', 'fire']);
});

test('too few coins for a weapon says how many more', async ({ page }) => {
  await saved(page, { 'redeye-bank': '50' });
  await openGame(page);
  await page.locator('#goS').click();
  await swatch(page, 'kamas').click();
  await expect(page.locator('#shopMsg')).toHaveText('You need 10 more coins for that one. Keep playing!');
  await expect(page.locator('#shopBuy')).toBeHidden();
  await swatch(page, 'lightning').click();
  await expect(page.locator('#shopMsg')).toHaveText('You need 70 more coins for that one. Keep playing!');
  await expect(page.locator('#shopBuy')).toBeHidden();
});

test('the shop preview shows the weapon picked, zoomed out for the long ones (screenshots)', async ({
  page,
}, testInfo) => {
  await saved(page, { 'redeye-bank': '500' });
  await openGame(page);
  await page.locator('#goS').click();
  for (const id of ['spear', 'long', 'kamas', 'lightning']) {
    await swatch(page, id).click();
    await shot(page, testInfo, `shop-preview-${id}`);
  }
});

test.describe('a tampered saved weapon', () => {
  for (const [value, expected] of [
    ['nope', 'blade'],
    [7, 'blade'],
    ['giant', 'giant'],
  ])
    test(`saved weapon: ${JSON.stringify(value)}`, async ({ page }) => {
      await saved(page, {
        'redeye-save': JSON.stringify({ v: 1, li: 0, boss: false, cp: { x: 110, y: GY }, weapon: value }),
      });
      await openGame(page);
      await page.locator('#goCont').click();
      expect(await page.evaluate(() => __t.p.weapon)).toBe(expected);
    });
});
