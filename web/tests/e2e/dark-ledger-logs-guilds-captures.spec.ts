// web/tests/e2e/dark-ledger-logs-guilds-captures.spec.ts
// The dark ledger logs-guilds lane captures (spec design/specs/2026-12-08-dark-ledger-components.md,
// "Extending"): Logs, Your reports, a report (summary, a table tab, timelines), Rankings, Ratings,
// the guild directory, every guild tab and view, and Looking for guild, at 1440 and 360; the main
// page of each area also at 2576 and 1024. Files in design/reviews/2026-12-09-dark-ledger/logs-guilds/.
// Run on demand: DARK_LEDGER_CAPTURE=1.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { openFramePage, type FramePage } from './support/frame-pages';
import { openGuildState } from './support/guild-parity';
import { openLogsState } from './support/logs-parity';
import { openRankingsState } from './support/rankings-parity';
import { openReportState } from './support/report-parity';
import { openPagesState } from './support/pages-page';
import { routeRealIcons } from './support/real-icons';
import { signedOut } from './support/selector';
import { guildRow, stubDirectory } from './support/guild-directory';
import { fixtureSupport } from '../../src/fixtures/topbar';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'design/reviews/2026-12-09-dark-ledger/logs-guilds');
const GUILD_ID = 2;

const envelope = (data: unknown) => ({ json: { ok: true, data, error: null, request_id: 'lane' } });

/** The dense guild at level II with its analytics open, so the Support and Analytics tabs show. */
async function routeGuildExtras(page: Page): Promise<void> {
  await page.route(`**/v1/guilds/${GUILD_ID}/support`, (route) =>
    route.fulfill(envelope(fixtureSupport(false))),
  );
  const days = Array.from({ length: 14 }, (_, i) => ({
    day: `2026-12-${String(i + 26 > 31 ? i - 5 : i + 26).padStart(2, '0')}`,
    page_views: 20 + ((i * 37) % 60),
    card_views: 40 + ((i * 53) % 90),
  }));
  await page.route(`**/v1/guilds/${GUILD_ID}/analytics`, (route) =>
    route.fulfill(
      envelope({
        locked: false,
        days,
        page_views: 612,
        card_views: 1184,
        applications: 7,
        classes: [
          {
            class: 'priest',
            viewers: 41,
            specs: [
              { spec: 'priest-holy', viewers: 30 },
              { spec: 'priest-shadow', viewers: 11 },
            ],
          },
          {
            class: 'warrior',
            viewers: 33,
            specs: [
              { spec: 'warrior-protection', viewers: 19 },
              { spec: 'warrior-fury', viewers: 14 },
            ],
          },
          { class: 'mage', viewers: 22, specs: [{ spec: 'mage-frost', viewers: 22 }] },
          { class: 'shaman', viewers: 12, specs: [{ spec: 'shaman-restoration', viewers: 12 }] },
        ],
        compare: { page_views: 612, median: 410, guilds: 38, region: 'us', ruleset: 'pvp' },
      }),
    ),
  );
}

/** Find a guild with a featured level III guild and four recruiting guilds of both factions. */
async function openDirectory(page: Page): Promise<void> {
  await signedOut(page);
  const mc = { bosses_raid: 'Molten Core', bosses_total: 10 };
  const rows = [
    guildRow({ guild_id: 11, name: 'Ember Covenant', level: 3, bosses_down: 6, ...mc }),
    guildRow({
      guild_id: 12,
      name: 'Iron Vanguard',
      faction: 'horde',
      level: 2,
      bosses_down: 3,
      play_style: 'hardcore',
      ...mc,
    }),
    guildRow({
      guild_id: 13,
      name: 'Ashen Covenant',
      faction: 'horde',
      level: 1,
      supporters: 3,
      members: 41,
      ...mc,
    }),
    guildRow({
      guild_id: 14,
      name: 'Pinewood Wardens',
      level: 0,
      supporters: 0,
      members: 27,
      play_style: 'casual',
      ...mc,
    }),
    guildRow({
      guild_id: 15,
      name: 'The Last Watch',
      faction: 'horde',
      level: 0,
      supporters: 1,
      members: 63,
      ...mc,
    }),
  ];
  await stubDirectory(page, rows.slice(1), rows.slice(0, 1));
  const top = [
    ['Iron Vanguard', 'pvp', 9],
    ['Ember Covenant', 'normal', 8],
    ['The Last Watch', 'hardcore', 6],
  ] as const;
  await page.route('**/v1/rankings/guilds*', (route) =>
    route.fulfill(
      envelope({
        rows: top.map(([name, ruleset, value], i) => ({
          rank: i + 1,
          guild: { name, ruleset, region: 'us' },
          value,
          fought_at: `2026-12-0${7 + i}T22:10:00Z`,
          report_id: 'fixture2abcd',
        })),
      }),
    ),
  );
  await page.goto('/guild');
  await expect(page.getByTestId('guild-card').first()).toBeVisible();
}

