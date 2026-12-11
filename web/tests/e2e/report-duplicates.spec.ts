// web/tests/e2e/report-duplicates.spec.ts
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { expect, test } from './support/test';

import { pickFight, openTab } from './support/report-frame';
import { choose } from './support/select';

const FIXTURES = path.resolve(process.cwd(), 'src/fixtures/report');

// Real fights repeat timestamps: a multi-target spell lands two casts in one millisecond,
// a trinket and its proc apply on the same tick, a DoT tick and a cleave hit a dying player
// in the same instant. The timelines and deaths views keyed their rows on the timestamp
// alone, so the first real wipe uploaded threw a duplicate-key error and rendered nothing.
test('a fight whose events share timestamps still renders its timelines and deaths', async ({ page }) => {
  const summary = JSON.parse(await readFile(path.join(FIXTURES, 'fights/3/summary.json'), 'utf8'));
  const cast = summary.casts[0];
  cast.sequence = [...cast.sequence, cast.sequence[0], cast.sequence[0]];
  const aura = summary.auras[0];
  aura.segments = [...aura.segments, { ...aura.segments[0] }];
  const death = summary.deaths[0];
  death.last = [...death.last, { ...death.last[0] }];
  summary.deaths = [...summary.deaths, { ...death, guid: death.guid, at_ms: death.at_ms + 1 }];

  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/fights/3/summary.json*', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(summary) }),
  );

  await page.goto('/reports/fixture2abcd?fight=3&view=timelines');
  await expect(page.locator('[data-testid^="lane-"]').first()).toBeVisible();

  await page.goto('/reports/fixture2abcd?fight=3&tab=deaths');
  await expect(page.getByTestId('deaths-tab')).toBeVisible();

  // The aura and cast tables keyed their own rows the same way, and the first real wipe
  // left both on "Loading the report."
  await page.goto('/reports/fixture2abcd?fight=3&tab=buffs');
  await expect(page.getByTestId('aura-table')).toBeVisible();
  await page.goto('/reports/fixture2abcd?fight=3&tab=casts');
  await expect(page.getByTestId('cast-table')).toBeVisible();

  expect(errors).toEqual([]);
});

test('a link to a fight the report does not have says so instead of swapping silently', async ({ page }) => {
  await page.goto('/reports/fixture2abcd?fight=99');
  await expect(page.getByTestId('report-missing-fight')).toContainText('no fight 99');
  await expect(page.locator('select[data-testid="report-fight"]')).toHaveValue('4');
  // Picking a fight clears the notice.
  await pickFight(page, 3);
  await expect(page.getByTestId('report-missing-fight')).toHaveCount(0);
});

test('a kill reads as a kill, with per-second figures beside the totals', async ({ page }) => {
  await page.goto('/reports/fixture2abcd?fight=3');
  await expect(page.locator('select[data-testid="report-fight"] option[value="3"]')).toHaveText(/· Kill ·/);
  await expect(page.locator('select[data-testid="report-fight"] option[value="3"]')).toHaveAttribute(
    'data-description',
    /1 death/,
  );
  // MUST 1: each amount beside its rate.
  // Below 1024 the head row is hidden (ui/StatTable's phone layout), still in the tree.
  const heads = page.getByTestId('summary-tab').getByRole('columnheader', { includeHidden: true });
  await expect(heads.filter({ hasText: 'Damage' }).first()).toBeAttached();
  await expect(heads.filter({ hasText: 'DPS' })).toBeAttached();
});

test('the whole night folds every boss pull into one table, and each pull opens from it', async ({
  page,
}) => {
  await page.goto('/reports/fixture2abcd?fight=all');
  await expect(page.locator('select[data-testid="report-fight"]')).toHaveValue('0');
  await expect(page.getByTestId('night-view')).toBeVisible();
  // The night's Players need no "across every boss pull" (AI-slop r5); bosses pulled once share
  // one light panel with no Best (raid log r5), and the ribbon tallies the night.
  await expect(page.getByTestId('night-summary')).toHaveCount(0);
  await expect(page.getByTestId('pull-history').locator('[data-testid^="pull-row-"]')).toHaveCount(2);
  await expect(page.getByTestId('pull-best')).toHaveCount(0);
  await expect(page.getByTestId('night-ribbon-pip')).toHaveCount(2);
  await expect(
    page.getByTestId('night-players').locator('[data-testid^="night-player-"]').first(),
  ).toBeVisible();
  // Sliced to one boss (verdict r2 N4b), the table and its meta read that boss's pulls alone.
  const bossSlice = page.locator('select[data-testid="night-players-boss"]');
  await choose(bossSlice, 'Warden Kelthas');
  await expect(page.getByTestId('night-summary')).toContainText('across 1 pull');
  await expect(
    page.getByTestId('night-players').locator('[data-testid^="night-player-"]').first(),
  ).toBeVisible();
  await choose(bossSlice, '');
  await expect(page.getByTestId('night-summary')).toHaveCount(0);
  // The whole night keeps the tables and drops the chart: nothing draws a chart over a night.
  await expect(page.getByTestId('time-chart')).toHaveCount(0);
  await openTab(page, 'damage-done');
  await expect(page.getByTestId('actor-table')).toBeVisible();
  await openTab(page, 'summary');
  // Each pull row opens its pull: Warden Kelthas's pull 1 is fight 3.
  await page
    .getByTestId('pull-history-Warden Kelthas')
    .getByRole('button', { name: 'Pull 1', exact: true })
    .click();
  await expect(page.locator('select[data-testid="report-fight"]')).toHaveValue('3');
  await expect(page.getByTestId('summary-tab')).toBeVisible();
});

test('the night copies a plain-text summary for Discord, and the button says Copied', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium-only here');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/reports/fixture2abcd?fight=all');
  await page.getByTestId('copy-summary').click();
  await expect(page.getByTestId('copy-summary')).toHaveText('Copied');
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text.split('\n')).toEqual([
    'Sanguine Depths, fixture night · 2 kills, 0 wipes',
    expect.stringMatching(/^Warden Kelthas: Kill on pull 1 in \d+:\d\d$/),
    expect.stringMatching(/^Skolex the Insatiable: Kill on pull 1 in \d+:\d\d$/),
    expect.stringMatching(/\/reports\/fixture2abcd$/),
  ]);
});

test('a bare report link opens on the last boss kill, and fight changes enter history', async ({ page }) => {
  await page.goto('/reports/fixture2abcd');
  await expect(page.locator('select[data-testid="report-fight"]')).toHaveValue('4');
  await pickFight(page, 3);
  await expect(page).toHaveURL(/fight=3/);
  await page.goBack();
  await expect(page.locator('select[data-testid="report-fight"]')).toHaveValue('4');
});

test('picking a roster name narrows the page to that player', async ({ page }) => {
  await page.goto('/reports/fixture2abcd?fight=3');
  const names = page.getByTestId('roster-name');
  const first = await names.first().innerText();
  await names.first().click();
  await expect(page).toHaveURL(/source=/);
  await expect(page.getByTestId('summary-tab').getByTestId('roster-name')).toHaveCount(1);
  await expect(page.getByTestId('roster-name')).toHaveText(first);
});
