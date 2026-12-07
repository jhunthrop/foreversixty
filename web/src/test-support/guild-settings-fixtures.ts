// web/src/test-support/guild-settings-fixtures.ts
// e2e fixtures for a claimed guild's settings page: the guild, its path, the capabilities an
// officer and the claim holder carry, and the routes the page reads. Envelopes follow
// account/api.ts's requestEnvelope shape.
import type { Page } from '@playwright/test';

/** The guild the settings specs open at SETTINGS_GUILD_PATH. */
export const SETTINGS_GUILD = { id: 501, name: 'The Last Watch', region: 'us', ruleset: 'hardcore' } as const;
export const SETTINGS_GUILD_PATH = '/guild/us/hardcore/the-last-watch/settings';

/** Every capability the claim holder has; an officer without the claim lacks release. */
export const CLAIM_HOLDER_CAN: readonly string[] = ['approve', 'remove', 'settings', 'award', 'release'];
export const OFFICER_CAN: readonly string[] = ['approve', 'remove', 'settings', 'award'];

function envelope(data: unknown, status: number) {
  return {
    status,
    contentType: 'application/json',
    body: JSON.stringify({ ok: status < 400, data, error: null, request_id: 'req-test' }),
  };
}

/** The `/v1/me` envelope for an officer of SETTINGS_GUILD with the given capabilities. */
export function meAsGuildOfficer(can: readonly string[] = CLAIM_HOLDER_CAN) {
  return {
    ok: true,
    data: {
      user: { id: 7, battletag: 'Fixture#1234', email: null, role: 'user', anonymize: false },
      characters: [],
      guilds: [{ ...SETTINGS_GUILD, rank: 'officer', verified: true, can }],
    },
    error: null,
    request_id: 'r',
  };
}

/** GET /v1/guilds/{id}/settings for a claimed guild. */
const GUILD_SETTINGS = {
  default_visibility: 'guild',
  officer_max_rank_index: 1,
  raider_rank_indexes: [2, 3],
  claimed_by: { name: 'Thornhide', class: 'druid', character_key: 'us/hardcore/thornhide' },
  claim_pending: null,
  claim: { state: 'claimed', since: '2026-09-01T00:00:00Z', frozen: false },
  invite: { rotated_at: null, url: null, made_by: null },
};

/** Routes the public guild page and the settings read that SETTINGS_GUILD_PATH makes. */
export async function routeGuildSettingsPage(page: Page): Promise<void> {
  const { region, ruleset } = SETTINGS_GUILD;
  await page.route(`**/v1/guilds/${region}/${ruleset}/the-last-watch`, (route) =>
    route.fulfill(envelope({ guild: SETTINGS_GUILD, progression: [], roster_best: [], reports: [] }, 200)),
  );
  await page.route(`**/v1/guilds/${SETTINGS_GUILD.id}/settings`, (route) =>
    route.fulfill(envelope(GUILD_SETTINGS, 200)),
  );
}
