// web/tests/e2e/support/shell.ts
// The shell (plan 2026-12-06-left-nav-shell.md, top bar spec 2026-12-07-top-bar.md) for specs that
// measure or drive it: the page column beside the side nav, which is what a page centres in now,
// the phone Menu (the nav as a drawer below 1024) and the phone's Search button, which opens the
// top bar's lookup as a sheet. The account control is in the top bar at every width.
import { expect, type Page } from '@playwright/test';
import { PHONE_QUERY, SHELL_NAV_ID, SHELL_PAGE_ID } from '../../../src/lib/shell/config';

export interface ColumnBox {
  /** The column's left edge in the viewport. */
  x: number;
  width: number;
}

/** The page column's box: the viewport less the side nav (or the rail) from 1024, the whole
 *  width below it. */
export async function pageColumn(page: Page): Promise<ColumnBox> {
  const box = await page.locator(`#${SHELL_PAGE_ID}`).boundingBox();
  if (box === null) throw new Error(`#${SHELL_PAGE_ID} is not rendered`);
  return { x: box.x, width: box.width };
}

/** How far `box` sits from centre in the page column: 0 when its margins match. */
export async function offCentre(page: Page, box: { x: number; width: number }): Promise<number> {
  const column = await pageColumn(page);
  const left = box.x - column.x;
  const right = column.x + column.width - (box.x + box.width);
  return Math.abs(left - right);
}

/** Below 1024 the nav's doors are a sheet behind the Menu button: opens it once the button has
 *  hydrated. Does nothing from 1024, where the nav shows. */
export async function openPhoneNav(page: Page): Promise<void> {
  const phone = await page.evaluate((query) => window.matchMedia(query).matches, PHONE_QUERY);
  if (!phone) return;
  const button = page.getByTestId('menu-button');
  await expect(page.locator('astro-island[ssr]:has([data-testid="menu-button"])')).toHaveCount(0);
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator(`#${SHELL_NAV_ID}`)).toBeInViewport();
}

/** Closes the phone sheet if it is open (Escape, as a player would). Does nothing from 1024. */
export async function closePhoneNav(page: Page): Promise<void> {
  const button = page.getByTestId('menu-button');
  if (!(await button.isVisible()) || (await button.getAttribute('aria-expanded')) !== 'true') return;
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
}

/** Below 1024 the top bar's lookup is a sheet behind its Search button: opens it once the bar is
 *  wired. Does nothing from 1024, where the lookup shows in the bar. */
export async function openPhoneSearch(page: Page): Promise<void> {
  const phone = await page.evaluate((query) => window.matchMedia(query).matches, PHONE_QUERY);
  if (!phone) return;
  await expect(page.locator('[data-top-bar][data-header-wired]')).toHaveCount(1);
  const button = page.getByTestId('top-search-button');
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await expect(page.getByTestId('site-search-input')).toBeFocused();
}

/** The side nav's width at the page's viewport, styles/shell.css `--nav-w` (dark ledger: 272 px
 *  from 1280, 296 px from 1760, the 72 px rail from 1024), read from the page so no spec restates it. */
export async function navWidth(page: Page): Promise<number> {
  const value = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--nav-w'),
  );
  const px = Number.parseFloat(value);
  if (!Number.isFinite(px)) throw new Error(`--nav-w is not a length: "${value}"`);
  return px;
}
