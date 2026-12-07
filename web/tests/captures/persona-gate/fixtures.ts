// web/tests/captures/persona-gate/fixtures.ts
// The mocked API answers of the 2026-12-06 persona-gate captures: one guild (the mock guild,
// Olympus XXVII) at support level II, the recruiting directory, the Looking for guild directory,
// the support view and the analytics read. Test data only; never shipped.
import { GUILD, GUILD_ID } from '../../../src/fixtures/guild/mock-guild';
import type { GuildAnalytics } from '../../../src/lib/guild/analytics';
import type { Directory, DirectoryGuild } from '../../../src/lib/guild/directory';
import type { ApplicationThread } from '../../../src/lib/guild/recruit-api';
import type { GuildChecklist, GuildOfficerActions } from '../../../src/lib/guild/overview-api';
import type { OfficerApplications, RecruitCard } from '../../../src/lib/guild/recruit-api';
import type { LfgPage, LfgPlayer, MyLfg } from '../../../src/lib/lfg';
import type { SupportView } from '../../../src/lib/support-api';
import { GUILD_URL } from '../../e2e/support/officer-tools';
import type { SignupSeed } from '../../e2e/support/guild-raids';

export { GUILD, GUILD_ID, GUILD_URL };

// The story every capture tells: Forever raids opened Wed 9 Dec 2026, and the mock guild's raid
// history (src/fixtures/guild/mock-guild.ts: nights from 10 to 22 Dec, Onyxia down on the 15th)
// is real play, so "today" is Wed 23 Dec 2026, noon in Chicago. Nothing is dated before the
// 9 Dec opening as a kill, parse or raid, and every "next raid" lies after today.
export const CAPTURE_NOW = new Date('2026-12-23T18:00:00Z');
/** The guild's next raid: Onyxia's Lair, Tue 29 Dec 2026, 8:00 pm Chicago. */
export const NEXT_RAID_STARTS_AT = '2026-12-30T02:00:00Z';
const FOLLOWING_RAID_STARTS_AT = '2027-01-01T02:00:00Z';

const PRICE_CENTS = 350;
const MEMBER_CLASS = 'hunter';
const LEVEL_BOOSTS = [
  { level: 1, boosts: 3 },
  { level: 2, boosts: 5 },
  { level: 3, boosts: 10 },
] as const;
export const HEADER_ART = '/art/band-1200.webp';
const FEATURED_ART = ['/art/cave-1600.webp', '/art/hero-1200.webp', '/art/band-1200.webp'] as const;

// ---- support ------------------------------------------------------------------------------

const SUPPORTERS: SupportView['supporters'] = [
  { character: 'Kraggor', class: 'warrior', boosts: 2, level: 2 },
  { character: 'Lightbrand', class: 'priest', boosts: 1, level: 2 },
  { character: 'Earthhoof', class: 'druid', boosts: 1, level: 2 },
  { character: 'Hexbramble', class: 'warlock', boosts: 1, level: 2 },
  { character: 'Windtalon', class: 'hunter', boosts: 1, level: 2 },
];

const LEVEL_THREE_BOOSTS = 10;

/**
 * The support read for a viewer. `mine` is the viewer's own boost; a viewer who already boosts
 * (Kraggor) is one of the five supporters and adds nothing, any other viewer's boosts join the
 * list and the total. The level follows the thresholds (I at 3, II at 5, III at 10).
 */
export function supportView(mine: SupportView['mine'] = null): SupportView {
  const listed = mine !== null && SUPPORTERS.some((s) => s.character === mine.character);
  const supporters =
    mine === null || listed
      ? SUPPORTERS
      : [...SUPPORTERS, { character: mine.character, class: MEMBER_CLASS, boosts: mine.boosts, level: 2 }];
  const boosts = supporters.reduce((sum, s) => sum + s.boosts, 0);
  const level = [...LEVEL_BOOSTS].reverse().find((l) => boosts >= l.boosts)?.level ?? 0;
  const nextLevel = LEVEL_BOOSTS.find((l) => l.boosts > boosts);
  return {
    level,
    boosts,
    override: null,
    supporter_role_id: null,
    next:
      nextLevel === undefined ? null : { level: nextLevel.level, boosts_needed: nextLevel.boosts - boosts },
    supporters,
    mine,
    price_cents: PRICE_CENTS,
    currency: 'usd',
    max_boosts: LEVEL_THREE_BOOSTS,
    levels: [...LEVEL_BOOSTS],
    perks: {},
  };
}

