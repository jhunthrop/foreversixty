// web/src/lib/planner/editor-trees.ts
// A class's talent trees as ui/TalentTrees draws them (spec 2026-11-08 sections 4.4 and 5.4,
// decisions P2 to P5, ruling P4; talent-tree lane 2026-11-10). `editorTrees`: the planner's, every
// cell's state in the game's colours, with a character's level cap greying the unspent cells (P3)
// and its tooltip saying why; a locked cell's tooltip naming what it needs (P5); the gold dot and
// band line on a cell whose rank differs from a compared band; the planned-ahead mark on a cell
// holding points past the character's level. Drawn over talents/view-trees' frame, so every tree
// on the site is drawn from one builder.
import { cellState, type TalentCellView, type TalentTreeView } from '../ui/talent-tree';
import type { BandDiffView } from './band-compare';
import { bandCompareCopy, plannerCopy } from './copy';
import { pointsAvailableAt, ranksByTalent } from '../game/derive';
import { gridCells } from '../talents/grid';
import { canAddPoint, type TalentIndex } from '../game/rules';
import { MAX_POINTS } from '../game/types';
import { baseCell, treeFrame } from '../talents/view-trees';

export interface EditorTreesInput {
  index: TalentIndex;
  order: readonly number[];
  classSlug: string;
  /** The character's level, or null: its points stop there (P3) and the rest are planned (P4). */
  characterLevel: number | null;
  readOnly: boolean;
  bandDiff: BandDiffView | null;
  /** The talent data's build: the icons are its files. */
  build: string;
}

export function editorTrees({
  index,
  order,
  classSlug,
  characterLevel,
  readOnly,
  bandDiff,
  build,
}: EditorTreesInput): TalentTreeView[] {
  const ranks = ranksByTalent([...order]);
  const available = characterLevel === null ? MAX_POINTS : pointsAvailableAt(characterLevel);
  const atCap = characterLevel !== null && order.length >= available;
  const planned = new Map<number, number>();
  order.forEach((id, i) => {
    if (characterLevel !== null && i >= available) planned.set(id, (planned.get(id) ?? 0) + 1);
  });
  return index.trees.map((tree, treeIndex) => {
    const cells: TalentCellView[] = gridCells(tree).map(({ talent, tier, column }) => {
      const rank = ranks.get(talent.id) ?? 0;
      const decision = readOnly
        ? { ok: false as const, reason: '' }
        : canAddPoint(index, [...order], talent.id);
      const capped = decision.ok && atCap;
      // The dot marks what a load would change; an empty build has nothing to change yet.
      const differs = order.length > 0 && (bandDiff?.diffTalentIds.has(talent.id) ?? false);
      const cell: TalentCellView = {
        ...baseCell(talent, tier, column, rank, build, true),
        state: cellState(rank, talent.max_rank, decision.ok && !capped),
        differs,
        // A maxed talent says nothing more, as the client's tooltip: its rank line is the answer.
        req:
          rank >= talent.max_rank
            ? ''
            : capped && characterLevel !== null
              ? plannerCopy.noPointsLeft(characterLevel)
              : decision.ok
                ? ''
                : decision.reason,
        band:
          differs && bandDiff !== null
            ? bandCompareCopy.bandRankTooltipLine(
                bandDiff.bandLabel,
                bandDiff.bandRankById.get(talent.id) ?? 0,
                talent.max_rank,
              )
            : '',
      };
      if (capped) cell.plannable = true;
      if ((planned.get(talent.id) ?? 0) > 0 && characterLevel !== null) {
        cell.planned = true;
        cell.plannedLabel = plannerCopy.plannedCell(characterLevel);
      }
      return cell;
    });
    return treeFrame(tree, treeIndex, classSlug, ranks, cells, build);
  });
}
