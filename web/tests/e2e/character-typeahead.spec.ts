// web/tests/e2e/character-typeahead.spec.ts
// The suggestion list under both character lookup boxes (design/specs/2026-10-15-character-
// typeahead.md): the lookup page's full box and the side nav's search, which below 1024 is in
// the phone Menu's sheet. GET /v1/characters/search is routed to a fixture of three rows -- two with a
// class and level, one with nulls -- and to nothing for "zz".
import type { Locator, Page } from '@playwright/test';
import { expect, test } from './support/test';
import { assertNoHorizontalScroll } from './support/phone-scroll';
import { openPhoneSearch } from './support/shell';
import { CHARACTER_PATH, stubCharacter } from './support/character-fixture';

const ROWS = [
  {
    key: 'us/hardcore/elyra-duskvale',
    region: 'us',
    ruleset: 'hardcore',
    name: 'Elyra Duskvale',
    class: 'Priest',
    level: 60,
    spec: 'Shadow',
  },
  {
    key: 'us/normal/bolt',
    region: 'us',
    ruleset: 'normal',
    name: 'Bolt',
    class: 'Mage',
    level: 58,
    spec: 'Fire',
  },
  { key: 'eu/pvp/bo', region: 'eu', ruleset: 'pvp', name: 'Bo', class: null, level: null, spec: null },
];

async function stubSearch(page: Page): Promise<string[]> {
  const asked: string[] = [];
  await page.route('**/v1/characters/search*', (route) => {
    const url = new URL(route.request().url());
    asked.push(url.search);
    const rows = url.searchParams.get('q') === 'zz' ? [] : ROWS;
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, data: { rows }, error: null, request_id: 'r' }),
    });
  });
  return asked;
}

/** Typing before the page's script has wired the form reaches no listener. */
async function wired(page: Page): Promise<void> {
  await expect(page.locator('form[data-character-search]:not([data-typeahead-wired])')).toHaveCount(0);
}

// The character rows (the top bar's list also ends with its "All results" row).
const options = (scope: Locator): Locator => scope.locator('a[role="option"]:not(.typeahead-all)');

async function expectThreeRows(scope: Locator): Promise<void> {
  const rows = options(scope);
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0).locator('img')).toHaveAttribute('src', '/icons/hd/crests/priest.webp');
  await expect(rows.nth(0)).toContainText('Elyra Duskvale');
  await expect(rows.nth(0)).toContainText('Shadow Priest · 60');
  await expect(rows.nth(0)).toContainText('US Hardcore');
  await expect(rows.nth(1).locator('img')).toHaveAttribute('src', '/icons/hd/crests/mage.webp');
  // A row with no class draws the neutral crest (one crest language), never a class's.
  await expect(rows.nth(2).locator('img')).toHaveClass(/\bcrest-none\b/);
  await expect(rows.nth(2)).toContainText('EU PvP');
  for (const row of await rows.all()) expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
}

test.describe('the lookup page box', () => {
  test('lists the matches and ArrowDown + Enter opens the first', async ({ page }) => {
    const asked = await stubSearch(page);
    await stubCharacter(page);
    await page.goto('/characters');
    await wired(page);
    const box = page.getByTestId('home-character-search');
    const input = box.getByRole('combobox', { name: 'Character name' });
    await input.fill('bo');

    await expectThreeRows(box);
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(asked[0]).not.toContain('region=');
    expect(asked[0]).not.toContain('ruleset=');

    await input.press('ArrowDown');
    await expect(input).toHaveAttribute('aria-activedescendant', /.+/);
    await input.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${CHARACTER_PATH}$`));
  });

  test('says so when nothing matches, and Enter still looks the typed name up', async ({ page }) => {
    await stubSearch(page);
    await page.goto('/characters');
    await wired(page);
    const box = page.getByTestId('home-character-search');
    const input = box.getByRole('combobox', { name: 'Character name' });
    await input.fill('zz');
    await expect(box.getByRole('listbox').getByRole('option')).toHaveText('No character named "zz" yet');
    await input.press('Enter');
    await expect(page).toHaveURL(/\/character\/us\/normal\/zz$/);
  });

  test('Escape closes the list', async ({ page }) => {
    await stubSearch(page);
    await page.goto('/characters');
    await wired(page);
    const box = page.getByTestId('home-character-search');
    await box.getByRole('combobox', { name: 'Character name' }).fill('bo');
    await expect(options(box)).toHaveCount(3);
    await box.getByRole('combobox', { name: 'Character name' }).press('Escape');
    await expect(box.getByRole('listbox')).toBeHidden();
  });
});

test.describe('the top bar lookup', () => {
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');

  test('lists the matches under the search and a click opens the second', async ({ page }) => {
    await stubSearch(page);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/guides');
    await wired(page);
    const form = page.locator('[data-top-bar] form[data-character-search]');
    const input = page.getByTestId('site-search-input');
    await input.fill('bo');

    await expectThreeRows(form);
    const box = await input.boundingBox();
    const list = await form.locator('[role="listbox"]').boundingBox();
    expect(list!.y).toBeGreaterThan(box!.y);

    await options(form).nth(1).click();
    await expect(page).toHaveURL(/\/character\/us\/normal\/bolt$/);
  });

  test('searches every realm: no region or ruleset filter', async ({ page }) => {
    const asked = await stubSearch(page);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/guides');
    await wired(page);
    await page.getByTestId('site-search-input').fill('bo');
    await expect(options(page.locator('[data-top-bar] form[data-character-search]'))).toHaveCount(3);
    expect(asked[0]).not.toContain('region=');
    expect(asked[0]).not.toContain('ruleset=');
  });
});

test.describe('the phone search sheet', () => {
  test.skip(() => test.info().project.name !== 'mobile', 'phone layout only');
  test.use({ viewport: { width: 390, height: 844 } });

  test('lists the matches without scrolling sideways', async ({ page }) => {
    await stubSearch(page);
    await page.goto('/characters');
    await wired(page);
    await openPhoneSearch(page);
    const form = page.locator('[data-top-bar] form[data-character-search]');
    await page.getByTestId('site-search-input').fill('bo');
    await expectThreeRows(form);
    await assertNoHorizontalScroll(page, 390);
    const list = await form.locator('[role="listbox"]').boundingBox();
    expect(list!.x + list!.width).toBeLessThanOrEqual(390);
  });
});
