// Mad moves (js/mad.js): each boss's extra attack once it's mad (half health).
// Moss (Vine Grab) gets the detailed tests; then every boss with a mad move gets the same checks, from the table at
// the bottom: the banner, the warning, standing still gets hit, a real dodge (tests/dodges.mjs), and no free hit
// afterwards (Dad's rule: the boss goes straight back to its place and can't be hit until its next attack).
import { test, expect, openGame, tick, shot } from './helpers.mjs';
import { DODGES } from './dodges.mjs';

/** Starts the fight with Moss (Level 1's boss) and lets the entrance finish. */
async function fightMoss(page) {
  await openGame(page);
  await page.evaluate(() => {
    __t.startLevel(0);
    __t.startBoss(0);
  });
  await tick(page, 130);
  await page.evaluate(() => (__t.p.inv = 0));
}
/** Brings Moss to half health with one hit: Moss gets mad. */
const makeMad = page =>
  page.evaluate(() => {
    __t.B.hp = Math.floor(__t.B.max / 2) + 1;
    __t.bossHit(1);
  });
/** Makes Moss pick its next attack now and returns which one it picked. */
const nextAttack = page =>
  page.evaluate(() => {
    __t.zones.length = 0;
    Object.assign(__t.B, { st: 'idle', t: 1 });
    __t.step();
    return __t.B.st;
  });
/** After a dodge (or a hit): waits for the mad move to end, then until the boss's next attack holds Red Eye right
    in front of its head with the sword mid-swing every frame. Returns [the boss's states in that time, its health
    before, its health after, the attack that came next]. */
const noFreeHit = page =>
  page.evaluate(() => {
    const t = __t;
    for (let i = 0; i < 600 && t.B.st === 'mad'; i++) t.step();
    const seen = [],
      hp = t.B.hp;
    for (let i = 0; i < 400 && (t.B.st === 'recover' || t.B.st === 'idle'); i++) {
      if (seen.at(-1) !== t.B.st) seen.push(t.B.st);
      t.respawnAt(t.B.hx - 80, t.B.hy + 40); // his body and sword right on the head
      t.p.inv = 1e6;
      t.p.face = 1;
      t.p.sw = 8; // mid-swing
      t.step();
    }
    return [seen, hp, t.B.hp, t.B.st];
  });

test('Moss gets mad at half health: the banner names Vine Grab, and it comes straight away', async ({ page }) => {
  await fightMoss(page);
  await makeMad(page);
  await tick(page, 1);
  await expect(page.locator('#bnS')).toHaveText('Moss is mad!');
  await expect(page.locator('#bnB')).toHaveText('Vine Grab!');
  expect(await nextAttack(page)).toBe('mad');
  expect(await page.evaluate(() => __t.zones.map(z => z.kind))).toEqual(['vines', 'vines']);
});

test('Vine Grab only once Moss is mad, then every 3rd attack', async ({ page }) => {
  await fightMoss(page);
  const calm = [];
  for (let i = 0; i < 12; i++) calm.push(await nextAttack(page));
  expect(calm).not.toContain('mad');
  await makeMad(page);
  const mad = [];
  for (let i = 0; i < 7; i++) mad.push((await nextAttack(page)) === 'mad');
  expect(mad).toEqual([true, false, false, true, false, false, true]);
});

test('standing still on the leaves gets hit, but only after at least 0.75 s of warning', async ({ page }, testInfo) => {
  await fightMoss(page);
  await makeMad(page);
  await page.evaluate(() => (__t.p.inv = 0));
  expect(await nextAttack(page)).toBe('mad');
  await tick(page, 20);
  await shot(page, testInfo, 'vine-grab-warning');
  const hitAt = await page.evaluate(() => {
    const hearts = __t.p.hearts;
    for (let f = 21; f < 120; f++) {
      __t.step();
      if (__t.p.hearts < hearts) return f;
    }
    return null;
  });
  await tick(page, 4);
  await shot(page, testInfo, 'vine-grab-vines');
  expect(hitAt, 'the vines hit Red Eye standing on the leaves').not.toBe(null);
  expect(hitAt, 'frames of warning before they could hurt').toBeGreaterThanOrEqual(45);
});

