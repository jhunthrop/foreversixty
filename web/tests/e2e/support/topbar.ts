// web/tests/e2e/support/topbar.ts
// The top bar's reads and writes for specs and the build screenshots (spec 2026-12-07-top-bar.md
// section 9), answered from the one fixture (src/fixtures/topbar.ts): the unread counts and next
// raid, the Activity inbox and its read mark, the message threads and a thread's read mark, the
// guild's support and the lookup's guild search. `signInAsOfficer` signs in the fixture viewer as
// an officer of Censored with the selector pointing at their hunter.
import type { Page, Route } from '@playwright/test';
import {
  FIXTURE_GUILD_HITS,
  TOPBAR_GUILD,
  fixtureActivity,
  fixtureInbox,
  fixtureSupport,
  fixtureUnread,
  type TopBarScene,
} from '../../../src/fixtures/topbar';
import type { UnreadSummary } from '../../../src/lib/topbar/api-types';
import { type FixtureCharacter, armoryPointer, signInWith, storePointer } from './selector';

const json = (route: Route, data: unknown): Promise<void> =>
  route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, data, error: null, request_id: 'r' }),
  });

export const TOPBAR_VIEWER: FixtureCharacter = {
  name: 'Frickin Laserbeams',
  class: 'Hunter',
  spec: 'Survival',
  level: 60,
  realm: 'Living Flame',
  faction: 'horde',
  buildDaysAgo: 0.01,
};

/** The capabilities of an officer who reviews applications. */
export const OFFICER_CAN = ['approve', 'remove', 'settings', 'award'] as const;

export interface TopBarStubs {
  /** Every POST the bar sent, as `path body`. */
  writes: string[];
  /** The query of every unread read (`guild_id=7&character_key=...`). */
  unreadQueries: string[];
}

export interface TopBarOptions extends TopBarScene {
  now?: Date;
  /** Overrides on the unread answer (counts, no next raid ...). */
  unread?: Partial<UnreadSummary>;
  /** The viewer already boosts the guild. */
  mine?: boolean;
}

/** Signs in the fixture viewer, an officer (or a member) of Censored, pointing at the hunter. */
export async function signInAsOfficer(page: Page, can: readonly string[] = OFFICER_CAN): Promise<void> {
  const line = { guild: { id: TOPBAR_GUILD.id, name: TOPBAR_GUILD.name, verified: true } };
  await signInWith(
    page,
    [{ ...TOPBAR_VIEWER, ...line }],
    [
      {
        id: TOPBAR_GUILD.id,
        region: TOPBAR_GUILD.region,
        ruleset: TOPBAR_GUILD.ruleset,
        name: TOPBAR_GUILD.name,
        verified: true,
        rank: can.length > 0 ? 'Officer' : 'Member',
        can: [...can],
      },
    ],
  );
  await storePointer(page, armoryPointer(TOPBAR_VIEWER));
}

/** Answers every top bar route from the fixture. */
export async function stubTopBar(page: Page, options: TopBarOptions = {}): Promise<TopBarStubs> {
  const now = options.now ?? new Date();
  const scene: TopBarScene = { world: options.world, viewer: options.viewer };
  const writes: string[] = [];
  const record = (route: Route): void => {
    const request = route.request();
    writes.push(`${new URL(request.url()).pathname} ${request.postData() ?? ''}`.trim());
  };
  const unreadQueries: string[] = [];
  await page.route('**/v1/me/unread*', (route) => {
    unreadQueries.push(new URL(route.request().url()).search.replace(/^\?/, ''));
    return json(route, fixtureUnread(now, options.unread, scene));
  });
  await page.route('**/v1/me/activity*', (route) => json(route, fixtureActivity(now, {}, scene)));
  await page.route('**/v1/me/activity/read', (route) => {
    record(route);
    return json(route, { unread: 0 });
  });
  await page.route('**/v1/me/inbox', (route) => json(route, fixtureInbox(now, {}, scene)));
  await page.route('**/v1/me/inbox/*/read', (route) => {
    record(route);
    return json(route, { unread: 0 });
  });
  await page.route(`**/v1/guilds/${(options.world?.guild ?? TOPBAR_GUILD).id}/support`, (route) =>
    json(route, fixtureSupport(options.mine ?? false)),
  );
  await page.route('**/v1/guilds/search*', (route) => json(route, { rows: FIXTURE_GUILD_HITS }));
  return { writes, unreadQueries };
}
