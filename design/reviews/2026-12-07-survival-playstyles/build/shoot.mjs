// design/reviews/2026-12-07-survival-playstyles/build/shoot.mjs: captures the built playstyle
// surfaces for the build review at the spec's widths (section 12: 1280, 360, 2000). Run against a
// dev server (astro dev --port 4517):
//   cd web && node ../design/reviews/2026-12-07-survival-playstyles/build/shoot.mjs melee
//   (flip styles.weave.enabled in a local fixture and add the weave bands) ... weave [surface]
// The planner (fixture talents), the sim (a separate island build) and the character page (the
// API) do not render the weave state in dev, so the run covers the guide and BiS only.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const { chromium } = createRequire(path.join(ROOT, 'web/package.json'))('playwright');
const BASE = process.env.BASE_URL ?? 'http://localhost:4517';
const style = process.argv[2] === 'weave' ? 'weave' : 'melee';
const query = style === 'weave' ? '?style=weave' : '';
const WIDTHS = [1280, 360, 2000];
/** An optional surface name ("bis") shoots that surface alone. */
const only = process.argv[3];

/** [name, url, full page] per surface. */
const pages = [
  ['guide', `/guides/hunter/survival${query}`, false],
  ['bis', `/bis/hunter/survival/60${query}`, true],
];

async function shoot(browser, name, url, fullPage, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(`${BASE}${url}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(HERE, `${name}-${style}-${width}.png`), fullPage });
  if (name === 'guide' && style === 'weave' && width !== 2000) {
    await page.locator('#weaving').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(HERE, `guide-weaving-${width}.png`) });
  }
  if (name === 'bis' && style === 'weave' && width === 1280) {
    // The two-hander selected (its tooltip: enchant, source, runners-up) beside the dark socket,
    // with the pointer parked off the doll so no hover tooltip sits on top.
    await page.getByTestId('paperdoll-frame-slot-main_hand').click();
    await page.mouse.move(0, 0);
    await page
      .getByTestId('paperdoll-frame-socket-off_hand')
      .evaluate((node) => node.scrollIntoView({ block: 'end' }));
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(HERE, `bis-weave-socket-${width}.png`) });
  }
  await page.close();
}

const browser = await chromium.launch();
for (const [name, url, fullPage] of pages.filter(([name]) => only === undefined || name === only)) {
  for (const width of WIDTHS) await shoot(browser, name, url, fullPage, width);
}
await browser.close();
