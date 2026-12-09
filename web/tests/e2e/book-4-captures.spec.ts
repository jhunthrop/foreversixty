// web/tests/e2e/book-4-captures.spec.ts
// Step 4's captures (book plan Tasks A3.1 and A3.2, P2): Home signed in, signed out, signed in with
// no gear imported and the loading skeleton at the six widths; the side-by-sides with the mock's
// home-in-* and home-out-*; and the warm-grade decision's compare (Task A3.1 Step 6): the Home card
// and a raid panel on the shipped art and on Task 0.3's graded candidates at 1440 and 390. Files in
// design/reviews/2026-12-08-book-redesign/4/. Run on demand: BOOK_CAPTURE=1.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import sharp from 'sharp';
import { expect, test } from './support/test';
import { BOOK_WIDTHS, captureBook, sideBySide, type BookWidth } from './support/book-capture';
import { homeEnvelope, routeHome, type HomeState } from './support/home-page';

const STEP = '4';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const REVIEW = path.join(ROOT, 'design/reviews/2026-12-08-book-redesign');
const MOCKS = path.join(ROOT, 'design/mocks/web/torn-nav/shots/review');
const GRADED = path.join(REVIEW, 'art-grade');
const SIXTY: HomeState = { me: 'me-60.json', home: 'home-60.json', guild: 'guild-home-60.json' };
const GRADE_WIDTHS: readonly BookWidth[] = [1440, 390];

type MeEnvelope = { json: { data: { characters: Record<string, unknown>[] } } };

async function signedIn(page: Page, state: HomeState = SIXTY): Promise<void> {
  await routeHome(page, state);
}

async function settled(page: Page): Promise<void> {
  await expect(page.getByTestId('home-gap-loading')).toHaveCount(0, { timeout: 15_000 });
  await expect(page.locator('[data-hero-art][data-ready="true"]').first()).toBeAttached({ timeout: 15_000 });
}

async function noGear(page: Page): Promise<void> {
  await routeHome(page, SIXTY);
  const me = homeEnvelope('me-60.json') as MeEnvelope;
  me.json.data.characters = me.json.data.characters.map((c) => ({ ...c, build: undefined }));
  await page.route('**/v1/me', (route) => route.fulfill(me));
}

/** Serves Task 0.3's graded candidates under the shipped names. */
async function gradedArt(page: Page): Promise<void> {
  for (const name of ['hero-1200.webp', 'hero-2400.webp', 'cave-800.webp', 'cave-1600.webp']) {
    await page.route(`**/art/${name}`, (route) => route.fulfill({ path: path.join(GRADED, name) }));
  }
}

/** A raid panel on the cave art beside the card: the leather pad, the hero veil, the cave painting
 *  and the text runs a guild plaque sets on it (no page ships the cave plaque before the guild lane). */
async function addRaidPanel(page: Page, width: number): Promise<void> {
  const src = width >= 640 ? '/art/cave-1600.webp' : '/art/cave-800.webp';
  await page.evaluate(async (art) => {
    const image = new Image();
    image.src = art;
    await image.decode();
    const panel = document.createElement('div');
    panel.className = 'ui-plate ui-surface';
    panel.setAttribute('data-testid', 'grade-raid-panel');
    panel.style.cssText = `position:relative;min-height:200px;padding:22px 24px;overflow:hidden;background:var(--hero-veil),url(${art}) center 40%/cover no-repeat,var(--color-raised)`;
    panel.innerHTML =
      '<h2 style="margin:0;font:400 24px/28px var(--font-title);color:var(--color-cream)">Onyxia\'s Lair</h2>' +
      '<p style="margin:6px 0 0;font:600 14px/20px var(--font-body);color:var(--color-text)">Olympus XXVII · Wednesday 9 December · 8 pm</p>' +
      '<p style="margin:6px 0 0;font-size:13px;line-height:20px;color:var(--color-muted)">3 tanks · 6 healers · 31 damage</p>';
    document.querySelector('[data-testid="home-signed-in"]')?.after(panel);
  }, src);
}

async function gradeShot(page: Page, width: BookWidth, graded: boolean): Promise<string> {
  return captureBook(page, {
    step: STEP,
    name: `grade-${graded ? 'graded' : 'shipped'}`,
    path: '/',
    width,
    prepare: async (p) => {
      await settled(p);
      await addRaidPanel(p, width);
      await p.evaluate(() => window.scrollTo(0, 0));
    },
  });
}

async function crop(png: string, height: number): Promise<string> {
  const out = png.replace(/\.png$/, '-top.png');
  const meta = await sharp(png).metadata();
  await sharp(png)
    .extract({ left: 0, top: 0, width: meta.width ?? 0, height: Math.min(height, meta.height ?? height) })
    .toFile(out);
  return out;
}

test.describe('book step 4 captures', () => {
  test.skip(process.env.BOOK_CAPTURE !== '1', 'captures run on demand');
  test.skip(({ isMobile }) => isMobile, 'one project takes every width');
  test.describe.configure({ timeout: 120_000 });

  for (const width of BOOK_WIDTHS) {
    test(`signed in at ${width}`, async ({ page }) => {
      await signedIn(page);
      await captureBook(page, { step: STEP, name: 'home-in', path: '/', width, prepare: settled });
    });
    test(`signed out at ${width}`, async ({ page }) => {
      await captureBook(page, {
        step: STEP,
        name: 'home-out',
        path: '/',
        width,
        prepare: async (p) => {
          await expect(p.locator('[data-hero-art][data-ready="true"]').first()).toBeAttached();
        },
      });
    });
    test(`signed in, no gear, at ${width}`, async ({ page }) => {
      await noGear(page);
      await captureBook(page, {
        step: STEP,
        name: 'home-in-no-gear',
        path: '/',
        width,
        prepare: (p) => expect(p.getByTestId('home-gap-no-gear')).toBeVisible(),
      });
    });
    test(`loading at ${width}`, async ({ page }) => {
      // The account never answers, so the page never reaches networkidle: shoot once the skeleton is up.
      await signedIn(page, { me: 'pending' });
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await expect(page.getByTestId('home-gap-loading')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: path.join(REVIEW, STEP, `home-in-${width}-loading.png`),
        fullPage: true,
      });
    });
  }

  // Composes the captures above: run it after them (BOOK_CAPTURE=1 ... -g "side by side").
  test('side by side with the mock', async () => {
    for (const [kind, width] of [
      ['in', 1440],
      ['in', 390],
      ['out', 1440],
      ['out', 390],
    ] as const) {
      const shot = path.join(REVIEW, STEP, `home-${kind}-${width}.png`);
      const mock = path.join(MOCKS, `home-${kind}-${width}.png`);
      const mockHeight = (await sharp(mock).metadata()).height ?? 1000;
      const out = path.join(REVIEW, STEP, `sbs-home-${kind}-${width}.png`);
      await sideBySide(mock, await crop(shot, mockHeight), out);
      expect((await sharp(out).metadata()).width).toBeGreaterThan(width);
    }
  });

  for (const width of GRADE_WIDTHS) {
    test(`grade compare at ${width}`, async ({ page, browser }) => {
      await signedIn(page);
      const shipped = await gradeShot(page, width, false);
      const gradedPage = await browser.newPage();
      await signedIn(gradedPage);
      await gradedArt(gradedPage);
      const graded = await gradeShot(gradedPage, width, true);
      await gradedPage.close();
      const top = width >= 640 ? 900 : 1400;
      await sideBySide(
        await crop(shipped, top),
        await crop(graded, top),
        path.join(REVIEW, STEP, `grade-compare-${width}.png`),
      );
    });
  }
});
