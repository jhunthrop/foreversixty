// web/src/lib/character/gear-context.ts
// What the character page's worn paperdoll is read against (design/specs/2026-11-06-character.md
// C2, C4): the class's items file (names' colours, icons, two-handedness, the gain rule's stat
// score) and the spec's BiS band at the character's level and faction. Each half settles on its
// own: a failed items file is null (plain names), a missing band is null (no gain is priced).
import { bandEntryFor, bandForLevel, fetchBisFile } from '../bis/hover';
import { selectBand } from '../bis/presets';
import type { BisBand, BisFile, BisSlot } from '../bis/types';
import type { Faction } from '../faction-mark';
import type { GainPricer } from '../gear/paperdoll';
import { itemFacts, type GearItemTable } from '../gear/qualities';
import type { CharacterGearSlot } from '../gear/types';

export interface GearContext {
  table: GearItemTable | null;
  band: BisBand | null;
  /** A playstyle was asked for and has no band here: `band` is the default style's (spec 4.6). */
  styleMissing?: boolean;
}

export interface GearContextInput {
  build: string;
  classSlug: string | null;
  /** `gear_spec` ("priest-holy"). */
  gearSpec: string | null;
  level: number | null;
  faction: Faction | null;
  /** A non-default playstyle (`weave`): the gap is measured against its band. */
  style?: string;
}

/** The band a style reads, the default style's when the style has none at this level. */
export function styledBand(
  file: BisFile,
  level: number,
  faction: Faction,
  style?: string,
): { band: BisBand | null; styleMissing: boolean } {
  const own =
    style === undefined ? undefined : selectBand(file, bandForLevel(level), faction, undefined, style);
  if (own !== undefined) return { band: own, styleMissing: false };
  return {
    band: bandEntryFor(file, bandForLevel(level), faction) ?? null,
    styleMissing: style !== undefined,
  };
}

/** Both reads at once; never rejects. */
export async function loadGearContext(input: GearContextInput): Promise<GearContext> {
  const { build, classSlug, gearSpec, level, faction, style } = input;
  const table = classSlug === null ? Promise.resolve(null) : itemFacts(build, classSlug);
  const none = { band: null, styleMissing: false };
  const band =
    gearSpec === null || level === null || faction === null
      ? Promise.resolve(none)
      : fetchBisFile(build, gearSpec)
          .then((file) => (file === null ? none : styledBand(file, level, faction, style)))
          .catch(() => none);
  const [loadedTable, loaded] = await Promise.all([table, band]);
  return loaded.styleMissing
    ? { table: loadedTable, band: loaded.band, styleMissing: true }
    : { table: loadedTable, band: loaded.band };
}

/** C4: the band's pick row for a slot (a pair's pick may sit under either ring or trinket). */
export function bandSlotFor(band: BisBand | null, slot: string, pickId: number | null): BisSlot | null {
  if (band === null || pickId === null) return null;
  return band.slots.find((row) => row.slot === slot && row.item_id === pickId) ?? null;
}

/** C4: the inspector's two runners-up: the pick's listed alternatives, the closest first. */
export function runnersUp(
  pick: BisSlot | null,
  count = 2,
): { id: number; name: string; source: string; delta: number }[] {
  return (pick?.alternatives ?? [])
    .filter((alt) => alt.item_name !== undefined)
    .slice(0, count)
    .map((alt) => ({
      id: alt.item_id,
      name: alt.item_name ?? '',
      source: alt.source ?? '',
      delta: alt.dps_delta ?? 0,
    }));
}

/** The worn gear read against another band (a playstyle's, spec 4.6): each slot's pick is that
 *  band's, its gap the band's own priced gain (0 when the pick is worn). The API's picks are
 *  measured against the default style's band, so a style band replaces them on the client. */
export function gearForBand(
  gear: readonly CharacterGearSlot[],
  band: BisBand,
  pricer: GainPricer,
): CharacterGearSlot[] {
  return gear.map((entry) => {
    const row = band.slots.find((slot) => slot.slot === entry.slot && slot.item_id > 0);
    if (row === undefined) return { ...entry, pick: null, gap: null };
    const pick = { id: row.item_id, name: row.item_name, source: row.source, chance: null };
    const wornId = entry.worn?.id;
    const gap = wornId === row.item_id ? 0 : pricer.price(entry.slot, row.item_id, wornId);
    return { ...entry, pick, gap };
  });
}