const guildTab =
  (state: string, extras = false) =>
  async (page: Page) => {
    if (extras) await routeGuildExtras(page);
    await openGuildState(page, state);
  };

async function openGuildHash(page: Page, hash: string, ready: string): Promise<void> {
  await routeGuildExtras(page);
  await openGuildState(page, 'dense-officer');
  await page.evaluate((h) => (window.location.hash = h), hash);
  await expect(page.getByTestId(ready)).toBeVisible({ timeout: 15_000 });
  await page.waitForLoadState('networkidle');
}

const LFG_PLAYERS = [
  [
    'Solenne',
    'Priest',
    'Holy',
    'healer',
    'horde',
    'semi_hardcore',
    'Raided Naxx in 2006. Two nights a week, mic ready.',
  ],
  ['Brakkus', 'Warrior', 'Protection', 'tank', 'horde', 'hardcore', 'Main tank, full T1, fire resist set.'],
  ['Vexil', 'Warlock', 'Destruction', 'damage', 'alliance', 'casual', ''],
  [
    'Tidewhisper',
    'Shaman',
    'Restoration',
    'healer',
    'horde',
    'semi_hardcore',
    'Totems down before the pull.',
  ],
  ['Kael', 'Mage', 'Frost', 'damage', 'alliance', 'hardcore', 'Looking for a Thursday and Sunday team.'],
] as const;

async function openLfg(page: Page): Promise<void> {
  await signedOut(page);
  const players = LFG_PLAYERS.map(([name, cls, spec, role, faction, style, note], i) => ({
    character: {
      key: `us/normal/${name.toLowerCase()}`,
      name,
      class: cls,
      spec,
      level: 60,
      faction,
      region: 'us',
      ruleset: 'normal',
      path: `/character/us/normal/${name.toLowerCase()}`,
      item_level: 58 + i,
    },
    role,
    availability_local: [
      { day: 2, start: '19:00', end: '23:00' },
      { day: 4, start: '20:00', end: '23:30' },
      ...(i % 2 === 0 ? [{ day: 0, start: '18:00', end: '22:00' }] : []),
    ],
    note,
    language: 'en',
    play_style: style,
    updated_at: '2026-12-08T18:00:00Z',
    best_parse:
      i === 2
        ? null
        : {
            metric: role === 'healer' ? 'hps' : 'dps',
            value: 640 + i * 71,
            percentile: 92 - i * 9,
            encounter: 'Ragnaros',
            report_id: 'sample',
            fight_index: 1,
          },
  }));
  await page.route('**/v1/lfg?**', (route) =>
    route.fulfill(envelope({ players, total: players.length, page: 1, invite_from: [] })),
  );
  await page.goto('/looking-for-guild');
  await expect(page.getByTestId('lfg-directory')).toBeVisible();
  await page.waitForLoadState('networkidle');
}

interface LanePage extends FramePage {
  /** The main page of its area: also captured at 2576 and 1024. */
  main?: boolean;
}

