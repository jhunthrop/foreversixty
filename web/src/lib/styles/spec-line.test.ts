import { describe, expect, it } from 'vitest';
import type { Spec } from '../sim/specs';
import { buildStyle, specStyleLine } from './spec-line';

const survival = {
  spec: 'hunter-survival',
  class_slug: 'hunter',
  tree_index: 2,
  full_name: 'Survival Hunter',
  styles: [
    { id: 'melee', label: 'Melee', default: true, fromLevel: 1, logChecked: true, enabled: true },
    {
      id: 'weave',
      label: 'Weave',
      default: false,
      fromLevel: 60,
      logChecked: false,
      enabled: true,
      detect: { tree: 'marksmanship', treeIndex: 1, minPoints: 15 },
    },
  ],
} as unknown as Spec;
const specs = [survival];

describe('buildStyle (spec 4.5: the code says which build it is)', () => {
  it('names the style a 0/20/31 code matches at 60', () => {
    expect(buildStyle('hunter', [0, 20, 31], 60, specs)?.style.id).toBe('weave');
  });
  it('names nothing for a default build, below the level, or a switched-off style', () => {
    expect(buildStyle('hunter', [0, 5, 46], 60, specs)).toBeUndefined();
    expect(buildStyle('hunter', [0, 20, 31], 59, specs)).toBeUndefined();
    const off = [
      { ...survival, styles: survival.styles!.map((style) => ({ ...style, enabled: style.default })) },
    ] as Spec[];
    expect(buildStyle('hunter', [0, 20, 31], 60, off)).toBeUndefined();
  });
});

describe('specStyleLine', () => {
  it('reads "Survival Hunter · Weave", and the bare spec without a style', () => {
    expect(specStyleLine('Survival Hunter', 'Weave')).toBe('Survival Hunter · Weave');
    expect(specStyleLine('Survival Hunter')).toBe('Survival Hunter');
  });
});
