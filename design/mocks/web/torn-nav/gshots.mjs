// G shots: node gshots.mjs (G, G2, G on BiS, G phone).
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '../../../../web/package.json'));
const { chromium } = require('playwright');
const page = pathToFileURL(path.join(here, 'index.html')).href;
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const hide = '.mock-switch { display: none !important; }';
for (const state of ['g', 'g2']) {
  await tab.goto(`${page}#${state}`);
  await tab.reload();
  await tab.addStyleTag({ content: hide });
  await tab.waitForTimeout(800);
  await tab.screenshot({ path: path.join(here, 'shots', `${state}-1440.png`) });
}
await tab.goto(`${page}#g-bis`);
await tab.reload();
await tab.waitForTimeout(1500);
await tab.locator('[data-mock-phone="g-bis"] iframe').screenshot({ path: path.join(here, 'shots', 'g-bis-1440.png') });
await tab.goto(`${page}#g-phone`);
await tab.reload();
await tab.waitForTimeout(1500);
await tab.addStyleTag({ content: hide });
const frames = tab.locator('[data-mock-phone="g-phone"] iframe');
for (let i = 0; i < (await frames.count()); i += 1) {
  const kind = (await frames.nth(i).getAttribute('data-frame')) ?? 'open';
  await frames.nth(i).screenshot({ path: path.join(here, 'shots', `g-phone-${kind}-390.png`) });
}
await browser.close();
