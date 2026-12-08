import { describe, expect, it } from 'vitest';
import type { SpecStyle } from '../sim/specs';
import { SPEC_BY_KEY } from '../sim/specs';
import {
  STYLE_PARAM,
  detectStyle,
  guestStyleKey,
  playstyleGroup,
  resolveStyle,
  selectableStyle,
  showsMarker,
  specStyles,
  styleOf,
  styleAplName,
  styleDataKey,
  type StyleInputs,
} from './playstyle';

const MELEE: SpecStyle = {
  id: 'melee',
  label: 'Melee',
  default: true,
  fromLevel: 1,
  logChecked: true,
  enabled: true,
};
const WEAVE_ON: SpecStyle = {
  id: 'weave',
  label: 'Weave',
  default: false,
  fromLevel: 60,
  logChecked: false,
  enabled: true,
  detect: { tree: 'marksmanship', treeIndex: 1, minPoints: 15 },
};
const WEAVE_OFF: SpecStyle = { ...WEAVE_ON, enabled: false };
const ON = [MELEE, WEAVE_ON] as const;
const OFF = [MELEE, WEAVE_OFF] as const;
/** Survival's tree is the hunter's third (tree_index 2). */
const SURVIVAL = 2;
const WEAVER = [0, 20, 31];
const MELEE_HUNTER = [0, 5, 46];

function inputs(over: Partial<StyleInputs>): StyleInputs {
  return { styles: ON, level: 60, ownTree: SURVIVAL, ...over };
}

describe('the data flag (specs.json)', () => {
  it('ships Weave disabled and unchecked against logs on hunter-survival', () => {
    const styles = specStyles(SPEC_BY_KEY['hunter-survival']!);
    expect(styles.map((style) => style.id)).toEqual(['melee', 'weave']);
    expect(styles.find((style) => style.id === 'weave')).toMatchObject({ enabled: false, logChecked: false });
  });

  it('gives every other spec no styles at all', () => {
    expect(specStyles(SPEC_BY_KEY['warrior-fury']!)).toEqual([]);
  });
});

describe('resolveStyle: first match wins', () => {
  it('1. the URL beats everything', () => {
    expect(
      resolveStyle(inputs({ url: 'weave', saved: 'melee', guest: 'melee', points: MELEE_HUNTER })),
    ).toEqual({ style: 'weave', source: 'url' });
  });

  it('2. then the signed-in character’s saved choice', () => {
    expect(resolveStyle(inputs({ saved: 'weave', guest: 'melee', points: MELEE_HUNTER }))).toEqual({
      style: 'weave',
      source: 'saved',
    });
  });

  it('3. then the guest’s saved choice', () => {
    expect(resolveStyle(inputs({ guest: 'weave', points: MELEE_HUNTER }))).toEqual({
      style: 'weave',
      source: 'guest',
    });
  });

  it('a saved default is a choice too: a weaver who went back to melee stays on melee', () => {
    expect(resolveStyle(inputs({ guest: 'melee', points: WEAVER }))).toEqual({
      style: 'melee',
      source: 'guest',
    });
  });

  it('4. then the talents, by the detect rule', () => {
    expect(resolveStyle(inputs({ points: WEAVER }))).toEqual({ style: 'weave', source: 'inferred' });
    expect(resolveStyle(inputs({ points: MELEE_HUNTER }))).toEqual({ style: 'melee', source: 'default' });
  });

  it('5. else the spec’s default', () => {
    expect(resolveStyle(inputs({}))).toEqual({ style: 'melee', source: 'default' });
  });

  it('skips an unknown value and falls through to the next step', () => {
    expect(resolveStyle(inputs({ url: 'ranged', saved: 'weave' }))).toEqual({
      style: 'weave',
      source: 'saved',
    });
  });

  it('drops a style below its fromLevel: a leveling band with ?style=weave is melee', () => {
    expect(resolveStyle(inputs({ level: 40, url: 'weave', points: WEAVER }))).toEqual({
      style: 'melee',
      source: 'default',
    });
  });

  it('drops a style whose data is missing (no weave band yet)', () => {
    expect(resolveStyle(inputs({ url: 'weave', hasData: (id) => id !== 'weave' }))).toEqual({
      style: 'melee',
      source: 'default',
    });
  });

  it('a spec without styles resolves to no style', () => {
    expect(resolveStyle(inputs({ styles: [], url: 'weave' }))).toEqual({
      style: undefined,
      source: 'default',
    });
  });
});

