// web/src/lib/talents/tree-ranks.ts
// A tree-rank string read as per-tree rank arrays.

/** One base-36 digit per talent, tab order -- the convention every tree-rank string on the
 *  site already shares (FS1, `MeCharacter.build.talents.trees`, a BiS band's `talents`). */
export function bandTreeRanksFrom(bandTalents: string): number[][] {
  return bandTalents.split('-').map((tree) => [...tree].map((digit) => Number.parseInt(digit, 36) || 0));
}
