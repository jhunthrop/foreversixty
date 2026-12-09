// SSR render only: Where to go is a table of sources with the BiS count and the pieces, and the
// dungeons-only line under it (What to stack is the frame's centre, BisStack.test.ts).
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import BisSide from './BisSide.svelte';
import type { BisBandModel } from '../../lib/bis/page-model';
import type { DollCell } from '../../lib/ui/paperdoll';

function model(
  weights: Partial<BisBandModel['weights']> = {},
  extra: Partial<BisBandModel> = {},
): BisBandModel {
  return {
    answer: { dungeonsOnly: 'Dungeons only: 315.1 DPS, 16 slots differ, 46.7 DPS below this set' },
    rows: [],
    weights: { rows: [], note: '', ...weights },
    unit: 'DPS',
    ...extra,
  } as unknown as BisBandModel;
}

const props = (m: BisBandModel, more: Record<string, unknown> = {}) => ({
  props: { model: m, cells: [] as DollCell[], build: 'b', ...more },
});

describe('BisSide Where to go', () => {
  it('is a table of sources with the BiS count, the pieces and the dungeons-only line', () => {
    const m = model(
      {},
      {
        rows: [
          {
            slot: 'hands',
            label: 'Hands',
            id: 1,
            alts: [],
            sources: {
              1: { line: 'Vosh · Blackrock Spire (55-60)', kind: 'dungeon', place: 'Blackrock Spire' },
            },
            filter: { slot: 'hands', item_id: 1, source_kind: 'dungeon' },
          },
        ],
      },
    );
    const cells: DollCell[] = [
      { slot: 'hands', label: 'Hands', item: { id: 1, name: 'Trueaim Gauntlets', quality: 3 } },
    ];
    const { body } = render(BisSide, props(m, { cells }));
    expect(body).toContain('data-testid="bis-where-table"');
    expect(body).toContain('href="#stop-dungeon-blackrock-spire"');
    expect(body).toContain('>Dungeon<');
    expect(body).toContain('Levels 55 to 60');
    expect(body).toContain('data-bis-item="1"');
    expect(body).toContain('Dungeons only: 315.1 DPS, 16 slots differ, 46.7 DPS below this set');
  });
});
