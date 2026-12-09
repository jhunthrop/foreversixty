// web/tests/e2e/page-frame.spec.ts
// One page frame on every page (owner 2026-11-10: "why don't we have consistent width for every
// experience?"): at a given viewport the page head band, the page body and the footer share one
// left and one right edge, centred in the page column beside the side nav, whatever the page
// holds. The frame is .page-column (global.css, from tokens.css --page-max and --page-gutter);
// prose keeps its reading measure inside the body, which this does not measure.
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { FRAME_PAGES, measureFrame, openFramePage } from './support/frame-pages';
import { openGuildState } from './support/guild-parity';
import { openTiersState } from './support/tiers-parity';

const WIDTH = 1920;
const HEIGHT = 1000;
/** The side nav's width from 1280 (plan 2026-12-06-left-nav-shell.md). */
const NAV_WIDTH = 248;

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
      expect(frame.page).toEqual({ left: NAV_WIDTH, right: WIDTH });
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
      expect((await page.getByTestId('primary-nav').boundingBox())?.width).toBe(NAV_WIDTH);
    });
  }
});

// The desk head (book spec 3.2): the page starts one gutter under the tear, a stuck control bar
// stops under the gutter on the desk, and the ornamental rule keeps to the content column.
const DESK = 'rgb(26, 18, 12)';
const TOP_H = 56;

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
      expect(top).toBe(TOP_H + gutter);
    });
  }

  test('stuck control bar stops under the gutter', async ({ page }) => {
    test.skip(test.info().project.name !== 'desktop', 'desktop layout only');
    await page.setViewportSize({ width: 1440, height: 900 });
    await openFramePage(
      page,
      FRAME_PAGES.find((framePage) => framePage.id === 'bis')!,
    );
    await page.mouse.wheel(0, 600);
    const bar = page.locator('[data-control-bar]').first();
    await expect.poll(async () => (await bar.boundingBox())?.y).toBe(TOP_H + 16);
    expect(await bar.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(DESK);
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
