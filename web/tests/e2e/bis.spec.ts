// web/tests/e2e/bis.spec.ts
// The Best in slot page on the in-game paperdoll (design/specs/2026-11-09-directions.md,
// Paperdoll): the index links to a spec page; one island owns faction and band, switched from the
// control bar with no reload; the frame draws a button per filled slot, its client tooltip floats
// beside the socket (mock 06-paperdoll) and the readout under the frame says what the pick is worth
// and lists its runners-up; the centre holds What to stack; the itinerary lists every pick by
// where it drops, each a hover target in the shared tooltip; What to stack carries the top weights
// and sends the rest to the sim; the controls and the sim link fit a 390 px phone. Picks come from
// the published nightly data, so the assertions read shapes and known copy, never a pinned item.
import type { Page } from '@playwright/test';
import { test, expect } from './support/test';
import { unrankedBisRoute } from './support/bis-file';
import { openBis, waitForBis, chooseControl } from './support/bis-page';
import { signInWith } from './support/selector';

/** Set once per page load; a full navigation wipes it, so reading it back proves "no reload". */
async function markNoReload(page: Page): Promise<void> {
  await page.evaluate(() => {
    (window as unknown as { __noReloadMarker?: boolean }).__noReloadMarker = true;
  });
}

async function expectNoReloadSoFar(page: Page): Promise<void> {
  const marker = await page.evaluate(
    () => (window as unknown as { __noReloadMarker?: boolean }).__noReloadMarker,
  );
  expect(marker).toBe(true);
}

test('BiS: index links to a spec, faction and band controls switch the doll with no reload', async ({
  page,
}) => {
  await page.goto('/bis');
  await expect(page.getByRole('heading', { name: 'Best in slot', level: 1 })).toBeVisible();
  const marksmanshipLink = page.locator('a[href^="/bis/hunter/marksmanship"]').first();
  await expect(marksmanshipLink).toBeVisible();
  await marksmanshipLink.click();
  await expect(page).toHaveURL(/\/bis\/hunter\/marksmanship/);
  await waitForBis(page);

  const root = page.getByTestId('bis-page');
  await expect(root).toHaveAttribute('data-bis-faction', 'alliance');
  await expect(page.locator('[data-testid^="bis-band-alliance-"]')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Marksmanship Hunter BiS/);
  // Every filled slot is a button on the frame, named by its slot and item.
  const slots = page.locator('[data-testid^="paperdoll-frame-slot-"]');
  expect(await slots.count()).toBeGreaterThan(8);
  await expect(slots.first()).toHaveAttribute('aria-label', /^[A-Z][a-z ]+: \S/);

  await markNoReload(page);
  await chooseControl(page, 'faction', 'horde');
  await expect(root).toHaveAttribute('data-bis-faction', 'horde');
  await expect(page).toHaveURL(/[?&]faction=horde/);
  await expectNoReloadSoFar(page);

  await chooseControl(page, 'faction', 'alliance');
  await chooseControl(page, 'band', '30');
  const band30 = page.getByTestId('bis-band-alliance-30');
  await expect(band30).toBeVisible();
  await expect(page).toHaveURL(/\/bis\/hunter\/marksmanship(\?[^#]*)?#levels-30-39$/);
  await expectNoReloadSoFar(page);
  // Band 30's picks include a quest reward: the itinerary has its Quest stop.
  await expect(band30.getByTestId('bis-itinerary')).toContainText('Quest');
});

test('BiS: a spec with no ranked list yet shows the empty state, not a 404', async ({ page }) => {
  const route = unrankedBisRoute();
  test.skip(route === undefined, 'every written spec has a ranked list');
  const response = await page.goto(route!);
  expect(response?.status()).toBe(200);
  await expect(page.getByTestId('bis-empty-state')).toBeVisible();
  await expect(page.getByTestId('bis-empty-state')).toContainText('No leveling BiS list yet');
});

test('BiS: a slot shows its item in the readout, its tooltip floats beside the socket', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'hover is a mouse');
  await openBis(page, '/bis/hunter/beast-mastery');
  const readout = page.getByTestId('bis-alternatives');
  const first = page.locator('[data-testid^="paperdoll-frame-slot-"][aria-pressed="true"]');
  const firstItem = (await first.getAttribute('aria-label'))!.split(': ')[1]!;
  await expect(readout).toContainText(firstItem);
  // The readout says what the pick is worth, never "+0.0".
  await expect(readout.getByTestId('bis-slot-gain')).toHaveText(/\S/);
  await expect(page.getByTestId('bis-page')).not.toContainText('+0.0 DPS');

  // Hover another slot: the readout swaps and the page's one tooltip floats beside the socket.
  const back = page.getByTestId('paperdoll-frame-slot-back');
  const backItem = (await back.getAttribute('aria-label'))!.split(': ')[1]!;
  await back.hover();
  await expect(back).toHaveAttribute('aria-pressed', 'true');
  await expect(readout).toContainText(backItem);
  await expect(page.locator('#bis-item-tooltip')).toContainText(backItem);
  await page.mouse.move(0, 0);

  // The itinerary's names open the same floating tooltip.
  const row = page.getByTestId('bis-itinerary').locator('[data-testid^="item-hover-"]').first();
  const rowName = (await row.innerText()).trim();
  await row.hover();
  const floating = page.locator('#bis-item-tooltip');
  await expect(floating).toBeVisible();
  await expect(floating).toContainText(rowName);
  await page.mouse.move(0, 0);
  await expect(floating).toBeHidden();
});

test('BiS: a covered off hand says the two-hander takes it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a click on the frame socket');
  await openBis(page, '/bis/hunter/beast-mastery');
  const offHand = page.getByTestId('paperdoll-frame-slot-off_hand');
  test.skip((await offHand.count()) === 0, 'no two-hander on this band with the current data');
  await offHand.click();
  await expect(page.getByTestId('bis-alternatives')).toContainText(
    /is a two-hander: the off hand stays empty\./,
  );
});

