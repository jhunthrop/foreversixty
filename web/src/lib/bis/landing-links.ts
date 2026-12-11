// web/src/lib/bis/landing-links.ts
// Where a spec link to best in slot opens: the spec's level 60 page (lib/bis/band-path.ts). Signed
// out the link carries no faction (the spec page's default stands); with a character it carries
// theirs.
import { bisBandHref } from './band-path';
import type { Faction } from './types';

const DEFAULT_LINK_FACTION: Faction = 'alliance';

function factionQuery(faction: Faction | undefined): string {
  return faction === undefined || faction === DEFAULT_LINK_FACTION ? '' : `?faction=${faction}`;
}

export interface SpecLinkTarget {
  classSlug: string;
  specSlug: string;
  faction?: Faction;
}

/** `/bis/warrior/fury`, with `?faction=horde` for Horde (raid first: one level 60 page). */
export function specLinkHref({ classSlug, specSlug, faction }: SpecLinkTarget): string {
  return bisBandHref(classSlug, specSlug, factionQuery(faction));
}
