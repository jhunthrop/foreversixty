// web/tests/captures/batch-h/capture.spec.ts
// The batch H integration captures (design/reviews/2026-11-10-batch-h): the merged build's sim
// result, a report's Player view, the guild Raids and Applications tabs and /ratings, at 1440
// and 390, opened through the parity gate's own state openers. Not a test of behaviour.
//   CAPTURE_PORT=<port> npx playwright test -c tests/captures/batch-h/playwright.capture.config.ts
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { prepareParityPage, REPO_ROOT, settleParityPage } from '../../e2e/support/parity';
import { openSimState } from '../../e2e/support/sim-parity';
import { openGuildState } from '../../e2e/support/guild-parity';

const OUT = process.env.CAPTURE_OUT ?? path.join(REPO_ROOT, 'design/reviews/2026-11-10-batch-h');
const WIDTHS = [1440, 390] as const;
const HEIGHT = 1000;

const BUILDS = path.join(REPO_ROOT, 'data/builds');
/** The repository's real build folders with icons, newest first. */
const ICON_DIRS: readonly string[] = existsSync(BUILDS)
  ? readdirSync(BUILDS)
      .sort()
      .reverse()
      .map((build) => path.join(BUILDS, build, 'icons'))
      .filter((dir) => existsSync(dir))
  : [];

/** The fixture build publishes a handful of icons; the captures draw every icon from the newest
 *  real build that carries it (as support/guild-parity.ts does), so a socket means a real gap. */
async function routeRealIcons(page: Page): Promise<void> {
  await page.route('**/data/*/icons/*.webp', (route) => {
    const name = new URL(route.request().url()).pathname.split('/').pop() ?? '';
    const file = ICON_DIRS.map((dir) => path.join(dir, name)).find((candidate) => existsSync(candidate));
    return file === undefined
      ? route.continue()
      : route.fulfill({ status: 200, contentType: 'image/webp', body: readFileSync(file) });
  });
}

async function openReportPlayer(page: Page): Promise<void> {
  await page.goto('/reports/fixture2abcd?fight=3');
  await page.getByTestId('at-pull-links').first().getByRole('link', { name: 'Gear ›' }).click();
  await expect(page.getByTestId('report-gear')).toBeVisible();
}

const PAGES: readonly [name: string, open: (page: Page) => Promise<void>][] = [
  ['sim-result', (page) => openSimState(page, 'result')],
  ['report-player', openReportPlayer],
  ['guild-raids', (page) => openGuildState(page, 'dense-raids')],
  ['guild-applications', (page) => openGuildState(page, 'dense-applications')],
  ['ratings', async (page) => void (await page.goto('/ratings'))],
];

mkdirSync(OUT, { recursive: true });

for (const [name, open] of PAGES) {
  for (const width of WIDTHS) {
    test(`${name} at ${width}`, async ({ page }) => {
      test.slow();
      await page.setViewportSize({ width, height: HEIGHT });
      await prepareParityPage(page);
      await routeRealIcons(page);
      await open(page);
      await settleParityPage(page);
      // Lazy images below the fold load only once scrolled to: walk the page before the shot.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 800) {
          window.scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 120));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState('networkidle');
      await page.screenshot({ path: path.join(OUT, `${name}-${width}.png`), fullPage: true });
    });
  }
}