test('BiS: What to stack lists the top weights, what 1.00 is worth, and sends the rest to the sim', async ({
  page,
}) => {
  await openBis(page, '/bis/hunter/marksmanship?band=60');
  const weights = page.getByTestId('bis-weights');
  await expect(weights).toBeVisible();
  const rows = weights.locator('[data-testid^="bis-weight-row-"]');
  await expect(rows).toHaveCount(4);
  // The frame's centre (mock 06-paperdoll): the top stat is 1.00, its error in the row's title.
  await expect(page.locator('[data-region="paperdoll-centre"]').getByTestId('bis-weights')).toBeVisible();
  await expect(rows.first().locator('dd')).toHaveText('1.00');
  await expect(rows.first()).toHaveAttribute('title', /^1\.00 ±(\d\.\d\d|<0\.01)$/);
  await expect(weights.getByTestId('bis-weights-unit')).toHaveText(/^1\.00 = \d\.\d\d\d DPS$/);
  await expect(page.getByTestId('bis-weights-sim-link')).toHaveAttribute('href', /^\/sim\/weights\?code=/);
  // No other addon is ever named (owner rule, 2026-09-30).
  await expect(page.getByTestId('bis-page')).not.toContainText(/Pawn/);
});

test('BiS: Where to go links each stop of the itinerary', async ({ page }) => {
  await openBis(page, '/bis/hunter/beast-mastery');
  const links = page.getByTestId('bis-where-table').locator('a[href^="#stop-"]');
  expect(await links.count()).toBeGreaterThan(1);
  // A table row per source; sources in one place share its stop (quests in one zone, say).
  const stops = new Set(await links.evaluateAll((all) => all.map((link) => link.getAttribute('href'))));
  await expect(page.getByTestId('bis-itinerary').locator('h2')).toHaveCount(stops.size);
  const target = (await links.first().getAttribute('href'))!.slice(1);
  await expect(page.locator(`#${target}`)).toHaveCount(1);
});

