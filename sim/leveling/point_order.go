package leveling

import "strings"

// cell is one talent in the order climbLadder searches: the spec's own
// tree first, then the other two in tree order, each top row down and left
// to right (LoadTalentTrees' own order).
type cell struct {
	tree int
	node TalentNode
}

// climbLadder spends one point a level from 10 up to level, never removing
// one, and returns the ranks held per tree by talent id. Each level adds
// the first cell (own tree first, then tier, then column) where that
// level's walk (walkLevel) has more ranks than the climb so far and the
// point is legal - the planner's own rules: pointsPerTier*tier points
// already in the tree, the prerequisite at its rank, below max rank. Where
// the walk only adds points that is exactly its per-level diff. Where it
// moves a rank (an own-tree spine giving way to a wide row), no such cell
// may exist, and the point goes instead to the first legal cell where the
// build's level-60 targets have more ranks than the climb so far. A level
// with no legal point at all spends nothing.
func climbLadder(activeTrees []TalentTree, targets map[int]int, ownTreeIndex, level int) []map[int]int {
	cells := searchOrder(activeTrees, ownTreeIndex)
	ranks := make([]map[int]int, len(activeTrees))
	inTree := make([]int, len(activeTrees))
	for i := range ranks {
		ranks[i] = make(map[int]int)
	}
	legal := func(c cell) bool {
		if inTree[c.tree] < pointsPerTier*c.node.Tier || ranks[c.tree][c.node.ID] >= c.node.MaxRank {
			return false
		}
		return c.node.PrereqTalentID == 0 || ranks[c.tree][c.node.PrereqTalentID] >= c.node.PrereqRank
	}
	for lvl := 10; lvl <= level; lvl++ {
		walk := walkRanks(activeTrees, targets, ownTreeIndex, lvl)
		pick, found := firstCell(cells, func(c cell) bool {
			return walk[c.tree][c.node.ID] > ranks[c.tree][c.node.ID] && legal(c)
		})
		if !found {
			pick, found = firstCell(cells, func(c cell) bool {
				return min(targets[c.node.ID], c.node.MaxRank) > ranks[c.tree][c.node.ID] && legal(c)
			})
		}
		if !found {
			continue
		}
		ranks[pick.tree][pick.node.ID]++
		inTree[pick.tree]++
	}
	return ranks
}

func searchOrder(trees []TalentTree, ownTreeIndex int) []cell {
	treeOrder := []int{ownTreeIndex}
	for i := range trees {
		if i != ownTreeIndex {
			treeOrder = append(treeOrder, i)
		}
	}
	var cells []cell
	for _, ti := range treeOrder {
		if ti < 0 || ti >= len(trees) {
			continue
		}
		for _, node := range trees[ti].Talents {
			cells = append(cells, cell{tree: ti, node: node})
		}
	}
	return cells
}

func firstCell(cells []cell, ok func(cell) bool) (cell, bool) {
	for _, c := range cells {
		if ok(c) {
			return c, true
		}
	}
	return cell{}, false
}

// rankString writes ranks in LadderTalentString's own positional form.
func rankString(trees []TalentTree, ranks []map[int]int) string {
	parts := make([]string, len(trees))
	for i, tree := range trees {
		var sb strings.Builder
		for _, node := range tree.Talents {
			sb.WriteByte(byte('0' + ranks[i][node.ID]))
		}
		parts[i] = sb.String()
	}
	return strings.Join(parts, "-")
}
