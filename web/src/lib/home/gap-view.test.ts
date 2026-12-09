import { describe, expect, it } from 'vitest';
import type { BisSlot } from '../bis/types';
import type { Item, Slot } from '../planner/types';
import { SLOTS } from '../planner/types';
import { gapView } from './gap-view';
import type { SlotUpgrade, UpgradesResult } from './upgrades';
import type { CachedUpgrades } from './upgrades-loader';

function upgrade(slot: Slot, itemId: number, gainDps: number | null): SlotUpgrade {
  const pick = {
    slot,
    item_id: itemId,
    item_name: `Item ${itemId}`,
    source: 'Scholomance',
    source_kind: 'dungeon',
    verified: true,
  } as BisSlot;
  return {
    slot,
    pick,
    wornItemId: 1,
    wornItemName: 'Old',
    wornUnknown: false,
    gainDps,
    notSimChecked: gainDps === null,
  };
}

function cached(upgrades: SlotUpgrade[], scoreUnit: UpgradesResult['scoreUnit'] = 'dps'): CachedUpgrades {
  const items = upgrades.map(
    (u) => ({ id: u.pick.item_id, name: u.pick.item_name, quality: 4, icon: 'inv_helmet_41' }) as Item,
  );
  return {
    specKey: 'warrior-fury',
    band: 60,
    result: { upgrades, alreadyBis: [], totalGainDps: 0, scoreUnit, notSimCheckedCount: 0 },
    items,
  };
}

const ELEVEN = SLOTS.slice(0, 11).map((slot, i) => upgrade(slot, 100 + i, 22.4 - i));
const GEAR = { head: 1 };

describe('gapView', () => {
  it('counts the slots not yet best in slot and sets the sim beside the full set', () => {
    const view = gapView({
      name: 'Gohogs',
      gear: GEAR,
      upgrades: cached(ELEVEN),
      currentDps: 974.8,
      fullDps: '1,053.1',
    });
    expect(view).toMatchObject({ kind: 'gap', count: 11, from: '974.8', to: '1,053.1', unit: 'DPS' });
  });

  it('lists the three biggest upgrades with their slot and gain, a ring as a Finger', () => {
    const view = gapView({
      name: 'Gohogs',
      gear: GEAR,
      upgrades: cached([
        upgrade('head', 1, 22.4),
        upgrade('finger2', 2, 12.5),
        upgrade('legs', 3, null),
        upgrade('feet', 4, 1),
      ]),
      currentDps: null,
      fullDps: '1,053.1',
    });
    if (view.kind !== 'gap') throw new Error(view.kind);
    expect(view.top.map((u) => u.line)).toEqual(['Head · +22.4 DPS', 'Finger · +12.5 DPS', 'Legs']);
    expect(view.top[0]).toMatchObject({ quality: 4, icon: 'inv_helmet_41' });
    expect(view.from).toBeNull();
  });

  it('says the gear is not imported, never an assumed set', () => {
    expect(
      gapView({ name: 'Gohogs', gear: undefined, upgrades: null, currentDps: null, fullDps: null }),
    ).toEqual({
      kind: 'no-gear',
      name: 'Gohogs',
    });
    expect(
      gapView({ name: 'Gohogs', gear: {}, upgrades: cached(ELEVEN), currentDps: 900, fullDps: null }).kind,
    ).toBe('no-gear');
  });

  it('shows nothing without a published list, and no rate figures for a tank', () => {
    expect(gapView({ name: 'A', gear: GEAR, upgrades: null, currentDps: null, fullDps: null })).toEqual({
      kind: 'none',
    });
    const tank = gapView({
      name: 'A',
      gear: GEAR,
      upgrades: cached(ELEVEN, 'tank_score'),
      currentDps: 500,
      fullDps: '1,053.1',
    });
    expect(tank).toMatchObject({ kind: 'gap', from: null, to: null, unit: 'score' });
  });
});
