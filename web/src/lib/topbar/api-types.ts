// web/src/lib/topbar/api-types.ts
// Every request and response shape the top bar reads (design/specs/2026-12-07-top-bar.md section 9),
// in one module, as api/openapi.yaml names them: UnreadView and BarNextRaid, ActivityPage and
// ActivityRow, InboxView and InboxRow, GuildSearchRow. The edge (./api.ts) checks each answer and
// parses ActivityRow.data's strings.

/** The Activity groups. `messages` is the Messages panel's own and never part of All (spec 9.3). */
export const ACTIVITY_GROUPS = [
  'raids',
  'gear',
  'logs',
  'ladder',
  'tiers',
  'officer',
  'account',
  'messages',
] as const;
export type ActivityGroup = (typeof ACTIVITY_GROUPS)[number];

/** The groups `by_group` counts: every group but messages (UnreadView), so they add up to All. */
export const UNREAD_GROUPS = ['raids', 'gear', 'logs', 'ladder', 'tiers', 'officer', 'account'] as const;
export type UnreadGroup = (typeof UNREAD_GROUPS)[number];

/** A raid sign-up state: BarNextRaid.own_state. */
export type SignupState = 'in' | 'late' | 'bench' | 'maybe' | 'out';

/** BarNextRaid, `next_raid` on GET /v1/me/unread: the soonest raid within 7 days. */
export interface NextRaidSummary {
  guild_id: number;
  raid_id: number;
  /** The zone key (`onyxia`, `molten_core`); empty when the raid has none. */
  zone: string;
  /** The zone as players name it (`Hyjal Summit`), else the raid's title. */
  zone_name: string;
  title: string;
  /** RFC 3339, UTC. The web writes every time from it (lib/dates.ts). */
  starts_at: string;
  /** The answer of the `character_key` asked with; null when unanswered or none was sent. */
  own_state: SignupState | null;
  /** In plus Late. */
  signed: number;
  /** The raid's size; null when unknown. */
  size: number | null;
  /** The raid page's site path. */
  path: string;
}

/** UnreadView, GET /v1/me/unread?guild_id=&character_key= (`private, no-store`). */
export interface UnreadSummary {
  /** Unread Activity rows, messages left out: the bell's badge. */
  notifications: number;
  /** Unread messages over every inbox thread: the Messages badge. */
  messages: number;
  by_group: Readonly<Record<UnreadGroup, number>>;
  next_raid: NextRaidSummary | null;
}

/** The unread read's query: whose guild's raid and whose answer. */
export interface UnreadQuery {
  guildId?: number | null;
  characterKey?: string | null;
}

/** One styled run of a row's body (the feed's FeedSegment, lib/home/feed.ts). */
export interface ActivitySegment {
  text: string;
  style?: 'strong' | 'name' | 'item' | 'gain' | 'loss';
  class?: string;
  quality?: number;
  item_id?: number;
}

/** ActivityRow.data, parsed: the API sends the event's facts as strings ({} when none). */
export interface ActivityData {
  guild_id?: number;
  raid_id?: number;
  /** RFC 3339: the raid's start, so the web writes "2 hours out" in the viewer's zone. */
  starts_at?: string;
  application_id?: number;
  /** The class slug of the player the row names (raid.late_change, guild.applicant). */
  class?: string;
}

/** One row of GET /v1/me/activity, as the web keeps it (rows with no web page are left out). */
export interface ActivityRow {
  /** Rising; the cursor of `before` and `through`. */
  id: number;
  /** The catalogue's name: `raid.short`, `guild.applicant`, `sim.finished`, `raid.not_ready` ... */
  kind: string;
  group: ActivityGroup;
  title: string;
  body: string;
  /** The app's deep link; empty when there is none. */
  link: string;
  /** The site path the row opens (the API's null is left out at the edge). */
  web_link: string;
  occurred_at: string;
  read: boolean;
  /** An icon file stem under /data/{build}/icons. */
  icon: string;
  segments?: readonly ActivitySegment[];
  /** The class slug of the other player the row is about (a ringed crest leads the row). */
  crest?: string;
  /** The row's number (sim.finished's DPS). */
  figure?: number;
  /** The item's quality when the icon is an item's (loot.awarded). */
  quality?: number;
  data: ActivityData;
}

