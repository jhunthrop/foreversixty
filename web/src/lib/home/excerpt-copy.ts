// web/src/lib/home/excerpt-copy.ts
// The tier excerpt's words on Home (book spec 5, "Tier excerpt"). The count comes from the list.
import type { Faction } from '../bis/types';
import { FACTION_LABELS } from '../tiers/tier-copy';

export const excerptCopy = {
  title: 'Tier list',
  /** Beside the faction label: "[crest] Alliance damage, DPS at level 60". */
  meta: 'damage, DPS at level 60',
  all: (count: number): string => `All ${count} specs`,
  listLabel: (faction: Faction): string => `${FACTION_LABELS[faction]} damage specs, level 60`,
  empty: 'Nothing to rank for this faction yet.',
} as const;
