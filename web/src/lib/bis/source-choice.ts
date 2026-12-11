// web/src/lib/bis/source-choice.ts
// The words and the set figure around the BiS page's source filters (web layout spec 2026-11-05
// §5.11). Filtering is re-picking, never hiding (source-filter.ts resolves the picks); this module
// says what was chosen, states the default rule in one line, and decides which set figure the
// head shows: the sim's own figure for the chosen sources when the file publishes one
// (`filtered_set_dps`), otherwise the unfiltered figure, labelled as the unfiltered one.
import { oneDecimal } from '../format/number';
import type { BisBandModel } from './page-model';
import { SOURCE_FILTER_KINDS } from './source-filter';
import type { SourceChoice } from './doll-view';
import { PRE_RAID_SET_KEY, isPreRaidView } from './pre-raid';
import type { BisFilteredSetKey, SourceFilterKind } from './types';

/** The checklist's words for each kind. */
export function sourceKindLabel(kind: SourceFilterKind): string {
  switch (kind) {
    case 'dungeon':
      return 'Dungeon';
    case 'raid':
      return 'Raid';
    case 'world':
      return 'World / BoE';
    case 'quest':
      return 'Quest';
    case 'crafted':
      return 'Crafted';
    case 'rep':
      return 'Reputation';
    case 'vendor':
      return 'Vendor';
    case 'pvp':
      return 'PvP';
  }
}

/** The state's kinds as the filter resolves them: a selection without Reputation turns it off
 *  entirely, so "Dungeon only" is dungeon drops only. */
export function sourceChoiceFor(on: readonly SourceFilterKind[]): SourceChoice {
  return { on };
}

/** The closed field's text: `All sources`, `Dungeon only`, `7 of 8 sources`. */
export function sourcesFieldLabel(on: readonly SourceFilterKind[], band: number): string {
  if (on.length === SOURCE_FILTER_KINDS.length) return 'All sources';
  if (isPreRaidView(band, on)) return 'Pre-raid';
  if (on.length === 1) return `${sourceKindLabel(on[0]!)} only`;
  if (on.length === 0) return 'No sources';
  return `${on.length} of ${SOURCE_FILTER_KINDS.length} sources`;
}

/** The control bar's compact Sources button: the count of kinds on, or "All sources". */
export function sourcesButtonLabel(on: readonly SourceFilterKind[]): string {
  return on.length === SOURCE_FILTER_KINDS.length ? 'All sources' : `Sources (${on.length})`;
}

/** The words inside "Re-picked (…)". */
export function choiceWords(on: readonly SourceFilterKind[], band: number): string {
  if (isPreRaidView(band, on)) return 'pre-raid';
  if (on.length === 1) return `${sourceKindLabel(on[0]!).toLowerCase()} only`;
  return 'your sources';
}

export interface SetFigure {
  value: string;
  /** The label over the figure. */
  label: string;
  /** One quiet line under the label: how far under the best set, or why it is the unfiltered one. */
  caption?: string;
  error?: number;
}

function filteredKey(on: readonly SourceFilterKind[], band: number): BisFilteredSetKey | undefined {
  if (on.length === SOURCE_FILTER_KINDS.length) return 'all';
  if (isPreRaidView(band, on)) return PRE_RAID_SET_KEY;
  if (on.length === 1 && on[0] === 'dungeon') return 'dungeon';
  return undefined;
}

/** The head's figure for the chosen sources (`changed` slots differ from the best set). */
export function setFigureFor(
  model: BisBandModel,
  on: readonly SourceFilterKind[],
  changed: number,
): SetFigure | undefined {
  const answer = model.answer;
  if (answer.figure === undefined) return undefined;
  const best: SetFigure = {
    value: answer.figure,
    label: `This set, ${answer.simmed.toLowerCase()}`,
    error: answer.error,
  };
  if (changed === 0) return best;
  const key = filteredKey(on, model.band);
  const measured = key === undefined ? undefined : answer.filtered?.[key];
  if (measured !== undefined) {
    const under = Number(answer.figure) - measured.dps;
    return {
      value: oneDecimal(measured.dps),
      label: `Set: ${choiceWords(on, model.band)}`,
      caption: `${oneDecimal(Math.abs(under))} ${model.unit} ${under >= 0 ? 'under' : 'over'} the best set`,
      error: measured.error,
    };
  }
  return {
    ...best,
    label: 'Best set, all sources',
    caption: `Your sources change ${changed} ${changed === 1 ? 'slot' : 'slots'}; that set has not been simmed yet`,
  };
}
