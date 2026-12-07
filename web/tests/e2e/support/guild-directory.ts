// web/tests/e2e/support/guild-directory.ts
// The Recruiting guilds directory's reads (plan 2026-12-06-recruiting-guilds.md): /guild and the
// home page ask GET /v1/guilds/recruiting and GET /v1/guilds/featured. A spec about the page
// around them answers them here; the rows come from the component tests' own fixture.
import type { Page } from '@playwright/test';
import type { Directory, DirectoryGuild } from '../../../src/lib/guild/directory';
import { guildRow } from '../../../src/components/guild/directory/guild-row.fixture';
import { envelope } from './guild-billing';

export { guildRow };

/** Answers the directory with `guilds` (and `featured`), recording every query string asked. */
export async function stubDirectory(
  page: Page,
  guilds: readonly DirectoryGuild[] = [],
  featured: readonly DirectoryGuild[] = [],
): Promise<string[]> {
  const asked: string[] = [];
  await page.route('**/v1/guilds/recruiting*', (route) => {
    const url = new URL(route.request().url());
    asked.push(url.search);
    const directory: Directory = {
      guilds: [...guilds],
      featured: [...featured],
      total: guilds.length + featured.length,
      page: Number(url.searchParams.get('page') ?? '1'),
    };
    return route.fulfill(envelope(directory));
  });
  return asked;
}