/** The member viewer boosts twice from 10 Dec, renewing monthly. */
export const MEMBER_BOOST: NonNullable<SupportView['mine']> = {
  character: 'Zulmara',
  boosts: 2,
  status: 'active',
  renews_at: '2027-01-10T00:00:00Z',
  cancel_at_period_end: false,
};

/** The member pressed Stop boosting: the boosts run to the period end and then drop away. */
export const MEMBER_BOOST_STOPPED: NonNullable<SupportView['mine']> = {
  ...MEMBER_BOOST,
  cancel_at_period_end: true,
};

/** The officer is one of the five supporters already (two boosts), so the Boost button is gone. */
export const OFFICER_BOOST: NonNullable<SupportView['mine']> = {
  character: 'Kraggor',
  boosts: 2,
  status: 'active',
  renews_at: '2027-01-08T00:00:00Z',
  cancel_at_period_end: false,
};

/** The support view each viewer gets in a scene. */
export function supportFor(viewer: Viewer): SupportView {
  return supportView(viewer === 'officer' ? OFFICER_BOOST : null);
}

// ---- me -----------------------------------------------------------------------------------

export type Viewer = 'officer' | 'member';

const VIEWERS = {
  officer: {
    name: 'Kraggor',
    cls: 'warrior',
    rank: 'leader',
    can: ['approve', 'remove', 'settings', 'award'],
  },
  member: { name: 'Zulmara', cls: 'hunter', rank: 'member', can: [] },
} as const;

/** `/v1/me` for a signed-in viewer whose character is in the guild, so the nav shows its section. */
export function meFor(viewer: Viewer) {
  const v = VIEWERS[viewer];
  const guild = { id: GUILD_ID, name: GUILD.name, verified: true };
  return {
    user: { id: 7, battletag: 'Fixture#1234', email: 'player@example.test', role: 'user', anonymize: false },
    characters: [
      {
        key: `us/pvp/${v.name.toLowerCase()}`,
        region: 'us',
        ruleset: 'pvp',
        name: v.name,
        class: v.cls,
        level: 60,
        guild,
      },
      {
        key: 'us/pvp/duskstrider',
        region: 'us',
        ruleset: 'pvp',
        name: 'Duskstrider',
        class: 'hunter',
        level: 60,
        guild,
      },
    ],
    guilds: [
      {
        id: GUILD_ID,
        region: GUILD.region,
        ruleset: GUILD.ruleset,
        name: GUILD.name,
        rank: v.rank,
        consent: 'gear',
        verified: true,
        verified_count: 24,
        can: [...v.can],
      },
    ],
  };
}

/** A player with no guild: two unguilded characters, for the Looking for guild editor. */
export function meUnguilded() {
  return {
    user: { id: 9, battletag: 'Fixture#5678', email: 'player@example.test', role: 'user', anonymize: false },
    characters: [
      { key: 'us/pvp/solenne', region: 'us', ruleset: 'pvp', name: 'Solenne', class: 'paladin', level: 60 },
      { key: 'us/pvp/brannock', region: 'us', ruleset: 'pvp', name: 'Brannock', class: 'warrior', level: 60 },
    ],
    guilds: [],
  };
}

// ---- recruiting directory -----------------------------------------------------------------

const WEEKNIGHTS = [
  { day: 2, start: '20:00', end: '23:00' },
  { day: 4, start: '20:00', end: '23:00' },
];

type RowSeed = Partial<DirectoryGuild> & Pick<DirectoryGuild, 'guild_id' | 'name' | 'path'>;

function row(seed: RowSeed): DirectoryGuild {
  return {
    faction: 'horde',
    schedule: '',
    needs: '',
    crest_url: null,
    region: 'us',
    ruleset: 'pvp',
    level: 0,
    supporters: 0,
    play_style: 'semi_hardcore',
    loot: 'loot_council',
    language: 'en',
    schedule_local: WEEKNIGHTS,
    schedule_matched: true,
    pitch: '',
    wanted: [],
    members: 40,
    header_url: null,
    updated_at: '2026-12-21T18:00:00Z',
    reply_hours: 40,
    bosses_down: 0,
    bosses_total: 10,
    ...seed,
  };
}

const want = (cls: string, spec: string | null, specName: string | null, note = '') => ({
  class: cls,
  spec,
  spec_name: specName,
  note,
});

