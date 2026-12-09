// web/tests/e2e/book-1-captures.spec.ts
// The Phase 0 gate's captures (book plan Task 0.15, spec 10 steps 0 and 1): the tier list as the
// proof page at the six widths, scrolled 600 px at 1440 and 390 (the sticky bar and the gutter),
// the phone drawer open, and the bar's Boost B, for the persona review beside the mock's
// shots/review/f-lit-*.png. Run on demand: BOOK_CAPTURES=1.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { openTiersState } from './support/tiers-parity';

const OUT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../design/reviews/2026-12-08-book-redesign/phase0/shots',
);
const WIDTHS = [360, 390, 1024, 1440, 1920, 2000] as const;
const HEIGHT = 900;
const SCROLL = 600;
/** Below this the hero is its one-line phone form (spec 3.5). */
const PHONE_LINE_BELOW = 640;

async function settle(page: Page): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('data-tex', 'ready');
  await page.evaluate(() => document.fonts.ready);
}

async function shoot(page: Page, name: string): Promise<void> {
  await settle(page);
  const wide = (page.viewportSize()?.width ?? 0) >= PHONE_LINE_BELOW;
  if (wide) await expect(page.getByTestId('tier-answer-name').first()).toBeVisible({ timeout: 15_000 });
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
}

test.describe('book phase 0 captures', () => {
  test.skip(process.env.BOOK_CAPTURES !== '1', 'captures run on demand');
  test.skip(({ isMobile }) => isMobile, 'one project takes every width');

  for (const width of WIDTHS) {
    test(`tier list at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: HEIGHT });
      await openTiersState(page, 'dps-you');
      await shoot(page, `tiers-${width}`);
    });
  }

  for (const width of [1440, 390]) {
    test(`tier list scrolled ${SCROLL} at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: HEIGHT });
      await openTiersState(page, 'dps-you');
      await page.evaluate((y) => window.scrollTo(0, y), SCROLL);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(SCROLL - 1);
      await shoot(page, `tiers-${width}-scrolled-${SCROLL}`);
    });
  }

  test('phone drawer open at 390', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: HEIGHT });
    await openTiersState(page, 'dps-you');
    await page.getByRole('button', { name: /menu/i }).first().click();
    await page.waitForTimeout(400);
    await shoot(page, 'tiers-390-drawer');
  });
});
