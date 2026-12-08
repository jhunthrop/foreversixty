// design/reviews/2026-12-07-survival-playstyles/build/shoot.mjs: captures the built guide and BiS
// pages for the playstyle build review. Run against a dev server (astro dev --port 4517):
//   cd web && node ../design/reviews/2026-12-07-survival-playstyles/build/shoot.mjs melee
//   (flip styles.weave.enabled in a local fixture, add the weave build and band) ... weave
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const { chromium } = createRequire(path.join(ROOT, 'web/package.json'))('playwright');
const BASE = process.env.BASE_URL ?? 'http://localhost:4517';
const style = process.argv[2] === 'weave' ? 'weave' : 'melee';
const query = style === 'weave' ? '?style=weave' : '';
const pages = [
  ['guide', `/guides/hunter/survival${query}`],
  ['bis', `/bis/hunter/survival/60${query}`],
];
const browser = await chromium.launch();
for (const [name, url] of pages) {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(`${BASE}${url}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(HERE, `${name}-${style}-${width}.png`), fullPage: name === 'bis' });
    if (name === 'guide' && style === 'weave' && width === 1440) {
      await page.locator('#weaving').scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(HERE, `guide-weaving-${width}.png`) });
    }
    await page.close();
  }
}
await browser.close();
