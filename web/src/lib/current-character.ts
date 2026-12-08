// web/src/lib/current-character.ts
// The site's one "current character" pointer: written on every successful character load
// (sources.ts), read by CurrentCharacterChip.svelte and by a bare /sim or /planner load to
// restore it. A convenience, never the source of truth -- every read and write is wrapped in
// try/catch and this module never touches `window`/`localStorage` at import time, only
// inside the functions below, so importing it is safe during SSR/prerender (Global
// Constraint: "never read it during SSR/prerender").
import { CURRENT_CHARACTER_STORAGE_KEY } from './current-character-events';
import type { Faction } from './faction-mark';
import { SIM_TABS, tabHref, type SimTabEntry } from './sim/tabs';
import { defaultSimState, withSimState } from './sim/url';

/** The five kinds a pointer can come from. Defined once so `isCurrentCharacter` can check
 *  membership against the same list the exported union is derived from, rather than the
 *  two drifting apart. */
export const CURRENT_CHARACTER_SOURCES = ['addon', 'build', 'fight', 'armory', 'code'] as const;

export type CurrentCharacterSource = (typeof CURRENT_CHARACTER_SOURCES)[number];

export interface CurrentCharacter {
  source: CurrentCharacterSource;
  /** For 'addon' and 'code' the FS1 string itself; otherwise the existing ref format. */
  ref: string;
  /** What the chip shows: "Simfury · Fury Warrior". Derived once at load, never parsed back. */
  label: string;
  classSlug: string;
  /** The character's faction when its race is known, so a page can open on it before paint
   *  (the tier list's pre-paint script reads it). Absent on an older pointer or an unknown race. */
  faction?: Faction;
  savedAt: string; // ISO
}

export type SimTabId = SimTabEntry['id'];

const STORAGE_KEY = CURRENT_CHARACTER_STORAGE_KEY;
/** Characters of the serialised JSON (`string.length`, UTF-16 code units -- not a byte
 *  count). An FS1 export with a full bank is several KB; this stays well clear of it while
 *  refusing a pathological write (the spec's own cap). */
const MAX_STORED_LENGTH = 16_384;

function storageOf(storage: Storage | undefined): Storage | null {
  if (storage !== undefined) return storage;
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export {
  CURRENT_CHARACTER_CHANGED,
  announcePageLoadedCharacter,
  announceSessionHeal,
  onCurrentCharacterChange,
  onCurrentCharacterSwitch,
  readCurrentRaw,
  type CurrentCharacterChange,
  type CurrentCharacterSwitch,
} from './current-character-events';

/**
 * `<html data-pointer="1">` while a pointer is stored. Base.astro's inline pre-paint script
 * sets it from localStorage before first paint (it repeats STORAGE_KEY, since an inline
 * script cannot import), and global.css keys /setup's pointer and no-pointer hints off it.
 * Kept in step here whenever the pointer is written or cleared.
 */
export const POINTER_ATTRIBUTE = 'pointer';

/**
 * `<html data-pointer-class="warrior">` while a pointer with a class is stored. The same
 * pre-paint script sets it, and nav.css paints the matching crest as the character
 * selector's first frame before the island hydrates. Kept in step with the pointer here.
 */
export const POINTER_CLASS_ATTRIBUTE = 'pointerClass';

function markPointer(value: CurrentCharacter | null): void {
  if (typeof document === 'undefined') return;
  const attributes = document.documentElement.dataset;
  if (value === null) {
    delete attributes[POINTER_ATTRIBUTE];
    delete attributes[POINTER_CLASS_ATTRIBUTE];
    return;
  }
  attributes[POINTER_ATTRIBUTE] = '1';
  if (value.classSlug === '') delete attributes[POINTER_CLASS_ATTRIBUTE];
  else attributes[POINTER_CLASS_ATTRIBUTE] = value.classSlug;
}

export function readCurrent(storage?: Storage): CurrentCharacter | null {
  const target = storageOf(storage);
  if (target === null) return null;
  try {
    return parseCurrentCharacter(target.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

/** A stored pointer's text read back (`readCurrentRaw`, `onCurrentCharacterSwitch`); null for none or anything else. */
export function parseCurrentCharacter(raw: string | null): CurrentCharacter | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isCurrentCharacter(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function isCurrentCharacterSource(value: unknown): value is CurrentCharacterSource {
  return CURRENT_CHARACTER_SOURCES.includes(value as CurrentCharacterSource);
}

function isCurrentCharacter(value: unknown): value is CurrentCharacter {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    isCurrentCharacterSource(candidate.source) &&
    typeof candidate.ref === 'string' &&
    typeof candidate.label === 'string' &&
    typeof candidate.classSlug === 'string' &&
    (candidate.faction === undefined || candidate.faction === 'alliance' || candidate.faction === 'horde') &&
    typeof candidate.savedAt === 'string'
  );
}

export function writeCurrent(value: CurrentCharacter, storage?: Storage): void {
  const target = storageOf(storage);
  if (target === null) return;
  try {
    const serialised = JSON.stringify(value);
    if (serialised.length > MAX_STORED_LENGTH) return;
    target.setItem(STORAGE_KEY, serialised);
    markPointer(value);
  } catch {
    // Private browsing, quota exceeded, or a disabled storage API: the pointer is a
    // convenience, so a failed write is silently skipped rather than surfaced.
  }
}

export function clearCurrent(storage?: Storage): void {
  const target = storageOf(storage);
  if (target === null) return;
  try {
    target.removeItem(STORAGE_KEY);
    markPointer(null);
  } catch {
    // Same as writeCurrent: nothing to surface.
  }
}

/** The saved-build permalink; not a page under web/src/pages (API-served, share.ts's own
 *  `cardUrlFor` comment: `PUBLIC_BASE_URL + "/b/" + id`). */
function buildPermalink(id: string): string {
  return `/b/${id}`;
}

export function plannerHrefFor(current: CurrentCharacter): string {
  if (current.source === 'addon' || current.source === 'code') {
    return `/planner?code=${encodeURIComponent(current.ref)}`;
  }
  if (current.source === 'build') return buildPermalink(current.ref);
  // An account character opens the planner by key: the planner reads its talents, gear, race
  // and level from the account (`?character=`), so the build is the character's own.
  if (current.source === 'armory') return `/planner?character=${encodeURIComponent(current.ref)}`;
  // 'fight': the pointer alone carries no gear or talents -- the same honest class-only
  // fallback sim/character.ts's own plannerHrefFor uses when it has no talent index to
  // encode a full FS1 code from.
  return `/planner?class=${encodeURIComponent(current.classSlug)}`;
}

export function simHrefFor(current: CurrentCharacter, tab: SimTabId = 'quick-sim'): string {
  const entry = SIM_TABS.find((row) => row.id === tab) ?? SIM_TABS[0];
  if (current.source === 'addon' || current.source === 'code') {
    return tabHref(entry.href, withSimState(defaultSimState(), { code: current.ref }));
  }
  return tabHref(entry.href, withSimState(defaultSimState(), { source: current.source, ref: current.ref }));
}
