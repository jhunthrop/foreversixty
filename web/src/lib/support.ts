// web/src/lib/support.ts
// Guild support (docs/superpowers/plans/2026-12-06-guild-support.md Task 5), pure: the numbers and
// perks from data/support.json (the one source the API, bot and addon read too), the level a count
// of boosts earns, the painted badge for a level, the "Supported by" names, the price lines and the
// panel treatment a supported guild's card wears (framed at II, lead at III). The recruiting
// directory's GuildCard reads `supportFrame` and `supportBadgeSrc` from here, so every card and
// header shows a level the same way.
import config from '../../../data/support.json';
import { counted } from './plural';
import type { PanelFrame } from './ui/primitives';

export interface SupportThreshold {
  readonly level: number;
  readonly boosts: number;
}

/** data/support.json as typed constants; nothing else hardcodes these numbers. */
export const SUPPORT = {
  priceCents: config.price_cents,
  currency: config.currency,
  maxBoosts: config.max_boosts,
  levels: config.levels as readonly SupportThreshold[],
  perks: config.perks as Readonly<Record<string, readonly string[]>>,
} as const;

/** The top level's boosts: the progress meter's full width. */
export const TOP_LEVEL_BOOSTS = SUPPORT.levels[SUPPORT.levels.length - 1]?.boosts ?? 0;

/** The level `boosts` earn: 0 under the first threshold. */
export function levelFor(boosts: number): number {
  return SUPPORT.levels.reduce((level, t) => (boosts >= t.boosts ? t.level : level), 0);
}

/** The next level above what `boosts` earn and the boosts still needed; null at the top. */
export function nextLevel(boosts: number): { level: number; boostsNeeded: number } | null {
  const next = SUPPORT.levels.find((t) => boosts < t.boosts);
  return next === undefined ? null : { level: next.level, boostsNeeded: next.boosts - boosts };
}

const NUMERALS = ['', 'I', 'II', 'III'] as const;

/** "II" for level 2; "" for none. */
export function levelNumeral(level: number): string {
  return NUMERALS[level] ?? '';
}

/** The gilded oxblood boost seals (design/assets/brand/boost-v2, book spec 3.6), copied to
 *  web/public/art/boost: each set's largest CSS size, its file infix and its files on disk in px.
 *  Every set carries an infix: /art is not content hashed, and the retired teal medallions
 *  (design/assets/brand/boost) were served as boost-<n>-<px>.webp, so a cache still holding those
 *  names would draw the old art under the new seals' URLs. */
const SEAL_SETS = [
  { maxSize: 24, infix: 'tiny-', files: [32, 40, 48] },
  { maxSize: 47, infix: 'small-', files: [32, 40, 48, 64, 80] },
  { maxSize: Number.POSITIVE_INFINITY, infix: 'large-', files: [96, 128, 256] },
] as const;

/** The sizes a boost seal is drawn at. None is ever below 24 CSS px; a smaller spot uses "II". */
export const SUPPORT_SEAL_SIZES = [24, 32, 40, 48, 56, 72, 128] as const;
export type SupportBadgeSize = (typeof SUPPORT_SEAL_SIZES)[number];

/** The seal file for `level` drawn at `size` CSS px: the tiny (rimmed) set at 24, the equal-body
 *  small set from 25 to 47, the growing set from 48; within a set the smallest file at least twice
 *  the size. Null at level 0, where no seal shows. */
export function supportBadgeSrc(level: number, size: SupportBadgeSize): string | null {
  if (levelNumeral(level) === '') return null;
  const set = SEAL_SETS.find((s) => size <= s.maxSize) ?? SEAL_SETS[SEAL_SETS.length - 1];
  const files: readonly number[] = set.files;
  const px = files.find((file) => file >= size * 2) ?? files[files.length - 1];
  return `/art/boost/boost-${level}-${set.infix}${px}.webp`;
}

