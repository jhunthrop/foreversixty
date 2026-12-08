import { describe, expect, it } from 'vitest';
import type { SpecStyle } from '../sim/specs';
import { SPEC_BY_KEY } from '../sim/specs';
import type { DecodedTreeView } from './build-tree';
import { guideStyleViews, styleBuildBlock } from './guide-styles';

const MELEE: SpecStyle = {
  id: 'melee',
  label: 'Melee',
  default: true,
  fromLevel: 1,
  logChecked: true,
  enabled: true,
};
const WEAVE: SpecStyle = {
  id: 'weave',
  label: 'Weave',
  default: false,
  fromLevel: 60,
  logChecked: false,
  enabled: true,
  detect: { tree: 'marksmanship', treeIndex: 1, minPoints: 15 },
};
const TREES = [{ name: 'Survival', points: 31 }] as unknown as DecodedTreeView[];
const decode = (code: string) => (code === 'FS1:ok' ? TREES : undefined);
const weaveEntry = { build: 'FS1:ok', buildWhy: 'Light weave', statPriority: ['Hit', 'Agility'] };

describe('guideStyleViews (the guide gate)', () => {
  it('shows nothing while the flag is off, even with a written build', () => {
    expect(guideStyleViews([MELEE, { ...WEAVE, enabled: false }], { weave: weaveEntry }, decode)).toEqual([]);
  });

  it('shows nothing for live hunter-survival today', () => {
    expect(
      guideStyleViews(SPEC_BY_KEY['hunter-survival']?.styles ?? [], { weave: weaveEntry }, decode),
    ).toEqual([]);
  });

  it('shows nothing for an enabled style with no build or a build that does not decode', () => {
    expect(guideStyleViews([MELEE, WEAVE], undefined, decode)).toEqual([]);
    expect(guideStyleViews([MELEE, WEAVE], { weave: { ...weaveEntry, build: 'FS1:bad' } }, decode)).toEqual(
      [],
    );
  });

  it('builds the view of an enabled style with a decoding build, marker on until logs check it', () => {
    expect(guideStyleViews([MELEE, WEAVE], { weave: weaveEntry }, decode)).toEqual([
      {
        id: 'weave',
        label: 'Weave',
        code: 'FS1:ok',
        trees: TREES,
        statNames: ['Hit', 'Agility'],
        marker: 'Weave is simmed, not yet checked against logs.',
      },
    ]);
    const checked = guideStyleViews([MELEE, { ...WEAVE, logChecked: true }], { weave: weaveEntry }, decode);
    expect(checked[0]?.marker).toBeUndefined();
  });
});

describe('styleBuildBlock', () => {
  it('is the builds lane row named by the style', () => {
    const [view] = guideStyleViews([MELEE, WEAVE], { weave: weaveEntry }, decode);
    expect(styleBuildBlock(view!)).toEqual({
      kind: 'weave',
      id: 'weave-build',
      label: 'Weave',
      code: 'FS1:ok',
      trees: TREES,
    });
  });
});
