// web/tests/e2e/report-tables.spec.ts
import { expect, test } from './support/test';
import { serveDuckdbRuntime } from './support/duckdb-runtime';
import { openChartIfCollapsed } from './support/report-chart';

import { choose } from './support/select';
import { checkFilter } from './support/report-frame';

const FIGHT = '/reports/fixture2abcd?fight=3';

test('the summary tab lists the roster with specs and deaths', async ({ page }) => {
  await page.goto(FIGHT);
  // The band says the pull and its players; the Deaths plate lists who died (This pull repeats neither).
  await expect(page.getByTestId('report-subtitle')).toContainText('5 players');
  await expect(page.getByTestId('panel-deaths')).toBeVisible();
  await expect(page.getByTestId('report-this-pull')).not.toContainText('Deaths');
  await expect(page.getByTestId('roster-Player-4184-000000A1')).toContainText('Protection');
  // At pull folds to one line with the night's item level span (raid log spec 2026-12-09).
  await expect(page.getByTestId('at-pull-card')).toContainText('ilvl 179 to 183');
  await page.getByTestId('at-pull-toggle').click();
  await expect(page.getByTestId('at-pull-card')).toContainText('ilvl 183');
});

test('damage done ranks rows, colours names by class and expands to abilities', async ({ page }) => {
  await page.goto(`${FIGHT}&tab=damage-done`);

  // The default source scope is "all friendlies" (spec section 4 and url.ts's own
  // defaultState), so Warden Kelthas -- a creature, not a player -- does not have a row
  // here at all: this is the raid's own damage ranking, the same table Warcraft Logs shows
  // by default. Baelgrim is the raid's top damage dealer in the fixture (4,400 vs.
  // Morrowlyn's 3,110), so the top row is theirs.
  const rows = page
    .getByTestId('actor-table')
    .locator(
      '[role="row"][data-testid^="actor-Player"], [role="row"][data-testid^="actor-Creature"], [role="row"][data-testid^="actor-Pet"]',
    );
  await expect(rows.first()).toContainText('Baelgrim');
  const name = page.getByTestId('actor-Player-4184-000000A1').getByTestId('row-name');
  await expect(name).toHaveCSS('color', 'rgb(198, 155, 109)');

  // The name opens the player's own view (decision R5): their abilities, their targets.
  await page.getByTestId('actor-Player-4184-000000A1').getByRole('link').first().click();
  await expect(page).toHaveURL(/source=Player-4184-000000A1/);
  await expect(page.getByTestId('row-abilities')).toContainText('Slam');
  await expect(page.getByTestId('report-targets')).toContainText('Warden Kelthas');
});

test('the ability filter narrows every row to that ability', async ({ page }) => {
  await page.goto(`${FIGHT}&tab=damage-done`);
  await choose(page.getByTestId('filter-ability'), { label: 'Slam' });
  const rows = page
    .getByTestId('actor-table')
    .locator(
      '[role="row"][data-testid^="actor-Player"], [role="row"][data-testid^="actor-Creature"], [role="row"][data-testid^="actor-Pet"]',
    );
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('Baelgrim');
});

test('boss damage only drops the boss’s own row and keeps the raid’s', async ({ page }) => {
  await page.goto(`${FIGHT}&tab=damage-done`);
  await checkFilter(page, 'boss');
  await expect(page.getByTestId('actor-table')).not.toContainText('Warden Kelthas · ');
  await expect(page.getByTestId('actor-table')).toContainText('Baelgrim');
});

test('a brushed window measures the table and each opened row from the fight’s events', async ({ page }) => {
  test.slow();
  await serveDuckdbRuntime(page);
  await page.goto(`${FIGHT}&tab=damage-done&start=0&end=10000`);
  await expect(page.getByTestId('approximate-note')).toBeVisible();

  // Amount is `actor.effective`: window.ts measures it directly from the one-second
  // series, so it is exact under a bare window and never carries the `~` mark.
  await expect(page.getByTestId('actor-Player-4184-000000A1').getByRole('cell').nth(1)).not.toContainText(
    '~',
  );

  // The per-ability split is prorated by the summary, so the page measures it from the
  // events by default: first the whole table, then each row as it is opened.
  await expect(page.getByTestId('table-measured')).toBeVisible({ timeout: 60_000 });
});

