// web/src/lib/home/week-load.ts
// Build-time data for Home's "This week" (book spec 4.1): the build the tier list was ranked on,
// the day it went live (its manifest's fetch), the damage list before and after (the newest older
// build with BiS files), and every level 60 pick that is new in it. lib/home/week-view.ts words it.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildHasBisFiles, compareBuildsDescending } from '../../../scripts/bis-source-build.mjs';
import { bandEntry, itemDetails, loadBisFile, loadLootFile, readSpecCatalog } from '../bis/load';
import { describeSourceCell, resolveSourceCell } from '../bis/source-cell';
import type { BisFile, Faction, LootQuestsFile, SpecCatalogEntry } from '../bis/types';
import type { LootFile } from '../sim/loot';
import { SLOT_LABELS, type Slot } from '../planner/types';
import { TIER_FACTION_ORDER } from '../tiers/tier-controls';
import { formatMetric, specFullName } from '../tiers/tier-copy';
import { TIER_ROLES, type TierRow } from '../tiers/tier-list';
import { buildTierData, type TierData } from '../tiers/tier-load';
import { specViewKey } from '../tiers/tier-callout';
import { weekView, type WeekPick, type WeekSpec, type WeekView } from './week-view';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const BUILDS = path.join(REPO_ROOT, 'data/builds');
const WEEK_BAND = 60;

/** The newest build older than `build` that published BiS files; null with none. */
export function previousBisBuild(
  build: string,
  builds: readonly string[] = readdirSync(BUILDS),
): string | null {
  return (
    builds
      .filter((name) => compareBuildsDescending(name, build) > 0)
      .filter((name) => buildHasBisFiles(REPO_ROOT, name))
      .toSorted(compareBuildsDescending)[0] ?? null
  );
}

/** When the build went live: its manifest's fetch time. */
function liveAt(build: string): string | null {
  const file = path.join(BUILDS, build, 'manifest.json');
  if (!existsSync(file)) return null;
  return (JSON.parse(readFileSync(file, 'utf8')) as { fetched_at?: string }).fetched_at ?? null;
}

function weekSpecs(rows: readonly TierRow[]): WeekSpec[] {
  return rows.map((row) => ({
    key: specViewKey(row.classSlug, row.specSlug),
    classSlug: row.classSlug,
    specSlug: row.specSlug,
    name: specFullName(row),
    rank: row.rank,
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
        // The BiS page's own source line: the faction's quest, the boss and its drop chance.
        source: describeSourceCell(resolveSourceCell(slot, faction, loot, slot.source)),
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
  if (build === null) return null;
  const previousBuild = previousBisBuild(build);
  const live = liveAt(build);
  if (previousBuild === null || live === null) return null;
  const catalog = readSpecCatalog();
  const loot = loadLootFile(build);
  const previous = buildTierData({
    catalog,
    loadFile: (spec) => loadBisFile(spec, previousBuild),
    readBossSwingSeconds: () => undefined,
    rankingSimHref: () => undefined,
  });
  const files = catalog.flatMap((entry) => {
    const now = loadBisFile(entry.spec, build);
    const was = loadBisFile(entry.spec, previousBuild);
    return now === null || was === null ? [] : [{ entry, now, was }];
  });
  const views = TIER_FACTION_ORDER.map((faction) => {
    const order = specOrder(current, faction);
    const picks = roundRobin(
      files
        .toSorted((a, b) => order.indexOf(a.entry.spec) - order.indexOf(b.entry.spec))
        .map(({ entry, now, was }) => picksFor(entry, now, was, faction, build, loot)),
    );
    const view = weekView({
      build,
      liveAt: live,
      previous: weekSpecs(previous.lists[faction].dps),
      current: weekSpecs(current.lists[faction].dps),
      picks,
    });
    return [faction, view] as const;
  });
  return Object.fromEntries(views) as Record<Faction, WeekView>;
}
