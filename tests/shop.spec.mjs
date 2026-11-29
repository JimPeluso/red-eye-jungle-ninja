// The coin shop (js/shop.js): the piggy bank (coins kept between games), the shop on the title screen, and colours
// for Red Eye (kept forever once bought). Also "Quit to title" on the Game Over screen, which saves like Pause does.
import { test, expect, openGame, tick, shot, finishBoss, mode } from './helpers.mjs';

/** Reloads the page (like closing and reopening the game) and pauses the clock again. */
async function reopen(page) {
  await page.reload();
  await page.waitForFunction(() => !!window.__t);
  try {
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  } catch {
    // already paused
  }
}
/** Saved values to start with, set before the game loads (only on the first load, not on reopen()). */
const saved = (page, values) =>
  page.addInitScript(values => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
  }, values);
const stored = (page, key) => page.evaluate(k => localStorage.getItem(k), key);
const bank = page => page.evaluate(() => __t.bank);
/** Red Eye grabs the level's coins i, j, ... (stands on each one for a frame). */
const grab = (page, ...which) =>
  page.evaluate(which => {
    for (const i of which) {
      const c = __t.coins[i];
      __t.respawnAt(c.x - 17, c.y + 28);
      __t.p.inv = 1e6;
      __t.step();
    }
    return which.map(i => __t.coins[i].got);
  }, which);
/** The colour of the shop's preview at a spot on Red Eye, in world units from his feet (he faces right). */
const previewAt = (page, dx, dy) =>
  page.evaluate(
    ([dx, dy]) => {
      const c = document.getElementById('preview'),
        P = __t.PREVIEW,
        k = c.width / P.w;
      const px = c.getContext('2d').getImageData(Math.round((P.x + dx) * k), Math.round((P.fy + dy) * k), 1, 1);
      return [...px.data.slice(0, 3)];
    },
    [dx, dy],
  );
/** How far a colour [r, g, b] is from a '#rrggbb' one (the biggest difference of the three). */
const off = (c, hex) => Math.max(...c.map((v, i) => Math.abs(v - parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16))));
const swatch = (page, kind, id) => page.locator(`.swatch[data-kind="${kind}"][data-id="${id}"]`);

test('the piggy bank starts with the coins in the saved game, and the Shop button shows it', async ({ page }) => {
  await saved(page, {
    'redeye-unlock': '2',
    'redeye-save': JSON.stringify({ v: 1, li: 2, boss: false, cp: { x: 110, y: 460 }, coins: 57 }),
  });
  await openGame(page);
  await expect(page.locator('#goS')).toBeVisible();
  await expect(page.locator('#bankInfo')).toHaveText('57 coins');
  expect(await bank(page)).toBe(57);
});

test('a new player has an empty piggy bank', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('#bankInfo')).toHaveText('0 coins');
});

test('every coin goes into the piggy bank too, saved with the game: Quit to title shows it, and it stays', async ({
  page,
}) => {
  await openGame(page);
  await page.locator('#goT').click();
  expect(await grab(page, 0, 1, 2)).toEqual([true, true, true]);
  expect(await page.evaluate(() => [__t.p.coins, __t.bank])).toEqual([3, 3]);
  expect(await stored(page, 'redeye-bank'), 'not saved yet: the bank is saved with the game').toBe('0');
  await page.keyboard.press('Escape');
  await page.locator('#goQ').click();
  await expect(page.locator('#bankInfo')).toHaveText('3 coins');
  expect(await stored(page, 'redeye-bank')).toBe('3');

  await reopen(page);
  await expect(page.locator('#bankInfo')).toHaveText('3 coins');
  await page.locator('#goCont').click();
  expect(
    await page.evaluate(() => [__t.p.coins, __t.coins.slice(0, 3).map(c => c.got)]),
    'and they stay taken',
  ).toEqual([3, [true, true, true]]);
  expect(await bank(page)).toBe(3);
});

test('the gold pot is paid into the piggy bank when Goldscale is beaten', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    __t.startLevel(18);
    __t.startBoss(__t.LEVELS[18].boss);
  });
  await tick(page, 130);
  const before = await bank(page);
  await page.evaluate(() => {
    __t.B.pot = 7;
    __t.B.hp = 1;
    __t.bossHit(2);
  });
  expect(await bank(page)).toBe(before + 7);
  await finishBoss(page);
  expect(await mode(page)).toBe('win');
  expect(await stored(page, 'redeye-bank'), 'saved with the win').toBe(String(before + 7));
});

