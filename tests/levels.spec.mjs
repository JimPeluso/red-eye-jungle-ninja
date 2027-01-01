// The level model: proves every level can be finished and everything in it can be reached.
// See tests/model/reach.mjs for how it works. Each level is its own test, so the report says which level is wrong.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test, expect, openGame } from './helpers.mjs';
import { loadGameData } from './model/data.mjs';
import { measureInPage, RUNUPS, HOLDS, COYOTE } from './model/measure.mjs';
import { analyseLevel, pp } from './model/reach.mjs';

const game = loadGameData();
const { GY } = game;
let prof;

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await openGame(page);
  prof = await page.evaluate(measureInPage, { RUNUPS, HOLDS, COYOTE });
  await page.close();
});

test.describe('the model itself', () => {
  test('the browser has the same level data the model reads', async ({ page }) => {
    await openGame(page);
    const inPage = await page.evaluate(() =>
      JSON.parse(
        JSON.stringify({
          LEVELS: __t.LEVELS,
          BOSSES: __t.BOSSES,
          NEST_LEVEL: __t.NEST_LEVEL,
          FIRE_NEST_LEVEL: __t.FIRE_NEST_LEVEL,
        }),
      ),
    );
    expect(inPage.LEVELS).toEqual(game.LEVELS);
    expect(inPage.NEST_LEVEL).toEqual(game.NEST_LEVEL);
    expect(inPage.FIRE_NEST_LEVEL).toEqual(game.FIRE_NEST_LEVEL);
    expect(inPage.BOSSES).toEqual(game.BOSSES);
  });

  test('jumps measured in the engine work the way the model assumes', async ({ page }) => {
    expect(prof.independent, 'left/right input never changes the up-down path').toBe(true);
    const apex = -Math.min(...prof.V['99,0'].dy);
    expect(apex, 'a full jump rises about 140px').toBeGreaterThan(120);
    expect(apex).toBeLessThan(160);
    // the model's copy of pp() (where a moving log is) matches the game's
    await openGame(page);
    const logs = game.LEVELS.flatMap(L => L.plats).filter(q => q[3] || q[4]);
    const times = [0, 17, 99, 250, 1234];
    const inPage = await page.evaluate(({ logs, times }) => logs.map(q => times.map(t => pp(q, t))), { logs, times });
    expect(logs.map(q => times.map(t => pp(q, t)))).toEqual(inPage);
  });

  test('the model catches broken levels', () => {
    const lvl = o => ({
      name: 'test',
      pal: 'jungle',
      segs: [
        [-200, 1000],
        [1200, 5000],
      ],
      plats: [],
      grass: [],
      signs: [],
      lant: [],
      pouch: [],
      sn: [],
      end: 4700,
      gate: 4500,
      coins: [],
      ...o,
    });
    const run = o => analyseLevel(lvl(o), prof, GY);
    expect(run({}).completable, 'a 200px gap can be jumped').toBe(true);
    const wide = run({
      segs: [
        [-200, 1000],
        [1400, 5000],
      ],
    });
    expect(wide.completable, 'a 400px pit cannot').toBe(false);
    expect(wide.deadEnds).toEqual(['ground 1']);
    expect(run({ coins: [[800, 150]] }).items.missed.length, 'a coin 310px up').toBe(1);
    expect(run({ plats: [[600, 260, 120]] }).unreachable, 'a log 200px up').toEqual(['log 1']);
    expect(run({ plats: [[600, 330, 120]] }).unreachable, 'a log 130px up').toEqual([]);
    expect(run({ lant: [[1100, GY]] }).lanterns[0].ok, 'a lantern over a pit').toBe(false);
    expect(run({ sn: [[1100, 950, 1300, GY, 1, 0]] }).snakeProblems.length, 'a snake over a pit').toBe(1);
  });
});

