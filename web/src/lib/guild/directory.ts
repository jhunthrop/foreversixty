// web/src/lib/guild/directory.ts
// Recruiting guilds (plan 2026-12-06-recruiting-guilds, task 3): the directory's filter state in
// the URL, its reads of GET /v1/guilds/recruiting (directory mode) and GET /v1/guilds/featured,
// and the one table of recruiting labels the directory and the officers' editor share. The
// values mirror the API's (api/internal/guilds/recruit_details.go). The viewer's time zone rides
// every read as `tz`, so raid days and hours come back in the viewer's own clock.
import type { PanelFrame } from '../ui/primitives';
import type { BoostLevel } from '../ui/assets';
import { API_BASE_URL } from '../planner/config';
import { isRegion, isRuleset } from '../characters';
import { viewerLocale, viewerZone, wallClockRange, wallClock } from '../dates';
import { classDisplayName } from '../sim/spec-label';
import { call } from './api';
import type { RecruitWanted } from './recruit-api';

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

/** Play styles. The stored `hardcore` reads "Progression raiding" so it never reads as the
 *  Hardcore ruleset; the value stays for the rows and links that already carry it. */
export const PLAY_STYLES = [
  { value: 'casual', label: 'Casual' },
  { value: 'semi_hardcore', label: 'Semi-hardcore' },
  { value: 'hardcore', label: 'Progression raiding' },
] as const satisfies readonly Option[];

export const LOOT_RULES = [
  { value: 'loot_council', label: 'Loot council' },
  { value: 'dkp', label: 'DKP' },
  { value: 'epgp', label: 'EPGP' },
  { value: 'soft_reserve', label: 'Soft reserve' },
  { value: 'master_loot', label: 'Master loot' },
] as const satisfies readonly Option[];

export type PlayStyle = (typeof PLAY_STYLES)[number]['value'];
export type LootRule = (typeof LOOT_RULES)[number]['value'];

/** The languages the editor and the filter offer, ISO 639-1. */
export const LANGUAGES = ['en', 'de', 'fr', 'es', 'pt', 'it', 'pl', 'ru', 'ko', 'zh'] as const;

export const ROLES = [
  { value: 'tank', label: 'Tank' },
  { value: 'healer', label: 'Healer' },
  { value: 'damage', label: 'Damage' },
] as const satisfies readonly Option[];

/** Day numbers as the API counts them (0 = Sunday), in the order a week reads (Monday first). */
export const WEEK = [1, 2, 3, 4, 5, 6, 0] as const;
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const DAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

/** Every half hour of a day as a select's options (values "00:00" to "23:30"), for raid and play
 *  hours, labelled in the viewer's hour cycle ("7:30 pm" or "19:30"). */
export const HALF_HOURS: Option[] = Array.from({ length: 48 }, (_, i) => {
  const clock = `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'}`;
  return { value: clock, label: wallClock(clock) };
});

export function dayShort(day: number): string {
  return DAY_SHORT[day] ?? '';
}

export function dayLetter(day: number): string {
  return DAY_LETTER[day] ?? '';
}

export function playStyleLabel(value: string | null): string | null {
  return PLAY_STYLES.find((o) => o.value === value)?.label ?? null;
}

export function lootLabel(value: string | null): string | null {
  return LOOT_RULES.find((o) => o.value === value)?.label ?? null;
}

/** The language in its own words ("Deutsch"), the code itself when the browser cannot name it. */
export function languageName(code: string): string {
  try {
    const name = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code;
    return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
  } catch {
    return code;
  }
}

export interface RecruitSlot {
  /** 0 = Sunday. */
  day: number;
  /** "HH:MM"; an end before the start runs past midnight. */
  start: string;
  end: string;
}

export interface DirectoryGuild {
  guild_id: number;
  name: string;
  faction: string;
  /** The officers' raid nights in words, else the planned raids'; "" with neither. */
  schedule: string;
  needs: string;
  crest_url: string | null;
  region: string;
  ruleset: string;
  level: number;
  supporters: number;
  play_style: string | null;
  loot: string | null;
  language: string;
  /** The weekly schedule in the viewer's zone. */
  schedule_local: RecruitSlot[];
  schedule_matched: boolean;
  pitch: string;
  wanted: RecruitWanted[];
  members: number;
  path: string;
  /** Set from level I only (the header image perk). */
  header_url: string | null;
  updated_at: string | null;
  /** The usual reply time in hours (lib/guild/reply-speed.ts); null under three answers. */
  reply_hours: number | null;
  /** The tier's progress from public reports, as the link preview counts it. */
  bosses_down: number;
  bosses_total: number;
}