test('stepping off the leaves dodges Vine Grab, then Moss goes straight back to its place: no free hit', async ({
  page,
}) => {
  await fightMoss(page);
  await makeMad(page);
  expect(await nextAttack(page)).toBe('mad');
  const hearts = (await page.evaluate(() => __t.p)).hearts;
  await page.keyboard.down('ArrowLeft');
  await tick(page, 20);
  await page.keyboard.up('ArrowLeft');
  for (let i = 0; i < 12 && (await page.evaluate(() => __t.B.st)) === 'mad'; i++) await tick(page, 10);
  expect(await page.evaluate(() => __t.p.hearts), 'no heart lost').toBe(hearts);
  expect(await page.evaluate(() => __t.B.st), 'not dazed: back to its place').toBe('recover');
  const [seen, before, after, next] = await noFreeHit(page);
  expect(seen, 'back to its place, then a pause before its next attack').toEqual(['recover', 'idle']);
  expect(after, 'the sword does nothing until its next attack').toBe(before);
  expect(next).not.toBe('dazed');
});

test('bosses without a mad move still just get angry', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    __t.startLevel(0);
    __t.startBoss(__t.BOSSES.findIndex(b => !b.mad && !b.duel)); // the first boss without one (Thorn is never used)
  });
  await tick(page, 200);
  await page.evaluate(() => {
    __t.B.hp = Math.floor(__t.B.max / 2) + 1;
    __t.bossHit(1);
  });
  await tick(page, 1);
  await expect(page.locator('#banner')).toBeHidden();
  const picks = [];
  for (let i = 0; i < 9; i++) picks.push(await nextAttack(page));
  expect(picks).not.toContain('mad');
});

/** Starts a boss fight (level n, 1-based), makes the boss mad and starts its mad move. Returns the move's name. */
async function madBoss(page, n) {
  await openGame(page);
  await page.evaluate(n => {
    __t.startLevel(n - 1);
    __t.startBoss(__t.LEVELS[n - 1].boss);
  }, n);
  await tick(page, 130);
  await page.evaluate(() => (__t.p.inv = 0));
  await makeMad(page);
  await tick(page, 1);
  const name = await page.locator('#bnB').textContent();
  expect(await nextAttack(page)).toBe('mad');
  return name;
}

// Every boss with a mad move, in level order, and the dodge a player would use (tests/dodges.mjs): walk to safe
// ground, a log, duck, or jump it. A jump's `at` is the middle of the distances a standing jump clears it from:
// Mud Wave 20-72px, Fire Wall 24-68px, Spike Ball 26-88px (there and back), Twister 26-72px, Rex Stomp 24-128px,
// Thunder Clap 32-152px, Shadow Snakes 8-86px. Runners set off just in front of the boss, so their jumps start
// further back (x 300).
const MOVES = [
  [1, 'Moss', 'Vine Grab!', 'walk'],
  [2, 'Thunder', 'Lightning Call!', 'walk'],
  [3, 'Tide', 'Tidal Wave!', 'log'],
  [4, 'Ember', 'Fire Rain!', 'walk'],
  [5, 'Shadow', 'Cave-in!', 'walk'],
  [6, 'Venom', 'Poison Fog!', 'duck'],
  [7, 'Magma', 'Lava Geysers!', 'walk'],
  [8, 'Bog', 'Mud Wave!', 'jump', { at: 46, times: 1 }],
  [9, 'Storm', 'Twister!', 'jump', { at: 48, times: 1, x: 300 }],
  [10, 'Master Fang', 'Fang Slash!', 'duck'],
  [11, 'Rex', 'Rex Stomp!', 'jump', { at: 76, times: 3, x: 300 }],
  [12, 'Dune', 'Sandstorm!', 'duck'],
  [13, 'Crystal', 'Crystal Rain!', 'walk'],
  [14, 'Bolt', 'Thunder Clap!', 'jump', { at: 92, times: 2, x: 300 }],
  [15, 'Dusk', 'Nightfall!', 'walk'],
  [16, 'Splash', 'Geysers!', 'walk'],
  [17, 'Spore', 'Mushroom Pop!', 'walk'],
  [18, 'Nightshade', 'Shadow Snakes!', 'jump', { at: 46, times: 3, x: 300 }],
  [19, 'Goldscale', 'Coin Storm!', 'walk'],
  [20, 'Inferno', 'Fire Wall!', 'jump', { at: 46, times: 1 }],
  [21, 'Cyclone', 'Lightning Clouds!', 'walk'],
  [22, 'Toxic', 'Poison Gas!', 'duck'],
  [23, 'Spike King', 'Spike Ball!', 'jump', { at: 57, times: 2 }],
];

