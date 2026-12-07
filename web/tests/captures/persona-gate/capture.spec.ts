// web/tests/captures/persona-gate/capture.spec.ts
// Screenshots of every surface the 2026-12-06 free-app and guild-boosts workstream added or
// changed, for the persona gate (ux-designer, wow-player, ai-slop, info-density, guild-officer).
// The clock is Wed 23 Dec 2026 (fixtures.ts: raids opened 9 Dec, the guild has played since).
// Not a test of behaviour. PNGs go to design/reviews/2026-12-06-persona-gate/ as
// <surface>-<width>.png; the INDEX.md there lists each one. Run from web/ (see the config).
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { test } from '@playwright/test';
import {
  buildMockHome,
  buildMockGuildPage,
  VIEWER_MEMBER,
  VIEWER_OFFICER,
} from '../../../src/fixtures/guild/mock-guild';
import { buildMockLootNights } from '../../../src/fixtures/guild/mock-loot-council';
import {
  buildMockOfficerApplications,
  buildMockProfile,
  buildMockRecruitCard,
} from '../../../src/fixtures/guild/mock-recruit';
import { stubRecruit } from '../../e2e/support/guild-recruit';
import {
  MEMBER_ALT,
  ONYXIA_ID,
  ONYXIA_SIGNUPS,
  stubGuildRaids,
  storedRaid,
  type RaidStub,
  type SignupSeed,
} from '../../e2e/support/guild-raids';
import { envelope } from '../../e2e/support/officer-tools';
import { SIGNED_OUT } from '../../e2e/support/subscribe-stubs';
import { settle, sizeTo, targetIn } from '../support/capture-kit';
import * as fx from './fixtures';

const target = targetIn('2026-12-06-persona-gate');
const PAIR = [1440, 390] as const;
const WIDE = [1440, 390, 2000] as const;
const DEAD_API = '**/127.0.0.1:9/**';
const VIEWPORT_HEIGHT = 1000;
/** A laptop screen: the viewport-only shots show what sits above the fold. */
const LAPTOP_HEIGHT = 900;
const TALL_NAV_HEIGHT = 1400;
const LOAD_MS = 30_000;
const SETTLE_LONG_MS = 1200;

const feedRow = (id: string, kind: string, tag: string, crest: string, segments: object[], at: string) => ({
  id,
  kind,
  at,
  tag,
  icon: null,
  crest,
  quality: null,
  href: '/rankings',
  date_only: false,
  segments,
});
const FEED_ROWS = [
  feedRow(
    '1',
    'guild_raid',
    'your_guild',
    'warrior',
    [
      { text: 'Kraggor', style: 'name', class: 'warrior' },
      { text: ' and Olympus XXVII cleared ' },
      { text: "Onyxia's Lair", style: 'strong' },
    ],
    '2026-12-20T21:10:00Z',
  ),
  feedRow(
    '2',
    'ranking_top',
    'rankings',
    'mage',
    [
      { text: 'Pyrewisp', style: 'name', class: 'mage' },
      { text: ' took the top Fire Mage parse on ' },
      { text: 'Onyxia', style: 'strong' },
    ],
    '2026-12-22T17:30:00Z',
  ),
  feedRow(
    '3',
    'log_upload',
    'logs',
    'priest',
    [
      { text: 'Lightbrand', style: 'name', class: 'priest' },
      { text: ' uploaded a log of ' },
      { text: 'Onyxia', style: 'strong' },
    ],
    '2026-12-22T23:50:00Z',
  ),
  feedRow(
    '4',
    'bis_change',
    'best_in_slot',
    'rogue',
    [{ text: 'Combat Rogue best in slot updated for level 60' }],
    '2026-12-21T20:00:00Z',
  ),
];

/** The first tier's boss table holds Onyxia only, so every guild on the board is 1/1; the
 *  kill dates tell them apart (Olympus XXVII's last kill was Sun 20 Dec, 9 pm Chicago). */
