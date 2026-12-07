// web/src/fixtures/topbar.ts
// The top bar's fixture answers (spec 2026-12-07-top-bar.md, mock design/mocks/topbar), shared by
// the unit tests, the e2e stubs (tests/e2e/support/topbar.ts) and the build screenshots. Each answer
// is built from a world (./topbar-worlds.ts: a guild, its next raid and what was said about it) in
// the API's own words and shapes (api/openapi.yaml; the copy of api/internal/guilds raids_events.go,
// raids_not_ready.go, applicant_event.go, member_events.go), so the bell says what the API would.
// The unread counts are counted from the viewer's own rows, so a tab's count is its rows and All is
// the bell's pill. Activity data travels as strings, as the API sends it; the unit tests read the
// rows through the edge (lib/topbar/api.ts).
import type {
  ActivityGroup,
  ActivityPageWire,
  ActivityRowWire,
  ActivitySegment,
  GuildSearchHit,
  InboxGuild,
  InboxPage,
  InboxThread,
  UnreadGroup,
  UnreadSummary,
} from '../lib/topbar/api-types';
import { UNREAD_GROUPS } from '../lib/topbar/api-types';
import type { SupportView } from '../lib/support-api';
import { TOPBAR_WORLD, type FixtureApplicant, type FixtureLoot, type TopBarWorld } from './topbar-worlds';

export { TOPBAR_DENSE_NOW, TOPBAR_DENSE_WORLD, TOPBAR_WORLD, type TopBarWorld } from './topbar-worlds';

/** The default world's guild: Censored. */
export const TOPBAR_GUILD = TOPBAR_WORLD.guild;

export type TopBarViewer = 'officer' | 'member';

/** Whose evening: the world (default Censored's) and the viewer (default its officer). */
export interface TopBarScene {
  world?: TopBarWorld;
  viewer?: TopBarViewer;
}

const MIN = 60_000;
const HOUR = 60 * MIN;
const iso = (at: Date): string => at.toISOString();
const ago = (now: Date, ms: number): Date => new Date(now.getTime() - ms);
const sceneOf = (scene: TopBarScene): Required<TopBarScene> => ({
  world: scene.world ?? TOPBAR_WORLD,
  viewer: scene.viewer ?? 'officer',
});

/** The API's words (raids_events.go raidEventCopy, raids_not_ready.go notReadyCopy, and the rest). */
const API_COPY = {
  shortTitle: (zone: string, gap: number, noun: string) => `${zone}: ${gap} ${noun} short`,
  shortRole: (role: string, have: number, want: number) => `${role} ${have} of ${want}`,
  notAnswered: (n: number) => `${n} not answered`,
  short: (signed: string, hours: string) => `${signed}, ${hours} out.`,
  signedOf: (signed: number, size: number) => `${signed} of ${size} signed`,
  lateChange: (was: string, hours: string) =>
    ` changed to Can't come (was ${was}), ${hours} before the start.`,
  lateAnswer: (hours: string) => ` answered Can't come, ${hours} before the start.`,
  notReadyTitle: (zone: string, n: number) => `${zone}: ${n} not raid-ready`,
  notReadyNamed: 3,
  separator: ' · ',
  more: (n: number) => `and ${n} more`,
  pendingTitle: (guild: string) => `${guild}: roster approvals`,
  pendingBody: (n: number) =>
    n === 1 ? '1 character is waiting for approval.' : `${n} characters are waiting for approval.`,
  applied: (name: string) => `${name} applied`,
  itemLevel: (n: number) => `${n} item level`,
  rosterIn: 'The roster is set. You are In.',
  lootTitle: 'Loot awarded',
  lootMine: ' to you, ',
  simTitle: 'Sim finished',
  simBody: (spec: string) => `${spec} at 60`,
} as const;

/** roundedHours: "under an hour", "1 hour", "5 hours". */
function roundedHours(ms: number): string {
  const h = Math.floor(ms / HOUR);
  if (h < 1) return 'under an hour';
  return h === 1 ? '1 hour' : `${h} hours`;
}

const capitalize = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);
const text = (value: string): ActivitySegment => ({ text: value });
const name = (value: string, cls: string): ActivitySegment => ({ text: value, style: 'name', class: cls });
const bodyOf = (segments: readonly ActivitySegment[]): string => segments.map((s) => s.text).join('');

