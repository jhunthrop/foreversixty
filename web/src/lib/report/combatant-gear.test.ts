// web/src/lib/report/combatant-gear.test.ts
import { describe, expect, it } from 'vitest';
import fixtureSummary from '../../fixtures/report/fights/3/summary.json';
import type { Summary } from './types';
import {
  GEAR_SLOT_ORDER,
  classSlugOf,
  gearFromCombatant,
  treeRanksFromTalents,
  wornAtPull,
} from './combatant-gear';

const summary = fixtureSummary as Summary;
const tank = summary.combatants.find((row) => row.name === 'Baelgrim-Nightslayer')!;

describe('gear from a combatant', () => {
  it('maps COMBATANT_INFO’s slot order onto the planner’s slots', () => {
    expect(GEAR_SLOT_ORDER[0]).toBe('head');
    expect(GEAR_SLOT_ORDER[3]).toBeNull(); // shirt
    expect(GEAR_SLOT_ORDER[14]).toBe('back');
    expect(GEAR_SLOT_ORDER[17]).toBeNull(); // tabard
  });

  it('keeps the items that exist and drops the empty and unslotted ones', () => {
    expect(gearFromCombatant(tank.gear)).toEqual({ head: 175850, neck: 175885 });
  });
});

describe('talent ranks', () => {
  it('splits a rank-per-talent array across the trees', () => {
    expect(treeRanksFromTalents([5, 0, 3, 1, 2, 0], [3, 2, 1])).toEqual([[5, 0, 3], [1, 2], [0]]);
  });

  it('refuses an array whose length is not the class’s talent count', () => {
    // The fixture's combatant carries seven retail spell ids, not ranks.
    expect(treeRanksFromTalents(tank.talents, [3, 2, 1])).toBeNull();
    expect(treeRanksFromTalents([1, 2], [3, 2, 1])).toBeNull();
  });
});

describe('class slugs', () => {
  it('slugs the engine’s class names, and refuses one the site has no data for', () => {
    expect(classSlugOf('Warrior')).toBe('warrior');
    expect(classSlugOf('Death Knight')).toBeNull();
    expect(classSlugOf(undefined)).toBeNull();
  });
});

describe('wornAtPull', () => {
  it('keys the log’s 19 positions by paperdoll slot, shirt, ranged and tabard included, skipping empties', () => {
    const piece = (ID: number) => ({ ID, ItemLevel: 60, Enchants: null, BonusIDs: null, Gems: null });
    const gear = Array.from({ length: 19 }, (_, index) => piece(index === 1 ? 0 : 1000 + index));
    const worn = wornAtPull(gear);
    expect(worn.head?.ID).toBe(1000);
    expect(worn.neck).toBeUndefined();
    expect(worn.shirt?.ID).toBe(1003);
    expect(worn.back?.ID).toBe(1014);
    expect(worn.ranged?.ID).toBe(1017);
    expect(worn.tabard?.ID).toBe(1018);
  });
});
