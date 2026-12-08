// web/src/lib/ui/faction.ts
// The faction a page opens on and the one faction label's sizes (book spec 3.4 and 3.5): a
// character's own faction, else Alliance, so a page never opens on a faction the character is
// not (verdict wow MUST 3).
import type { Faction } from '../faction-mark';
import { factionOfRace } from '../race-faction';

const DEFAULT_FACTION: Faction = 'alliance';
export const FACTION_LABEL_MIN = 14;
export const FACTION_LABEL_MAX = 28;

export function defaultFaction(character: { race?: string | null } | null | undefined): Faction {
  return factionOfRace(character?.race) ?? DEFAULT_FACTION;
}

/** The crest size a label draws, held to 14..28 px. */
export function factionLabelSize(size: number): number {
  return Math.min(FACTION_LABEL_MAX, Math.max(FACTION_LABEL_MIN, Math.round(size)));
}
