// web/tests/e2e/book-shell.spec.ts
// The book's fixed frame (spec 2026-12-08-book-redesign.md 2.6 to 2.8): the desk is one fixed
// layer under the page, the paper and its static tear are one fixed layer over it, the tiles
// fade in only after they decode, and nothing moves while they arrive or when the page scrolls.
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { drainShifts, recordShifts, sumShifts } from './support/layout-shift';
import { tokenColour } from './support/tokens';

const PROOF_PAGE = '/tiers';
/** The flat desk colour under the tiles: the dark ledger canvas. */
const DESK_FLAT = '--color-desk';
const SLOW_TEXTURE_MS = 5_000;
const FRAME_PARTS = ['.paper', '.paper-v', '.paper-h', '.tear-v', '.tear-h', '.tear-gutter'] as const;

type Box = { x: number; y: number; width: number; height: number };

async function boxes(page: Page): Promise<Record<string, Box | null>> {
  const out: Record<string, Box | null> = {};
  for (const part of FRAME_PARTS) out[part] = await page.locator(part).first().boundingBox();
  return out;
}

const tileOpacity = (page: Page): Promise<string> =>
  page.locator('.desk').evaluate((el) => getComputedStyle(el, '::before').opacity);

test('textures ready', async ({ page }) => {
  await page.goto(PROOF_PAGE);
  await expect(page.locator('html')).toHaveAttribute('data-tex', 'ready', { timeout: 3_000 });
  await expect.poll(() => tileOpacity(page)).toBe('1');
});

// The page's own settling (an island filling a figure in place) is not the book's: each test
// drains the load's shifts while the textures are held, then measures only what their arrival does.
const DESK_OR_PANEL = /\/art\/book\/(desk|panel)\.webp$/;

test('textures throttled: no shift, flat colours', async ({ page }) => {
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const slow = new Promise<void>((resolve) => setTimeout(resolve, SLOW_TEXTURE_MS));
  await page.route(DESK_OR_PANEL, async (route) => {
    await Promise.race([held, slow]);
    await route.continue();
  });
  await recordShifts(page);
  await page.goto(PROOF_PAGE, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-tex', 'pending');
  const desk = page.locator('.desk');
  const flat = await tokenColour(page, DESK_FLAT);
  expect(await desk.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(flat);
  expect(await tileOpacity(page)).toBe('0');
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(flat);
  await drainShifts(page);
  release();
  await expect(page.locator('html')).toHaveAttribute('data-tex', 'ready', { timeout: 3_000 });
  expect(sumShifts(await drainShifts(page))).toBe(0);
});

test('textures failed: flat colours stay, nothing moves', async ({ page }) => {
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(DESK_OR_PANEL, async (route) => {
    await held;
    await route.fulfill({ status: 404 });
  });
  await recordShifts(page);
  await page.goto(PROOF_PAGE, { waitUntil: 'domcontentloaded' });
  await drainShifts(page);
  release();
  await expect(page.locator('html')).toHaveAttribute('data-tex', 'ready', { timeout: 3_000 });
  expect(await page.locator('.desk').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
    await tokenColour(page, DESK_FLAT),
  );
  expect(sumShifts(await drainShifts(page))).toBe(0);
});

test('desk is fixed, never background-attachment fixed', async ({ page }) => {
  await page.goto(PROOF_PAGE);
  const desk = await page.locator('.desk').evaluate((el) => {
    const style = getComputedStyle(el);
    return { position: style.position, height: el.getBoundingClientRect().height, inner: window.innerHeight };
  });
  expect(desk.position).toBe('fixed');
  expect(Math.abs(desk.height - desk.inner)).toBeLessThanOrEqual(1);
  const fixedAttachment = await page.evaluate(() =>
    [document.documentElement, ...document.querySelectorAll('*')].some((el) =>
      [getComputedStyle(el), getComputedStyle(el, '::before'), getComputedStyle(el, '::after')].some((s) =>
        s.backgroundAttachment.split(',').some((v) => v.trim() === 'fixed'),
      ),
    ),
  );
  expect(fixedAttachment).toBe(false);
});

for (const width of [1440, 390] as const) {
  test(`scroll keeps the frame at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(PROOF_PAGE);
    const before = await boxes(page);
    await page.evaluate(() => window.scrollBy(0, 600));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    expect(await boxes(page)).toEqual(before);
  });
}

// The fixed paper covers one viewport; the nav column's own sheet runs the page's whole height, so
// a full-page capture or an overscroll never shows the desk under the nav (raid leader r4).
test('the nav column is leather the whole page down', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(PROOF_PAGE);
  const sizes = await page.evaluate(() => {
    const column = document.querySelector('.paper-column')!.getBoundingClientRect();
    const tear = document.querySelector('.paper-column .tear-v')!.getBoundingClientRect();
    return {
      column: column.bottom - column.top,
      tear: tear.bottom,
      page: document.documentElement.scrollHeight,
    };
  });
  expect(sizes.page).toBeGreaterThan(900);
  expect(Math.abs(sizes.column - sizes.page)).toBeLessThanOrEqual(1);
  expect(Math.abs(sizes.tear - sizes.page)).toBeLessThanOrEqual(1);
});

test('print hides the book', async ({ page }) => {
  await page.goto(PROOF_PAGE);
  await page.emulateMedia({ media: 'print' });
  for (const layer of ['.desk', '.paper', '.paper-column']) {
    expect(await page.locator(layer).evaluate((el) => getComputedStyle(el).display), layer).toBe('none');
  }
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('scripting none shows tiles', async ({ page }) => {
    await page.goto(PROOF_PAGE);
    expect(await tileOpacity(page)).toBe('1');
  });
});
