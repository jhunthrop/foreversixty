// web/src/lib/home/gap-view.ts
// The spec card's BiS gap row on Home (book spec 4.1 item 2): how many slots are not yet best in
// slot, the character's own simmed figure against the full set's ("974.8 → 1,053.1 DPS"), and the
// three biggest upgrades with their slot and gain. Computed from the character's imported gear
// only: with no gear imported the row says so and points at the sim, never an assumed set. Pure.
import { scoreUnitWord } from '../bis/tank-view';
import { oneDecimal } from '../format/number';
import { SLOT_LABELS, type Item } from '../planner/types';
import type { CachedUpgrades } from './upgrades-loader';
import { gainText } from './home-view';

/** The upgrades the row lists. */
export const GAP_TOP = 3;

export const gapCopy = {
  slots: 'slots not yet best in slot',
  /** Over the figures: the character's own sim, not the spec card's list figure. */
  figures: (from: boolean): string => (from ? 'Your gear now → in full BiS' : 'Your gear in full BiS'),
  bisList: 'Your BiS list',
  noGear: (name: string): string => `${name}'s gear isn't imported.`,
  openSim: 'Open in the sim',
  simHref: '/sim',
} as const;

export interface GapUpgrade {
  itemId: number;
  name: string;
  quality: number;
  icon?: string;
  /** "Head · +22.4 DPS" */
  line: string;
}

export type GapView =
  | {
      kind: 'gap';
      count: number;
      /** The character's own simmed figure; null until a sim of the imported gear exists. */
      from: string | null;
      /** The full set's figure; null when the band does not publish one. */
      to: string | null;
      unit: string;
      top: GapUpgrade[];
    }
  | { kind: 'no-gear'; name: string }
  | { kind: 'none' };

export interface GapInput {
  name: string;
  /** The imported gear, slot to item id; empty or absent when none was imported. */
  gear: Readonly<Record<string, number>> | undefined;
  upgrades: CachedUpgrades | null;
  /** The sim of the imported gear, in the band's unit. */
  currentDps: number | null;
}

/** A ring is a Finger, whichever of the two (the client's word). */
function slotWord(slot: keyof typeof SLOT_LABELS): string {
  return SLOT_LABELS[slot].replace(/ \d$/, '');
}

export function gapView(input: GapInput): GapView {
  if (input.gear === undefined || Object.keys(input.gear).length === 0) {
    return { kind: 'no-gear', name: input.name };
  }
  const { upgrades } = input;
  if (upgrades === null) return { kind: 'none' };
  const { result } = upgrades;
  const items = new Map<number, Item>(upgrades.items.map((item) => [item.id, item]));
  const unit = scoreUnitWord(result.scoreUnit);
  // A tank's score is no figure to set beside a simmed DPS: the from and to are a damage rate's.
  const rate = result.scoreUnit !== 'tank_score';
  const top = result.upgrades.slice(0, GAP_TOP).map((upgrade): GapUpgrade => {
    const item = items.get(upgrade.pick.item_id);
    const gain = upgrade.gainDps === null ? '' : ` · ${gainText(upgrade.gainDps)} ${unit}`;
    return {
      itemId: upgrade.pick.item_id,
      name: upgrade.pick.item_name,
      quality: item?.quality ?? 1,
      ...(item?.icon ? { icon: item.icon } : {}),
      line: `${slotWord(upgrade.slot)}${gain}`,
    };
  });
  return {
    kind: 'gap',
    count: result.upgrades.length,
    from: rate && input.currentDps !== null ? oneDecimal(input.currentDps) : null,
    to: rate && upgrades.setDps !== undefined ? oneDecimal(upgrades.setDps) : null,
    unit,
    top,
  };
}
