// web/src/lib/planner/item-supersets.ts
// Which older builds' item files the active build's file covers id for id, per class
// (src/data/generated/item-supersets.json, written by scripts/sync-data.mjs from the published
// files). A character stamped with such a build (an export saved before the last client move)
// reads the current file alone: one ~400 KB fetch instead of both builds' files, and every item
// its old export wears is still named, since the current file holds every id the old one did.
import generated from '../../data/generated/item-supersets.json';

export interface ItemSupersets {
  /** The build the table was written against; a table for another build covers nothing. */
  active: string;
  /** Build -> the class slugs whose items the active build's file covers. */
  builds: Readonly<Record<string, readonly string[]>>;
}

export const ITEM_SUPERSETS: ItemSupersets = generated;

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
