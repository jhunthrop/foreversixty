// web/src/lib/guides/class-dps.ts
// The spec guide's band-60 numbers and the Leveling band strip's own faction pick (§4.D)
// share one rule, stated once here rather than twice: the guide's
// own first `recommendedRaces` entry decides which faction's band data to read. Never a
// literal DPS number or a hardcoded race/faction table in this module (round-1 mock review
// finding 1's own defect, closed by reading real reference data instead).
import { bandHasNumbers } from '../bis/style-model';
import { existsSync } from 'node:fs';
import { bandEntry, loadBisFile, realBisPath } from '../bis/load';
import { weightsForGainedStats } from '../bis/expertise-cap';
import { presetLabelFor } from '../bis/presets';
import { classRows, racesForClass } from '../game/reference';
import type { BisFile, BisExpertiseToCap, BisHitToCap, BisRole, BisStatWeight, Faction } from '../bis/types';
import { roleOf } from './role-metric';
import type { HasteFacts } from '../bis/rail-stats';

/**
 * Whether the real pipeline has published a BiS file for this spec -- `loadBisFile` (used
 * below for the actual numbers once this is true) also falls back to a committed test
 * fixture (`src/data/fixtures/bis/<spec>.json`, `load.ts`'s own header comment: "until [the
 * real file] lands") when the pipeline has not published one yet. That fallback exists so
 * `/bis` always has something to render during development; a guide showing a fixture's own
 * placeholder figure next to real, sim-ranked numbers would be exactly the fabricated
 * precision the "never a zero or dash standing in for missing data" rule exists to prevent,
 * so the eligibility check reads the real file's existence directly, never through the
 * fixture-falling-back loader.
 */
export function hasRealBisFile(build: string, spec: string): boolean {
  return existsSync(realBisPath(build, spec));
}

/**
 * `loadBisFile`, but `undefined` whenever the pipeline has not published a real file yet
 * (see `hasRealBisFile`'s own doc comment) -- the spec guide rail's Stat priority card and
 * the Leveling band strip (§4.C.3/§4.D) share this same "real data only" rule, so no
 * numeric surface ever reads a committed test fixture as if it were a shipped ranking.
 */
export function rankedBisFile(build: string, spec: string, style?: string): BisFile | undefined {
  if (!hasRealBisFile(build, spec)) return undefined;
  return loadBisFile(spec, build, style) ?? undefined;
}

/**
 * The faction of a guide's own first `recommendedRaces` entry -- `undefined` when the guide
 * names no recommended race, or names one this class cannot legally play (should not occur
 * on real content, but never guessed at).
 */
export function factionForFirstRace(
  classSlug: string,
  recommendedRaces: readonly string[],
): Faction | undefined {
  const firstRace = recommendedRaces[0];
  if (firstRace === undefined) return undefined;
  const classRow = classRows.find((row) => row.slug === classSlug);
  if (classRow === undefined) return undefined;
  const race = racesForClass(classRow.id).find((candidate) => candidate.slug === firstRace);
  if (race === undefined) return undefined;
  return race.faction === 'alliance' || race.faction === 'horde' ? race.faction : undefined;
}

/** This spec's band-60 stat weights, plus the file-level timestamp they were published
 *  with -- everything `railStatRows` (rail-stats.ts) and its own "Updated" caption need. */
export interface Band60Weights {
  weights: readonly BisStatWeight[];
  /** The role the band was ranked for: decides the unit its per-point figures are in. */
  role: BisRole;
  /** What the band says about haste beyond its weight row (rail-stats.ts). */
  haste: HasteFacts;
  hitToCap: BisHitToCap | null;
  expertiseToCap: BisExpertiseToCap | null;
  /** The weights character's own talents, the code the band publishes ("1410-...-0535"). */
  talents: string;
  generatedAt: string;
  /** Which preset these weights were measured under, as the file labels it. */
  presetLabel: string;
}

/**
 * This spec's band-60 per-point stat weights, at the faction `factionForFirstRace` resolves
 * -- the one load path the Stat priority rail card and `GuideStatTable.astro` (live-numbers
 * lane, 2026-10-06) share, so a guide's own numbers never diverge by reading the band
 * through two different call sequences. `undefined` for a spec with no ranked BiS file or
 * no band-60 row at that faction, never a zero standing in for missing data.
 */
export function band60Weights(
  build: string,
  spec: string,
  classSlug: string,
  recommendedRaces: readonly string[],
  /** A non-default playstyle reads its own band (survival playstyles 4.1); none until it publishes. */
  style?: string,
): Band60Weights | undefined {
  const file = rankedBisFile(build, spec, style);
  if (file === undefined) return undefined;
  const faction = factionForFirstRace(classSlug, recommendedRaces);
  if (faction === undefined) return undefined;
  const band = bandEntry(file, 60, faction);
  if (band === undefined || (style !== undefined && !bandHasNumbers(band))) return undefined;
  return {
    // No Expertise weight for a character that gains none: the pills, the table and the cap
    // line read the same band, so all three leave it out together.
    weights: weightsForGainedStats(band.weights, band.expertise_to_cap),
    role: roleOf(band),
    haste: { scaleFactor: band.haste_scale_factor ?? null, onItems: band.haste_on_items ?? true },
    talents: band.talents,
    hitToCap: band.hit_to_cap ?? null,
    expertiseToCap: band.expertise_to_cap ?? null,
    generatedAt: file.generated_at,
    presetLabel: presetLabelFor(file, band),
  };
}
