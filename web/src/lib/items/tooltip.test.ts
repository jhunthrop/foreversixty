// web/src/lib/items/tooltip.test.ts
import { describe, expect, it } from 'vitest';
import type { Item, ItemSet } from '../planner/types';
import type { LootFile } from '../sim/loot';
import { itemTooltipModel, type ItemTooltipSources } from './tooltip';

function item(overrides: Partial<Item> = {}): Item {
  return {
    id: 1,
    name: 'Test Item',
    icon: 'inv_test',
    slot: 'chest',
    quality: 4,
    required_level: 60,
    item_level: 76,
    armor: 400,
    stats: { stamina: 20, strength: 18 },
    set_id: null,
    unique: false,
    ...overrides,
  };
}

const NO_SOURCES: ItemTooltipSources = { loot: { sources: [] }, sets: [] };

describe('itemTooltipModel', () => {
  it('carries the plain fields straight off the row', () => {
    const model = itemTooltipModel(item(), NO_SOURCES);
    expect(model.id).toBe(1);
    expect(model.name).toBe('Test Item');
    expect(model.quality).toBe(4);
    expect(model.icon).toBe('inv_test');
    expect(model.itemLevel).toBe(76);
    expect(model.requiredLevel).toBe(60);
    expect(model.unique).toBe(false);
  });

  it('defaults clientUnconfirmed to false when the row carries no such field', () => {
    expect(itemTooltipModel(item(), NO_SOURCES).clientUnconfirmed).toBe(false);
  });

  it('keeps the 1.12 tag on a client-confirmed item whose numbers are still classic-db', () => {
    const row = item({ client_unconfirmed: false, stats_source: 'classic-db' });
    expect(itemTooltipModel(row, NO_SOURCES).clientUnconfirmed).toBe(true);
  });

  it('carries clientUnconfirmed straight off the row when the row is a classic-db-only item', () => {
    expect(itemTooltipModel(item({ client_unconfirmed: true }), NO_SOURCES).clientUnconfirmed).toBe(true);
  });

  // Round 19: a libram, totem or idol is a Relic in the game's own tooltip, whoever reads it,
  // with its kind on the right; a bow or wand stays Ranged.
  it('labels a relic item Relic with its kind, and a ranged weapon Ranged', () => {
    const relic = (subclass: number) =>
      itemTooltipModel(
        item({ slot: 'ranged', armor: 0, class_id: 4, subclass_id: subclass, inventory_type: 28 }),
        NO_SOURCES,
      );
    expect(relic(7).slotLabel).toBe('Relic');
    expect(relic(7).typeLabel).toBe('Libram');
    expect(relic(8).typeLabel).toBe('Idol');
    expect(relic(9).typeLabel).toBe('Totem');
    const bow = item({
      slot: 'ranged',
      armor: 0,
      damage_min: 1,
      damage_max: 2,
      speed: 1,
      inventory_type: 15,
    });
    expect(itemTooltipModel(bow, NO_SOURCES).slotLabel).toBe('Ranged');
  });

  it('labels a known slot and falls back to the alias table for finger/trinket', () => {
    expect(itemTooltipModel(item({ slot: 'chest' }), NO_SOURCES).slotLabel).toBe('Chest');
    expect(itemTooltipModel(item({ slot: 'finger' }), NO_SOURCES).slotLabel).toBe('Finger');
    expect(itemTooltipModel(item({ slot: 'trinket' }), NO_SOURCES).slotLabel).toBe('Trinket');
  });

  it('renders stats in STAT_KEYS order, skipping zero and absent stats, armor excluded', () => {
    const model = itemTooltipModel(
      item({ stats: { crit: 14, strength: 18, stamina: 20, hit: 0 } }),
      NO_SOURCES,
    );
    // STAT_KEYS order: strength, agility, stamina, ..., crit, hit, ...
    expect(model.stats).toEqual(['+18 Strength', '+20 Stamina', '+14 Critical Strike Rating']);
  });

  it('renders school spell damage and spell penetration (Elemental Mage Staff)', () => {
    const model = itemTooltipModel(
      item({ stats: { intellect: 26, fire_power: 100, frost_power: 100, spell_penetration: 8 } }),
      NO_SOURCES,
    );
    expect(model.stats).toEqual([
      '+26 Intellect',
      'Equip: Decreases the magical resistances of your spell targets by 8.',
      'Equip: Increases damage done by Fire spells and effects by up to 100.',
      'Equip: Increases damage done by Frost spells and effects by up to 100.',
    ]);
  });

  it('leaves feral attack power to the effect text that states it (Mace of Unending Life)', () => {
    const model = itemTooltipModel(
      item({
        stats: { stamina: 15, feral_attack_power: 140 },
        effect_text: '+140 Attack Power in Cat, Bear, and Dire Bear forms only.',
      }),
      NO_SOURCES,
    );
    expect(model.stats).toEqual(['+15 Stamina']);
    expect(model.effectText).toBe('+140 Attack Power in Cat, Bear, and Dire Bear forms only.');
  });

  it("states feral attack power in the client's druid-forms sentence when the effect text does not", () => {
    const model = itemTooltipModel(item({ stats: { stamina: 15, feral_attack_power: 140 } }), NO_SOURCES);
    expect(model.stats).toEqual([
      '+15 Stamina',
      'Equip: +140 Attack Power in Cat, Bear, and Dire Bear forms only.',
    ]);
    expect(model.stats.join(' ')).not.toContain('Feral attack power');
  });

  it('shows armor only when the row carries some', () => {
    expect(itemTooltipModel(item({ armor: 400 }), NO_SOURCES).armor).toBe(400);
    expect(itemTooltipModel(item({ armor: 0 }), NO_SOURCES).armor).toBeNull();
  });

  it('builds a weapon line from damage, speed and dps, and omits it for non-weapons', () => {
    const sword = item({
      slot: 'main_hand',
      armor: 0,
      damage_min: 63,
      damage_max: 95,
      speed: 3.3,
      dps: 23.94,
      two_hand: false,
    });
    const model = itemTooltipModel(sword, NO_SOURCES);
    expect(model.weapon).toEqual({
      damageRange: '63 - 95 Damage',
      speed: 'Speed 3.30',
      dps: '(23.9 damage per second)',
    });
    expect(itemTooltipModel(item(), NO_SOURCES).weapon).toBeNull();
  });

  it('prints the slot line as the client does: inventory type left, weapon type right', () => {
    // Persuader (22384) and Ironwood Blade (279259): Item.csv class 2, subclass 4 and 7,
    // inventory type 13. Arcanite Reaper (12784): subclass 1, inventory type 17.
    const weapon = (overrides: Partial<Item>) =>
      itemTooltipModel(
        item({
          slot: 'main_hand',
          armor: 0,
          damage_min: 1,
          damage_max: 2,
          speed: 1,
          class_id: 2,
          ...overrides,
        }),
        NO_SOURCES,
      );
    const persuader = weapon({ subclass_id: 4, inventory_type: 13 });
    expect([persuader.slotLabel, persuader.typeLabel]).toEqual(['One-Hand', 'Mace']);
    const ironwood = weapon({ subclass_id: 7, inventory_type: 13 });
    expect([ironwood.slotLabel, ironwood.typeLabel]).toEqual(['One-Hand', 'Sword']);
    const reaper = weapon({ subclass_id: 1, inventory_type: 17, two_hand: true });
    expect([reaper.slotLabel, reaper.typeLabel]).toEqual(['Two-Hand', 'Axe']);
    const mainOnly = weapon({ subclass_id: 15, inventory_type: 21 });
    expect([mainOnly.slotLabel, mainOnly.typeLabel]).toEqual(['Main Hand', 'Dagger']);
    const offOnly = weapon({ slot: 'off_hand', subclass_id: 13, inventory_type: 22 });
    expect([offOnly.slotLabel, offOnly.typeLabel]).toEqual(['Off Hand', 'Fist Weapon']);
    const crossbow = weapon({ slot: 'ranged', subclass_id: 18, inventory_type: 26 });
    expect([crossbow.slotLabel, crossbow.typeLabel]).toEqual(['Ranged', 'Crossbow']);
  });

  it('labels shields from fields the row actually carries, nothing invented', () => {
    const shield = item({ slot: 'off_hand', armor: 300 });
    const plainChest = item({ slot: 'chest', armor: 400 });
    // A weapon row with no class or subclass: no type, never a guess.
    const bare = item({ slot: 'main_hand', armor: 0, damage_min: 1, damage_max: 2, speed: 1 });
    expect(itemTooltipModel(shield, NO_SOURCES).typeLabel).toBe('Shield');
    expect(itemTooltipModel(bare, NO_SOURCES).typeLabel).toBeUndefined();
    // No class/subclass id in the published row -- undefined, never a guessed material.
    expect(itemTooltipModel(plainChest, NO_SOURCES).typeLabel).toBeUndefined();
  });

  it('trims and collapses whitespace in effect text, and is null when the row has none', () => {
    expect(
      itemTooltipModel(item({ effect_text: '  Blasts a target for 85 Arcane damage. \r\n' }), NO_SOURCES)
        .effectText,
    ).toBe('Blasts a target for 85 Arcane damage.');
    expect(itemTooltipModel(item({ effect_text: '' }), NO_SOURCES).effectText).toBeNull();
    expect(itemTooltipModel(item(), NO_SOURCES).effectText).toBeNull();
  });

  it('names the set from set_id, and is null for an unset or unknown set', () => {
    const sets: ItemSet[] = [{ id: 550, name: 'Battlegear of Wrath', item_ids: [16963], bonuses: [] }];
    const sources: ItemTooltipSources = { loot: { sources: [] }, sets };
    expect(itemTooltipModel(item({ set_id: 550 }), sources).setName).toBe('Battlegear of Wrath');
    expect(itemTooltipModel(item({ set_id: null }), sources).setName).toBeNull();
    expect(itemTooltipModel(item({ set_id: 999 }), sources).setName).toBeNull();
  });

  it('names a raid boss, a dungeon boss, a vendor/world/zone source, a crafted profession, a reputation standing and a pvp rank', () => {
    const loot: LootFile = {
      sources: [
        {
          id: 'raid:molten-core',
          kind: 'raid',
          name: 'Molten Core',
          bosses: [{ id: 'raid:molten-core:12118', name: 'Ragnaros', items: [1] }],
        },
        { id: 'vendor:some-vendor', kind: 'vendor', name: 'Some Vendor', items: [2] },
        {
          id: 'crafted:blacksmithing',
          kind: 'crafted',
          name: 'Made item',
          profession: 'blacksmithing',
          items: [3],
        },
        {
          id: 'rep:argent-dawn:exalted',
          kind: 'rep',
          name: 'Argent Dawn',
          standing: 'exalted',
          items: [4],
        },
        {
          id: 'pvp:rank-10:horde',
          kind: 'pvp',
          name: 'Rank 10 (Horde)',
          rank: 10,
          faction: 'horde',
          items: [5],
        },
      ],
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 1 }), sources).sourceLines).toEqual(['Molten Core: Ragnaros']);
    expect(itemTooltipModel(item({ id: 2 }), sources).sourceLines).toEqual(['Some Vendor']);
    expect(itemTooltipModel(item({ id: 3 }), sources).sourceLines).toEqual([
      'Crafted: Blacksmithing · Made item',
    ]);
    expect(itemTooltipModel(item({ id: 4 }), sources).sourceLines).toEqual(['Argent Dawn: Exalted']);
    // Rank 10 is Blizzard's client RequiredPVPRank; Horde's own in-game title for it is
    // "Stone Guard" (pvpRankTitle(horde, 10) === HORDE_PVP_TITLES[5]).
    expect(itemTooltipModel(item({ id: 5 }), sources).sourceLines).toEqual([
      'PvP rank 6 · Stone Guard · Horde',
    ]);
  });

  it('skips a rank quartermaster vendor line when a pvp source already names the same item', () => {
    // Fourth wow-player sweep, item 2: Captain O'Neal's own vendor row
    // duplicates pvp:rank-18:alliance's item list verbatim -- the tooltip
    // must say "PvP rank 14 · Grand Marshal · Alliance" once, not that AND
    // a redundant bare "Captain O'Neal" line for the same purchase.
    const loot: LootFile = {
      sources: [
        { id: 'vendor:12782', kind: 'vendor', name: "Captain O'Neal", items: [6] },
        {
          id: 'pvp:rank-18:alliance',
          kind: 'pvp',
          name: 'Rank 18 (Alliance)',
          rank: 18,
          faction: 'alliance',
          items: [6],
        },
      ],
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 6 }), sources).sourceLines).toEqual([
      'PvP rank 14 · Grand Marshal · Alliance',
    ]);
  });

  it('reads "Crafted: Blacksmithing", never "Blacksmithing (blacksmithing)", when the source name is the profession (every real crafted source today)', () => {
    const loot: LootFile = {
      sources: [
        {
          id: 'crafted:blacksmithing',
          kind: 'crafted',
          name: 'Blacksmithing',
          profession: 'blacksmithing',
          items: [8],
        },
      ],
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 8 }), sources).sourceLines).toEqual(['Crafted: Blacksmithing']);
  });

  it('still names an ordinary vendor with no matching pvp source', () => {
    const loot: LootFile = {
      sources: [{ id: 'vendor:some-vendor', kind: 'vendor', name: 'Some Vendor', items: [7] }],
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 7 }), sources).sourceLines).toEqual(['Some Vendor']);
  });

  it('falls back to the source name for a pvp source missing rank or faction (should not happen on real data)', () => {
    const loot: LootFile = {
      sources: [{ id: 'pvp:rank-10', kind: 'pvp', name: 'Rank 10', items: [5] }],
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 5 }), sources).sourceLines).toEqual(['Rank 10']);
  });

  it('adds one line per quest reward, named with its faction', () => {
    const loot: LootFile = {
      sources: [],
      quests: {
        '744': [{ quest_id: 53, name: 'Sweet Amber', faction: 'alliance', min_level: 40, level: 44 }],
      },
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 744 }), sources).sourceLines).toEqual(['Sweet Amber (Alliance)']);
  });

  it('has no source lines when the item is not in the loot file', () => {
    expect(itemTooltipModel(item({ id: 42 }), NO_SOURCES).sourceLines).toEqual([]);
  });

  it('collapses a world or world_drop source to one "World drop" line, the two kinds treated identically', () => {
    const loot: LootFile = {
      sources: [
        { id: 'world:1', kind: 'world', name: 'Whatever this build calls it', items: [1] },
        // Not yet a real LootKind on LootSource's own type (the parallel lane's own
        // migration) -- cast the same way a build straight off that lane's pipeline would
        // arrive, so this proves the defensive read rather than assuming it away.
        {
          id: 'world:2',
          kind: 'world_drop' as LootFile['sources'][number]['kind'],
          name: 'Elsewhere',
          items: [2],
        },
      ],
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 1 }), sources).sourceLines).toEqual(['World drop']);
    expect(itemTooltipModel(item({ id: 2 }), sources).sourceLines).toEqual(['World drop']);
  });

  it('appends a world source’s level range when the row carries one, defensively (no typed field for it yet)', () => {
    const loot: LootFile = {
      sources: [
        {
          id: 'world_drop:20-30',
          kind: 'world_drop',
          name: 'World drop',
          items: [1],
          level_min: 20,
          level_max: 30,
        },
      ],
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 1 }), sources).sourceLines).toEqual([
      'World drop (BoE) · mob levels 20-30',
    ]);
  });

  it('puts a boss line’s known drop chance in the line as "(N%)"', () => {
    const loot: LootFile = {
      sources: [
        {
          id: 'raid:molten-core',
          kind: 'raid',
          name: 'Molten Core',
          bosses: [
            { id: 'raid:molten-core:12118', name: 'Ragnaros', items: [1], item_chances: { '1': 19.6 } },
          ],
        },
      ],
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 1 }), sources).sourceLines).toEqual(['Molten Core: Ragnaros (20%)']);
  });

  it('ranks bosses and quests ahead of vendor/crafted/rep/pvp lines, known chance descending within that group', () => {
    const loot: LootFile = {
      sources: [
        { id: 'vendor:some-vendor', kind: 'vendor', name: 'Some Vendor', items: [1] },
        {
          id: 'raid:molten-core',
          kind: 'raid',
          name: 'Molten Core',
          bosses: [{ id: 'raid:molten-core:a', name: 'Low Chance', items: [1], item_chances: { '1': 5 } }],
        },
      ],
      quests: { '1': [{ quest_id: 9, name: 'A Reward', faction: 'alliance', min_level: 1, level: 5 }] },
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 1 }), sources).sourceLines).toEqual([
      'Molten Core: Low Chance (5%)',
      'A Reward (Alliance)',
      'Some Vendor',
    ]);
  });

  it('orders two known-chance boss lines by chance descending', () => {
    const loot: LootFile = {
      sources: [
        {
          id: 'raid:molten-core',
          kind: 'raid',
          name: 'Molten Core',
          bosses: [{ id: 'raid:molten-core:a', name: 'Low Chance', items: [1], item_chances: { '1': 5 } }],
        },
        {
          id: 'raid:blackwing-lair',
          kind: 'raid',
          name: 'Blackwing Lair',
          bosses: [
            { id: 'raid:blackwing-lair:b', name: 'High Chance', items: [1], item_chances: { '1': 40 } },
          ],
        },
      ],
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 1 }), sources).sourceLines).toEqual([
      'Blackwing Lair: High Chance (40%)',
      'Molten Core: Low Chance (5%)',
    ]);
  });

  it('caps the source block at 3 lines and folds the rest into "and N more"', () => {
    const loot: LootFile = {
      sources: [
        { id: 'vendor:1', kind: 'vendor', name: 'Vendor One', items: [1] },
        { id: 'vendor:2', kind: 'vendor', name: 'Vendor Two', items: [1] },
        { id: 'vendor:3', kind: 'vendor', name: 'Vendor Three', items: [1] },
        { id: 'vendor:4', kind: 'vendor', name: 'Vendor Four', items: [1] },
        { id: 'vendor:5', kind: 'vendor', name: 'Vendor Five', items: [1] },
      ],
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 1 }), sources).sourceLines).toEqual([
      'Vendor One',
      'Vendor Two',
      'Vendor Three',
      'and 2 more',
    ]);
  });

  it('drops a duplicate line when two quest entries render identically', () => {
    // A neutral ("both") quest reward can appear as two separate entries in loot.json (one
    // recorded per side that can pick it up) that both humanise to the exact same line --
    // ItemTooltip.svelte keys its `{#each sourceLines as line (line)}` by the line's own
    // text, and a duplicate key there throws instead of rendering, so this must collapse to
    // one line rather than reach the component twice.
    const loot: LootFile = {
      sources: [],
      quests: {
        '19972': [
          { quest_id: 1, name: "Rare Fish - Keefer's Angelfish", faction: 'both', min_level: 1, level: 5 },
          { quest_id: 1, name: "Rare Fish - Keefer's Angelfish", faction: 'both', min_level: 1, level: 5 },
        ],
      },
    };
    const sources: ItemTooltipSources = { loot, sets: [] };
    expect(itemTooltipModel(item({ id: 19972 }), sources).sourceLines).toEqual([
      "Rare Fish - Keefer's Angelfish (Both)",
    ]);
  });
});