/** The Featured row (up to 3) is left out of the ranked `guilds` on every page; `total` counts
 *  every match once, so the count line matches the cards. */
export interface Directory {
  guilds: DirectoryGuild[];
  featured: DirectoryGuild[];
  total: number;
  page: number;
}

export interface DirectoryFilters {
  region: string;
  ruleset: string;
  faction: string;
  /** API day numbers. */
  days: number[];
  role: string;
  class: string;
  playStyle: string;
  loot: string;
  language: string;
  page: number;
}

export const EMPTY_FILTERS: DirectoryFilters = {
  region: '',
  ruleset: '',
  faction: '',
  days: [],
  role: '',
  class: '',
  playStyle: '',
  loot: '',
  language: '',
  page: 1,
};

/** The URL names of the filters; the same names the API reads. */
const KEYS = {
  region: 'region',
  ruleset: 'ruleset',
  faction: 'faction',
  role: 'role',
  class: 'class',
  playStyle: 'play_style',
  loot: 'loot',
  language: 'language',
} as const satisfies Partial<Record<keyof DirectoryFilters, string>>;

type TextKey = keyof typeof KEYS;

function allowed(key: TextKey, value: string): boolean {
  switch (key) {
    case 'region':
      return isRegion(value);
    case 'ruleset':
      return isRuleset(value);
    case 'faction':
      return value === 'alliance' || value === 'horde';
    case 'role':
      return ROLES.some((o) => o.value === value);
    case 'playStyle':
      return PLAY_STYLES.some((o) => o.value === value);
    case 'loot':
      return LOOT_RULES.some((o) => o.value === value);
    case 'language':
      return /^[a-z]{2}$/.test(value);
    case 'class':
      return /^[a-z]+$/.test(value);
  }
}

/** The filters a page URL's query holds; anything unknown is dropped, never sent on. */
export function filtersFromSearch(search: string): DirectoryFilters {
  const p = new URLSearchParams(search);
  const out: DirectoryFilters = { ...EMPTY_FILTERS, days: [] };
  for (const key of Object.keys(KEYS) as TextKey[]) {
    const value = (p.get(KEYS[key]) ?? '').toLowerCase();
    if (value !== '' && allowed(key, value)) out[key] = value;
  }
  out.days = (p.get('days') ?? '')
    .split(',')
    .filter((d) => /^[0-6]$/.test(d))
    .map(Number)
    .filter((d, i, all) => all.indexOf(d) === i)
    .sort((a, b) => a - b);
  const page = Number(p.get('page'));
  out.page = Number.isInteger(page) && page > 1 ? page : 1;
  return out;
}

/** The filters as a page URL's query: only what differs from the empty filters. */
export function filtersToSearch(filters: DirectoryFilters): string {
  const p = new URLSearchParams();
  for (const key of Object.keys(KEYS) as TextKey[]) {
    if (filters[key] !== '') p.set(KEYS[key], filters[key]);
  }
  if (filters.days.length > 0) p.set('days', [...filters.days].sort((a, b) => a - b).join(','));
  if (filters.page > 1) p.set('page', String(filters.page));
  return p.toString();
}

/** The API query: the filters, the page (which also asks for the directory shape) and the zone. */
export function directoryQuery(filters: DirectoryFilters, tz: string, limit = DIRECTORY_PAGE): string {
  const p = new URLSearchParams(filtersToSearch(filters));
  p.set('page', String(filters.page));
  p.set('limit', String(limit));
  p.set('tz', tz);
  return p.toString();
}

/** Whether any filter narrows the list (the empty state offers to clear them). */
export function hasFilters(filters: DirectoryFilters): boolean {
  return filtersToSearch({ ...filters, page: 1 }) !== '';
}

export const DIRECTORY_PAGE = 24;
export const HOME_FEATURED = 3;

export function fetchDirectory(
  filters: DirectoryFilters,
  tz: string = viewerZone(),
  apiBase: string = API_BASE_URL,
): Promise<Directory> {
  return call<Directory>(`/v1/guilds/recruiting?${directoryQuery(filters, tz)}`, apiBase);
}

