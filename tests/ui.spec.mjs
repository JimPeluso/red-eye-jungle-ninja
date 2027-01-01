// Menus, controls, saving and security: the things a player touches, in both browsers (laptop keyboard, iPad touch).
import { networkInterfaces } from 'node:os';
import { test, expect, openGame, tick, tapKey, mode, gameURL, finishBoss, reopen, serveGame } from './helpers.mjs';

const p = page => page.evaluate(() => JSON.parse(JSON.stringify(__t.p)));
const play = async (page, level = 0) => {
  await page.evaluate(i => {
    __t.startLevel(i);
    __t.p.inv = 1e6;
  }, level);
  await tick(page, 150); // the level banner goes away
};

test.describe('keyboard', () => {
  for (const [codes, check] of [
    [['ArrowRight', 'KeyD'], (a, b) => b.x > a.x + 20],
    [['ArrowLeft', 'KeyA'], (a, b) => b.x < a.x - 20],
    [['Space', 'ArrowUp', 'KeyW'], (a, b) => b.y < a.y - 20],
    [['ArrowDown', 'KeyS'], (a, b) => b.crouch],
    [['KeyZ', 'KeyJ'], (a, b) => b.sw > 0 || b.swcd > 0],
    [['KeyX', 'KeyK'], (a, b) => b.ammo === a.ammo - 1],
  ])
    for (const code of codes)
      test(`${code} works`, async ({ page }) => {
        await openGame(page);
        await play(page);
        await page.evaluate(() => __t.respawnAt(1500, 460));
        await tick(page, 5);
        const before = await p(page);
        await page.keyboard.down(code);
        await tick(page, 10);
        const after = await p(page);
        await page.keyboard.up(code);
        expect(check(before, after)).toBe(true);
      });

  for (const [code, used] of [
    ['KeyC', 'Thunder Strike'],
    ['KeyL', 'Thunder Strike'],
    ['KeyV', 'Shadow Clones'],
  ])
    test(`${code} uses ${used} when the meter is full`, async ({ page }) => {
      await openGame(page);
      await play(page);
      await page.evaluate(() => (__t.p.sp = 100));
      await tapKey(page, code, 2);
      expect((await p(page)).sp).toBe(0);
    });

  // On a Mac the browser never sends the keyup of a key let go while Cmd is down, so the test leaves it out.
  test('an arrow let go while Cmd is down stops Red Eye, and one still held keeps him running', async ({ page }) => {
    await openGame(page);
    await play(page);
    const send = (type, code, more = {}) =>
      page.evaluate(
        ([t, c, m]) => dispatchEvent(new KeyboardEvent(t, { code: c, key: c, cancelable: true, ...m })),
        [type, code, more],
      );
    const bumpCmd = async () => {
      await send('keydown', 'MetaLeft', { key: 'Meta' });
      await send('keyup', 'MetaLeft', { key: 'Meta' });
    };
    const ran = async () => {
      const before = await p(page);
      await tick(page, 20);
      return (await p(page)).x - before.x;
    };
    await send('keydown', 'ArrowRight');
    expect(await ran(), 'he runs').toBeGreaterThan(20);
    await bumpCmd();
    await tick(page, 20); // he slides to a stop
    expect(await ran(), 'the arrow was let go under Cmd').toBe(0);

    await send('keydown', 'ArrowRight');
    await bumpCmd();
    await send('keydown', 'ArrowRight', { repeat: true });
    expect(await ran(), 'the arrow is still held').toBeGreaterThan(20);
    await send('keyup', 'ArrowRight');
    await tick(page, 20);
    expect(await ran(), 'and let go').toBe(0);
  });

  test('P and Escape pause and resume; Enter and Space work the menus', async ({ page }) => {
    await openGame(page);
    await page.keyboard.press('Enter');
    expect(await mode(page)).toBe('play');
    for (const code of ['KeyP', 'Escape']) {
      await page.keyboard.press(code);
      expect(await mode(page)).toBe('paused');
      await expect(page.locator('#paused')).toBeVisible();
      await page.keyboard.press(code);
      expect(await mode(page)).toBe('play');
    }
    await page.keyboard.press('KeyP');
    await page.keyboard.press('Space');
    expect(await mode(page), 'Space resumes from the pause screen').toBe('play');
  });
});

