// web/src/lib/bis/frame-view.ts
// The paperdoll-led BiS page's own views (design/specs/2026-11-09-directions.md, Paperdoll and
// Best in slot): below the frame, the itinerary (each stop's
// pieces, each row saying only what its heading does not). Everything reads the band's model and
// the doll's cells, so the frame, the side and the itinerary never disagree.
import type { DollCell } from '../ui/paperdoll';
import type { PaperdollSlot, PaperdollSlotKey } from '../gear/paperdoll';
import type { GainFigure } from '../ui/primitives';
import { gearCopy } from '../gear/copy';
import type { BisBandModel, BisItem } from './page-model';
import { whereGroups } from './doll-view';

/** The source line's separator (doll-view's lines read "Skum · Wailing Caverns (15-24) · 50%"). */
const SEP = ' · ';
/** An instance with its level range, as a source line names it: "Wailing Caverns (15-24)". */
const PLACE_RANGE = /^(.*) \((\d+)-(\d+)\)$/;
/** "Leatherworking (skill 300)": a name and its worded note (never a level, "Molten Core (60)"). */
const NAME_NOTE = /^(.*) \(([a-z][^()]*)\)$/;

/** The doll's picks as equipped slots, for lib/gear/paperdoll averageItemLevel (the frame
 *  centre's "Item level, average", mock 06-paperdoll): a pick our item data has no level for is
 *  unknown, so the mean is never partial; an empty or covered slot is not equipped. */
export function pickedSlots(
  cells: readonly DollCell[],
  items: Readonly<Record<number, BisItem>>,
): PaperdollSlot[] {
  return cells.map((cell): PaperdollSlot => {
    const slot = cell.slot as PaperdollSlotKey;
    if (cell.item === null) return { slot, state: 'empty' };
    const { id, name, quality } = cell.item;
    const itemLevel = items[id]?.ilvl;
    if (itemLevel === undefined) return { slot, state: 'unknown', unknownId: id };
    return { slot, state: 'item', item: { id, name, icon: null, quality, itemLevel, twoHand: false } };
  });
}

export interface ItineraryRow {
  cell: DollCell;
  /** The slot, then what the source adds to its stop's heading: "Back · Skum · 50%". */
  line: string;
}

export interface ItineraryStop {
  key: string;
  /** "Wailing Caverns", "Crafted · Leatherworking", "World / BoE". */
  title: string;
  /** An instance's level range: "15 to 24". */
  range?: string;
  /** The id Where to go links to. */
  anchor: string;
  rows: ItineraryRow[];
}

/** The id of a Where to go group's stop in the itinerary ("stop-dungeon-blackrock-spire"). */
export function stopAnchor(key: string): string {
  return `stop-${key.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

/** The stops in route order with their pieces (doll-view's Where to go groups). */
export function itinerary(model: BisBandModel, cells: readonly DollCell[]): ItineraryStop[] {
  const bySlot = new Map(cells.map((cell) => [cell.slot, cell]));
  return whereGroups(model, cells).map((group) => {
    const rows = group.slots.flatMap((slot) => {
      const cell = bySlot.get(slot);
      return cell === undefined ? [] : [cell];
    });
    const range = rows
      .map((cell) => placeRange(cell.source, group.title))
      .find((found) => found !== undefined);
    return {
      key: group.key,
      title: group.title,
      ...(range === undefined ? {} : { range }),
      anchor: stopAnchor(group.key),
      rows: rows.map((cell) => ({ cell, line: rowLine(cell, group.title) })),
    };
  });
}

/** The level range of the instance `place` a source line names: "15 to 24". A world drop's own
 *  range ("World drop (20-26)") is the item's, not the stop's, and stays on its row. */
export function placeRange(source: string | undefined, place: string): string | undefined {
  for (const part of (source ?? '').split(SEP)) {
    const match = PLACE_RANGE.exec(part);
    if (match && match[1] === place) return `${match[2]} to ${match[3]}`;
  }
  return undefined;
}

/** A row's line under its stop: the slot, then the source's parts the heading does not say. A
 *  part that only adds a note to a name the heading says keeps the note ("Leatherworking (skill
 *  300)" under "Crafted · Leatherworking" is "skill 300"). */
export function rowLine(cell: DollCell, title: string): string {
  const said = new Set(title.split(SEP));
  const parts = (cell.source ?? '')
    .split(SEP)
    .filter((part) => {
      if (part === '' || said.has(part)) return false;
      const match = PLACE_RANGE.exec(part);
      return match === null || !said.has(match[1] ?? '');
    })
    .map((part) => noteOfSaid(part, said));
  return [cell.label, ...parts].join(SEP);
}

/** "Leatherworking (skill 300)" with "Leatherworking" said: "skill 300"; any other part as is. */
function noteOfSaid(part: string, said: ReadonlySet<string>): string {
  const match = NAME_NOTE.exec(part);
  return match !== null && said.has(match[1] ?? '') ? (match[2] ?? part) : part;
}

/** The band's set on the sim's weights page: the same code Open in the sim carries. */
export function simWeightsHref(simHref: string | undefined): string | undefined {
  return simHref?.replace(/^\/sim\?/, '/sim/weights?');
}

/** A gain with a figure ("+0.3", "−1.2"), not a tie, an only option or a worn item's word. */
export function isMeasuredGain(value: string | undefined): boolean {
  return value !== undefined && /^[+−-]\d/.test(value);
}

/** A row's figure in the itinerary: a measured gain in the gain colour (a re-pick's loss in red);
 *  a worn pick as Worn; an only option or an unscored one by its own words ("Only option", "Not
 *  sim-checked"). A tie with the next pick shows nothing: only a real gain earns a figure
 *  (h-audit 2026-11-09, "Same DPS" on most rows was noise). */
export function rowFigure(gain: GainFigure | undefined): GainFigure | undefined {
  if (gain === undefined) return undefined;
  if (isMeasuredGain(gain.value)) {
    return { value: gain.value, unit: gain.unit, tone: gain.tone === 'wipe' ? 'wipe' : 'gain' };
  }
  if (gain.value === gearCopy.paperdoll.same) return undefined;
  if (gain.value === gearCopy.paperdoll.worn) return { value: gain.value, tone: gain.tone ?? 'kill' };
  return { value: gain.basis?.prefix ?? gain.value, tone: 'muted' };
}
