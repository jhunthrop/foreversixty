// web/tests/e2e/book-modes.spec.ts
// The book's accessibility modes (spec 2026-12-08-book-redesign.md 3.15, styles/modes.css):
// forced colours drop every texture and keep the current door, the own row and focus visible;
// more contrast turns the tiles off and lifts the muted text; reduced motion leaves the drawer and
// the skeleton still; reduced transparency darkens the modal scrim.
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';

const PROOF_PAGE = '/tiers';
const TEXT_COLOUR = '#efe9e0';
const SOLID_SCRIM = 'rgba(10, 6, 4, 0.92)';

/** Appends an element with `className` (and `attrs`) to the page and returns one computed property. */
async function probe(
  page: Page,
  className: string,
  property: string,
  attrs: Record<string, string> = {},
): Promise<string> {
  return page.evaluate(
    ({ className, property, attrs }) => {
      const el = document.createElement('div');
      el.className = className;
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
      document.querySelector('main')?.append(el);
      const value = getComputedStyle(el).getPropertyValue(property);
      el.remove();
      return value;
    },
    { className, property, attrs },
  );
}

/** The value a system colour keyword computes to under the current emulation. */
async function systemColour(page: Page, keyword: string): Promise<string> {
  return page.evaluate((keyword) => {
    const el = document.createElement('div');
    el.style.backgroundColor = keyword;
    document.body.append(el);
    const value = getComputedStyle(el).backgroundColor;
    el.remove();
    return value;
  }, keyword);
}

test('forced colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto(PROOF_PAGE);
  for (const part of ['.desk', '.paper']) {
    expect(
      await page
        .locator(part)
        .first()
        .evaluate((el) => getComputedStyle(el).display),
    ).toBe('none');
  }
  const highlight = await systemColour(page, 'Highlight');
  const door = page.locator('.side .door[aria-current]').first();
  expect(await door.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(highlight);
  expect(await probe(page, 'ui-rank-row', 'border-left-width', { 'aria-current': 'true' })).toBe('3px');

  await page.keyboard.press('Tab');
  const focused = page.locator(':focus-visible');
  await expect(focused).toHaveCount(1);
  const outline = await focused.evaluate((el) => {
    const style = getComputedStyle(el);
    return { style: style.outlineStyle, width: style.outlineWidth };
  });
  expect(outline).toEqual({ style: 'solid', width: '2px' });
});

test('prefers contrast more', async ({ page }) => {
  await page.emulateMedia({ contrast: 'more' });
  await page.goto(PROOF_PAGE);
  const deskTile = await page
    .locator('.desk')
    .evaluate((el) => getComputedStyle(el, '::before').backgroundImage);
  expect(deskTile).toBe('none');
  expect(await probe(page, 'ui-surface', 'background-image')).toBe('none');
  const muted = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--color-muted').trim(),
  );
  expect(muted.toLowerCase()).toBe(TEXT_COLOUR);
});

test('reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(PROOF_PAGE);
  const drawerTransition = await page
    .locator('.side')
    .first()
    .evaluate((el) => getComputedStyle(el).transitionProperty);
  expect(drawerTransition).not.toContain('transform');
  expect(await probe(page, 'skeleton-block', 'animation-name')).toBe('none');
});

test('reduced transparency', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
  });
  await page.goto(PROOF_PAGE);
  expect(await probe(page, 'ui-scrim', 'background-color')).toBe(SOLID_SCRIM);
});
