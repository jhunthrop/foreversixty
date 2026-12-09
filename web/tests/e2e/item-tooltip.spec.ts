// web/tests/e2e/item-tooltip.spec.ts
// Lane web-item-tooltips: hovering an equipped item's icon anywhere on the site shows its
// real tooltip -- icon, stats and source -- the same way TalentCell's own tooltip already
// works for talents (tenet 2, "an item is never just a name"). Runs against the default
// fixture suite.
//
// Planner rebuild spec §11 (owner ruling): GearPanel left the planner page entirely, so
// this file's own planner-gear tooltip coverage went with it; the BiS page's delegated
// tooltip host below is untouched by that ruling and remains this file's full coverage.
import type { Locator, Page } from '@playwright/test';
import { expect, test } from './support/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ACTIVE_BUILD } from './support/active-build';
import { bisBand } from './support/bis-file';
import { REPO_ROOT } from './support/parity';

// Lane bis-tooltip-host (2026-09-29): /bis/<class>/<spec> no longer wraps each row in its
// own ItemHover island -- one shared BisTooltipHost island now delegates hover/focus/tap
// for the whole page (BisTooltipHost.svelte), so this contract needs its own coverage
// against real delegated listeners rather than one Svelte instance per row.
/** A gear row's item name alone -- the row's hover target wraps its slot label, "New"
 *  pill, stat line and source line too, none of which the tooltip repeats. Matches either
 *  a main pick's own name (`.gear-row-name`) or an alternative's (`.gear-row-alt-name`,
 *  fix round 1: real bands now publish alternatives, so the page's own `[data-testid^=
 *  "item-hover-"]` hosts are no longer main picks exclusively). */
async function rowItemName(row: Locator): Promise<string> {
  return (await row.innerText()).trim();
}

/** The BiS page's itinerary (round 5): every pick as a row whose name is a hover target. The
 *  paperdoll frame shows its own slot's tooltip in place, so the floating one is the host's. */
function firstVisibleBand(page: Page) {
  return page.getByTestId('bis-itinerary');
}

/** The page's one floating tooltip (BisTooltipHost's fixed id); the frame's centre is another. */
function floatingTooltip(page: Page) {
  return page.locator('#bis-item-tooltip');
}

test.describe('the BiS page shares one tooltip host across every row', () => {
  test('hovering a slot’s icon shows the item tooltip with icon, stats and level', async ({ page }) => {
    await page.goto('/bis/hunter/marksmanship');
    // The shared host is a client:idle island: hover is only delegated once it has mounted, so
    // wait for its ready marker rather than racing hydration.
    await page.locator('html[data-tooltip-host="ready"]').waitFor({ state: 'attached' });
    const band = firstVisibleBand(page);
    await expect(band).toBeVisible();

    // The picks are the nightly's, so the test reads the first pill's item name off the
    // page and expects the tooltip to carry that name plus a real stat line.
    const icon = band.locator('[data-testid^="item-hover-"]').first();
    await expect(icon).toBeVisible();
    const itemName = await rowItemName(icon);
    expect(itemName.length).toBeGreaterThan(0);
    await expect(floatingTooltip(page)).toBeHidden();

    // Hover the name text itself, not the host's own bounding-box centre (fix round 1: a
    // pick's host can carry alternatives below it, so its centre is not a safe hover point
    // to assume).
    await icon.hover();
    const tooltip = floatingTooltip(page);
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toContainText(itemName);
    await expect(tooltip).toContainText(/Requires Level \d+|Item Level \d+|\+\d+ /);
    const tooltipId = await tooltip.getAttribute('id');
    expect(tooltipId).not.toBeNull();
    await expect(icon).toHaveAttribute('aria-describedby', tooltipId!);

    await page.mouse.move(0, 0);
    await expect(tooltip).toBeHidden();
  });

  test('keyboard focus opens the tooltip and Escape closes it', async ({ page }) => {
    await page.goto('/bis/hunter/marksmanship');
    // The shared host is a client:idle island; it opens for an already-focused row on
    // mount, but waiting for its ready marker keeps this test free of that race entirely.
    await page.locator('html[data-tooltip-host="ready"]').waitFor({ state: 'attached' });
    // A row's name is a tab stop: focusing it opens the tooltip of its item.
    const icon = firstVisibleBand(page).locator('[data-testid^="item-hover-"][tabindex="0"]').first();

    await icon.focus();
    const tooltip = floatingTooltip(page);
    await expect(tooltip).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(tooltip).toBeHidden();
  });

  test('only one tooltip is open at a time across the page’s delegated host', async ({ page }) => {
    await page.goto('/bis/hunter/marksmanship');
    // The shared host is a client:idle island: hover is only delegated once it has mounted, so
    // wait for its ready marker rather than racing hydration.
    await page.locator('html[data-tooltip-host="ready"]').waitFor({ state: 'attached' });
    const pills = firstVisibleBand(page).locator('[data-testid^="item-hover-"]');
    const firstIcon = pills.nth(0);
    const secondIcon = pills.nth(1);
    const firstName = await rowItemName(firstIcon);
    const secondName = await rowItemName(secondIcon);
    expect(secondName).not.toBe(firstName);

    await firstIcon.hover();
    await expect(floatingTooltip(page)).toBeVisible();
    await expect(floatingTooltip(page)).toContainText(firstName);

    await secondIcon.hover();
    await expect(floatingTooltip(page)).toHaveCount(1);
    await expect(floatingTooltip(page)).toContainText(secondName);
  });

  // Tooltip-polish brief item 5 (owner screenshot 2026-09-29): the panel never extends below
  // the viewport -- lib/items/tooltip-position.ts flips it above the anchor, or clamps and
  // scrolls internally when neither side fits. A row anywhere in the middle of the page never
  // exercises that path (Playwright centers whatever it hovers), so this forces the anchor to
  // the very bottom edge of the viewport first.
  test('a row pinned to the bottom edge of the viewport opens the tooltip without spilling past it', async ({
    page,
  }) => {
    await page.goto('/bis/hunter/marksmanship');
    // The shared host is a client:idle island: hover is only delegated once it has mounted, so
    // wait for its ready marker rather than racing hydration.
    await page.locator('html[data-tooltip-host="ready"]').waitFor({ state: 'attached' });
    const band = firstVisibleBand(page);
    await expect(band).toBeVisible();
    const icon = band.locator('[data-testid^="item-hover-"]').last();
    await expect(icon).toBeVisible();

    // `block: 'end'` aligns the anchor's own bottom edge with the viewport's bottom edge --
    // the same "nothing below it" case a long band list's last row hits on a short viewport,
    // without needing a fixture tall enough to push a real row there on its own.
    await icon.evaluate((el) => el.scrollIntoView({ block: 'end' }));
    await icon.hover();

    const tooltip = floatingTooltip(page);
    await expect(tooltip).toBeVisible();
    const box = await tooltip.boundingBox();
    const viewport = page.viewportSize();
    expect(box).not.toBeNull();
    expect(viewport).not.toBeNull();
    // The +1 covers sub-pixel rounding between the two measurements, nothing more.
    expect(box!.y + box!.height).toBeLessThanOrEqual(viewport!.height + 1);
  });
});

