// web/src/lib/bis/sources-view.ts
// Where to go as a table (book spec 4.3, verdicts density 3 and wow SHOULD 3): one row per source a
// shown pick comes from (the instance, the profession, the reputation, the quest, the vendor), its
// kind as a muted chip, how many of the list's pieces it gives, and those pieces. A second line
// carries the instance's level range or the quest's zone when the data has it, never a placeholder.
// Under the table, one line prices the dungeons-only set from `filtered_set_dps`.
import { grouped, oneDecimal } from '../format/number';
import type { DollCell } from '../ui/paperdoll';
import type { ItemRef } from '../ui/primitives';
import type { BisFilteredSetDps, BisFilteredSetKey } from './types';
import type { BisBandModel, BisSourceInfo, GainUnit } from './page-model';
import { placeRange, stopAnchor } from './frame-view';
import { whereGroupKey } from './doll-view';

/** The kinds a row's chip names (the game's own words). */
export type SourceKind =
  'dungeon' | 'raid' | 'crafted' | 'rep' | 'quest' | 'vendor' | 'world' | 'pvp' | 'other';

const KIND_OF: Readonly<Record<string, SourceKind>> = {
  dungeon: 'dungeon',
  raid: 'raid',
  crafted: 'crafted',
  rep: 'rep',
  quest: 'quest',
  vendor: 'vendor',
  world: 'world',
  world_drop: 'world',
  zone: 'world',
  pvp: 'pvp',
};

export const SOURCE_KIND_LABEL: Readonly<Record<SourceKind, string>> = {
  dungeon: 'Dungeon',
  raid: 'Raid',
  crafted: 'Crafted',
  rep: 'Reputation',
  quest: 'Quest',
  vendor: 'Vendor',
  world: 'World drop',
  pvp: 'PvP',
  other: 'Other',
};

const SEP = ' · ';

export interface SourceRow {
  /** The source's own name: "Blackrock Spire", "Leatherworking", "In Dreams", "Pix Xizzix". */
  source: string;
  kind: SourceKind;
  count: number;
  items: ItemRef[];
  /** "Levels 55 to 60", "Western Plaguelands", "Booty Bay"; absent when the data has none. */
  zone?: string;
  /** The itinerary stop the name links to. */
  anchor: string;
}

/** The name and the second line a source line carries for its kind. */
function nameOf(info: BisSourceInfo, kind: SourceKind): { source: string; zone?: string } {
  const first = info.line.split(SEP)[0] ?? '';
  switch (kind) {
    case 'dungeon':
    case 'raid': {
      const place = info.place ?? first;
      const range = placeRange(info.line, place);
      return range === undefined ? { source: place } : { source: place, zone: `Levels ${range}` };
    }
    case 'crafted':
    case 'rep':
      return { source: info.place ?? first };
    case 'quest': {
      const zone = info.line.split(SEP)[1];
      return { source: first.replace(/^Quest: /, ''), ...(zone ? { zone } : {}) };
    }
    case 'vendor': {
      const [npc = first, place] = first.replace(/^Vendor: /, '').split(', ');
      return { source: npc, ...(place ? { zone: place } : {}) };
    }
    case 'world':
      return { source: SOURCE_KIND_LABEL.world };
    case 'pvp':
      return { source: SOURCE_KIND_LABEL.pvp };
    default:
      return { source: first || SOURCE_KIND_LABEL.other };
  }
}

/** The shown picks grouped by where they come from, most pieces first, then by name. */
export function sourceRows(model: BisBandModel, cells: readonly DollCell[]): SourceRow[] {
  const rows = new Map(model.rows.map((row) => [row.slot, row]));
  const groups = new Map<string, SourceRow>();
  for (const cell of cells) {
    if (cell.item === null) continue;
    const info = rows.get(cell.slot)?.sources[cell.item.id];
    if (info === undefined) continue;
    const kind = KIND_OF[info.kind] ?? 'other';
    const { source, zone } = nameOf(info, kind);
    const key = `${kind}:${source}`;
    const found = groups.get(key);
    if (found !== undefined) {
      groups.set(key, { ...found, count: found.count + 1, items: [...found.items, cell.item] });
      continue;
    }
    groups.set(key, {
      source,
      kind,
      count: 1,
      items: [cell.item],
      ...(zone === undefined ? {} : { zone }),
      anchor: stopAnchor(whereGroupKey(info)),
    });
  }
  return [...groups.values()].sort((a, b) => b.count - a.count || a.source.localeCompare(b.source));
}

/** "Dungeons only: 315.1 DPS, 16 slots differ, 46.7 DPS below this set"; undefined when the band
 *  publishes no dungeon figure or the dungeon set is this set. */
export function dungeonsOnlyLine(
  filtered: Partial<Record<BisFilteredSetKey, BisFilteredSetDps>> | undefined,
  setFigure: number,
  unit: GainUnit,
): string | undefined {
  const dungeon = filtered?.dungeon;
  if (dungeon === undefined || dungeon.changed_slots <= 0 || !Number.isFinite(setFigure)) return undefined;
  const below = setFigure - dungeon.dps;
  const slots = `${grouped(dungeon.changed_slots)} ${dungeon.changed_slots === 1 ? 'slot differs' : 'slots differ'}`;
  const gap = below > 0 ? `, ${oneDecimal(below)} ${unit} below this set` : '';
  return `Dungeons only: ${oneDecimal(dungeon.dps)} ${unit}, ${slots}${gap}`;
}