/** What Olympus XXVII asks for, on its directory card and on its own public card alike. */
const OLYMPUS_WANTED = [
  want('paladin', 'paladin-holy', 'Holy Paladin', 'Two for the heal rotation'),
  want('mage', null, null),
];

const LEVEL_III: DirectoryGuild[] = [
  row({
    guild_id: 31,
    name: 'Stoneward Collective',
    path: '/guild/us/pvp/stoneward-collective',
    faction: 'alliance',
    level: 3,
    supporters: 11,
    bosses_down: 3,
    play_style: 'hardcore',
    loot: 'epgp',
    members: 112,
    header_url: FEATURED_ART[0],
    pitch:
      'Clearing every Tier 1 raid on a fixed three-night week. Flasks on the pull, parses reviewed Friday.',
    wanted: [
      want('priest', 'priest-holy', 'Holy Priest', 'Two for the 40-man'),
      want('warrior', 'warrior-protection', 'Protection Warrior'),
    ],
    schedule_local: [...WEEKNIGHTS, { day: 0, start: '19:00', end: '22:00' }],
  }),
  row({
    guild_id: 32,
    name: 'Hollow Oak Chapter',
    path: '/guild/us/pvp/hollow-oak-chapter',
    level: 3,
    supporters: 13,
    bosses_down: 2,
    loot: 'soft_reserve',
    members: 96,
    header_url: FEATURED_ART[1],
    pitch:
      'Relaxed on pace, strict on prep. Soft reserve, a real loot sheet and a Discord that is never dead.',
    wanted: [want('mage', 'mage-fire', 'Fire Mage'), want('druid', 'druid-restoration', 'Restoration Druid')],
  }),
  row({
    guild_id: 33,
    name: 'Cinderfall Assembly',
    path: '/guild/us/pvp/cinderfall-assembly',
    faction: 'alliance',
    level: 3,
    supporters: 10,
    bosses_down: 3,
    play_style: 'hardcore',
    loot: 'dkp',
    members: 128,
    header_url: FEATURED_ART[2],
    pitch: 'Server-first attempts on every boss. Two raid teams, one roster, DKP with public standings.',
    wanted: [
      want('rogue', 'rogue-combat', 'Combat Rogue'),
      want('warlock', 'warlock-destruction', 'Destruction Warlock'),
    ],
  }),
];

const REST: DirectoryGuild[] = [
  row({
    guild_id: 41,
    name: 'Olympus XXVII',
    path: GUILD_URL,
    level: 2,
    supporters: 5,
    bosses_down: 1,
    members: 24,
    header_url: HEADER_ART,
    pitch: 'Two nights a week, flasks on every pull, loot by council with the numbers shown.',
    wanted: OLYMPUS_WANTED,
  }),
  row({
    guild_id: 42,
    name: 'Dunmere Reavers',
    path: '/guild/us/pvp/dunmere-reavers',
    level: 2,
    supporters: 6,
    play_style: 'casual',
    loot: 'master_loot',
    members: 58,
    header_url: FEATURED_ART[0],
    pitch: 'Weeknight raiders with day jobs. We clear Onyxia on time and go to bed.',
    wanted: [want('hunter', 'hunter-marksmanship', 'Marksmanship Hunter'), want('shaman', null, null)],
  }),
  row({
    guild_id: 43,
    name: 'Silverbrook Vanguard',
    path: '/guild/us/pvp/silverbrook-vanguard',
    faction: 'alliance',
    level: 1,
    supporters: 3,
    loot: 'soft_reserve',
    members: 47,
    pitch: 'Newer guild, steady core. Looking for a second healer and any tank.',
    wanted: [
      want('priest', 'priest-holy', 'Holy Priest'),
      want('warrior', 'warrior-protection', 'Protection Warrior'),
    ],
  }),
  row({
    guild_id: 44,
    name: 'Ashfall Remnant',
    path: '/guild/us/pvp/ashfall-remnant',
    play_style: 'casual',
    members: 21,
    wanted: [want('druid', 'druid-feral', 'Feral Druid')],
    schedule_matched: false,
  }),
  row({
    guild_id: 45,
    name: 'Thornwatch Legion',
    path: '/guild/us/pvp/thornwatch-legion',
    faction: 'alliance',
    play_style: 'hardcore',
    loot: 'epgp',
    language: 'de',
    members: 73,
    pitch: 'Deutschsprachige Raidgilde, drei Abende pro Woche.',
    wanted: [want('rogue', null, null), want('mage', 'mage-arcane', 'Arcane Mage')],
  }),
];

