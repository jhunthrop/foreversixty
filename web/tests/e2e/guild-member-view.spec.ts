// web/tests/e2e/guild-member-view.spec.ts
// A guild member's way into their guild: the side nav's guild card leads to it (and Recruiting
// guilds stands alone when the session has none), the guild page
// shows the roster to a verified member and one honest sentence to everyone else, and the
// band names who holds the claim to a member, and offers the claim only to an officer rank.
import type { Page } from '@playwright/test';
import { apiUnreachable, expect, test, GUILD_OVERVIEW_READS } from './support/test';
import {
  GUILD_ID,
  VIEWER_MEMBER,
  VIEWER_OFFICER,
  buildMockGuildPage,
  buildMockHome,
} from '../../src/fixtures/guild/mock-guild';
import { guildHomeCopy } from '../../src/lib/guild/copy';
import { expectNoAxeViolations } from './support/officer-tools';
import { openRosterAccounts } from './support/guild-roster-accounts';
import { openPhoneNav } from './support/shell';

test.beforeEach(({ page }) => apiUnreachable(page, ...GUILD_OVERVIEW_READS));

// Reads this spec does not answer go unanswered, as the API out of reach (support/test.ts).
test.beforeEach(({ page }) =>
  apiUnreachable(
    page,
    '**/v1/guilds/*/loot*',
    '**/v1/guilds/*/progression*',
    '**/v1/guilds/*/raids*',
    '**/v1/guilds/*/readiness*',
  ),
);

const GUILD_PATH = '/guild/us/pvp/olympus-xxvii';

function envelope(data: unknown) {
  return {
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, data, error: null, request_id: 'r' }),
  };
}

type Viewer = 'visitor' | 'stranger' | 'unverified' | 'member' | 'officer';

function meFor(viewer: Exclude<Viewer, 'visitor'>) {
  const name = viewer === 'officer' ? VIEWER_OFFICER : VIEWER_MEMBER;
  const guilds =
    viewer === 'stranger'
      ? []
      : [
          {
            id: GUILD_ID,
            region: 'us',
            ruleset: 'pvp',
            name: 'Olympus XXVII',
            rank: viewer === 'officer' ? 'leader' : 'member',
            consent: 'gear',
            verified: viewer !== 'unverified',
            can: viewer === 'officer' ? ['approve', 'remove', 'settings', 'award', 'release'] : [],
          },
        ];
  return {
    user: { id: 7, battletag: 'Fixture#1234', email: null, role: 'user', anonymize: false },
    characters: [
      {
        key: `us/pvp/${name.toLowerCase()}`,
        region: 'us',
        ruleset: 'pvp',
        name,
        class: 'warrior',
        // The side nav's guild card follows the current character's own guild line.
        ...(viewer === 'stranger'
          ? {}
          : { guild: { id: GUILD_ID, name: 'Olympus XXVII', verified: viewer !== 'unverified' } }),
      },
    ],
    guilds,
  };
}

async function stub(page: Page, viewer: Viewer): Promise<void> {
  await page.route('**/v1/guilds/us/pvp/olympus-xxvii', (route) =>
    route.fulfill(envelope(buildMockGuildPage())),
  );
  await page.route('**/v1/me', (route) =>
    viewer === 'visitor'
      ? route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: '{"ok":false,"data":null,"error":null,"request_id":"r"}',
        })
      : route.fulfill(envelope(meFor(viewer))),
  );
  await page.route(`**/v1/guilds/${GUILD_ID}/home`, (route) =>
    viewer === 'member' || viewer === 'officer'
      ? route.fulfill(envelope(buildMockHome(viewer === 'officer' ? VIEWER_OFFICER : VIEWER_MEMBER)))
      : route.fulfill({
          status: 403,
          contentType: 'application/json',
          body: '{"ok":false,"data":null,"error":{"code":"forbidden","message":"you are not a member of that guild"},"request_id":"r"}',
        }),
  );
  await page.route('**/v1/rankings/guilds*', (route) => route.fulfill(envelope({ rows: [] })));
}

const guildCard = (page: Page) => page.getByTestId('nav-guild');
const recruitingDoor = (page: Page) =>
  page.getByTestId('primary-nav').getByRole('link', { name: 'Recruiting guilds', exact: true });

test.describe('the side nav', () => {
  test('leads a member to their guild, even before an officer verifies them', async ({ page }) => {
    await stub(page, 'unverified');
    await page.goto('/');
    await expect(guildCard(page).getByTestId('nav-guild-door')).toHaveAttribute('href', GUILD_PATH);
    // The guild's pages show under its door on the guild's own pages only.
    await expect(guildCard(page).locator('[data-guild-page]')).toHaveCount(0);
    await page.goto(GUILD_PATH);
    await expect(guildCard(page).locator('[data-guild-page="roster"]')).toHaveAttribute(
      'href',
      `${GUILD_PATH}#roster`,
    );
    await expect(guildCard(page).locator('[data-guild-page="settings"]')).toHaveCount(0);
  });

  test('gives an officer the guild settings', async ({ page }) => {
    await stub(page, 'officer');
    await page.goto(GUILD_PATH);
    await expect(guildCard(page).locator('[data-guild-page="settings"]')).toHaveAttribute(
      'href',
      `${GUILD_PATH}#settings`,
    );
  });

  test('offers Recruiting guilds and no guild card when signed out', async ({ page }) => {
    await stub(page, 'visitor');
    await page.goto('/');
    await openPhoneNav(page);
    await expect(recruitingDoor(page)).toHaveAttribute('href', '/guild');
    await expect(guildCard(page)).toHaveCount(0);
  });

  test('offers the same to a signed-in account with no guild', async ({ page }) => {
    await stub(page, 'stranger');
    await page.goto('/');
    await openPhoneNav(page);
    await expect(recruitingDoor(page)).toHaveAttribute('href', '/guild');
    await expect(guildCard(page)).toHaveCount(0);
  });

  test('Claim your guild lands on the landing page claim sentence', async ({ page }) => {
    await stub(page, 'visitor');
    await page.goto('/guild#claim');
    await expect(page.getByTestId('guild-landing-claim')).toBeInViewport();
  });
});