test.describe('touch buttons (iPad)', () => {
  test.beforeEach(({}, testInfo) => test.skip(!testInfo.project.use.hasTouch, 'touch screens only'));

  // Holds (down) or lets go of (up) an on-screen button, like a finger would. id = which finger.
  const finger = async (page, selector, type, id = 1) => {
    const box = await page.locator(selector).boundingBox();
    await page.locator(selector).dispatchEvent(`pointer${type}`, {
      pointerId: id,
      pointerType: 'touch',
      isPrimary: id === 1,
      clientX: box.x + box.width / 2,
      clientY: box.y + box.height / 2,
    });
  };
  const start = async page => {
    await openGame(page);
    // Real taps, by position (locator.tap() waits for animation frames, which the paused clock never sends).
    await page.touchscreen.tap(8, 760); // the first touch (an empty corner) shows the touch buttons
    const play = await page.locator('#goT').boundingBox();
    await page.touchscreen.tap(play.x + play.width / 2, play.y + play.height / 2);
    await tick(page, 150);
    await page.evaluate(() => {
      __t.respawnAt(1500, 460);
      __t.p.inv = 1e6;
    });
    await tick(page, 5);
    await expect(page.locator('#padL')).toBeVisible();
    await expect(page.locator('#padR')).toBeVisible();
  };

  test('Right and Left run, and sliding a thumb from Left to Right switches direction', async ({ page }) => {
    await start(page);
    const x0 = (await p(page)).x;
    await finger(page, '#padL [data-k=R]', 'down');
    await tick(page, 20);
    expect((await p(page)).x).toBeGreaterThan(x0 + 20);
    await finger(page, '#padL [data-k=R]', 'up');
    await finger(page, '#padL [data-k=L]', 'down', 2);
    await tick(page, 20);
    expect((await p(page)).vx, 'running left').toBeLessThan(-2);
    await finger(page, '#padL [data-k=R]', 'move', 2); // slide the same thumb onto Right
    await tick(page, 20);
    expect((await p(page)).vx, 'now running right').toBeGreaterThan(2);
    await finger(page, '#padL [data-k=R]', 'up', 2);
    await tick(page, 20);
    expect(Math.abs((await p(page)).vx), 'stops when the thumb lifts').toBeLessThan(0.5);
  });

  test('Sneak, Jump, Sword and Star', async ({ page }) => {
    await start(page);
    await finger(page, '#padL [data-k=D]', 'down');
    await tick(page, 3);
    expect((await p(page)).crouch).toBe(true);
    await finger(page, '#padL [data-k=D]', 'up');
    await tick(page, 3);
    const y0 = (await p(page)).y;
    await finger(page, '#bJ', 'down');
    await tick(page, 8);
    expect((await p(page)).y).toBeLessThan(y0 - 30);
    await finger(page, '#bJ', 'up');
    await tick(page, 60);
    await finger(page, '#bS', 'down');
    await tick(page, 2);
    expect((await p(page)).sw).toBeGreaterThan(0);
    await finger(page, '#bS', 'up');
    const ammo = (await p(page)).ammo;
    await finger(page, '#bT', 'down');
    await tick(page, 2);
    await finger(page, '#bT', 'up');
    expect((await p(page)).ammo).toBe(ammo - 1);
  });

  test('Super and Clones light up when the meter is full, and work', async ({ page }) => {
    await start(page);
    await expect(page.locator('#bU')).not.toHaveClass(/ready/);
    await page.evaluate(() => (__t.p.sp = 100));
    await tick(page, 1);
    await expect(page.locator('#bU')).toHaveClass(/ready/);
    await expect(page.locator('#bV')).toHaveClass(/ready/);
    await finger(page, '#bV', 'down');
    await tick(page, 2);
    await finger(page, '#bV', 'up');
    expect((await p(page)).sp, 'Shadow Clones used the meter').toBe(0);
  });

  test('switching apps lets go of every button', async ({ page }) => {
    await start(page);
    await finger(page, '#padL [data-k=R]', 'down');
    await tick(page, 5);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(await mode(page)).toBe('paused');
    expect(await page.evaluate(() => Object.values(__t.tch).some(Boolean)), 'no button still held').toBe(false);
  });

  // A finger at an exact screen spot (x, y) on a pad: down, move or up.
  const touchAt = (page, pad, type, x, y, id = 1) =>
    page.locator(pad).dispatchEvent(`pointer${type}`, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y });
  const centreOf = async (page, selector) => {
    const b = await page.locator(selector).boundingBox();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };

  test('sliding a thumb along the arrows never sneaks, and one thumb can sneak-walk', async ({ page }) => {
    await start(page);
    const L = await centreOf(page, '#padL [data-k=L]');
    const R = await centreOf(page, '#padL [data-k=R]');
    const D = await centreOf(page, '#padL [data-k=D]');
    await touchAt(page, '#padL', 'down', L.x, L.y);
    for (let i = 0; i <= 20; i++) {
      await touchAt(page, '#padL', 'move', L.x + ((R.x - L.x) * i) / 20, L.y);
      expect(await page.evaluate(() => __t.tch.D), `no sneaking at step ${i} of the slide`).toBe(0);
    }
    expect(await page.evaluate(() => __t.tch.R)).toBe(1);
    await touchAt(page, '#padL', 'up', R.x, R.y);
    // thumb between Sneak and Right, in the tall grass of Level 1: crouched, moving right, hidden
    await page.evaluate(() => __t.respawnAt(1650, 460));
    await tick(page, 3);
    const x0 = (await p(page)).x;
    await touchAt(page, '#padL', 'down', R.x, D.y);
    await tick(page, 30);
    const after = await p(page);
    expect([after.crouch, after.hidden, after.x > x0 + 30]).toEqual([true, true, true]);
    await touchAt(page, '#padL', 'up', R.x, D.y);
  });

  test('every spot in the right-hand area presses a button (no dead spots)', async ({ page }) => {
    await start(page);
    // The same pointer events a finger sends, every 8px across the pad, sent from inside the page in one go.
    const dead = await page.evaluate(() => {
      const pad = document.getElementById('padR');
      const box = pad.getBoundingClientRect();
      const send = (type, x, y) =>
        pad.dispatchEvent(
          new PointerEvent(`pointer${type}`, {
            pointerId: 9,
            pointerType: 'touch',
            clientX: x,
            clientY: y,
            bubbles: true,
          }),
        );
      const out = [];
      for (let x = box.left + 2; x < box.right; x += 8)
        for (let y = box.top + 2; y < box.bottom; y += 8) {
          send('down', x, y);
          if (!'JSTUV'.split('').some(k => __t.tch[k])) out.push(`${x | 0},${y | 0}`);
          send('up', x, y);
        }
      return out;
    });
    expect(dead).toEqual([]);
  });

  test('rolling a thumb from Sword onto Jump jumps, and between them does both', async ({ page }) => {
    await start(page);
    const S = await centreOf(page, '#bS');
    const J = await centreOf(page, '#bJ');
    await touchAt(page, '#padR', 'down', S.x, S.y);
    await tick(page, 1);
    for (let i = 1; i <= 6; i++) await touchAt(page, '#padR', 'move', S.x + ((J.x - S.x) * i) / 6, S.y);
    await tick(page, 3);
    expect((await p(page)).vy, 'jumping after the roll').toBeLessThan(0);
    await touchAt(page, '#padR', 'up', J.x, J.y);
    await tick(page, 60);
    await touchAt(page, '#padR', 'down', (S.x + J.x) / 2, (S.y + J.y) / 2);
    await tick(page, 3);
    const both = await p(page);
    expect([both.sw > 0, both.vy < 0], 'sword swing and jump together').toEqual([true, true]);
    await touchAt(page, '#padR', 'up', J.x, J.y);
  });

  test('on touch, a jump pressed a little late after running off an edge still works (not on the keyboard)', async ({
    page,
  }) => {
    await start(page);
    // Level 1's first gap starts at x=900. Run off it, wait 8 frames, then press Jump.
    const lateJump = async touch => {
      await page.evaluate(() => {
        __t.respawnAt(700, 460);
        __t.p.inv = 1e6;
      });
      await tick(page, 3);
      if (touch) await finger(page, '#padL [data-k=R]', 'down');
      else await page.keyboard.down('ArrowRight');
      await page.evaluate(() => {
        for (let i = 0; i < 300 && __t.p.on; i++) __t.step();
      });
      await tick(page, 7);
      if (touch) await finger(page, '#bJ', 'down', 2);
      else await page.keyboard.down('Space');
      await tick(page, 2);
      const jumped = (await p(page)).vy < 0;
      if (touch) {
        await finger(page, '#bJ', 'up', 2);
        await finger(page, '#padL [data-k=R]', 'up');
      } else {
        await page.keyboard.up('Space');
        await page.keyboard.up('ArrowRight');
      }
      return jumped;
    };
    expect(await lateJump(true), 'touch').toBe(true);
    expect(await lateJump(false), 'keyboard keeps its tighter timing').toBe(false);
  });

  test('touch buttons only show while playing, and stay clear of the bottom edge', async ({ page }) => {
    await openGame(page);
    await page.touchscreen.tap(8, 760);
    await expect(page.locator('#padL')).toBeHidden();
    await page.evaluate(() => __t.startLevel(0));
    await expect(page.locator('#padL')).toBeVisible();
    const lowest = await page.evaluate(() =>
      Math.max(...[...document.querySelectorAll('.pad .b')].map(b => b.getBoundingClientRect().bottom)),
    );
    expect(page.viewportSize().height - lowest).toBeGreaterThanOrEqual(24);
  });
});

