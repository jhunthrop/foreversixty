// web/tests/captures/guild-support/capture.spec.ts
// Acceptance screenshot of the guild Support tab (plan 2026-12-06-guild-support.md Task 5) for a
// verified member at 1440: level II, six boosts, five supporters. Not a test of behaviour; the PNG
// goes to design/reviews/2026-12-06-guild-support/. Run from web/ against `astro dev` with
// PUBLIC_API_BASE_URL=http://127.0.0.1:9 on port 4441:
//   npx playwright test -c tests/captures/guild-support/playwright.capture.config.ts
import { test, type Page } from '@playwright/test';
import {
  GUILD_ID,
  VIEWER_MEMBER,
  buildMockGuildPage,
  buildMockHome,
} from '../../../src/fixtures/guild/mock-guild';
import { settle, sizeTo, targetIn } from '../support/capture-kit';

const target = targetIn('2026-12-06-guild-support');
const GUILD_PATH = '/guild/us/hardcore/the-last-watch';

const envelope = (data: unknown) => ({
  status: 200,
  contentType: 'application/json',
  body: JSON.stringify({ ok: true, data, error: null, request_id: 'r' }),
});

const ME = {
  user: { id: 7, battletag: 'Fixture#1234', email: null, role: 'user', anonymize: false },
  characters: [
    {
      key: `us/pvp/${VIEWER_MEMBER.toLowerCase()}`,
      region: 'us',
      ruleset: 'pvp',
      name: VIEWER_MEMBER,
      class: 'warrior',
      guild: { id: GUILD_ID, name: 'Olympus XXVII', verified: true },
    },
  ],
  // The fixture site prerenders the guild page at FIXTURE_GUILD_PATH only, and membership is
  // found by that path, so the session's guild carries its name and ruleset.
  guilds: [
    {
      id: GUILD_ID,
      region: 'us',
      ruleset: 'hardcore',
      name: 'The Last Watch',
      rank: 'member',
      consent: 'gear',
      verified: true,
      can: [],
    },
  ],
};

const SUPPORT = {
  level: 2,
  boosts: 6,
  override: null,
  supporter_role_id: null,
  next: { level: 3, boosts_needed: 4 },
  supporters: [
    { character: 'Kraggor', class: 'warrior', boosts: 2 },
    { character: 'Brightwick', class: 'priest', boosts: 1 },
    { character: 'Sylvaine', class: 'druid', boosts: 1 },
    { character: 'Mortheus', class: 'warlock', boosts: 1 },
    { character: 'Talrin', class: 'hunter', boosts: 1 },
  ],
  mine: null,
  price_cents: 350,
  currency: 'usd',
  max_boosts: 10,
  levels: [
    { level: 1, boosts: 3 },
    { level: 2, boosts: 5 },
    { level: 3, boosts: 10 },
  ],
  perks: {},
};

async function stub(page: Page): Promise<void> {
  await page.route('**/127.0.0.1:9/**', (route) => route.abort('connectionrefused'));
  await page.route('**/v1/me', (route) => route.fulfill(envelope(ME)));
  await page.route('**/v1/guilds/us/hardcore/the-last-watch', (route) =>
    route.fulfill(envelope(buildMockGuildPage())),
  );
  await page.route(`**/v1/guilds/${GUILD_ID}/home`, (route) => {
    const home = buildMockHome(VIEWER_MEMBER);
    return route.fulfill(envelope({ ...home, guild: { ...home.guild, support_level: 2, tag: 'OLY' } }));
  });
  await page.route(`**/v1/guilds/${GUILD_ID}/support`, (route) => route.fulfill(envelope(SUPPORT)));
}

test('the Support tab for a member @1440', async ({ page }) => {
  await stub(page);
  await sizeTo(page, 1440);
  await page.goto(`${GUILD_PATH}#support`);
  await page.getByTestId('guild-support').waitFor({ timeout: 30_000 });
  await settle(page);
  await page.screenshot({ path: target('support-tab-1440.png'), fullPage: true });
});
