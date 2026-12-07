// web/tests/captures/persona-gate/fixtures.ts
// The mocked API answers of the 2026-12-06 persona-gate captures: one guild (the mock guild,
// Olympus XXVII) at support level II, the recruiting directory, the Looking for guild directory,
// the support view and the analytics read. Test data only; never shipped.
import { GUILD, GUILD_ID } from '../../../src/fixtures/guild/mock-guild';
import type { GuildAnalytics } from '../../../src/lib/guild/analytics';
import type { Directory, DirectoryGuild } from '../../../src/lib/guild/directory';
import type { ApplicationThread } from '../../../src/lib/guild/recruit-api';
import type { LfgPage, LfgPlayer, MyLfg } from '../../../src/lib/lfg';
import type { SupportView } from '../../../src/lib/support-api';
import { GUILD_URL } from '../../e2e/support/officer-tools';

export { GUILD, GUILD_ID, GUILD_URL };

const PRICE_CENTS = 350;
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

/** Level II: five supporters, six boosts, four short of level III. */
export function supportView(mine: SupportView['mine'] = null): SupportView {
  return {
    level: 2,
    boosts: 6,
    override: null,
    supporter_role_id: null,
    next: { level: 3, boosts_needed: 4 },
    supporters: SUPPORTERS,
    mine,
    price_cents: PRICE_CENTS,
    currency: 'usd',
    max_boosts: 10,
    levels: [...LEVEL_BOOSTS],
    perks: {},
  };
}

export const MY_BOOST: NonNullable<SupportView['mine']> = {
  character: 'Zulmara',
  boosts: 2,
  status: 'active',
  renews_at: '2027-01-06T00:00:00Z',
  cancel_at_period_end: false,
};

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
    updated_at: '2026-12-05T18:00:00Z',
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

const LEVEL_III: DirectoryGuild[] = [
  row({
    guild_id: 31,
    name: 'Stoneward Collective',
    path: '/guild/us/pvp/stoneward-collective',
    faction: 'alliance',
    level: 3,
    supporters: 11,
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
    members: 24,
    header_url: HEADER_ART,
    pitch: 'Two nights a week, flasks on every pull, loot by council with the numbers shown.',
    wanted: [
      want('paladin', 'paladin-holy', 'Holy Paladin', 'Two for the heal rotation'),
      want('mage', null, null),
    ],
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
    loot: 'gdkp',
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
    updated_at: '2026-12-05T20:00:00Z',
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
        'Fire mage, parsing 90+ on trash. Weekdays after 8 pm.',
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
            updated_at: '2026-12-05T20:00:00Z',
            expires_at: '2027-01-04T20:00:00Z',
          },
        ]
      : [],
    email_verified: true,
  };
}

// ---- analytics and applications -----------------------------------------------------------

const DAYS = 30;
const DAY_MS = 86_400_000;
const LAST_DAY = Date.parse('2026-12-06T00:00:00Z');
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
        '2026-12-03T01:10:00Z',
      ),
      message(
        2,
        'applicant',
        'Ashenveil',
        false,
        'Yes, Tuesday works. I have the fire resistance gear for the whelps and can main-heal or tank-heal.',
        '2026-12-03T02:45:00Z',
      ),
      message(
        3,
        'officer',
        'Vexlash',
        true,
        'Good. Whisper me in game when you are in the raid group and I will send the invite.',
        '2026-12-03T14:20:00Z',
      ),
    ],
  };
}