describe('statLines sign', () => {
  it('prints a drop chance under 1% as "(<1%)", never "(0%)"', () => {
    const loot: LootFile = {
      sources: [
        {
          id: 'raid:molten-core',
          kind: 'raid',
          name: 'Molten Core',
          bosses: [{ id: 'raid:molten-core:a', name: 'Lucifron', items: [1], item_chances: { '1': 0.3 } }],
        },
      ],
    };
    expect(itemTooltipModel(item({ id: 1 }), { loot, sets: [] }).sourceLines).toEqual([
      'Molten Core: Lucifron (<1%)',
    ]);
  });

  it('words a percent stat as the client does, after the flat stats', () => {
    const shoulders = item({
      stats: { stamina: 9, hit: 2, attack_power: 24 },
      percent_stats: { hit: 2 },
    });
    expect(itemTooltipModel(shoulders, NO_SOURCES).stats).toEqual([
      '+9 Stamina',
      'Equip: Improves your chance to hit by 2%.',
      'Equip: +24 Attack Power.',
    ]);
    const all = item({
      stats: { crit: 1, dodge: 1, parry: 2, block: 3, defense: 7 },
      percent_stats: { crit: 1, dodge: 1, parry: 2, block: 3, defense: 7 },
    });
    expect(itemTooltipModel(all, NO_SOURCES).stats).toEqual([
      'Equip: Improves your chance to get a critical strike by 1%.',
      'Equip: Increased Defense +7.',
      'Equip: Increases your chance to dodge an attack by 1%.',
      'Equip: Increases your chance to parry an attack by 2%.',
      'Equip: Increases your chance to block attacks with a shield by 3%.',
    ]);
  });

  it('keeps a rating stat flat when the row marks no percent', () => {
    expect(itemTooltipModel(item({ stats: { hit: 20 }, percent_stats: {} }), NO_SOURCES).stats).toEqual([
      '+20 Hit Rating',
    ]);
  });

  it('prints expertise rating the items JSON carries as a white line', () => {
    // Expertise rating (ItemSparse stat 37; Waywatcher Gauntlets 240081 carry 20) reaches
    // the items JSON since round 16; the tooltip dropped it (sim audit round 17).
    const gauntlets = item({ stats: { agility: 14, stamina: 10, hit: 10, expertise: 20 } });
    expect(itemTooltipModel(gauntlets, NO_SOURCES).stats).toEqual([
      '+14 Agility',
      '+10 Stamina',
      '+10 Hit Rating',
      '+20 Expertise',
    ]);
  });

  it('says how the item binds when the row states it', () => {
    expect(itemTooltipModel(item({ bonding: 'pickup' }), NO_SOURCES).bindLabel).toBe('Binds when picked up');
    expect(itemTooltipModel(item({ bonding: 'equip' }), NO_SOURCES).bindLabel).toBe('Binds when equipped');
    expect(itemTooltipModel(item({ bonding: 'use' }), NO_SOURCES).bindLabel).toBe('Binds when used');
    expect(itemTooltipModel(item({ bonding: 'quest' }), NO_SOURCES).bindLabel).toBe('Quest Item');
    expect(itemTooltipModel(item({ bonding: null }), NO_SOURCES).bindLabel).toBeNull();
    expect(itemTooltipModel(item(), NO_SOURCES).bindLabel).toBeNull();
  });

  it('names the armour type beside the slot when the row states it', () => {
    expect(itemTooltipModel(item({ armor_type: 'leather' }), NO_SOURCES).typeLabel).toBe('Leather');
    expect(itemTooltipModel(item({ armor_type: 'plate' }), NO_SOURCES).typeLabel).toBe('Plate');
    const shield = item({ slot: 'off_hand', armor: 300, armor_type: null });
    expect(itemTooltipModel(shield, NO_SOURCES).typeLabel).toBe('Shield');
  });

  it('prints a cloak as "Back" with "Cloth" on the right, as the Classic client does', () => {
    const cape = itemTooltipModel(
      item({ slot: 'back', armor: 37, armor_type: 'cloth', bonding: 'pickup' }),
      NO_SOURCES,
    );
    expect([cape.slotLabel, cape.typeLabel, cape.bindLabel]).toEqual([
      'Back',
      'Cloth',
      'Binds when picked up',
    ]);
  });

  it("prints spell power as the client's one green damage-and-healing sentence", () => {
    const cape = item({ stats: { stamina: 4, spell_power: 14, healing: 14 } });
    expect(itemTooltipModel(cape, NO_SOURCES).stats).toEqual([
      '+4 Stamina',
      'Equip: Increases damage and healing done by magical spells and effects by up to 14.',
    ]);
  });

  it('prints only the healing beyond the spell power as its own sentence', () => {
    expect(itemTooltipModel(item({ stats: { spell_power: 4, healing: 13 } }), NO_SOURCES).stats).toEqual([
      'Equip: Increases damage and healing done by magical spells and effects by up to 4.',
      'Equip: Increases healing done by spells and effects by up to 9.',
    ]);
  });

  it("prints mana per 5 as an Equip sentence and a resistance in the client's casing", () => {
    expect(itemTooltipModel(item({ stats: { shadow_res: 10, mp5: 4 } }), NO_SOURCES).stats).toEqual([
      '+10 Shadow Resistance',
      'Equip: Restores 4 mana per 5 sec.',
    ]);
  });

  it('writes a negative stat as "-15 Parry", never "+-15"', () => {
    const model = itemTooltipModel(item({ id: 9, stats: { crit: 14, parry: -15 } }), {
      loot: { sources: [], quests: {} },
      sets: [],
    });
    expect(model.stats).toContain('+14 Critical Strike Rating');
    expect(model.stats).toContain('-15 Parry');
  });
});

describe('world-drop sources', () => {
  it('names only the world-drop pool that lists the item, never every pool in the file', () => {
    const loot: LootFile = {
      sources: [
        {
          id: 'world_drop:5-15',
          kind: 'world_drop',
          name: 'World drop',
          items: [7],
          level_min: 5,
          level_max: 15,
        },
        {
          id: 'world_drop:19-29',
          kind: 'world_drop',
          name: 'World drop',
          items: [1],
          level_min: 19,
          level_max: 29,
        },
        {
          id: 'world_drop:40-50',
          kind: 'world_drop',
          name: 'World drop',
          items: [8],
          level_min: 40,
          level_max: 50,
        },
        { id: 'world:somemob', kind: 'world', name: 'Some Mob', items: [9] },
      ],
      quests: {},
    };
    const model = itemTooltipModel(item({ id: 1 }), { loot, sets: [] });
    expect(model.sourceLines).toEqual(['World drop (BoE) · mob levels 19-29']);
    expect(itemTooltipModel(item({ id: 2 }), { loot, sets: [] }).sourceLines).toEqual([]);
  });
});
