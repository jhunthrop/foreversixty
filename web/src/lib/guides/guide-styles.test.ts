import { describe, expect, it } from 'vitest';
import type { SpecStyle } from '../sim/specs';
import { SPEC_BY_KEY } from '../sim/specs';
import type { DecodedTreeView } from './build-tree';
import { guideStyleViews, styleBuildBlock, stylePriorityRows } from './guide-styles';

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

  it('builds the view of an enabled style with a decoding build; the log marker stays on BiS only', () => {
    expect(guideStyleViews([MELEE, WEAVE], { weave: weaveEntry }, decode)).toEqual([
      {
        id: 'weave',
        label: 'Weave',
        code: 'FS1:ok',
        trees: TREES,
        statPriority: ['Hit', 'Agility'],
      },
    ]);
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

describe('stylePriorityRows', () => {
  const facts = (id: number) =>
    id === 20904
      ? { name: 'Aimed Shot', rank: 6, icon: 'inv_spear_07', cooldownMs: 6000 }
      : id === 75
        ? { name: 'Auto Shot', rank: 0, cooldownMs: 0 }
        : undefined;

  it('names and icons each step from the spell data, the clause from the guide', () => {
    expect(
      stylePriorityRows(
        [
          { spell: 75, clause: 'Every shot' },
          { spell: 20904, clause: 'On the shared cooldown' },
          { spell: 1, clause: 'Unknown' },
        ],
        facts,
      ),
    ).toEqual([
      { spellId: 75, name: 'Auto Shot', clause: 'Every shot' },
      { spellId: 20904, name: 'Aimed Shot', rank: 6, icon: 'inv_spear_07', clause: 'On the shared cooldown' },
    ]);
  });

  it("takes the guide's icon for a spell the data ships none for (Auto Shot), never over the data's", () => {
    expect(
      stylePriorityRows(
        [
          { spell: 75, clause: 'Every shot', icon: 'ability_whirlwind' },
          { spell: 20904, clause: 'On the shared cooldown', icon: 'ability_whirlwind' },
        ],
        facts,
      ).map((row) => row.icon),
    ).toEqual(['ability_whirlwind', 'inv_spear_07']);
  });
});
