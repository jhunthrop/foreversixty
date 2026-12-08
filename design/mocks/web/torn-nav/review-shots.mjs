// Shots of the review build: node review-shots.mjs [out-dir] (default shots/review).
// Every page view at 1440 and 390, scrolled 600 px captures (the sticky bar against the tear), the phone
// menu, Boosts, the toggles (Boost B, Row ribbon), a focus still, and 2x crops of the ribbon and the bar.
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '../../../../web/package.json'));
const { chromium } = require('playwright');
const page = pathToFileURL(path.join(here, 'index.html')).href;
const out = path.resolve(process.argv[2] ?? path.join(here, 'shots', 'review'));
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const WIDTHS = { 1440: { width: 1440, height: 1000 }, 390: { width: 390, height: 844 } };
const PAGES = ['f-lit', 'f-lit-bis', 'home-in', 'home-out'];
const SCROLLED = ['f-lit', 'f-lit-bis'];

async function open(width, hash, scale = 1) {
  const tab = await browser.newPage({ viewport: WIDTHS[width], deviceScaleFactor: scale });
  tab.on('pageerror', (e) => errors.push(e.message));
  tab.on('requestfailed', (r) => errors.push(`failed: ${r.url()}`));
  await tab.goto(`${page}#${hash}`);
  await tab.addStyleTag({ content: '.mock-switch { display: none !important; }' });
  await tab.waitForTimeout(1500);
  return tab;
}

// The visible stage's document (BiS rides in an iframe), or the page itself.
async function stageFrame(tab) {
  const frame = tab.locator('[data-mock-phone]:not([hidden]) iframe');
  return (await frame.count()) === 1 ? (await frame.elementHandle()).contentFrame() : tab.mainFrame();
}

async function shoot(width, hash, name, { scroll = 0 } = {}) {
  const tab = await open(width, hash);
  const doc = await stageFrame(tab);
  if (scroll) { await doc.evaluate((y) => window.scrollTo(0, y), scroll); await tab.waitForTimeout(400); }
  await tab.screenshot({ path: path.join(out, `${name}.png`) });
  await tab.close();
}

for (const width of [1440, 390]) {
  for (const view of PAGES) await shoot(width, view, `${view}-${width}`);
  for (const view of SCROLLED) await shoot(width, view, `${view}-${width}-scrolled-600`, { scroll: 600 });
  await shoot(width, 'f-lit+you-ribbon', `f-lit-row-ribbon-${width}`);
}
const wide = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await wide.goto(`${page}#f-lit`);
await wide.addStyleTag({ content: '.mock-switch { display: none !important; }' });
await wide.waitForTimeout(1200);
await wide.screenshot({ path: path.join(out, 'f-lit-1920.png') });

// The phone menu (closed and open frames) and Boosts.
{
  const tab = await open(1440, 'f-lit-phone');
  const frames = tab.locator('[data-mock-phone]:not([hidden]) iframe');
  for (let i = 0; i < (await frames.count()); i += 1) {
    const kind = await frames.nth(i).getAttribute('data-frame');
    await frames.nth(i).screenshot({ path: path.join(out, `f-lit-phone-${kind}-390.png`) });
  }
  await tab.goto(`${page}#boosts`);
  await tab.waitForTimeout(800);
  await tab.locator('.mock-boosts-sheet').screenshot({ path: path.join(out, 'boosts.png') });
  await tab.goto(`${page}#f-lit-bis+boost-b`);
  await tab.waitForTimeout(800);
  await (await tab.locator('[data-mock-phone]:not([hidden]) iframe')).screenshot({ path: path.join(out, 'f-lit-bis+boost-b-1440.png') });
  await tab.close();
}

// Focus still: a tab-focused row (its spec link) and a focused button, as the rings render.
{
  const tab = await open(1440, 'f-lit');
  await tab.evaluate(() => {
    document.querySelectorAll('.ui-rank-row .ui-rr-link')[2]?.classList.add('mock-focus');
    [...document.querySelectorAll('.f-hero-actions .f-btn:not(.f-btn-primary)')].find((e) => e.offsetParent)?.classList.add('mock-focus');
    document.querySelector('.side .door:not([aria-current])')?.classList.add('mock-focus');
  });
  await tab.screenshot({ path: path.join(out, 'f-lit-focus-1440.png'), clip: { x: 0, y: 40, width: 1440, height: 560 } });
  await tab.close();
}

// 2x crops: the nav ribbon over the tear, the player's row (edge and ribbon), Boost A and B, the guild card.
{
  const tab = await open(1440, 'f-lit', 2);
  const door = await tab.locator('.side .door[aria-current]').boundingBox();
  await tab.screenshot({ path: path.join(out, 'f-lit-nav-ribbon-2x.png'), clip: { x: 0, y: door.y - 24, width: 340, height: door.height + 48 } });
  const row = await tab.locator('.ui-rank-row[aria-current=true]').filter({ visible: true }).first().boundingBox();
  const rowClip = { x: 230, y: row.y - 70, width: 620, height: row.height + 110 };
  await tab.screenshot({ path: path.join(out, 'f-lit-row-edge-2x.png'), clip: rowClip });
  await tab.screenshot({ path: path.join(out, 'f-lit-topbar-a-2x.png'), clip: { x: 940, y: 0, width: 500, height: 60 } });
  await tab.goto(`${page}#f-lit+you-ribbon`);
  await tab.waitForTimeout(800);
  await tab.screenshot({ path: path.join(out, 'f-lit-row-ribbon-2x.png'), clip: rowClip });
  await tab.goto(`${page}#f-lit+boost-b`);
  await tab.waitForTimeout(800);
  await tab.screenshot({ path: path.join(out, 'f-lit-topbar-b-2x.png'), clip: { x: 940, y: 0, width: 500, height: 60 } });
  await tab.goto(`${page}#f-lit-phone`);
  await tab.reload();
  await tab.waitForTimeout(1500);
  await tab.frameLocator('[data-mock-phone="phone-f"] iframe[data-frame=open]').locator('.nav-support-wrap')
    .screenshot({ path: path.join(out, 'f-lit-navcard-2x.png') });
  await tab.close();
}
await browser.close();
console.log(errors.length ? [...new Set(errors)].join('\n') : 'no errors');
