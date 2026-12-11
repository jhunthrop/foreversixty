// web/tests/e2e/bis-landing.spec.ts
// /bis in the flat system (design/specs/2026-11-07-bis-landing.md): the head, the bar with the tier
// list link and the class plate, signed out and signed in with the header selector stubbed. Raid
// first: every list is level 60, so the bar has no level range. Layout is the parity spec's job
// (parity-bis-landing.spec.ts); this spec pins the behaviour.
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { bisBand, readBisFile, readSpecCatalog } from './support/bis-file';
import {
  OBNOXIOUS,
  armoryPointer,
  keyOf,
  signInWith,
  signedOut,
  storePointer,
  type FixtureCharacter,
} from './support/selector';
import { ctaCopy } from '../../src/lib/addon/cta-copy';
import { landingCopy } from '../../src/lib/bis/landing-copy';

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const MIN_TOUCH_TARGET_PX = 44;

const WARRIOR_SPEC = 'warrior-fury';
const warriorBand = bisBand(WARRIOR_SPEC, 'alliance', 60, 'bare');
const sourcedPicks = (warriorBand.slots ?? []).filter((slot) => typeof slot.item_id === 'number');
const WORN_COUNT = 4;
const wornGear = Object.fromEntries(
  sourcedPicks.slice(0, WORN_COUNT).map((slot) => [slot.slot, slot.item_id as number]),
);

const FURY: FixtureCharacter = { ...OBNOXIOUS, level: 60, gear: wornGear };
const HUNTER: FixtureCharacter = {
  name: 'Quickshot',
  class: 'Hunter',
  spec: 'Marksmanship',
  level: 60,
  faction: 'horde',
  buildDaysAgo: 1,
};

const specRow = (page: Page, classSlug: string, specSlug: string) =>
  page.getByTestId(`bis-spec-row-${classSlug}/${specSlug}`);
const answer = (page: Page) => page.getByTestId('bis-answer');
const action = (page: Page) => page.getByTestId('bis-answer-button');

async function stubPublishedBis(page: Page, specs: string[]): Promise<void> {
  for (const spec of specs) {
    await page.route(`**/data/*/bis/${spec}.json`, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(readBisFile(spec)),
      }),
    );
  }
}

async function openSignedIn(
  page: Page,
  characters: FixtureCharacter[],
  specs = [WARRIOR_SPEC],
): Promise<void> {
  await signInWith(page, characters);
  await storePointer(page, armoryPointer(characters[0]!));
  await stubPublishedBis(page, specs);
  await page.goto('/bis');
  await expect(answer(page)).toHaveAttribute('data-state', 'ready');
}

async function choose(page: Page, character: FixtureCharacter): Promise<void> {
  await page.evaluate(() => {
    (window as unknown as { __kept: boolean }).__kept = true;
  });
  await page.getByTestId('character-selector').click();
  await page
    .getByTestId('selector-panel')
    .getByTestId(`selector-row-${keyOf(character)}`)
    .getByRole('button')
    .first()
    .click();
  await expect(page.getByTestId('selector-name')).toHaveText(character.name);
}

test.describe('signed out, desktop', () => {
  test.use({ viewport: DESKTOP });

  test.beforeEach(async ({ page }) => {
    await signedOut(page);
    await page.goto('/bis');
  });

  test('one Marcellus title, the levels and one Updated stamp, the tier list link, no answer', async ({
    page,
  }) => {
    const title = page.getByTestId('page-title');
    await expect(title).toHaveText('Best in slot');
    await expect(title).toHaveCSS('font-family', /Marcellus/);
    await expect(title).toHaveCSS('text-transform', 'none');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.getByTestId('bis-landing-updated')).toHaveCount(1);
    await expect(page.getByTestId('bis-index-tier-link')).toHaveAttribute('href', '/tiers');
    await expect(answer(page)).toBeHidden();
  });

  test('the bar has no level range and every spec row opens the spec page with no faction', async ({
    page,
  }) => {
    await expect(page.locator('[data-testid^="control-band-"]')).toHaveCount(0);
    await expect(page.getByTestId('bis-landing-bar')).toHaveAttribute('aria-label', landingCopy.barLabel);
    const rows = page.locator('a[data-testid^="bis-spec-row-"]');
    await expect(rows).toHaveCount(readSpecCatalog().length);
    for (const row of await rows.all()) {
      await expect(row).toHaveAttribute('href', /^\/bis\/[a-z]+\/[a-z-]+$/);
    }
  });

  test('an old ?band= link still opens the landing with the same spec links', async ({ page }) => {
    await page.goto('/bis?band=40');
    await expect(specRow(page, 'warrior', 'fury')).toHaveAttribute('href', '/bis/warrior/fury');
  });

  test('no spec row carries a role tag; every class has a crest and every spec an icon', async ({ page }) => {
    await expect(specRow(page, 'warrior', 'protection')).not.toContainText(/Tank|Healer/);
    await expect(specRow(page, 'priest', 'holy')).not.toContainText(/Tank|Healer/);
    await expect(
      page.locator('[data-testid^="bis-class-"] img.crest, [data-testid^="bis-class-"] img[src*="crests"]'),
    ).toHaveCount(9);
    await expect(page.locator('a[data-testid^="bis-spec-row-"] img')).toHaveCount(readSpecCatalog().length);
  });
});

