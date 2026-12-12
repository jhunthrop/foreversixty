// web/src/lib/report/raid-buffs.ts
// What the Summary rail's Buffs panel counts (wow-player r6 MUST 2): what a raid brings on purpose.
// Consumables (flasks, elixirs, potions, food, the Blasted Lands and Felwood buffs, world buffs)
// and the auras a class holds over its party or the raid (the class buffs, paladin auras, totems,
// Leader of the Pack). Never a heal over time, a shield, a stance or a proc: those are the Healing
// tab's and the Buffs tab's. Read off the aura's name, the one thing every log carries.
import type { AuraTrack } from './types';

export type BuffKind = 'consumable' | 'raid';

/** A consumable by the word in its name. */
const CONSUMABLE_WORDS =
  /\b(Flask|Elixir|Potion|Juju|Firewater|Well Fed|Sharpening Stone|Wizard Oil|Mana Oil)\b/;

/** Consumables whose buff carries no such word: flask buffs, food, drink, zone and world buffs. */
const CONSUMABLES: ReadonlySet<string> = new Set([
  'Supreme Power',
  'Distilled Wisdom',
  'Chromatic Resistance',
  'Petrification',
  'Rumsey Rum Black Label',
  "Kreeg's Stout Beatdown",
  'Gordok Green Grog',
  'Increased Stamina',
  'Increased Agility',
  'Increased Intellect',
  'Mana Regeneration',
  'Blessed Sunfruit',
  'Blessed Sunfruit Juice',
  'Greater Stoneshield',
  'Spirit of Zanza',
  'Swiftness of Zanza',
  'Sheen of Zanza',
  'Gift of Arthas',
  'Ground Scorpok Assay',
  'Lung Juice Cocktail',
  'R.O.I.D.S.',
  'Cerebral Cortex Compound',
  'Gizzard Gum',
  'Rage of Ages',
  'Strike of the Scorpok',
  'Spiritual Domination',
  'Infallible Mind',
  'Spirit of Boar',
  'Rallying Cry of the Dragonslayer',
  'Songflower Serenade',
  'Spirit of Zandalar',
  "Warchief's Blessing",
  "Sayge's Dark Fortune of Damage",
  "Fengus' Ferocity",
  "Mol'dar's Moxie",
  "Slip'kik's Savvy",
]);

/** The class buffs and the auras held over a party or the raid. */
const RAID_AURAS: ReadonlySet<string> = new Set([
  'Power Word: Fortitude',
  'Prayer of Fortitude',
  'Divine Spirit',
  'Prayer of Spirit',
  'Shadow Protection',
  'Prayer of Shadow Protection',
  'Arcane Intellect',
  'Arcane Brilliance',
  'Mark of the Wild',
  'Gift of the Wild',
  'Thorns',
  'Battle Shout',
  'Trueshot Aura',
  'Leader of the Pack',
  'Moonkin Aura',
  'Blood Pact',
  'Devotion Aura',
  'Retribution Aura',
  'Concentration Aura',
  'Sanctity Aura',
  'Fire Resistance Aura',
  'Frost Resistance Aura',
  'Shadow Resistance Aura',
  'Strength of Earth',
  'Grace of Air',
  'Windfury Totem',
  'Mana Spring',
  'Mana Tide',
  'Healing Stream',
  'Stoneskin',
  'Tranquil Air',
  'Wrath of Air Totem',
  'Totem of Wrath',
  'Flametongue Totem',
  'Fire Resistance',
  'Frost Resistance',
  'Nature Resistance',
]);

/** A paladin blessing, lesser or greater: "Blessing of Might", "Greater Blessing of Kings". */
const BLESSING = /^(Greater )?Blessing of (Might|Wisdom|Kings|Salvation|Light|Sanctuary)$/;

/** What a buff is to the raid, or null for one the panel leaves out. */
export function buffKind(name: string): BuffKind | null {
  if (CONSUMABLES.has(name) || CONSUMABLE_WORDS.test(name)) return 'consumable';
  if (RAID_AURAS.has(name) || BLESSING.test(name)) return 'raid';
  return null;
}

export interface RaidBuffRow {
  spellId: number;
  name: string;
  school?: number;
  kind: BuffKind;
  /** The players in the scope who held it. */
  holders: number;
  /** Its uptime on the players who held it, 0 to 1; the pull's full length is 1. */
  share: number;
}

/**
 * The panel's rows: each consumable and raid aura the scope's players held, by name, the longest
 * held first (then the most widely held). A buff the log saw only as up from before the pull
 * carries no time and no row.
 */
export function raidBuffRows(
  auras: readonly AuraTrack[],
  scope: ReadonlySet<string>,
  durationMs: number,
): RaidBuffRow[] {
  const byName = new Map<
    string,
    { track: AuraTrack; kind: BuffKind; uptimeMs: number; guids: Set<string> }
  >();
  for (const track of auras) {
    if (track.type !== 'BUFF' || !scope.has(track.target_guid)) continue;
    const kind = buffKind(track.name);
    if (kind === null) continue;
    const found = byName.get(track.name);
    if (found === undefined)
      byName.set(track.name, { track, kind, uptimeMs: track.uptime_ms, guids: new Set([track.target_guid]) });
    else {
      found.uptimeMs += track.uptime_ms;
      found.guids.add(track.target_guid);
    }
  }
  return [...byName.values()]
    .filter((row) => row.uptimeMs > 0)
    .map((row) => ({
      spellId: row.track.spell_id,
      name: row.track.name,
      school: row.track.school,
      kind: row.kind,
      holders: row.guids.size,
      share: Math.min(1, row.uptimeMs / (Math.max(durationMs, 1) * row.guids.size)),
    }))
    .sort((a, b) => b.share - a.share || b.holders - a.holders || a.name.localeCompare(b.name));
}
