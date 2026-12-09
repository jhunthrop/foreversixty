import { describe, expect, it } from 'vitest';
import {
  controlSummary,
  controlSummaryParts,
  factSegments,
  isClassSlug,
  rowElement,
  signedFigure,
  titleColor,
} from './primitives';

describe('titleColor', () => {
  it('paints a class page in its class colour, a guild in its faction colour, the rest strong', () => {
    expect(titleColor({ classSlug: 'hunter' })).toBe('var(--color-class-hunter)');
    expect(titleColor({ faction: 'horde' })).toBe('var(--color-horde)');
    expect(titleColor('strong')).toBe('var(--color-cream)');
  });

  it('knows the nine classes', () => {
    expect(isClassSlug('druid')).toBe(true);
    expect(isClassSlug('monk')).toBe(false);
  });
});

describe('controlSummary', () => {
  it("joins each group's chosen label with a middle dot", () => {
    const groups = [
      {
        label: 'Spec',
        param: 'spec',
        kind: 'segmented',
        value: 'bm',
        options: [{ value: 'bm', label: 'Beast Mastery' }],
      },
      {
        label: 'Level',
        param: 'band',
        kind: 'segmented',
        value: '20',
        options: [{ value: '20', label: '20-29' }],
      },
      {
        label: 'Race',
        param: 'race',
        kind: 'select',
        value: 'x',
        options: [{ value: 'dwarf', label: 'Dwarf' }],
      },
    ] as const;
    expect(controlSummary(groups)).toBe('Beast Mastery · 20-29');
  });
});

describe('controlSummaryParts', () => {
  it("names each group's choice, and carries a faction choice's faction for its crest", () => {
    const groups = [
      {
        label: 'Role',
        param: 'role',
        kind: 'segmented',
        value: 'dps',
        options: [{ value: 'dps', label: 'Damage' }],
      },
      {
        label: 'Faction',
        param: 'faction',
        kind: 'segmented',
        value: 'horde',
        options: [
          { value: 'alliance', label: 'Alliance', faction: 'alliance' },
          { value: 'horde', label: 'Horde', faction: 'horde' },
        ],
      },
    ] as const;
    expect(controlSummaryParts(groups)).toEqual([
      { param: 'role', label: 'Damage', faction: undefined },
      { param: 'faction', label: 'Horde', faction: 'horde' },
    ]);
  });
});

describe('rowElement', () => {
  it('is a link only with an href', () => {
    expect(rowElement('/x')).toBe('a');
    expect(rowElement(undefined)).toBe('div');
    expect(rowElement('')).toBe('div');
    expect(rowElement(undefined, true)).toBe('li');
    expect(rowElement('/x', true)).toBe('a');
  });
});

describe('signedFigure', () => {
  it('signs a gain with a plus and a loss with a true minus, and prints zero bare', () => {
    expect(signedFigure(1.84)).toBe('+1.8');
    expect(signedFigure(-1.84)).toBe('−1.8');
    expect(signedFigure(0.04)).toBe('0.0');
    expect(signedFigure(-0.04)).toBe('0.0');
  });
});

describe('factSegments', () => {
  it('keeps each fact of a source line whole, its dot with it, and reads back as the line', () => {
    const line = 'Vendor: Pix Xizzix, Booty Bay · 100 Tarnished Undermine Reals';
    expect(factSegments(line)).toEqual(['Vendor: Pix Xizzix, Booty Bay ·', '100 Tarnished Undermine Reals']);
    expect(factSegments(line).join(' ')).toBe(line);
    expect(factSegments('Crafted')).toEqual(['Crafted']);
  });
});
