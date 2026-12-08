// web/src/lib/planner/guide-builds.ts
// The planner rail's Guide builds (lane P7, info-density MUST 2): every spec guide's published
// builds for the class on screen, its levelling build and its raid build where it has one, read
// at build time from the guides' frontmatter (`build`, `raidBuild`). Each row names the spec, the
// build, its split and opens it in the guide's own levelling order (lib/guides/build-links.ts).
import { loadBuildHref } from '../guides/build-links';
import { plannerCopy } from './copy';
import { SPECS } from '../sim/specs';

/** One published guide build, as planner.astro reads it from the guides collection. */
export interface GuideBuild {
  classSlug: string;
  /** The guide's spec slug (`survival`). */
  specSlug: string;
  /** `style`: a playstyle's build (survival playstyles spec 4.5), named by the style. */
  kind: 'leveling' | 'raid' | 'style';
  /** The playstyle a `style` build is for ("Weave"). */
  style?: { id: string; label: string };
  /** The FS1 code (`FS1:<build>:<class>:<race>:<trees>:<gear>`). */
  code: string;
}

export interface GuideBuildRow {
  key: string;
  /** The spec as a player names it (`Survival`). */
  name: string;
  /** The spec's icon file name (no extension), when the catalogue has one. */
  icon?: string;
  /** `Level 60 build`, `Raid build`, or the playstyle's name (`Weave`). */
  label: string;
  /** Points per tree, in tree order. */
  split: number[];
  /** Opens the build in the planner in the guide's levelling order. */
  href: string;
  /** The tree ranks segment, each tree's trailing zeros trimmed: what `sameTrees` compares. */
  trees: string;
}

const TREES_PART = 4;

/** A code's tree ranks segment, each tree's trailing zeros trimmed; null when it has none. */
export function codeTrees(code: string): string | null {
  const part = code.split(':')[TREES_PART];
  if (part === undefined || !/^[0-9/]+$/.test(part)) return null;
  return part
    .split('/')
    .map((tree) => tree.replace(/0+$/, ''))
    .join('/');
}

/** The same normal form for a build's ranks per tree (the planner's `treeRanksFor`). */
export function ranksTrees(ranks: readonly (readonly number[])[]): string {
  return ranks.map((tree) => tree.join('').replace(/0+$/, '')).join('/');
}

/** The points a guide build spends where the build on screen does not, talent by talent (two
 *  tree ranks segments in the `codeTrees` form): how far the build on screen is from the guide's. */
export function treesOff(guide: string, mine: string): number {
  const mineTrees = mine.split('/');
  return guide.split('/').reduce((sum, tree, at) => {
    const own = mineTrees[at] ?? '';
    return (
      sum + [...tree].reduce((off, digit, i) => off + Math.max(0, Number(digit) - Number(own[i] ?? 0)), 0)
    );
  }, 0);
}

/** A guide build against the build on screen: the points off, the first talent the guide takes that
 *  the build on screen lacks (tree order, then the tree's own talent order), and the split's change
 *  tree by tree (the guide's minus the build's). */
export interface GuideDiff {
  off: number;
  missing: string | null;
  delta: number[];
}

export function guideDiff(guide: string, mine: string, names: readonly (readonly string[])[]): GuideDiff {
  const mineTrees = mine.split('/');
  let missing: string | null = null;
  guide.split('/').forEach((tree, at) => {
    const own = mineTrees[at] ?? '';
    [...tree].forEach((digit, i) => {
      if (missing === null && Number(digit) > Number(own[i] ?? 0)) missing = names[at]?.[i] ?? null;
    });
  });
  const mineSplit = treesSplit(mine);
  return {
    off: treesOff(guide, mine),
    missing,
    delta: treesSplit(guide).map((points, at) => points - (mineSplit[at] ?? 0)),
  };
}

/** A split change as a player reads it: "+2/−2/0". */
export function deltaText(delta: readonly number[]): string {
  return delta.map((n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')).join('/');
}

/** Points per tree of a tree ranks segment. */
export function treesSplit(trees: string): number[] {
  return trees.split('/').map((tree) => [...tree].reduce((sum, digit) => sum + Number(digit), 0));
}

/** A spec's builds in the rail: levelling, raid, then its playstyles. */
const KIND_ORDER: Readonly<Record<GuideBuild['kind'], number>> = { leveling: 0, raid: 1, style: 2 };

function rowLabel(build: GuideBuild): string {
  if (build.kind === 'style') return build.style?.label ?? plannerCopy.guideRaidBuild;
  return build.kind === 'leveling' ? plannerCopy.guideLevelingBuild : plannerCopy.guideRaidBuild;
}

/** The class's guide builds as rail rows: by spec in tree order, the levelling build first. */
export function guideBuildRows(builds: readonly GuideBuild[], classSlug: string): GuideBuildRow[] {
  const specs = SPECS.filter((spec) => spec.class_slug === classSlug);
  const rank = (slug: string): number => {
    const at = specs.findIndex((spec) => spec.spec_slug === slug);
    return at === -1 ? specs.length : at;
  };
  return builds
    .filter((build) => build.classSlug === classSlug && codeTrees(build.code) !== null)
    .sort((a, b) => rank(a.specSlug) - rank(b.specSlug) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind])
    .map((build) => {
      const spec = specs.find((row) => row.spec_slug === build.specSlug);
      const trees = codeTrees(build.code) ?? '';
      const fullSpec = `${build.classSlug}-${build.specSlug}`;
      const row: GuideBuildRow = {
        key: `${fullSpec}-${build.style?.id ?? build.kind}`,
        name: spec?.name ?? build.specSlug,
        label: rowLabel(build),
        split: treesSplit(trees),
        href: loadBuildHref(build.code, fullSpec),
        trees,
      };
      if (spec !== undefined) row.icon = spec.icon;
      return row;
    });
}