test.describe('game controller', () => {
  // A pretend Bluetooth controller (standard mapping), so the Gamepad API code can be tested without one.
  const usePad = page =>
    page.addInitScript(() => {
      const pad = {
        id: 'Test controller (STANDARD GAMEPAD)',
        index: 0,
        connected: true,
        mapping: 'standard',
        timestamp: 0,
        axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
      };
      window.__pad = pad;
      Object.defineProperty(navigator, 'getGamepads', { value: () => [pad, null, null, null], configurable: true });
    });
  // Sets which buttons are held and where the left stick is, then lets the game read the controller.
  const padInput = (page, held = [], axes = [0, 0]) =>
    page.evaluate(
      ({ held, axes }) => {
        window.__pad.buttons.forEach((b, i) => (b.pressed = held.includes(i)));
        window.__pad.axes[0] = axes[0];
        window.__pad.axes[1] = axes[1];
        __t.pollPad();
      },
      { held, axes },
    );
  const A = 0,
    B = 1,
    X = 2,
    Y = 3,
    RB = 5,
    START = 9,
    DOWN = 13;

  test('A starts the game, Start pauses and resumes', async ({ page }) => {
    await usePad(page);
    await openGame(page);
    await padInput(page, [A]);
    await padInput(page);
    expect(await page.evaluate(() => [__t.mode, __t.li])).toEqual(['play', 0]);
    await padInput(page, [START]);
    await padInput(page);
    expect(await mode(page)).toBe('paused');
    await padInput(page, [START]);
    await padInput(page);
    expect(await mode(page)).toBe('play');
  });

  test('stick to run, A jumps, down sneaks, X sword, B star, Y Thunder Strike, RB Shadow Clones', async ({ page }) => {
    await usePad(page);
    await openGame(page);
    await play(page);
    await page.evaluate(() => __t.respawnAt(1500, 460));
    await tick(page, 3);
    const x0 = (await p(page)).x;
    await padInput(page, [], [1, 0]);
    await tick(page, 15);
    expect((await p(page)).x, 'stick right runs right').toBeGreaterThan(x0 + 30);
    await padInput(page, [A], [1, 0]);
    await tick(page, 4);
    expect((await p(page)).vy, 'A jumps').toBeLessThan(0);
    await padInput(page);
    await tick(page, 60);
    await padInput(page, [DOWN]);
    await tick(page, 2);
    expect((await p(page)).crouch, 'd-pad down sneaks').toBe(true);
    await padInput(page, [X]);
    await tick(page, 2);
    expect((await p(page)).sw, 'X swings the sword').toBeGreaterThan(0);
    const ammo = (await p(page)).ammo;
    await padInput(page, [B]);
    await tick(page, 2);
    expect((await p(page)).ammo, 'B throws a star').toBe(ammo - 1);
    await page.evaluate(() => (__t.p.sp = 100));
    await padInput(page, [Y]);
    await tick(page, 2);
    expect((await p(page)).sp, 'Y uses Thunder Strike').toBe(0);
    await page.evaluate(() => (__t.p.sp = 100));
    await padInput(page, [RB]);
    await tick(page, 2);
    expect((await p(page)).sp, 'RB uses Shadow Clones').toBe(0);
    await padInput(page);
  });

  test('using a controller hides the touch buttons', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.use.hasTouch, 'touch screens only');
    await usePad(page);
    await openGame(page);
    await page.touchscreen.tap(8, 760);
    await play(page);
    await expect(page.locator('#padR')).toBeVisible();
    await padInput(page, [X]);
    await expect(page.locator('#padR')).toBeHidden();
  });
});