type RowDraft = Omit<ActivityRowWire, 'id'>;

/** The fields every raid row shares (raidEvent): the raid page, the zone's icon, its data. */
function raidRow(world: TopBarWorld, now: Date): Pick<RowDraft, 'web_link' | 'icon' | 'data' | 'link'> {
  const { guild, raid } = world;
  return {
    link: '',
    web_link: `${guild.path}/raids/${raid.id}`,
    icon: raid.icon,
    data: { guild_id: String(guild.id), raid_id: String(raid.id), starts_at: iso(raid.startsAt(now)) },
  };
}

/** raid.short, written 24 hours out: the worst gap titles it, every gap and the signed count in it. */
function shortRow(world: TopBarWorld, now: Date): RowDraft {
  const { raid } = world;
  const at = ago(raid.startsAt(now), 24 * HOUR);
  const worst = raid.gaps.reduce((top, gap) => (gap.want - gap.have > top.want - top.have ? gap : top));
  const gap = worst.want - worst.have;
  const gaps = [
    ...raid.gaps.map((g) => API_COPY.shortRole(g.role, g.have, g.want)),
    ...(raid.unanswered > 0 ? [API_COPY.notAnswered(raid.unanswered)] : []),
  ];
  const signed = API_COPY.signedOf(raid.in + raid.late, raid.size);
  return {
    ...raidRow(world, now),
    kind: 'raid.short',
    group: 'officer',
    title: API_COPY.shortTitle(raid.zoneName, gap, worst.nouns[gap === 1 ? 0 : 1]),
    body: `${gaps.join(', ')}. ${API_COPY.short(signed, roundedHours(24 * HOUR))}`,
    occurred_at: iso(at),
    read: false,
  };
}

/** raid.late_change: who answered Can't come inside the last 24 hours. */
function lateRows(world: TopBarWorld, now: Date): RowDraft[] {
  const start = world.raid.startsAt(now);
  return world.raid.changes.map((change) => {
    const at = ago(now, change.minutesAgo * MIN);
    const hours = roundedHours(start.getTime() - at.getTime());
    const segments = [
      name(change.name, change.class),
      text(change.was === null ? API_COPY.lateAnswer(hours) : API_COPY.lateChange(change.was, hours)),
    ];
    const base = raidRow(world, now);
    return {
      ...base,
      kind: 'raid.late_change',
      group: 'officer',
      title: world.raid.zoneName,
      body: bodyOf(segments),
      segments,
      crest: change.class,
      data: { ...base.data, class: change.class },
      occurred_at: iso(at),
      read: false,
    };
  });
}

/** raid.not_ready, with raid.short: the first three by name with their shortfalls, then the rest
 *  counted; it opens the guild's Readiness tab. */
function notReadyRow(world: TopBarWorld, now: Date): RowDraft {
  const { raid, guild } = world;
  const at = ago(raid.startsAt(now), 24 * HOUR);
  const named = raid.notReady.slice(0, API_COPY.notReadyNamed);
  const segments: ActivitySegment[] = named.flatMap((r, i) => [
    ...(i > 0 ? [text(API_COPY.separator)] : []),
    name(r.name, r.class),
    text(`: ${r.lacks.join(', ')}`),
  ]);
  const rest = raid.notReady.length - named.length;
  if (rest > 0) segments.push(text(API_COPY.separator + API_COPY.more(rest)));
  return {
    ...raidRow(world, now),
    kind: 'raid.not_ready',
    group: 'officer',
    title: API_COPY.notReadyTitle(raid.zoneName, raid.notReady.length),
    body: bodyOf(segments),
    segments,
    web_link: `${guild.path}#readiness`,
    occurred_at: iso(new Date(at.getTime() + 1000)),
    read: false,
  };
}

/** roster.pending, today's run: the characters waiting for approval. */
function pendingRow(world: TopBarWorld, now: Date): RowDraft {
  const { guild } = world;
  return {
    kind: 'roster.pending',
    group: 'officer',
    title: API_COPY.pendingTitle(guild.name),
    body: API_COPY.pendingBody(world.pendingApprovals),
    link: '',
    web_link: guild.path,
    occurred_at: iso(ago(now, 8 * HOUR)),
    read: false,
    // No icon of its own: the officer group's (events.IconOf).
    icon: 'inv_scroll_08',
    data: { guild_id: String(guild.id) },
  };
}

