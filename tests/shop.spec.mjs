// The coin shop (js/shop.js): the piggy bank (coins kept between games), the shop on the title and "Level clear!"
// screens, colours for Red Eye (kept forever once bought) and upgrades (for one level). Also "Quit to title" on the
// Game Over screen, which saves like Pause does.
import { test, expect, openGame, tick, shot, finishBoss, mode, reopen } from './helpers.mjs';

/** Saved values to start with, as if he'd played before: written before the game loads. (Only for this tab, which
    is never reloaded; reopen() opens another one.) */
const saved = (page, values) =>
  page.addInitScript(values => {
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
  site,
}) => {
  await openGame(page, { url: site });
  await page.locator('#goT').click();
  expect(await grab(page, 0, 1, 2)).toEqual([true, true, true]);
  expect(await page.evaluate(() => [__t.p.coins, __t.bank])).toEqual([3, 3]);
  expect(await stored(page, 'redeye-bank'), 'not saved yet: the bank is saved with the game').toBe('0');
  await page.keyboard.press('Escape');
  await page.locator('#goQ').click();
  await expect(page.locator('#bankInfo')).toHaveText('3 coins');
  expect(await stored(page, 'redeye-bank')).toBe('3');

  const again = await reopen(page);
  await expect(again.locator('#bankInfo')).toHaveText('3 coins');
  await again.locator('#goCont').click();
  expect(
    await again.evaluate(() => [__t.p.coins, __t.coins.slice(0, 3).map(c => c.got)]),
    'and they stay taken',
  ).toEqual([3, [true, true, true]]);
  expect(await bank(again)).toBe(3);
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
  site,
}, testInfo) => {
  await saved(page, { 'redeye-bank': '100' });
  await openGame(page, { url: site });
  await page.locator('#goS').click();
  await expect(page.locator('#shop')).toBeVisible();
  await expect(page.locator('#title')).toBeHidden();
  await expect(page.locator('#bankN')).toHaveText('100');
  // it opens on the "Next level" tab; the colours have their own
  await expect(page.locator('#tabNext')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#shopOutfit')).toBeHidden();
  await page.locator('#tabLook').click();
  await expect(page.locator('#tabLook')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#shopNext')).toBeHidden();
  await expect(page.locator('#shopMsg')).toHaveText('Tap a colour to try it on.');
  await expect(page.locator('#shopOutfit .swatch')).toHaveCount(6);
  await expect(page.locator('#shopTrail .swatch')).toHaveCount(5);
  await expect(swatch(page, 'outfit', 'black').locator('small')).toHaveText('Wearing');
  await expect(swatch(page, 'outfit', 'blue').locator('small')).toHaveText('80 coins');

  // gold costs 200: he can try it on, but not buy it yet
  await swatch(page, 'outfit', 'gold').click();
  await expect(page.locator('#shopMsg')).toHaveText('You need 100 more coins for that one. Keep playing!');
  await expect(page.locator('#shopBuy')).toBeHidden();
  const gold = await page.evaluate(() => __t.COLOURS.outfit.find(c => c.id === 'gold').ink);
  // the preview is the game's own Red Eye (fig, the same as in a level): the outfit he's trying on, and one red eye
  expect(off(await previewAt(page, -9, -38), gold), 'the preview wears it').toBeLessThanOrEqual(12);
  expect(off(await previewAt(page, 8.5, -50), '#ff2a2a'), 'his glowing red eye').toBeLessThanOrEqual(12);
  expect(off(await previewAt(page, 3, -50.5), '#f4c99b'), 'and only the one').toBeLessThanOrEqual(12);
  await shot(page, testInfo, 'shop-try-on');

  // blue costs 80: buy it
  await swatch(page, 'outfit', 'blue').click();
  await expect(page.locator('#shopBuy')).toHaveText('Buy Blue for 80');
  await page.locator('#shopBuy').click();
  await expect(page.locator('#shopMsg')).toHaveText('You got it!');
  await expect(page.locator('#bankN')).toHaveText('20');
  await expect(swatch(page, 'outfit', 'blue').locator('small')).toHaveText('Wearing');
  await expect(page.locator('#shopBuy')).toBeHidden();
  expect(await stored(page, 'redeye-bank')).toBe('20');
  expect(JSON.parse(await stored(page, 'redeye-colours'))).toEqual({
    own: ['outfit:blue'],
    outfit: 'blue',
    trail: 'yellow',
  });

  // swapping between colours he owns is free
  await swatch(page, 'outfit', 'black').click();
  await expect(swatch(page, 'outfit', 'blue').locator('small')).toHaveText('Wear');
  await swatch(page, 'outfit', 'blue').click();
  await expect(page.locator('#bankN')).toHaveText('20');
  await page.locator('#shopBack').click();
  await expect(page.locator('#title')).toBeVisible();
  await expect(page.locator('#bankInfo')).toHaveText('20 coins');

  // kept after closing the game, and Red Eye wears it in the game
  const again = await reopen(page);
  await again.locator('#goT').click();
  expect(await again.evaluate(() => [__t.wardrobe.outfit, __t.wearing('outfit').id, __t.bank])).toEqual([
    'blue',
    'blue',
    20,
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

// Upgrades (December 7, 2026): bought in the shop for the next level, and used up when it starts. They last for that
// level and its boss fight (Try again and Continue keep them), then the level after starts without them.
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
/** Red Eye's hearts, the most he can have, stars, and stars in a pouch. */
const kitOn = page => page.evaluate(() => [__t.p.hearts, __t.p.maxHearts, __t.p.ammo, __t.p.pouch]);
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

test('the "Level clear!" screen has a Shop button: the shop opens over it, and Back comes back', async ({
  page,
}, testInfo) => {
  await saved(page, { 'redeye-bank': '45' });
  await openGame(page);
  await clearLevel(page, 0);
  await expect(page.locator('#goWS')).toBeVisible();
  await expect(page.locator('#bankWin')).toHaveText('45 coins');
  await shot(page, testInfo, 'level-clear-shop-button');
  await page.locator('#goWS').click();
  await expect(page.locator('#shop')).toBeVisible();
  await expect(page.locator('#win')).toBeHidden();
  expect(await mode(page), 'still on the "Level clear!" screen underneath').toBe('win');
  await page.locator('#shopBack').click();
  await expect(page.locator('#win')).toBeVisible();
  await expect(page.locator('#shop')).toBeHidden();
  await page.locator('#goWS').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#win'), 'Escape goes back too').toBeVisible();
});

test('upgrades: bought at the end of a level, used up by the next: 8 hearts, 10 stars, pouches give 5', async ({
  page,
}, testInfo) => {
  await saved(page, { 'redeye-bank': '100' });
  await openGame(page);
  await clearLevel(page, 0);
  await page.locator('#goWS').click();
  await expect(page.locator('#shopUp .swatch')).toHaveCount(2);

  // two extra hearts (30 each), the most for one level
  await swatch(page, 'upgrade', 'heart').click();
  await expect(page.locator('#shopMsg')).toHaveText('One more heart for your next level.');
  await expect(page.locator('#shopBuy')).toHaveText('Buy Extra heart for 30');
  await page.locator('#shopBuy').click();
  await expect(page.locator('#shopMsg')).toHaveText('Extra heart ready for your next level!');
  await page.locator('#shopBuy').click();
  await expect(swatch(page, 'upgrade', 'heart').locator('small')).toHaveText('2 ready');
  await expect(page.locator('#shopBuy')).toBeHidden();
  await swatch(page, 'upgrade', 'heart').click();
  await expect(page.locator('#shopMsg')).toHaveText("That's the most for one level!");

  // the star pack (20)
  await swatch(page, 'upgrade', 'stars').click();
  await page.locator('#shopBuy').click();
  await expect(swatch(page, 'upgrade', 'stars').locator('small')).toHaveText('Ready');
  await expect(page.locator('#bankN')).toHaveText('20');
  expect(JSON.parse(await stored(page, 'redeye-kit'))).toEqual({ heart: 2, stars: 1, weapon: '' });
  await shot(page, testInfo, 'shop-upgrades');

  // the next level starts with them, and the shop's kit is used up
  await page.locator('#shopBack').click();
  await page.locator('#goW').click();
  expect(await page.evaluate(() => [__t.li, { ...__t.kit }])).toEqual([1, { heart: 0, stars: 0, weapon: '' }]);
  expect(await kitOn(page), 'hearts, the most, stars, in a pouch').toEqual([8, 8, 10, 5]);
  await tick(page, 150);
  await expect(page.locator('#hearts svg:not([hidden])'), 'the HUD shows 8 hearts').toHaveCount(8);
  await shot(page, testInfo, 'hud-8-hearts');

  // a pouch gives 5
  const more = await page.evaluate(() => {
    const [x, y] = __t.LEVELS[1].pouch[0],
      before = __t.p.ammo;
    __t.respawnAt(x - 17, y + 28);
    __t.p.inv = 1e6;
    __t.step();
    return __t.p.ammo - before;
  });
  expect(more, 'stars from a pouch').toBe(5);

  // Try again keeps them, and so does the boss fight
  await gameOver(page);
  await page.locator('#goO').click();
  expect((await kitOn(page)).slice(0, 2), 'Try again: back to 8 hearts').toEqual([8, 8]);
  await page.evaluate(() => __t.startBoss(__t.LEVELS[1].boss));
  expect(await kitOn(page).then(k => [k[0], k[1], k[3]]), 'the boss fight').toEqual([8, 8, 5]);

  // the level after starts without them
  await tick(page, 130);
  await page.evaluate(() => {
    __t.B.hp = 1;
    __t.bossHit(2);
  });
  await finishBoss(page);
  await page.locator('#goW').click();
  expect(await kitOn(page).then(k => [k[0], k[1], k[3]]), 'Level 3: back to normal').toEqual([6, 6, 3]);
  await tick(page, 1);
  await expect(page.locator('#hearts svg:not([hidden])')).toHaveCount(6);
});

test('upgrades bought on the title screen go to the level played next, and Continue keeps them', async ({
  page,
  site,
}) => {
  await saved(page, { 'redeye-bank': '30' });
  await openGame(page, { url: site });
  await page.locator('#goS').click();
  await swatch(page, 'upgrade', 'heart').click();
  await page.locator('#shopBuy').click();
  await page.locator('#shopBack').click();
  await expect(page.locator('#bankInfo')).toHaveText('0 coins');
  await page.locator('#goT').click();
  expect((await kitOn(page)).slice(0, 2)).toEqual([7, 7]);

  // lose a heart, then light the first lantern (a checkpoint, which saves)
  await page.evaluate(() => {
    __t.p.hearts = 5;
    __t.respawnAt(2090, 460);
    __t.p.inv = 1e6;
  });
  await page.keyboard.down('ArrowRight');
  await tick(page, 6);
  await page.keyboard.up('ArrowRight');
  expect(await page.evaluate(() => __t.lit[0])).toBe(true);
  const again = await reopen(page);
  await again.locator('#goCont').click();
  expect((await kitOn(again)).slice(0, 2), 'still 7 hearts at most, with the 5 he had').toEqual([5, 7]);
});

test.describe('tampered upgrades', () => {
  for (const [value, expected] of [
    ['{"heart":99,"stars":5}', { heart: 2, stars: 1, weapon: '' }],
    ['{"heart":-3,"stars":"x"}', { heart: 0, stars: 0, weapon: '' }],
    ['[2]', { heart: 0, stars: 0, weapon: '' }],
    ['abc', { heart: 0, stars: 0, weapon: '' }],
    ['{"weapon":"nope"}', { heart: 0, stars: 0, weapon: '' }],
    ['{"weapon":"blade"}', { heart: 0, stars: 0, weapon: '' }],
    ['{"weapon":["katana"]}', { heart: 0, stars: 0, weapon: '' }],
    ['{"heart":1,"weapon":"giant"}', { heart: 1, stars: 0, weapon: 'giant' }],
  ])
    test(`upgrades bought: "${value}"`, async ({ page }) => {
      await saved(page, { 'redeye-kit': value });
      await openGame(page);
      expect(await page.evaluate(() => ({ ...__t.kit }))).toEqual(expected);
      await page.locator('#goS').click();
      await expect(page.locator('#shopUp .swatch')).toHaveCount(2);
    });

  test('a saved game with too many hearts or a made-up pouch', async ({ page }) => {
    await saved(page, {
      'redeye-save': JSON.stringify({
        v: 1,
        li: 0,
        boss: false,
        cp: { x: 110, y: 460 },
        hearts: 99,
        maxHearts: 99,
        pouch: 7,
      }),
    });
    await openGame(page);
    await page.locator('#goCont').click();
    expect(await kitOn(page).then(k => [k[0], k[1], k[3]])).toEqual([8, 8, 3]);
  });
});

// World 2 (Ninja City) prices: once the Dragon Cobra (Level 30) is beaten, "Next level" items cost double. Colours don't.
/** Opens the shop from the title screen with these coins and this many levels unlocked. */
async function shopWith(page, site, coins, unlock) {
  await saved(page, { 'redeye-bank': String(coins), 'redeye-unlock': String(unlock) });
  await openGame(page, { url: site });
  await page.locator('#goS').click();
  await expect(page.locator('#shop')).toBeVisible();
}
const tag = (page, kind, id) => swatch(page, kind, id).locator('small');

test('World 1 shop prices are unchanged: heart 30, stars 20, weapon 60, super sword 120, and the old message', async ({
  page,
  site,
}) => {
  await shopWith(page, site, 500, 29);
  await expect(tag(page, 'upgrade', 'heart')).toHaveText('30 coins');
  await expect(tag(page, 'upgrade', 'stars')).toHaveText('20 coins');
  await expect(tag(page, 'weapon', 'katana')).toHaveText('60 coins');
  await expect(tag(page, 'weapon', 'long')).toHaveText('120 coins');
  await expect(page.locator('#shopMsg')).toHaveText('Tap an upgrade or a weapon for your next level.');
  await swatch(page, 'upgrade', 'heart').click();
  await expect(page.locator('#shopBuy')).toHaveText('Buy Extra heart for 30');
  await page.locator('#shopBuy').click();
  await expect(page.locator('#bankN')).toHaveText('470');
});

test('World 2 shop: tags and charges are doubled (heart 60, stars 40, weapon 120, super sword 240), colours are not', async ({
  page,
  site,
}) => {
  await shopWith(page, site, 1000, 30);
  await expect(page.locator('#shopMsg')).toHaveText('Ninja City prices! Tap one for your next level.');
  await expect(tag(page, 'upgrade', 'heart')).toHaveText('60 coins');
  await expect(tag(page, 'upgrade', 'stars')).toHaveText('40 coins');
  await expect(tag(page, 'weapon', 'katana')).toHaveText('120 coins');
  await expect(tag(page, 'weapon', 'long')).toHaveText('240 coins');

  await swatch(page, 'upgrade', 'heart').click();
  await expect(page.locator('#shopBuy')).toHaveText('Buy Extra heart for 60');
  await page.locator('#shopBuy').click();
  await expect(page.locator('#bankN')).toHaveText('940');
  await swatch(page, 'upgrade', 'stars').click();
  await expect(page.locator('#shopBuy')).toHaveText('Buy Star pack for 40');
  await page.locator('#shopBuy').click();
  await expect(page.locator('#bankN')).toHaveText('900');
  await swatch(page, 'weapon', 'katana').click();
  await expect(page.locator('#shopBuy')).toHaveText('Buy Katana for 120');
  await page.locator('#shopBuy').click();
  await expect(page.locator('#bankN')).toHaveText('780');
  // swapping to a super sword: 240 - 120 = 120 more
  await swatch(page, 'weapon', 'long').click();
  await expect(page.locator('#shopBuy')).toHaveText('Swap for the Long Sword for 120');
  await page.locator('#shopBuy').click();
  await expect(page.locator('#bankN')).toHaveText('660');
  // and back to the weapon: 120 coins come back
  await swatch(page, 'weapon', 'katana').click();
  await expect(page.locator('#shopMsg')).toContainText('you get 120 coins back');
  await page.locator('#shopBuy').click();
  await expect(page.locator('#bankN')).toHaveText('780');
  expect(await bank(page)).toBe(780);

  // colours stay 80 and 200
  await page.locator('#tabLook').click();
  await expect(tag(page, 'outfit', 'blue')).toHaveText('80 coins');
  await expect(tag(page, 'outfit', 'gold')).toHaveText('200 coins');
  await swatch(page, 'outfit', 'blue').click();
  await expect(page.locator('#shopBuy')).toHaveText('Buy Blue for 80');
  await page.locator('#shopBuy').click();
  await expect(page.locator('#bankN')).toHaveText('700');
  await swatch(page, 'outfit', 'gold').click();
  await expect(page.locator('#shopBuy')).toHaveText('Buy Gold for 200');
});

test('World 2 shop: "You need N more coins" uses the doubled price, and the message is only in World 2', async ({
  page,
  site,
}) => {
  await shopWith(page, site, 100, 30);
  await swatch(page, 'weapon', 'katana').click();
  await expect(page.locator('#shopMsg')).toHaveText('You need 20 more coins for that one. Keep playing!');
  await expect(page.locator('#shopBuy')).toBeHidden();
  await swatch(page, 'weapon', 'long').click();
  await expect(page.locator('#shopMsg')).toHaveText('You need 140 more coins for that one. Keep playing!');
  await swatch(page, 'upgrade', 'heart').click();
  await expect(page.locator('#shopBuy')).toHaveText('Buy Extra heart for 60');
  // the Colours tab keeps its own message
  await page.locator('#tabLook').click();
  await expect(page.locator('#shopMsg')).not.toContainText('Ninja City');
});
