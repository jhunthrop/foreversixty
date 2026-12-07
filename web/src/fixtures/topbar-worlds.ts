// web/src/fixtures/topbar-worlds.ts
// The evenings the top bar's fixture tells (src/fixtures/topbar.ts builds the API's answers from
// them). A world is a guild, its next raid and what its officer and a member have heard about it:
//
// - TOPBAR_WORLD, the unit tests' and specs' evening: Censored raids Hyjal Summit (a 20-player
//   Forever raid from 9 Dec) 2 h from the clock.
// - TOPBAR_DENSE_WORLD, the build captures' evening: the dense Olympus XXVII
//   (tests/e2e/fixtures/guild-parity/dense-*.json) on the day of its Onyxia's Lair night, raid 45,
//   so the bar and its rows say what the guild page under them says: 27 In and 2 Late of 40,
//   Healer 6 of 9, the six not raid-ready of the Readiness board, the pending applicants, the awards.
import type { SignupState } from '../lib/topbar/api-types';

const MIN = 60_000;
const HOUR = 60 * MIN;

export interface FixtureGuild {
  id: number;
  name: string;
  region: string;
  ruleset: string;
  path: string;
  faction: 'alliance' | 'horde';
}

/** A role below its target, In only (notify.ShortRoles): "Healer 6 of 9". */
export interface FixtureRoleGap {
  role: 'Tank' | 'Healer' | 'Melee' | 'Ranged';
  /** The plural noun of raid.short's title (roleNouns). */
  nouns: readonly [string, string];
  have: number;
  want: number;
}

/** A sign-up an officer hears about inside the last 24 hours (raid.late_change). */
export interface FixtureLateChange {
  name: string;
  class: string;
  /** The answer it left, in the raid card's words; null when it had none (a first answer). */
  was: string | null;
  minutesAgo: number;
}

/** A signed raider short of something, in the Readiness board's words and order. */
export interface FixtureNotReady {
  name: string;
  class: string;
  lacks: readonly string[];
}

export interface FixtureRaid {
  id: number;
  /** The zone key (zones.json without `raid:`) and as players name it. */
  zone: string;
  zoneName: string;
  /** The icon zoneicons.For gives the zone. */
  icon: string;
  startsAt: (now: Date) => Date;
  size: number;
  in: number;
  late: number;
  ownState: SignupState;
  /** The roles below target when raid.short was written, 24 hours out. */
  gaps: readonly FixtureRoleGap[];
  /** Not answered when raid.short was written. */
  unanswered: number;
  /** Newest first. */
  changes: readonly FixtureLateChange[];
  notReady: readonly FixtureNotReady[];
}

export interface FixtureLoot {
  item: string;
  itemId: number;
  quality: number;
  icon: string;
  zone: string;
  at: (now: Date) => Date;
  read: boolean;
}

export interface FixtureApplicant {
  applicationId: number;
  name: string;
  class: string;
  spec: string;
  /** The spec as players name it (raidspec Name): "Restoration". */
  specName: string;
  group: 'tank' | 'healer' | 'melee' | 'ranged';
  level: number;
  itemLevel: number | null;
  status: 'pending' | 'accepted' | 'declined';
  last: { body: string; author: 'applicant' | 'officer'; own: boolean };
  at: (now: Date) => Date;
  /** The officer's unread messages on the thread (and the guild.applicant row unread). */
  unread: number;
}

export interface TopBarWorld {
  guild: FixtureGuild;
  raid: FixtureRaid;
  /** roster.pending's count, today's run. */
  pendingApprovals: number;
  /** Newest first; the first is the bell's guild.applicant row. */
  applicants: readonly FixtureApplicant[];
  officer: { sim: { spec: string; dps: number }; loot: FixtureLoot };
  member: { loot: FixtureLoot };
}

const relative =
  (offsetMs: number) =>
  (now: Date): Date =>
    new Date(now.getTime() + offsetMs);