export function directory(): Directory {
  // The API leaves the Featured guilds out of the ranked list; the total counts each guild once.
  return { guilds: REST, featured: LEVEL_III, total: LEVEL_III.length + REST.length, page: 1 };
}

/** The home page's Featured guilds: three, one row from 1024 px. */
export function featuredGuilds(): DirectoryGuild[] {
  return LEVEL_III;
}

// ---- looking for guild --------------------------------------------------------------------

/** A best boss kill: [percentile or null, boss, figure]; the metric follows the role. */
type ParseFx = [number | null, string, number] | null;

function player(
  name: string,
  cls: string,
  /** The spec's slug inside its class ("holy"); the API sends the key, "paladin-holy". */
  spec: string,
  role: LfgPlayer['role'],
  itemLevel: number,
  note: string,
  days: number[],
  playStyle: LfgPlayer['play_style'],
  parse: ParseFx,
): LfgPlayer {
  return {
    character: {
      key: `us/pvp/${name.toLowerCase()}`,
      name,
      class: cls,
      spec: `${cls}-${spec}`,
      level: 60,
      faction: cls === 'paladin' || cls === 'hunter' ? 'alliance' : 'horde',
      region: 'us',
      ruleset: 'pvp',
      path: `/character/us/pvp/${name.toLowerCase()}`,
      item_level: itemLevel,
    },
    role,
    availability_local: days.map((day) => ({ day, start: '19:30', end: '23:00' })),
    note,
    language: 'en',
    play_style: playStyle,
    updated_at: '2026-12-21T20:00:00Z',
    best_parse:
      parse === null
        ? null
        : {
            metric: role === 'healer' ? 'hps' : 'dps',
            value: parse[2],
            percentile: parse[0],
            encounter: parse[1],
            report_id: `fx-${name.toLowerCase()}`,
            fight_index: 7,
          },
  };
}

export function lfgPage(officer: boolean): LfgPage {
  return {
    players: [
      player(
        'Solenne',
        'paladin',
        'holy',
        'healer',
        66,
        'Healed Onyxia 40 times on my last guild. Want a raid that starts on time.',
        [2, 4, 0],
        'semi_hardcore',
        [91, 'Onyxia', 465],
      ),
      player(
        'Brannock',
        'warrior',
        'protection',
        'tank',
        64,
        'Main tank, 9k health raid-buffed. Will bring my own consumables.',
        [1, 3, 5],
        'hardcore',
        [68, 'Magmadar', 412],
      ),
      player(
        'Tessaly',
        'mage',
        'fire',
        'damage',
        63,
        'Fire mage, parsing 90+ on Onyxia and Magmadar. Weekdays after 8 pm.',
        [2, 3, 4],
        'semi_hardcore',
        [84, 'Lucifron', 702],
      ),
      player(
        'Wulfric',
        'rogue',
        'combat',
        'damage',
        61,
        'Looking for a casual home. Can raid Sunday and one weeknight.',
        [0, 3],
        'casual',
        null,
      ),
      player('Maribeth', 'priest', 'holy', 'healer', 65, '', [2, 4], 'semi_hardcore', [null, 'Onyxia', 388]),
      player(
        'Orrin',
        'druid',
        'restoration',
        'healer',
        62,
        'Resto druid, innervate on every call.',
        [1, 2, 4, 6],
        'hardcore',
        [57, 'Gehennas', 341],
      ),
    ],
    total: 6,
    page: 1,
    invite_from: officer ? [{ guild_id: GUILD_ID, name: GUILD.name }] : [],
  };
}

export function myLfg(listed: boolean): MyLfg {
  return {
    listings: listed
      ? [
          {
            character_key: 'us/pvp/solenne',
            role: 'healer',
            spec: 'paladin-holy',
            availability: [
              { day: 2, start: '19:30', end: '23:00' },
              { day: 4, start: '19:30', end: '23:00' },
              { day: 0, start: '19:30', end: '23:00' },
            ],
            timezone: 'America/Chicago',
            note: 'Healed Onyxia 40 times on my last guild. Want a raid that starts on time.',
            language: 'en',
            play_style: 'semi_hardcore',
            email_matches: true,
            updated_at: '2026-12-21T20:00:00Z',
            expires_at: '2027-01-20T20:00:00Z',
          },
        ]
      : [],
    email_verified: true,
  };
}

