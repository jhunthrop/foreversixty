// web/tests/e2e/support/test.ts
// The one `test` every e2e spec imports (src/e2e-hermetic.test.ts enforces it). It extends
// Playwright's own with the API guard (tests/hermetic.ts): the browser context answers any API
// request a spec did not stub by aborting it, records it, and fails the test with the list once
// the test body is done. Routes a spec adds (page or context) win over these, since Playwright
// tries the newest handler first and page routes before context routes.
//
// AMBIENT_READS and AMBIENT_BEACONS below are the only exceptions: background reads and view
// beacons that pages across the site make whatever the spec is about, each with the one answer
// it gets when no spec stubs it. Every other unstubbed request, and any other unstubbed write,
// fails the test. A spec that cares about one
// of these reads stubs it itself.
import { test as base, type BrowserContext, type Page, type Route } from '@playwright/test';
import { API_ORIGIN_GLOBS, DEAD_API_BASE, PRODUCTION_API_HOST } from '../../hermetic';

export { expect } from '@playwright/test';

const SIGNED_OUT = { data: null, error: { code: 'unauthorized', message: 'Sign in first.' } };

type AmbientAnswer = (route: Route) => Promise<void>;

/** The signed-out visitor: what the header renders for anyone without a session. */
const signedOut: AmbientAnswer = (route) => route.fulfill({ status: 401, json: SIGNED_OUT });

/** The API out of reach: these reads are enrichment the page renders without. */
const unreachable: AmbientAnswer = (route) => route.abort('connectionrefused');

interface AmbientRead {
  path: RegExp;
  answer: AmbientAnswer;
}

const CHARACTER = '/v1/characters/[a-z]+/[a-z]+/[a-z0-9-]+';

/** GET reads with a default answer, by path. Keep this short: a new read fails loudly until a
 *  spec stubs it or it is shown to be site-wide background like these. */
const AMBIENT_READS: readonly AmbientRead[] = [
  // Every page's header asks who is signed in.
  { path: /^\/v1\/me$/, answer: signedOut },
  // The character selector and the sim pages enrich a known character with its sim input and rating.
  { path: new RegExp(`^${CHARACTER}/(sim-input|rating)$`), answer: unreachable },
  // The planner, sim and rankings pages refresh the build's spec and phase lists.
  { path: /^\/v1\/(specs|phases)$/, answer: unreachable },
  // Report pages: percentiles and per-fight ratings.
  { path: /^\/v1\/rankings\/percentile$/, answer: unreachable },
  { path: /^\/v1\/reports\/[a-z0-9]+\/fights\/\d+\/ratings$/, answer: unreachable },
  // The home and logs feeds, the header's finished-sim line and the coach's recent list.
  { path: /^\/v1\/(reports|reports\/recent|rankings\/guilds|sims|me\/coach\/recent)$/, answer: unreachable },
  // The character page's activity and the owner's standing line (character spec section 6):
  // below the page's own answer, each left out when it does not load.
  { path: /^\/v1\/(feed|home)$/, answer: unreachable },
  { path: /^\/v1\/guilds\/\d+\/home$/, answer: unreachable },
  // The side nav's guild card reads the viewer's guild support level on every page (NavGuild).
  { path: /^\/v1\/guilds\/\d+\/support$/, answer: unreachable },
  // The top bar's unread counts and next raid, polled on every page signed in (spec 2026-12-07 9.1):
  // out of reach, the bell and Messages draw without a pill.
  { path: /^\/v1\/me\/unread$/, answer: unreachable },
  // The top bar's lookup asks for guilds beside characters once three letters are typed.
  { path: /^\/v1\/guilds\/search$/, answer: unreachable },
  // The home page's Featured guilds row.
  { path: /^\/v1\/guilds\/featured$/, answer: unreachable },
];

/** POST beacons with a default answer, by path: fire-and-forget counts a page sends whatever the
 *  spec is about. Every other unstubbed write fails the test. */
const AMBIENT_BEACONS: readonly AmbientRead[] = [
  // A guild page and a recruiting card count a view (first-party guild analytics, 2026-12-06).
  { path: /^\/v1\/guilds\/\d+\/views$/, answer: unreachable },
];

function ambientAnswer(route: Route): AmbientAnswer | null {
  const request = route.request();
  const method = request.method();
  const listed = method === 'GET' ? AMBIENT_READS : method === 'POST' ? AMBIENT_BEACONS : [];
  const { pathname } = new URL(request.url());
  return listed.find((read) => read.path.test(pathname))?.answer ?? null;
}

async function guardApi(context: BrowserContext, unstubbed: string[]): Promise<void> {
  const guard = async (route: Route): Promise<void> => {
    const answer = ambientAnswer(route);
    if (answer !== null) {
      await answer(route);
      return;
    }
    unstubbed.push(`${route.request().method()} ${route.request().url()}`);
    await route.abort('blockedbyclient');
  };
  for (const glob of API_ORIGIN_GLOBS) await context.route(glob, guard);
}

function unstubbedMessage(unstubbed: readonly string[]): string {
  const lines = [
    'Unstubbed API requests (stub them with page.route; tests never reach a real API):',
    ...unstubbed.map((request) => `  ${request}`),
  ];
  if (unstubbed.some((request) => request.includes(`//${PRODUCTION_API_HOST}/`))) {
    lines.push(`The served dist points at production: rebuild it with PUBLIC_API_BASE_URL=${DEAD_API_BASE}.`);
  }
  return lines.join('\n');
}

/** A spec's explicit "this read goes unanswered here": the page is tested without it. Routed on
 *  the context, so any stub the test itself adds (page or context) still wins. */
/** The guild Overview's own reads (web layout spec 2026-11-05 7.1): a spec that opens a guild page
 *  and does not answer them leaves them unreachable, so the Overview draws without those modules. */
export const GUILD_OVERVIEW_READS: readonly string[] = [
  '**/v1/guilds/*/me/checklist*',
  '**/v1/guilds/*/officer/actions',
  '**/v1/guilds/*/attendance/recent*',
  '**/v1/guilds/*/recruit',
  // the dense week (guild dense spec 5.1, 5.2): the tier's loot nights, the open applications, your profile
  '**/v1/guilds/*/loot/nights*',
  '**/v1/guilds/*/applications*',
  '**/v1/guilds/*/members/*/profile',
  // The setup checklist the settings page and the claim page read (guild onboarding 2026-11-09).
  '**/v1/guilds/*/setup',
];

/** The raid planner's figure reads (h-guild-tabs): the officer's readiness for the raid and the
 *  attendance strip, a member's own checklist. A raid spec that does not answer them leaves the
 *  planner's figures without those columns. */
export const GUILD_PLANNER_READS: readonly string[] = [
  '**/v1/guilds/*/readiness*',
  '**/v1/guilds/*/attendance/recent*',
  '**/v1/guilds/*/me/checklist*',
];

export async function apiUnreachable(page: Page, ...globs: readonly string[]): Promise<void> {
  for (const glob of globs) await page.context().route(glob, unreachable);
}

export const test = base.extend({
  context: async ({ context }, use) => {
    const unstubbed: string[] = [];
    await guardApi(context, unstubbed);
    await use(context);
    if (unstubbed.length > 0) throw new Error(unstubbedMessage(unstubbed));
  },
});
