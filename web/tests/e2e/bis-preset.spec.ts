// web/tests/e2e/bis-preset.spec.ts
// Level 60's Profile control (Raid-ready · Bare) on the BiS page's control bar, against the
// published tank file carrying both presets, so every expected figure and count is read from
// the file rather than pinned.
import type { Page } from '@playwright/test';
import { test, expect } from './support/test';
import { hitCapFigures, readBisFile, tankFigureTexts, tankMetrics } from './support/bis-file';
import { openBis as open, chooseControl } from './support/bis-page';

const SPEC = 'warrior-protection';
const PRESET_PAGE = '/bis/warrior/protection?band=60';
const BARE_FIGURE = tankFigureTexts(tankMetrics(SPEC, 'bare')).headline[0]!;
const RAID_FIGURE = tankFigureTexts(tankMetrics(SPEC, 'raid')).headline[0]!;

const option = (page: Page, preset: 'raid' | 'bare') => page.getByTestId(`control-preset-${preset}`);
const answer = (page: Page) => page.getByTestId('bis-set');
const root = (page: Page) => page.getByTestId('bis-page');

test('level 60 opens on the raid-ready preset', async ({ page }) => {
  await open(page, PRESET_PAGE);
  await expect(option(page, 'raid')).toHaveAttribute('aria-checked', 'true');
  await expect(option(page, 'bare')).toHaveAttribute('aria-checked', 'false');
  await expect(root(page)).toHaveAttribute('data-bis-preset', 'raid');
  await expect(answer(page)).toContainText(RAID_FIGURE);
});

test('choosing Bare swaps the numbers and writes ?preset=bare without a reload', async ({ page }) => {
  await open(page, PRESET_PAGE);
  await page.evaluate(() => {
    (window as unknown as { __marker?: boolean }).__marker = true;
  });
  await chooseControl(page, 'preset', 'bare');
  await expect(page).toHaveURL(/[?&]preset=bare/);
  await expect(page).toHaveURL(/\/bis\/warrior\/protection\?/);
  await expect(option(page, 'bare')).toHaveAttribute('aria-checked', 'true');
  await expect(answer(page)).toContainText(BARE_FIGURE);
  expect(await page.evaluate(() => (window as unknown as { __marker?: boolean }).__marker)).toBe(true);
  await chooseControl(page, 'preset', 'raid');
  await expect(page).not.toHaveURL(/[?&]preset=/);
  await expect(answer(page)).toContainText(RAID_FIGURE);
});

test('a ?preset=bare link opens on the bare numbers, stat weights and list included', async ({ page }) => {
  await open(page, `${PRESET_PAGE}&preset=bare`);
  await expect(option(page, 'bare')).toHaveAttribute('aria-checked', 'true');
  await expect(root(page)).toHaveAttribute('data-bis-preset', 'bare');
  await expect(answer(page)).toContainText(BARE_FIGURE);
  await expect(page.getByTestId('bis-weights')).toBeVisible();
  await expect(page.getByTestId('bis-doll')).toBeVisible();
});

test('the legacy ?preset=bare#band link still opens on the bare 60', async ({ page }) => {
  await open(page, '/bis/warrior/protection?preset=bare#band-alliance-60');
  await expect(root(page)).toHaveAttribute('data-bis-band', '60');
  await expect(answer(page)).toContainText(BARE_FIGURE);
});

async function expectHitCap(page: Page, hit: Parameters<typeof hitCapFigures>[0]): Promise<void> {
  const figures = hitCapFigures(hit);
  const caps = page.getByTestId('bis-hit-cap');
  await expect(caps.locator('dt')).toHaveText(figures.labels);
  await expect(caps.locator('dd')).toHaveText(figures.values);
}

test('Hit to cap follows the preset, white swings only when published', async ({ page }) => {
  const retribution = (preset: 'raid' | 'bare') =>
    readBisFile('paladin-retribution').bands.find((b) => b.band === 60 && (b.preset ?? 'bare') === preset)!;
  const fury = readBisFile('warrior-fury').bands.find((b) => b.band === 60 && b.preset === 'raid')!;
  expect(retribution('raid').hit_to_cap?.white).toBeUndefined();
  expect(fury.hit_to_cap?.white).toBeDefined();

  await open(page, '/bis/paladin/retribution?band=60');
  const caps = page.getByTestId('bis-hit-cap');
  await expectHitCap(page, retribution('raid').hit_to_cap!);
  await expect(caps).toHaveAttribute('title', /full weight until the cap and nothing past it/);
  await expect(caps).toHaveAttribute('title', /\d+ hit rating and \d+ crit rating are 1%/);
  await chooseControl(page, 'preset', 'bare');
  await expectHitCap(page, retribution('bare').hit_to_cap!);

  await open(page, '/bis/warrior/fury?band=60');
  await expectHitCap(page, fury.hit_to_cap!);
});

test('a band without the key shows no hit-to-cap line and keeps the weights in place', async ({ page }) => {
  expect(readBisFile('priest-holy').bands.every((band) => !band.hit_to_cap)).toBe(true);
  await open(page, '/bis/priest/holy?faction=horde&band=60');
  await expect(page.getByTestId('bis-weights')).toBeAttached();
  await expect(page.getByTestId('bis-hit-cap')).toHaveCount(0);
});

test('below level 60 there is no Profile control: bare only', async ({ page }) => {
  await open(page, '/bis/hunter/marksmanship#levels-20-29');
  await expect(page.locator('[data-testid^="bis-band-alliance-"]')).toBeVisible();
  await expect(page.locator('[data-testid^="control-preset-"]')).toHaveCount(0);
});
