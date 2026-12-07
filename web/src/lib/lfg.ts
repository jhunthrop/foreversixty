// web/src/lib/lfg.ts
// Looking for guild (plan 2026-12-06-looking-for-guild, task 2): the players' directory over
// GET /v1/lfg, the owner's listing editor over /v1/characters/{key}/lfg and GET /v1/me/lfg, and
// an officer's invite to apply. The directory's filters are the Recruiting guilds filters (one
// URL shape, lib/guild/directory.ts) without loot rules; the viewer's zone rides every read, so
// availability comes back in the viewer's own clock. Values mirror api/internal/lfg.
import { API_BASE_URL } from './planner/config';
import { viewerZone } from './dates';
import { call } from './guild/api';
import { withRetry } from './ui/copy';
import {
  DIRECTORY_PAGE,
  directoryQuery,
  type DirectoryFilters,
  type PlayStyle,
  type RecruitSlot,
} from './guild/directory';

export type LfgRole = 'tank' | 'healer' | 'damage';

/** The listing's note limit, the API's. */
export const NOTE_MAX = 300;

export interface LfgCharacter {
  key: string;
  name: string;
  class: string;
  spec: string | null;
  level: number | null;
  faction: 'alliance' | 'horde' | null;
  region: string;
  ruleset: string;
  /** The character page, "/character/us/normal/solenne". */
  path: string;
  item_level: number | null;
}

export interface LfgPlayer {
  character: LfgCharacter;
  role: LfgRole;
  /** The player's week in the viewer's zone. */
  availability_local: RecruitSlot[];
  note: string;
  language: string;
  play_style: PlayStyle | null;
  updated_at: string;
}

export interface InviteGuild {
  guild_id: number;
  name: string;
}

export interface LfgPage {
  players: LfgPlayer[];
  total: number;
  page: number;
  /** The viewer's recruiting guilds as an officer; empty for everyone else. */
  invite_from: InviteGuild[];
}

export interface LfgListing {
  character_key: string;
  role: LfgRole;
  spec: string | null;
  availability: RecruitSlot[];
  timezone: string;
  note: string;
  language: string;
  play_style: PlayStyle | null;
  email_matches: boolean;
  updated_at: string;
  expires_at: string;
}

export type LfgInput = Omit<LfgListing, 'character_key' | 'updated_at' | 'expires_at'>;

export interface MyLfg {
  listings: LfgListing[];
  email_verified: boolean;
}

export const LFG_PAGE = DIRECTORY_PAGE;

export function fetchLfg(
  filters: DirectoryFilters,
  tz: string = viewerZone(),
  apiBase: string = API_BASE_URL,
): Promise<LfgPage> {
  return call<LfgPage>(`/v1/lfg?${directoryQuery({ ...filters, loot: '' }, tz, LFG_PAGE)}`, apiBase);
}

export function fetchMyLfg(apiBase: string = API_BASE_URL): Promise<MyLfg> {
  return call<MyLfg>('/v1/me/lfg', apiBase);
}

/** The character's listing route; the key is "region/ruleset/slug". */
export function listingPath(characterKey: string): string {
  return `/v1/characters/${characterKey.split('/').map(encodeURIComponent).join('/')}/lfg`;
}

export function putListing(
  characterKey: string,
  input: LfgInput,
  apiBase: string = API_BASE_URL,
): Promise<LfgListing> {
  return call<LfgListing>(listingPath(characterKey), apiBase, { method: 'PUT', body: input });
}

export function deleteListing(characterKey: string, apiBase: string = API_BASE_URL): Promise<unknown> {
  return call<unknown>(listingPath(characterKey), apiBase, { method: 'DELETE' }, true);
}

export function refreshListing(characterKey: string, apiBase: string = API_BASE_URL): Promise<LfgListing> {
  return call<LfgListing>(`${listingPath(characterKey)}/refresh`, apiBase, { method: 'POST' });
}

export function inviteToApply(
  guildId: number,
  characterKey: string,
  apiBase: string = API_BASE_URL,
): Promise<unknown> {
  return call<unknown>(`/v1/guilds/${guildId}/lfg-invites`, apiBase, {
    method: 'POST',
    body: { character_key: characterKey },
  });
}

/** What an invite's refusal says, by the API's code. */
export function inviteRefusal(code: string): string {
  switch (code) {
    case 'already_invited':
      return 'Your guild invited them in the last 30 days.';
    case 'invite_budget':
      return 'Your guild has sent its 20 invites for today.';
    case 'not_found':
      return 'They are no longer looking.';
    default:
      return withRetry('Could not send the invite.');
  }
}

export const ROLE_LABELS: Record<LfgRole, string> = { tank: 'Tank', healer: 'Healer', damage: 'Damage' };

/** The match emails switch: off and why without a verified email. */
export function emailSwitch(emailVerified: boolean): { disabled: boolean; why: string | null } {
  return emailVerified
    ? { disabled: false, why: null }
    : {
        disabled: true,
        why: 'Match emails need an email on your account. Sign in by email once to add one.',
      };
}

/** The editor's form: one start and end time over the chosen days, like the recruiting card. */
export interface ListingDraft {
  role: LfgRole;
  spec: string;
  days: number[];
  start: string;
  end: string;
  note: string;
  language: string;
  playStyle: PlayStyle | '';
  emailMatches: boolean;
}

export const DEFAULT_PLAY_HOURS = { start: '20:00', end: '23:00' } as const;

/** The form for a character, from its listing when it has one. */
export function draftOf(listing: LfgListing | null): ListingDraft {
  const slots = listing?.availability ?? [];
  return {
    role: listing?.role ?? 'damage',
    spec: listing?.spec ?? '',
    days: [...new Set(slots.map((s) => s.day))].sort((a, b) => a - b),
    start: slots[0]?.start ?? DEFAULT_PLAY_HOURS.start,
    end: slots[0]?.end ?? DEFAULT_PLAY_HOURS.end,
    note: listing?.note ?? '',
    language: listing?.language ?? 'en',
    playStyle: listing?.play_style ?? '',
    emailMatches: listing?.email_matches ?? false,
  };
}

/** The PUT body for the form, its availability in tz. */
export function inputOf(draft: ListingDraft, tz: string): LfgInput {
  return {
    role: draft.role,
    spec: draft.spec === '' ? null : draft.spec,
    availability: draft.days.map((day) => ({ day, start: draft.start, end: draft.end })),
    timezone: tz,
    note: draft.note.trim(),
    language: draft.language,
    play_style: draft.playStyle === '' ? null : draft.playStyle,
    email_matches: draft.emailMatches,
  };
}

/** "Active today", "Active yesterday", "Active 3 days ago" from the listing's last update. */
export function activeLine(updatedAt: string, now: Date = new Date()): string {
  const days = Math.floor((now.getTime() - new Date(updatedAt).getTime()) / 86_400_000);
  if (days <= 0) return 'Active today';
  return days === 1 ? 'Active yesterday' : `Active ${days} days ago`;
}