/** applicantBody: "Destruction Warlock 60 · Ranged · 60 item level". */
function applicantBody(a: FixtureApplicant): string {
  return [
    `${a.specName} ${capitalize(a.class)} ${a.level}`,
    capitalize(a.group),
    ...(a.itemLevel === null ? [] : [API_COPY.itemLevel(a.itemLevel)]),
  ].join(API_COPY.separator);
}

/** guild.applicant for the newest application. */
function applicantRow(world: TopBarWorld, now: Date): RowDraft {
  const { guild } = world;
  const a = world.applicants[0];
  return {
    kind: 'guild.applicant',
    group: 'officer',
    title: API_COPY.applied(a.name),
    body: applicantBody(a),
    crest: a.class,
    link: '',
    web_link: `${guild.path}/applications?app=${a.applicationId}`,
    occurred_at: iso(a.at(now)),
    read: a.unread === 0,
    icon: 'inv_scroll_08',
    data: { guild_id: String(guild.id), application_id: String(a.applicationId), class: a.class },
  };
}

/** loot.awarded to the viewer: "Dragonstalker's Helm to you, Onyxia's Lair". */
function lootRow(world: TopBarWorld, now: Date, loot: FixtureLoot): RowDraft {
  const segments: ActivitySegment[] = [
    { text: loot.item, style: 'item', quality: loot.quality, item_id: loot.itemId },
    text(API_COPY.lootMine + loot.zone),
  ];
  return {
    kind: 'loot.awarded',
    group: 'gear',
    title: API_COPY.lootTitle,
    body: bodyOf(segments),
    segments,
    quality: loot.quality,
    link: '',
    web_link: world.guild.path,
    occurred_at: iso(loot.at(now)),
    read: loot.read,
    icon: loot.icon,
    data: { guild_id: String(world.guild.id), item_id: String(loot.itemId) },
  };
}

/** raid.roster_set to a raider placed In. */
function rosterSetRow(world: TopBarWorld, now: Date): RowDraft {
  const at = ago(now, 50 * MIN);
  return {
    ...raidRow(world, now),
    kind: 'raid.roster_set',
    group: 'raids',
    title: world.raid.zoneName,
    body: API_COPY.rosterIn,
    occurred_at: iso(at),
    read: false,
  };
}

/** sim.finished, read: the officer's own sim from yesterday. */
function simRow(world: TopBarWorld, now: Date): RowDraft {
  return {
    kind: 'sim.finished',
    group: 'gear',
    title: API_COPY.simTitle,
    body: API_COPY.simBody(world.officer.sim.spec),
    figure: world.officer.sim.dps,
    link: '',
    web_link: '/sim',
    occurred_at: iso(ago(now, 26 * HOUR)),
    read: true,
    icon: 'inv_misc_pocketwatch_01',
    data: {},
  };
}

/** A row with no web page (the app's only): the bell leaves it out. */
function appOnlyRow(now: Date): RowDraft {
  return {
    kind: 'report.ready',
    group: 'logs',
    title: 'Report ready',
    body: 'A row the site has no page for: the bell leaves it out.',
    link: 'https://foreversixty.gg/app/reports/x',
    web_link: null,
    occurred_at: iso(ago(now, 27 * HOUR)),
    read: true,
    icon: 'inv_misc_book_11',
    data: {},
  };
}

/** Ids rise with time, as the API's do. */
function withIds(drafts: readonly RowDraft[]): ActivityRowWire[] {
  return [...drafts]
    .sort((a, b) => a.occurred_at.localeCompare(b.occurred_at))
    .map((draft, i) => ({ id: 100 + i, ...draft }))
    .reverse();
}

/** The viewer's Activity rows, newest first. An officer hears the raid's shortfall, the late
 *  answers, who is not ready, the approvals and the applicant; a member only what is theirs. */
