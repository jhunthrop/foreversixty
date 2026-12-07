// web/src/lib/topbar/api-types.ts
// Every request and response shape the top bar reads (design/specs/2026-12-07-top-bar.md section 9),
// in one module: the bar's unread read, the Activity inbox with its web links and the messages
// group, the message threads and the guild search's richer rows. Written against the spec's
// contract while the API lane builds the routes; reconciling with api/openapi.yaml is an edit here.

/** The Activity groups. `messages` is the Messages panel's own and never part of All (spec 9.3);
 *  ladder, tiers and account show under All only. */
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

/** The bell's filter tabs that carry their own unread count (`by_group`). */
export const COUNTED_GROUPS = ['raids', 'gear', 'logs', 'officer'] as const;
export type CountedGroup = (typeof COUNTED_GROUPS)[number];

/** A raid sign-up state, the raid card's own (lib/guild/api.ts GuildSignupState). */
export type SignupState = 'in' | 'late' | 'bench' | 'maybe' | 'out';

/** `next_raid` on GET /v1/me/unread: the current character's guild's next raid in 7 days. */
export interface NextRaidSummary {
  guild_id: number;
  raid_id: number;
  /** The instance's name, `Hyjal Summit`. */
  zone: string;
  /** The raid's own title; the zone when the officers named it nothing else. */
  title: string;
  /** RFC 3339, UTC. The web writes every time from it (lib/dates.ts). */
  starts_at: string;
  /** The viewer's own sign-up; null until answered. */
  own_state: SignupState | null;
  /** Characters signed In or Late. */
  signed: number;
  /** The raid's size, 20 or 40; null while unknown. */
  size: number | null;
  /** The raid's web page, `/guild/us/normal/censored/raids/7`. */
  path: string;
}

/** GET /v1/me/unread (`Cache-Control: private, no-store`): the bar's one cheap read. */
export interface UnreadSummary {
  /** Unread Activity rows outside the messages group. */
  notifications: number;
  /** The sum of the threads' unread counts. */
  messages: number;
  by_group: Readonly<Record<CountedGroup, number>>;
  next_raid: NextRaidSummary | null;
}

/** One styled run of a row's body (the feed's FeedSegment, lib/home/feed.ts). */
export interface ActivitySegment {
  text: string;
  style?: 'strong' | 'name' | 'item' | 'gain' | 'loss';
  class?: string;
  quality?: number;
  item_id?: number;
}

/** The ids a row carries for the web (spec 9.8): the raid rows fold by `raid_id`. */
export interface ActivityData {
  guild_id?: number;
  raid_id?: number;
  /** RFC 3339: the raid's start, so the web writes "2 hours out" in the viewer's zone. */
  starts_at?: string;
  application_id?: number;
}

/** One row of GET /v1/me/activity. */
export interface ActivityRow {
  /** Rising; the cursor of `before` and `through`. */
  id: number;
  /** The catalogue's name: `raid.short`, `guild.applicant`, `sim.finished`, `raid.not_ready` ... */
  kind: string;
  group: ActivityGroup;
  title: string;
  body: string;
  /** The app's deep link (https://foreversixty.gg/...). */
  link: string;
  /** The web page the row opens, a site path; empty when the web has none (the row is not shown). */
  web_link: string;
  occurred_at: string;
  read: boolean;
  /** An icon file stem under /data/{build}/icons. */
  icon: string;
  segments?: readonly ActivitySegment[];
  /** The class slug of the player the row is about (a ringed crest leads the row). */
  crest?: string;
  /** The row's number (sim.finished's DPS). */
  figure?: number;
  /** The item's quality when the icon is an item's (loot.awarded). */
  quality?: number;
  data?: ActivityData;
}

/** GET /v1/me/activity?group=&before=&limit= */
export interface ActivityPage {
  rows: readonly ActivityRow[];
  /** The account's whole unread count outside messages. */
  unread: number;
  next_before: number | null;
}

/** POST /v1/me/activity/read `{through}` answers the unread count left. */
export interface ActivityUnread {
  unread: number;
}

/** The character an application thread is about. */
export interface InboxCharacter {
  name: string;
  /** A class slug or name. */
  class: string | null;
  spec: string | null;
  level: number | null;
  /** The role group, `healer`, `tank`, `melee`, `ranged`. */
  group: string | null;
  item_level: number | null;
}

/** The guild a thread is with. */
export interface InboxGuild {
  id: number;
  name: string;
  crest_url: string | null;
  faction: 'alliance' | 'horde' | null;
  /** The guild page's path. */
  path: string;
}

export type ThreadStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';
export type ThreadSide = 'officer' | 'applicant';

/** One conversation of GET /v1/me/inbox. */
export interface InboxThread {
  /** The thread's id: its application's id (an invite's own id for `invite`). */
  id: number;
  /** `application` (a thread under an application) or `invite` (lfg.invite: an invite to apply). */
  kind: 'application' | 'invite';
  /** Which side of the thread the viewer is on. */
  viewer_side: ThreadSide;
  /** The applying character (the other side for an officer, the viewer's own for an applicant);
   *  null on an invite. */
  character: InboxCharacter | null;
  guild: InboxGuild;
  /** The application's status; null on an invite. */
  status: ThreadStatus | null;
  last_message: { text: string; author_side: ThreadSide; at: string } | null;
  /** The thread's newest activity, RFC 3339. */
  at: string;
  unread: number;
  /** The web page the row opens: the guild's Applications page with `?app={id}`, the
   *  application's own card, or the guild's recruit page for an invite. */
  web_link: string;
}

/** GET /v1/me/inbox */
export interface InboxPage {
  threads: readonly InboxThread[];
  /** The sum of the threads' unread counts. */
  unread: number;
}

/** POST /v1/me/inbox/{thread}/read answers the messages unread count left. */
export interface InboxUnread {
  unread: number;
}

/** One row of GET /v1/guilds/search (spec 9.6): the typeahead's Guilds group. */
export interface GuildSearchHit {
  name: string;
  region: string;
  ruleset: string;
  /** The guild page's site path. */
  path: string;
  crest_url: string | null;
  faction: 'alliance' | 'horde' | null;
  members: number | null;
  /** 0 to 3. */
  support_level: number;
}