const topGuild = (rank: number, name: string, foughtAt: string) => ({
  rank,
  guild: { name, ruleset: 'pvp', region: 'us' },
  value: 1,
  bosses_raid: "Onyxia's Lair",
  kills: 1,
  bosses_total: 1,
  fought_at: foughtAt,
});
const TOP_GUILDS = [
  topGuild(1, 'Stoneward Collective', '2026-12-11T03:40:00Z'),
  topGuild(2, 'Cinderfall Assembly', '2026-12-12T04:15:00Z'),
  topGuild(3, 'Hollow Oak Chapter', '2026-12-14T03:05:00Z'),
  topGuild(4, 'Olympus XXVII', '2026-12-21T03:10:00Z'),
  topGuild(5, 'Dunmere Reavers', '2026-12-22T04:20:00Z'),
];

type Who = Fx | null;
type Fx = fx.Viewer;

interface Scene {
  who: Who;
  /** The guild's support view; null leaves the support read refused (support off). */
  support?: ReturnType<typeof fx.supportView> | null;
  /** Home overlay: the level, header image and tag the guild page wears. */
  guildDressing?: boolean;
  me?: unknown;
}

/** The session and the support read; registered again after a stub that must not shadow them. */
async function overlayMe(page: Page, scene: Scene): Promise<void> {
  await page.route('**/v1/me', (route) =>
    scene.who === null && scene.me === undefined
      ? route.fulfill(SIGNED_OUT)
      : route.fulfill(envelope(scene.me ?? fx.meFor(scene.who as Fx))),
  );
  await page.route(`**/v1/guilds/${fx.GUILD_ID}/support`, (route) =>
    scene.support === undefined || scene.support === null
      ? route.fulfill({
          status: 404,
          contentType: 'application/json',
          body: '{"ok":false,"data":null,"error":{"code":"not_found","message":"Not found."},"request_id":"r"}',
        })
      : route.fulfill(envelope(scene.support)),
  );
}

/** The fixture sync writes 1 px stand-ins for the catalogue icons; the captures serve the build's
 *  real icons from data/builds so no icon frame paints empty. */
const BUILDS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../data/builds');
const ICON_PATH = /\/data\/([^/]+)\/icons\/([a-z0-9_]+\.webp)$/;

async function serveRealIcons(page: Page): Promise<void> {
  await page.route(ICON_PATH, (route) => {
    const [, build, file] = ICON_PATH.exec(new URL(route.request().url()).pathname) ?? [];
    const real = build === undefined ? '' : path.join(BUILDS_DIR, build, 'icons', file);
    return real !== '' && existsSync(real) ? route.fulfill({ path: real }) : route.fallback();
  });
}

async function base(page: Page, scene: Scene): Promise<void> {
  await page.route(DEAD_API, (route) => route.abort('connectionrefused'));
  await serveRealIcons(page);
  await page.clock.install({ time: fx.CAPTURE_NOW });
  await page.clock.resume();
  if (scene.who !== null || scene.me !== undefined) {
    await page.context().addCookies([{ name: 'fs_csrf', value: 'token', domain: 'localhost', path: '/' }]);
  }
  await overlayMe(page, scene);
  await page.route('**/v1/rankings/guilds*', (route) => route.fulfill(envelope({ rows: TOP_GUILDS })));
  await page.route('**/v1/feed*', (route) => route.fulfill(envelope({ rows: FEED_ROWS, next_cursor: null })));
  await page.addInitScript(() => {
    const hide = document.createElement('style');
    hide.textContent = 'astro-dev-toolbar{display:none!important}';
    document.addEventListener('DOMContentLoaded', () => document.head.append(hide));
  });
  await page.route('**/v1/guilds/featured*', (route) =>
    route.fulfill(envelope({ guilds: fx.featuredGuilds() })),
  );
}

