// web/src/fixtures/topbar.ts
// The top bar's fixture answers (spec 2026-12-07-top-bar.md, mock design/mocks/topbar), shared by
// the unit tests, the e2e stubs (tests/e2e/support/topbar.ts) and the build screenshots, so every
// one shows the same evening: Censored (level II, 6 boosts) raids Hyjal Summit tonight, 2 h out,
// 17 of 20 signed and 2 healers short. The viewer is Frickin Laserbeams, Survival Hunter 60, an
// officer. Times are relative to `now`, so a run on any day reads the same.
import type {
  ActivityPage,
  ActivityRow,
  GuildSearchHit,
  InboxPage,
  InboxThread,
  UnreadSummary,
} from '../lib/topbar/api-types';
import type { SupportView } from '../lib/support-api';

export const TOPBAR_GUILD = {
  id: 7,
  name: 'Censored',
  region: 'us',
  ruleset: 'normal',
  path: '/guild/us/normal/censored',
} as const;

const MIN = 60_000;
const HOUR = 60 * MIN;
const iso = (now: Date, offsetMs: number): string => new Date(now.getTime() + offsetMs).toISOString();

export function fixtureUnread(now: Date, overrides: Partial<UnreadSummary> = {}): UnreadSummary {
  return {
    notifications: 3,
    messages: 1,
    by_group: { raids: 1, gear: 1, logs: 0, officer: 2 },
    next_raid: {
      guild_id: TOPBAR_GUILD.id,
      raid_id: 41,
      zone: 'Hyjal Summit',
      title: 'Hyjal Summit',
      starts_at: iso(now, 2 * HOUR),
      own_state: 'in',
      signed: 17,
      size: 20,
      path: `${TOPBAR_GUILD.path}/raids/41`,
    },
    ...overrides,
  };
}

const raidData = (now: Date) => ({ guild_id: TOPBAR_GUILD.id, raid_id: 41, starts_at: iso(now, 2 * HOUR) });

/** The officer's bell: the folded Hyjal row (short, the late change, one earlier update), the
 *  readiness alert, Merrowyn applied, the loot and the read sim. */
export function fixtureActivityRows(now: Date): ActivityRow[] {
  const raidPath = `${TOPBAR_GUILD.path}/raids/41`;
  return [
    {
      id: 108,
      kind: 'raid.short',
      group: 'raids',
      title: 'Hyjal Summit: 2 healers short',
      body: 'Healer 3 of 5. 17 of 20 signed, 2 hours out.',
      link: '',
      web_link: raidPath,
      occurred_at: iso(now, -5 * MIN),
      read: false,
      icon: 'spell_nature_timestop',
      data: raidData(now),
    },
    {
      id: 107,
      kind: 'raid.late_change',
      group: 'raids',
      title: 'Hyjal Summit',
      body: "Uzi Uzi changed to Can't come (was I'm in).",
      segments: [
        { text: 'Uzi Uzi', style: 'name', class: 'warrior' },
        { text: " changed to Can't come (was I'm in)." },
      ],
      link: '',
      web_link: raidPath,
      occurred_at: iso(now, -9 * MIN),
      read: false,
      icon: 'spell_nature_timestop',
      data: raidData(now),
    },
    {
      id: 101,
      kind: 'roster.pending',
      group: 'officer',
      title: 'Hyjal Summit: roster not set',
      body: 'Set the roster before the start.',
      link: '',
      web_link: raidPath,
      occurred_at: iso(now, -3 * HOUR),
      read: false,
      icon: 'spell_nature_timestop',
      data: raidData(now),
    },
    {
      id: 106,
      kind: 'raid.not_ready',
      group: 'officer',
      title: 'Hyjal Summit: 3 not raid-ready',
      body: 'Missing fire resistance, flasks or enchants.',
      link: '',
      web_link: `${TOPBAR_GUILD.path}#readiness`,
      occurred_at: iso(now, -11 * MIN),
      read: false,
      icon: 'spell_nature_timestop',
      data: raidData(now),
    },
    {
      id: 105,
      kind: 'guild.applicant',
      group: 'officer',
      title: 'Merrowyn applied',
      body: 'Restoration Druid 60 · Healer · 63 item level',
      segments: [{ text: 'Restoration Druid 60 · Healer · 63 item level' }],
      crest: 'druid',
      link: '',
      web_link: `${TOPBAR_GUILD.path}/applications?app=31`,
      occurred_at: iso(now, -12 * MIN),
      read: false,
      icon: 'inv_scroll_08',
      data: { guild_id: TOPBAR_GUILD.id, application_id: 31 },
    },
    {
      id: 104,
      kind: 'loot.awarded',
      group: 'gear',
      title: 'Loot awarded',
      body: "Dragonstalker's Helm to you, Onyxia's Lair",
      segments: [
        { text: "Dragonstalker's Helm", style: 'item', quality: 4, item_id: 16939 },
        { text: " to you, Onyxia's Lair" },
      ],
      quality: 4,
      link: '',
      web_link: '/character/us/normal/frickin-laserbeams#bis',
      occurred_at: iso(now, -20 * HOUR),
      read: false,
      icon: 'inv_helmet_05',
    },
    {
      id: 99,
      kind: 'sim.finished',
      group: 'logs',
      title: 'Sim finished',
      body: 'Survival Hunter at 60',
      figure: 292,
      link: '',
      web_link: '/sim',
      occurred_at: iso(now, -26 * HOUR),
      read: true,
      icon: 'inv_misc_pocketwatch_01',
    },
  ];
}