test('the shop: try a colour on, too few coins says how many more, buy one, wear it, and it stays', async ({
  page,
}, testInfo) => {
  await saved(page, { 'redeye-bank': '50' });
  await openGame(page);
  await page.locator('#goS').click();
  await expect(page.locator('#shop')).toBeVisible();
  await expect(page.locator('#title')).toBeHidden();
  await expect(page.locator('#bankN')).toHaveText('50');
  await expect(page.locator('#shopOutfit .swatch')).toHaveCount(6);
  await expect(page.locator('#shopTrail .swatch')).toHaveCount(5);
  await expect(swatch(page, 'outfit', 'black').locator('small')).toHaveText('Wearing');
  await expect(swatch(page, 'outfit', 'blue').locator('small')).toHaveText('40 coins');

  // gold costs 100: he can try it on, but not buy it yet
  await swatch(page, 'outfit', 'gold').click();
  await expect(page.locator('#shopMsg')).toHaveText('You need 50 more coins for that one. Keep playing!');
  await expect(page.locator('#shopBuy')).toBeHidden();
  const gold = await page.evaluate(() => __t.COLOURS.outfit.find(c => c.id === 'gold').ink);
  // the preview is the game's own Red Eye (fig, the same as in a level): the outfit he's trying on, and one red eye
  expect(off(await previewAt(page, -9, -38), gold), 'the preview wears it').toBeLessThanOrEqual(12);
  expect(off(await previewAt(page, 8.5, -50), '#ff2a2a'), 'his glowing red eye').toBeLessThanOrEqual(12);
  expect(off(await previewAt(page, 3, -50.5), '#f4c99b'), 'and only the one').toBeLessThanOrEqual(12);
  await shot(page, testInfo, 'shop-try-on');

  // blue costs 40: buy it
  await swatch(page, 'outfit', 'blue').click();
  await expect(page.locator('#shopBuy')).toHaveText('Buy Blue for 40');
  await page.locator('#shopBuy').click();
  await expect(page.locator('#shopMsg')).toHaveText('You got it!');
  await expect(page.locator('#bankN')).toHaveText('10');
  await expect(swatch(page, 'outfit', 'blue').locator('small')).toHaveText('Wearing');
  await expect(page.locator('#shopBuy')).toBeHidden();
  expect(await stored(page, 'redeye-bank')).toBe('10');
  expect(JSON.parse(await stored(page, 'redeye-colours'))).toEqual({
    own: ['outfit:blue'],
    outfit: 'blue',
    trail: 'yellow',
  });

  // swapping between colours he owns is free
  await swatch(page, 'outfit', 'black').click();
  await expect(swatch(page, 'outfit', 'blue').locator('small')).toHaveText('Wear');
  await swatch(page, 'outfit', 'blue').click();
  await expect(page.locator('#bankN')).toHaveText('10');
  await page.locator('#shopBack').click();
  await expect(page.locator('#title')).toBeVisible();
  await expect(page.locator('#bankInfo')).toHaveText('10 coins');

  // kept after closing the game, and Red Eye wears it in the game
  await reopen(page);
  await page.locator('#goT').click();
  expect(await page.evaluate(() => [__t.wardrobe.outfit, __t.wearing('outfit').id, __t.bank])).toEqual([
    'blue',
    'blue',
    10,
  ]);
});

test('Red Eye in his shop colours, swinging the sword (screenshots)', async ({ page }, testInfo) => {
  const all = ['outfit:gold', 'outfit:white', 'trail:rainbow', 'trail:blue'];
  await saved(page, { 'redeye-colours': JSON.stringify({ own: all, outfit: 'gold', trail: 'rainbow' }) });
  await openGame(page);
  await page.locator('#goT').click();
  await tick(page, 150); // the level banner goes away
  for (const [outfit, trail] of [
    ['gold', 'rainbow'],
    ['white', 'blue'],
  ]) {
    await page.evaluate(([o, t]) => Object.assign(__t.wardrobe, { outfit: o, trail: t }), [outfit, trail]);
    await page.keyboard.press('KeyZ');
    await tick(page, 6);
    await shot(page, testInfo, `shop-${outfit}-${trail}`);
    await tick(page, 30);
  }
});