/** The guild's pages with the support dressing (level II, header art, tag) on top of the raids stub. */
async function guildScene(page: Page, scene: Scene, stub: RaidStub | null): Promise<void> {
  const name = scene.who === 'officer' ? VIEWER_OFFICER : VIEWER_MEMBER;
  await page.route(`**/v1/guilds/${fx.GUILD_ID}/home`, (route) => {
    const home = buildMockHome(name, undefined, null, true, { nextRaid: stub?.nextRaid() });
    const guild = scene.guildDressing
      ? { ...home.guild, support_level: 2, header_url: fx.HEADER_ART, tag: 'OLY' }
      : home.guild;
    // The member's needs read the same gear as the overview's checklist.
    const standing =
      scene.who === 'member' && home.standing != null
        ? { ...home.standing, needs_before_next_raid: fx.MEMBER_NEEDS }
        : home.standing;
    return route.fulfill(envelope({ ...home, guild, standing }));
  });
  await page.route(/\/v1\/home\?/, (route) => route.fulfill(envelope(fx.homeAnswer())));
  await page.route('**/v1/guilds/us/pvp/olympus-xxvii', (route) =>
    route.fulfill(envelope(buildMockGuildPage())),
  );
}

/** The member's own week: her profile and the two Onyxia nights matched to guild raids. */
async function memberWeekReads(page: Page, stub: RaidStub): Promise<void> {
  await page.route(`**/v1/guilds/${fx.GUILD_ID}/members/me/profile`, (route) =>
    route.fulfill(envelope(fx.memberProfile(buildMockProfile(VIEWER_MEMBER)))),
  );
  await page.route(new RegExp(`/v1/guilds/${fx.GUILD_ID}/raids(\\?.*)?$`), (route) =>
    route.request().method() === 'GET'
      ? route.fulfill(envelope(fx.withPastRaidIds(stub.raidsPage())))
      : route.fallback(),
  );
  for (const id of fx.PAST_RAID_IDS) {
    await page.route(`**/v1/guilds/${fx.GUILD_ID}/raids/${id}`, (route) =>
      route.fulfill(envelope(fx.pastNight(stub.view(ONYXIA_ID), id))),
    );
  }
}

/** The reads the overview and the applications page make beyond the raids stub's own. */
async function overviewReads(page: Page, who: Fx): Promise<void> {
  await page.route(`**/v1/guilds/${fx.GUILD_ID}/me/checklist*`, (route) =>
    route.fulfill(envelope(fx.checklist())),
  );
  await page.route(`**/v1/guilds/${fx.GUILD_ID}/officer/actions`, (route) =>
    route.fulfill(envelope(fx.officerActions())),
  );
  await page.route(`**/v1/guilds/${fx.GUILD_ID}/loot/nights*`, (route) =>
    route.fulfill(envelope(fx.shiftLootNights(buildMockLootNights(who === 'officer')))),
  );
  await page.route(`**/v1/guilds/${fx.GUILD_ID}/recruit`, (route) =>
    route.request().method() === 'GET'
      ? route.fulfill(envelope(fx.publicCard(buildMockRecruitCard())))
      : route.fallback(),
  );
}

/** Onyxia's Lair on the next raid night, the viewer signed up on one character. */
function nextRaid(who: Fx, seeds?: SignupSeed[]) {
  const viewer = who === 'officer' ? VIEWER_OFFICER : VIEWER_MEMBER;
  return storedRaid({
    id: ONYXIA_ID,
    starts_at: fx.NEXT_RAID_STARTS_AT,
    notes_html: fx.RAID_NOTES_HTML,
    notes: fx.RAID_NOTES_MD,
    seeds: seeds ?? fx.raidSeeds(ONYXIA_SIGNUPS, MEMBER_ALT, viewer),
  });
}

async function open(page: Page, width: number, url: string, height = VIEWPORT_HEIGHT): Promise<void> {
  await sizeTo(page, width, height);
  await page.goto(url);
  await page.locator('main').first().waitFor({ timeout: LOAD_MS });
  await page.waitForLoadState('networkidle', { timeout: LOAD_MS }).catch(() => undefined);
  await page.waitForTimeout(SETTLE_LONG_MS);
}

