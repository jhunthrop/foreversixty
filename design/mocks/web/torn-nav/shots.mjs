// Screenshots of each switcher state: node shots.mjs (uses web/node_modules' Playwright).
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '../../../../web/package.json'));
const { chromium } = require('playwright');
const page = pathToFileURL(path.join(here, 'index.html')).href;
const STATES = ['f', 'f-real-plus', 'f-drawn', 'home', 'f2', 'e', 'e-plus', 'e-minus', 'd', 'a', 'b', 'c'];
const PHONES = ['f-phone', 'e-phone', 'd-phone', 'a-phone'];

mkdirSync(path.join(here, 'shots'), { recursive: true });
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
// The D phone stage shows two 390 frames side by side; 1000 tall fits each 844 frame whole.
for (const state of STATES) {
  await tab.goto(`${page}#${state}`);
  await tab.evaluate(() => document.fonts.ready);
  await tab.waitForTimeout(600);
  await tab.screenshot({ path: path.join(here, 'shots', `${state}-1440.png`) });
}
for (const state of PHONES) {
  await tab.goto(`${page}#${state}`);
  await tab.waitForTimeout(1200);
  await tab.addStyleTag({ content: '.mock-switch { display: none !important; }' });
  const frames = tab.locator(`[data-mock-phone="${state}"] iframe`);
  for (let i = 0; i < (await frames.count()); i += 1) {
    const kind = (await frames.nth(i).getAttribute('data-frame')) ?? 'open';
    await frames.nth(i).screenshot({ path: path.join(here, 'shots', `${state}-${kind}-390.png`) });
  }
}
// F extras: the second page, 1920, and 2x crops of the tier band edge and the hero.
await tab.goto(`${page}#f-bis`);
await tab.waitForTimeout(1500);
await tab.locator('[data-mock-phone="f-bis"] iframe').screenshot({ path: path.join(here, 'shots', 'f-bis-1440.png') });
const wide = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await wide.goto(`${page}#f`);
await wide.addStyleTag({ content: '.mock-switch { display: none !important; }' });
await wide.waitForTimeout(800);
await wide.screenshot({ path: path.join(here, 'shots', 'f-1920.png') });
const sharp = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
await sharp.goto(`${page}#f`);
await sharp.addStyleTag({ content: '.mock-switch { display: none !important; }' });
await sharp.waitForTimeout(800);
const box = async (sel) => sharp.locator(sel).first().boundingBox();
const hero = await box('.e-lead');
await sharp.screenshot({ path: path.join(here, 'shots', 'f-hero-2x.png'), clip: { x: hero.x - 12, y: hero.y - 12, width: hero.width + 24, height: hero.height + 30 } });
await sharp.goto(`${page}#f2`);
await sharp.waitForTimeout(600);
const hero2 = await box('.e-lead');
await sharp.screenshot({ path: path.join(here, 'shots', 'f2-hero-2x.png'), clip: { x: hero2.x - 12, y: hero2.y - 12, width: hero2.width + 24, height: hero2.height + 30 } });
await sharp.goto(`${page}#f`);
await sharp.waitForTimeout(600);
const band = await box('[data-faction="horde"] .ui-rank-body');
await sharp.screenshot({ path: path.join(here, 'shots', 'f-band-2x.png'), clip: { x: band.x - 12, y: band.y - 50, width: 560, height: 360 } });
await tab.goto(`${page}#f-bis-old-doll`);
await tab.waitForTimeout(1500);
await tab.locator('[data-mock-phone="f-bis-old-doll"] iframe').screenshot({ path: path.join(here, 'shots', 'f-bis-old-doll-1440.png') });
// The top bar against the tear, 2x: the tier list, then BiS at rest and with its control bar stuck.
const TOP_CLIP = { x: 240, y: 0, width: 1200, height: 230 };
await sharp.goto(`${page}#f`);
await sharp.waitForTimeout(600);
await sharp.screenshot({ path: path.join(here, 'shots', 'f-tier-top-2x.png'), clip: TOP_CLIP });
await sharp.goto(`${page}#f-bis`);
await sharp.addStyleTag({ content: '.mock-switch { display: none !important; }' });
await sharp.waitForTimeout(1500);
await sharp.screenshot({ path: path.join(here, 'shots', 'f-bis-top-2x.png'), clip: TOP_CLIP });
for (const f of sharp.frames()) {
  if (f === sharp.mainFrame()) continue;
  if ((await f.evaluate(() => document.title)).includes('BiS') && !(await f.evaluate(() => document.documentElement.dataset.doll))) {
    await f.evaluate(() => scrollTo(0, 600));
  }
}
await sharp.waitForTimeout(400);
await sharp.screenshot({ path: path.join(here, 'shots', 'f-bis-stuck-2x.png'), clip: TOP_CLIP });
// The LX logo variants in place in the F header (the Logo sheet shows these), then the sheet.
await sharp.goto(`${page}#f`);
await sharp.addStyleTag({ content: '.mock-switch { display: none !important; }' });
for (const key of ['a', 'b', 'c', 'd']) {
  await sharp.evaluate((k) => (document.documentElement.dataset.logo = k), key);
  await sharp.waitForTimeout(300);
  await sharp.screenshot({ path: path.join(here, 'shots', `logo-${key}-in-place.png`), clip: { x: 0, y: 0, width: 360, height: 120 } });
}
await tab.goto(`${page}#logo`);
await tab.reload();
await tab.waitForTimeout(800);
await tab.locator('.mock-logo-sheet').screenshot({ path: path.join(here, 'shots', 'logo-sheet.png') });
// Real art: the tear corner and a panel at 2x, tamed and full strength.
for (const state of ['f', 'f-real-plus', 'f-drawn']) {
  await sharp.goto(`${page}#${state}`);
  await sharp.reload();
  await sharp.addStyleTag({ content: '.mock-switch { display: none !important; }' });
  await sharp.waitForTimeout(700);
  await sharp.screenshot({ path: path.join(here, 'shots', `${state}-corner-2x.png`), clip: { x: 150, y: 0, width: 420, height: 200 } });
  const panel = await sharp.locator('[data-faction="horde"] .ui-rank-body').first().boundingBox();
  await sharp.screenshot({ path: path.join(here, 'shots', `${state}-panel-2x.png`), clip: { x: panel.x - 14, y: panel.y - 50, width: 620, height: 300 } });
}
await tab.goto(`${page}#icons`);
await tab.waitForTimeout(600);
await tab.locator('.mock-icons-sheet').screenshot({ path: path.join(here, 'shots', 'e-icons-3x.png') });
await browser.close();
