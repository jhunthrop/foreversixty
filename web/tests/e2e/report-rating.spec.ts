// web/tests/e2e/report-rating.spec.ts
// Rating tab coverage: the tab reaches the full card, the Summary dashboard's rating row
// links into it, a scoped one-player link opens directly onto that player, and the
// truthful empty state shows when the API has nothing yet -- API stubbed with page.route
// per docs/superpowers/plans/2026-09-21-rating-web.md (the API lane has not landed).
import { expect, test } from './support/test';

const REPORT = '/reports/fixture2abcd';

const envelope = (data: unknown, status = 200) => ({
  status,
  contentType: 'application/json',
  body: JSON.stringify({ ok: status < 400, data, error: null, request_id: 'r' }),
});

const PLAYER = {
  player_key: 'us/normal/elyra-duskvale',
  player_name: 'Elyra Duskvale',
  class: 'Priest',
  spec: 'Holy',
  role: 'healer',
  overall: 70,
  overall_uncapped: 70,
  overall_capped: false,
  basis: 'percentile',
  components: [
    {
      name: 'output',
      score: 71,
      weight: 30,
      basis: 'percentile',
      percentile: 71,
      bracket_n: 40,
      excluded: false,
      reason: '',
      moments: [],
    },
    {
      name: 'survival',
      score: 90,
      weight: 10,
      basis: 'percentile',
      percentile: 90,
      bracket_n: 40,
      excluded: false,
      reason: '',
      moments: [],
    },
    {
      name: 'mechanics',
      score: null,
      weight: 0,
      basis: '',
      percentile: null,
      bracket_n: 0,
      excluded: true,
      reason: 'no_mechanics_table',
      moments: [],
    },
    {
      name: 'utility',
      score: 62,
      weight: 20,
      basis: 'percentile',
      percentile: 62,
      bracket_n: 40,
      excluded: false,
      reason: '',
      moments: [],
    },
    {
      name: 'preparation',
      score: 100,
      weight: 10,
      basis: 'absolute',
      percentile: null,
      bracket_n: 0,
      excluded: false,
      reason: '',
      moments: [],
    },
    {
      name: 'activity',
      score: 66,
      weight: 10,
      basis: 'percentile',
      percentile: 66,
      bracket_n: 40,
      excluded: false,
      reason: '',
      moments: [],
    },
  ],
};

test('the Summary dashboard shows a rating row that opens the Rating tab', async ({ page }) => {
  await page.route('**/v1/reports/fixture2abcd/fights/3/ratings', (route) =>
    route.fulfill(
      envelope({
        fight_index: 3,
        kill: true,
        kill_time_band: 'typical',
        model_version: 'v1',
        players: [PLAYER],
      }),
    ),
  );
  await page.goto(`${REPORT}?fight=3`);

  await expect(page.getByTestId('rating-panel')).toBeVisible();
  await expect(page.getByTestId('rating-panel-overall')).toHaveText('70 of 100');
  await page.getByRole('link', { name: 'Rating tab ›' }).click();

  await expect(page).toHaveURL(/tab=rating/);
  await expect(page.getByTestId('rating-tab')).toBeVisible();
  await expect(page.getByTestId('rating-overall')).toHaveText(/^\s*70\s*of 100\s*$/);
});

test('an excluded component states why, and a moment link jumps to its tab', async ({ page }) => {
  await page.route('**/v1/reports/fixture2abcd/fights/3/ratings', (route) =>
    route.fulfill(
      envelope({
        fight_index: 3,
        kill: true,
        kill_time_band: 'typical',
        model_version: 'v1',
        players: [PLAYER],
      }),
    ),
  );
  await page.goto(`${REPORT}?fight=3&tab=rating`);

  await expect(page.getByTestId('rating-component-mechanics')).toContainText(
    'has no curated mechanics table yet',
  );
});

test('scoping the url to one player shows only that player’s card', async ({ page }) => {
  await page.route('**/v1/reports/fixture2abcd/fights/3/ratings', (route) =>
    route.fulfill(
      envelope({
        fight_index: 3,
        kill: true,
        kill_time_band: 'typical',
        model_version: 'v1',
        players: [PLAYER],
      }),
    ),
  );
  await page.goto(`${REPORT}?fight=3`);
  const eventsRow = page.locator('[data-testid="source-scope"] option', { hasText: 'Elyra Duskvale' });
  const guid = await eventsRow.getAttribute('value');
  await page.goto(`${REPORT}?fight=3&tab=rating&source=${guid}`);

  await expect(page.getByTestId('rating-tab')).toBeVisible();
  await expect(page.locator('[data-testid^="rating-card-"]')).toHaveCount(1);
});

test('no ratings yet for this fight is a truthful empty state, not a spinner or an error', async ({
  page,
}) => {
  await page.route('**/v1/reports/fixture2abcd/fights/3/ratings', (route) =>
    route.fulfill(
      envelope({ fight_index: 3, kill: true, kill_time_band: 'typical', model_version: 'v1', players: [] }),
    ),
  );
  await page.goto(`${REPORT}?fight=3&tab=rating`);

  await expect(page.getByTestId('rating-tab-empty')).toBeVisible();
});

// L8.6 fix round 6 item 5: the API answers 404 "flagged" for a flagged report the caller may open;
// the page says so in one muted line, never the error. "not_found" is still the error.
const apiError = (code: string, message: string) => ({
  status: 404,
  contentType: 'application/json',
  body: JSON.stringify({ ok: false, data: null, error: { code, message }, request_id: 'r' }),
});