// ---- analytics and applications -----------------------------------------------------------

const DAYS = 30;
const DAY_MS = 86_400_000;
const LAST_DAY = Date.parse('2026-12-23T00:00:00Z');
const QUIET_BASE = 6;
const WAVE_AMPLITUDE = 5;

export function analytics(): GuildAnalytics {
  const days = Array.from({ length: DAYS }, (_, i) => {
    const day = new Date(LAST_DAY - (DAYS - 1 - i) * DAY_MS).toISOString().slice(0, 10);
    const wave = QUIET_BASE + Math.round(WAVE_AMPLITUDE * Math.sin(i / 3)) + (i % 7 === 4 ? 9 : 0);
    return { day, page_views: wave + (i > 22 ? 8 : 0), card_views: wave * 3 + (i % 5) * 4 };
  });
  const pageViews = days.reduce((sum, d) => sum + d.page_views, 0);
  return {
    locked: false,
    days,
    page_views: pageViews,
    card_views: days.reduce((sum, d) => sum + d.card_views, 0),
    applications: 9,
    classes: [
      {
        class: 'priest',
        viewers: 34,
        specs: [
          { spec: 'priest-holy', viewers: 27 },
          { spec: 'priest-shadow', viewers: 7 },
        ],
      },
      {
        class: 'warrior',
        viewers: 29,
        specs: [
          { spec: 'warrior-protection', viewers: 18 },
          { spec: 'warrior-fury', viewers: 11 },
        ],
      },
      {
        class: 'mage',
        viewers: 22,
        specs: [
          { spec: 'mage-fire', viewers: 15 },
          { spec: 'mage-frost', viewers: 7 },
        ],
      },
      {
        class: 'druid',
        viewers: 17,
        specs: [
          { spec: 'druid-restoration', viewers: 12 },
          { spec: 'druid-feral', viewers: 5 },
        ],
      },
      { class: 'rogue', viewers: 12, specs: [{ spec: 'rogue-combat', viewers: 12 }] },
    ],
    compare: { page_views: pageViews, median: 168, guilds: 18, region: 'us', ruleset: 'pvp' },
  };
}

export function applicationThread(): ApplicationThread {
  const message = (
    id: number,
    role: 'applicant' | 'officer',
    name: string,
    own: boolean,
    body: string,
    at: string,
  ) => ({ id, application_id: 41, author_role: role, author_name: name, own, body, created_at: at });
  return {
    role: 'officer',
    closed: false,
    closes_at: null,
    messages: [
      message(
        1,
        'officer',
        'Vexlash',
        true,
        'Thanks for applying. Can you make Tuesday 8 pm server for a trial on Onyxia?',
        '2026-12-21T01:10:00Z',
      ),
      message(
        2,
        'applicant',
        'Ashenveil',
        false,
        'Yes, Tuesday works. I have fire resistance gear for Deep Breath and can main-heal or tank-heal.',
        '2026-12-21T02:45:00Z',
      ),
      message(
        3,
        'officer',
        'Vexlash',
        true,
        'Good. Whisper me in game when you are in the raid group and I will send the invite.',
        '2026-12-21T14:20:00Z',
      ),
    ],
  };
}

// ---- the guild overview's own reads ---------------------------------------------------------

/** The public card Olympus XXVII's officers filled in: the same words as its directory card. */
export function publicCard(card: RecruitCard): RecruitCard {
  return {
    ...card,
    raid_nights: {
      ...card.raid_nights,
      upcoming: [NEXT_RAID_STARTS_AT, FOLLOWING_RAID_STARTS_AT],
    },
    wanted: OLYMPUS_WANTED,
    updated_at: '2026-12-21T18:00:00Z',
    play_style: 'semi_hardcore',
    loot: 'loot_council',
    language: 'en',
    schedule: WEEKNIGHTS,
    reply_hours: 40,
  };
}

