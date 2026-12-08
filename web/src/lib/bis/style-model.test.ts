import { describe, expect, it } from 'vitest';
import activeBuild from '../../data/active-build.json';
import { loadTalentFile } from '../guides/build-tree';
import { indexTalents } from '../planner/rules';
import { stackView } from './frame-view';
import { loadBisFile } from './load';
import { buildBisPageData } from './page-data';
import { setFigureFor } from './source-choice';
import { bandHasNumbers, numberlessModel } from './style-model';
import type { BisBand } from './types';

const BUILD = activeBuild.build;

function survivalModels() {
  const file = loadBisFile('hunter-survival', BUILD) ?? loadBisFile('hunter-marksmanship', BUILD);
  const talents = loadTalentFile(BUILD, 'hunter');
  if (file === null || talents === undefined) return undefined;
  const spec = file.bands[0]?.spec ?? 'hunter-marksmanship';
  return Object.values(
    buildBisPageData({ spec, classSlug: 'hunter', build: BUILD, file, talentIndex: indexTalents(talents) })
      .data.models,
  );
}

/** Every number a model's view would print: the set figure, weights, runner-up deltas. */
function printedNumbers(model: ReturnType<typeof numberlessModel>): string[] {
  const figure = setFigureFor(model, [], 0)?.value;
  const stack = stackView(model);
  return [
    ...(figure === undefined ? [] : [figure]),
    ...stack.rows.map((row) => String(row.scaleFactor)),
    ...model.weights.rows.map((row) => String(row.scaleFactor)),
    ...model.rows
      .flatMap((row) => [...row.alts, ...(row.ranking ?? [])].filter((alt) => alt.delta !== 0))
      .map(String),
  ];
}

describe('a playstyle never borrows the default style numbers (build review 2026-12-07)', () => {
  const models = survivalModels();

  it.runIf(models !== undefined)('the Weave view of a melee band renders no number from it', () => {
    const melee = models!.find((model) => model.answer.figure !== undefined)!;
    expect(printedNumbers(melee).length).toBeGreaterThan(0);
    const weave = numberlessModel(melee);
    expect(printedNumbers(weave)).toEqual([]);
    expect(weave.answer.figure).toBeUndefined();
    expect(weave.weights.hitCap).toBeUndefined();
    // The list stays: the same picks, in the same slots.
    expect(weave.rows.map((row) => row.id)).toEqual(melee.rows.map((row) => row.id));
  });
});

describe('bandHasNumbers', () => {
  it('needs a set figure and weights', () => {
    const weights = [{ stat: 'agility', scale_factor: 1 }] as unknown as BisBand['weights'];
    expect(bandHasNumbers({ set_dps: 1012.4, weights })).toBe(true);
    expect(bandHasNumbers({ set_dps: 0, weights })).toBe(false);
    expect(bandHasNumbers({ set_dps: 1012.4, weights: [] })).toBe(false);
    expect(bandHasNumbers({ weights } as unknown as BisBand)).toBe(false);
  });
});
