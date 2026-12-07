// web/src/lib/topbar/api.ts
// The top bar's reads and writes (spec 2026-12-07-top-bar.md section 9): the unread counts and next
// raid, the Activity inbox and its read mark, the message threads and a thread's read mark. Every
// answer is normalised at this edge, so a field the API leaves out reads as zero or null and the
// panels never draw `undefined`. The shapes live in ./api-types.ts.
import { requestEnvelope } from '../account/api';
import { API_BASE_URL } from '../planner/config';
import {
  ACTIVITY_GROUPS,
  COUNTED_GROUPS,
  type ActivityGroup,
  type ActivityPage,
  type ActivityRow,
  type CountedGroup,
  type GuildSearchHit,
  type InboxPage,
  type InboxThread,
  type NextRaidSummary,
  type UnreadSummary,
} from './api-types';

/** Rows asked for per page of the bell; "Show older" past it (spec 5.1). */
export const ACTIVITY_PAGE_SIZE = 30;

const count = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

function nextRaidOf(value: unknown): NextRaidSummary | null {
  if (!isRecord(value) || typeof value.starts_at !== 'string' || typeof value.zone !== 'string') return null;
  return value as unknown as NextRaidSummary;
}

/** The unread read's answer with every count present and never negative. */
export function normaliseUnread(value: unknown): UnreadSummary {
  const raw = isRecord(value) ? value : {};
  const groups = isRecord(raw.by_group) ? raw.by_group : {};
  const byGroup = Object.fromEntries(COUNTED_GROUPS.map((group) => [group, count(groups[group])])) as Record<
    CountedGroup,
    number
  >;
  return {
    notifications: count(raw.notifications),
    messages: count(raw.messages),
    by_group: byGroup,
    next_raid: nextRaidOf(raw.next_raid),
  };
}

const groupOf = (value: unknown): ActivityGroup =>
  ACTIVITY_GROUPS.includes(value as ActivityGroup) ? (value as ActivityGroup) : 'account';

/** A row the web can open: a `web_link` that is a site path. The rest are left out (spec 9.2). */
function activityRowOf(value: unknown): ActivityRow | null {
  if (!isRecord(value) || typeof value.id !== 'number' || typeof value.title !== 'string') return null;
  const link = typeof value.web_link === 'string' ? value.web_link : '';
  if (!link.startsWith('/')) return null;
  return {
    ...(value as unknown as ActivityRow),
    group: groupOf(value.group),
    body: typeof value.body === 'string' ? value.body : '',
    web_link: link,
    read: value.read === true,
  };
}

export function normaliseActivity(value: unknown): ActivityPage {
  const raw = isRecord(value) ? value : {};
  const rows = Array.isArray(raw.rows) ? raw.rows : [];
  return {
    rows: rows.map(activityRowOf).filter((row): row is ActivityRow => row !== null),
    unread: count(raw.unread),
    next_before: typeof raw.next_before === 'number' ? raw.next_before : null,
  };
}

function threadOf(value: unknown): InboxThread | null {
  if (!isRecord(value) || typeof value.id !== 'number' || !isRecord(value.guild)) return null;
  const link = typeof value.web_link === 'string' ? value.web_link : '';
  if (!link.startsWith('/')) return null;
  return { ...(value as unknown as InboxThread), unread: count(value.unread), web_link: link };
}

export function normaliseInbox(value: unknown): InboxPage {
  const raw = isRecord(value) ? value : {};
  const threads = Array.isArray(raw.threads) ? raw.threads : [];
  return {
    threads: threads.map(threadOf).filter((thread): thread is InboxThread => thread !== null),
    unread: count(raw.unread),
  };
}

async function read(
  path: string,
  apiBase: string,
  init: { method?: string; body?: unknown } = {},
): Promise<unknown> {
  const { data } = await requestEnvelope<unknown>(path, apiBase, init);
  return data;
}

/** A guild search row the typeahead can draw: name and path are needed, the rest default. */
function guildHitOf(value: unknown): GuildSearchHit | null {
  if (!isRecord(value) || typeof value.name !== 'string' || typeof value.path !== 'string') return null;
  if (!value.path.startsWith('/guild/')) return null;
  const faction = value.faction === 'alliance' || value.faction === 'horde' ? value.faction : null;
  return {
    name: value.name,
    region: typeof value.region === 'string' ? value.region : '',
    ruleset: typeof value.ruleset === 'string' ? value.ruleset : '',
    path: value.path,
    crest_url: typeof value.crest_url === 'string' ? value.crest_url : null,
    faction,
    members: typeof value.members === 'number' ? value.members : null,
    support_level: count(value.support_level),
  };
}

export function normaliseGuildHits(value: unknown): GuildSearchHit[] {
  const rows = isRecord(value) && Array.isArray(value.rows) ? value.rows : [];
  return rows.map(guildHitOf).filter((hit): hit is GuildSearchHit => hit !== null);
}

/** The guild search's shortest query (the API answers 400 under it). */
export const GUILD_SEARCH_MIN = 3;

/** GET /v1/guilds/search?q= (contains, at most 5 rows); [] under three letters. */
export async function searchGuildHits(
  text: string,
  signal: AbortSignal,
  apiBase: string = API_BASE_URL,
): Promise<GuildSearchHit[]> {
  if (text.trim().length < GUILD_SEARCH_MIN) return [];
  const params = new URLSearchParams({ q: text.trim() });
  const { data } = await requestEnvelope<unknown>(`/v1/guilds/search?${params.toString()}`, apiBase, {
    credentials: 'omit',
    signal,
  });
  return normaliseGuildHits(data);
}

/** GET /v1/me/unread. */
export async function fetchUnread(apiBase: string = API_BASE_URL): Promise<UnreadSummary> {
  return normaliseUnread(await read('/v1/me/unread', apiBase));
}

/** GET /v1/me/activity, All (the bell filters its pages itself), from `before` when given. */
export async function fetchActivity(
  before: number | null,
  apiBase: string = API_BASE_URL,
): Promise<ActivityPage> {
  const params = new URLSearchParams({ limit: String(ACTIVITY_PAGE_SIZE) });
  if (before !== null) params.set('before', String(before));
  return normaliseActivity(await read(`/v1/me/activity?${params.toString()}`, apiBase));
}

/** POST /v1/me/activity/read: every row at or below `through` is read. Answers the unread left. */
export async function markActivityRead(through: number, apiBase: string = API_BASE_URL): Promise<number> {
  const data = await read('/v1/me/activity/read', apiBase, { method: 'POST', body: { through } });
  return count(isRecord(data) ? data.unread : 0);
}

/** GET /v1/me/inbox. */
export async function fetchInbox(apiBase: string = API_BASE_URL): Promise<InboxPage> {
  return normaliseInbox(await read('/v1/me/inbox', apiBase));
}

/** POST /v1/me/inbox/{thread}/read. Answers the messages unread count left. */
export async function markThreadRead(thread: number, apiBase: string = API_BASE_URL): Promise<number> {
  const data = await read(`/v1/me/inbox/${thread}/read`, apiBase, { method: 'POST' });
  return count(isRecord(data) ? data.unread : 0);
}
