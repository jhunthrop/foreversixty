import { describe, expect, it } from 'vitest';
import type { Spec } from '../sim/specs';
import { characterGearStyle, gearStyle, headStyleLabel } from './gear-style';
import type { MeCharacter } from '../account/me-types';

const weave = {
  id: 'weave',
  label: 'Weave',
  default: false,
  fromLevel: 60,
  logChecked: false,
  enabled: true,
  detect: { tree: 'marksmanship', treeIndex: 1, minPoints: 15 },
};
const melee = { id: 'melee', label: 'Melee', default: true, fromLevel: 1, logChecked: true, enabled: true };
const survival = { spec: 'hunter-survival', tree_index: 2, styles: [melee, weave] } as unknown as Spec;
const none = { url: null, guest: null, saved: null };

describe('gearStyle (survival playstyles spec 4.6)', () => {
  it('offers both styles at 60, melee by default', () => {
    const view = gearStyle(survival, 60, none)!;
    expect(view.options).toEqual([
      { value: 'melee', label: 'Melee' },
      { value: 'weave', label: 'Weave' },
    ]);
    expect(view.resolved).toEqual({ style: 'melee', source: 'default' });
  });

  it('takes the stored choice, then the talents', () => {
    expect(gearStyle(survival, 60, { ...none, saved: 'weave' })?.resolved.source).toBe('saved');
    expect(gearStyle(survival, 60, { ...none, points: [0, 20, 31] })?.resolved).toEqual({
      style: 'weave',
      source: 'inferred',
    });
  });

  it('is absent with the flag off, below the level, or for a spec with one style', () => {
    const off = { ...survival, styles: [melee, { ...weave, enabled: false }] } as unknown as Spec;
    expect(gearStyle(off, 60, none)).toBeUndefined();
    expect(gearStyle(survival, 59, none)).toBeUndefined();
    expect(gearStyle({ tree_index: 0 } as unknown as Spec, 60, none)).toBeUndefined();
    expect(gearStyle(undefined, 60, none)).toBeUndefined();
  });
});

describe('headStyleLabel', () => {
  it('names a stored or inferred style and nothing for melee by default', () => {
    expect(headStyleLabel(gearStyle(survival, 60, { ...none, saved: 'weave' }))).toBe('Weave');
    expect(headStyleLabel(gearStyle(survival, 60, { ...none, points: [0, 20, 31] }))).toBe('Weave');
    expect(headStyleLabel(gearStyle(survival, 60, none))).toBeUndefined();
    expect(headStyleLabel(undefined)).toBeUndefined();
  });
});

describe('characterGearStyle', () => {
  const noGuest = (): null => null;
  it('is absent while the weave is switched off in the shipped data', () => {
    expect(characterGearStyle('hunter-survival', 60, null, null, '', noGuest)).toBeUndefined();
    expect(characterGearStyle(null, 60, null, null, '', noGuest)).toBeUndefined();
  });
  it('stays absent whatever is stored, pressed or in the URL', () => {
    const own = { playstyle: 'weave', playstyle_source: 'saved' } as unknown as MeCharacter;
    expect(characterGearStyle('hunter-survival', 60, own, 'weave', '?style=weave', noGuest)).toBeUndefined();
  });
});
