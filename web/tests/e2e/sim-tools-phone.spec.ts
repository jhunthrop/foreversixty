// web/tests/e2e/sim-tools-phone.spec.ts
// The four tool pages at phone width. Everything here is about layout and reach, not about
// the engine: a control that overflows the viewport or is under 44px tall is unusable, and
// nothing else in the suite measures that.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { apiUnreachable, expect, test } from './support/test';
import { openMoreSettings } from './support/sim-page';
import { minTarget } from './support/short-controls';

// Reads this spec does not answer go unanswered, as the API out of reach (support/test.ts).
test.beforeEach(({ page }) => apiUnreachable(page, '**/v1/builds?*'));

test.use({ viewport: { width: 360, height: 780 } });

const activeBuild = JSON.parse(
  readFileSync(path.join(import.meta.dirname, '..', '..', 'src', 'data', 'active-build.json'), 'utf8'),
) as { build: string };

const FURY = `FS1:${activeBuild.build}:warrior:orc:0/5530515/0:head=12640,main_hand=12784`;

async function load(page: Page, route: string): Promise<void> {
  await page.goto(route);
  await page.getByTestId('sim-addon-input').fill(FURY);
  await page.getByTestId('sim-addon-load').click();
  await expect(page.getByTestId('sim-character')).toBeVisible();
  // The nav's character selector starts as a server-rendered link and swaps in its button once
  // the island hydrates (below 1024 inside the closed Menu sheet). Waiting for that swap here,
  // rather than racing it, keeps the hit-target check below deterministic.
  await expect(page.getByTestId('character-selector')).toBeAttached();
}

const ROUTES = ['/sim/gear', '/sim/talents', '/sim/drops', '/sim/weights'] as const;

