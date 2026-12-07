// web/tests/e2e/support/guild-billing.ts
// The API envelope the guild settings specs answer with. The billing openers went with the
// guild plans (2026-12-06, every tool free); the file keeps its name for its importers.
import { SETTINGS_GUILD } from '../../../src/test-support/guild-settings-fixtures';

export const GUILD_ID = SETTINGS_GUILD.id;

export function envelope(data: unknown, status = 200) {
  return {
    status,
    contentType: 'application/json',
    body: JSON.stringify({
      ok: status < 400,
      data: status < 400 ? data : null,
      error: status < 400 ? null : data,
      request_id: 'req-test',
    }),
  };
}
