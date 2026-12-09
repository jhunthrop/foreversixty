// web/src/lib/planner/item-supersets.ts
// Which older builds' item files the active build's file covers id for id, per class
// (src/data/generated/item-supersets.json, written by scripts/sync-data.mjs from the published
// files). A character stamped with such a build (an export saved before the last client move)
// reads the current file alone: one ~400 KB fetch instead of both builds' files, and every item
// its old export wears is still named, since the current file holds every id the old one did.
//
// Only the page store that reads items imports this table and hands it to
// loadItemsWithCurrentFallback. load.ts itself never imports generated data: it is reached by
// pure helpers (ui/assets.ts, sim/buff-names.ts) that the Playwright specs load before any sync
// has written src/data/generated.
import generated from '../../data/generated/item-supersets.json';
import type { ItemSupersets } from './load';

export const ITEM_SUPERSETS: ItemSupersets = generated;
