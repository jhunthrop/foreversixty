// web/tests/e2e/guild-landing.spec.ts
// The bare /guild landing, Find a guild in the side nav: a lookup by name above the
// directory (stubbed empty here; the directory's own behaviours are in guild-directory.spec.ts),
// the top guilds, and a redirect to the member's own guild when the session has a verified one.
import type { Page } from '@playwright/test';
import { apiUnreachable, expect, test, GUILD_OVERVIEW_READS } from './support/test';
import { choose, nativeSelect } from './support/select';
import { stubDirectory } from './support/guild-directory';
import { hitHeight, minTarget } from './support/short-controls';

test.beforeEach(({ page }) => apiUnreachable(page, ...GUILD_OVERVIEW_READS));

// Reads this spec does not answer go unanswered, as the API out of reach (support/test.ts).
test.beforeEach(({ page }) => apiUnreachable(page, '**/v1/guilds/*/*/*', '**/v1/guilds/*/home'));

function envelope(data: unknown) {
  return {
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, data, error: null, request_id: 'r' }),
  };
}

async function stubRankings(page: Page): Promise<void> {
  await stubDirectory(page);
  await page.route('**/v1/rankings/guilds*', (route) =>
    route.fulfill(
      envelope({
        rows: [
          {
            rank: 1,
            guild: { name: 'The Last Watch', ruleset: 'hardcore', region: 'us' },
            value: 9,
            fought_at: '2026-12-09T22:10:00Z',
            report_id: 'fixture2abcd',
          },
        ],
      }),
    ),
  );
}

async function stubSignedOut(page: Page): Promise<void> {
  await page.route('**/v1/me', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: '{"ok":false,"data":null,"error":null,"request_id":"r"}',
    }),
  );
}

test.describe('guild landing', () => {
  test('shows the lookup and the top guilds list when signed out', async ({ page }) => {
    await stubRankings(page);
    await stubSignedOut(page);
    await page.goto('/guild');
    await expect(page.getByRole('heading', { level: 1, name: 'Find a guild' })).toBeVisible();
    await expect(page.getByTestId('guild-lookup')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Top guilds' })).toBeVisible();
    await expect(page.getByTestId('home-top-guilds')).toContainText('The Last Watch');
    await expect(
      page.getByText(
        'Sign in and import your character, then open the guild page and choose Claim this guild.',
      ),
    ).toBeVisible();
  });

  test('an empty name explains itself and does not navigate', async ({ page }) => {
    await stubRankings(page);
    await stubSignedOut(page);
    await page.goto('/guild');
    await page.getByRole('button', { name: 'Open guild' }).click();
    await expect(page.getByRole('status').filter({ hasText: "Type the guild's name" })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe('/guild');
  });

  test('submitting a name opens that guild page', async ({ page }) => {
    await stubRankings(page);
    await stubSignedOut(page);
    await page.goto('/guild');
    await page.getByLabel('Guild name').fill('  The Last Watch ');
    const lookup = page.getByTestId('guild-lookup');
    await choose(nativeSelect(lookup, 'Region'), 'eu');
    await choose(nativeSelect(lookup, 'Ruleset'), 'normal');
    await page.getByRole('button', { name: 'Open guild' }).click();
    await expect(page).toHaveURL(/\/guild\/eu\/normal\/the-last-watch$/);
  });

  test("a signed-in member lands on their current character's guild", async ({ page }) => {
    await stubRankings(page);
    await page.route('**/v1/me', (route) =>
      route.fulfill(
        envelope({
          user: {
            id: 7,
            battletag: 'Fixture#1234',
            email: null,
            role: 'user',
            anonymize: false,
          },
          characters: [
            {
              key: 'us/pvp/kraggor',
              region: 'us',
              ruleset: 'pvp',
              name: 'Kraggor',
              class: 'warrior',
              guild: { id: 3, name: 'Olympus XXVII', verified: true },
            },
          ],
          main_character_key: 'us/pvp/kraggor',
          guilds: [
            { id: 3, region: 'us', ruleset: 'pvp', name: 'Olympus XXVII', rank: 'member', verified: true },
          ],
        }),
      ),
    );
    await page.goto('/guild');
    await expect(page).toHaveURL(/\/guild\/us\/pvp\/olympus-xxvii$/);
  });

  test('controls keep the 44px floor and nothing scrolls sideways at 390', async ({ page }) => {
    await stubRankings(page);
    await stubSignedOut(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/guild');
    await expect(page.getByTestId('guild-lookup')).toBeVisible();
    const controls = page.getByTestId('guild-lookup').locator('input, select:not([hidden]), button');
    const floor = await minTarget(page);
    for (const control of await controls.all()) {
      expect(await hitHeight(control)).toBeGreaterThanOrEqual(floor);
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
