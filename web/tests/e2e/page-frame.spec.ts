// web/tests/e2e/page-frame.spec.ts
// One page frame on every page (owner 2026-11-10: "why don't we have consistent width for every
// experience?"): at a given viewport the page head band, the page body and the footer share one
// left and one right edge, centred in the page column beside the side nav, whatever the page
// holds. The frame is .page-column (global.css, from tokens.css --page-max and --page-gutter);
// prose keeps its reading measure inside the body, which this does not measure.
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { FRAME_PAGES, measureFrame, openFramePage } from './support/frame-pages';
import { navWidth } from './support/shell';
import { openGuildState } from './support/guild-parity';
import { openTiersState } from './support/tiers-parity';

const WIDTH = 1920;
const HEIGHT = 1000;

test.describe('one page frame', () => {
  test.skip(({ isMobile }) => isMobile, 'a desktop width');
  test.use({ viewport: { width: WIDTH, height: HEIGHT } });

  for (const framePage of FRAME_PAGES) {
    test(`${framePage.id}: the bands, the body and the footer share one frame, centred beside the nav`, async ({
      page,
    }) => {
      test.slow();
      await openFramePage(page, framePage);
      const frame = await measureFrame(page);
      expect(frame.page).toEqual({ left: await navWidth(page), right: WIDTH });
      expect(frame.columns.map((column) => column.where)).toEqual(expect.arrayContaining(['body', 'footer']));
      const [first] = frame.columns;
      expect(Math.abs(first.left - frame.page.left - (frame.page.right - first.right))).toBeLessThanOrEqual(
        1,
      );
      for (const column of frame.columns) {
        expect({ where: column.where, left: column.left, right: column.right }).toEqual({
          where: column.where,
          left: first.left,
          right: first.right,
        });
      }
    });
  }

  // The owner's report (2026-11-10): loaded directly, a guild page's chrome differed from the tier
  // list's. Both carry the one side nav at its full width, the character's name in it.
  const NAV_PAGES: readonly { id: string; open: (page: Page) => Promise<void> }[] = [
    { id: 'a guild page', open: (page) => openGuildState(page, 'dense-officer') },
    { id: 'the tier list', open: (page) => openTiersState(page, 'dps-you') },
  ];
  for (const { id, open } of NAV_PAGES) {
    test(`${id} carries the full side nav and the character's name`, async ({ page }) => {
      await open(page);
      await expect(page.getByTestId('selector-name')).toBeVisible();
      expect((await page.getByTestId('primary-nav').boundingBox())?.width).toBe(await navWidth(page));
    });
  }
});

// The desk head (book spec 3.2, kept by the dark ledger): the page starts one gutter under the tear,
// a stuck control bar stops under the gutter with its canvas paint showing, and the ornamental rule
// keeps to the content column. The bar's height and the gutter are styles/shell.css --top-h (68 px
// on a desktop, 56 px on a phone) and --tear-gutter, read from the page.
const cssPx = (page: Page, name: string): Promise<number> =>
  page.evaluate(
    (prop) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(prop)),
    name,
  );

test.describe('the desk head', () => {
  for (const { width, gutter } of [
    { width: 1440, gutter: 16 },
    { width: 390, gutter: 12 },
  ]) {
    test(`gutter at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openTiersState(page, 'dps');
      const top = await page
        .locator('header.ui-page-header')
        .first()
        .evaluate((el) => el.getBoundingClientRect().top + parseFloat(getComputedStyle(el).paddingTop));
      expect(await cssPx(page, '--tear-gutter')).toBe(gutter);
      expect(top).toBe((await cssPx(page, '--top-h')) + gutter);
    });
  }

  test('stuck control bar stops under the gutter', async ({ page }) => {
    test.skip(test.info().project.name !== 'desktop', 'desktop layout only');
    await page.setViewportSize({ width: 1440, height: 900 });
    await openFramePage(
      page,
      FRAME_PAGES.find((framePage) => framePage.id === 'bis')!,
    );
    // Wheel over the page column: at (0, 0) the wheel lands on the side nav, its own scroll box.
    await page.mouse.move(900, 600);
    await page.mouse.wheel(0, 600);
    const bar = page.locator('[data-control-bar]').first();
    const stuckAt = (await cssPx(page, '--top-h')) + (await cssPx(page, '--tear-gutter'));
    await expect.poll(async () => (await bar.boundingBox())?.y).toBe(stuckAt);
    // Stuck, the bar reads as the canvas it covers: its paint layer shows.
    await expect
      .poll(() => bar.locator('.ui-cbar-paint').evaluate((el) => getComputedStyle(el).opacity))
      .toBe('1');
  });

  for (const width of [1440, 1920, 2000]) {
    test(`ornament aligns to the column at ${width}`, async ({ page }) => {
      test.skip(test.info().project.name !== 'desktop', 'desktop layout only');
      await page.setViewportSize({ width, height: 900 });
      await openTiersState(page, 'dps');
      const rule = (await page.getByTestId('rule-ornament').first().boundingBox())!;
      const panel = (await page.locator('main .ui-surface:visible').first().boundingBox())!;
      expect(Math.abs(rule.x - panel.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(rule.x + rule.width - (panel.x + panel.width))).toBeLessThanOrEqual(1);
    });
  }
});