async function shot(page: Page, surface: string, width: number, fullPage = true): Promise<void> {
  await settle(page);
  await page.screenshot({ path: target(`${surface}-${width}.png`), fullPage });
}

function eachWidth(
  title: string,
  widths: readonly number[],
  body: (page: Page, width: number) => Promise<void>,
): void {
  for (const width of widths) test(`${title} @${width}`, ({ page }) => body(page, width));
}

// ---- 1. home, signed out ------------------------------------------------------------------

eachWidth('home signed out', PAIR, async (page, width) => {
  await base(page, { who: null });
  await open(page, width, '/');
  await shot(page, 'home-signed-out', width);
});

// ---- 2. recruiting directory --------------------------------------------------------------

async function directoryScene(page: Page): Promise<void> {
  // An unguilded viewer: a guild member's /guild opens their own guild instead of the directory.
  await base(page, { who: null, me: fx.meUnguilded() });
  await page.route('**/v1/guilds/recruiting*', (route) =>
    route.fulfill(envelope(fx.directory(new URL(route.request().url()).searchParams.get('class') ?? ''))),
  );
}

eachWidth('guilds directory', WIDE, async (page, width) => {
  await directoryScene(page);
  await open(page, width, '/guild');
  await shot(page, 'guilds-directory', width);
});

test('guilds directory above the fold @1440', async ({ page }) => {
  await directoryScene(page);
  await open(page, 1440, '/guild', LAPTOP_HEIGHT);
  await shot(page, 'guilds-directory-viewport', 1440, false);
});

eachWidth('guilds directory filtered', [1440, 390], async (page, width) => {
  await directoryScene(page);
  await open(page, width, '/guild?role=healer&days=2,4&play_style=semi_hardcore');
  await shot(page, 'guilds-directory-filtered', width);
});

eachWidth('guilds directory filter sheet', [390], async (page, width) => {
  await directoryScene(page);
  await open(page, width, '/guild?role=healer&days=2,4&play_style=semi_hardcore');
  await page.getByTestId('directory-filters-open').click();
  await page.getByTestId('directory-filters-sheet').waitFor({ timeout: LOAD_MS });
  await shot(page, 'guilds-directory-filters-sheet', width);
});

// ---- 3. looking for guild -----------------------------------------------------------------

async function lfgScene(page: Page, listed: boolean, officer = false): Promise<void> {
  await base(page, { who: null, me: officer ? fx.meFor('officer') : fx.meUnguilded() });
  // Solenne's own card shows once she is listed, and to an officer browsing the players.
  await page.route('**/v1/lfg*', (route) => route.fulfill(envelope(fx.lfgPage(officer, listed || officer))));
  await page.route('**/v1/me/lfg', (route) => route.fulfill(envelope(fx.myLfg(listed))));
}

eachWidth('lfg directory', WIDE, async (page, width) => {
  await lfgScene(page, false);
  await open(page, width, '/looking-for-guild');
  await shot(page, 'lfg-directory', width);
});

eachWidth('lfg directory with the viewer listed', PAIR, async (page, width) => {
  await lfgScene(page, true);
  await open(page, width, '/looking-for-guild');
  await page.getByText('Edit your listing').waitFor({ timeout: LOAD_MS });
  await shot(page, 'lfg-directory-listed', width);
});

eachWidth('lfg directory, officer invite', PAIR, async (page, width) => {
  await lfgScene(page, false, true);
  await open(page, width, '/looking-for-guild');
  await shot(page, 'lfg-directory-officer', width);
});

eachWidth('lfg filters sheet', [390], async (page, width) => {
  await lfgScene(page, false);
  await open(page, width, '/looking-for-guild?role=healer&days=2,4');
  await page.getByTestId('lfg-filters-open').click();
  await page.getByTestId('lfg-filters-sheet').waitFor({ timeout: LOAD_MS });
  await shot(page, 'lfg-filters-sheet', width);
});