describe('resolveStyle with the flag off', () => {
  it('never lands on a disabled style from any step', () => {
    for (const over of [{ url: 'weave' }, { saved: 'weave' }, { guest: 'weave' }, { points: WEAVER }]) {
      expect(resolveStyle(inputs({ styles: OFF, ...over }))).toEqual({ style: 'melee', source: 'default' });
    }
  });
});

describe('detectStyle', () => {
  it('needs the points in the named tree and the spec’s own tree leading', () => {
    expect(detectStyle(ON, WEAVER, SURVIVAL, 60)).toBe('weave');
    expect(detectStyle(ON, [0, 14, 37], SURVIVAL, 60)).toBeUndefined();
    expect(detectStyle(ON, [0, 31, 20], SURVIVAL, 60)).toBeUndefined();
    expect(detectStyle(ON, [0, 25, 25], SURVIVAL, 60)).toBeUndefined();
  });

  it('is off below the style’s level and while the style is disabled', () => {
    expect(detectStyle(ON, [0, 15, 20], SURVIVAL, 39)).toBeUndefined();
    expect(detectStyle(OFF, WEAVER, SURVIVAL, 60)).toBeUndefined();
  });
});

describe('selectableStyle', () => {
  it('is enabled, at or above its level, and has its data', () => {
    expect(selectableStyle(WEAVE_ON, 60)).toBe(true);
    expect(selectableStyle(WEAVE_ON, 50)).toBe(false);
    expect(selectableStyle(WEAVE_OFF, 60)).toBe(false);
    expect(selectableStyle(WEAVE_ON, 60, () => false)).toBe(false);
  });
});

describe('playstyleGroup', () => {
  it('is the ControlBar group: Melee and Weave, ?style=, melee the default', () => {
    const group = playstyleGroup(ON, 'weave', { level: 60 });
    expect(group).toEqual({
      label: 'Playstyle',
      param: STYLE_PARAM,
      kind: 'segmented',
      value: 'weave',
      defaultValue: 'melee',
      options: [
        { value: 'melee', label: 'Melee' },
        { value: 'weave', label: 'Weave' },
      ],
    });
  });

  it('shows Weave disabled with its reason while the flag is off', () => {
    const group = playstyleGroup(OFF, 'melee', { level: 60 });
    expect(group?.value).toBe('melee');
    expect(group?.options[1]).toEqual({
      value: 'weave',
      label: 'Weave',
      disabled: true,
      disabledReason: 'No weave list yet.',
    });
  });

  it('shows Weave disabled when its data is missing', () => {
    expect(
      playstyleGroup(ON, 'melee', { level: 60, hasData: (id) => id === 'melee' })?.options[1]?.disabled,
    ).toBe(true);
  });

  it('is absent below the level where a second style exists, and for a spec with one style', () => {
    expect(playstyleGroup(ON, 'melee', { level: 50 })).toBeUndefined();
    expect(playstyleGroup([], 'melee', { level: 60 })).toBeUndefined();
    expect(playstyleGroup([MELEE], 'melee', { level: 60 })).toBeUndefined();
  });
});

describe('the marker and the keys', () => {
  it('marks a style not yet checked against logs, never melee', () => {
    expect(showsMarker(ON, 'weave')).toBe(true);
    expect(showsMarker(ON, 'melee')).toBe(false);
    expect(showsMarker([MELEE, { ...WEAVE_ON, logChecked: true }], 'weave')).toBe(false);
  });

  it('keys the guest choice per spec', () => {
    expect(guestStyleKey('hunter-survival')).toBe('fs.style.hunter-survival');
  });

  it('finds a style by id', () => {
    expect(styleOf(ON, 'weave')?.label).toBe('Weave');
    expect(styleOf(ON, 'ranged')).toBeUndefined();
  });
});

describe('the style data slots', () => {
  it('keys a style beside its spec and leaves the default on the spec key', () => {
    expect(styleDataKey('hunter-survival')).toBe('hunter-survival');
    expect(styleDataKey('hunter-survival', 'weave')).toBe('hunter-survival:weave');
    expect(styleAplName('hunter-survival', 'weave')).toBe('variants/hunter-survival.weave');
    expect(styleAplName('hunter-survival')).toBe('hunter-survival');
  });
});
