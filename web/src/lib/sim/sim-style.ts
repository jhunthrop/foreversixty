// web/src/lib/sim/sim-style.ts
// The sim's playstyle (survival playstyles spec 4.3): the strip's Segmented reads the style the
// talents name (or the player's press), and choosing one loads that style's band as the
// character: its talents (the style's build) and its set together, as "Open in simulator" on the
// BiS page does. A player who edits either afterwards keeps the label: "Weave, edited".
import { fetchBisFile } from '../bis/hover';
import { selectBand } from '../bis/presets';
import { bandSimCode } from '../bis/sim-link';
import type { BisBand, BisFile } from '../bis/types';
import type { Faction } from '../faction-mark';
import { loadTalents } from '../planner/load';
import { indexTalents } from '../planner/rules';
import { bandTreeRanksFrom } from '../planner/band-compare';
import { playstyleCopy } from '../styles/copy';
import { gearStyle, type GearStyleOption } from '../styles/gear-style';
import { styleOf, specStyles } from '../styles/playstyle';
import type { Spec } from './specs';

export interface SimStyleView {
  options: readonly GearStyleOption[];
  value: string;
  label: string;
}

/** Points per tree of an engine talents string ("0-00530501114-500230230050221051"). */
export function treeSplit(talents: string): number[] {
  if (talents === '') return [];
  return bandTreeRanksFrom(talents).map((tree) => tree.reduce((sum, rank) => sum + rank, 0));
}

/** The strip's style: a press this visit, then the guest's choice, then the talents. Absent
 *  unless the spec has a second style switched on at this level. */
export function simStyleView(
  spec: Spec | undefined,
  level: number,
  talents: string,
  chosen: string | null,
  guest: (spec: string) => string | null = () => null,
): SimStyleView | undefined {
  const view = gearStyle(spec, level, {
    url: chosen,
    guest: spec === undefined ? null : guest(spec.spec),
    saved: null,
    points: treeSplit(talents),
  });
  if (view === undefined || view.resolved.style === undefined) return undefined;
  return { options: view.options, value: view.resolved.style, label: view.label };
}

/** The strip fact: the style's label, "Weave, edited" once its build or set was changed. */
export function simStyleFact(label: string, edited: boolean): string {
  return edited ? playstyleCopy.edited(label) : label;
}

/** The band a style loads: its own for a non-default style, the default's otherwise. */
export function simStyleBand(
  file: BisFile,
  spec: Spec,
  level: number,
  faction: Faction,
  style: string,
): BisBand | undefined {
  const own = styleOf(specStyles(spec), style);
  const tag = own === undefined || own.default ? undefined : own.id;
  return selectBand(file, level, faction, undefined, tag);
}

/** The FS1 code that loads a style's band into the sim; null when the band or its trees are
 *  missing (the press then changes nothing and the strip keeps the character on screen). */
export async function styleSimCode(
  build: string,
  spec: Spec,
  level: number,
  faction: Faction,
  style: string,
): Promise<string | null> {
  const [file, talents] = await Promise.all([
    fetchBisFile(build, spec.spec).catch(() => null),
    loadTalents(build, spec.class_slug).catch(() => null),
  ]);
  if (file === null || talents === null) return null;
  const band = simStyleBand(file, spec, level, faction, style);
  return band === undefined ? null : bandSimCode(band, indexTalents(talents), build);
}
