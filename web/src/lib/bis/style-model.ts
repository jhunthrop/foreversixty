// web/src/lib/bis/style-model.ts
// A playstyle's numbers are its own or none (survival playstyles build review, 2026-12-07): a
// style band the ranker has not simmed yet, or a style with no band for the shown faction and
// preset, never borrows the default style's figure, weights or per-item DPS. The list keeps its
// items and the panel says why there is no number (the spec's quiet marker line).
import type { BisBandModel, BisCandidate } from './page-model';
import type { BisBand } from './types';

/** A band carries its own sim numbers: a set figure and stat weights. */
export function bandHasNumbers(band: Pick<BisBand, 'set_dps' | 'weights'>): boolean {
  return typeof band.set_dps === 'number' && band.set_dps > 0 && (band.weights?.length ?? 0) > 0;
}

const unpriced = (candidate: BisCandidate): BisCandidate => ({ id: candidate.id, delta: 0 });

/** The model without a number: no set figure, no weights, no runner-up or tournament deltas. */
export function numberlessModel(model: BisBandModel): BisBandModel {
  const {
    figure: _figure,
    error: _error,
    filtered: _filtered,
    dungeonsOnly: _dungeonsOnly,
    ...answer
  } = model.answer;
  const { raceNotes: _raceNotes, ...rest } = model;
  return {
    ...rest,
    answer,
    weights: { rows: [], note: '' },
    rows: model.rows.map((row) => ({
      ...row,
      unpriced: true,
      alts: row.alts.map(unpriced),
      ...(row.ranking === undefined ? {} : { ranking: row.ranking.map(unpriced) }),
    })),
  };
}