export function fixtureActivityRows(now: Date, scene: TopBarScene = {}): ActivityRowWire[] {
  const { world, viewer } = sceneOf(scene);
  if (viewer === 'member') return withIds([rosterSetRow(world, now), lootRow(world, now, world.member.loot)]);
  return withIds([
    shortRow(world, now),
    notReadyRow(world, now),
    ...lateRows(world, now),
    pendingRow(world, now),
    applicantRow(world, now),
    lootRow(world, now, world.officer.loot),
    simRow(world, now),
    appOnlyRow(now),
  ]);
}

/** Each unread group's count from the rows (UnreadCounts), so the tabs add up to All. */
function unreadCounts(rows: readonly ActivityRowWire[]): Pick<UnreadSummary, 'notifications' | 'by_group'> {
  const by = Object.fromEntries(UNREAD_GROUPS.map((group) => [group, 0])) as Record<UnreadGroup, number>;
  for (const row of rows) {
    const group: ActivityGroup = row.group;
    if (!row.read && group !== 'messages') by[group] += 1;
  }
  return { notifications: Object.values(by).reduce((sum, n) => sum + n, 0), by_group: by };
}

const threadUnread = (world: TopBarWorld): number => world.applicants.reduce((sum, a) => sum + a.unread, 0);

export function fixtureUnread(
  now: Date,
  overrides: Partial<UnreadSummary> = {},
  scene: TopBarScene = {},
): UnreadSummary {
  const { world, viewer } = sceneOf(scene);
  const { guild, raid } = world;
  return {
    ...unreadCounts(fixtureActivityRows(now, scene)),
    messages: viewer === 'officer' ? threadUnread(world) : 0,
    next_raid: {
      guild_id: guild.id,
      raid_id: raid.id,
      zone: raid.zone,
      zone_name: raid.zoneName,
      title: raid.zoneName,
      starts_at: iso(raid.startsAt(now)),
      own_state: raid.ownState,
      signed: raid.in + raid.late,
      size: raid.size,
      path: `${guild.path}/raids/${raid.id}`,
    },
    ...overrides,
  };
}

export function fixtureActivity(
  now: Date,
  overrides: Partial<ActivityPageWire> = {},
  scene: TopBarScene = {},
): ActivityPageWire {
  const rows = fixtureActivityRows(now, scene);
  return { rows, unread: unreadCounts(rows).notifications, next_before: null, ...overrides };
}

const guildLine = (world: TopBarWorld): InboxGuild => ({
  id: world.guild.id,
  name: world.guild.name,
  crest_url: null,
  faction: world.guild.faction,
  path: world.guild.path,
});

/** The officer's threads, one per application, newest first. */
export function fixtureThreads(now: Date, world: TopBarWorld = TOPBAR_WORLD): InboxThread[] {
  const { guild } = world;
  return world.applicants.map((a) => ({
    thread: `application-${a.applicationId}`,
    kind: 'application',
    side: 'officer',
    application_id: a.applicationId,
    character: {
      character_key: `${guild.region}/${guild.ruleset}/${a.name.toLowerCase()}`,
      name: a.name,
      class: a.class,
      spec: a.spec,
      spec_name: a.specName,
      group: a.group,
      level: a.level,
      item_level: a.itemLevel,
    },
    guild: guildLine(world),
    status: a.status,
    last_message: { ...a.last, at: iso(a.at(now)) },
    updated_at: iso(a.at(now)),
    unread: a.unread,
    web_link: `${guild.path}/applications?app=${a.applicationId}`,
  }));
}

/** GET /v1/me/inbox: the officer's application threads; a member has none. */
export function fixtureInbox(
  now: Date,
  overrides: Partial<InboxPage> = {},
  scene: TopBarScene = {},
): InboxPage {
  const { world, viewer } = sceneOf(scene);
  const page: InboxPage =
    viewer === 'officer'
      ? { rows: fixtureThreads(now, world), unread: threadUnread(world), officer_guilds: [guildLine(world)] }
      : { rows: [], unread: 0, officer_guilds: [] };
  return { ...page, ...overrides };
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
    // data/support.json's level III perks as the API answers them (the e2e stubs load this file
    // in Node, which cannot import that JSON without an import attribute).
    perks: {
      '3': [
        'Crowned badge and a recruiting card with gold corners',
        'The Featured row at the top of Recruiting guilds',
        'Recruitment Radar at 10 a day',
        'Match emails to guildless players',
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
