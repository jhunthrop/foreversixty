// web/src/lib/sim/talent-loadouts.ts
// The ranks a read-only talent tree is drawn at (SimTalentsSection through `viewTrees`).
import { ranksFromTalentsString } from './character';
import type { TalentIndex } from '../game/rules';

/**
 * An engine talents string ("05505-5530515-") as talent id → rank, each talent at the rank its
 * position in its tree's string gives it, never past its maximum: the ranks every read-only tree
 * of a build is drawn at (ui/TalentTrees through `viewTrees`).
 */
export function talentRanks(index: TalentIndex, talents: string): Map<number, number> {
  const ranks = ranksFromTalentsString(talents);
  return new Map(
    index.trees.flatMap((tree, treeIndex) =>
      tree.talents.map((talent, position): [number, number] => [
        talent.id,
        Math.min(talent.max_rank, ranks[treeIndex]?.[position] ?? 0),
      ]),
    ),
  );
}