/** What both secret levels (not in LEVELS) have to keep: no boss, clear starts and lanterns, a log in every gap. */
function secretRules(L) {
  expect(L.boss).toBe(-1);
  expect(L.lant.length).toBeGreaterThanOrEqual(5);
  expect(
    game.LEVELS.some(l => l.name === L.name),
    'not one of the numbered levels',
  ).toBe(false);
  expect(game.PALS[L.pal]).toBeTruthy();
  for (const [x] of L.sn) expect(x, 'no snake at the spawn').toBeGreaterThan(450);
  for (const [lx, ly] of L.lant)
    for (const [x, , , y] of L.sn)
      if (y === ly) expect(Math.abs(lx + 25 - x), `snake at ${x}, lantern at ${lx}`).toBeGreaterThanOrEqual(150);
  for (let j = 0; j < L.segs.length - 1; j++) {
    const a = L.segs[j][1],
      b = L.segs[j + 1][0];
    expect(b - a, `gap at x=${a}`).toBeLessThanOrEqual(260);
    expect(
      L.plats.some(q => q[0] + q[2] + (q[3] || 0) > a && q[0] - (q[3] || 0) < b),
      `gap at x=${a} has something to land on`,
    ).toBe(true);
  }
}
function modelRules(L) {
  const m = analyseLevel(L, prof, GY);
  expect(m.completable).toBe(true);
  expect(m.deadEnds).toEqual([]);
  expect(m.unreachable).toEqual([]);
  expect(m.items.missed).toEqual([]);
  expect(m.lanterns.filter(l => !l.ok)).toEqual([]);
  expect(m.snakeProblems).toEqual([]);
}

test.describe('The Snake Nest', () => {
  const L = game.NEST_LEVEL;

  test('about 100 snakes of every kind, no boss, lanterns, and nothing near the start or a lantern', () => {
    expect(L.name).toBe('The Snake Nest');
    expect(L.weapon, 'no free weapon here').toBeUndefined();
    expect(L.sn.length).toBeGreaterThanOrEqual(95);
    expect(L.sn.length).toBeLessThanOrEqual(115);
    expect(L.stars, 'plain throwing stars').toBeUndefined();
    expect(L.plats.filter(q => q[2] > 150).length, 'its high road: three logs in each room').toBe(51);
    expect([...new Set(L.sn.map(s => s[5]))].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 8, 9, 10, 11, 12, 13, 14, 15]);
    secretRules(L);
  });

  test('the model: the gate can be reached, no dead ends, everything can be collected', () => modelRules(L));
});

test.describe('The Fire Nest', () => {
  const L = game.FIRE_NEST_LEVEL;

  const rooms = L.segs.slice(1, -1); // without the start and the gate's ground
  const ledges = L.plats.filter(q => rooms.some(([a, b]) => q[0] >= a && q[0] + q[2] <= b));

  test('only Fire Snakes, the free Fire Sword and fire stars, and as long as The Snake Nest', () => {
    expect(L.name).toBe('The Fire Nest');
    expect(L.weapon).toBe('fire');
    expect(L.sn.length).toBeGreaterThanOrEqual(40);
    expect([...new Set(L.sn.map(s => s[5]))], 'every snake is a Fire Snake').toEqual([13]);
    expect(L.stars).toBe('fire');
    expect(L.pal, 'its own look').not.toBe(game.NEST_LEVEL.pal);
    expect(Math.abs(L.end / game.NEST_LEVEL.end - 1)).toBeLessThan(0.15);
    secretRules(L);
  });

  test('few ledge logs, most with a Fire Snake, and 3 to 5 snakes in every room', () => {
    expect(rooms.length).toBe(17);
    expect(ledges.length, 'it was 51, and far too easy to run over').toBeLessThanOrEqual(25);
    const onLog = L.sn.filter(s => s[3] !== GY);
    const guarded = ledges.filter(q => onLog.some(s => s[3] === q[1] && s[1] >= q[0] && s[2] <= q[0] + q[2]));
    expect(guarded.length, 'one snake a log').toBe(onLog.length);
    expect(guarded.length / ledges.length).toBeGreaterThan(0.7);
    for (const [a, b] of rooms) {
      const here = L.sn.filter(s => s[0] > a && s[0] < b);
      expect(here.length, `room at ${a}`).toBeGreaterThanOrEqual(3);
      expect(here.length, `room at ${a}`).toBeLessThanOrEqual(5);
      for (const s of here) if (s[3] === GY) expect(s[1] - a, 'room to land after the pit').toBeGreaterThanOrEqual(270);
    }
  });

  test('no high road: no jump from one ledge log to another, or from a pit log forward onto one', () => {
    const m = analyseLevel(L, prof, GY);
    const isLedge = s => s.kind === 'log' && ledges.includes(s.q);
    const road = [];
    m.graph.forEach((to, a) => {
      const A = m.surfaces[a];
      if (A.kind !== 'log') return;
      for (const b of Object.keys(to)) {
        const B = m.surfaces[b];
        // (from a pit log back onto the ledge behind it is fine: it gets him no further)
        if (isLedge(B) && (isLedge(A) || B.x0 > A.x0)) road.push(`${A.id} at ${A.x0} -> ${B.id} at ${B.x0}`);
      }
    });
    expect(road).toEqual([]);
  });

  test('the model: the gate can be reached, no dead ends, everything can be collected', () => modelRules(L));
});

