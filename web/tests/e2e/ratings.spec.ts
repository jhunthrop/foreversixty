// web/tests/e2e/ratings.spec.ts
// /ratings is a static content page: no client JavaScript beyond the side nav's islands, no layout shift, and it must
// publish every fact spec section 6.3 requires -- the weight table, the percentile-vs
// -absolute rule, the cap in the coordinator's exact words, and that a rating comes only
// from a public report.
import { expect, test } from './support/test';
import { ratingsPageCopy } from '../../src/lib/score/ratings-page';

test("ships no island of its own, only the side nav's", async ({ page }) => {
  await page.goto('/ratings');
  await expect(page.locator('main astro-island')).toHaveCount(0);
  await expect(page.locator('[data-site-nav] astro-island[component-url*="CharacterSelector"]')).toHaveCount(
    1,
  );
});

test('publishes the weight table for all three roles', async ({ page }) => {
  await page.goto('/ratings');
  await expect(page.getByRole('heading', { name: 'Weights, by role' })).toBeVisible();
  const table = page.getByTestId('ratings-weights');
  await expect(table).toBeVisible();
  await expect(table).toContainText('Output');
  await expect(table).toContainText('Survival');
  await expect(table).toContainText('Mechanics');
  await expect(table).toContainText('Utility');
  await expect(table).toContainText('Preparation');
  await expect(table).toContainText('Activity');
  await expect(table).toContainText('DPS');
  await expect(table).toContainText('Healer');
  await expect(table).toContainText('Tank');
});

test('states the cap in the coordinator’s exact words', async ({ page }) => {
  await page.goto('/ratings');
  await expect(
    page.getByText(
      'An avoidable death early in a fight caps the overall score at 40, because nothing else in the fight makes up for it.',
    ),
  ).toBeVisible();
});

test('says ratings are public like Warcraft Logs parses, and only from public reports', async ({ page }) => {
  await page.goto('/ratings');
  await expect(page.getByTestId('ratings-visibility')).toContainText('public');
  await expect(page.getByTestId('ratings-visibility')).toContainText('report');
});

test('explains the percentile-vs-absolute rule, small samples, and role-specific weights', async ({
  page,
}) => {
  await page.goto('/ratings');
  // How a fight is judged is one Row per rule since the round-5 /ratings (ratingsPageCopy.rules):
  // Ranked at 20 comparable logs, Absolute below that; the weights table has a column per role.
  const basis = page.getByTestId('ratings-basis');
  await expect(basis).toContainText('20');
  await expect(basis).toContainText(ratingsPageCopy.rules[1].body);
  await expect(page.getByTestId('ratings-components')).toContainText('Healer');
});

test('says a wipe scores differently than a kill', async ({ page }) => {
  await page.goto('/ratings');
  await expect(page.getByTestId('ratings-basis')).toContainText(ratingsPageCopy.rules[2].body);
});
