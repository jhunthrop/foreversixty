// web/src/lib/search/search-index.ts
// `/data/{build}/search.json` (Wave 3 contract W3-C8): the one file the apps' search reads to
// find items on the phone, offline: names, quality, slot, levels, icon and the classes that may
// use each item the class files carry. Pure: the endpoint (`pages/data/[build]/search.json.ts`)
// reads the build's files and hands them here.
import { gzipSync } from 'node:zlib';
import type { Item } from '../game/types';

/** How many `item-uses/{shard}.json` files the build splits its item uses into; an item's
 *  shard is `id % ITEM_USES_SHARDS`. Published in search.json so the apps never hardcode it. */
export const ITEM_USES_SHARDS = 64;

/** The spec's ceiling on search.json's gzipped size (spec §5.4 Data). */
export const SEARCH_INDEX_MAX_GZIP_BYTES = 300 * 1024;

export interface SearchItem {
  id: number;
  name: string;
  icon: string;
  quality: number;
  slot: string;
  item_level: number;
  required_level: number;
  /** Class slugs whose items file carries the item, in the class files' order. */
  classes: string[];
}

export interface SearchIndex {
  build: string;
  item_uses_shards: number;
  items: SearchItem[];
}

export interface ClassItemsInput {
  classSlug: string;
  items: readonly Pick<Item, 'id' | 'name' | 'icon' | 'quality' | 'slot' | 'item_level' | 'required_level'>[];
}

export interface SearchIndexInput {
  build: string;
  /** One entry per class items file, in class order. */
  classItems: readonly ClassItemsInput[];
}

function searchItems(classItems: readonly ClassItemsInput[]): SearchItem[] {
  const byId = new Map<number, SearchItem>();
  for (const { classSlug, items } of classItems) {
    for (const item of items) {
      const known = byId.get(item.id);
      if (known) {
        byId.set(item.id, { ...known, classes: [...known.classes, classSlug] });
        continue;
      }
      byId.set(item.id, {
        id: item.id,
        name: item.name,
        icon: item.icon,
        quality: item.quality,
        slot: item.slot,
        item_level: item.item_level,
        required_level: item.required_level,
        classes: [classSlug],
      });
    }
  }
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

export function buildSearchIndex(input: SearchIndexInput): SearchIndex {
  return {
    build: input.build,
    item_uses_shards: ITEM_USES_SHARDS,
    items: searchItems(input.classItems),
  };
}

/** The file's JSON; throws when it gzips over `maxGzipBytes`, so the site build fails rather
 *  than ship an index the phones should not download (spec §5.4 Data). */
export function encodeSearchIndex(
  index: SearchIndex,
  maxGzipBytes: number = SEARCH_INDEX_MAX_GZIP_BYTES,
): string {
  const json = JSON.stringify(index);
  const size = gzipSync(json).length;
  if (size > maxGzipBytes) {
    throw new Error(
      `search.json for ${index.build} is ${size} bytes gzipped, over the ${maxGzipBytes}-byte ceiling`,
    );
  }
  return json;
}
