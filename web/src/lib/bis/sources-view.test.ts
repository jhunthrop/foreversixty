import { describe, expect, it } from 'vitest';
import { dungeonsOnlyLine, sourceRows } from './sources-view';
import type { BisBandModel, BisRowModel, BisSourceInfo } from './page-model';
import type { DollCell } from '../ui/paperdoll';
import { bisBand } from '../../../tests/e2e/support/bis-file';

function pick(slot: string, id: number, info: BisSourceInfo): { row: BisRowModel; cell: DollCell } {
  return {
    row: {
      slot,
      label: slot,
      id,
      alts: [],
      sources: { [id]: info },
      filter: { slot, item_id: id, source_kind: info.kind },
    },
    cell: { slot, label: slot, item: { id, name: `Item ${id}`, quality: 4 } },
  };
}

const PICKS = [
  pick('hands', 1, {
    line: "Shadow Hunter Vosh'gajin · Blackrock Spire (55-60)",
    kind: 'dungeon',
    place: 'Blackrock Spire',
  }),
  pick('trinket1', 2, {
    line: 'Mother Smolderweb · Blackrock Spire (55-60)',
    kind: 'dungeon',
    place: 'Blackrock Spire',
  }),
  pick('head', 3, { line: 'Crafted · Blacksmithing (skill 300)', kind: 'crafted', place: 'Blacksmithing' }),
  pick('neck', 4, { line: 'Quest: In Dreams · Western Plaguelands · requires level 52', kind: 'quest' }),
  pick('back', 5, { line: 'Vendor: Pix Xizzix, Booty Bay · 75 Tarnished Undermine Reals', kind: 'vendor' }),
  pick('ring', 6, { line: 'Vendor: Pix Xizzix, Booty Bay · 75 Tarnished Undermine Reals', kind: 'vendor' }),
  pick('shoulder', 7, {
    line: 'Theramore Expeditionary Force reputation · Exalted',
    kind: 'rep',
    place: 'Theramore Expeditionary Force',
    standing: 'exalted',
  }),
  pick('waist', 8, { line: 'World drop (45-55) · BoE', kind: 'world_drop' }),
];

const MODEL = { rows: PICKS.map((entry) => entry.row) } as unknown as BisBandModel;
const CELLS = [
  ...PICKS.map((entry) => entry.cell),
  { slot: 'shirt', label: 'Shirt', item: null } as DollCell,
];

describe('sourceRows', () => {
  const rows = sourceRows(MODEL, CELLS);

  it('groups the picks by their own source, most pieces first, then by name', () => {
    expect(rows.map((row) => [row.source, row.kind, row.count])).toEqual([
      ['Blackrock Spire', 'dungeon', 2],
      ['Pix Xizzix', 'vendor', 2],
      ['Blacksmithing', 'crafted', 1],
      ['In Dreams', 'quest', 1],
      ['Theramore Expeditionary Force', 'rep', 1],
      ['World drop', 'world', 1],
    ]);
    expect(rows[0]?.items.map((item) => item.id)).toEqual([1, 2]);
  });

  it('carries the level range or zone only where the data has one', () => {
    expect(rows.find((row) => row.source === 'Blackrock Spire')?.zone).toBe('Levels 55 to 60');
    expect(rows.find((row) => row.source === 'In Dreams')?.zone).toBe('Western Plaguelands');
    expect(rows.find((row) => row.source === 'Pix Xizzix')?.zone).toBe('Booty Bay');
    expect(rows.find((row) => row.source === 'Blacksmithing')?.zone).toBeUndefined();
  });

  it('links each source to its itinerary stop', () => {
    expect(rows[0]?.anchor).toBe('stop-dungeon-blackrock-spire');
    expect(rows.find((row) => row.kind === 'quest')?.anchor).toBe('stop-quest');
  });
});

describe('dungeonsOnlyLine', () => {
  it('prices the dungeon set against this one', () => {
    expect(dungeonsOnlyLine({ dungeon: { dps: 315.1, error: 0.4, changed_slots: 16 } }, 361.8, 'DPS')).toBe(
      'Dungeons only: 315.1 DPS, 16 slots differ, 46.7 DPS below this set',
    );
  });

  it('says nothing when the dungeon set is this set or is not published', () => {
    expect(
      dungeonsOnlyLine({ dungeon: { dps: 361.8, error: 0.4, changed_slots: 0 } }, 361.8, 'DPS'),
    ).toBeUndefined();
    expect(dungeonsOnlyLine(undefined, 361.8, 'DPS')).toBeUndefined();
  });

  it('reads the published Fury band', () => {
    const band = bisBand('warrior-fury', 'alliance', 60) as unknown as {
      set_dps: number;
      filtered_set_dps?: Parameters<typeof dungeonsOnlyLine>[0];
    };
    const line = dungeonsOnlyLine(band.filtered_set_dps, band.set_dps, 'DPS');
    if (band.filtered_set_dps?.dungeon && band.filtered_set_dps.dungeon.changed_slots > 0) {
      expect(line).toMatch(/^Dungeons only: [\d,.]+ DPS, \d+ slots? differ/);
    } else expect(line).toBeUndefined();
  });
});
