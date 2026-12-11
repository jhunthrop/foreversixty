// web/src/components/sim/tools/ComboResults.test.ts
// The ranking's rows, the within-error note and the talents-mode note, from a static render
// (`svelte/server`), the same pattern `StatWeights.test.ts` and `DropResults.test.ts` use.
//
// The fixture (`bulk-result.json`, shared with `combos.test.ts`) carries a two-item combo,
// three single-item combos, a talents-only combo, and a set+consumes combo with no item at
// all -- so this exercises the real component wiring rather than a hand-picked happy path.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import bulkResultJson from '../../../fixtures/sim/bulk-result.json';
import itemsJson from '../../../fixtures/build-data/items/warrior.json';
import setsJson from '../../../fixtures/build-data/sets.json';
import type { Item, ItemSet } from '../../../lib/game/types';
import type { BulkResult } from '../../../lib/sim/bulk-types';
import { comboRows } from '../../../lib/sim/combos';
import { bulkCopy } from '../../../lib/sim/copy';
import { poolQualityCopy } from '../../../lib/sim/pool-quality-copy';
import type { Combo } from '../../../lib/sim/bulk-types';
import ComboResults from './ComboResults.svelte';

const result = bulkResultJson as unknown as BulkResult;
const items: ReadonlyMap<number, Item> = new Map(
  (itemsJson.items as unknown as Item[]).map((item) => [item.id, item]),
);
const sets = setsJson as unknown as ItemSet[];

function renderCombos(overrides: Partial<BulkResult> = {}): string {
  const { body } = render(ComboResults, {
    props: {
      result: { ...result, ...overrides },
      items,
      sets,
      treeVersion: 'test-build',
      partial: false,
      onsave: async () => null,
    },
  });
  return body;
}

/**
 * Each row's own StatRow, from its `<div role="row" data-testid="sim-combo-row">` to the
 * first `</div>` after it: the close of the name cell's sub line, the row's one nested div
 * that holds content (SubstitutionChips renders only spans). So a segment carries the
 * changed items and never runs on into the next row.
 */
function rowSegments(body: string): string[] {
  const marker = 'data-testid="sim-combo-row"';
  const segments: string[] = [];
  let cursor = 0;
  for (;;) {
    const markerIndex = body.indexOf(marker, cursor);
    if (markerIndex === -1) break;
    const openIndex = body.lastIndexOf('<div', markerIndex);
    const closeIndex = body.indexOf('</div>', markerIndex);
    segments.push(body.slice(openIndex, closeIndex + '</div>'.length));
    cursor = closeIndex + 1;
  }
  return segments;
}

describe('ComboResults: the ranking', () => {
  it('renders one row per combo', () => {
    expect(rowSegments(renderCombos())).toHaveLength(comboRows(result).length);
  });

  it('links no row to the planner and offers no game code (raid first)', () => {
    const body = renderCombos();
    expect(body).not.toContain('/planner');
    expect(body).not.toContain('sim-combo-plan-it-');
    expect(body).not.toContain('sim-copy-addon');
  });

  it('names the leader’s within-error group in visible text on its rows', () => {
    const body = renderCombos();
    const rows = comboRows(result);
    const segments = rowSegments(body);
    rows.forEach((row, index) => {
      if (row.withinError) expect(segments[index]).toContain(bulkCopy.withinError);
    });
  });
});

/**
 * newcomer round 4 (review.md:83-110) / dps D25-pattern: "too close to separate" used to
 * print under every result with more than one row, whatever the actual gap. Two synthetic
 * results -- a clear gap and an overlapping pair -- prove the note is now conditioned on
 * `closestOverlappingPair`, not just row count. Fixed at the component boundary, which is
 * also what SavedCombos.svelte (the saved read-only view) shares.
 */
describe('ComboResults: "too close to separate" only when it is true (newcomer r4)', () => {
  function combo(itemId: number, slot: string, name: string, mean: number, error: number): Combo {
    const estimate = { mean, stddev: error * 10, error, min: mean - error, max: mean + error };
    return {
      substitutions: [{ kind: 'item', slot, item_id: itemId, name }],
      dps: estimate,
      delta: estimate,
      group: 0,
    };
  }

  it('shows no note over a clear gap, matching the round-4 repro numbers', () => {
    const combos = [
      combo(16963, 'head', 'Your current build', 0, 1.6),
      combo(16966, 'shoulder', 'Build 1', -239, 1.5),
    ];
    const body = renderCombos({ combos });
    expect(body).not.toContain('sim-within-error-note');
  });

  it('shows the note, naming both rows, when an adjacent pair overlaps', () => {
    const combos = [
      combo(16963, 'head', 'Your current build', 100, 5),
      combo(16966, 'shoulder', 'Build 1', 98, 5),
    ];
    const body = renderCombos({ combos });
    expect(body).toContain('data-testid="sim-within-error-note"');
    expect(body).toContain(poolQualityCopy.withinErrorNoteNaming('Your current build', 'Build 1'));
  });
});

/**
 * newcomer round 4: the same pasted build read 681 ± 6.9 in the editor's own preview and
 * 400 in this table -- both correct (gear differs by design in talents mode), never
 * explained. The note fires only for a talents-mode result.
 */
describe('ComboResults: talents-mode gear-locked note (newcomer r4)', () => {
  it('shows the note when the request is talents mode', () => {
    const body = renderCombos({
      request: { ...result.request, bulk: { ...result.request.bulk!, mode: 'talents' } },
    });
    expect(body).toContain(poolQualityCopy.talentsGearLockedNote);
  });

  it('does not show the note for gear mode (the fixture’s own default)', () => {
    const body = renderCombos();
    expect(body).not.toContain(poolQualityCopy.talentsGearLockedNote);
  });
});