test.describe('a tampered piggy bank or colours', () => {
  for (const [value, coins] of [
    ['abc', 0],
    ['-5', 0],
    ['12.7', 12],
    ['1e99', 1e7],
    ['<img src=x onerror=alert(1)>', 0],
  ])
    test(`piggy bank "${value}" becomes ${coins}`, async ({ page }) => {
      await saved(page, { 'redeye-bank': value });
      await openGame(page);
      expect(await bank(page)).toBe(coins);
      await page.locator('#goS').click();
      await expect(page.locator('#bankN')).toHaveText(String(coins));
    });

  for (const [what, value, expected] of [
    ['not JSON', '{oops', { own: [], outfit: 'black', trail: 'yellow' }],
    ['null', 'null', { own: [], outfit: 'black', trail: 'yellow' }],
    ['a list', '[1,2]', { own: [], outfit: 'black', trail: 'yellow' }],
    [
      'made-up colours, and wearing one he never bought',
      JSON.stringify({
        own: ['outfit:gold', 'outfit:nope', 'x:y', 5, 'trail:yellow'],
        outfit: 'gold',
        trail: 'rainbow',
      }),
      { own: ['outfit:gold'], outfit: 'gold', trail: 'yellow' },
    ],
    [
      'own is not a list',
      JSON.stringify({ own: 'outfit:gold', outfit: 'gold' }),
      { own: [], outfit: 'black', trail: 'yellow' },
    ],
  ])
    test(`colours: ${what}`, async ({ page }) => {
      await saved(page, { 'redeye-colours': value });
      await openGame(page);
      expect(await page.evaluate(() => __t.wardrobe)).toEqual(expected);
      await page.locator('#goS').click();
      await expect(page.locator('#shopOutfit .swatch')).toHaveCount(6);
    });
});

test('Escape leaves the shop, and Enter in the shop never starts the game', async ({ page }) => {
  await openGame(page);
  await page.locator('#goS').click();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  expect(await mode(page)).toBe('title');
  await expect(page.locator('#shop')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#shop')).toBeHidden();
  await expect(page.locator('#title')).toBeVisible();
});

test('beating the game keeps the piggy bank and the colours', async ({ page }) => {
  const colours = JSON.stringify({ own: ['trail:pink'], outfit: 'black', trail: 'pink' });
  await saved(page, { 'redeye-bank': '30', 'redeye-colours': colours });
  await openGame(page);
  const n = await page.evaluate(() => __t.LEVELS.length);
  await page.evaluate(n => {
    __t.startLevel(n - 1);
    __t.startBoss(__t.LEVELS[n - 1].boss);
  }, n);
  await tick(page, 130);
  await page.evaluate(() => {
    __t.B.hp = 1;
    __t.bossHit(2);
  });
  await finishBoss(page);
  expect(await mode(page)).toBe('champ');
  await page.locator('#goC').click();
  await expect(page.locator('#bankInfo')).toHaveText('30 coins');
  expect([await stored(page, 'redeye-bank'), await stored(page, 'redeye-colours')]).toEqual(['30', colours]);
});

test.describe('Game Over: "Quit to title"', () => {
  /** Red Eye on his last heart, hit by venom: Game Over. */
  const gameOver = async page => {
    await page.evaluate(() => {
      const p = __t.p;
      p.hearts = 1;
      p.inv = 0;
      __t.spits.push({ x: p.x + 17 + 40, y: p.y + 28, vx: -4, life: 200 });
    });
    for (let t = 0; t < 20 && (await mode(page)) === 'play'; t++) await tick(page, 10);
    expect(await mode(page)).toBe('over');
  };

  test('in a level: back to the title, and Continue comes back to the checkpoint with full hearts', async ({
    page,
  }) => {
    await openGame(page);
    await page.locator('#goT').click();
    await tick(page, 150);
    await page.evaluate(() => (__t.p.cp = { x: 2120, y: 460 })); // the first lantern
    await gameOver(page);
    await expect(page.locator('#goO2')).toBeVisible();
    await page.locator('#goO2').click();
    expect(await mode(page)).toBe('title');
    await expect(page.locator('#contInfo')).toHaveText('Level 1: The Jungle Floor, checkpoint 1');
    await page.locator('#goCont').click();
    expect(await page.evaluate(() => [__t.mode, __t.p.hearts, Math.round(__t.p.x)])).toEqual(['play', 6, 2120]);
  });

  test('in a boss fight: Continue starts the fight again', async ({ page }) => {
    await openGame(page);
    await page.evaluate(() => {
      __t.startLevel(0);
      __t.startBoss(__t.LEVELS[0].boss);
    });
    await tick(page, 130);
    await gameOver(page);
    await page.locator('#goO2').click();
    await expect(page.locator('#contInfo')).toHaveText('Level 1: The Jungle Floor, boss fight');
    await page.locator('#goCont').click();
    expect(await page.evaluate(() => [__t.mode, !!__t.B, __t.B.hp === __t.B.max, __t.p.hearts])).toEqual([
      'play',
      true,
      true,
      6,
    ]);
  });
});
