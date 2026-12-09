// web/tests/e2e/book-2-captures.spec.ts
// Step 2's captures (book plan Task A1.1, spec 4.2): the tier list at the six widths (full page, so
// the footer shows), scrolled 600 px at 1440 and 390 (the sticky bar and head), the player's own
// row on a 360 x 640 phone's first screen, Tanks and Healers at 360 and 1440, Horde at 1440 and
// 390, and the class filter, for the persona review beside the mock's f-lit-*.png. Run on demand:
// BOOK_CAPTURES=1.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { openTiersState, type TiersParityState } from './support/tiers-parity';

const OUT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../design/reviews/2026-12-08-book-redesign/step2',
);
const WIDTHS = [360, 390, 1024, 1440, 1920, 2000] as const;
const HEIGHT = 900;
const SCROLL = 600;
/** Below this the hero is its one-line phone form (spec 3.5). */
const PHONE_LINE_BELOW = 640;

interface Shot {
  name: string;
  state: TiersParityState;
  width: number;
  height?: number;
  fullPage?: boolean;
  scroll?: number;
  prepare?: (page: Page) => Promise<void>;
}

async function settle(page: Page, signedIn: boolean): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('data-tex', 'ready');
  await page.evaluate(() => document.fonts.ready);
  const wide = (page.viewportSize()?.width ?? 0) >= PHONE_LINE_BELOW;
  if (signedIn && wide) {
    await expect(page.getByTestId('tier-answer-name').first()).toBeVisible({ timeout: 15_000 });
  }
  await page.waitForLoadState('networkidle');
}

async function shoot(page: Page, shot: Shot): Promise<void> {
  await page.setViewportSize({ width: shot.width, height: shot.height ?? HEIGHT });
  await openTiersState(page, shot.state);
  await shot.prepare?.(page);
  await settle(page, shot.state.endsWith('-you'));
  if (shot.scroll !== undefined) {
    await page.evaluate((y) => window.scrollTo(0, y), shot.scroll);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(shot.scroll - 1);
  }
  await page.screenshot({ path: path.join(OUT, `${shot.name}.png`), fullPage: shot.fullPage ?? false });
}

const SHOTS: readonly Shot[] = [
  ...WIDTHS.map((width) => ({ name: `tiers-${width}`, state: 'dps-you' as const, width, fullPage: true })),
  ...[1440, 390].map((width) => ({
    name: `tiers-${width}-scrolled-${SCROLL}`,
    state: 'dps-you' as const,
    width,
    scroll: SCROLL,
  })),
  { name: 'tiers-360x640-own-row', state: 'dps-you', width: 360, height: 640 },
  { name: 'tiers-1440-first-screen', state: 'dps-you', width: 1440 },
  { name: 'tiers-1920-first-screen', state: 'dps-you', width: 1920 },
  ...[360, 1440].flatMap((width) => [
    { name: `tanks-${width}`, state: 'tank-you' as const, width, fullPage: true },
    { name: `healers-${width}`, state: 'healer' as const, width, fullPage: true },
  ]),
  ...[1440, 390].map((width) => ({ name: `horde-${width}`, state: 'dps-horde' as const, width })),
  {
    name: 'tiers-1440-class-warrior',
    state: 'dps-you',
    width: 1440,
    prepare: async (page) => {
      await page.getByTestId('control-class-trigger').click();
      await page.getByRole('option', { name: 'Warrior', exact: true }).click();
      await expect(page.getByTestId('tier-count').first()).toContainText('of');
    },
  },
];

test.describe('book step 2 captures', () => {
  test.skip(process.env.BOOK_CAPTURES !== '1', 'captures run on demand');
  test.skip(({ isMobile }) => isMobile, 'one project takes every width');

  for (const shot of SHOTS) {
    test(shot.name, async ({ page }) => {
      await shoot(page, shot);
    });
  }
});