test('every mad move has a name, a tip, a part, a look and a sound, and is in the table below', async ({ page }) => {
  await openGame(page);
  const { problems, mad } = await page.evaluate(() => {
    const t = __t,
      problems = [],
      mad = [];
    t.LEVELS.forEach((L, i) => {
      const b = t.BOSSES[L.boss];
      if (!b.mad) return;
      mad.push([i + 1, b.name, t.MAD[b.mad]?.name]);
      const m = t.MAD[b.mad],
        part = m && t.PARTS[m.part];
      if (!m) return problems.push(`${b.name}: no move called "${b.mad}"`);
      if (!m.name || !m.tip) problems.push(`${b.name}: no name or tip`);
      if (!part) problems.push(`${b.name}: no part called "${m.part}"`);
      if (!t.LOOKS[m.look]) problems.push(`${b.name}: no look called "${m.look}"`);
      const sound = m.sound || part?.def.sound;
      if (typeof t.sfx[sound] !== 'function') problems.push(`${b.name}: no sound called "${sound}"`);
    });
    return { problems, mad };
  });
  expect(problems).toEqual([]);
  expect(mad, 'every boss with a mad move gets the fair-play tests').toEqual(MOVES.map(m => m.slice(0, 3)));
});

for (const [n, boss, move, how, opts] of MOVES)
  test.describe(`Level ${n}: ${boss}'s ${move}`, () => {
    const file = boss.toLowerCase().replace(' ', '-');
    test('standing still gets hit, after at least 0.75 s of warning', async ({ page }, testInfo) => {
      expect(await madBoss(page, n)).toBe(move);
      await expect(page.locator('#bnU'), 'the banner says how to dodge it').not.toBeEmpty();
      await tick(page, 30);
      await shot(page, testInfo, `mad-${file}-warning`);
      const hitAt = await page.evaluate(() => {
        const hearts = __t.p.hearts;
        for (let f = 31; f < 400; f++) {
          __t.step();
          if (__t.p.hearts < hearts) return f;
        }
        return null;
      });
      await shot(page, testInfo, `mad-${file}-hit`);
      expect(hitAt, 'it hit Red Eye standing still').not.toBe(null);
      expect(hitAt, 'frames of warning before it could hurt').toBeGreaterThanOrEqual(45);
    });

    test('a real dodge works, and the boss gets no free hit afterwards', async ({ page }) => {
      await madBoss(page, n);
      const hearts = await page.evaluate(() => __t.p.hearts);
      const dodged = await page.evaluate(DODGES[how], opts);
      expect(dodged, `the dodge (${how}) worked`).toBe(true);
      expect(await page.evaluate(() => __t.p.hearts), 'no heart lost').toBe(hearts);
      const [seen, before, after, next] = await noFreeHit(page);
      expect(seen, 'back to its place, then a pause before its next attack').toEqual(['recover', 'idle']);
      expect(after, 'the sword does nothing until its next attack').toBe(before);
      expect(next).not.toBe('dazed');
    });
  });

