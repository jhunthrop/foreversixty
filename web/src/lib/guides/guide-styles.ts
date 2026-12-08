// web/src/lib/guides/guide-styles.ts
// A spec guide's other playstyles (survival playstyles spec 4.1, 9.2): each non-default style the
// page may show, from the guide's frontmatter `styles` and the spec's `styles` in specs.json. A
// style shows only while its flag is on (`enabled`), from level 60 (a guide shows its level 60
// build) and with a build that decodes; otherwise the guide renders exactly its default style.
import type { GuideStyle } from '../../content.config';
import type { SpecStyle } from '../sim/specs';
import { selectableStyle } from '../styles/playstyle';
import { playstyleCopy } from '../styles/copy';
import type { DecodedTreeView } from './build-tree';
import type { RotationItem, SpellLookup } from './rotation-lists';

/** The level a guide's builds describe. */
const GUIDE_LEVEL = 60;

export interface GuideStyleView {
  id: string;
  label: string;
  code: string;
  trees: DecodedTreeView[];
  /** The stats in the guide's order, weighed by the style's own band (stat-lane.ts). */
  statPriority: string[];
  /** The one line under the style's numbers while it is not yet checked against logs. */
  marker?: string;
}

export function guideStyleViews(
  styles: readonly SpecStyle[],
  entries: Readonly<Record<string, Pick<GuideStyle, 'build' | 'statPriority'>>> | undefined,
  decode: (code: string) => DecodedTreeView[] | undefined,
): GuideStyleView[] {
  const views: GuideStyleView[] = [];
  for (const style of styles) {
    const entry = entries?.[style.id];
    if (style.default || entry === undefined || !selectableStyle(style, GUIDE_LEVEL)) continue;
    const trees = decode(entry.build);
    if (trees === undefined || trees.length === 0) continue;
    views.push({
      id: style.id,
      label: style.label,
      code: entry.build,
      trees,
      statPriority: [...entry.statPriority],
      ...(style.logChecked ? {} : { marker: playstyleCopy.marker(style.label) }),
    });
  }
  return views;
}

/** The Talents and builds lane's row for a style ("Weave"), beside the default style's rows. */
export function styleBuildBlock(view: GuideStyleView): {
  kind: string;
  id: string;
  label: string;
  code: string;
  trees: DecodedTreeView[];
} {
  return { kind: view.id, id: `${view.id}-build`, label: view.label, code: view.code, trees: view.trees };
}

/** A style's frontmatter priority as rotation rows, named and iconed from the build's spell
 *  data; a spell the build does not know is left out rather than shown unnamed. */
export function stylePriorityRows(
  priority: readonly { spell: number; clause: string }[],
  facts: SpellLookup,
): RotationItem[] {
  return priority.flatMap(({ spell, clause }) => {
    const known = facts(spell);
    if (known === undefined) return [];
    return [
      {
        spellId: spell,
        name: known.name,
        ...(known.rank ? { rank: known.rank } : {}),
        ...(known.icon === undefined ? {} : { icon: known.icon }),
        clause,
      },
    ];
  });
}