test('the game pauses when the tab is hidden', async ({ page }) => {
  await openGame(page);
  await play(page);
  await page.keyboard.down('ArrowRight');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(await mode(page)).toBe('paused');
  expect(await page.evaluate(() => __t.key.R), 'the held key is let go').toBe(0);
  await page.keyboard.up('ArrowRight');
});

test.describe('saving', () => {
  test('sound on/off is remembered after a reload', async ({ page, site }) => {
    await openGame(page, { url: site });
    await expect(page.locator('#sOn')).toBeVisible();
    await page.locator('#snd').click();
    await expect(page.locator('#sOff')).toBeVisible();
    await expect(page.locator('#sOn')).toBeHidden();
    await expect(page.locator('#snd')).toHaveAttribute('aria-pressed', 'true');
    page = await reopen(page); // the game opened again, in a new tab
    await expect(page.locator('#sOff')).toBeVisible();
    await expect(page.locator('#sOn')).toBeHidden();
  });

  test('beating a level unlocks the next one, and that survives a reload', async ({ page, site }) => {
    await openGame(page, { url: site });
    await expect(page.locator('.chip:not([disabled])')).toHaveCount(1);
    await page.evaluate(() => {
      __t.startLevel(0);
      __t.startBoss(__t.LEVELS[0].boss);
    });
    await tick(page, 130);
    await page.evaluate(() => {
      __t.B.hp = 1;
      __t.bossHit(2);
    });
    await finishBoss(page);
    expect(await mode(page)).toBe('win');
    await page.locator('#goW2').click(); // play this level again
    await page.keyboard.press('Escape');
    await page.locator('#goQ').click(); // quit to title
    await expect(page.locator('.chip:not([disabled])')).toHaveCount(2);
    page = await reopen(page); // the game opened again, in a new tab
    await expect(page.locator('.chip:not([disabled])')).toHaveCount(2);
    await page.locator('.chip[data-i="1"]').click();
    expect(await page.evaluate(() => [__t.li, __t.mode])).toEqual([1, 'play']);
  });

  for (const [saved, open] of [
    ['abc', 1],
    ['-5', 1],
    ['3.7', 4],
    ['999', 40], // clamped to the last level that exists
    ['<img src=x onerror=alert(1)>', 1],
  ])
    test(`a tampered save ("${saved}") can't break anything`, async ({ page }) => {
      await page.addInitScript(v => localStorage.setItem('redeye-unlock', v), saved);
      await openGame(page);
      await expect(page.locator('.chip:not([disabled])')).toHaveCount(open);
    });
});

