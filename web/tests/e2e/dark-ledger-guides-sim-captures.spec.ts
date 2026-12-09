// web/tests/e2e/dark-ledger-guides-sim-captures.spec.ts
// The dark-ledger guides and sim lane captures (spec design/specs/2026-12-08-dark-ledger-components.md,
// mocks 05-charts and 07-reading): the guides, the sim and its tools, the planner and the changelog
// at 1440 and 360, the main page of each area at 2576, and 1024 where the layout changes.
// Files in design/reviews/2026-12-09-dark-ledger/guides-sim/. Run on demand: DARK_LEDGER_CAPTURE=1.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { FRAME_PAGES, openFramePage } from './support/frame-pages';
import { routeRealIcons } from './support/real-icons';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'design/reviews/2026-12-09-dark-ledger/guides-sim');

const PHONE = { width: 360, height: 800 } as const;
const DESKTOP = { width: 1440, height: 900 } as const;
const TABLET = { width: 1024, height: 768 } as const;
const WIDE = { width: 2576, height: 1380 } as const;

/** Each page and the widths it is captured at: the main page of an area also at 2576 and 1024. */
const PAGES: readonly { id: string; widths: readonly { width: number; height: number }[] }[] = [
  { id: 'guides', widths: [DESKTOP, PHONE] },
  { id: 'guides-class', widths: [DESKTOP, PHONE] },
  { id: 'guides-spec', widths: [WIDE, DESKTOP, TABLET, PHONE] },
  { id: 'sim', widths: [DESKTOP, PHONE] },
  { id: 'sim-result', widths: [WIDE, DESKTOP, TABLET, PHONE] },
  { id: 'sim-gear', widths: [DESKTOP, PHONE] },
  { id: 'planner', widths: [WIDE, DESKTOP, TABLET, PHONE] },
  { id: 'changelog', widths: [WIDE, DESKTOP, PHONE] },
];

/** Scrolls the page top to bottom so every lazy image and section loads, then waits for every
 *  image to decode: a full-page capture never shows an icon box still empty. */
async function loadEverything(page: Page): Promise<void> {
  // A lazy image the sweep passes too fast never starts: load them all for a full-page shot.
  await page.evaluate(() => {
    for (const image of document.images) image.loading = 'eager';
  });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 600) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(40);
  }
  await page.waitForLoadState('networkidle');
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  await page.evaluate(() => window.scrollTo(0, 0));
  // The sweep leaves the pointer over whatever scrolled under it: park it so no tooltip is shot.
  await page.mouse.move(0, 0);
}

async function settle(page: Page): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('data-tex', 'ready');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
  await loadEverything(page);
}

test.describe('dark ledger guides and sim captures', () => {
  test.skip(process.env.DARK_LEDGER_CAPTURE !== '1', 'captures run on demand');
  test.skip(({ isMobile }) => isMobile, 'one project takes every width');
  test.describe.configure({ timeout: 120_000 });
  test.beforeAll(() => mkdirSync(OUT, { recursive: true }));
  test.beforeEach(({ page }) => routeRealIcons(page));

  for (const { id, widths } of PAGES) {
    for (const viewport of widths) {
      test(`${id} at ${viewport.width}`, async ({ page }) => {
        const framePage = FRAME_PAGES.find((p) => p.id === id);
        if (framePage === undefined) throw new Error(`no frame page ${id}`);
        await page.setViewportSize(viewport);
        await openFramePage(page, framePage);
        await settle(page);
        await page.screenshot({ path: path.join(OUT, `${id}-${viewport.width}.png`), fullPage: true });
      });
    }
  }
});
