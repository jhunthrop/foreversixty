// web/src/lib/home/week-load.ts
// Build-time data for Home's "This week" (book spec 4.1): the build the tier list was ranked on,
// the day it went live, the damage list before and after (the tier list's own previous build,
// lib/tiers/tier-load.ts loadPreviousTierData), and every level 60 pick that is new in it.
// lib/home/week-view.ts words it.
import {
  bandEntry,
  instanceLevels,
  itemDetails,
  loadBisFile,
  loadLootFile,
  loadPublishedBisFile,
  readSpecCatalog,
} from '../bis/load';
import { resolveSourceCell } from '../bis/source-cell';
import { fullSourceLine, type InstanceLevels } from '../bis/source-line';
import type { BisFile, Faction, LootQuestsFile, SpecCatalogEntry } from '../bis/types';
import type { LootFile } from '../sim/loot';
import { SLOT_LABELS, type Slot } from '../planner/types';
import { TIER_FACTION_ORDER } from '../tiers/tier-controls';
import { formatMetric, specFullName } from '../tiers/tier-copy';
import { TIER_ROLES, type TierRow } from '../tiers/tier-list';
import { loadPreviousTierData, type TierData } from '../tiers/tier-load';
import { specViewKey } from '../tiers/tier-callout';
import { weekView, type WeekPick, type WeekSpec, type WeekView } from './week-view';

const WEEK_BAND = 60;

function weekSpecs(rows: readonly TierRow[]): WeekSpec[] {
  return rows.map((row) => ({
    key: specViewKey(row.classSlug, row.specSlug),
    classSlug: row.classSlug,
    specSlug: row.specSlug,
    name: specFullName(row),
    rank: row.rank,
    metric: row.metric,
    value: formatMetric(row.role, row.metric),
  }));
}

function slotWord(slot: string): string {
  return (SLOT_LABELS[slot as Slot] ?? slot).replace(/ \d$/, '');
}

/** The specs in the order the picks are listed: damage by place, then tanks, then healers. */
function specOrder(data: TierData, faction: Faction): string[] {
  return TIER_ROLES.flatMap((role) => data.lists[faction][role].map((row) => row.spec));
}

function picksFor(
  entry: SpecCatalogEntry,
  current: BisFile,
  previous: BisFile,
  faction: Faction,
  build: string,
  loot: LootFile & LootQuestsFile,
  levels: InstanceLevels,
): WeekPick[] {
  const now = bandEntry(current, WEEK_BAND, faction);
  const was = bandEntry(previous, WEEK_BAND, faction);
  if (now === undefined || was === undefined) return [];
  const before = new Set(was.slots.map((slot) => slot.item_id));
  const details = itemDetails(build, entry.class_slug);
  const name = specFullName({ classSlug: entry.class_slug, specSlug: entry.spec_slug });
  return now.slots
    .filter((slot) => slot.item_id > 0 && !before.has(slot.item_id))
    .map((slot) => {
      const detail = details.get(slot.item_id);
      return {
        itemId: slot.item_id,
        itemName: slot.item_name,
        quality: detail?.quality ?? 1,
        ...(detail?.icon ? { icon: detail.icon } : {}),
        classSlug: entry.class_slug,
        specName: name,
        slot: slotWord(slot.slot),
        // The BiS row's own source line (bis/source-line.ts): the boss, the instance and its
        // drop chance, a reputation as "<faction> reputation · Revered · <place>".
        source: fullSourceLine(resolveSourceCell(slot, faction, loot, slot.source), {
          instanceLevels: levels,
          ...(detail?.bonding ? { bonding: detail.bonding } : {}),
        }),
      };
    });
}

/** Each spec's first new pick in spec order, then each one's second, and so on: the block's five
 *  rows name five specs before any spec twice. */
function roundRobin(perSpec: readonly WeekPick[][]): WeekPick[] {
  const depth = Math.max(0, ...perSpec.map((picks) => picks.length));
  return Array.from({ length: depth }, (_, i) => perSpec.flatMap((picks) => picks[i] ?? [])).flat();
}

/** "This week" per faction, or null when the build has no older ranking to compare with. */
export function loadWeekViews(current: TierData): Record<Faction, WeekView> | null {
  const build = current.build;
  const previous = loadPreviousTierData();
  if (build === null || previous === null) return null;
  const catalog = readSpecCatalog();
  const loot = loadLootFile(build);
  const levels = instanceLevels();
  const files = catalog.flatMap((entry) => {
    const now = loadBisFile(entry.spec, build);
    const was = loadPublishedBisFile(entry.spec, previous.build);
    return now === null || was === null ? [] : [{ entry, now, was }];
  });
  const views = TIER_FACTION_ORDER.map((faction) => {
    const order = specOrder(current, faction);
    const picks = roundRobin(
      files
        .toSorted((a, b) => order.indexOf(a.entry.spec) - order.indexOf(b.entry.spec))
        .map(({ entry, now, was }) => picksFor(entry, now, was, faction, build, loot, levels)),
    );
    const view = weekView({
      basis: previous.basis,
      previous: weekSpecs(previous.data.lists[faction].dps),
      current: weekSpecs(current.lists[faction].dps),
      picks,
    });
    return [faction, view] as const;
  });
  return Object.fromEntries(views) as Record<Faction, WeekView>;
}
