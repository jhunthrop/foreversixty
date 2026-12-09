// web/tests/e2e/book-3-captures.spec.ts
// Lane A2's captures (book plan Tasks A2.1 and A2.2, spec 4.3): the BiS page for Fury, a caster
// and a healer at the six widths (scrolled 600 at 1440 and 390 under the sticky bar), the well in
// each slot kind by hover and by keyboard, and the same-scale side-by-sides with the approved
// mock's f-lit-bis shots, for the persona review. Run on demand: BOOK_CAPTURES=1.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { test } from './support/test';
import { captureBook, captureSet, sideBySide } from './support/book-capture';
import { routeCompareFile, waitForBis } from './support/bis-page';
import { signInWith } from './support/selector';

const STEP = 'step3';
const REVIEWS = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../design/reviews/2026-12-08-book-redesign',
);
const MOCK = path.resolve(REVIEWS, '../../mocks/web/torn-nav/shots/review');

const SPECS = [
  { name: 'bis-fury', path: '/bis/warrior/fury?band=60' },
  { name: 'bis-fire', path: '/bis/mage/fire?band=60' },
  { name: 'bis-holy', path: '/bis/priest/holy?band=60' },
] as const;

/** One slot of each kind the well reads differently: armour, jewellery, trinket, weapons. */
const READOUT_SLOTS = ['head', 'finger1', 'trinket1', 'main_hand', 'ranged'] as const;

const ready = (page: Page) => waitForBis(page);

test.describe('book step 3 captures (BiS)', () => {
  test.skip(process.env.BOOK_CAPTURES !== '1', 'captures run on demand');
  test.skip(({ isMobile }) => isMobile, 'one project takes every width');
  test.setTimeout(240_000);

  for (const spec of SPECS) {
    test(`${spec.name} at every width`, async ({ page }) => {
      await captureSet(page, { step: STEP, name: spec.name, path: spec.path, prepare: ready });
    });
  }

  test('the well in each slot kind, by hover and by keyboard', async ({ page }) => {
    const frame = page.locator('.pdf-frame');
    for (const slot of READOUT_SLOTS) {
      await captureBook(page, {
        step: STEP,
        name: `bis-fury-readout-${slot}`,
        path: SPECS[0].path,
        width: 1440,
        state: 'hover',
        prepare: async (p) => {
          await ready(p);
          await p.getByTestId(`paperdoll-frame-slot-${slot}`).hover();
          await frame.scrollIntoViewIfNeeded();
        },
      });
    }
    await captureBook(page, {
      step: STEP,
      name: 'bis-fury-readout-tab',
      path: SPECS[0].path,
      width: 1440,
      state: 'focus',
      prepare: async (p) => {
        await ready(p);
        await p.getByTestId('paperdoll-frame-slot-hands').focus();
        await p.keyboard.press('Tab');
      },
    });
  });

  test('side by side with the mock at 1440 and 390', async ({ page }) => {
    for (const width of [1440, 390] as const) {
      const viewport = path.join(REVIEWS, STEP, `bis-fury-${width}-viewport.png`);
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(SPECS[0].path);
      await ready(page);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: viewport });
      await sideBySide(
        path.join(MOCK, `f-lit-bis-${width}.png`),
        viewport,
        path.join(REVIEWS, STEP, `side-by-side-bis-${width}.png`),
      );
    }
  });

  /** A viewport capture (what the player sees first), not the full page. */
  async function view(page: Page, name: string): Promise<void> {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(REVIEWS, STEP, `${name}.png`) });
  }

  test('states: loading, empty, error', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    // Loading: the island held back, the page waits under its pending mark with the frame drawn.
    await page.route('**/_astro/BisSpecPage.*.js', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 4000));
      await route.continue();
    });
    await page.goto(SPECS[0].path);
    await page.locator('html[data-bis-pending]').waitFor({ state: 'attached' });
    await view(page, 'bis-fury-1440-loading');
    await page.unrouteAll({ behavior: 'ignoreErrors' });
    // Empty: a source filter that leaves every slot without a pick.
    await page.goto('/bis/hunter/marksmanship?band=20&sources=pvp');
    await ready(page);
    await view(page, 'bis-hunter-1440-empty');
    // Error: the full data answers 500; the page keeps its first band shown.
    await page.route('**/bis/**/*.json', (route) => route.fulfill({ status: 500, body: '' }));
    await page.goto(SPECS[0].path);
    await ready(page);
    await view(page, 'bis-fury-1440-error');
  });

  test('controls hover and focus at 1440, the viewport at 360', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(SPECS[0].path);
    await ready(page);
    await page.getByTestId('control-band-50').hover();
    await view(page, 'bis-fury-1440-control-hover');
    await page.getByTestId('control-faction-alliance').focus();
    await page.keyboard.press('ArrowRight');
    await page.getByTestId('control-faction-alliance').focus();
    await view(page, 'bis-fury-1440-control-focus');
    await page.getByTestId('bis-sources-button').hover();
    await view(page, 'bis-fury-1440-sources-hover');
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(SPECS[0].path);
    await ready(page);
    await view(page, 'bis-fury-360-viewport');
  });

  test('phone: the tapped slot and signed in at 390', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await page.goto(`${SPECS[0].path}&view=slot`);
    await ready(page);
    await page.getByTestId('paperdoll-list-slot-hands').tap();
    await page.getByTestId('paperdoll-list-slot-hands').scrollIntoViewIfNeeded();
    await view(page, 'bis-fury-390-tapped');
    await routeCompareFile(page, 'warrior-fury');
    await signInWith(page, [
      {
        name: 'Grumbles',
        class: 'Warrior',
        spec: 'Fury',
        race: 'Orc',
        faction: 'horde',
        level: 60,
        buildDaysAgo: 0.01,
        gear: {},
      },
    ]);
    await page.goto('/bis/warrior/fury');
    await ready(page);
    // The compare loads after the island: the summary line says the gear isn't imported.
    await page.getByTestId('bis-summary').waitFor();
    await view(page, 'bis-fury-390-signed-in');
    await context.close();
  });
});