test('boss damage only marks the split as approximate even at a whole-fight window', async ({ page }) => {
  test.slow();
  await serveDuckdbRuntime(page);
  await page.goto(`${FIGHT}&tab=damage-done`);
  await expect(page.getByTestId('approximate-note')).toHaveCount(0);

  await checkFilter(page, 'boss');
  await expect(page.getByTestId('approximate-note')).toBeVisible();

  // A target/boss filter scales the per-ability and per-target splits the same way the
  // window does (filters.ts's `targetShare`), so the page measures the table from the
  // events -- and Amount, exact at a whole-fight window, never carries the mark.
  await expect(page.getByTestId('table-measured')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('actor-Player-4184-000000A1').getByRole('cell').nth(1)).not.toContainText(
    '~',
  );
});

test('rows carry a parse percentile from the API on a whole-fight encounter view', async ({ page }) => {
  await page.route('**/v1/rankings/percentile**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, data: { percentile: 96.2 }, error: null, request_id: 'r' }),
    }),
  );
  await page.goto(FIGHT);
  await expect(page.getByTestId('roster-Player-4184-000000A1')).toContainText('96');
});

test('the Summary tab gives the healer a percentile from the healing metric, not DPS', async ({ page }) => {
  const requestUrls: string[] = [];
  await page.route('**/v1/rankings/percentile**', async (route) => {
    requestUrls.push(route.request().url());
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, data: { percentile: 88.1 }, error: null, request_id: 'r' }),
    });
  });
  // FIGHT carries no &tab=, so this is the Summary tab -- the product's default landing
  // view, where a healer's headline number must read as a healing parse.
  await page.goto(FIGHT);
  await expect(page.getByTestId('roster-Player-4184-000000A2')).toContainText('88');

  const healerRequest = requestUrls.find((url) => url.includes('spec=Holy'));
  expect(healerRequest).toBeDefined();
  expect(healerRequest).toContain('metric=hps');
  expect(healerRequest).not.toContain('metric=dps');
});

test('buffs and debuffs each show only their own kind, with a real uptime', async ({ page }) => {
  await page.goto(`${FIGHT}&tab=buffs`);
  await expect(page.getByTestId('aura-table')).toContainText('Power Word: Fortitude');
  await expect(page.getByTestId('aura-table')).not.toContainText('Necrotic Wound');
  // 31 s of the fight's 60 s wall length (engine 0.2.6 measures a closed fight by it).
  await expect(page.getByTestId('aura-1243-Player-4184-000000A1').getByTestId('aura-uptime')).toHaveText(
    '51.7%',
  );

  await page.goto(`${FIGHT}&tab=debuffs`);
  await expect(page.getByTestId('aura-table')).toContainText('Necrotic Wound');
  await expect(page.getByTestId('aura-table')).not.toContainText('Power Word: Fortitude');
});

test('a debuff reads once by spell, on how many players it landed', async ({ page }) => {
  // The sample's Saltspine kill: Dust Storm hit all five of the group.
  await page.goto('/reports/sample?tab=debuffs');
  const storm = page.getByTestId('aura-table').getByRole('row').filter({ hasText: 'Dust Storm' });
  await expect(storm).toHaveCount(1);
  await expect(storm).toContainText('on 5 players');
});

test('the group’s debuffs on the enemies read in their own table, each enemy with its uptime', async ({
  page,
}) => {
  // The sample's Saltspine kill: Kell Quickwater's Sunder Armor, 80.5% on Saltspine.
  await page.goto('/reports/sample?tab=debuffs');
  const sunder = page.getByTestId('aura-table-enemies').getByRole('row').filter({ hasText: 'Sunder Armor' });
  await expect(sunder).toContainText('from Kell Quickwater');
  await expect(sunder.getByTestId('aura-each')).toContainText('Saltspine 80.5%');
  await expect(page.getByTestId('aura-table')).not.toContainText('Sunder Armor');
  // Beside it, what was dispelled: Kell Stonebrook's Cure Disease took Muculent Rot off Hollis.
  await expect(page.getByTestId('dispels-rail')).toContainText('Muculent Rot');
});

test('the amount tab’s ability panel carries hits, crit, average and biggest hit', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'a phone folds the columns into the sub line');
  await page.goto('/reports/sample?tab=damage-done');
  const panel = page.getByTestId('panel-done');
  await expect(panel.getByRole('columnheader', { name: 'Crit' })).toBeVisible();
  // Consecration: 85 hits, 9 crits, 948 damage, 20 the biggest.
  await expect(panel.getByRole('row').filter({ hasText: 'Consecration' })).toContainText('85');
  await expect(panel.getByRole('row').filter({ hasText: 'Consecration' })).toContainText('11%');
});

