// web/src/lib/tiers/tier-controls.ts
// The tier list's faction control as pure functions: which faction a URL (or the current
// character) asks for, and the role paths that keep it. The page's inline pre-paint script and its module
// script share these names, so the URL parameter and the attribute the CSS reads are spelled
// once.
import type { Faction } from '../bis/types';
import { isClassSlug, type ClassSlug } from '../ui/primitives';

export const FACTION_PARAM = 'faction';
/** The `<html>` attribute the stylesheet reads to show one faction's lists. */
export const FACTION_ATTRIBUTE = 'data-tier-faction';
export const DEFAULT_FACTION: Faction = 'alliance';
export const TIER_FACTION_ORDER: readonly Faction[] = ['alliance', 'horde'];

/** The faction a query string asks for; anything else is the default. */
export function parseFaction(search: string): Faction {
  const asked = new URLSearchParams(search).get(FACTION_PARAM);
  return TIER_FACTION_ORDER.find((faction) => faction === asked) ?? DEFAULT_FACTION;
}

/** `path` with the faction carried; the default faction keeps the bare path. */
export function hrefWithFaction(path: string, faction: Faction): string {
  return faction === DEFAULT_FACTION ? path : `${path}?${FACTION_PARAM}=${faction}`;
}

/** The faction the page opens on: the URL's when it names one, else the stored current
 *  character's (owner decision T3), else the default. Mirrored by the page's pre-paint script,
 *  which cannot import; the e2e suite holds the two to the same answers. */
export function initialFaction(search: string, pointer: { faction?: unknown } | null): Faction {
  const asked = new URLSearchParams(search).get(FACTION_PARAM);
  const fromUrl = TIER_FACTION_ORDER.find((faction) => faction === asked);
  if (fromUrl !== undefined) return fromUrl;
  return TIER_FACTION_ORDER.find((faction) => faction === pointer?.faction) ?? DEFAULT_FACTION;
}

/** The class filter's query parameter and its "every class" value (book spec 4.2). */
export const CLASS_PARAM = 'class';
export const ALL_CLASSES = 'all';
export type ClassFilter = ClassSlug | typeof ALL_CLASSES;

/** The class a query string filters to; anything that is not a class is every class. */
export function parseClassFilter(search: string): ClassFilter {
  const asked = new URLSearchParams(search).get(CLASS_PARAM) ?? '';
  return isClassSlug(asked) ? asked : ALL_CLASSES;
}

/** The rows of one class, in their order; every row for all. */
export function classFilter<T extends { classSlug: string }>(rows: readonly T[], cls: ClassFilter): T[] {
  return cls === ALL_CLASSES ? [...rows] : rows.filter((row) => row.classSlug === cls);
}

/** One row of the Copy CSV export, every cell final text. */
export interface TierCsvRow {
  classSlug: string;
  rank: string;
  spec: string;
  value: string;
  gap: string;
}

function csvCell(text: string): string {
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** The rows as CSV: "Rank,Spec,{unit},vs #1", then one line a row. */
export function rowsCsv(rows: readonly TierCsvRow[], unit: string): string {
  const lines = [
    ['Rank', 'Spec', unit, 'vs #1'],
    ...rows.map((row) => [row.rank, row.spec, row.value, row.gap]),
  ];
  return lines.map((cells) => `${cells.map(csvCell).join(',')}\n`).join('');
}

/** The index a tab strip's focus moves to for a key, or `null` for a key it ignores (the BiS
 *  landing's band strip). */
export function nextTabIndex(key: string, index: number, count: number): number | null {
  switch (key) {
    case 'ArrowRight':
      return (index + 1) % count;
    case 'ArrowLeft':
      return (index - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