// Goldscale's Coin Storm (Level 19): the little coins go into the gold pot, which is paid out only when Goldscale is
// beaten, at most 10 a fight (Dad's rule, so "Try again" and the move coming back can't be used to farm coins).
/** Waits out the Coin Storm going on now with Red Eye safe, then grabs every little coin it left. Returns [how many
    he grabbed, the pot, his coins]. */
const grabStorm = page =>
  page.evaluate(() => {
    const t = __t,
      loose = () => t.coins.filter(c => c.pot && !c.got);
    t.p.inv = 1e6;
    for (let i = 0; i < 300 && (t.zones.length || loose().some(c => !c.landed)); i++) t.step();
    let got = 0;
    for (const c of loose()) {
      t.respawnAt(c.x - 17, 460);
      t.p.inv = 1e6;
      for (let i = 0; i < 2; i++) t.step();
      got += c.got ? 1 : 0;
    }
    return [got, t.B.pot, t.p.coins];
  });
/** Makes Goldscale do the Coin Storm again now, then grabStorm. */
const nextStorm = async page => {
  expect(await page.evaluate(() => (__t.B.madIn = 1))).toBe(1);
  expect(await nextAttack(page)).toBe('mad');
  return grabStorm(page);
};

test('Coin Storm: the coins go into the gold pot, at most 10 a fight, paid out only when Goldscale is beaten', async ({
  page,
}, testInfo) => {
  expect(await madBoss(page, 19)).toBe('Coin Storm!');
  const start = await page.evaluate(() => __t.p.coins),
    drops = await page.evaluate(() => __t.zones.length);
  await tick(page, 1);
  await expect(page.locator('#pot'), 'the pot shows up in the HUD').toBeVisible();
  await expect(page.locator('#hpot')).toHaveText('0/10');
  const [got, pot, coins] = await grabStorm(page);
  await tick(page, 1);
  await shot(page, testInfo, 'coin-storm-pot');
  expect(got, 'each big coin bursts into 2 little ones').toBe(2 * drops);
  expect([pot, coins], 'they went into the pot, not his coins').toEqual([got, start]);
  await expect(page.locator('#hpot')).toHaveText(`${pot}/10`);
  let total = pot;
  for (let i = 0; i < 4; i++) {
    const [more, inPot, mine] = await nextStorm(page);
    total += more;
    expect([inPot, mine], 'into the pot, never more than 10').toEqual([Math.min(10, total), start]);
  }
  expect(total, 'the pot is full').toBe(10);

  // "Try again" (a fresh fight, which is what retry() does in a boss fight): the pot is gone, and nothing was paid
  await page.evaluate(() => __t.startBoss(__t.LEVELS[18].boss));
  await tick(page, 1);
  await expect(page.locator('#pot')).toBeHidden();
  expect(await page.evaluate(() => __t.p.coins)).toBe(start);

  // beating Goldscale pays the pot out
  await tick(page, 130);
  await makeMad(page);
  expect(await nextAttack(page)).toBe('mad');
  const [, paid] = await grabStorm(page);
  await page.evaluate(() => {
    __t.B.hp = 1;
    __t.bossHit(1);
  });
  await tick(page, 1);
  expect(await page.evaluate(() => __t.p.coins), 'the pot is paid out').toBe(start + paid);
  await expect(page.locator('#pot')).toBeHidden();
});

// Dusk's Nightfall (Level 15): the dark, the fireflies and the safe spots.
/** Starts Nightfall again with Red Eye standing at x (feet at y), or moved into the first safe spot as soon as it
    starts, then plays it out with him standing still. Returns [hearts lost, how dark it got each frame]. */
