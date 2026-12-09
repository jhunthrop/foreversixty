// web/src/lib/bis/readout.ts
// The paperdoll's well (book spec 4.3): the slot readout the frame's centre always shows. It opens
// on the slot whose pick beats its next best by the most, holds that item's client tooltip and up
// to three alternatives (icon, name, DPS against the pick, source), and the doll's title and meta
// are the control values word for word. The race margin beside the race select reads the band's
// race sweep. Pure: the page passes the band model, the item dictionary and the controls.
import { oneDecimal } from '../format/number';
import { upperFirst } from '../text';
import { gearCopy } from '../gear/copy';
import { isTie } from './doll-view';
import type { BisCandidate, BisItem, BisRowModel, GainUnit } from './page-model';

/** The well lists this many alternatives at most. */
export const READOUT_ALTERNATIVES = 3;

/** The source line's separator ("Vendor: Pix Xizzix, Booty Bay · 75 Tarnished Undermine Reals"). */
const SEP = ' · ';
/** The minus the site prints in figures. */
const MINUS = '−';

/** The fields of a band row the readout reads. */
export type ReadoutRow = Pick<BisRowModel, 'slot' | 'id' | 'alts' | 'sources' | 'unpriced'>;

/** How far a pick is ahead of its next best, in the band's unit; undefined with no priced runner-up. */
export function pickMargin(row: ReadoutRow): number | undefined {
  if (row.id === undefined || row.unpriced || row.alts.length === 0) return undefined;
  return -Math.max(...row.alts.map((alt) => alt.delta));
}

/** The slot the well opens on: the pick with the largest lead over its next best; with no priced
 *  runner-up anywhere, the first filled slot. Null when the band has no pick at all. */
export function defaultReadoutSlot(rows: readonly ReadoutRow[]): string | null {
  let best: { slot: string; margin: number } | undefined;
  for (const row of rows) {
    const margin = pickMargin(row);
    if (margin !== undefined && (best === undefined || margin > best.margin))
      best = { slot: row.slot, margin };
  }
  return best?.slot ?? rows.find((row) => row.id !== undefined)?.slot ?? null;
}

export interface Alternative {
  id: number;
  name: string;
  quality: number;
  icon?: string;
  /** "−5.2 DPS" against the pick; absent on a band whose runners-up are unpriced. */
  dpsGain?: string;
  /** The source's first fact: "Vendor: Pix Xizzix, Booty Bay", "Blackrock Spire". */
  source?: string;
}

/** A delta against the pick, signed, one decimal, with its unit: "−5.2 DPS", "+0.4 DPS"; a tie
 *  inside the sim's noise reads "Same", as the doll's gain line says it. */
export function deltaText(delta: number, unit: GainUnit): string {
  if (isTie(delta)) return gearCopy.paperdoll.same;
  const sign = delta < 0 ? MINUS : delta > 0 ? '+' : '';
  return `${sign}${oneDecimal(Math.abs(delta))} ${unit}`;
}

/** Up to `n` runners-up of a slot, the closest to the pick first. */
export function readoutAlternatives(
  row: ReadoutRow,
  items: Readonly<Record<number, BisItem>>,
  unit: GainUnit,
  n = READOUT_ALTERNATIVES,
): Alternative[] {
  return [...row.alts]
    .sort((a: BisCandidate, b: BisCandidate) => b.delta - a.delta)
    .slice(0, n)
    .map((alt) => {
      const item = items[alt.id];
      const line = row.sources[alt.id]?.line;
      return {
        id: alt.id,
        name: item?.name ?? `Item ${alt.id}`,
        quality: item?.quality ?? 1,
        ...(item?.icon === undefined ? {} : { icon: item.icon }),
        ...(row.unpriced ? {} : { dpsGain: deltaText(alt.delta, unit) }),
        ...(line ? { source: line } : {}),
      };
    });
}

export interface DollControls {
  /** The spec as the tabs name it in full: "Fury Warrior". */
  spec: string;
  /** The Level strip's chosen label: "60", "20-29". */
  level: string;
  /** The Gear group's chosen label ("Raid-ready", "Bare"); absent where the band has one preset. */
  gear?: string;
  /** The pre-raid list is shown (its link's state): the meta ends "Pre-raid". */
  preRaid?: boolean;
}

/** The doll's title and meta, the control values word for word: "Fury Warrior BiS" (the page's
 *  h1, lib/bis/seo-copy.ts) over "Level 60 · Raid-ready". */
export function dollTitle(controls: DollControls): { title: string; meta: string } {
  const facts = [`Level ${controls.level}`, controls.gear, controls.preRaid ? 'Pre-raid' : undefined];
  return { title: `${controls.spec} BiS`, meta: facts.filter((fact) => fact !== undefined).join(SEP) };
}

/** `BisBand.race_sweep`'s fields the margin reads. */
export interface RaceSweep {
  best_race: string;
  margin_pct?: number;
  races: readonly { race: string; score: number }[];
}

/** "night-elf" -> "Night Elf". */
export function raceName(slug: string): string {
  return slug.split('-').map(upperFirst).join(' ');
}

/** Whole percents bare, fractions to one place, never "-0". */
function percent(value: number): string {
  const rounded = Number(Math.abs(value).toFixed(1));
  return rounded === 0 ? '0' : String(rounded);
}

/** The race select's margin from the sweep: "Night Elf · best, 0%" for the best race (its lead over
 *  the guide's race), "Human · 0.4% under Night Elf" for another. Undefined without a sweep or a
 *  race it measured. */
export function raceMargin(sweep: RaceSweep | null | undefined, race: string): string | undefined {
  if (sweep === null || sweep === undefined) return undefined;
  const name = raceName(race);
  if (race === sweep.best_race) return `${name}${SEP}best, ${percent(sweep.margin_pct ?? 0)}%`;
  const own = sweep.races.find((entry) => entry.race === race)?.score;
  const best = sweep.races.find((entry) => entry.race === sweep.best_race)?.score;
  if (own === undefined || best === undefined || best <= 0) return undefined;
  return `${name}${SEP}${percent(((best - own) / best) * 100)}% under ${raceName(sweep.best_race)}`;
}
