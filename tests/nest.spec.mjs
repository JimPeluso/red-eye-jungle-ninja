// The secret level, The Snake Nest: locked until the last boss is beaten, how it opens, what winning it gives, and
// that nothing else moves (chips, saves from before). Its layout is checked in levels.spec.mjs and the bot plays it
// in playthrough.spec.mjs.
import { test, expect, openGame, tick, run, shot, mode, finishBoss, reopen } from './helpers.mjs';

const stored = (page, key) => page.evaluate(k => localStorage.getItem(k), key);
const saved = (page, values) =>
  page.addInitScript(values => {
    for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
  }, values);
/** Beats the last level's boss, whatever its number. */
async function beatLast(page) {
  await page.evaluate(() => {
    const n = __t.LEVELS.length;
    __t.startLevel(n - 1);
    __t.startBoss(__t.LEVELS[n - 1].boss);
  });
  await run(page, 130);
  await page.evaluate(() => {
    __t.B.hp = 1;
    __t.bossHit(2);
  });
  await finishBoss(page);
}
/** Walks Red Eye through the Nest's gate. */
async function throughGate(page) {
  await page.evaluate(() => {
    __t.respawnAt(__t.NEST_LEVEL.gate - 40, 460);
    __t.p.inv = 1e6;
    __t.key.R = 1;
    for (let i = 0; i < 90 && __t.mode === 'play'; i++) __t.step();
    __t.key.R = 0;
    __t.draw();
  });
}

test('locked before Shapeshifter is beaten, even with every level unlocked', async ({ page }) => {
  await saved(page, { 'redeye-unlock': '39' });
  await openGame(page);
  await expect(page.locator('#goNest')).toBeHidden();
  await page.evaluate(() => __t.startNest());
  expect(await mode(page), 'and it cannot be started').toBe('title');
});

test('beating the last boss shows the secret button on the champion screen and the title', async ({
  page,
  site,
}, testInfo) => {
  await openGame(page, { url: site });
  await beatLast(page);
  expect(await mode(page)).toBe('champ');
  await expect(page.locator('#goNestC')).toBeVisible();
  await expect(page.locator('#champ .reveal')).toContainText('nest');
  await shot(page, testInfo, 'nest-reveal');
  await page.locator('#goC').click();
  await expect(page.locator('#goNest')).toBeVisible();
  await shot(page, testInfo, 'nest-title');
  const again = await reopen(page);
  await expect(again.locator('#goNest'), 'remembered').toBeVisible();
  await again.locator('#goNest').click();
  expect(await again.evaluate(() => [__t.mode, __t.li])).toEqual(['play', -1]);
  await tick(again, 1);
  await expect(again.locator('#lvtag')).toHaveText('Secret level');
});

test('the champion screen button starts The Snake Nest; nothing else has moved', async ({ page }) => {
  await openGame(page);
  await beatLast(page);
  await page.locator('#goNestC').click();
  expect(await page.evaluate(() => [__t.mode, __t.li, __t.p.hearts, __t.snakes.length >= 95])).toEqual([
    'play',
    -1,
    6,
    true,
  ]);
  await page.keyboard.press('Escape');
  await page.locator('#goQ').click();
  expect(await page.evaluate(() => __t.LEVELS.length)).toBe(40);
  await expect(page.locator('.chip')).toHaveCount(40);
  await expect(page.locator('#title .lvl')).toContainText('40 levels');
});

test('?unlock opens the secret level too', async ({ page }) => {
  await openGame(page, { query: '?test&unlock' });
  await expect(page.locator('#goNest')).toBeVisible();
});

test('winning: 120 coins into the piggy bank, no boss, then back to the title; unlocked levels stay', async ({
  page,
}, testInfo) => {
  await saved(page, { 'redeye-champion': '1', 'redeye-unlock': '39', 'redeye-bank': '10' });
  await openGame(page);
  await page.locator('#goNest').click();
  await tick(page, 30);
  await shot(page, testInfo, 'nest-start');
  await throughGate(page);
  expect(await page.evaluate(() => [__t.mode, !!__t.B, __t.bank, __t.p.coins])).toEqual(['win', false, 130, 120]);
  await expect(page.locator('#wH')).toHaveText('The Snake Nest beaten!');
  await shot(page, testInfo, 'nest-win');
  expect(await stored(page, 'redeye-save'), 'no level after it').toBe(null);
  expect(await stored(page, 'redeye-unlock')).toBe('39');
  // its big button goes on to The Fire Nest now (firenest.spec.mjs); this is the way to the title
  await page.locator('#goWB').click();
  expect(await mode(page)).toBe('title');
  await expect(page.locator('#goCont')).toBeHidden();
});