test.describe('the controls at 390', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('show all five bands, 44 px tall, with the selected one checked', async ({ page }) => {
    await page.goto('/bis/mage/fire?band=60');
    await waitForBis(page);
    await page.getByTestId('bis-controls').locator('[data-control-bar-toggle]').click();
    for (const band of [20, 30, 40, 50, 60]) {
      const option = page.getByTestId(`control-band-${band}`);
      await expect(option).toBeInViewport({ ratio: 1 });
      const box = await option.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(390);
    }
    await expect(page.getByTestId('control-band-60')).toHaveAttribute('aria-checked', 'true');
  });

  test('show the compact frame, its list and the sim link inside the page', async ({ page }) => {
    await openBis(page, '/bis/warrior/fury');
    await expect(page.locator('.pdf-frame')).toBeVisible();
    await expect(page.locator('[data-testid^="paperdoll-list-slot-"]').first()).toBeVisible();
    const link = page.locator('[data-testid="bis-sim-link"]:visible');
    await expect(link).toHaveCount(1);
    const box = await link.boundingBox();
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(390);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(390);
  });
});

test('BiS: an item icon that fails to load draws the dark socket, never a broken image', async ({ page }) => {
  await page.route('**/icons/*.webp', (route) => route.fulfill({ status: 404, body: '' }));
  await openBis(page, '/bis/hunter/marksmanship?band=60');
  const doll = page.getByTestId('bis-doll');
  await expect(doll.locator('[data-icon-socket]:visible').first()).toBeVisible();
  await expect(doll.locator('img[data-icon]:visible')).toHaveCount(0);
});

// The book's BiS page (design/specs/2026-12-08-book-redesign.md 4.3): the well, the slots, the bar.
const FURY = '/bis/warrior/fury?band=60';
const centre = (page: Page) => page.locator('[data-region="paperdoll-centre"]');

