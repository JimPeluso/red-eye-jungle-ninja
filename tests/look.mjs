// Draws levels, bosses and mad moves into one picture, to look at a drawing without opening twenty screenshots.
//   ./dev node tests/look.mjs level:24 level:24@3300 boss:24 mad:24     ->  tests/shots/look.png
// level:N is where Level N starts (level:N@x is further along), boss:N is its boss, and mad:N is the boss's mad move,
// three times: warning, landing, and a little later. For the Dragon Cobra (30) the move is a copied one.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { openGame, root } from './helpers.mjs';

const jobs = process.argv.slice(2).map(a => a.match(/^(level|boss|mad):(\d+)(?:@(\d+))?$/) || a);
const wrong = jobs.filter(j => typeof j === 'string');
if (!jobs.length || wrong.length) {
  console.error(`Use level:N, level:N@x, boss:N or mad:N${wrong.length ? `, not ${wrong.join(' ')}` : ''}`);
  process.exit(1);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
await openGame(page);

/** Moves the game n frames with Red Eye unhurt, then draws it. */
const frames = n =>
  page.evaluate(n => {
    for (let i = 0; i < n; i++) {
      __t.p.inv = 5;
      __t.step();
    }
    __t.p.inv = 0;
    __t.draw();
  }, n);
const pictures = [];
async function snap(label) {
  const jpg = await page.locator('#c').screenshot({ type: 'jpeg', quality: 85 });
  pictures.push(`<figure><figcaption>${label}</figcaption>
    <img src="data:image/jpeg;base64,${jpg.toString('base64')}"></figure>`);
}

for (const [, what, n, x] of jobs) {
  const i = n - 1;
  const ok = await page.evaluate(i => i >= 0 && i < __t.LEVELS.length, i);
  if (!ok) throw new Error(`There is no Level ${n}`);
  await page.evaluate(i => __t.startLevel(i), i);
  if (what === 'level') {
    if (x)
      await page.evaluate(
        ([i, x]) => {
          const ground = __t.LEVELS[i].segs.find(s => s[1] > x + 100) || __t.LEVELS[i].segs.at(-1);
          __t.respawnAt(Math.max(x, ground[0] + 60));
        },
        [i, +x],
      );
    await frames(4);
    await snap(`Level ${n}${x ? ` at ${x}` : ''}`);
    continue;
  }
  await page.evaluate(i => __t.startBoss(__t.LEVELS[i].boss), i);
  await frames(140);
  const name = await page.evaluate(() => __t.B.cfg.name);
  if (what === 'boss') {
    await snap(`Level ${n}: ${name}`);
    continue;
  }
  // one hit below half health makes the boss mad, and its move comes straight away
  await page.evaluate(() => {
    __t.B.hp = Math.floor(__t.B.max / 2) + 1;
    __t.bossHit(1);
    Object.assign(__t.B, { st: 'idle', t: 1, inv: 0 });
  });
  let at = 0;
  for (const f of [36, 60, 85]) {
    await frames(f - at);
    at = f;
    await snap(`Level ${n}: ${name}, ${await page.evaluate(() => __t.B.move)}, frame ${f}`);
  }
}

const sheet = await browser.newPage({ viewport: { width: 1560, height: 100 } });
await sheet.setContent(`<style>body{margin:0;display:flex;flex-wrap:wrap;background:#222;color:#fff;font:16px sans-serif}
  figure{margin:4px;width:512px}img{width:512px;display:block}</style>${pictures.join('')}`);
mkdirSync(path.join(root, 'tests', 'shots'), { recursive: true });
await sheet.screenshot({ path: path.join(root, 'tests', 'shots', 'look.png'), fullPage: true });
await browser.close();
console.log(`${pictures.length} pictures in tests/shots/look.png`);
if (errors.length) {
  console.error('Errors in the game:', errors);
  process.exit(1);
}
