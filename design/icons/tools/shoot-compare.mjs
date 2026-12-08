#!/usr/bin/env node
// Screenshots a fidelity compare sheet (recovered from 80a7a321e, where it shot design/icons/compare.html;
// now any sheet, such as the one tools/art/spec_icons.py writes). Needs the "playwright" package from
// web/node_modules: symlink design/icons/tools/node_modules to ../../../web/node_modules (never commit
// the symlink), then `node design/icons/tools/shoot-compare.mjs <sheet.html> <out.png>`.
import { chromium } from 'playwright';
import { resolve } from 'node:path';

const [htmlArg, outArg, widthArg] = process.argv.slice(2);
if (!htmlArg || !outArg) {
  console.error('usage: shoot-compare.mjs <sheet.html> <out.png> [viewport width, default 900]');
  process.exit(2);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(widthArg ?? 900), height: 800 }, deviceScaleFactor: 1 });
await page.goto(`file://${resolve(htmlArg)}`);
await page.waitForLoadState('networkidle');
await page.screenshot({ path: resolve(outArg), fullPage: true });
await browser.close();
console.log(`wrote ${outArg}`);