/** How far the wax disc sits above its file's centre, as a share of the drawn size: the ribbons
 *  hang below it, so a centred file reads high beside a line of text. Measured on the files: about
 *  a tenth in every set, except the ribbonless large level I, which is centred. */
const SEAL_DISC_RISE = 0.105;

/** The px to move a seal down so its disc, not its file box, sits on the line's centre. */
export function supportSealDrop(level: number, size: SupportBadgeSize): number {
  const ribbonless = level === 1 && size > SEAL_SETS[1].maxSize;
  return ribbonless ? 0 : Math.round(size * SEAL_DISC_RISE * 2) / 2;
}

/** The seal a Boost mark shows (top bar pill, nav card, Boost panel): the guild's level, or
 *  the level I seal at level 0 or with no guild (owner 2026-12-09: never an empty ring). */
export function boostMarkLevel(level: number | null): number {
  return level !== null && level >= 1 ? level : 1;
}

/** A supported guild's card: framed at level II, the lead panel at III, plain below. */
export function supportFrame(level: number): PanelFrame {
  if (level >= 3) return 'lead';
  if (level === 2) return 'framed';
  return 'plain';
}

/** The guild's level I perks (header image, tag) show from level 1. */
export function hasLevelPerks(level: number): boolean {
  return level >= 1;
}

/** "$3.50" for 350 cents; whole dollars drop the cents ("$35"). */
export function formatPrice(cents: number): string {
  const dollars = cents / 100;
  return Number.isInteger(dollars) ? `$${dollars}` : `$${dollars.toFixed(2)}`;
}

/** A level's price as two lines that never break mid phrase: "3 boosts" over "$10.50 a month". */
export function levelPriceLines(threshold: SupportThreshold): readonly [string, string] {
  return [
    counted(threshold.boosts, 'boost'),
    `${formatPrice(threshold.boosts * SUPPORT.priceCents)} a month`,
  ];
}

/** "4 more for level III", or "" at the top level. */
export function nextLevelLine(boosts: number): string {
  const next = nextLevel(boosts);
  return next === null ? '' : `${next.boostsNeeded} more for level ${levelNumeral(next.level)}`;
}

/** The phone drawer's support card line: "6 boosts · 4 more for level III". */
export function supportCardLine(boosts: number): string {
  return [counted(boosts, 'boost'), nextLevelLine(boosts)].filter((part) => part !== '').join(' · ');
}

/** The meter's fill, 0 to 100, against the top level's boosts. */
export function progressPercent(boosts: number): number {
  if (TOP_LEVEL_BOOSTS <= 0) return 0;
  return Math.min(100, Math.round((boosts / TOP_LEVEL_BOOSTS) * 100));
}

/** "Supported by" lists this many names, then "and N more". */
export const SUPPORTED_BY_NAMES = 4;

/** The names the header shows and how many more there are. */
export function supportedBy<T>(
  supporters: readonly T[],
  max = SUPPORTED_BY_NAMES,
): { shown: T[]; more: number } {
  return { shown: supporters.slice(0, max), more: Math.max(0, supporters.length - max) };
}

/** The boosts picker's choices, 1 to the most one supporter gives. */
export function boostChoices(): number[] {
  return Array.from({ length: SUPPORT.maxBoosts }, (_, i) => i + 1);
}

/** A supporter row with whether it is the viewer's own. */
export type SupporterRow<T> = T & { you: boolean };

/** The supporters with the viewer's own row (`mine`, matched by character) first. */
export function supportersForViewer<T extends { character: string }>(
  supporters: readonly T[],
  mine: { character: string } | null,
): SupporterRow<T>[] {
  const rows = supporters.map((s) => ({ ...s, you: mine !== null && s.character === mine.character }));
  return [...rows.filter((r) => r.you), ...rows.filter((r) => !r.you)];
}

/** "$7 a month" for 2 boosts. */
export function monthlyLine(boosts: number): string {
  return `${formatPrice(boosts * SUPPORT.priceCents)} a month`;
}