export function fixtureActivity(now: Date, overrides: Partial<ActivityPage> = {}): ActivityPage {
  return { rows: fixtureActivityRows(now), unread: 3, next_before: null, ...overrides };
}

const guildLine = {
  id: TOPBAR_GUILD.id,
  name: TOPBAR_GUILD.name,
  crest_url: null,
  faction: 'horde' as const,
  path: TOPBAR_GUILD.path,
};

export function fixtureThreads(now: Date): InboxThread[] {
  return [
    {
      id: 31,
      kind: 'application',
      viewer_side: 'officer',
      character: {
        name: 'Merrowyn',
        class: 'druid',
        spec: 'restoration',
        level: 60,
        group: 'healer',
        item_level: 63,
      },
      guild: guildLine,
      status: 'pending',
      last_message: {
        text: 'I can raid Wed and Sun, Thursdays from 9 once the kids are down.',
        author_side: 'applicant',
        at: iso(now, -12 * MIN),
      },
      at: iso(now, -12 * MIN),
      unread: 1,
      web_link: `${TOPBAR_GUILD.path}/applications?app=31`,
    },
    {
      id: 28,
      kind: 'application',
      viewer_side: 'officer',
      character: {
        name: 'Kettleblack',
        class: 'rogue',
        spec: 'combat',
        level: 60,
        group: 'melee',
        item_level: 61,
      },
      guild: guildLine,
      status: 'accepted',
      last_message: { text: 'Thanks, see you Sunday.', author_side: 'applicant', at: iso(now, -30 * HOUR) },
      at: iso(now, -30 * HOUR),
      unread: 0,
      web_link: `${TOPBAR_GUILD.path}/applications?app=28`,
    },
    {
      id: 25,
      kind: 'application',
      viewer_side: 'officer',
      character: {
        name: 'Tamsin',
        class: 'mage',
        spec: 'frost',
        level: 58,
        group: 'ranged',
        item_level: null,
      },
      guild: guildLine,
      status: 'declined',
      last_message: {
        text: 'Come back at 60 with Onyxia attuned.',
        author_side: 'officer',
        at: iso(now, -72 * HOUR),
      },
      at: iso(now, -72 * HOUR),
      unread: 0,
      web_link: `${TOPBAR_GUILD.path}/applications?app=25`,
    },
  ];
}

export function fixtureInbox(now: Date, overrides: Partial<InboxPage> = {}): InboxPage {
  return { threads: fixtureThreads(now), unread: 1, ...overrides };
}

/** Censored's support: level II, 6 boosts; `mine` names the viewer's own (null: not supporting). */
export function fixtureSupport(mine: boolean): SupportView {
  return {
    level: 2,
    boosts: 6,
    override: null,
    supporter_role_id: null,
    next: { level: 3, boosts_needed: 4 },
    supporters: [
      { character: 'Uzi Uzi', class: 'warrior', boosts: 2, level: 2 },
      { character: 'Frickin Laserbeams', class: 'hunter', boosts: 1, level: 2 },
      { character: 'Roy Mcavoy', class: 'paladin', boosts: 2, level: 2 },
      { character: 'Ashvale', class: 'warlock', boosts: 1, level: 2 },
    ],
    mine: mine
      ? {
          character: 'Frickin Laserbeams',
          boosts: 1,
          status: 'active',
          renews_at: null,
          cancel_at_period_end: false,
        }
      : null,
    price_cents: 350,
    currency: 'usd',
    max_boosts: 10,
    levels: [
      { level: 1, boosts: 3 },
      { level: 2, boosts: 5 },
      { level: 3, boosts: 10 },
    ],
    perks: {
      '3': [
        'Crowned badge and a recruiting card with gold corners',
        'The Featured row at the top of Recruiting guilds',
        'Recruitment Radar at 10 a day',
        'Match emails to players looking for a guild like yours',
      ],
    },
  };
}

export const FIXTURE_GUILD_HITS: readonly GuildSearchHit[] = [
  {
    name: 'Embers of Azeroth',
    region: 'us',
    ruleset: 'normal',
    path: '/guild/us/normal/embers-of-azeroth',
    crest_url: null,
    faction: 'alliance',
    members: 84,
    support_level: 1,
  },
  {
    name: 'Emberforge',
    region: 'eu',
    ruleset: 'pvp',
    path: '/guild/eu/pvp/emberforge',
    crest_url: null,
    faction: 'horde',
    members: 41,
    support_level: 0,
  },
];

export const FIXTURE_CHARACTER_HITS = [
  {
    key: 'us/normal/emberly',
    region: 'us',
    ruleset: 'normal',
    name: 'Emberly',
    class: 'mage',
    level: 60,
    spec: null,
  },
  {
    key: 'us/normal/embertide',
    region: 'us',
    ruleset: 'normal',
    name: 'Embertide',
    class: 'shaman',
    level: 58,
    spec: null,
  },
] as const;
