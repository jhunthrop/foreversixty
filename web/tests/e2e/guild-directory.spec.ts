// web/tests/e2e/guild-directory.spec.ts
// Find a guild on /guild (plan 2026-12-06-recruiting-guilds.md, task 3): the count and the
// ranked cards from GET /v1/guilds/recruiting with the viewer's zone on every read, the Featured
// row on its own, filters that live in the page URL, and filters that match nothing saying so
// and offering to clear them. The API is stubbed (support/guild-directory.ts).
import { expect, test } from './support/test';
import { guildRow, stubDirectory } from './support/guild-directory';

const ZONE = 'America/Chicago';
test.use({ timezoneId: ZONE });

const EMBER = guildRow();
const VIGIL = guildRow({ guild_id: 8, name: 'Silent Vigil', path: '/guild/us/normal/silent-vigil' });
const CROWN = guildRow({ guild_id: 9, name: 'Ashen Crown', level: 3, path: '/guild/us/normal/ashen-crown' });

test('the count, the Featured cards leading the grid, then the ranked cards, each a link to its guild', async ({
  page,
}) => {
  const asked = await stubDirectory(page, [EMBER, VIGIL], [CROWN]);
  await page.goto('/guild');
  await expect(page.getByTestId('directory-count')).toHaveText('3');
  await expect(page.getByTestId('directory-featured').getByTestId('guild-card')).toHaveCount(1);
  await expect(page.getByTestId('directory-featured')).toContainText('Ashen Crown');
  const results = page.getByTestId('directory-results').getByTestId('guild-card');
  await expect(results).toHaveCount(3);
  await expect(results.first()).toContainText('Ashen Crown');
  await expect(results.nth(1)).toContainText('Ember Covenant');
  await expect(results.nth(1)).toHaveAttribute('href', EMBER.path);
  const query = new URLSearchParams(asked[0]);
  expect(query.get('tz')).toBe(ZONE);
  expect(query.get('page')).toBe('1');
});

test('filters in the address are read on arrival and sent to the API', async ({ page }) => {
  const asked = await stubDirectory(page, [EMBER]);
  await page.goto('/guild?faction=horde&days=3,5&play_style=hardcore');
  await expect(page.getByTestId('directory-results')).toBeVisible();
  const query = new URLSearchParams(asked[0]);
  expect(query.get('faction')).toBe('horde');
  expect(query.get('days')).toBe('3,5');
  expect(query.get('play_style')).toBe('hardcore');
});

test('filters that match nothing say so, and Clear filters empties the address', async ({ page }) => {
  const asked = await stubDirectory(page, []);
  await page.goto('/guild?faction=horde');
  await expect(page.getByTestId('directory-empty')).toContainText('No recruiting guild fits these filters.');
  await page.getByTestId('directory-empty-clear').click();
  await expect(page).toHaveURL(/\/guild$/);
  await expect.poll(() => asked.length).toBe(2);
  expect(new URLSearchParams(asked[1]).get('faction')).toBeNull();
  await expect(page.getByTestId('directory-empty')).toContainText('No guild is recruiting yet.');
});

test('a failed read offers Try again', async ({ page }) => {
  let calls = 0;
  await page.route('**/v1/guilds/recruiting*', (route) => {
    calls += 1;
    return route.fulfill({ status: 500, json: { ok: false, data: null, error: { code: 'internal' } } });
  });
  await page.goto('/guild');
  await expect(page.getByTestId('directory-error')).toBeVisible();
  await page.getByTestId('directory-error').getByRole('button').click();
  await expect.poll(() => calls).toBeGreaterThanOrEqual(2);
});

test('nothing scrolls sideways at 390', async ({ page }) => {
  await stubDirectory(page, [EMBER, VIGIL], [CROWN]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/guild');
  await expect(page.getByTestId('directory-results')).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