/** The member's own checklist for the next raid: three ready, two to fix. */
export function checklist(): GuildChecklist {
  return {
    character: {
      character_key: 'us/pvp/zulmara',
      name: 'Zulmara',
      class: 'hunter',
      spec: 'Marksmanship',
      level: 60,
    },
    raid: { id: 7, zone_key: 'raid:onyxias-lair', zone_name: "Onyxia's Lair" },
    verdict: 'almost',
    items: [
      { key: 'level', state: 'ok', level: 60, required_level: 60 },
      { key: 'gear_gap', state: 'fail', upgrades: 3, gain_dps: 23.8, unit: 'dps' },
      { key: 'enchants', state: 'fail', slots: ['chest', 'feet', 'wrist'], missing_slots: ['feet'] },
      {
        key: 'flask_food',
        state: 'ok',
        supplies: [
          { id: 13510, name: 'Flask of the Titans', kind: 'flask', count: 2 },
          { id: 13931, name: 'Nightfin Soup', kind: 'food', count: 20 },
        ],
      },
      { key: 'fire_resistance', state: 'ok', resistance: 55 },
    ],
  };
}

/** The officer's to-do glance: one approval, two open applications, three not signed up. */
export function officerActions(): GuildOfficerActions {
  return {
    approvals: { count: 1, names: ['Quillbright'] },
    applications: { count: 2, names: ['Ashenveil', 'Quillbright'] },
    not_signed: { raid_id: 7, count: 3, names: ['Grimvow', 'Mendwhisper', 'Shadowquill'] },
    drops_to_award: { tracked: true, count: 2, raid_id: 12, label: 'Onyxia, Sun 20 Dec', awarded: 1 },
  };
}

// ---- the next raid ------------------------------------------------------------------------

/** Fire resistance is for Onyxia's Deep Breath; the whelps are melee adds. */
export const RAID_NOTES_HTML =
  '<p>Bring <strong>fire protection potions</strong> and flasks.</p><ul><li>Fire resistance on everyone for Deep Breath</li><li>Whelps: AoE on the side groups</li></ul><p>Strategy: <a href="https://foreversixty.gg/guides">the guide</a>.</p>';
export const RAID_NOTES_MD =
  'Bring **fire protection potions** and flasks.\n\n- Fire resistance on everyone for Deep Breath\n- Whelps: AoE on the side groups\n\nStrategy: [the guide](https://foreversixty.gg/guides).';

/** The sign-ups with the viewer on one character (the alt is not signed up) and Kraggor's note
 *  naming what Onyxia asks for. */
export function raidSeeds(base: readonly SignupSeed[], alt: string, viewer: string): SignupSeed[] {
  const kept = base
    .filter((s) => s.name !== alt)
    .map((s) =>
      s.name === 'Kraggor' ? { ...s, note: 'Bringing fire protection potions for the raid.' } : s,
    );
  return kept.some((s) => s.name === viewer) ? kept : [...kept, { name: viewer, state: 'in' }];
}

/** Mock applications and loot nights the fixtures date before the 9 Dec opening move into the
 *  weeks after it. */
const APPLICATION_DATES: Readonly<Record<string, string>> = {
  '2026-12-01': '2026-12-19',
  '2026-12-02': '2026-12-20',
  '2026-12-03': '2026-12-20',
  '2026-12-04': '2026-12-21',
  '2026-12-05': '2026-12-22',
};
const LOOT_NIGHT_DATES: Readonly<Record<string, string>> = { '2026-12-08': '2026-12-13' };
const ISO_DAY = /\d{4}-\d{2}-\d{2}/g;

function shiftDates<T>(value: T, dates: Readonly<Record<string, string>>): T {
  const text = JSON.stringify(value).replace(ISO_DAY, (day) => dates[day] ?? day);
  return JSON.parse(text) as T;
}

export const shiftApplicationDates = <T>(value: T): T => shiftDates(value, APPLICATION_DATES);
export const shiftLootNights = <T>(value: T): T => shiftDates(value, LOOT_NIGHT_DATES);

/** The mock applicants, with their own words and their own parses: a Holy Paladin healing since
 *  the opening, a Destruction Warlock whose best kill is a damage figure. */
export function officerApplications(apps: OfficerApplications): OfficerApplications {
  const rows = apps.rows.map((row, i) => {
    if (i === 0) {
      return {
        ...row,
        message: 'Healing since the opening, and my guild is going on break. I can raid Tue and Thu.',
      };
    }
    if (i === 1 && row.character.best_parse !== null) {
      const parse = { ...row.character.best_parse, value: 548.2, percentile: 78, encounter: 'Magmadar' };
      return { ...row, character: { ...row.character, best_parse: parse } };
    }
    return row;
  });
  return { ...apps, rows };
}
