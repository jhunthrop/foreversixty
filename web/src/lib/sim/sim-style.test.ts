import { describe, expect, it } from 'vitest';
import type { Spec } from './specs';
import type { BisBand, BisFile } from '../bis/types';
import { simStyleBand, simStyleFact, simStyleView, treeSplit } from './sim-style';

const melee = { id: 'melee', label: 'Melee', default: true, fromLevel: 1, logChecked: true, enabled: true };
const weave = {
  id: 'weave',
  label: 'Weave',
  default: false,
  fromLevel: 60,
  logChecked: false,
  enabled: true,
  detect: { tree: 'marksmanship', treeIndex: 1, minPoints: 15 },
};
const survival = { spec: 'hunter-survival', tree_index: 2, styles: [melee, weave] } as unknown as Spec;

describe('treeSplit', () => {
  it('sums each tree of a talents string', () => {
    expect(treeSplit('0-00530501114-500230230050220151')).toEqual([0, 20, 31]);
    expect(treeSplit('')).toEqual([]);
  });
});

describe('simStyleView (survival playstyles spec 4.3)', () => {
  it('reads the style the talents name, and a press over them', () => {
    expect(simStyleView(survival, 60, '0-00530501114-500230230050220151', null)?.value).toBe('weave');
    expect(simStyleView(survival, 60, '0-00530501114-500230230050220151', 'melee')?.value).toBe('melee');
    expect(simStyleView(survival, 60, '0-005-5002302300502201510500', null)?.value).toBe('melee');
  });

  it('is absent with the style switched off or below its level', () => {
    const off = { ...survival, styles: [melee, { ...weave, enabled: false }] } as unknown as Spec;
    expect(simStyleView(off, 60, '', null)).toBeUndefined();
    expect(simStyleView(survival, 59, '', null)).toBeUndefined();
  });
});

describe('simStyleFact', () => {
  it('says "Weave, edited" once the swapped build is changed', () => {
    expect(simStyleFact('Weave', false)).toBe('Weave');
    expect(simStyleFact('Weave', true)).toBe('Weave, edited');
  });
});

describe('simStyleBand', () => {
  const band = (setDps: number, style?: string): BisBand =>
    ({
      band: 60,
      faction: 'horde',
      set_dps: setDps,
      ...(style === undefined ? {} : { style }),
    }) as unknown as BisBand;
  const file = { bands: [band(300), band(900, 'weave')] } as unknown as BisFile;

  it("takes the style's band for a non-default style, the default's otherwise", () => {
    expect(simStyleBand(file, survival, 60, 'horde', 'weave')?.set_dps).toBe(900);
    expect(simStyleBand(file, survival, 60, 'horde', 'melee')?.set_dps).toBe(300);
    expect(
      simStyleBand({ bands: [band(300)] } as unknown as BisFile, survival, 60, 'horde', 'weave'),
    ).toBeUndefined();
  });
});