test.describe('game over', () => {
  test('"Try again" in a level goes back to the last checkpoint with full hearts', async ({ page }) => {
    await openGame(page);
    await play(page);
    await page.evaluate(() => {
      const p = __t.p;
      p.cp = { x: 2120, y: 460 };
      p.hearts = 1;
      p.inv = 0;
      __t.spits.push({ x: p.x + 17 + 40, y: p.y + 28, vx: -4, life: 200 });
    });
    for (let t = 0; t < 20 && (await mode(page)) === 'play'; t++) await tick(page, 10);
    expect(await mode(page)).toBe('over');
    await page.locator('#goO').click();
    const after = await p(page);
    expect([await mode(page), after.hearts, Math.round(after.x)]).toEqual(['play', 6, 2120]);
  });

  test('"Try again" in a boss fight restarts the fight', async ({ page }) => {
    await openGame(page);
    await page.evaluate(() => {
      __t.startLevel(0);
      __t.startBoss(__t.LEVELS[0].boss);
    });
    await tick(page, 130);
    await page.evaluate(() => {
      __t.B.hp = 5;
      const p = __t.p;
      p.hearts = 1;
      p.inv = 0;
      __t.spits.push({ x: p.x + 17 + 40, y: p.y + 28, vx: -4, life: 200 });
    });
    for (let t = 0; t < 20 && (await mode(page)) === 'play'; t++) await tick(page, 10);
    expect(await mode(page)).toBe('over');
    await page.locator('#goO').click();
    expect(await page.evaluate(() => [__t.mode, __t.B.hp === __t.B.max, __t.p.hearts])).toEqual(['play', true, 6]);
  });
});