const nightAt = (page, { x = 120, y = 460, spot = false }) =>
  page.evaluate(
    ({ x, y, spot }) => {
      const t = __t;
      t.zones.length = 0;
      t.B.night = null;
      t.respawnAt(x, y);
      for (let i = 0; i < 3; i++) t.step(); // he lands
      Object.assign(t.B, { st: 'idle', t: 1, madIn: 1 });
      t.step();
      if (t.B.st !== 'mad') return [null, []];
      if (spot) t.respawnAt(t.B.night.spots[0] - 17, 460);
      t.p.inv = 0; // respawning makes him invincible for a moment
      const hearts = t.p.hearts,
        dark = [];
      for (let i = 0; i < 400 && t.B.night; i++) {
        dark.push(t.nightDark(t.B.night));
        t.step();
      }
      return [hearts - t.p.hearts, dark];
    },
    { x, y, spot },
  );

test('Nightfall: the dark falls and lifts gently, the fireflies lead away from Red Eye, and only their light is safe', async ({
  page,
}, testInfo) => {
  expect(await madBoss(page, 15)).toBe('Nightfall!');
  const { spots, at } = await page.evaluate(() => ({ spots: __t.B.night.spots, at: __t.p.x + 17 }));
  expect(spots.length, 'two safe spots').toBe(2);
  for (const x of spots) expect(Math.abs(x - at), 'not where Red Eye stands').toBeGreaterThanOrEqual(150);
  await tick(page, 60);
  await shot(page, testInfo, 'nightfall-fireflies');

  // standing in the fireflies' light all the way through: safe, and the dark never changes in a flash
  const [lost, dark] = await nightAt(page, { spot: true });
  expect(lost, 'safe in the light').toBe(0);
  expect(Math.max(...dark), 'it gets dark').toBeGreaterThan(0.99);
  const jumps = dark.slice(1).map((d, i) => Math.abs(d - dark[i]));
  expect(Math.max(...jumps), 'no flash: at most 1/30 darker or lighter a frame').toBeLessThanOrEqual(1 / 30 + 1e-9);
  expect(dark.at(-1), 'and it lifts again').toBeLessThan(0.05);

  // the thorns reach the high log (168px up), so the light is the way to dodge
  const [onLog] = await nightAt(page, { x: 300, y: 292 });
  expect(onLog, 'the high log is not safe').toBe(1);
});

// The canvas throws on a negative radius. Mushroom Pop drew one on a single frame and froze the game, and the tests
// above missed it because they only draw some frames. This one draws them all, without the slow painting.
test('every frame of every mad move can be drawn', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    for (const paint of ['fill', 'stroke', 'fillRect', 'drawImage'])
      CanvasRenderingContext2D.prototype[paint] = () => {};
  });
  const levels = await page.evaluate(() => __t.LEVELS.length);
  for (let i = 0; i < levels; i++) {
    const wrong = await page.evaluate(i => {
      const t = __t,
        copies = t.BOSSES[t.LEVELS[i].boss].mad === 'copycat',
        seen = new Set();
      t.startLevel(i);
      t.startBoss(t.LEVELS[i].boss);
      t.B.hp = Math.floor(t.B.max / 2) + 1;
      t.bossHit(1);
      // the Dragon Cobra has a lot of moves to get through
      for (let f = 0; f < (copies ? 9000 : 900); f++) {
        Object.assign(t.p, { hearts: 6, inv: 5 });
        t.B.madIn = 1; // nothing but mad moves
        t.step();
        try {
          t.draw();
        } catch (e) {
          return `${t.B.cfg.name}, ${t.B.move}: ${e}`;
        }
        seen.add(t.B.move);
      }
      return seen.size >= (copies ? 15 : 1) ? '' : `only saw ${[...seen]}`;
    }, i);
    expect(wrong, `Level ${i + 1}`).toBe('');
  }
});
