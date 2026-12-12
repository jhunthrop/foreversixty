// web/src/lib/report/gear-audit.test.ts
import { describe, expect, it } from 'vitest';
import { auditCombatant, auditLine, auditPull, flagged } from './gear-audit';
import type { CombatantRow, GearItem } from './types';

const piece = (ID: number, ItemLevel: number, enchant = 0): GearItem => ({
  ID,
  ItemLevel,
  Enchants: enchant === 0 ? null : [enchant, 0, 0],
  BonusIDs: null,
  Gems: null,
});

/** The log's 19 slots: head, neck, shoulder, shirt, chest, waist, legs, feet, wrist, hands, two rings,
 *  two trinkets, back, main hand, off hand, ranged, tabard. */
function sheet(overrides: Partial<Record<number, GearItem>>): GearItem[] {
  return Array.from({ length: 19 }, (_, index) => overrides[index] ?? piece(1000 + index, 60, 1));
}

const combatant = (guid: string, gear: GearItem[], extra: Partial<CombatantRow> = {}): CombatantRow => ({
  guid,
  name: guid,
  item_level: 60,
  gear,
  talents: [],
  raid_buffs: [],
  missing_buffs: [],
  ...extra,
});

describe('the At pull audit', () => {
  it('names unenchanted slots and pieces far under the player, never the shirt, tabard or ranged', () => {
    const audit = auditCombatant(
      combatant(
        'A',
        sheet({ 0: piece(1, 60), 3: piece(2, 1), 5: piece(3, 45, 1), 6: piece(4, 60), 17: piece(5, 20, 1) }),
      ),
    );
    expect(audit.unenchanted).toEqual(['Head', 'Legs']);
    expect(audit.low).toEqual([{ slot: 'Waist', level: 45 }]);
    expect(auditLine(audit)).toBe('Unenchanted: head, legs · Low: waist 45');
  });

  it('reads proved-missing consumables only from a known sheet', () => {
    const known = auditCombatant(
      combatant('B', sheet({}), {
        prep: { known: true, present: { food: ['Grilled Squid'] }, missing: ['flask'] },
      }),
    );
    expect(known.missing).toEqual(['flask']);
    expect(known.brought).toEqual(['Grilled Squid']);
    expect(auditLine(known)).toBe('No flask');
    const unknown = auditCombatant(
      combatant('C', sheet({}), { prep: { known: false, present: {}, missing: ['flask'] } }),
    );
    expect(flagged(unknown)).toBe(false);
  });

  it('puts the players with the most to fix first', () => {
    const order = auditPull([
      combatant('clean', sheet({})),
      combatant('bare', sheet({ 0: piece(1, 60), 2: piece(2, 60) })),
    ]);
    expect(order.map((audit) => audit.guid)).toEqual(['bare', 'clean']);
  });

  // AI-slop r6 MUST 2: "No world buffs" on every row says nothing about one player.
  it('never calls a player out for world buffs', () => {
    const audit = auditCombatant(
      combatant('W', sheet({}), { prep: { known: true, present: {}, missing: ['world_buffs'] } }),
    );
    expect(audit.missing).toEqual([]);
    expect(flagged(audit)).toBe(false);
    const both = auditCombatant(
      combatant('F', sheet({}), { prep: { known: true, present: {}, missing: ['flask', 'world_buffs'] } }),
    );
    expect(auditLine(both)).toBe('No flask');
  });
});
