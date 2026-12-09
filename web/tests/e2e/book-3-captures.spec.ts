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
import { waitForBis } from './support/bis-page';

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
});