test.describe('the well and the frame at 1440', () => {
  test.skip(({ isMobile }) => isMobile, 'a mouse on the named frame');
  test.use({ viewport: { width: 1440, height: 1000 } });

  test('the well is never empty', async ({ page }) => {
    await openBis(page, FURY);
    // The runners-up stand under the frame, whole: no name or source is cut (wow-player r2).
    const alternatives = page.getByTestId('bis-alternatives');
    await expect(alternatives).toContainText('Next best, with the DPS each loses');
    const rows = alternatives.locator('li');
    expect(await rows.count()).toBeGreaterThan(0);
    expect(await rows.count()).toBeLessThanOrEqual(3);
    await expect(rows.first()).toContainText(/(−\d+\.\d DPS|Same)$/);
    const cut = await rows
      .locator('a, small')
      .evaluateAll((nodes) =>
        nodes.filter((node) => node.scrollWidth > node.clientWidth + 1).map((node) => node.textContent),
      );
    expect(cut).toEqual([]);
  });

  test('a filter that empties the doll says so and turns every source back on', async ({ page }) => {
    await openBis(page, '/bis/hunter/marksmanship?band=20&sources=pvp');
    const empty = centre(page).getByTestId('bis-well-empty');
    await expect(empty).toContainText('Nothing in these sources for this band.');
    await expect(page.getByTestId('bis-where-empty')).toBeVisible();
    await empty.getByRole('button', { name: /Show all sources/ }).click();
    await expect(page.getByTestId('bis-alternatives')).toBeVisible();
  });

  test('hover and keyboard swap the readout', async ({ page }) => {
    await openBis(page, FURY);
    const itemOf = async (slot: string) =>
      (await page.getByTestId(`paperdoll-frame-slot-${slot}`).getAttribute('aria-label'))!.split(': ')[1]!;
    const readout = page.getByTestId('bis-alternatives');
    await page.getByTestId('paperdoll-frame-slot-hands').hover();
    await expect(readout).toContainText(await itemOf('hands'));
    const feet = page.getByTestId('paperdoll-frame-slot-feet');
    await feet.focus();
    await expect(feet).toHaveAttribute('aria-pressed', 'true');
    await expect(readout).toContainText(await itemOf('feet'));
  });

  test('empty slots show the glyph at 35%', async ({ page }) => {
    await openBis(page, FURY);
    // A list names no shirt or tabard; the client draws those slots' glyphs, and so does the frame.
    for (const slot of ['shirt', 'tabard']) {
      const empty = page.getByTestId(`paperdoll-frame-empty-${slot}`);
      await expect(empty).toBeVisible();
      const glyph = await empty.locator('.pdf-glyph').evaluate((el) => {
        const after = getComputedStyle(el, '::before');
        return {
          opacity: after.opacity,
          mask: after.maskImage || after.getPropertyValue('-webkit-mask-image'),
        };
      });
      expect(glyph.opacity).toBe('0.35');
      expect(glyph.mask).toContain(`slot-glyphs/${slot}.svg`);
    }
  });

  // Mock 06-paperdoll sets spec, level and faction on one row, then gear, race and All sources.
  test('control bar sets the choices in two rows at 1440', async ({ page }) => {
    await openBis(page, FURY);
    const bar = page.getByTestId('bis-controls');
    const topOf = (selector: string) =>
      bar
        .locator(selector)
        .evaluateAll((all) =>
          all
            .filter((el) => (el as HTMLElement).offsetParent !== null)
            .map((el) => Math.round(el.getBoundingClientRect().top)),
        );
    const choices = await topOf('.ui-cbar-group > [role="radiogroup"]');
    expect(choices.length).toBe(4);
    const firstRow = choices.slice(0, 3);
    expect(Math.max(...firstRow) - Math.min(...firstRow)).toBeLessThanOrEqual(2);
    // Gear starts the second row, under the first.
    expect(choices[3]!).toBeGreaterThan(Math.max(...firstRow) + 20);
    const race = (await page.getByTestId('control-caption-race').boundingBox())!;
    const sources = (await page.getByTestId('bis-sources-button').boundingBox())!;
    expect(Math.abs(race.y + race.height / 2 - (sources.y + sources.height / 2))).toBeLessThanOrEqual(2);
    await expect(page.getByTestId('control-caption-band')).toHaveText('Level');
    await expect(page.getByTestId('control-caption-preset')).toHaveText('Gear');
    await expect(page.getByTestId('control-caption-race')).toHaveText(/ · (best, [\d.]+%|[\d.]+% under .+)$/);
  });
});

test.describe('the list form at 390', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('tap selects on phone', async ({ page }) => {
    await openBis(page, `${FURY}&view=slot`);
    const rows = page.locator('[data-testid^="paperdoll-list-slot-"]');
    const boxes = await rows.evaluateAll((all) =>
      all.map((el) => el.getBoundingClientRect().toJSON() as DOMRect),
    );
    // One slot to a row under the compact frame (mock 02c-phone-bis).
    expect(new Set(boxes.map((box) => Math.round(box.left))).size).toBe(1);
    for (const box of boxes) expect(box.height).toBeGreaterThanOrEqual(44);
    const hands = page.getByTestId('paperdoll-list-slot-hands');
    await hands.tap();
    await expect(hands).toHaveAttribute('aria-pressed', 'true');
  });
});

test('faction follows the character', async ({ page }) => {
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
  await openBis(page, '/bis/warrior/fury');
  await expect(page.locator('[data-bis-faction]')).toHaveAttribute('data-bis-faction', 'horde');
  await expect(page.getByTestId('control-faction-horde')).toHaveAttribute('aria-checked', 'true');
});