const PAGES: readonly LanePage[] = [
  { id: 'logs', main: true, open: (page) => openLogsState(page, 'logs') },
  { id: 'logs-you', open: (page) => openLogsState(page, 'logs-you') },
  { id: 'reports', open: (page) => openLogsState(page, 'reports-list') },
  { id: 'reports-empty', open: (page) => openLogsState(page, 'reports-empty') },
  { id: 'reports-failed', open: (page) => openLogsState(page, 'reports-failed') },
  {
    id: 'report-summary',
    main: true,
    open: (page) => openReportState(page, 'report-summary', '/reports/sample?tab=summary'),
  },
  {
    id: 'report-damage-done',
    open: (page) => openReportState(page, 'report-damage-done', '/reports/sample?tab=damage-done'),
  },
  {
    id: 'report-deaths',
    open: (page) => openReportState(page, 'report-deaths', '/reports/sample?fight=20&tab=deaths'),
  },
  {
    id: 'report-loading',
    open: (page) => openReportState(page, 'report-loading', '/reports/sample?tab=summary'),
  },
  {
    id: 'report-timelines',
    open: async (page) => {
      await page.goto('/reports/fixture2abcd?fight=3&view=timelines');
      await expect(page.getByTestId('timelines')).toBeVisible();
    },
  },
  { id: 'rankings', main: true, open: (page) => openRankingsState(page, 'rankings') },
  { id: 'rankings-board', open: (page) => openRankingsState(page, 'rankings-board') },
  { id: 'rankings-empty', open: (page) => openRankingsState(page, 'rankings-board-empty') },
  { id: 'ratings', open: (page) => openPagesState(page, '/ratings', 'out') },
  { id: 'guild-directory', main: true, open: openDirectory },
  { id: 'guild-overview', main: true, open: guildTab('dense-officer', true) },
  { id: 'guild-member', open: guildTab('dense-member', true) },
  { id: 'guild-roster', open: guildTab('dense-roster', true) },
  { id: 'guild-raids', open: guildTab('dense-raids', true) },
  { id: 'guild-progression', open: guildTab('dense-progression', true) },
  { id: 'guild-readiness', open: guildTab('dense-readiness', true) },
  { id: 'guild-loot', open: guildTab('dense-loot', true) },
  { id: 'guild-settings', open: guildTab('dense-settings', true) },
  { id: 'guild-support', open: (page) => openGuildHash(page, '#support', 'guild-support') },
  { id: 'guild-analytics', open: (page) => openGuildHash(page, '#analytics', 'guild-analytics') },
  { id: 'guild-planner', open: guildTab('dense-planner', true) },
  { id: 'guild-recruit', open: guildTab('dense-recruit', true) },
  { id: 'guild-applications', open: guildTab('dense-applications', true) },
  { id: 'guild-public', open: guildTab('public') },
  { id: 'lfg', main: true, open: openLfg },
];

const ONLY = process.env.LANE_PAGES?.split(',');

async function settle(page: Page): Promise<void> {
  await page.evaluate(() => document.fonts.ready);
  // A held read (the loading states) never goes idle: wait a bounded time.
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => undefined);
  await page.waitForTimeout(300);
}

test.describe('dark ledger logs-guilds captures', () => {
  test.skip(process.env.DARK_LEDGER_CAPTURE !== '1', 'captures run on demand');
  test.skip(({ isMobile }) => isMobile, 'one project takes every width');
  test.describe.configure({ timeout: 120_000 });
  test.beforeAll(() => mkdirSync(OUT, { recursive: true }));
  test.beforeEach(({ page }) => routeRealIcons(page));

  for (const lanePage of PAGES) {
    if (ONLY !== undefined && !ONLY.includes(lanePage.id)) continue;
    const widths = lanePage.main ? [2576, 1440, 1024, 360] : [1440, 360];
    for (const width of widths) {
      test(`${lanePage.id} at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: width === 2576 ? 1380 : width === 360 ? 800 : 900 });
        await openFramePage(page, lanePage);
        await settle(page);
        await page.screenshot({
          path: path.join(OUT, `${lanePage.id}-${width}.png`),
          fullPage: width !== 2576,
        });
      });
    }
  }
});