export async function fetchFeatured(
  tz: string = viewerZone(),
  apiBase: string = API_BASE_URL,
): Promise<DirectoryGuild[]> {
  const p = new URLSearchParams({ n: String(HOME_FEATURED), tz });
  const data = await call<{ guilds: DirectoryGuild[] }>(`/v1/guilds/featured?${p.toString()}`, apiBase);
  return data.guilds;
}

/** A level's badge, none below level I. */
export function badgeLevel(level: number): BoostLevel | null {
  return level === 1 || level === 2 || level === 3 ? level : null;
}

/** The card's panel: framed at level II, the lead frame at III. */
export function cardFrame(level: number): PanelFrame {
  if (level >= 3) return 'lead';
  return level === 2 ? 'framed' : 'plain';
}

export function supportedBy(count: number): string {
  return `Supported by ${count} ${count === 1 ? 'member' : 'members'}`;
}

/** "Tue, Thu and Sun". */
function dayList(days: readonly string[]): string {
  return days.length > 1 ? `${days.slice(0, -1).join(', ')} and ${days.at(-1)}` : (days[0] ?? '');
}

/**
 * The viewer-zone schedule in the viewer's own clock (the shared `wallClockRange`), read Monday
 * first: "Wed, Thu and Sun, 8 to 11 pm your time" when every night keeps the same hours, else each
 * night with its own ("Tue 8 to 11 pm, Sun 7 to 10 pm your time"); "" without a schedule. Looking
 * for guild reads it for a player's nights too.
 */
export function scheduleLine(slots: readonly RecruitSlot[], locale: string = viewerLocale()): string {
  if (slots.length === 0) return '';
  const weekIndex = (day: number): number => (day + 6) % 7;
  const ordered = [...slots].sort((a, b) => weekIndex(a.day) - weekIndex(b.day));
  const hours = (s: RecruitSlot): string => wallClockRange(s.start, s.end, locale);
  const first = hours(ordered[0]);
  if (ordered.every((s) => hours(s) === first)) {
    const days = ordered.map((s) => dayShort(s.day)).filter((d, i, all) => all.indexOf(d) === i);
    return `${dayList(days)}, ${first} your time`;
  }
  return `${ordered.map((s) => `${dayShort(s.day)} ${hours(s)}`).join(', ')} your time`;
}

/** One wanted line as the card's chip: "Holy Priest", or the class alone when any spec will do. */
export interface WantedChip {
  key: string;
  cls: string;
  label: string;
  /** The officers' note, shown on hover; "" without one. */
  note: string;
}

export function wantedChips(wanted: readonly RecruitWanted[]): WantedChip[] {
  return wanted.map((w) => ({
    key: `${w.class}/${w.spec ?? ''}`,
    cls: w.class,
    label: w.spec_name ?? classDisplayName(w.class),
    note: w.note,
  }));
}

/** "3/10 bosses down"; "" before the first kill or without a tier. */
export function progressLine(down: number, total: number): string {
  return down > 0 && total > 0 ? `${down}/${total} bosses down` : '';
}

/** The words after the count: "guilds recruiting, best fit first", or with any filter set
 *  "guilds fit your filters, best fit first". */
export function countWords(total: number, filtered: boolean): string {
  const noun = total === 1 ? 'guild' : 'guilds';
  return filtered
    ? `${noun} ${total === 1 ? 'fits' : 'fit'} your filters, best fit first`
    : `${noun} recruiting, best fit first`;
}

/** How many ranked pages the directory has: the Featured guilds sit outside the pages. */
export function directoryPages(
  result: Pick<Directory, 'total' | 'featured'>,
  perPage = DIRECTORY_PAGE,
): number {
  return Math.max(1, Math.ceil((result.total - result.featured.length) / perPage));
}

/** How many filters are set, for the phone's "Filters · n" button. */
export function filterCount(filters: DirectoryFilters): number {
  const text = (Object.keys(KEYS) as TextKey[]).filter((key) => filters[key] !== '').length;
  return text + (filters.days.length > 0 ? 1 : 0);
}

/**
 * The filters a page opens with: the URL's own when it holds any, else the class of the viewer's
 * current character (the header's pointer), so the header's "Guilds that need your class" holds
 * from the first paint; it shows as a set filter and clears like any other. No character: none.
 */
export function defaultFilters(fromUrl: DirectoryFilters, classSlug: string | null): DirectoryFilters {
  if (hasFilters(fromUrl) || classSlug === null || !allowed('class', classSlug)) return fromUrl;
  return { ...fromUrl, class: classSlug };
}
