// web/tests/e2e/support/officer-tools.ts
// Stubs for the officer tools gate (design/specs/2026-10-25-officer-tools-gate.md), shared by
// tests/e2e/guild-officer-tools.spec.ts and the acceptance captures in
// tests/captures/officer-tools-gate/. The guild control centre is the seeded mock guild
// (src/fixtures/guild/mock-guild.ts); `officerTools` stubs `home.viewer.officer_tools`.
import { createRequire } from 'node:module';
import { expect, type Page } from '@playwright/test';
import {
  GUILD,
  GUILD_ID,
  VIEWER_MEMBER,
  VIEWER_OFFICER,
  buildMockGuildPage,
  buildMockHome,
  buildMockLoot,
  buildMockProgression,
  buildMockRaids,
  buildMockReadiness,
} from '../../../src/fixtures/guild/mock-guild';
import {
  MOCK_CURRENT_NIGHT,
  buildMockCouncilDrop,
  buildMockLootNights,
} from '../../../src/fixtures/guild/mock-loot-council';

export const GUILD_SLUG = 'olympus-xxvii';
export const GUILD_URL = `/guild/${GUILD.region}/${GUILD.ruleset}/${GUILD_SLUG}`;
export const GUILD_SETTINGS_PATH = `${GUILD_URL}/settings`;

export type Viewer = 'officer' | 'member';

export interface GuildCentreStub {
  viewer: Viewer;
  /** Ignored since every tool went free (2026-12-06); the specs passing it are reconciled later. */
  officerTools?: boolean;
  /** Ignored since every tool went free (2026-12-06). */
  raidGuildTools?: boolean;
  /** This officer's account holds the claim (`home.claim.yours`). */
  claimHolder?: boolean;
  /** No boss killed yet this tier: the Loot tab's empty state. */
  emptyLoot?: boolean;
}

export function envelope(data: unknown, status = 200) {
  return {
    status,
    contentType: 'application/json',
    body: JSON.stringify({ ok: status < 400, data, error: null, request_id: 'req-test' }),
  };
}

/** The API's error envelope, as account/api.ts and guild/api.ts read it. */
export function refusal(code: string, message: string, status: number) {
  return {
    status,
    contentType: 'application/json',
    body: JSON.stringify({ ok: false, data: null, error: { code, message }, request_id: 'req-test' }),
  };
}

function viewerName(viewer: Viewer): string {
  return viewer === 'officer' ? VIEWER_OFFICER : VIEWER_MEMBER;
}

/** `/v1/me` for a viewer of the mock guild: an officer carries the officer capabilities. */
function guildCentreMe(viewer: Viewer) {
  const name = viewerName(viewer);
  return {
    user: { id: 7, battletag: 'Fixture#1234', email: null, role: 'user', anonymize: false, premium: false },
    characters: [
      { key: `us/pvp/${name.toLowerCase()}`, region: 'us', ruleset: 'pvp', name, class: 'warrior' },
    ],
    guilds: [
      {
        id: GUILD_ID,
        region: GUILD.region,
        ruleset: GUILD.ruleset,
        name: GUILD.name,
        rank: viewer,
        verified: true,
        can: viewer === 'officer' ? ['approve', 'remove', 'settings', 'award'] : [],
      },
    ],
  };
}

/** Routes the public page, /v1/me, the home and the four depth endpoints of the mock guild. */
export async function stubGuildCentre(page: Page, stub: GuildCentreStub): Promise<void> {
  const name = viewerName(stub.viewer);
  const mock = buildMockHome(name, GUILD.faction, null, true);
  const home = { ...mock, claim: { ...mock.claim, yours: stub.claimHolder === true } };
  const loot = stub.emptyLoot === true ? { ...buildMockLoot(), items: [] } : buildMockLoot();
  await page.route(`**/v1/guilds/${GUILD.region}/${GUILD.ruleset}/${GUILD_SLUG}`, (route) =>
    route.fulfill(envelope(buildMockGuildPage())),
  );
  await page.route('**/v1/me', (route) => route.fulfill(envelope(guildCentreMe(stub.viewer))));
  await page.route(`**/v1/guilds/${GUILD_ID}/home`, (route) => route.fulfill(envelope(home)));
  await page.route(`**/v1/guilds/${GUILD_ID}/raids*`, (route) => route.fulfill(envelope(buildMockRaids())));
  await page.route(`**/v1/guilds/${GUILD_ID}/progression`, (route) =>
    route.fulfill(envelope(buildMockProgression())),
  );
  await page.route(`**/v1/guilds/${GUILD_ID}/readiness`, (route) =>
    route.fulfill(envelope(buildMockReadiness())),
  );
  await page.route(`**/v1/guilds/${GUILD_ID}/loot*`, (route) => route.fulfill(envelope(loot)));
  await stubLootCouncil(page, stub.viewer, stub.emptyLoot === true);
}