eachWidth('lfg own listing editor', PAIR, async (page, width) => {
  await lfgScene(page, true);
  await open(page, width, '/looking-for-guild#looking');
  await page.getByTestId('lfg-editor').waitFor({ timeout: LOAD_MS });
  await shot(page, 'lfg-listing-editor', width);
});

// ---- 4. guild page ------------------------------------------------------------------------

async function memberGuild(
  page: Page,
  who: Fx = 'member',
  support: Scene['support'] = fx.supportFor(who),
  seeds?: SignupSeed[],
): Promise<void> {
  const scene: Scene = { who, support, guildDressing: true };
  await base(page, scene);
  const stub = await stubGuildRaids(page, {
    viewer: who,
    officerTools: who === 'officer',
    raids: [nextRaid(who, seeds)],
  });
  await overlayMe(page, scene);
  await guildScene(page, scene, stub);
  await overviewReads(page, who);
  if (who === 'member') await memberWeekReads(page, stub);
}

eachWidth('guild overview', PAIR, async (page, width) => {
  await memberGuild(page);
  await open(page, width, fx.GUILD_URL);
  await shot(page, 'guild-overview', width);
});

eachWidth('guild support tab, member who has not boosted', PAIR, async (page, width) => {
  await memberGuild(page, 'member', fx.supportView(null));
  await open(page, width, `${fx.GUILD_URL}#support`);
  await page.getByTestId('guild-support').waitFor({ timeout: LOAD_MS });
  await shot(page, 'guild-support-not-boosted', width);
});

test('guild support tab above the fold @390', async ({ page }) => {
  await memberGuild(page, 'member', fx.supportView(null));
  await open(page, 390, `${fx.GUILD_URL}#support`);
  await page.getByTestId('guild-support').scrollIntoViewIfNeeded();
  await shot(page, 'guild-support-viewport', 390, false);
});

eachWidth('guild support tab, member who stopped boosting', PAIR, async (page, width) => {
  await memberGuild(page, 'member', fx.supportView(fx.MEMBER_BOOST_STOPPED));
  await open(page, width, `${fx.GUILD_URL}#support`);
  await page.getByTestId('guild-support').waitFor({ timeout: LOAD_MS });
  await shot(page, 'guild-support-stopped', width);
});

eachWidth('guild support tab, member who has boosted', PAIR, async (page, width) => {
  await memberGuild(page, 'member', fx.supportView(fx.MEMBER_BOOST));
  await open(page, width, `${fx.GUILD_URL}#support`);
  await page.getByTestId('guild-support').waitFor({ timeout: LOAD_MS });
  await shot(page, 'guild-support-boosted', width);
});

eachWidth('guild analytics tab, officer', PAIR, async (page, width) => {
  await memberGuild(page, 'officer');
  await page.route(`**/v1/guilds/${fx.GUILD_ID}/analytics`, (route) =>
    route.fulfill(envelope(fx.analytics())),
  );
  await open(page, width, `${fx.GUILD_URL}#analytics`);
  await page.getByTestId('guild-analytics').waitFor({ timeout: LOAD_MS });
  await shot(page, 'guild-analytics', width);
});

/** The chart's day tooltip, opened by the pointer and then by the keyboard (Tab, Arrow keys). */
test('guild analytics tooltip by hover and keyboard @1440', async ({ page }) => {
  await memberGuild(page, 'officer');
  await page.route(`**/v1/guilds/${fx.GUILD_ID}/analytics`, (route) =>
    route.fulfill(envelope(fx.analytics())),
  );
  await open(page, 1440, `${fx.GUILD_URL}#analytics`);
  const bars = page.getByTestId('guild-analytics-bar');
  await bars.nth(24).hover();
  await page.getByTestId('guild-analytics-tip').waitFor({ timeout: LOAD_MS });
  await page.getByTestId('guild-analytics').scrollIntoViewIfNeeded();
  await shot(page, 'guild-analytics-tip-hover', 1440, false);
  await page.mouse.move(0, 0);
  await bars.first().focus();
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowLeft');
  await page.getByTestId('guild-analytics-tip').waitFor({ timeout: LOAD_MS });
  await shot(page, 'guild-analytics-tip-keyboard', 1440, false);
});

