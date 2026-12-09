// design/mocks/addon/dark-ledger/shoot.mjs
// Renders every board (NN-*.html beside this file) to png/<name>.png at 2x with the repo's Playwright,
// resolved from the main checkout's web/node_modules (WEB_DIR overrides it).
// Run: node design/mocks/addon/dark-ledger/shoot.mjs [name prefixes...]
import { createRequire } from 'node:module';
import { readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WEB_DIR = process.env.WEB_DIR ?? '/Users/jh/code/forever/web';
const { chromium } = createRequire(join(WEB_DIR, 'package.json'))('playwright');

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'png');
mkdirSync(out, { recursive: true });
const wanted = process.argv.slice(2);
const boards = readdirSync(here)
  .filter((f) => /^\d.*\.html$/.test(f))
  .filter((f) => wanted.length === 0 || wanted.some((w) => f.startsWith(w)));

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1700, height: 1000 }, deviceScaleFactor: 2 });
for (const file of boards) {
  const page = await context.newPage();
  await page.goto(pathToFileURL(join(here, file)).href);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  const name = file.replace(/\.html$/, '.png');
  await page.locator('#board').screenshot({ path: join(out, name) });
  console.log('wrote', name);
  await page.close();
}
await browser.close();
