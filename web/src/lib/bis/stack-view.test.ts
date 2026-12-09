import { describe, expect, it } from 'vitest';
import { errorText, hitToCap, stackFooter, stackRows } from './stack-view';
import type { ScaleRow } from './scale-view';
import { bisBand } from '../../../tests/e2e/support/bis-file';
import type { BisHitToCap } from './types';

function row(stat: string, scaleFactor: number, scaleError: number, significant = true): ScaleRow {
  return {
    stat,
    label: stat,
    scaleFactor,
    dpsPerPoint: scaleFactor * 0.312,
    scaleError,
    perPointUnit: 'DPS',
    significant,
    reading: significant ? 'value' : 'not-significant',
    barPercent: scaleFactor * 100,
  };
}

const ROWS = [
  row('agility', 0.5, 0.03),
  row('hit', 1, 0.08),
  row('crit', 0.67, 0.05),
  row('strength', 0.32, 0.004),
  row('stamina', 0.2, 0.01),
  row('spirit', 0.9, 0.5, false),
];

describe('stackRows', () => {
  it('keeps the top four significant stats, loudest first, each a share of the top', () => {
    const rows = stackRows(ROWS);
    expect(rows.map((entry) => entry.stat)).toEqual(['hit', 'crit', 'agility', 'strength']);
    expect(rows[0]).toEqual({ stat: 'hit', label: 'hit', share: 1, value: '1.00', error: '±0.08' });
    expect(rows[1]?.share).toBeCloseTo(0.67);
  });

  it('writes an error under a hundredth as ±<0.01', () => {
    expect(stackRows(ROWS)[3]?.error).toBe('±<0.01');
    expect(errorText(0.01)).toBe('±0.01');
  });

  it('is empty when nothing is significant', () => {
    expect(stackRows([row('spirit', 1, 1, false)])).toEqual([]);
  });
});

describe('stackFooter', () => {
  it('prices 1.00, haste per 1% and Expertise to cap from the data', () => {
    expect(stackFooter({ rows: ROWS, hasteFactor: 6.5, expertiseToCap: 6.5 })).toEqual([
      { kind: 'unit', text: '1.00 = 0.312 DPS' },
      { kind: 'haste', text: 'Haste, 1% = 2.03 DPS' },
      { kind: 'expertise', text: 'Expertise 6.5 to cap' },
    ]);
  });

  it("adds a tank's parry distance to the expertise line", () => {
    expect(
      stackFooter({ rows: ROWS, expertiseToCap: 4.5, expertiseParry: 12.000000000000002 }).at(-1),
    ).toEqual({
      kind: 'expertise',
      text: 'Expertise 4.5 to cap, 12 for parry',
    });
  });

  it('leaves out what the band does not publish', () => {
    expect(stackFooter({ rows: ROWS })).toEqual([{ kind: 'unit', text: '1.00 = 0.312 DPS' }]);
    expect(stackFooter({ rows: [] })).toEqual([]);
  });
});

describe('hitToCap', () => {
  it('reads a dual wielder as three figures', () => {
    expect(hitToCap({ baseline: 11, specials: 0, white: 17 })).toEqual([
      { label: 'Hit on this set', value: '11%' },
      { label: 'Specials, 9% cap', value: 'capped' },
      { label: 'White swings, 28% cap', value: '17% to go' },
    ]);
  });

  it('reads a caster against the spell cap', () => {
    expect(hitToCap({ kind: 'spell', baseline: 2, spell: 14 })).toEqual([
      { label: 'Hit on this set', value: '2%' },
      { label: 'Spells, 16% cap', value: '14% to go' },
    ]);
  });

  it('is empty with no hit table', () => {
    expect(hitToCap(null)).toEqual([]);
  });

  it('reads the published Fury band: the set hit and each distance add up to the caps', () => {
    const hit = bisBand('warrior-fury', 'alliance', 60).hit_to_cap as BisHitToCap & { white?: number };
    const figures = hitToCap(hit);
    expect(figures[0]).toEqual({ label: 'Hit on this set', value: `${hit.baseline}%` });
    expect(figures.map((figure) => figure.label)).toContain('White swings, 28% cap');
    if (hit.kind === undefined && hit.specials > 0) expect(hit.baseline + hit.specials).toBeCloseTo(9);
    if (hit.kind === undefined && hit.white !== undefined && hit.white > 0)
      expect(hit.baseline + hit.white).toBeCloseTo(28);
  });
});
