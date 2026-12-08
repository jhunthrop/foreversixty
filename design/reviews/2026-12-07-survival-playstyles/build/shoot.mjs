// design/reviews/2026-12-07-survival-playstyles/build/shoot.mjs: captures the built playstyle
// surfaces for the build review at the spec's widths (section 12: 1280, 360, 2000). Run against a
// dev server (astro dev --port 4517):
//   cd web && node ../design/reviews/2026-12-07-survival-playstyles/build/shoot.mjs melee
//   (flip styles.weave.enabled in a local fixture and add the weave bands) ... weave [surface]
// The sim island is a separate vite build (build:island); dev serves it only once it is built
// into public/ for the run (and removed after).
// The weave run adds the planner on the weave code (SummaryBar) and the sim strip, opened from
// the weave band's own "Open in the sim" link (the band's talents and set as a code).
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const { chromium } = createRequire(path.join(ROOT, 'web/package.json'))('playwright');
const BASE = process.env.BASE_URL ?? 'http://localhost:4517';
const style = process.argv[2] === 'weave' ? 'weave' : 'melee';
const query = style === 'weave' ? '?style=weave' : '';
const WEAVE_CODE = 'FS1:1.60.1.71309:hunter:night-elf:0/00530501114/500230230050220151:';
const WIDTHS = [1280, 360, 2000];
/** An optional surface name ("sim") shoots that surface alone. */
const only = process.argv[3];

/** [name, url, full page] per surface. */
const pages = [
  ['guide', `/guides/hunter/survival${query}`, false],
  ['bis', `/bis/hunter/survival/60${query}`, true],
  ...(style === 'weave'
    ? [
        ['planner', `/planner?code=${encodeURIComponent(WEAVE_CODE)}`, false],
        ['sim', null, false],
      ]
    : []),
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
    const socket = page.getByTestId('paperdoll-frame-socket-off_hand');
    await socket.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(HERE, `bis-weave-socket-${width}.png`) });
  }
  await page.close();
}

/** The weave band's "Open in the sim" href on its BiS page. */
async function weaveSimHref(browser) {
  const page = await browser.newPage();
  await page.goto(`${BASE}/bis/hunter/survival/60?style=weave`, { waitUntil: 'networkidle' });
  const href = await page.locator('a[href^="/sim?"]').first().getAttribute('href');
  await page.close();
  return href;
}

const browser = await chromium.launch();
for (const [name, url, fullPage] of pages.filter(([name]) => only === undefined || name === only)) {
  const target = url ?? (await weaveSimHref(browser));
  for (const width of WIDTHS) await shoot(browser, name, target, fullPage, width);
}
await browser.close();
