// web/src/lib/bis/band-path.ts
// The BiS pages' URLs (raid first, ruling 4): one level 60 raid page per spec,
// /bis/<class>/<spec>, and its pre-raid list, /bis/<class>/<spec>/pre-raid. The leveling bands and
// the /60 page are gone; their old URLs 301 to the spec page (public/_redirects).
import { MAX_BAND } from './band-levels';
import { PRE_RAID_SLUG } from './pre-raid';

/** The band's label: `60`, or `40-49` for a band below it. */
export function bandSlug(band: number): string {
  return band >= MAX_BAND ? String(MAX_BAND) : `${band}-${band + 9}`;
}

/** `/bis/<class>/<spec>`: the spec's level 60 raid page. */
export function bisSpecPath(classSlug: string, specSlug: string): string {
  return `/bis/${classSlug}/${specSlug}`;
}

/** The band /bis/<class>/<spec> opens on: level 60, else nothing (a spec not ranked at 60). */
export function specPageBand(bands: readonly number[]): number | undefined {
  return bands.includes(MAX_BAND) ? MAX_BAND : undefined;
}

/** The page for a spec's list: the raid page, or its pre-raid list. */
export function bisBandPath(classSlug: string, specSlug: string, preRaid = false): string {
  const base = bisSpecPath(classSlug, specSlug);
  return preRaid ? `${base}/${PRE_RAID_SLUG}` : base;
}

/** A link to a spec's list with a query (`?faction=horde`). */
export function bisBandHref(classSlug: string, specSlug: string, query = '', preRaid = false): string {
  return `${bisBandPath(classSlug, specSlug, preRaid)}${query}`;
}