test('the level chips and the title match the number of levels', async ({ page }) => {
  await openGame(page);
  const n = await page.evaluate(() => __t.LEVELS.length);
  await expect(page.locator('.chip')).toHaveCount(40); // 30 in World 1, 10 in World 2
  await expect(page.locator('.chip:not(.soon)')).toHaveCount(n); // a level not built yet would show a '?'
  const numbers = await page.locator('.chip').allTextContents();
  expect(numbers, 'every button has its number').toEqual(Array.from({ length: 40 }, (_, i) => String(i + 1)));
  await expect(page.locator('#title .lvl')).toContainText('40 levels');
});

test('the title has World 1 and World 2 tabs; World 2 is locked until Level 30 is beaten', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('#chips')).toBeVisible();
  await expect(page.locator('#chips2')).toBeHidden();
  await expect(page.locator('.wtab[data-w="1"]')).toHaveClass(/locked/);
  await expect(page.locator('#wnote'), 'World 1 shows no note').toBeHidden();
  await page.locator('.wtab[data-w="1"]').click();
  await expect(page.locator('#wnote'), 'the locked tab says how to open it').toBeVisible();
  await expect(page.locator('#wnote')).toHaveText('Beat the Dragon Cobra to open World 2!');
  // the padlock is a closed lock: a body and a shackle, both drawn
  const lock = await page.locator('.wtab[data-w="1"]').evaluate(el => {
    const g = pseudo => getComputedStyle(el, pseudo);
    return [g('::before').content !== 'none', g('::after').content !== 'none', g('::after').borderBottomWidth];
  });
  expect(lock.slice(0, 2), 'a padlock is drawn').toEqual([true, true]);
  expect(lock[2], 'the shackle is an arch closed into the body (no bottom border)').toBe('0px');
  await expect(page.locator('#chips2')).toBeVisible();
  await expect(page.locator('#chips')).toBeHidden();
  await expect(page.locator('#chips2 .chip:not([disabled])'), 'nothing in World 2 opens yet').toHaveCount(0);
  await expect(page.locator('#chips2 .chip[data-i="30"]')).toHaveText('31');
  await expect(page.locator('#chips2 .chip[data-i="35"]')).toHaveText('36');
  await expect(page.locator('#chips2 .chip[data-i="39"]'), 'Shapeshifter is Level 40').toHaveText('40');
  await page.locator('.wtab[data-w="0"]').click();
  await expect(page.locator('#chips')).toBeVisible();
  await expect(page.locator('#wnote')).toBeHidden();
});