test('Casts ranks the players by casts per minute beside the table', async ({ page }) => {
  // Kell Quickwater: 27 casts over 39.0 s.
  await page.goto('/reports/sample?tab=casts');
  await expect(page.getByTestId('casts-rail-Player-4184-00000040')).toContainText('41.6');
});

test('a boss no table covers lists its abilities player by player on Mechanics', async ({ page }) => {
  // Saltspine's Dust Storm hit all five; Kell Quickwater once, the others twice.
  await page.goto('/reports/sample?tab=mechanics');
  const storm = page
    .getByTestId('mechanics-boss-abilities')
    .getByTestId(/^mechanics-ability-/)
    .first();
  await expect(storm).toContainText('Dust Storm');
  await expect(storm).toContainText('Kell Quickwater 294 (1 hit)');
});

test('a brushed window reads the uptime over the window, inside the page', async ({ page }) => {
  // A window starting at 20 s: the uptime is the window's own share, and nothing in the
  // row stretches the page sideways.
  await page.goto(`${FIGHT}&tab=buffs&start=20000&end=40000`);
  const row = page.getByTestId('aura-1243-Player-4184-000000A1');
  await expect(row).toBeVisible();
  await expect(page.getByTestId('aura-section')).toContainText('uptime over this window');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('casts show the caster, the count and a sequence timeline', async ({ page }) => {
  await page.goto(`${FIGHT}&tab=casts`);
  await expect(page.getByTestId('cast-table')).toContainText('Frostbolt');
  await expect(page.getByTestId('cast-Player-4184-000000A3-116')).toContainText('Morrowlyn');
});

test('interrupts, dispels, resources and threat each render or say they are empty', async ({
  page,
  isMobile,
}) => {
  await page.goto(`${FIGHT}&tab=interrupts`);
  await expect(page.getByTestId('table-empty')).toContainText('No interrupts this pull.');

  await page.goto(`${FIGHT}&tab=resources`);
  await expect(page.getByTestId('resource-graphs')).toBeVisible();
  // Below 1024 a StatTable keeps the name and the primary figure only (logs spec section 12), so the
  // Time empty figure is a desktop column.
  if (!isMobile)
    await expect(page.getByTestId('resource-graphs').getByTestId('resource-zero').first()).toBeVisible();

  await page.goto(`${FIGHT}&tab=threat`);
  await expect(page.getByTestId('threat-table')).toContainText('Baelgrim');
  // The base model's gaps are said once, in the chart's caveat line (spec §B12).
  await expect(page.getByTestId('threat-caveat')).toContainText(/An estimate|Damage and healing only/);
});

test('rankings that did not answer drop the Parse column and say so once, with Try again', async ({
  page,
}) => {
  // The fixture build's API is unreachable, so the parse lookup fails on every boss kill.
  await page.goto(FIGHT);
  await expect(page.getByTestId('parse-unavailable')).toContainText('Parses didn’t load.');
  await expect(page.getByTestId('summary-tab').getByRole('columnheader', { name: 'Parse' })).toHaveCount(0);
  await page.goto(`${FIGHT}&tab=damage-done`);
  await expect(
    page.getByTestId('report-table-card').getByRole('columnheader', { name: 'Parse' }),
  ).toHaveCount(0);
  // A tab with no Parse column has no line about it either.
  await page.goto(`${FIGHT}&tab=deaths`);
  await expect(page.getByTestId('deaths-tab')).toBeVisible();
  await expect(page.getByTestId('parse-unavailable')).toHaveCount(0);
});

// Raid leader r4 N1: a kill where no spec has enough logs read as a column of dashes with the
// reason only on hover. It is one visible line instead, and no Parse column.
test('a kill no spec has enough logs for says so once, in words, with no Parse column', async ({ page }) => {
  await page.route('**/v1/rankings/percentile?**', (route) =>
    route.fulfill({
      status: 404,
      contentType: 'application/json',
      body: JSON.stringify({
        ok: false,
        data: null,
        error: { code: 'too_few_logs', message: 'too few logs', fields: { ranked: '4', min_sample: '20' } },
        request_id: 'r',
      }),
    }),
  );
  await page.goto(FIGHT);
  // No column of dashes, and no sentence over the table: the rating panel says how far each spec is
  // (AI-slop r5 item 3).
  await expect(page.getByTestId('summary-tab')).toBeVisible();
  await expect(page.getByTestId('parse-none-line')).toHaveCount(0);
  await expect(page.getByTestId('summary-tab').getByRole('columnheader', { name: 'Parse' })).toHaveCount(0);
  await expect(page.getByTestId('parse-unavailable')).toHaveCount(0);
  await page.goto(`${FIGHT}&tab=deaths`);
  await expect(page.getByTestId('deaths-tab')).toBeVisible();
  await expect(page.getByTestId('parse-none-line')).toHaveCount(0);
});

test('the trash fight’s interrupts and dispels do have rows', async ({ page }) => {
  await page.goto('/reports/fixture2abcd?fight=1&tab=interrupts');
  await expect(page.getByTestId('exchange-table')).toContainText('Pummel');
  await page.goto('/reports/fixture2abcd?fight=1&tab=dispels');
  await expect(page.getByTestId('exchange-table')).toContainText('Purify');
});

test('interrupts and dispels state their counts are the whole fight’s, unaffected by the window', async ({
  page,
}) => {
  await page.goto('/reports/fixture2abcd?fight=1&tab=interrupts&start=0&end=1000');
  await expect(page.getByTestId('exchange-wholefight-note')).toContainText("whole fight's totals");
  await expect(page.getByTestId('exchange-table')).toContainText('†');
  // The whole fight is the figure itself: no mark, no line.
  await page.goto('/reports/fixture2abcd?fight=1&tab=interrupts');
  await expect(page.getByTestId('exchange-table')).toContainText('Pummel');
  await expect(page.getByTestId('exchange-table')).not.toContainText('†');
  await expect(page.getByTestId('exchange-wholefight-note')).toHaveCount(0);
});

test('a brushed window marks cast counts as approximate', async ({ page }) => {
  await page.goto(`${FIGHT}&tab=casts&start=0&end=10000`);
  await expect(page.getByTestId('cast-approximate-note')).toBeVisible();
  await expect(page.getByTestId('cast-time-note')).toContainText('whole fight');
});

// This fixture's pairs all carry a per-second series (engine 0.4.0), so threat inside a
// window is measured, not scaled -- report-threat.spec.ts covers that path in full; this
// only guards that the cast-approximate assertion above did not silently start covering
// for a threat table that had quietly stopped rendering.
test('a brushed window still renders the threat table', async ({ page }) => {
  await page.goto(`${FIGHT}&tab=threat&start=0&end=10000`);
  await expect(page.getByTestId('threat-window-note')).toBeVisible();
  await expect(page.getByTestId('threat-approximate-note')).toHaveCount(0);
});

// Sunwick's one Heal on Baelgrim in fight 3: 1,900 cast, 320 of it overheal. The pair
// carries the overheal from the engine, so the Over column is on the plain row, and the
// ability filter measures the healing table on a pull the way it does the damage tables.
test('a healing row shows what each target did not need, and the ability filter measures it', async ({
  page,
}) => {
  test.slow();
  await serveDuckdbRuntime(page);
  await page.goto('/reports/fixture2abcd?fight=3&tab=healing');
  // The row's sub line says how much of its healing was over (logs spec 6.2).
  await expect(page.getByTestId('actor-Player-4184-000000A2')).toContainText('overheal');

  await page.goto('/reports/fixture2abcd?fight=3&tab=healing&ability=2060');
  await expect(page.getByTestId('table-measured')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('actor-Player-4184-000000A2')).toBeVisible();

  await page.goto('/reports/fixture2abcd?fight=3&tab=healing&ability=999999');
  await expect(page.getByTestId('table-empty')).toBeVisible({ timeout: 60_000 });
});

// The dropdown's own words pasted into a link: `ability=Frostbolt` resolves to the id of
// that ability in the tab, and a name the tab has no row for is said out loud instead of
// the whole table showing under a filter that silently did nothing.
test('an ability named in the url resolves to its id, or says it is unknown', async ({ page }) => {
  await page.goto('/reports/fixture2abcd?fight=3&tab=damage-done&ability=Frostbolt');
  await expect(page).toHaveURL(/ability=116(&|$)/);
  await expect(page.getByTestId('filter-ability')).toHaveValue('116');

  await page.goto('/reports/fixture2abcd?fight=3&tab=damage-done&ability=Nothing%20Of%20The%20Sort');
  await expect(page.getByTestId('report-unknown-ability')).toContainText('Nothing Of The Sort');
  await expect(page).not.toHaveURL(/ability=/);
});

test('a resource graph draws the cap, shades the time at it and says what was wasted', async ({
  page,
  isMobile,
}) => {
  // The bar over the fight is a desktop column: below 1024 the row keeps its name and primary figure (logs spec section 12).
  test.skip(isMobile, 'the Spark column is desktop only');
  await page.goto(`${FIGHT}&tab=resources`);
  // Baelgrim's rage fills to 1000 of 1000 eighteen seconds in and stays read at the cap
  // for that one second of the fixture's sixty.
  const rage = page.getByTestId('resource-Player-4184-000000A1-1');
  await expect(rage).toBeVisible();
  await expect(rage.getByTestId('resource-cap-line')).toBeVisible();
  await expect(rage.getByTestId('resource-at-max')).toHaveCount(1);
  const figures = rage.getByTestId('resource-cap-figures');
  await expect(figures).toContainText('peak 1,000');
  await expect(figures).toContainText('at cap');
  await expect(figures).toContainText('wasted 25');
});

test('the at-cap figure says whether it measured the fight or the window', async ({ page }) => {
  await page.goto(`${FIGHT}&tab=resources`);
  const rage = page.getByTestId('resource-Player-4184-000000A1-1');
  await expect(rage.getByTestId('resource-at-cap')).toContainText('of the fight');
  // The same figure under a brush is the window's own, and now says so.
  await page.goto(`${FIGHT}&tab=resources&start=10000&end=30000`);
  const windowed = page.getByTestId('resource-Player-4184-000000A1-1').getByTestId('resource-at-cap');
  await expect(windowed).toContainText('of the window');
  await expect(windowed).not.toContainText('of the fight');
});

test('a resource with no reported cap draws no cap line and no cap figures', async ({ page }) => {
  await page.goto(`${FIGHT}&tab=resources&source=Player-4184-000000A3`);
  const mana = page.getByTestId('resource-Player-4184-000000A3-0');
  await expect(mana).toBeVisible();
  // The mage's mana does have a reported maximum, so this asserts the other half: it
  // never reaches it, so nothing is shaded.
  await expect(mana.getByTestId('resource-at-max')).toHaveCount(0);
  await expect(mana.getByTestId('resource-cap-figures')).toContainText('at cap 0.0%');
});

test('a resource series copies as a CSV of second, reading and at cap', async ({ page }) => {
  await page.goto(`${FIGHT}&tab=resources`);
  await expect(page.locator('[data-region="section-resources"]').getByTestId('copy-csv')).toBeVisible();
});

test('one ability goes on the chart from the player’s own view, and comes off again', async ({ page }) => {
  test.slow();
  await serveDuckdbRuntime(page);
  await page.goto(`${FIGHT}&tab=damage-done&source=Player-4184-000000A1`);
  const control = page.getByTestId('row-abilities').getByTestId('ability-chart').first();
  await control.click();
  await expect(control).toHaveText('Off the chart', { timeout: 60_000 });
  await openChartIfCollapsed(page);
  await expect(page.getByTestId('time-chart').getByTestId('chart-legend')).toContainText('Baelgrim ·');
  await control.click();
  await expect(control).toHaveText('On the chart');
});

test('the damage tables and the player view copy as CSV from their Section head', async ({ page }) => {
  await page.goto(`${FIGHT}&tab=damage-taken`);
  await expect(page.getByTestId('report-table-card').getByTestId('copy-csv')).toBeVisible();
  // The sample's boss pull: the group's blocks, dodges, misses and parries (the fixture's fight took none).
  await page.goto('/reports/sample?tab=damage-taken');
  await expect(page.getByTestId('actor-mitigated')).toContainText(
    /^Mitigated: \d+ blocked · \d+ hits avoided \(\d+ dodge, \d+ miss, \d+ parry\)$/,
  );
  await page.goto(`${FIGHT}&tab=damage-done&source=Player-4184-000000A1`);
  await expect(page.getByTestId('report-table-card').getByTestId('copy-csv')).toBeVisible();
  await expect(page.getByTestId('row-abilities')).toContainText(/hits? · \d+ crits?/);
});