for (const route of ROUTES) {
  test(`${route} never scrolls sideways at 360px`, async ({ page }) => {
    await load(page, route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test(`${route} gives every control a 44px hit target`, async ({ page, hasTouch }) => {
    // A touch target: the site sizes its text links to 44 px for a coarse pointer
    // (`[@media(pointer:coarse)]:py-3`, as ui/Section's action link), so this runs where the
    // pointer is a finger, the phone project; a mouse at 360 px wide keeps the link's own height.
    test.skip(!hasTouch, 'a 44 px target is a touch rule');
    await load(page, route);
    // Two exceptions are borrowed from sim-phone.spec.ts's own targetsAreBigEnough, which
    // already audits this exact shared chrome (Base.astro's skip link, CharacterStrip,
    // SettingsBar, RequestDrawer) mounted on /sim: a naive per-element box check flags two
    // things that are not bugs -- the skip link, 1px until it takes focus (excluded here via
    // computed `clip-path`, Tailwind's sr-only technique, same as there), and a checkbox
    // whose 20px mark sits inside a `min-h-11` label that is the real hit target (measured
    // here via the wrapping `<label>`, same as there).
    //
    // Deliberate divergence from sim-phone.spec.ts (controller ruling, Task 21 fix round 1):
    // that file reads `Math.max(height, width) < target`, which passes a control that is
    // wide but short -- a 44x20 row clears it. This file requires BOTH dimensions to reach
    // 44px, on the substituted label where the checkbox substitution applies, never on the
    // hidden input itself. A future reader should not "fix" this file to match that one; the
    // two measure different things on purpose, and this is the stricter of the two.
    //
    // Fix round 2 removed the last of this spec's KNOWN_SMALL_TARGETS allowlist (Header's
    // "Logs", Footer's "About", Account.svelte's "Sign in", CharacterStrip's "Open in
    // planner" and SettingsBar's rotation link all now clear 44px), so the mechanism itself
    // went with it rather than standing empty -- a plain assertion reads cleaner than an
    // allowlist with nothing left to allow.
    const floor = await minTarget(page);
    const bad = await page.evaluate((min) => {
      const bad: string[] = [];
      for (const element of document.querySelectorAll('button, a[href], select, input, label')) {
        const box = element.getBoundingClientRect();
        if (box.width === 0 && box.height === 0) continue;
        if (getComputedStyle(element).clipPath !== 'none') continue;
        // A field label above its control (the shared Select's quiet-label) names it; the
        // field under it is the hit target, measured as itself.
        if (element instanceof HTMLLabelElement && element.htmlFor !== '') continue;
        const hitTarget =
          element instanceof HTMLInputElement &&
          element.type === 'checkbox' &&
          element.closest('label') !== null
            ? (element.closest('label') as HTMLElement)
            : element;
        const target = hitTarget.getBoundingClientRect();
        // A button's padded hit area (.ui-hit, ui/button.css) counts toward its height.
        const after = getComputedStyle(hitTarget, '::after');
        const padded = after.position === 'absolute' ? parseFloat(after.height) || 0 : 0;
        if (Math.max(target.height, padded) >= min && target.width >= min) continue;
        bad.push(element.outerHTML.slice(0, 80));
      }
      return bad;
    }, floor);

    expect(bad, 'a control is under 44px in some dimension').toEqual([]);
  });
}

test('the run bar stays reachable on /sim/gear after a run', async ({ page }) => {
  await load(page, '/sim/gear');
  await page.getByTestId('sim-search-add-16963').click();
  await page.getByTestId('sim-run-bulk').click();
  await expect(page.getByTestId('sim-combos')).toBeVisible({ timeout: 25_000 });
  await expect(page.getByTestId('sim-run-bulk')).toBeVisible();
});

// Task 5 (newcomer MAJOR, review.md:360-363; MINOR, review.md:365-370): the same three tool
// pages' help and run-bar controls, proven at the review's own 390x844 -- a second width
// alongside this file's 360x780 above, not a replacement for it, so a control that only
// just clears 44px at 360 is not quietly let off the hook at the size the review actually
// measured.
test.describe('touch help and hit targets at 390x844 (Task 5)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const route of ['/sim/gear', '/sim/talents', '/sim/drops'] as const) {
    test(`${route}: "more settings" relies on no hover-only title`, async ({ page }) => {
      await load(page, route);
      await openMoreSettings(page);
      // Scoped to the tool island, not `document` page-globally (fix round, Minor 2): a
      // `title=` added anywhere else on the page (header, tab strip, footer) by a sibling
      // lane would fail this spec with a failure that reads as this lane's own bug. The two
      // later cases in this file already scope to `sim-combos`, one level narrower still.
      const titled = await page
        .getByTestId('sim-tools-view')
        .evaluate((root) =>
          [...root.querySelectorAll('[title]')].map(
            (element) => element.getAttribute('data-testid') ?? element.outerHTML.slice(0, 60),
          ),
        );
      expect(titled, 'a control still relies on a hover-only title').toEqual([]);
    });
  }

  test('/sim/gear: after a run, the results carry no hover-only title', async ({ page }) => {
    await load(page, '/sim/gear');
    await page.getByTestId('sim-search-add-16963').click();
    await page.getByTestId('sim-run-bulk').click();
    await expect(page.getByTestId('sim-combos')).toBeVisible({ timeout: 25_000 });
    const titled = await page
      .getByTestId('sim-combos')
      .evaluate((element) => element.querySelectorAll('[title]').length);
    expect(titled, 'a control inside the results still relies on a hover-only title').toBe(0);
  });

  test('/sim/drops: after a run, a chip names its boss in visible text and the results carry no hover-only title', async ({
    page,
  }) => {
    await load(page, '/sim/drops');
    // Molten Core is gated ahead of today (phases.json), so "show unreleased content" is
    // what makes it pickable at all -- the same setup sim-drops.spec.ts's own "picking a
    // boss..." case uses.
    await page.getByTestId('sim-upcoming').check();
    await page.getByTestId('sim-source-raid:molten-core:11502').check();
    await page.getByTestId('sim-run-bulk').click();
    await expect(page.getByTestId('sim-drops-by-boss')).toBeVisible({ timeout: 25_000 });
    const titled = await page
      .getByTestId('sim-combos')
      .evaluate((element) => element.querySelectorAll('[title]').length);
    expect(titled, 'a control inside the results still relies on a hover-only title').toBe(0);
    // SubstitutionChips.svelte:55 carried the boss name in a `title` alongside the item; it
    // is now part of the chip's own visible text (substitutionChipLabel, combos.ts).
    await expect(page.getByTestId('sim-combo-row').first()).toContainText('Ragnaros');
  });
});
