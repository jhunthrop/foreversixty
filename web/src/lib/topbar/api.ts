// web/src/lib/topbar/api.ts
// The top bar's reads and writes (spec 2026-12-07-top-bar.md section 9, api/openapi.yaml): the
// unread counts and next raid, the Activity inbox and its read mark, the message threads and a
// thread's read mark, the guild search. Every answer is normalised at this edge, so a field the API
// leaves out reads as zero or null and the panels never draw `undefined`; an Activity row's data
// strings become numbers here. The shapes live in ./api-types.ts.
import { requestEnvelope } from '../account/api';
import { API_BASE_URL } from '../planner/config';
import { TOPBAR_REQUEST_TIMEOUT_MS } from './limits';
import {
  ACTIVITY_GROUPS,
  UNREAD_GROUPS,
  type ActivityData,
  type ActivityGroup,
  type ActivityPage,
  type ActivityRow,
  type GuildSearchHit,
  type InboxGuild,
  type InboxPage,
  type InboxThread,
  type NextRaidSummary,
  type UnreadGroup,
  type UnreadQuery,
  type UnreadSummary,
} from './api-types';

/** Rows asked for per page of the bell; "Show older" past it (spec 5.1). */
export const ACTIVITY_PAGE_SIZE = 30;

const count = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

function nextRaidOf(value: unknown): NextRaidSummary | null {
  if (!isRecord(value) || typeof value.starts_at !== 'string' || typeof value.path !== 'string') return null;
  const raid = value as unknown as NextRaidSummary;
  return { ...raid, zone: text(value.zone), zone_name: text(value.zone_name) || text(value.title) };
}

/** The unread read's answer with every count present and never negative. */
export function normaliseUnread(value: unknown): UnreadSummary {
  const raw = isRecord(value) ? value : {};
  const groups = isRecord(raw.by_group) ? raw.by_group : {};
  const byGroup = Object.fromEntries(UNREAD_GROUPS.map((group) => [group, count(groups[group])])) as Record<
    UnreadGroup,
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

/** A whole positive id from the API's string (or number); undefined otherwise. */
function idOf(value: unknown): number | undefined {
  const n = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
  return typeof n === 'number' && Number.isInteger(n) && n > 0 ? n : undefined;
}

/** ActivityRow.data's strings, the ids as numbers; a fact that does not parse is left out. */
export function activityDataOf(value: unknown): ActivityData {
  if (!isRecord(value)) return {};
  const starts = text(value.starts_at);
  const facts: ActivityData = {
    guild_id: idOf(value.guild_id),
    raid_id: idOf(value.raid_id),
    application_id: idOf(value.application_id),
    starts_at: starts !== '' && !Number.isNaN(Date.parse(starts)) ? starts : undefined,
    class: text(value.class) || undefined,
  };
  return Object.fromEntries(Object.entries(facts).filter(([, fact]) => fact !== undefined)) as ActivityData;
}

/** A row the web can open: a `web_link` that is a site path (null or none is left out, spec 9.2). */
function activityRowOf(value: unknown): ActivityRow | null {
  if (!isRecord(value) || typeof value.id !== 'number' || typeof value.title !== 'string') return null;
  const link = text(value.web_link);
  if (!link.startsWith('/')) return null;
  return {
    ...(value as unknown as ActivityRow),
    group: groupOf(value.group),
    body: text(value.body),
    link: text(value.link),
    web_link: link,
    read: value.read === true,
    data: activityDataOf(value.data),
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

function guildOf(value: unknown): InboxGuild | null {
  if (!isRecord(value) || typeof value.id !== 'number' || typeof value.name !== 'string') return null;
  return {
    id: value.id,
    name: value.name,
    crest_url: typeof value.crest_url === 'string' ? value.crest_url : null,
    faction: value.faction === 'alliance' || value.faction === 'horde' ? value.faction : null,
    path: text(value.path),
  };
}

function threadOf(value: unknown): InboxThread | null {
  if (!isRecord(value) || typeof value.thread !== 'string' || value.thread === '') return null;
  const guild = guildOf(value.guild);
  const link = text(value.web_link);
  if (guild === null || !link.startsWith('/')) return null;
  return { ...(value as unknown as InboxThread), guild, unread: count(value.unread), web_link: link };
}

export function normaliseInbox(value: unknown): InboxPage {
  const raw = isRecord(value) ? value : {};
  const rows = Array.isArray(raw.rows) ? raw.rows : [];
  const officerGuilds = Array.isArray(raw.officer_guilds) ? raw.officer_guilds : [];
  return {
    rows: rows.map(threadOf).filter((thread): thread is InboxThread => thread !== null),
    unread: count(raw.unread),
    officer_guilds: officerGuilds.map(guildOf).filter((guild): guild is InboxGuild => guild !== null),
  };
}

async function read(
  path: string,
  apiBase: string,
  init: { method?: string; body?: unknown } = {},
): Promise<unknown> {
  const { data } = await requestEnvelope<unknown>(path, apiBase, {
    ...init,
    signal: AbortSignal.timeout(TOPBAR_REQUEST_TIMEOUT_MS),
  });
  return data;
}

/** A guild search row the typeahead can draw: name and path are needed, the rest default. */
function guildHitOf(value: unknown): GuildSearchHit | null {
  if (!isRecord(value) || typeof value.name !== 'string' || typeof value.path !== 'string') return null;
  if (!value.path.startsWith('/guild/')) return null;
  const faction = value.faction === 'alliance' || value.faction === 'horde' ? value.faction : null;
  return {
    name: value.name,
    region: text(value.region),
    ruleset: text(value.ruleset),
    path: value.path,
    crest_url: typeof value.crest_url === 'string' ? value.crest_url : null,
    faction,
    members: count(value.members),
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
  query: string,
  signal: AbortSignal,
  apiBase: string = API_BASE_URL,
): Promise<GuildSearchHit[]> {
  if (query.trim().length < GUILD_SEARCH_MIN) return [];
  const params = new URLSearchParams({ q: query.trim() });
  const { data } = await requestEnvelope<unknown>(`/v1/guilds/search?${params.toString()}`, apiBase, {
    credentials: 'omit',
    signal,
  });
  return normaliseGuildHits(data);
}

/** The unread read's path: `guild_id` narrows the next raid, `character_key` names whose answer. */
export function unreadPath(query: UnreadQuery = {}): string {
  const params = new URLSearchParams();
  if (query.guildId != null) params.set('guild_id', String(query.guildId));
  if (query.characterKey != null && query.characterKey !== '')
    params.set('character_key', query.characterKey);
  const search = params.toString();
  return search === '' ? '/v1/me/unread' : `/v1/me/unread?${search}`;
}

/** GET /v1/me/unread. */
export async function fetchUnread(
  query: UnreadQuery = {},
  apiBase: string = API_BASE_URL,
): Promise<UnreadSummary> {
  return normaliseUnread(await read(unreadPath(query), apiBase));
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

/** POST /v1/me/inbox/{thread}/read, `thread` the row's own (`application-12`). Answers the
 *  messages count left. */
export async function markThreadRead(thread: string, apiBase: string = API_BASE_URL): Promise<number> {
  const data = await read(`/v1/me/inbox/${encodeURIComponent(thread)}/read`, apiBase, { method: 'POST' });
  return count(isRecord(data) ? data.unread : 0);
}