/** The loot council's reads (nights, a drop's candidates, the viewer's flags) and its vote and flag
 *  writes, echoed back the way the API answers them. Awards are left to each test. */
export async function stubLootCouncil(page: Page, viewer: Viewer, empty = false): Promise<void> {
  const nights = buildMockLootNights(viewer === 'officer');
  const view = empty ? { ...nights, nights: [{ ...nights.nights[0], drops: [], decisions: [] }] } : nights;
  await page.route(`**/v1/guilds/${GUILD_ID}/loot/nights*`, (route) => route.fulfill(envelope(view)));
  await page.route(`**/v1/guilds/${GUILD_ID}/loot/drops/*/candidates*`, (route) => {
    const url = new URL(route.request().url());
    const itemId = Number(url.pathname.split('/').at(-2));
    return route.fulfill(
      envelope(buildMockCouncilDrop(itemId, url.searchParams.get('night') ?? MOCK_CURRENT_NIGHT)),
    );
  });
  await page.route(`**/v1/guilds/${GUILD_ID}/loot/interest*`, (route) => {
    if (route.request().method() === 'GET')
      return route.fulfill(envelope({ night: MOCK_CURRENT_NIGHT, flags: [] }));
    const body = route.request().postDataJSON() as Record<string, unknown>;
    return route.fulfill(envelope(body));
  });
  await page.route(`**/v1/guilds/${GUILD_ID}/loot/votes`, (route) => {
    const body = route.request().postDataJSON() as { vote: 'yes' | 'no' | null };
    const yes = body.vote === 'yes' ? 1 : 0;
    const no = body.vote === 'no' ? 1 : 0;
    return route.fulfill(envelope({ ...body, votes: { yes, no, voters: 4, mine: body.vote } }));
  });
}

const AXE_SOURCE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

interface AxeResults {
  violations: { id: string; nodes: { target: string[] }[] }[];
}

/**
 * Runs axe on the element matching `selector` and expects no violations. It first waits for the
 * running animations to settle; one cancelled on the way (a loading shimmer whose element is
 * replaced by its loaded or failed state) has settled too, so its AbortError is not a failure.
 */
export async function expectNoAxeViolations(page: Page, selector: string): Promise<void> {
  await page.evaluate(() =>
    Promise.all(
      document.getAnimations().map((animation) =>
        animation.finished.catch((error: unknown) => {
          if (!(error instanceof DOMException && error.name === 'AbortError')) throw error;
        }),
      ),
    ),
  );
  await page.addScriptTag({ path: AXE_SOURCE });
  const results = await page.evaluate(async (context): Promise<AxeResults> => {
    const axe = (window as unknown as { axe: { run: (context: string) => Promise<AxeResults> } }).axe;
    return axe.run(context);
  }, selector);
  expect(results.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }))).toEqual([]);
}

/** The current night's first open drop and its first candidate. */
export function unawardedItem(): { itemId: number; characterKey: string } {
  const drop = buildMockLootNights().nights[0].drops.find((d) => d.state === 'open');
  if (drop === undefined) throw new Error('the mock nights lost their open drops');
  return {
    itemId: drop.item_id,
    characterKey: buildMockCouncilDrop(drop.item_id).candidates[0].character_key,
  };
}

/** The current night's awarded drop (its rail carries the one Undo). */
export function awardedItemId(): number {
  const drop = buildMockLootNights().nights[0].drops.find((d) => d.state === 'awarded');
  if (drop === undefined) throw new Error('the mock nights lost their awarded drop');
  return drop.item_id;
}

/** Opens a drop of the current night in the council's rail. */
export async function pickDrop(page: Page, itemId: number): Promise<void> {
  await page.getByTestId(`guild-loot-drop-${itemId}`).click();
  await expect(page.getByTestId('guild-loot-candidates-skeleton')).toHaveCount(0);
  await expect(page.locator('[data-testid^="guild-loot-candidate-"]').first()).toBeVisible();
}
