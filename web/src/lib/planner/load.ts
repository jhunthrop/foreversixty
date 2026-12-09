// web/src/lib/planner/load.ts
// Every planner fetch. The files live under /data/<build>/ so the browser caches them
// per build id and a data swap never serves stale trees.
import type { WeightsFile } from '../addon/score';
import { query } from '../data/query';
import type { ReferenceData } from './store.svelte';
import type { ClassRow, Combo, ItemFile, ItemSet, RaceRow, TalentFile } from './types';

/** Which older builds' item files the active build's file covers (item-supersets.ts reads the
 *  sync's table; callers pass it in so this module never imports generated data). */
export interface ItemSupersets {
  /** The build the table was written against; a table for another build covers nothing. */
  active: string;
  /** Build -> the class slugs whose items the active build's file covers. */
  builds: Readonly<Record<string, readonly string[]>>;
}

/** True when `currentBuild`'s items file for the class holds every item `build`'s did. */
export function currentItemsCover(
  table: ItemSupersets,
  build: string,
  currentBuild: string,
  classSlug: string,
): boolean {
  if (build === currentBuild) return true;
  if (table.active !== currentBuild) return false;
  return table.builds[build]?.includes(classSlug) ?? false;
}

/** The one message the planner shows when data cannot be read; the UI adds a retry. */
export const DATA_LOAD_FAILED = 'Talent data did not load';

/** Spec §0/§3.2's "Spec lists, builds, reference" class: public, 1 hour. */
const REFERENCE_TTL_MS = 60 * 60 * 1000;

/**
 * What every planner fetch throws. `status` is the HTTP status when the server answered at
 * all, and undefined when the request never got a response, so a caller can tell "this build
 * ships no such file" (404) apart from "this build is broken" (5xx, offline).
 */
export class DataLoadError extends Error {
  readonly status: number | undefined;

  constructor(message: string, options: { status?: number; cause?: unknown } = {}) {
    super(message, { cause: options.cause });
    this.name = 'DataLoadError';
    this.status = options.status;
  }
}

export function dataUrl(build: string, file: string): string {
  return `/data/${build}/${file}`;
}

export async function fetchJson<T>(url: string): Promise<T> {
  return query<T>(url, () => rawFetchJson<T>(url), { scope: 'public', ttlMs: REFERENCE_TTL_MS });
}

async function rawFetchJson<T>(url: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { headers: { accept: 'application/json' } });
  } catch (cause) {
    throw new DataLoadError(DATA_LOAD_FAILED, { cause });
  }
  if (!response.ok) {
    throw new DataLoadError(`${DATA_LOAD_FAILED} (${response.status} for ${url})`, {
      status: response.status,
    });
  }
  return (await response.json()) as T;
}

export async function loadTalents(build: string, classSlug: string): Promise<TalentFile> {
  return fetchJson<TalentFile>(dataUrl(build, `talents/${classSlug}.json`));
}

export async function loadItems(build: string, classSlug: string): Promise<ItemFile> {
  return fetchJson<ItemFile>(dataUrl(build, `items/${classSlug}.json`));
}

/**
 * A character's items read against its own build, with the current build's rows for every id
 * that build lacks: an old export wearing an item added since (Quick Strike Ring 288927) is
 * named and iconed rather than shown as "Item 288927". The own build's row wins where both
 * have one. When the current build's file covers every id of the old one (`supersets`, the
 * sync's table) the current file alone is read: nothing the export wears goes unnamed, and the
 * page fetches one file instead of two. A build that ships no items file (404) reads the
 * current build alone; any other failure of either fetch rejects.
 */
export async function loadItemsWithCurrentFallback(
  build: string,
  currentBuild: string,
  classSlug: string,
  supersets: ItemSupersets,
): Promise<ItemFile> {
  if (currentItemsCover(supersets, build, currentBuild, classSlug)) return loadItems(currentBuild, classSlug);
  const [own, current] = await Promise.all([
    loadOptional<ItemFile | null>(dataUrl(build, `items/${classSlug}.json`), null),
    loadItems(currentBuild, classSlug),
  ]);
  if (own === null) return current;
  const ownIds = new Set(own.items.map((item) => item.id));
  return { ...own, items: [...own.items, ...current.items.filter((item) => !ownIds.has(item.id))] };
}

/**
 * The shared shape of every optional build file: sets, loot, enchants, suffixes and
 * simbuffs are all "a build the data lane has not regenerated ships none of this," where
 * only a 404 means "absent" and every other failure (5xx, an unreachable network, a
 * malformed file) is a broken build, not an absent one, and is rethrown rather than
 * rendered as "nothing here."
 */
export async function loadOptional<T>(url: string, empty: T): Promise<T> {
  try {
    return await fetchJson<T>(url);
  } catch (error) {
    if (error instanceof DataLoadError && error.status === 404) return empty;
    throw error;
  }
}

/**
 * Names for the wearable items the per-class files leave out (a quality-1 keepsake ring, a
 * totem in the relic slot), so a character wearing one is named rather than numbered.
 * Fetched only when such an id turns up; a build without the file names nothing.
 */
export interface ItemNamesFile {
  build: string;
  names: Record<string, string>;
}

export async function loadItemNames(build: string): Promise<ItemNamesFile> {
  return loadOptional<ItemNamesFile>(dataUrl(build, 'itemnames.json'), { build, names: {} });
}

/** Sets are optional: a build without normalized items ships no sets.json. */
export async function loadSets(build: string): Promise<ItemSet[]> {
  return loadOptional<ItemSet[]>(dataUrl(build, 'sets.json'), []);
}

/**
 * The build's stat weights. Missing is not an error: a build directory emitted before
 * the weights existed, or a preview deployment on older data, should show the gear panel
 * with no score column rather than failing to render at all.
 */
export async function loadWeights(treeVersion: string): Promise<WeightsFile> {
  return loadOptional<WeightsFile>(dataUrl(treeVersion, 'stat-weights.json'), []);
}

export async function loadReference(build: string): Promise<ReferenceData> {
  const [classes, races, combos] = await Promise.all([
    fetchJson<ClassRow[]>(dataUrl(build, 'classes.json')),
    fetchJson<RaceRow[]>(dataUrl(build, 'races.json')),
    fetchJson<Combo[]>(dataUrl(build, 'combos.json')),
  ]);
  return { classes, races, combos };
}

/** The races `combos.json` (the client's CharBaseInfo) lets the class be, in races.json order;
 *  every race when the class is not in the file, so a picker is never empty. */
export function playableRaces(reference: ReferenceData, classSlug: string): RaceRow[] {
  const classId = reference.classes.find((row) => row.slug === classSlug)?.id;
  if (classId === undefined) return reference.races;
  const ids = new Set(reference.combos.filter((combo) => combo.class_id === classId).map((c) => c.race_id));
  return reference.races.filter((race) => ids.has(race.id));
}