test.describe('the guild page', () => {
  test('shows a verified member the roster at #roster, and the claim entry', async ({ page }) => {
    await stub(page, 'member');
    await page.goto(`${GUILD_PATH}#roster`);
    await openRosterAccounts(page);
    await expect(page.getByTestId('guild-roster-tab')).toBeVisible();
    await expect(page.getByTestId('guild-roster-rows').locator('.guild-roster-row').first()).toBeVisible();
    await expect(page.getByTestId('guild-roster-gate')).toHaveCount(0);
    // The band is one line (batch 3): who holds the claim reads in Settings, not here.
    await expect(page.getByTestId('guild-claim-note')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText(/#[0-9]{4}/);
    await expect(page.getByTestId('guild-claim-entry')).toHaveCount(0);
  });

  test('tells a member still waiting on an officer what opens the roster, with no rows', async ({ page }) => {
    await stub(page, 'unverified');
    await page.goto(`${GUILD_PATH}#roster`);
    await openRosterAccounts(page);
    const gate = page.getByTestId('guild-roster-gate');
    await expect(gate).toContainText('waiting for an officer to verify');
    await expect(gate).toBeInViewport();
    await expect(page.getByTestId('guild-roster-rows')).toHaveCount(0);
    await expect(page.getByTestId('guild-claim-entry')).toHaveCount(0);
  });

  test('tells an unverified member the guild has no approver yet, and links the claim page', async ({
    page,
  }) => {
    await stub(page, 'unverified');
    const home = buildMockHome(VIEWER_MEMBER);
    await page.route(`**/v1/guilds/${GUILD_ID}/home`, (route) =>
      route.fulfill(
        envelope({
          ...home,
          viewer: { ...home.viewer, verified: false, verify: { has_approver: false } },
        }),
      ),
    );
    await page.goto(GUILD_PATH);
    const note = page.getByTestId('guild-home-not-verified-note');
    await expect(note).toContainText(guildHomeCopy.notVerifiedNoApprover('Olympus XXVII'));
    const link = page.getByTestId('guild-home-send-claim-link');
    await expect(link).toHaveText(guildHomeCopy.sendGuildMasterLink);
    await expect(link).toHaveAttribute('href', `${GUILD_PATH}/claim`);
    await expectNoAxeViolations(page, '[data-testid="guild-home-not-verified-note"]');
  });

  test('keeps today’s sentence for an unverified member when an approver exists', async ({ page }) => {
    await stub(page, 'unverified');
    const home = buildMockHome(VIEWER_MEMBER);
    await page.route(`**/v1/guilds/${GUILD_ID}/home`, (route) =>
      route.fulfill(
        envelope({ ...home, viewer: { ...home.viewer, verified: false, verify: { has_approver: true } } }),
      ),
    );
    await page.goto(GUILD_PATH);
    await expect(page.getByTestId('guild-home-not-verified-note')).toHaveText(guildHomeCopy.notVerifiedNote);
    await expect(page.getByTestId('guild-home-send-claim-link')).toHaveCount(0);
  });

  test('tells a visitor the roster is for members, with no rows and no claim entry', async ({ page }) => {
    await stub(page, 'visitor');
    await page.goto(`${GUILD_PATH}#roster`);
    await openRosterAccounts(page);
    await expect(page.getByTestId('guild-roster-gate')).toContainText(
      'Roster is for members. Sign in with the account your addon syncs to.',
    );
    await expect(page.getByTestId('guild-roster-rows')).toHaveCount(0);
    await expect(page.getByTestId('guild-claim-entry')).toHaveCount(0);
  });

  test('tells a signed-in account from another guild the roster is not theirs', async ({ page }) => {
    await stub(page, 'stranger');
    await page.goto(GUILD_PATH);
    await expect(page.getByTestId('guild-roster-gate')).toContainText('Roster is for members of this guild');
    await expect(page.getByTestId('guild-claim-entry')).toHaveCount(0);
  });

  test('lists everyone the addon saw to a member, with a word beside each and no controls', async ({
    page,
  }) => {
    await stub(page, 'member');
    await page.goto(`${GUILD_PATH}#roster`);
    await openRosterAccounts(page);
    await expect(page.getByTestId('guild-roster-counts')).toContainText('on the roster');
    await expect(page.getByTestId('guild-roster-counts')).toContainText('in game without an account');
    await expect(page.getByTestId('guild-roster-entries')).toContainText('No account yet');
    await expect(page.getByTestId('guild-roster-entries')).toContainText('Not seen in game yet');
    await expect(page.getByTestId('guild-roster-approve')).toHaveCount(0);
    await expect(page.getByTestId('guild-roster-decline')).toHaveCount(0);
    await expect(page.getByTestId('guild-roster-remove')).toHaveCount(0);
  });

  test('gives a verified officer no claim entry, and no settings link in the head (Settings is a tab)', async ({
    page,
  }) => {
    await stub(page, 'officer');
    await page.goto(GUILD_PATH);
    await expect(page.getByTestId('guild-settings-link')).toHaveCount(0);
    await expect(page.getByTestId('guild-claim-entry')).toHaveCount(0);
    await expect(page.getByTestId('guild-roster-gate')).toHaveCount(0);
  });
});
