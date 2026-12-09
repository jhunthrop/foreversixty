// SSR render only: What to stack draws the share bars, their errors, the footer and the Hit to cap
// figures from the band (book spec 4.3); a playstyle with no weights of its own fills it with the
// guide's stat order, ranked, no figure; a band with neither says so. Where to go is a table of
// sources with the BiS count and the pieces, and the dungeons-only line under it.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import BisSide from './BisSide.svelte';
import type { BisBandModel } from '../../lib/bis/page-model';
import type { ScaleRow } from '../../lib/bis/scale-view';
import { stackPanel } from '../../lib/bis/stack-view';
import type { DollCell } from '../../lib/ui/paperdoll';

const ORDER = ['Hit', 'Critical strike', 'Attack speed', 'Agility'];

function scale(stat: string, label: string, scaleFactor: number, scaleError: number): ScaleRow {
  return {
    stat,
    label,
    scaleFactor,
    dpsPerPoint: scaleFactor * 0.312,
    scaleError,
    perPointUnit: 'DPS',
    significant: true,
    reading: 'value',
    barPercent: scaleFactor * 100,
  };
}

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

describe('BisSide What to stack', () => {
  it("lists the style's stat order, ranked, when the band has no weights", () => {
    const { body } = render(BisSide, props(model(), { statOrder: ORDER }));
    expect(body).toContain('data-testid="bis-stat-order"');
    for (const name of ORDER) expect(body).toContain(`>${name}<`);
    expect(body).not.toMatch(/\d\.\d\d/);
  });

  it('says there are no weights yet when the band has none and no order', () => {
    const { body } = render(BisSide, props(model()));
    expect(body).toContain('No weights for this spec yet.');
  });

  it('draws share bars with values and errors, the footer and Hit to cap from the band', () => {
    const rows = [scale('hit', 'Hit rating', 1, 0.08), scale('crit', 'Crit rating', 0.67, 0.004)];
    const m = model({
      rows,
      stack: stackPanel({ rows, hit: { baseline: 11, specials: 0, white: 17 }, hasteFactor: 6.5 }),
    });
    const { body } = render(BisSide, props(m, { statOrder: ORDER }));
    expect(body).toContain('bis-weight-row-hit');
    expect(body).toContain('width: 67.0%');
    expect(body).toContain('±0.08');
    expect(body).toContain('±&lt;0.01');
    expect(body).toContain('1.00 = 0.312 DPS');
    expect(body).toContain('Haste, 1% = 2.03 DPS');
    for (const text of [
      'Hit on this set',
      '11%',
      'Specials, 9% cap',
      'capped',
      'White swings, 28% cap',
      '17% to go',
    ])
      expect(body).toContain(text);
    expect(body).not.toContain('bis-stat-order');
  });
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
