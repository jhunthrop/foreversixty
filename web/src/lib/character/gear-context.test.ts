import { describe, expect, it } from 'vitest';
import type { BisBand, BisFile } from '../bis/types';
import { gearForBand, styledBand } from './gear-context';
import type { CharacterGearSlot } from '../gear/types';

const band = (setDps: number, style?: string): BisBand =>
  ({
    band: 60,
    faction: 'alliance',
    set_dps: setDps,
    slots: [],
    ...(style === undefined ? {} : { style }),
  }) as unknown as BisBand;

describe('styledBand (survival playstyles spec 4.6: the gap is measured against the style band)', () => {
  const file = { bands: [band(300), band(900, 'weave')] } as unknown as BisFile;

  it("reads the style's band, the default's without a style", () => {
    expect(styledBand(file, 60, 'alliance', 'weave')).toEqual({ band: file.bands[1], styleMissing: false });
    expect(styledBand(file, 60, 'alliance')).toEqual({ band: file.bands[0], styleMissing: false });
  });

  it("falls back to the default's band and says so when the style has none", () => {
    const melee = { bands: [band(300)] } as unknown as BisFile;
    expect(styledBand(melee, 60, 'alliance', 'weave')).toEqual({ band: melee.bands[0], styleMissing: true });
  });
});

describe('gearForBand (the gap against a style band)', () => {
  const trident = {
    slot: 'main_hand',
    item_id: 279910,
    item_name: "Beastslayer's Trident",
    source: 'Onyxia',
  };
  const weave = { slots: [trident, { slot: 'off_hand', item_id: 0, item_name: '' }] } as unknown as BisBand;
  const gear = [
    { slot: 'main_hand', worn: { id: 1, name: 'Old axe', item_level: 50 }, pick: null, gap: null },
    { slot: 'off_hand', worn: { id: 2, name: 'Old sword', item_level: 50 }, pick: { id: 9 }, gap: 3 },
  ] as unknown as CharacterGearSlot[];
  const pricer = { unit: 'dps' as const, price: () => 41.5 };

  it("takes the band's pick and prices its gain", () => {
    const [main, off] = gearForBand(gear, weave, pricer);
    expect(main.pick).toEqual({ id: 279910, name: "Beastslayer's Trident", source: 'Onyxia', chance: null });
    expect(main.gap).toBe(41.5);
    expect(off).toEqual({ ...gear[1], pick: null, gap: null });
  });

  it('reads no gap when the pick is worn', () => {
    const worn = [{ ...gear[0], worn: { id: 279910, name: 'x', item_level: 77 } }] as CharacterGearSlot[];
    expect(gearForBand(worn, weave, pricer)[0].gap).toBe(0);
  });
});
