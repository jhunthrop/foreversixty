// web/src/lib/report/planner-link.ts
// Turning a COMBATANT_INFO row into a link the planner opens.
//
// The link is one parameter carrying the addon's own FS1 export string:
//   /planner?code=FS1:<data-build>:<class-slug>:<race-slug>:<t1>/<t2>/<t3>:<slot>=<id>,...
// so the planner already reads it (src/lib/fs1/fs1.ts), the addon writes the same
// thing, and a player can paste one from either side.
//
// Two limits are the log's, not this module's, and the link's own label states them:
//   race          no combat-log event records it, so the field is empty and the planner
//                 picks the first race legal for the class
//   talent ranks  the retail-v16 roster decoder emits chosen spell ids, which cannot be
//                 turned into per-talent ranks; a Classic-shaped decoder emits one rank
//                 per talent in tab order, which can. The link carries talents only when
//                 the array's length matches the class's talent count.
import { encodeFS1 } from '../fs1/fs1';
import { classSlugOf, gearFromCombatant, treeRanksFromTalents } from './combatant-gear';
import type { CombatantRow } from './types';

export interface PlannerLinkInput {
  /** src/data/active-build.json's `build`. */
  dataBuild: string;
  className: string | undefined;
  /** Talents per tree for this class, from the planner's own talent file. */
  treeSizes: number[];
  combatant: CombatantRow;
}

export interface PlannerLink {
  href: string;
  /** False when only gear could be carried, which the label already says. */
  talents: boolean;
  label: string;
}

export function plannerLinkFor(input: PlannerLinkInput): PlannerLink | null {
  const classSlug = classSlugOf(input.className);
  if (classSlug === null) return null;

  const treeRanks = treeRanksFromTalents(input.combatant.talents, input.treeSizes);
  const code = encodeFS1({
    dataBuild: input.dataBuild,
    classSlug,
    // No combat-log event records race. The planner repairs an empty race to the first
    // one legal for the class, which is the honest default.
    raceSlug: '',
    treeRanks: treeRanks ?? [[], [], []],
    gear: gearFromCombatant(input.combatant.gear),
  });

  return {
    href: `/planner?code=${encodeURIComponent(code)}`,
    talents: treeRanks !== null,
    label: treeRanks === null ? 'Gear in the planner' : 'Build in the planner',
  };
}