const fixed = (at: string) => (): Date => new Date(at);

const TANKS = ['tank', 'tanks'] as const;
const HEALERS = ['healer', 'healers'] as const;
const MELEE = ['melee', 'melee'] as const;
const RANGED = ['ranged', 'ranged'] as const;

const DRAGONSTALKER: Omit<FixtureLoot, 'at' | 'read'> = {
  item: "Dragonstalker's Helm",
  itemId: 16939,
  quality: 4,
  icon: 'inv_helmet_05',
  zone: "Onyxia's Lair",
};

export const TOPBAR_WORLD: TopBarWorld = {
  guild: {
    id: 7,
    name: 'Censored',
    region: 'us',
    ruleset: 'normal',
    path: '/guild/us/normal/censored',
    faction: 'horde',
  },
  raid: {
    id: 41,
    zone: 'hyjal-summit',
    zoneName: 'Hyjal Summit',
    icon: 'spell_nature_timestop',
    startsAt: relative(2 * HOUR),
    size: 20,
    in: 15,
    late: 2,
    ownState: 'in',
    gaps: [{ role: 'Healer', nouns: HEALERS, have: 3, want: 5 }],
    unanswered: 3,
    changes: [
      { name: 'Uzi Uzi', class: 'warrior', was: "I'm in", minutesAgo: 9 },
      { name: 'Roy Mcavoy', class: 'paladin', was: 'Late', minutesAgo: 50 },
    ],
    notReady: [
      { name: 'Kraggor', class: 'warrior', lacks: ['2 enchants missing', 'no food'] },
      { name: 'Ironhide', class: 'warrior', lacks: ['no flask or elixir'] },
      { name: 'Pinewhisper', class: 'druid', lacks: ['3 talent points unspent'] },
      { name: 'Velra', class: 'mage', lacks: ['nothing shared'] },
    ],
  },
  pendingApprovals: 2,
  applicants: [
    {
      applicationId: 31,
      name: 'Merrowyn',
      class: 'druid',
      spec: 'restoration',
      specName: 'Restoration',
      group: 'healer',
      level: 60,
      itemLevel: 63,
      status: 'pending',
      last: {
        body: 'I can raid Wed and Sun, Thursdays from 9 once the kids are down.',
        author: 'applicant',
        own: false,
      },
      at: relative(-12 * MIN),
      unread: 1,
    },
    {
      applicationId: 28,
      name: 'Kettleblack',
      class: 'rogue',
      spec: 'combat',
      specName: 'Combat',
      group: 'melee',
      level: 60,
      itemLevel: 61,
      status: 'accepted',
      last: { body: 'Thanks, see you Sunday.', author: 'applicant', own: false },
      at: relative(-30 * HOUR),
      unread: 0,
    },
    {
      applicationId: 25,
      name: 'Tamsin',
      class: 'mage',
      spec: 'frost',
      specName: 'Frost',
      group: 'ranged',
      level: 58,
      itemLevel: null,
      status: 'declined',
      last: { body: 'Come back at 60 with Onyxia attuned.', author: 'officer', own: true },
      at: relative(-72 * HOUR),
      unread: 0,
    },
  ],
  officer: {
    sim: { spec: 'Survival Hunter', dps: 292 },
    loot: { ...DRAGONSTALKER, at: relative(-20 * HOUR), read: false },
  },
  member: { loot: { ...DRAGONSTALKER, at: relative(-20 * HOUR), read: false } },
};

/** The dense world's clock: Wed 13 Jan 2027, 2:00 pm CST, raid day, 6 hours before the pull. */
export const TOPBAR_DENSE_NOW = new Date('2027-01-13T20:00:00Z');

/** Olympus XXVII from the dense fixtures: raid 45 (dense-home-*.json next_raid), the Readiness
 *  board for it (dense-readiness-raid.json, the API's notReadyRaiders over its rows), the pending
 *  applications (dense-applications.json) and the awards (dense-loot-nights.json). */
