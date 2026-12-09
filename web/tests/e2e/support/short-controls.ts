// web/tests/e2e/support/short-controls.ts
// The touch floor (owner ruling 2026-12-09): an interactive target is at least 44 px on a touch
// (coarse) pointer; a 40 px visual button may reach it with a padded hit area, the `::after` of
// .ui-hit (ui/button.css). On a fine pointer a control keeps its 40 px look (32 px from 1024, which
// no test here reaches). shortControls lists the visible controls in a scope under the floor, by
// test id or text; hitHeight and hitBox measure one target the same way.
import type { Locator, Page } from '@playwright/test';

/** The floor on a coarse pointer (the mobile project). */
export const MIN_TARGET_PX = 44;
/** The floor on a fine pointer below 1024 (the desktop project at a phone width). */
export const MIN_FINE_TARGET_PX = 40;

const CONTROLS =
  'button, select, input:not([type="checkbox"]), textarea, a:not(.prose-forever a), label:has(input[type="checkbox"]), [role="radio"]';

/** The floor that applies to the page's pointer. */
export async function minTarget(page: Page): Promise<number> {
  const coarse = await page.evaluate(() => window.matchMedia('(pointer: coarse)').matches);
  return coarse ? MIN_TARGET_PX : MIN_FINE_TARGET_PX;
}

/** A target's box, its height counting an absolutely placed `::after` hit area. */
export async function hitBox(target: Locator): Promise<{ width: number; height: number }> {
  return target.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const after = getComputedStyle(node, '::after');
    const padded = after.position === 'absolute' ? parseFloat(after.height) || 0 : 0;
    return { width: box.width, height: Math.max(box.height, padded) };
  });
}

/** A target's height, counting its padded hit area. */
export async function hitHeight(target: Locator): Promise<number> {
  return (await hitBox(target)).height;
}

export async function shortControls(scope: Locator): Promise<string[]> {
  const min = await minTarget(scope.page());
  return scope.locator(CONTROLS).evaluateAll(
    (nodes, floor) =>
      nodes
        .filter((node) => {
          const box = node.getBoundingClientRect();
          return box.width > 0 && box.height > 0 && getComputedStyle(node).visibility !== 'hidden';
        })
        .filter((node) => {
          const own = node.getBoundingClientRect().height;
          const after = parseFloat(getComputedStyle(node, '::after').height) || 0;
          return Math.max(own, after) < floor;
        })
        .map(
          (node) =>
            `${node.getAttribute('data-testid') ?? node.textContent?.trim()}: ${node.getBoundingClientRect().height}`,
        ),
    min,
  );
}