test('leaving the Nest halfway: Continue comes back to the lantern; Try again works', async ({ page, site }) => {
  await saved(page, { 'redeye-champion': '1' });
  await openGame(page, { url: site });
  await page.locator('#goNest').click();
  const [x, y] = await page.evaluate(() => __t.NEST_LEVEL.lant[1]);
  await page.evaluate(
    ([x, y]) => {
      __t.snakes[0].alive = false;
      __t.respawnAt(x, y);
      __t.p.inv = 1e6;
    },
    [x, y],
  );
  await run(page, 5);
  expect(await page.evaluate(() => __t.lit[1])).toBe(true);
  const again = await reopen(page);
  await expect(again.locator('#contInfo')).toHaveText('Secret level: The Snake Nest, checkpoint 2');
  await again.locator('#goCont').click();
  expect(await again.evaluate(() => [__t.li, __t.snakes[0].alive])).toEqual([-1, false]);
  expect(Math.abs((await again.evaluate(() => __t.p.x)) - x)).toBeLessThan(5);
  await again.evaluate(() => {
    __t.p.hearts = 0;
    __t.p.y = 900;
    __t.p.inv = 0;
    for (let i = 0; i < 200 && __t.mode === 'play'; i++) __t.step();
  });
  expect(await mode(again)).toBe('over');
  await again.locator('#goO').click();
  expect(await again.evaluate(() => [__t.mode, __t.li, __t.p.hearts])).toEqual(['play', -1, 6]);
});

test('a Nest save without having beaten the last boss is thrown away', async ({ page }) => {
  await saved(page, { 'redeye-save': JSON.stringify({ v: 1, li: -1, boss: false, cp: { x: 110, y: 460 } }) });
  await openGame(page);
  await expect(page.locator('#goCont')).toBeHidden();
  await expect(page.locator('#goT')).toBeVisible();
});

test('a save from before the extra snakes keeps its beaten snakes and coins', async ({ page }) => {
  // Level 9 had 20 snakes and has 22 now
  const beaten = Array.from({ length: 20 }, (_, i) => (i === 0 || i === 19 ? 1 : 0));
  await saved(page, {
    'redeye-unlock': '8',
    'redeye-save': JSON.stringify({ v: 1, li: 8, boss: false, cp: { x: 110, y: 460 }, coins: 33, beaten }),
  });
  await openGame(page);
  await page.locator('#goCont').click();
  const alive = await page.evaluate(() => __t.snakes.map(s => s.alive));
  expect(alive.length).toBe(22);
  expect(alive.flatMap((a, i) => (a ? [] : [i]))).toEqual([0, 19]);
  expect(await page.evaluate(() => __t.p.coins)).toBe(33);
});

for (const key of ['Enter', 'Space'])
  test(`keyboard: ${key} on the champion screen with nothing picked starts the Nest`, async ({ page }) => {
    await openGame(page);
    await beatLast(page);
    await page.keyboard.press(key);
    expect(await page.evaluate(() => [__t.mode, __t.li])).toEqual(['play', -1]);
  });

test('keyboard: Enter on "Back to the start" goes to the title, not the Nest', async ({ page }) => {
  await openGame(page);
  await beatLast(page);
  await page.locator('#goC').focus();
  await page.keyboard.press('Enter');
  expect(await mode(page)).toBe('title');
  // Safari kept the hidden button selected, so the next win's Enter went to the title too
  await beatLast(page);
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => [__t.mode, __t.li]), 'beating him again, nothing picked').toEqual(['play', -1]);
});

test('keyboard: Enter on the focused secret button starts the Nest, not a new game', async ({ page }) => {
  await openGame(page);
  await beatLast(page);
  await page.locator('#goNestC').focus();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => [__t.mode, __t.li])).toEqual(['play', -1]);
});

test('keyboard: Space on the focused secret button on the title starts the Nest', async ({ page }) => {
  await openGame(page, { query: '?test&unlock' });
  await page.locator('#goNest').focus();
  await page.keyboard.press('Space');
  expect(await page.evaluate(() => [__t.mode, __t.li])).toEqual(['play', -1]);
});

test('controller: A starts the Nest from the champion screen, and the d-pad reaches the other button there and on the title', async ({
  page,
}, testInfo) => {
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
  const tap = i =>
    page.evaluate(i => {
      for (const down of [true, false]) {
        window.__pad.buttons[i].pressed = down;
        __t.pollPad();
      }
    }, i);
  await openGame(page);
  await beatLast(page);
  await tap(14);
  await expect(page.locator('#goC')).toBeFocused();
  await shot(page, testInfo, 'nest-other-button');
  await tap(0);
  expect(await mode(page), 'A on "Back to the start"').toBe('title');
  await beatLast(page);
  await tap(14);
  await tap(14);
  await expect(page.locator('#goC'), 'a second press hops off').not.toBeFocused();
  await tap(0);
  expect(await page.evaluate(() => [__t.mode, __t.li])).toEqual(['play', -1]);
  await tap(9); // pause, then quit to the title
  await page.locator('#goQ').click();
  await tap(15);
  await expect(page.locator('#goNest')).toBeFocused();
  await tap(9);
  expect(await page.evaluate(() => [__t.mode, __t.li])).toEqual(['play', -1]);
});
