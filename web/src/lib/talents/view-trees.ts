// web/src/lib/talents/view-trees.ts
// A class's talent trees as ui/TalentTrees draws them (spec 2026-11-08 sections 4.4 and 5.4;
// talent-tree lane 2026-11-10). `viewTrees`: any read-only build (the sim, /sim/talents) in the
// game's colours, over the one frame builder every tree on the site is drawn from.
import { SPECS } from '../sim/specs';
import { iconUrl } from '../ui/assets';
import { type TalentCellView, type TalentTreeView, viewState } from '../ui/talent-tree';
import { connectorsFor, gridViewBox } from './connectors';
import { gridCells, gridSize } from './grid';
import { dataUrl } from '../game/load';
import type { TalentIndex } from '../game/rules';
import type { Talent, TalentTree } from '../game/types';

/** The talent frame's tiers: every class's trees fill seven. */
export const GAME_TIERS = 7;

export interface ViewTreesInput {
  index: TalentIndex;
  /** Talent id → rank; a talent it does not name is untaken. */
  ranks: ReadonlyMap<number, number>;
  classSlug: string;
  /** The talent data's build: the icons are its files. */
  build: string;
  /** Carry every rank's text on the cells, so the trees open their own tooltips. False on a page
   *  whose tooltip host serves the text (a guide's bundle): the island's props stay small. */
  withText?: boolean;
}

/** A tree's head icon: its spec's icon from the generated spec list, '' when it has none. */
export function treeIconSrc(classSlug: string, treeIndex: number, build: string): string {
  const icon = SPECS.find((row) => row.class_slug === classSlug && row.tree_index === treeIndex)?.icon;
  return iconUrl(build, icon) ?? '';
}

/** A cell's place, icon and rank, the parts every tree shares. */
export function baseCell(
  talent: Talent,
  tier: number,
  column: number,
  rank: number,
  build: string,
  withText: boolean,
): Omit<TalentCellView, 'state'> {
  return {
    id: talent.id,
    tier,
    column,
    name: talent.name,
    icon: talent.icon,
    iconSrc: iconUrl(build, talent.icon) ?? '',
    rank,
    max: talent.max_rank,
    ...(withText ? { ranks: talent.ranks.map((row) => row.description) } : {}),
  };
}

/** The tree around its cells: head, art, the seven-tier grid and the arrows at these ranks. */
export function treeFrame(
  tree: TalentTree,
  treeIndex: number,
  classSlug: string,
  ranks: ReadonlyMap<number, number>,
  cells: TalentCellView[],
  build: string,
): TalentTreeView {
  // Every tree is drawn at the game frame's seven tiers (a trimmed tree too), so a tree's height
  // is the same everywhere and the planner's loading reserve holds it (spec 5.2).
  const size = { ...gridSize(tree), tiers: Math.max(GAME_TIERS, gridSize(tree).tiers) };
  const byId = new Map(tree.talents.map((talent) => [talent.id, talent]));
  return {
    id: tree.id,
    name: tree.name,
    iconSrc: treeIconSrc(classSlug, treeIndex, build),
    points: cells.reduce((sum, cell) => sum + cell.rank, 0),
    ...(tree.background ? { artSrc: dataUrl(build, `trees/${tree.background}.webp`) } : {}),
    columns: size.columns,
    tiers: size.tiers,
    viewBox: gridViewBox(size.tiers, size.columns),
    connectors: connectorsFor(tree, new Map(ranks)).map((c) => ({
      d: c.d,
      met: c.met,
      from: c.from,
      needs: byId.get(c.to)?.prereq_rank ?? 0,
    })),
    cells,
  };
}

/** A read-only build's trees: untaken greyed, partial green, maxed gold, arrows met in gold. */
export function viewTrees({
  index,
  ranks,
  classSlug,
  build,
  withText = true,
}: ViewTreesInput): TalentTreeView[] {
  return index.trees.map((tree, treeIndex) => {
    const cells = gridCells(tree).map(({ talent, tier, column }) => {
      const rank = Math.min(talent.max_rank, ranks.get(talent.id) ?? 0);
      return {
        ...baseCell(talent, tier, column, rank, build, withText),
        state: viewState(rank, talent.max_rank),
      };
    });
    return treeFrame(tree, treeIndex, classSlug, ranks, cells, build);
  });
}