test.describe('every level', () => {
  for (const [i, L] of game.LEVELS.entries()) {
    test(`Level ${i + 1}: ${L.name}`, async ({}, testInfo) => {
      // data
      const B = game.BOSSES[L.boss];
      expect(B, `boss ${L.boss} exists`).toBeTruthy();
      expect(game.PALS[L.pal], `palette ${L.pal}`).toBeTruthy();
      expect(game.PALS[B.pal], `boss palette ${B.pal}`).toBeTruthy();
      expect(
        L.segs.some(s => s[0] <= L.gate && s[1] >= L.gate + 40),
        'the gate is on solid ground',
      ).toBe(true);
      if (i >= 10)
        for (let j = 0; j < L.segs.length - 1; j++) {
          const a = L.segs[j][1];
          const b = L.segs[j + 1][0];
          expect(b - a, `builder rule: gap at x=${a} is 260px or less`).toBeLessThanOrEqual(260);
          if (b - a > 150) {
            const log = L.plats.some(q => q[0] + q[2] + (q[3] || 0) > a && q[0] - (q[3] || 0) < b);
            expect(log, `builder rule: gap at x=${a} has a stepping log`).toBe(true);
          }
        }
      // reachability
      const m = analyseLevel(L, prof, GY);
      const missed = m.items.missed.map(it => `${it.type} ${it.i + 1} at (${Math.round(it.x)}, ${Math.round(it.y)})`);
      const summary =
        `${m.surfaces.length} surfaces, ${m.reach.length} reachable, ` +
        `${m.items.total - m.items.missed.length}/${m.items.total} coins, pouches and hearts collectible, ` +
        `${m.lanterns.filter(l => l.ok).length}/${m.lanterns.length} checkpoints safe`;
      testInfo.annotations.push({ type: 'model', description: summary });
      console.log(`Level ${String(i + 1).padStart(2)} ${L.name.padEnd(26)} ${summary}`);
      expect(m.completable, 'the boss gate can be reached from the start').toBe(true);
      expect(m.deadEnds, 'places you can get to but cannot get out of (except by falling)').toEqual([]);
      expect(m.unreachable, 'ground or logs you can never reach').toEqual([]);
      expect(missed, 'coins, pouches and hearts you can never collect').toEqual([]);
      expect(
        m.lanterns.filter(l => !l.ok),
        'checkpoints with nothing to stand on, or no way on',
      ).toEqual([]);
      expect(m.snakeProblems).toEqual([]);
    });
  }

  // The snake mix (December 24, 2026): more of the newer kinds, fewer green and blue. Each level's snake count is what
  // it was before the mix (swaps only), except Levels 8, 9, 16 and 31, which got a few extra newer ones so they reach
  // their share. Levels 1-3 are as they were.
  const SNAKES_BEFORE = [
    14, 15, 18, 21, 25, 19, 23, 20, 22, 26, 17, 15, 18, 16, 20, 15, 15, 17, 16, 18, 15, 15, 18, 17, 21, 18, 18, 17, 22,
    19, 20, 20, 19, 21, 22, 22, 21, 21, 21, 16,
  ];
  const OLD_KIND = { 4: 3, 5: 2, 6: 0, 7: 0 }; // what mkSnake turns these into
  const kindOf = sn => OLD_KIND[sn[5]] ?? sn[5];
  const isNew = sn => kindOf(sn) >= 11 && kindOf(sn) <= 15;
  // the 48 placed by hand in NEW_SNAKES (they keep their own spots); the rule checks below are for the swapped ones
  const HAND = new Set(
    [
      ...readFileSync('js/levels.js', 'utf8')
        .split('const NEW_SNAKES')[1]
        .split('for (const')[0]
        .matchAll(/^\s*\[(\d+), \[(\d+),/gm),
    ].map(m => `${m[1]}:${m[2]}`),
  );
  const EXTRA = { 8: 1, 9: 2, 16: 1, 31: 3 }; // extra snakes, at the end of the level's list (L.added)
  const FEWER = { 9: 4 }; // below its share on purpose: the designer kept only two of Level 9's four extras

  test('the snake mix: counts, share of newer kinds, and at most half green and blue', () => {
    const totals = {};
    const rows = [];
    game.LEVELS.forEach((L, i) => {
      const n = i + 1;
      const N = L.sn.length;
      expect(N, `Level ${n} has ${SNAKES_BEFORE[i]} snakes`).toBe(SNAKES_BEFORE[i]);
      expect(L.added || 0, `Level ${n}: extra snakes`).toBe(EXTRA[n] || 0);
      if (EXTRA[n]) expect(L.sn.slice(-EXTRA[n]).every(isNew), `Level ${n}: the extras are newer kinds`).toBe(true);
      const nw = L.sn.filter(isNew).length;
      const gb = L.sn.filter(sn => kindOf(sn) === 0 || kindOf(sn) === 3).length;
      rows.push(`L${n} ${N}/${gb}/${nw}`);
      L.sn.forEach(sn => (totals[kindOf(sn)] = (totals[kindOf(sn)] || 0) + 1));
      if (n <= 3) {
        expect(nw, `Level ${n} has no newer kinds`).toBe(0);
        return;
      }
      expect(gb, `Level ${n}: green + blue at most half`).toBeLessThanOrEqual(Math.floor(N / 2));
      const share = n <= 10 ? 0.25 : n <= 30 ? 1 / 3 : 0.4;
      const want = Math.round(N * share);
      if (EXTRA[n]) expect(nw, `Level ${n}: reaches its share`).toBeGreaterThanOrEqual(FEWER[n] ?? want);
      else expect(Math.abs(nw - want), `Level ${n}: ${nw} newer kinds, wanted about ${want}`).toBeLessThanOrEqual(1);
    });
    console.log(rows.join('; '), JSON.stringify(totals));
    for (const k of [11, 12, 13, 14, 15]) {
      const levels = game.LEVELS.filter(L => L.sn.some(sn => kindOf(sn) === k)).length;
      expect(levels, `kind ${k} shows up in ${levels} levels`).toBeGreaterThanOrEqual(k === 11 ? 20 : 25);
    }
  });

  test("Shapeshifter's level is the last one, exactly as it was when it was Level 36", () => {
    const L = game.LEVELS.at(-1);
    expect([game.LEVELS.length, L.name, game.BOSSES[L.boss].name, game.BOSSES[L.boss].ends]).toEqual([
      40,
      'The Neon Tower',
      'Shapeshifter',
      'game',
    ]);
    // World 2 part 3 put four levels before it. This is the layout from before that: if you change the level on
    // purpose, put the new number here
    const layout = JSON.stringify([L.segs, L.plats, L.sn, L.coins, L.lant, L.pouch, L.gate]);
    expect(createHash('sha256').update(layout).digest('hex').slice(0, 16)).toBe('42e8efaa9eb5a936');
  });

  test('the snake mix: newer kinds keep clear of the gate and lanterns, and drop snakes have room to hang', () => {
    game.LEVELS.forEach((L, i) => {
      for (const sn of L.sn.filter(isNew)) {
        const [x, a, b] = sn;
        const hi = Math.max(x, a, b);
        if (HAND.has(`${i + 1}:${x}`)) continue;
        const where = `Level ${i + 1} kind ${sn[5]} at ${x}`;
        expect(hi, `${where}: 300px from the gate`).toBeLessThanOrEqual(L.gate - 300);
        for (const [lx] of L.lant)
          expect(
            Math.abs(lx - x),
            `${where}: 100px from a lantern (the pass keeps 200; a few hand-placed ones are 100)`,
          ).toBeGreaterThanOrEqual(100);
        if (sn[5] !== 11) continue;
        const sg = L.segs.find(s => s[0] <= x && x <= s[1]);
        expect(sg, `${where}: on solid ground`).toBeTruthy();
        expect(x - sg[0], `${where}: 100px in from the left`).toBeGreaterThanOrEqual(100);
        expect(sg[1] - x, `${where}: 100px in from the right`).toBeGreaterThanOrEqual(100);
        expect(Math.min(a, x), `${where}: patrol on one piece of ground`).toBeGreaterThanOrEqual(sg[0]);
        expect(Math.max(b, x), `${where}: patrol on one piece of ground`).toBeLessThanOrEqual(sg[1]);
        const logs = L.plats.filter(q => q[1] <= 330 && q[0] < x + 120 && q[0] + q[2] > x - 120);
        expect(logs, `${where}: no high log under the vine`).toEqual([]);
      }
    });
  });

  test('the snake mix: spitters walk a patrol inside one piece of ground or log, slowly', () => {
    game.LEVELS.forEach((L, i) => {
      for (const sn of L.sn.filter(s => kindOf(s) === 2)) {
        const [x, a, b, , sp] = sn;
        expect(sp, `Level ${i + 1} spitter at ${x}: a slow walk`).toBeGreaterThanOrEqual(0.5);
        expect(sp).toBeLessThanOrEqual(0.6);
        expect(a <= x && x <= b, `Level ${i + 1} spitter at ${x} starts in its patrol`).toBe(true);
        if (L.gate - x < 300 && L.gate > x) expect(b, `Level ${i + 1}: no nearer the gate`).toBeLessThanOrEqual(x);
      }
    });
  });

  test('the extra snakes: patrol on one surface, clear of the spawn, lanterns and gate', () => {
    for (const [n, count] of Object.entries(EXTRA)) {
      const L = game.LEVELS[n - 1];
      for (const [x, a, b, y] of L.sn.slice(-count)) {
        const where = `Level ${n} extra snake at ${x}`;
        expect(a <= x && x <= b, `${where}: starts in its patrol`).toBe(true);
        const on =
          y === GY
            ? L.segs.some(s => s[0] <= a && b <= s[1])
            : L.plats.some(q => q[1] === y && !q[3] && !q[4] && q[0] <= a && b <= q[0] + q[2]);
        expect(on, `${where}: patrol on one piece of ground or still log`).toBe(true);
        expect(a, `${where}: not at the spawn`).toBeGreaterThan(450);
        expect(b, `${where}: not at the gate`).toBeLessThanOrEqual(L.gate - 300);
        for (const [lx] of L.lant)
          expect(Math.abs(lx + 25 - x), `${where}: clear of the lantern at ${lx}`).toBeGreaterThanOrEqual(100);
      }
    }
  });

  // The designer asked for the logs in the boss fights to go: the mini-bosses' on December 11, 2026, all of them on the 24th.
  test('boss arenas: no logs in any boss fight', () => {
    for (const { boss, name } of game.LEVELS) expect(game.arenas[boss].plats, name).toEqual([]);
  });

  test('sign text fits on the sign boards', async ({ page }) => {
    await openGame(page);
    const wide = await page.evaluate(async () => {
      await document.fonts.load("17px 'Lilita One'");
      const c = document.createElement('canvas').getContext('2d');
      c.font = "17px 'Lilita One',system-ui,sans-serif";
      const out = [];
      [...__t.LEVELS, __t.NEST_LEVEL, __t.FIRE_NEST_LEVEL].forEach((L, i) =>
        L.signs.forEach(([, a, b]) =>
          [a, b].forEach(t => {
            const w = c.measureText(t).width;
            if (w > 116) out.push(`Level ${i + 1} "${t}" is ${Math.round(w)}px (board fits 116px)`);
          }),
        ),
      );
      return out;
    });
    expect(wide).toEqual([]);
  });
});
