// web/src/lib/report/gear-audit.ts
// The At pull check (info-density r5 MUSTs 1 and 2): per player, the slots the character sheet shows
// without a permanent enchant, the pieces far under the player's own item level, and the
// consumable categories the engine proved missing (combatants[].prep). Only what the log says: a
// player with no character sheet is never flagged, and nothing here guesses at a better item.
import type { PaperdollSlotKey } from '../gear/paperdoll';
import { slotLabelForClass as slotLabel } from '../bis/slot-display-labels';
import { wornAtPull } from './combatant-gear';
import type { CombatantRow, PrepCategory } from './types';

/** The slots a raider enchants: the ones a missing enchant on the sheet is worth naming. */
export const ENCHANTED_SLOTS: readonly PaperdollSlotKey[] = [
  'head',
  'shoulder',
  'back',
  'chest',
  'wrist',
  'hands',
  'legs',
  'feet',
  'main_hand',
];

/** The slots an item level says nothing about: shirt, tabard, and the ranged slot's relics. */
const NO_LEVEL_SLOTS: ReadonlySet<PaperdollSlotKey> = new Set(['shirt', 'tabard', 'ranged']);

/** A piece this far under the player's own item level is called out. */
export const LOW_ITEM_GAP = 10;

export const PREP_LABEL: Readonly<Record<PrepCategory, string>> = {
  flask: 'flask',
  food: 'food',
  weapon_enchant: 'weapon oil or stone',
  world_buffs: 'world buffs',
  combat_potion: 'potion',
};

/**
 * The categories a player is called out for. World buffs are left out: a raid either walks in with
 * them or does not, so "no world buffs" on every row says nothing about one player (AI-slop r6
 * MUST 2).
 */
const FLAGGED_PREP: ReadonlySet<PrepCategory> = new Set(['flask', 'food', 'weapon_enchant', 'combat_potion']);

export interface LowPiece {
  slot: string;
  level: number;
}

export interface GearAudit {
  guid: string;
  /** Slot words with no permanent enchant. */
  unenchanted: string[];
  low: LowPiece[];
  /** Consumable categories proved missing at the pull. */
  missing: string[];
  /** What the player brought: the names of the entries up at the pull. */
  brought: string[];
}

/** The enchant id a piece carries: the first entry of the log's enchant list, 0 for none. */
function permanentEnchant(enchants: readonly number[] | null): number {
  return enchants?.[0] ?? 0;
}

/** One player's audit; every list empty when the sheet carries no gear. */
export function auditCombatant(combatant: CombatantRow): GearAudit {
  const worn = wornAtPull(combatant.gear);
  const own = combatant.item_level ?? 0;
  const unenchanted = ENCHANTED_SLOTS.filter(
    (slot) => worn[slot] !== undefined && permanentEnchant(worn[slot]?.Enchants ?? null) === 0,
  ).map((slot) => slotLabel(slot));
  const low = (Object.entries(worn) as [PaperdollSlotKey, { ItemLevel: number }][])
    .filter(
      ([slot, piece]) =>
        !NO_LEVEL_SLOTS.has(slot) && own > 0 && piece.ItemLevel > 0 && own - piece.ItemLevel >= LOW_ITEM_GAP,
    )
    .map(([slot, piece]) => ({ slot: slotLabel(slot), level: piece.ItemLevel }));
  const prep = combatant.prep;
  return {
    guid: combatant.guid,
    unenchanted,
    low,
    missing: prep?.known
      ? prep.missing.filter((category) => FLAGGED_PREP.has(category)).map((category) => PREP_LABEL[category])
      : [],
    brought: Object.values(prep?.present ?? {}).flat(),
  };
}

/** Whether an audit names anything to fix. */
export function flagged(audit: GearAudit): boolean {
  return audit.unenchanted.length + audit.low.length + audit.missing.length > 0;
}

/** The audit's one line: "No flask, food · Unenchanted: head, legs · Low: waist 45". */
export function auditLine(audit: GearAudit): string {
  return [
    audit.missing.length > 0 ? `No ${audit.missing.join(', ')}` : '',
    audit.unenchanted.length > 0 ? `Unenchanted: ${audit.unenchanted.join(', ').toLowerCase()}` : '',
    audit.low.length > 0
      ? `Low: ${audit.low.map((piece) => `${piece.slot.toLowerCase()} ${piece.level}`).join(', ')}`
      : '',
  ]
    .filter((part) => part !== '')
    .join(' · ');
}

/** The pull's audits, the players with the most to fix first. */
export function auditPull(combatants: readonly CombatantRow[]): GearAudit[] {
  const weight = (audit: GearAudit): number =>
    audit.missing.length * 2 + audit.unenchanted.length + audit.low.length;
  return combatants.map(auditCombatant).sort((a, b) => weight(b) - weight(a));
}
