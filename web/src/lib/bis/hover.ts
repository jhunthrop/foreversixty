// web/src/lib/bis/hover.ts
// The browser side of a spec's BiS file: band math, a band's entry, the spec page link and the
// per-spec file fetch (with an in-memory cache so a spec is fetched at most once per page).
//
// Deliberately does not import web/src/lib/bis/load.ts: that module reads data/curated/ and
// data/builds/ straight off disk with node:fs for Astro's build-time /bis pages, which never
// runs in a browser bundle. The islands that hover gear are browser bundles (design step 2: they
// must not bundle every spec's BiS JSON at all), so this file re-derives the handful of pure
// lookups load.ts also has (band levels, a band's entry) against the same BisFile shape
// (./types) rather than pulling node:fs into the island.
import { specRow } from '../sim/spec-row';
import { selectBand } from './presets';
import type { BisBand, BisFile, Faction } from './types';

import { BAND_STEP, MAX_BAND, MIN_BAND } from './band-levels';
import { bisBandHref } from './band-path';

export { BAND_STEP, MAX_BAND, MIN_BAND };

/**
 * The band a character level falls into: rounded down to the nearest step, clamped to the
 * range the BiS files cover. Raid first, that range is the one level 60 band, so every level
 * reads it.
 */
export function bandForLevel(level: number): number {
  const clamped = Math.min(MAX_BAND, Math.max(MIN_BAND, level));
  return Math.floor(clamped / BAND_STEP) * BAND_STEP;
}

export function bisAssetUrl(build: string, spec: string): string {
  return `/data/${build}/bis/${spec}.json`;
}

/** The bands a file covers, ascending, deduplicated across factions -- load.ts's own
 *  `bandLevels`, copied rather than imported (see the file header). */
export function bandLevelsFor(file: BisFile): number[] {
  return [...new Set(file.bands.map((band) => band.band))].sort((a, b) => a - b);
}

/** load.ts's own `bandEntry`: both go through presets.ts's one selection rule. */
export function bandEntryFor(file: BisFile, band: number, faction: Faction): BisBand | undefined {
  return selectBand(file, band, faction);
}

/**
 * The spec's level 60 page (lib/bis/band-path.ts bisBandHref), with `?faction=horde` for Horde, built from the spec key the caller already computes
 * (addon/score.ts's specKeyFor) rather than a class/spec slug pair the caller would otherwise
 * have to carry alongside it. An unrecognised spec key links to the index rather than a
 * broken route.
 */
export function bisPageHref(spec: string, faction: Faction): string {
  const row = specRow(spec);
  if (row === null) return '/bis';
  const query = faction === 'horde' ? '?faction=horde' : '';
  return bisBandHref(row.class_slug, row.spec_slug, query);
}

// --- fetch + in-memory cache -------------------------------------------------------------

const cache = new Map<string, Promise<BisFile | null>>();

async function fetchBisFileUncached(build: string, spec: string): Promise<BisFile | null> {
  let response: Response;
  try {
    response = await fetch(bisAssetUrl(build, spec), { headers: { accept: 'application/json' } });
  } catch {
    return null; // offline, blocked, or otherwise unreachable: the popover's own empty
    // state already reads as "nothing here," which is true either way from a hover card.
  }
  if (!response.ok) return null; // 404 (no file published for this spec yet) or a broken
  // build; a hover popover is not the place for a retry/error banner either way.
  try {
    return (await response.json()) as BisFile;
  } catch {
    return null;
  }
}

/** A spec's BiS file where a failure must show (the home's upgrades, home spec 2026-11-06 §4):
 *  null only for a spec with no published file (404); any other failure rejects, so the caller
 *  can offer Try again. Not cached here: the caller's query cache holds the answer. */
export async function fetchBisFileStrict(build: string, spec: string): Promise<BisFile | null> {
  const response = await fetch(bisAssetUrl(build, spec), { headers: { accept: 'application/json' } });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`The ${spec} list did not load (${response.status}).`);
  return (await response.json()) as BisFile;
}

/**
 * A spec's BiS file, fetched at most once per (build, spec) for the life of the page and
 * cached in memory -- no island bundles this data (design step 2), so
 * hovering a spec nobody has hovered yet costs exactly one small fetch, and every later
 * hover of the same spec (a different slot, a second hover) costs none. Concurrent hovers of
 * the same spec before the first fetch resolves share the one in-flight request.
 */
export function fetchBisFile(build: string, spec: string): Promise<BisFile | null> {
  const key = `${build}::${spec}`;
  let pending = cache.get(key);
  if (pending === undefined) {
    pending = fetchBisFileUncached(build, spec);
    cache.set(key, pending);
  }
  return pending;
}

/** Tests only: forgets every cached fetch, so one test's fixture never answers the next. */
export function resetBisHoverCache(): void {
  cache.clear();
}