test.describe('signed in, desktop', () => {
  test.use({ viewport: DESKTOP });

  test('the answer names the character, counts its level 60 list and has one sentence-case button', async ({
    page,
  }) => {
    await openSignedIn(page, [FURY]);
    await expect(answer(page)).toContainText(FURY.name);
    await expect(page.getByTestId('bis-answer-figure')).toContainText(`${WORN_COUNT}`);
    await expect(page.getByTestId('bis-answer-figure')).toContainText(`of ${sourcedPicks.length} slots`);
    await expect(action(page)).toHaveText('Fury gear for 60');
    await expect(action(page)).toHaveCSS('text-transform', 'none');
    await expect(action(page)).toHaveAttribute('href', '/bis/warrior/fury');
  });

  test('the character’s spec row is Yours', async ({ page }) => {
    await openSignedIn(page, [FURY]);
    await expect(specRow(page, 'warrior', 'fury')).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('[data-your-spec]:visible')).toHaveCount(1);
    await expect(specRow(page, 'mage', 'frost')).toHaveAttribute('href', '/bis/mage/frost');
  });

  test('a header switch moves the answer, the faction and Yours in place, with no reload', async ({
    page,
  }) => {
    await openSignedIn(page, [FURY, HUNTER], [WARRIOR_SPEC, 'hunter-marksmanship']);
    await choose(page, HUNTER);
    await expect(answer(page)).toContainText('Quickshot');
    await expect(action(page)).toHaveText('Marksmanship gear for 60');
    await expect(action(page)).toHaveAttribute('href', '/bis/hunter/marksmanship?faction=horde');
    await expect(specRow(page, 'mage', 'frost')).toHaveAttribute('href', '/bis/mage/frost?faction=horde');
    await expect(specRow(page, 'hunter', 'marksmanship')).toHaveAttribute('aria-current', 'true');
    await expect(specRow(page, 'warrior', 'fury')).not.toHaveAttribute('aria-current', 'true');
    expect(await page.evaluate(() => (window as unknown as { __kept?: boolean }).__kept)).toBe(true);
  });

  test('a stale sync relabels the count', async ({ page }) => {
    await openSignedIn(page, [{ ...FURY, buildDaysAgo: 19 }]);
    // The answer's one short line says the count is from the last sync (the head's compact contract).
    await expect(page.getByTestId('bis-answer-note')).toHaveText('Pieces you wore at the last sync');
  });

  test('with no gear on file the count is one sentence and a link, never a zero', async ({ page }) => {
    await openSignedIn(page, [{ ...FURY, gear: undefined, buildSource: 'blizzard' }]);
    await expect(answer(page)).toContainText(
      'Add the addon to see how many of these slots you already wear.',
    );
    await expect(
      answer(page).getByRole('link', { name: `${ctaCopy.getAddonAndCompanion} ›` }),
    ).toHaveAttribute('href', '/setup');
    await expect(page.getByTestId('bis-answer-figure')).toBeHidden();
    await expect(action(page)).toHaveText('Fury gear for 60');
  });

  test('a character below 60 gets one sentence, no count, and its spec’s level 60 list', async ({ page }) => {
    await openSignedIn(page, [{ ...FURY, level: 45 }]);
    await expect(answer(page)).toContainText(landingCopy.under20);
    await expect(page.getByTestId('bis-answer-figure')).toBeHidden();
    await expect(action(page)).toHaveText('Fury gear for 60');
  });
});

test.describe('phone', () => {
  test.use({ viewport: PHONE });

  test('nothing scrolls sideways and the spec rows are at least 44 px tall', async ({ page }) => {
    await signedOut(page);
    await page.goto('/bis');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(PHONE.width);
    for (const row of (await page.locator('a[data-testid^="bis-spec-row-"]').all()).slice(0, 6)) {
      expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET_PX);
    }
  });
});
