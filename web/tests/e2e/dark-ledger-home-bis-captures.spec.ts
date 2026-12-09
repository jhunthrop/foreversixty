// web/tests/e2e/dark-ledger-home-bis-captures.spec.ts
// The dark ledger home-bis lane captures (spec design/specs/2026-12-08-dark-ledger-components.md;
// mocks 06-paperdoll and 02c-phone-bis on branch dark-ledger-mocks): Home signed out and signed in,
// the BiS landing, a BiS spec page (Fury Warrior, the mock's spec) with a slot hovered, and the
// character pages, at 1440 and 360, the main page of each area at 2576 too, and 1024 where the
// layout changes. Files in design/reviews/2026-12-09-dark-ledger/home-bis/.
// Run on demand: DARK_LEDGER_CAPTURE=1.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { FRAME_PAGES, openFramePage } from './support/frame-pages';
import { openHome } from './support/home-page';
import { routeRealIcons } from './support/real-icons';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'design/reviews/2026-12-09-dark-ledger/home-bis');

interface Shot {
  id: string;
  widths: readonly number[];
  open: (page: Page) => Promise<void>;
  /** After opening: a hover or a scroll the capture needs. */
  then?: (page: Page, width: number) => Promise<void>;
}

const framePage = (id: string) => async (page: Page) => {
  const found = FRAME_PAGES.find((p) => p.id === id);
  if (found === undefined) throw new Error(`no frame page ${id}`);
  await openFramePage(page, found);
};

async function openFury(page: Page): Promise<void> {
  await page.goto('/bis/warrior/fury');
  await expect(page.locator('html[data-bis-pending]')).toHaveCount(0);
  await expect(page.locator('astro-island:has([data-testid="bis-page"]):not([ssr])')).toHaveCount(1);
}

const SHOTS: readonly Shot[] = [
  { id: 'home-out', widths: [2576, 1440, 1024, 360], open: (page) => openHome(page, {}) },
  {
    id: 'home-in',
    widths: [1440, 360],
    open: (page) =>
      openHome(page, {
        me: 'me-60.json',
        feed: 'feed-60.json',
        home: 'home-60.json',
        guild: 'guild-home-60.json',
      }),
  },
  { id: 'bis-landing', widths: [1440, 360], open: framePage('bis-landing') },
  {
    id: 'bis-fury',
    widths: [2576, 1440, 1024, 360],
    open: openFury,
    then: async (page, width) => {
      if (width < 640) return;
      const head = page.getByTestId('paperdoll-frame-slot-head').locator('visible=true').first();
      if (await head.isVisible()) await head.hover();
    },
  },
  { id: 'bis-mm', widths: [1440], open: framePage('bis') },
  { id: 'character', widths: [2576, 1440, 360], open: framePage('character') },
  { id: 'characters', widths: [1440, 360], open: framePage('characters') },
];

async function settle(page: Page): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('data-tex', 'ready');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
}

test.describe('dark ledger home-bis captures', () => {
  test.skip(process.env.DARK_LEDGER_CAPTURE !== '1', 'captures run on demand');
  test.skip(({ isMobile }) => isMobile, 'one project takes every width');
  test.describe.configure({ timeout: 120_000 });
  test.beforeAll(() => mkdirSync(OUT, { recursive: true }));
  test.beforeEach(({ page }) => routeRealIcons(page));

  for (const shot of SHOTS) {
    for (const width of shot.widths) {
      test(`${shot.id} at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: width >= 2000 ? 1380 : width < 640 ? 800 : 900 });
        await shot.open(page);
        await settle(page);
        await shot.then?.(page, width);
        await page.screenshot({ path: path.join(OUT, `${shot.id}-${width}.png`), fullPage: true });
      });
    }
  }
});