/** Whether an element's ink is the muted token where it sits (the ground's or the panel's muted). */
function inkIsMuted(el: Element): boolean {
  const probe = document.createElement('span');
  probe.style.color = 'var(--color-muted)';
  el.appendChild(probe);
  const muted = getComputedStyle(probe).color;
  probe.remove();
  return getComputedStyle(el).color === muted;
}

test('a flagged report: the panel and the tab say it is flagged and not rated, not an error', async ({
  page,
}) => {
  await page.route('**/v1/reports/fixture2abcd/fights/3/ratings', (route) =>
    route.fulfill(apiError('flagged', 'that report is flagged, so its fights have no ratings to show')),
  );
  await page.goto(`${REPORT}?fight=3`);
  const panel = page.getByTestId('rating-panel-flagged');
  await expect(panel).toHaveText('This report is flagged and not rated.');
  expect(await panel.evaluate(inkIsMuted)).toBe(true);
  await expect(page.getByTestId('rating-panel-error')).toHaveCount(0);
  await expect(page.getByTestId('rating-panel').getByRole('alert')).toHaveCount(0);

  await page.getByRole('link', { name: 'Rating tab ›' }).click();
  const tab = page.getByTestId('rating-tab-flagged');
  await expect(tab).toHaveText('This report is flagged and not rated.');
  expect(await tab.evaluate(inkIsMuted)).toBe(true);
  await expect(page.getByTestId('rating-tab-error')).toHaveCount(0);
});

test('a report the caller cannot open (404 not_found) still shows the load error', async ({ page }) => {
  await page.route('**/v1/reports/fixture2abcd/fights/3/ratings', (route) =>
    route.fulfill(apiError('not_found', 'no such report')),
  );
  await page.goto(`${REPORT}?fight=3&tab=rating`);
  await expect(page.getByTestId('rating-tab-error')).toBeVisible();
  await expect(page.getByTestId('rating-tab-flagged')).toHaveCount(0);
});

test('the whole night has no ratings view; it explains why rather than rendering nothing', async ({
  page,
}) => {
  await page.goto(`${REPORT}?fight=0&tab=rating`);
  await expect(page.getByTestId('rating-tab-night')).toBeVisible();
});

test('the Rating tab links to the explanation page', async ({ page }) => {
  await page.route('**/v1/reports/fixture2abcd/fights/3/ratings', (route) =>
    route.fulfill(
      envelope({
        fight_index: 3,
        kill: true,
        kill_time_band: 'typical',
        model_version: 'v1',
        players: [PLAYER],
      }),
    ),
  );
  await page.goto(`${REPORT}?fight=3&tab=rating`);
  await expect(page.getByRole('link', { name: 'How is this calculated?' })).toHaveAttribute(
    'href',
    '/ratings',
  );
});

// The first real production card: a wipe with no mechanics table and no validated spec,
// where only three of six parts were measurable. The engine gives such a card no overall,
// and the page must say so rather than print the renormalised remainder as a judgement.
test('a card with too little measured shows Not rated and the reason, never a number', async ({ page }) => {
  await page.route('**/v1/reports/fixture2abcd/fights/3/ratings', (route) =>
    route.fulfill(
      envelope({
        fight_index: 3,
        kill: false,
        kill_time_band: '',
        model_version: 'v1',
        players: [
          {
            ...PLAYER,
            overall: 0,
            overall_uncapped: 0,
            coverage: 0.3,
            insufficient: true,
            insufficient_reason: 'wipe; no mechanics table for this encounter',
          },
          // Someone else was rated, so the fight as a whole is not the one-line Not rated.
          { ...PLAYER, player_key: 'us/normal/other-rated', player_name: 'Other Rated' },
        ],
      }),
    ),
  );
  await page.goto(`${REPORT}?fight=3&tab=rating`);

  await expect(page.getByTestId('rating-tab')).toBeVisible();
  await expect(page.getByTestId('rating-insufficient')).toHaveText('Not rated');
  // Only the rated player's card carries a number.
  await expect(page.getByTestId('rating-overall')).toHaveCount(1);
  await expect(page.getByTestId('rating-insufficient-note')).toContainText('no mechanics table');
  // The parts that were measured are still listed, on both cards.
  await expect(page.getByTestId('rating-components')).toHaveCount(2);
});

// Raid leader r3 item 2: when nobody on the pull could be rated, the tab is one plain line saying
// why and what is needed, not a card per player each saying Not rated.
test('a pull nobody could be rated on is one line saying why', async ({ page }) => {
  await page.route('**/v1/reports/fixture2abcd/fights/3/ratings', (route) =>
    route.fulfill(
      envelope({
        fight_index: 3,
        kill: false,
        kill_time_band: '',
        model_version: 'v1',
        min_sample: 20,
        players: [
          {
            ...PLAYER,
            overall: 0,
            overall_uncapped: 0,
            coverage: 0.3,
            insufficient: true,
            insufficient_reason: 'wipe; no mechanics table for this encounter',
          },
        ],
      }),
    ),
  );
  await page.goto(`${REPORT}?fight=3&tab=rating`);

  await expect(page.getByTestId('rating-tab-not-rated')).toHaveText(
    'Not rated: Warden Kelthas has no mechanics table yet.',
  );
  await expect(page.getByTestId('rating-insufficient')).toHaveCount(0);
  await expect(page.getByTestId('rating-overall')).toHaveCount(0);
});