test('with Level 30 beaten, the title opens on World 2 and Level 31 can be played', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('redeye-unlock', '30'));
  await openGame(page);
  await expect(page.locator('.wtab[data-w="1"]')).not.toHaveClass(/locked/);
  await expect(page.locator('#wnote'), 'open: no note').toBeHidden();
  await expect(page.locator('#chips2')).toBeVisible();
  await expect(page.locator('#chips2 .chip:not([disabled])')).toHaveCount(1);
  await page.locator('#chips2 .chip[data-i="30"]').click();
  expect(await page.evaluate(() => [__t.mode, __t.li])).toEqual(['play', 30]);
  await expect(page.locator('#chips2 .chip[data-i="35"]')).toBeDisabled();
});

test('the HUD shows hearts, coins and stars', async ({ page }) => {
  await openGame(page);
  await play(page);
  await page.evaluate(() => Object.assign(__t.p, { hearts: 3, coins: 42, ammo: 2 }));
  await tick(page, 1);
  await expect(page.locator('#hc')).toHaveText('42');
  await expect(page.locator('#ha')).toHaveText('2');
  await expect(page.locator('#hearts svg:not(.off)')).toHaveCount(3);
});

test.describe('boss fights', () => {
  for (const [level, ends] of [
    [10, 'win'],
    [23, 'win'],
    [30, 'win'], // the Dragon Cobra leaves an egg, then the World 1 beaten screen
    [40, 'champ'],
  ]) {
    test(`Level ${level}: a spit still in the air when the boss is beaten can't cause Game Over`, async ({ page }) => {
      await openGame(page);
      await page.evaluate(i => {
        __t.startLevel(i);
        __t.startBoss(__t.LEVELS[i].boss);
      }, level - 1);
      await tick(page, 130); // the boss finishes its entrance
      await page.evaluate(() => {
        const p = __t.p;
        p.hearts = 1;
        p.inv = 0;
        __t.spits.push({ x: p.x + 17 + 60, y: p.y + 28, vx: -4, life: 200 }); // venom flying straight at Red Eye
        __t.B.hp = 1;
        __t.bossHit(2); // the winning hit
      });
      for (let t = 0; t < 100 && (await mode(page)) === 'play'; t++) await tick(page, 10); // the big finish (and the egg)
      expect(await mode(page)).toBe(ends);
    });
  }
});

