// web/src/lib/report/combatant-gear.ts
// A COMBATANT_INFO row's gear, talent ranks and class, read in the site's own terms (gear
// slots, paperdoll slots, tree ranks, class slugs).
import type { PaperdollSlotKey } from '../gear/paperdoll';
import type { Gear, Slot } from '../game/types';
import type { GearItem } from './types';
import { classSlugFromName } from './format';
import { isClassSlug, type ClassSlug } from '../ui/primitives';

/**
 * COMBATANT_INFO's equipped-item order for the retail-v16 layout, mapped onto the
 * planner's seventeen slots. Null is a slot the planner does not model -- shirt and
 * tabard, which hold no stats. Retail has no ranged slot; when the Forever layout lands
 * and brings one back, this becomes a table keyed by report.json's health.layout.
 */
export const GEAR_SLOT_ORDER: (Slot | null)[] = [
  'head',
  'neck',
  'shoulder',
  null,
  'chest',
  'waist',
  'legs',
  'feet',
  'wrist',
  'hands',
  'finger1',
  'finger2',
  'trinket1',
  'trinket2',
  'back',
  'main_hand',
  'off_hand',
  null,
];

/** The log's slot order as the paperdoll's slot keys, shirt, ranged and tabard included. */
export const LOG_PAPERDOLL_SLOTS: readonly PaperdollSlotKey[] = [
  'head',
  'neck',
  'shoulder',
  'shirt',
  'chest',
  'waist',
  'legs',
  'feet',
  'wrist',
  'hands',
  'finger1',
  'finger2',
  'trinket1',
  'trinket2',
  'back',
  'main_hand',
  'off_hand',
  'ranged',
  'tabard',
];

/** What a combatant wore at pull, by paperdoll slot: each worn piece's id, and the log's own
 *  item level and enchants for it. Empty entries (ID 0) and positions past the table are left out. */
export function wornAtPull(gear: readonly GearItem[]): Partial<Record<PaperdollSlotKey, GearItem>> {
  const out: Partial<Record<PaperdollSlotKey, GearItem>> = {};
  gear.forEach((piece, index) => {
    const slot = LOG_PAPERDOLL_SLOTS[index];
    if (slot !== undefined && piece.ID > 0) out[slot] = piece;
  });
  return out;
}

export function gearFromCombatant(gear: GearItem[]): Gear {
  const equipped: Gear = {};
  gear.forEach((item, index) => {
    const slot = GEAR_SLOT_ORDER[index];
    if (slot !== null && slot !== undefined && item.ID > 0) equipped[slot] = item.ID;
  });
  return equipped;
}

/** Null when the array is not one rank per talent in tab order. */
export function treeRanksFromTalents(talents: number[], treeSizes: number[]): number[][] | null {
  const total = treeSizes.reduce((sum, size) => sum + size, 0);
  if (total === 0 || talents.length !== total) return null;
  const trees: number[][] = [];
  let cursor = 0;
  for (const size of treeSizes) {
    trees.push(talents.slice(cursor, cursor + size));
    cursor += size;
  }
  return trees;
}

/** The class's slug when it is one of the nine the site has data for; anything else gets null. */
export function classSlugOf(className: string | undefined): ClassSlug | null {
  const slug = classSlugFromName(className ?? '');
  return isClassSlug(slug) ? slug : null;
}
