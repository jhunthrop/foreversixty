// web/tests/e2e/support/shell.ts
// The left-nav shell (plan 2026-12-06-left-nav-shell.md) for specs that measure or drive it: the
// page column beside the side nav, which is what a page centres in now, and the phone Menu, which
// below 1024 is the only way to the account control and the character lookup.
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

/** Below 1024 the nav (with the account control and the lookup) is a sheet behind the Menu
 *  button: opens it once the button has hydrated. Does nothing from 1024, where the nav shows. */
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