eachWidth('guild applications with a message thread, officer', PAIR, async (page, width) => {
  // base first: its dead-API abort must be the lowest-priority route.
  await base(page, { who: 'officer', support: fx.supportFor('officer') });
  await stubRecruit(page, { viewer: 'officer' });
  await page.route('**/v1/me', (route) => route.fulfill(envelope(fx.meFor('officer'))));
  // The guild's own home read: the header wears the tag and the raider count like every tab.
  await guildScene(page, { who: 'officer', guildDressing: true }, null);
  await overviewReads(page, 'officer');
  await page.route(`**/v1/guilds/${fx.GUILD_ID}/applications`, (route) =>
    route.fulfill(envelope(fx.shiftApplicationDates(fx.officerApplications(buildMockOfficerApplications())))),
  );
  await page.route(`**/v1/guilds/${fx.GUILD_ID}/applications/41/messages`, (route) =>
    route.fulfill(envelope(fx.applicationThread())),
  );
  await open(page, width, `${fx.GUILD_URL}/applications`);
  await page.getByTestId('guild-application-thread-toggle-41').click();
  await page.getByTestId('guild-application-thread-toggle-41').waitFor();
  await page.waitForTimeout(SETTLE_LONG_MS);
  await shot(page, 'guild-applications-thread', width);
});

const MAYBE_STATES = new Set(['Soulgrave', 'Frostnettle', VIEWER_MEMBER]);
const MAYBE_SEEDS: SignupSeed[] = [
  ...fx.raidSeeds(ONYXIA_SIGNUPS, MEMBER_ALT, VIEWER_MEMBER).filter((s) => !MAYBE_STATES.has(s.name)),
  { name: 'Soulgrave', state: 'maybe', note: 'Work shift ends at 8, probably there by 8:30.' },
  { name: 'Frostnettle', state: 'maybe' },
  { name: 'Grimvow', state: 'maybe', note: 'Waiting on a babysitter.' },
  { name: VIEWER_MEMBER, state: 'maybe', note: 'Will confirm Sunday.' },
];

eachWidth('raid sign-ups with Maybe', PAIR, async (page, width) => {
  await memberGuild(page, 'member', fx.supportFor('member'), MAYBE_SEEDS);
  await open(page, width, `${fx.GUILD_URL}/raids/${ONYXIA_ID}`);
  await shot(page, 'guild-raid-maybe', width);
});

// ---- 5. support explainer -----------------------------------------------------------------

eachWidth('support explainer', PAIR, async (page, width) => {
  await base(page, { who: null });
  await open(page, width, '/support');
  await shot(page, 'support-explainer', width);
});

// ---- 6. signed-in nav ---------------------------------------------------------------------

eachWidth('signed-in nav with guild section and support card', [1440], async (page, width) => {
  await memberGuild(page);
  await open(page, width, '/', TALL_NAV_HEIGHT);
  await page.getByTestId('nav-support').waitFor({ timeout: LOAD_MS });
  await shot(page, 'nav-signed-in', width);
});

test('signed-in nav on a laptop screen @1440', async ({ page }) => {
  await memberGuild(page);
  // The home's islands load on a tall window first, then the window drops to a laptop's height.
  await open(page, 1440, '/', TALL_NAV_HEIGHT);
  await page.getByTestId('home-raid-prep').waitFor({ timeout: LOAD_MS });
  await sizeTo(page, 1440, LAPTOP_HEIGHT);
  await page.getByTestId('nav-support').waitFor({ timeout: LOAD_MS });
  await shot(page, 'nav-signed-in-viewport', 1440, false);
});

test('phone nav sheet open @390', async ({ page }) => {
  await memberGuild(page);
  await open(page, 390, '/', TALL_NAV_HEIGHT);
  await page.getByTestId('menu-button').click();
  await page.getByTestId('nav-support').waitFor({ timeout: LOAD_MS });
  await shot(page, 'nav-sheet-open', 390, false);
});