/** ActivityRow as the API sends it: `web_link` may be null and `data` holds strings. */
export type ActivityRowWire = Omit<ActivityRow, 'web_link' | 'data'> & {
  web_link: string | null;
  data: Readonly<Record<string, string>>;
};

/** ActivityPage as the API sends it. */
export interface ActivityPageWire {
  rows: readonly ActivityRowWire[];
  unread: number;
  next_before: number | null;
}

/** ActivityPage, GET /v1/me/activity?group=&before=&limit= */
export interface ActivityPage {
  rows: readonly ActivityRow[];
  /** The account's whole unread count, messages left out. */
  unread: number;
  next_before: number | null;
}

/** ActivityUnread: POST /v1/me/activity/read `{through}` answers the unread count left. */
export interface ActivityUnread {
  unread: number;
}

/** InboxCharacter: the applicant's (or the invited) character, each part null when unknown. */
export interface InboxCharacter {
  character_key: string;
  name: string;
  /** A class slug. */
  class: string | null;
  spec: string | null;
  /** The spec as players name it, `Restoration`. */
  spec_name: string | null;
  /** The role group, `healer`, `tank`, `melee`, `ranged`. */
  group: string | null;
  level: number | null;
  item_level: number | null;
}

/** InboxGuild: the guild a thread is with. */
export interface InboxGuild {
  id: number;
  name: string;
  crest_url: string | null;
  faction: 'alliance' | 'horde' | null;
  /** The guild page's site path. */
  path: string;
}

export type ThreadStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';
/** The reader's side of a thread. */
export type ThreadSide = 'applicant' | 'officer' | 'invited';

/** InboxMessage: a thread's last message (or the application's note, as the applicant's). */
export interface InboxMessage {
  body: string;
  /** Whose side wrote it. */
  author: 'applicant' | 'officer';
  /** The reader's side wrote it. */
  own: boolean;
  at: string;
}

/** InboxRow: one conversation of GET /v1/me/inbox. */
export interface InboxThread {
  /** `application-{id}` or `invite-{guild_id}`; the {thread} of POST /v1/me/inbox/{thread}/read. */
  thread: string;
  kind: 'application' | 'invite';
  side: ThreadSide;
  /** null on an invite. */
  application_id: number | null;
  guild: InboxGuild;
  character: InboxCharacter | null;
  /** The application's; null on an invite. */
  status: ThreadStatus | null;
  last_message: InboxMessage | null;
  updated_at: string;
  /** The other side's messages after the reader's last read; 0 or 1 on an invite. */
  unread: number;
  /** An officer's {guild path}/applications?app={id}; the applicant's and the invited {guild path}/recruit. */
  web_link: string;
}

/** InboxView, GET /v1/me/inbox. */
export interface InboxPage {
  /** Newest first, at most 30. */
  rows: readonly InboxThread[];
  /** Every row's unread summed: the Messages badge. */
  unread: number;
  /** The guilds the reader is a verified officer or leader of. */
  officer_guilds: readonly InboxGuild[];
}

/** InboxUnread: POST /v1/me/inbox/{thread}/read answers the messages count left. */
export interface InboxUnread {
  unread: number;
}

/** GuildSearchRow, GET /v1/guilds/search?q= (spec 9.6): the typeahead's Guilds group. */
export interface GuildSearchHit {
  name: string;
  region: string;
  ruleset: string;
  /** The guild page's site path. */
  path: string;
  crest_url: string | null;
  faction: 'alliance' | 'horde' | null;
  /** Verified member accounts. */
  members: number;
  /** 0 to 3. */
  support_level: number;
}
