// web/src/lib/tiers/hero-view.ts
// The hero card's text (book spec 3.5): one spec's standing on its list, the gap to #1, the next
// tier's boundary and the phone line, from numbers the page already has. Pure, so SpecHero and
// SpecHeroLine only place it, and the tier page's script fills the same view after load.
import type { Faction } from '../faction-mark';
import { oneDecimal } from '../format/number';

export interface HeroSpec {
  classSlug: string;
  /** "Fury Warrior" */
  name: string;
}

/** A tier's floor, in the list's own figure. */
export interface HeroTier {
  letter: string;
  minDps: number;
}

export interface HeroInput {
  spec: HeroSpec;
  rank: number;
  of: number;
  faction: Faction;
  /** The spec's figure (DPS, HPS or damage taken). */
  dps: number;
  leader: { spec: HeroSpec; dps: number };
  /** Best first, each with its floor (0 on the last); empty on a list without letters. */
  tiers: readonly HeroTier[];
  /** The figure's unit, DPS by default. */
  unit?: string;
  /** Writes a figure; one decimal with separators by default (a tank's is whole). */
  format?: (value: number) => string;
}

export interface HeroView {
  name: string;
  classSlug: string;
  /** The spec's tier, or `null` on a list without letters. */
  tierLetter: string | null;
  /** "#2 of 20" */
  standing: string;
  /** "1,053.1" */
  value: string;
  unit: string;
  /** "−4.3%" (U+2212), "+10.0%" above the leader, "0.0%" level with it. */
  gapPct: string;
  /** "47.3 DPS" */
  gapDps: string;
  leaderName: string;
  leaderClass: string;
  /** "26.9 DPS to S", or `null` with no tier above. */
  boundary: string | null;
  /** "#2 · 1,053.1 DPS · −4.3%" */
  phoneLine: string;
  faction: Faction;
}

const MINUS = '−';

function signedPercent(value: number, leader: number): string {
  const pct = (value / leader - 1) * 100;
  const text = Math.abs(pct).toFixed(1);
  if (text === '0.0') return '0.0%';
  return `${pct < 0 ? MINUS : '+'}${text}%`;
}

/** A figure above a tier's floor is in it; one exactly on the line belongs to the tier below
 *  (lib/tiers/tier-rules.ts). */
function inTier(value: number, tier: HeroTier): boolean {
  return value > tier.minDps || tier.minDps === 0;
}

function tierOf(value: number, tiers: readonly HeroTier[]): HeroTier | undefined {
  return tiers.find((tier) => inTier(value, tier)) ?? tiers.at(-1);
}

/** The nearest tier above the spec's, as "{n} DPS to {letter}". */
function boundaryOf(value: number, tiers: readonly HeroTier[], unit: string): string | null {
  const above = tiers.filter((tier) => !inTier(value, tier)).at(-1);
  if (above === undefined) return null;
  return `${oneDecimal(above.minDps - value)} ${unit} to ${above.letter}`;
}

export function heroView(input: HeroInput): HeroView {
  const { rank, of, dps, leader, tiers, unit = 'DPS', format = oneDecimal } = input;
  if (!Number.isInteger(rank) || rank < 1 || rank > of) {
    throw new Error(`heroView: rank ${rank} of ${of} is outside the list`);
  }
  const value = format(dps);
  const gapPct = signedPercent(dps, leader.dps);
  return {
    name: input.spec.name,
    classSlug: input.spec.classSlug,
    tierLetter: tierOf(dps, tiers)?.letter ?? null,
    standing: `#${rank} of ${of}`,
    value,
    unit,
    gapPct,
    gapDps: `${format(Math.abs(leader.dps - dps))} ${unit}`,
    leaderName: leader.spec.name,
    leaderClass: leader.spec.classSlug,
    boundary: boundaryOf(dps, tiers, unit),
    phoneLine: `#${rank} · ${value} ${unit} · ${gapPct}`,
    faction: input.faction,
  };
}
