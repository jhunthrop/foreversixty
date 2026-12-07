// web/src/lib/lfg.ts
// Looking for guild (plan 2026-12-06-looking-for-guild, task 2): the players' directory over
// GET /v1/lfg, the owner's listing editor over /v1/characters/{key}/lfg and GET /v1/me/lfg, and
// an officer's invite to apply. The directory's filters are the Recruiting guilds filters (one
// URL shape, lib/guild/directory.ts) without loot rules; the viewer's zone rides every read, so
// availability comes back in the viewer's own clock. Values mirror api/internal/lfg.
import { rulesetLabel } from './characters';
import { API_BASE_URL } from './planner/config';
import { clock, viewerZone } from './dates';
import { call } from './guild/api';
import { outputFigure, outputUnit } from './guild/output-figure';
import type { ApplicantBestParse } from './guild/recruit-api';
import { reportHref } from './rankings/rank-row-view';
import { withRetry } from './ui/copy';
import {
  DIRECTORY_PAGE,
  WEEK,
  dayShort,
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
  /** The character's best boss kill in any public report; null when none. */
  best_parse: ApplicantBestParse | null;
}

export interface InviteGuild {
  guild_id: number;
  name: string;
  region: string;
  ruleset: string;
  /** Null when the guild's faction is unknown; it then never refuses a character. */
  faction: 'alliance' | 'horde' | null;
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

/** How long a save or a "keep listed" keeps a listing up (the API's). */
export const LISTING_DAYS = 30;

/** Whether any of the account's listings is still up at `now`. */
export function hasLiveListing(listings: readonly LfgListing[], now: Date = new Date()): boolean {
  return listings.some((l) => new Date(l.expires_at).getTime() > now.getTime());
}

/** The filters in use, the day set counting once: the phone's "Filters · 3". Loot is not an LFG filter. */
export function filterCount(filters: DirectoryFilters): number {
  const fields = [
    filters.region,
    filters.ruleset,
    filters.faction,
    filters.role,
    filters.class,
    filters.playStyle,
    filters.language,
  ];
  return fields.filter((v) => v !== '').length + (filters.days.length > 0 ? 1 : 0);
}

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

/** A guild's invites per UTC day and its wait before inviting the same player again (the API's). */
export const INVITES_PER_DAY = 20;
export const INVITE_REPEAT_DAYS = 30;

/** What an invite's refusal says, by the API's code, and whether the player stands invited. */
export type InviteMismatch = 'region' | 'ruleset' | 'faction';

/**
 * The first realm fact the character does not share with the guild, the API's invite_mismatch
 * rule: region, then ruleset, then faction (an unknown faction on either side never refuses).
 */
export function inviteMismatch(guild: InviteGuild, character: LfgCharacter): InviteMismatch | null {
  if (guild.region !== character.region) return 'region';
  if (guild.ruleset !== character.ruleset) return 'ruleset';
  if (guild.faction !== null && character.faction !== null && guild.faction !== character.faction) {
    return 'faction';
  }
  return null;
}

/** The guilds of the officer's that this character could join, the ones an invite can come from. */
export function invitableFrom(guilds: readonly InviteGuild[], character: LfgCharacter): InviteGuild[] {
  return guilds.filter((g) => inviteMismatch(g, character) === null);
}

const FACTION_NAMES = { alliance: 'Alliance', horde: 'Horde' } as const;

/** Why the character could never join the guild: "Solenne is Alliance; your guild is Horde." */
export function mismatchLine(guild: InviteGuild, character: LfgCharacter): string | null {
  const who = character.name;
  switch (inviteMismatch(guild, character)) {
    case 'region':
      return `${who} plays in ${character.region.toUpperCase()}; your guild is in ${guild.region.toUpperCase()}.`;
    case 'ruleset':
      return `${who} plays ${rulesetLabel(character.ruleset)}; your guild plays ${rulesetLabel(guild.ruleset)}.`;
    case 'faction':
      return character.faction === null || guild.faction === null
        ? null
        : `${who} is ${FACTION_NAMES[character.faction]}; your guild is ${FACTION_NAMES[guild.faction]}.`;
    default:
      return null;
  }
}

/** The invite's answer line; `about` words invite_mismatch with the character and the guild. */
export function inviteRefusal(
  code: string,
  about?: { guild: InviteGuild; character: LfgCharacter },
): { line: string; invited: boolean } {
  switch (code) {
    case 'invite_mismatch':
      return {
        line: (about && mismatchLine(about.guild, about.character)) ?? 'They could never join your guild.',
        invited: false,
      };
    case 'already_invited':
      return {
        line: `Already invited. Your guild can invite them again ${INVITE_REPEAT_DAYS} days after the last one.`,
        invited: true,
      };
    case 'invite_budget':
      return {
        line: `Your guild has sent all ${INVITES_PER_DAY} of today's invites. More tomorrow.`,
        invited: false,
      };
    case 'not_found':
      return { line: 'They are no longer looking.', invited: false };
    case 'forbidden':
      return { line: 'Only officers of a recruiting guild can invite.', invited: false };
    default:
      return { line: withRetry('Could not send the invite.'), invited: false };
  }
}

/** A "19:30" wall-clock time in the viewer's hour cycle: "7:30 pm", or "19:30" on a 24-hour clock. */
export function wallClock(hhmm: string, locale?: string): string {
  const [hours, minutes] = hhmm.split(':').map(Number);
  return clock(new Date(Date.UTC(2000, 0, 1, hours, minutes)), 'UTC', { locale });
}

/** One range in the viewer's clock: "7:30 to 11 pm" (the half of the day once when both share it),
 *  "11 am to 2 pm", "19:30 to 23:00". */
function hoursRange(start: string, end: string, locale?: string): string {
  const from = wallClock(start, locale);
  const to = wallClock(end, locale);
  const [fromTime, fromHalf] = from.split(' ');
  return fromHalf !== undefined && to.endsWith(` ${fromHalf}`) ? `${fromTime} to ${to}` : `${from} to ${to}`;
}

/** The hours beside the week strip, one range per distinct pair of times. */
export function nightsHours(slots: readonly RecruitSlot[], locale?: string): string {
  const pairs = new Map(slots.map((s) => [`${s.start}-${s.end}`, s]));
  return [...pairs.values()].map((s) => hoursRange(s.start, s.end, locale)).join(', ');
}

/** The week strip's spoken label: "Can raid Tue, Thu and Sun, 7:30 to 11 pm", Monday first. */
export function nightsLabel(slots: readonly RecruitSlot[], locale?: string): string {
  if (slots.length === 0) return 'No raid days set';
  const lit = new Set(slots.map((s) => s.day));
  const days = WEEK.filter((d) => lit.has(d)).map(dayShort);
  const list = days.length > 1 ? `${days.slice(0, -1).join(', ')} and ${days.at(-1)}` : days[0];
  return `Can raid ${list}, ${nightsHours(slots, locale)}`;
}

/** The card's best parse: the percentile (null when unranked), the boss, "465 HPS" and its fight. */
export interface ParseLine {
  percentile: number | null;
  encounter: string;
  figure: string;
  href: string;
}

export function parseLine(parse: ApplicantBestParse | null): ParseLine | null {
  if (parse === null) return null;
  return {
    percentile: parse.percentile,
    encounter: parse.encounter,
    figure: `${outputFigure(parse.value)} ${outputUnit(parse.metric)}`,
    href: reportHref({ report_id: parse.report_id, fight_index: parse.fight_index }),
  };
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
