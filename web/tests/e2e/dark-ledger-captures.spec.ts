// web/tests/e2e/dark-ledger-captures.spec.ts
// The dark-ledger pass captures (spec design/specs/2026-12-08-dark-ledger-components.md): the tier
// list signed in as a Horde Fury Warrior at the reference's 2576 px
// (design/mocks/web/dark-ledger/reference-tiers-2576.png) and at 1440, 1024 and 360; then the
// same-scale side-by-side with the reference; and the legibility sweep at 1440 (Home, BiS, a guide,
// a guild page and the account page), since the shell and the primitives change every page at once.
// Files in design/reviews/2026-12-09-dark-ledger/. Run on demand: DARK_LEDGER_CAPTURE=1.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import sharp from 'sharp';
import { expect, test } from './support/test';
import { sideBySide } from './support/book-capture';
import { FRAME_PAGES, openFramePage } from './support/frame-pages';
import { fixtureSupport } from '../../src/fixtures/topbar';
import { routeRealIcons } from './support/real-icons';
import { armoryPointer, signInWith, storePointer, type FixtureCharacter } from './support/selector';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'design/reviews/2026-12-09-dark-ledger');
const REFERENCE = path.join(ROOT, 'design/mocks/web/dark-ledger/reference-tiers-2576.png');
/** The reference is a 2576 x 1380 CSS px first screen. */
const WIDE = { width: 2576, height: 1380 } as const;
const TIER_VIEWPORTS = [WIDE, { width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 360, height: 800 }];
/** The pages the shell change reaches, checked for legibility at 1440 (frame-pages.ts openers). */
const SWEEP = ['home', 'bis', 'guides-spec', 'guild', 'account'] as const;

const HORDE_FURY: FixtureCharacter = {
  name: 'Thandrel',
  class: 'Warrior',
  spec: 'Fury',
  level: 60,
  faction: 'horde',
  buildDaysAgo: 0.5,
  guild: { id: 4, name: 'Culture', verified: true },
};

async function settle(page: Page): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('data-tex', 'ready');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
}

async function openTiers(page: Page, width: number): Promise<void> {
  await signInWith(page, [HORDE_FURY]);
  await storePointer(page, armoryPointer(HORDE_FURY));
  // The nav's Boost card reads the guild's support; the reference shows it.
  await page.route(`**/v1/guilds/${HORDE_FURY.guild?.id}/support`, (route) =>
    route.fulfill({ json: { ok: true, data: fixtureSupport(false), error: null, request_id: 'r' } }),
  );
  await page.goto('/tiers?faction=horde');
  await expect(page.getByTestId('tier-faction-panel-horde').getByTestId('tier-list')).toBeVisible();
  if (width >= 640) {
    await expect(page.getByTestId('tier-answer-name').first()).toBeVisible({ timeout: 15_000 });
  }
  await settle(page);
}

test.describe('dark ledger captures', () => {
  test.skip(process.env.DARK_LEDGER_CAPTURE !== '1', 'captures run on demand');
  test.skip(({ isMobile }) => isMobile, 'one project takes every width');
  test.describe.configure({ timeout: 120_000 });
  test.beforeAll(() => mkdirSync(OUT, { recursive: true }));
  test.beforeEach(({ page }) => routeRealIcons(page));

  for (const viewport of TIER_VIEWPORTS) {
    test(`tiers at ${viewport.width}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await openTiers(page, viewport.width);
      await page.screenshot({ path: path.join(OUT, `tiers-${viewport.width}.png`) });
    });
  }

  for (const id of SWEEP) {
    test(`${id} at 1440`, async ({ page }) => {
      const framePage = FRAME_PAGES.find((p) => p.id === id);
      if (framePage === undefined) throw new Error(`no frame page ${id}`);
      await page.setViewportSize({ width: 1440, height: 900 });
      await openFramePage(page, framePage);
      await settle(page);
      await page.screenshot({ path: path.join(OUT, `${id}-1440.png`) });
    });
  }

  // The buttons' real states, drawn by the browser: rest, hover, pressed and keyboard focus.
  test('button states at 2576', async ({ page }) => {
    await page.setViewportSize(WIDE);
    await openTiers(page, WIDE.width);
    const bis = page.getByTestId('tier-answer-bis').locator('visible=true').first();
    const box = await bis.boundingBox();
    if (box === null) throw new Error('no Best in slot button');
    const clip = { x: box.x - 24, y: box.y - 16, width: 420, height: box.height + 32 };
    const shot = (name: string) => page.screenshot({ path: path.join(OUT, `buttons-${name}.png`), clip });
    await page.mouse.move(0, 0);
    await shot('rest');
    await bis.hover();
    await shot('hover');
    await page.mouse.down();
    await shot('pressed');
    // Released off the link, so the press never follows it.
    await page.mouse.move(0, 0);
    await page.mouse.up();
    await bis.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await shot('focus');
  });

  // Composes the 2576 capture above: run it after them (-g "side by side").
  test('side by side with the reference', async () => {
    const scaled = path.join(OUT, 'reference-tiers-2576-css.png');
    await sharp(REFERENCE).resize(WIDE.width).png().toFile(scaled);
    const out = path.join(OUT, 'sbs-tiers-2576.png');
    await sideBySide(scaled, path.join(OUT, 'tiers-2576.png'), out);
    expect((await sharp(out).metadata()).width).toBeGreaterThan(WIDE.width * 2);
  });
});