export const TOPBAR_DENSE_WORLD: TopBarWorld = {
  guild: {
    id: 2,
    name: 'Olympus XXVII',
    region: 'us',
    ruleset: 'pvp',
    path: '/guild/us/pvp/olympus-xxvii',
    faction: 'alliance',
  },
  raid: {
    id: 45,
    zone: 'onyxias-lair',
    zoneName: "Onyxia's Lair",
    icon: 'inv_misc_head_dragon_black',
    startsAt: fixed('2027-01-14T02:00:00Z'),
    size: 40,
    in: 27,
    late: 2,
    ownState: 'in',
    gaps: [
      { role: 'Tank', nouns: TANKS, have: 2, want: 3 },
      { role: 'Healer', nouns: HEALERS, have: 6, want: 9 },
      { role: 'Melee', nouns: MELEE, have: 10, want: 12 },
      { role: 'Ranged', nouns: RANGED, have: 9, want: 16 },
    ],
    // The 7 on the page and the two who have since answered Can't come.
    unanswered: 9,
    changes: [
      { name: 'Brightvow', class: 'priest', was: null, minutesAgo: 25 },
      { name: 'Felbrand', class: 'warlock', was: null, minutesAgo: 140 },
    ],
    notReady: [
      { name: 'Hollowmend', class: 'priest', lacks: ['no flask or elixir', 'no food'] },
      { name: 'Emberfall', class: 'shaman', lacks: ['no flask or elixir', 'no food'] },
      { name: 'Grimsworn', class: 'warlock', lacks: ['no flask or elixir', 'no food'] },
      { name: 'Sunmantle', class: 'paladin', lacks: ['3 talent points unspent', 'not attuned'] },
      { name: 'Ashblade', class: 'paladin', lacks: ['2 enchants missing', 'no flask or elixir', 'no food'] },
      { name: 'Glimmerfrost', class: 'mage', lacks: ['1 enchant missing'] },
    ],
  },
  pendingApprovals: 3,
  applicants: [
    {
      applicationId: 49,
      name: 'Quillbright',
      class: 'warlock',
      spec: 'destruction',
      specName: 'Destruction',
      group: 'ranged',
      level: 60,
      itemLevel: 60,
      status: 'pending',
      last: { body: 'New to Forever, level 60 since launch.', author: 'applicant', own: false },
      at: fixed('2027-01-08T18:00:00Z'),
      unread: 1,
    },
    {
      applicationId: 48,
      name: 'Ashenveil',
      class: 'paladin',
      spec: 'holy',
      specName: 'Holy',
      group: 'healer',
      level: 60,
      itemLevel: 63,
      status: 'pending',
      last: { body: 'Two tiers in a guild that disbanded.', author: 'applicant', own: false },
      at: fixed('2027-01-07T18:00:00Z'),
      unread: 0,
    },
    {
      applicationId: 44,
      name: 'Oakhallow',
      class: 'druid',
      spec: 'restoration',
      specName: 'Restoration',
      group: 'healer',
      level: 60,
      itemLevel: 59,
      status: 'accepted',
      last: { body: 'Welcome aboard, see you Wednesday.', author: 'officer', own: true },
      at: fixed('2026-12-28T20:00:00Z'),
      unread: 0,
    },
  ],
  officer: {
    sim: { spec: 'Beast Mastery Hunter', dps: 287 },
    // Dunmaro's helm, the Onyxia's Lair night of Wed 30 Dec (raid 43).
    loot: { ...DRAGONSTALKER, at: fixed('2026-12-31T04:10:00Z'), read: true },
  },
  member: {
    // Hollowmend's trinket, the night of Wed 16 Dec (raid 41).
    loot: {
      item: 'Shard of the Scale',
      itemId: 17064,
      quality: 4,
      icon: 'inv_misc_monsterscales_15',
      zone: "Onyxia's Lair",
      at: fixed('2026-12-17T04:10:00Z'),
      read: true,
    },
  },
};