// Book spec 3.10: the item tooltip keeps the client's dark frame, never the leather or the paper.
test('the item tooltip keeps the game look: its ground and edge, no texture', async ({ page }) => {
  await page.goto('/bis/hunter/marksmanship');
  await page.locator('html[data-tooltip-host="ready"]').waitFor({ state: 'attached' });
  const icon = firstVisibleBand(page).locator('[data-testid^="item-hover-"][tabindex="0"]').first();
  await icon.focus();
  const tooltip = floatingTooltip(page);
  await expect(tooltip).toBeVisible();
  const look = await tooltip.evaluate((el) => {
    const style = getComputedStyle(el);
    return { ground: style.backgroundColor, edge: style.borderTopColor, texture: style.backgroundImage };
  });
  expect(look).toEqual({ ground: 'rgb(6, 9, 20)', edge: 'rgb(139, 143, 156)', texture: 'none' });
});

// Book spec 4.3 and tenet 8: the well's tooltip words every line the client does, from item data
// only: the ratings by their client names, the bind line, Requires Level. Three slot kinds.
interface ItemRow {
  id: number;
  name: string;
  stats: Record<string, number>;
  bonding: 'pickup' | 'equip' | 'use' | null;
  required_level: number;
}

const CLIENT_RATING: Readonly<Record<string, string>> = { crit: 'Critical Strike Rating', hit: 'Hit Rating' };
const BIND_LINE: Readonly<Record<string, string>> = {
  pickup: 'Binds when picked up',
  equip: 'Binds when equipped',
  use: 'Binds when used',
};
const SLOT_KINDS: readonly (readonly string[])[] = [
  ['head', 'shoulder', 'chest', 'legs', 'hands', 'feet', 'wrist', 'waist', 'back'],
  ['neck', 'finger1', 'finger2'],
  ['trinket1', 'trinket2'],
];

test('the well words ratings, the bind line and Requires Level as the client does', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'the frame shows from 423 px; a phone has the list form');
  const file = path.join(REPO_ROOT, 'data/builds', ACTIVE_BUILD, 'items/warrior.json');
  const items = new Map(
    (JSON.parse(readFileSync(file, 'utf8')) as { items: ItemRow[] }).items.map((item) => [item.id, item]),
  );
  const picks = new Map(
    (bisBand('warrior-fury', 'alliance', 60).slots ?? []).map((slot) => [
      slot.slot,
      items.get(slot.item_id ?? 0),
    ]),
  );
  const rated = (item: ItemRow | undefined): item is ItemRow =>
    item !== undefined && Object.keys(item.stats).some((stat) => stat in CLIENT_RATING);
  const chosen = SLOT_KINDS.map((slots) => slots.find((slot) => rated(picks.get(slot))));
  expect(chosen.filter(Boolean).length).toBeGreaterThanOrEqual(2);

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/bis/warrior/fury?band=60');
  await expect(page.locator('html[data-bis-pending]')).toHaveCount(0);
  const tooltip = page.locator('[data-region="paperdoll-centre"]').getByTestId('item-tooltip');
  for (const slot of chosen) {
    if (slot === undefined) continue;
    const item = picks.get(slot)!;
    await page.getByTestId(`paperdoll-frame-slot-${slot}`).hover();
    await expect(tooltip).toContainText(item.name);
    for (const [stat, label] of Object.entries(CLIENT_RATING)) {
      if (item.stats[stat] !== undefined)
        await expect(tooltip).toContainText(`+${item.stats[stat]} ${label}`);
    }
    if (item.bonding !== null) await expect(tooltip).toContainText(BIND_LINE[item.bonding]!);
    if (item.required_level > 1) await expect(tooltip).toContainText(`Requires Level ${item.required_level}`);
    await expect(tooltip).not.toContainText(/Crit rating|Hit rating/);
  }
});