test.describe('security', () => {
  test('the page only loads its own files and breaks no Content-Security-Policy rule', async ({ page }) => {
    const elsewhere = [];
    page.on('request', r => {
      if (!r.url().startsWith('file://') && !r.url().startsWith('data:')) elsewhere.push(r.url());
    });
    await page.addInitScript(() => {
      window.__csp = [];
      document.addEventListener('securitypolicyviolation', e =>
        window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`),
      );
    });
    await openGame(page);
    // the shop colours its buttons from JS (allowed), never with inline style attributes (blocked); both its tabs
    await page.locator('#goS').click();
    await page.locator('.swatch[data-kind="weapon"][data-id="spear"]').click();
    await page.locator('#tabLook').click();
    await page.locator('.swatch[data-kind="outfit"][data-id="gold"]').click();
    await page.locator('#shopBack').click();
    await page.locator('#goT').click();
    await page.keyboard.down('ArrowRight');
    for (let i = 0; i < 10; i++) await tapKey(page, i % 2 ? 'Space' : 'KeyZ', 10);
    await page.keyboard.up('ArrowRight');
    await page.evaluate(() => __t.startBoss(__t.LEVELS[0].boss));
    await tick(page, 200);
    expect(elsewhere, 'requests to other websites').toEqual([]);
    expect(await page.evaluate(() => window.__csp), 'CSP violations').toEqual([]);
    expect(await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content')).toContain(
      "default-src 'none'",
    );
  });

  test('the ?test hook exists on this computer but not on any other address', async ({ page }) => {
    const server = await serveGame();
    const port = server.address().port;
    const lan = Object.values(networkInterfaces())
      .flat()
      .find(i => i.family === 'IPv4' && !i.internal)?.address;
    try {
      await page.goto(`${gameURL}?test`);
      expect(await page.evaluate(() => !!window.__t), 'file://').toBe(true);
      await page.goto(`http://127.0.0.1:${port}/index.html?test`);
      expect(await page.evaluate(() => !!window.__t), 'localhost').toBe(true);
      test.skip(!lan, 'no network address to test with');
      await page.goto(`http://${lan}:${port}/index.html?test`);
      await page.waitForFunction(() => document.readyState === 'complete');
      expect(await page.evaluate(() => typeof window.__t), `http://${lan} (like the live site)`).toBe('undefined');
      expect(await page.evaluate(() => typeof window.step), 'the game itself still runs there').toBe('function');
    } finally {
      server.close();
    }
  });
});

test('the try-it helpers on this computer: ?mad=15 starts Dusk one hit from mad, ?fps adds the frame rate', async ({
  page,
}) => {
  await openGame(page, { query: '?test&mad=15&fps' });
  await page.locator('#goT').click();
  await tick(page, 2);
  expect(
    await page.evaluate(() => [__t.mode, __t.li, __t.B.cfg.name, __t.B.hp === Math.floor(__t.B.max / 2) + 1]),
  ).toEqual(['play', 14, 'Dusk', true]);
  await expect(page.locator('.fps')).toHaveCount(1);
});

test('the try-it helper ?coins=600 fills the piggy bank, to try the shop', async ({ page }) => {
  await openGame(page, { query: '?test&coins=600' });
  await expect(page.locator('#bankInfo')).toHaveText('600 coins');
  expect(await page.evaluate(() => [__t.bank, localStorage.getItem('redeye-bank')])).toEqual([600, '600']);
  await page.locator('#goS').click();
  await page.locator('#shopWeapons .swatch').first().click();
  await page.locator('#shopBuy').click();
  expect(await page.evaluate(() => [__t.bank, __t.kit.weapon])).toEqual([540, 'katana']);
});

test('the try-it helper ?unlock opens every level, to try the last ones', async ({ page }) => {
  await openGame(page, { query: '?test&unlock' });
  await expect(page.locator('.chip:not([disabled])')).toHaveCount(40);
  await page.locator('.wtab[data-w="1"]').click();
  await page.locator('.chip[data-i="39"]').click();
  expect(await page.evaluate(() => [__t.mode, __t.li])).toEqual(['play', 39]);
});

test("an error in one frame doesn't freeze the game", async ({ page, pageErrors }) => {
  await openGame(page, { paused: false });
  await page.evaluate(() => __t.startLevel(0));
  await page.evaluate(() => {
    const real = window.render;
    window.render = () => {
      window.render = real;
      throw new Error('one bad frame');
    };
  });
  await expect.poll(() => pageErrors.length).toBe(1);
  const before = await page.evaluate(() => __t.LT);
  await expect
    .poll(() => page.evaluate(() => __t.LT), { message: 'the game goes on', timeout: 30_000 }) // WebKit is slow under load
    .toBeGreaterThan(before + 10);
  const [error, ...others] = pageErrors.splice(0); // expected, so it doesn't fail the test
  expect(error).toContain('one bad frame');
  expect(others).toEqual([]);
});
