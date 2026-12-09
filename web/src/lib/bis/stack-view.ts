// web/src/lib/bis/stack-view.ts
// What to stack (book spec 4.3, verdicts density 2 and wow SHOULD 2): the top weights as share bars
// with their sim error, the footer that prices 1.00 (and haste per 1%, and Expertise to cap), and
// Hit to cap as three figures read straight from the band's `hit_to_cap`. Every number comes from
// the data; nothing here is typed in prose.
import { formatCapPercent } from './hit-cap';
import type { BisHitToCap } from './types';
import type { ScaleRow } from './scale-view';

/** What to stack shows this many stats; the sim's weights page has them all. */
export const STACK_ROWS = 4;
/** The hit caps against a level 63 boss: specials, a dual wielder's white swings, spells. These
 *  are the game's rules, named in the labels; the figures under them come from the data. */
export const SPECIALS_CAP = 9;
export const WHITE_CAP = 28;
export const SPELL_CAP = 16;
/** Under this a sim error prints as "±<0.01". */
const ERROR_FLOOR = 0.01;

export interface StackRow {
  stat: string;
  label: string;
  /** 0..1: this stat's scale factor as a share of the top one (the bar's width). */
  share: number;
  /** "1.00", "0.67". */
  value: string;
  /** "±0.08", "±<0.01". */
  error: string;
}

/** "±0.08", or "±<0.01" under a hundredth. */
export function errorText(error: number): string {
  return error < ERROR_FLOOR ? '±<0.01' : `±${error.toFixed(2)}`;
}

/** The top significant per-point weights, loudest first, each a share of the top one. */
export function stackRows(rows: readonly ScaleRow[], limit = STACK_ROWS): StackRow[] {
  const shown = rows
    .filter((row) => row.significant)
    .sort((a, b) => b.scaleFactor - a.scaleFactor)
    .slice(0, limit);
  const top = shown[0]?.scaleFactor ?? 0;
  return shown.map((row) => ({
    stat: row.stat,
    label: row.label,
    share: top > 0 ? row.scaleFactor / top : 0,
    value: row.scaleFactor.toFixed(2),
    error: errorText(row.scaleError),
  }));
}

export interface StackFooterInput {
  rows: readonly ScaleRow[];
  /** Haste per 1% on the table's 1.00 (scale-view.ts `hasteFactorFor`). */
  hasteFactor?: number;
  /** Percent of the boss's dodge still to take off (the band's `expertise_to_cap.dodge`). */
  expertiseToCap?: number;
  /** A tank's parry distance (`expertise_to_cap.parry`): the boss's parries matter in front. */
  expertiseParry?: number;
}

/** Which footer line it is: the page hangs its test hook and the cap's hover title on it. */
export type StackFooterKind = 'unit' | 'haste' | 'expertise';

export interface StackFooterLine {
  kind: StackFooterKind;
  text: string;
}

/** The lines under the bars: "1.00 = 0.312 DPS", "Haste, 1% = 2.03 DPS", "Expertise 6.5 to cap". */
export function stackFooter(input: StackFooterInput): StackFooterLine[] {
  const top = [...input.rows]
    .filter((row) => row.significant)
    .sort((a, b) => b.scaleFactor - a.scaleFactor)[0];
  const perPoint = top?.dpsPerPoint === undefined ? undefined : top.dpsPerPoint / (top.scaleFactor || 1);
  const unit = top?.perPointUnit ?? 'DPS';
  const lines: StackFooterLine[] = [];
  if (perPoint !== undefined) lines.push({ kind: 'unit', text: `1.00 = ${perPoint.toFixed(3)} ${unit}` });
  if (perPoint !== undefined && input.hasteFactor !== undefined) {
    lines.push({ kind: 'haste', text: `Haste, 1% = ${(input.hasteFactor * perPoint).toFixed(2)} ${unit}` });
  }
  if (input.expertiseToCap !== undefined && input.expertiseToCap > 0) {
    const parry =
      input.expertiseParry === undefined ? '' : `, ${formatCapPercent(input.expertiseParry)} for parry`;
    lines.push({
      kind: 'expertise',
      text: `Expertise ${formatCapPercent(input.expertiseToCap)} to cap${parry}`,
    });
  }
  return lines;
}

export interface CapFigure {
  label: string;
  value: string;
}

/** "capped", or "3% to go". */
function toGo(remaining: number): string {
  return remaining <= 0 ? 'capped' : `${formatCapPercent(remaining)}% to go`;
}

/** What to stack, ready to draw: the bars, the footer lines, the Hit to cap figures. */
export interface StackPanel {
  rows: StackRow[];
  footer: StackFooterLine[];
  caps: CapFigure[];
}

/** The whole panel for one band (page-model.ts builds it at build time). */
export function stackPanel(input: StackFooterInput & { hit?: BisHitToCap | null }): StackPanel {
  return { rows: stackRows(input.rows), footer: stackFooter(input), caps: hitToCap(input.hit) };
}

/** Hit to cap as figures: the set's hit, then each cap's distance. Empty with no `hit_to_cap`. */
export function hitToCap(hit: BisHitToCap | null | undefined): CapFigure[] {
  if (hit === null || hit === undefined) return [];
  const figures: CapFigure[] = [{ label: 'Hit on this set', value: `${formatCapPercent(hit.baseline)}%` }];
  if (hit.kind === 'spell') {
    figures.push({ label: `Spells, ${SPELL_CAP}% cap`, value: toGo(hit.spell) });
    if (hit.school !== undefined) {
      figures.push({
        label: `${hit.school.names.join(', ')}, ${SPELL_CAP}% cap`,
        value: toGo(hit.school.to_cap),
      });
    }
    return figures;
  }
  figures.push({ label: `Specials, ${SPECIALS_CAP}% cap`, value: toGo(hit.specials) });
  if (hit.white !== undefined)
    figures.push({ label: `White swings, ${WHITE_CAP}% cap`, value: toGo(hit.white) });
  if (hit.spell !== undefined) figures.push({ label: `Spells, ${SPELL_CAP}% cap`, value: toGo(hit.spell) });
  return figures;
}
