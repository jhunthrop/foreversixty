#!/usr/bin/env node
// tools/carry-raid-builds.mjs <oldBuild> <newBuild>
//
// Every FS1 code in data/curated/raid-builds.json (each spec's `build` and each style's
// `build`) is stamped with a client build id. When the active build moves
// (tools/activate-build.sh), this script carries each code onto the new build's talent
// trees.
//
// The FS1 decoder (and the addon) read a tree's digit string purely by array index, so a
// build laid out against one tree shape reads wrong against another. Between two client
// builds a talent can move tier or column, lose or gain ranks, be renamed in place (the same
// talent id with a different effect), or be dropped altogether; and a tree can reshuffle so
// that ids and names change partners (1.60.1.70374 -> 70425 swapped Tidal Focus and Totemic
// Focus's positions). Neither "the digits as written" nor "the talent id" survives all of
// that. The one handle that means the same thing to a player is the talent's NAME within
// its tree, so that is what this script carries: decode the code against its OWN stamped
// build into (tree, talent name) -> rank, then place every ranked talent onto the new
// build's tree by that name.
//
// A carry succeeds only when every name is found, no rank exceeds the new max_rank, the
// result is legal (no unmet prereq, every tier reached with 5 points per tier below it) and
// it still spends the full 51 points. Otherwise the script names each spec and talent it
// could not place, writes NOTHING, and exits 1, so the client watcher's activation stops
// before it can commit a build that reads wrong.
//
// Identical trees reduce this to a pure re-stamp: every name lands where it was.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// web/src/lib/game/types.ts's own constants; this is a plain Node script with no loader for
// the web's TypeScript.
const POINTS_PER_TIER = 5;
const TOTAL_POINTS = 51;
const RAID_BUILDS = 'data/curated/raid-builds.json';

/** `FS1:<build>:<class>:<race>:<t1>/<t2>/<t3>:<gear...>`: gear is captured raw and never touched. */
const CODE_RE = /^FS1:([^:]*):([^:]*):([^:]*):([^:]*):(.*)$/;

/** One base-36 digit per rank, trailing zeros trimmed: byte-identical to fs1.ts's `encodeTree`. */
function encodeTree(ranks) {
  const digits = ranks.map((rank) => Math.max(0, Math.min(35, rank)).toString(36));
  const trimmed = digits.join('').replace(/0+$/, '');
  return trimmed === '' ? '0' : trimmed;
}

function parseTreeField(field) {
  return field.split('/').map((tree) => [...tree].map((digit) => Number.parseInt(digit, 36)));
}

/** A reader of data/builds/<build>/talents/<class>.json under repoRoot, cached per file. */
export function talentReader(repoRoot) {
  const cache = new Map();
  return (build, classSlug) => {
    const key = `${build}/${classSlug}`;
    if (cache.has(key)) return cache.get(key);
    const file = JSON.parse(readFileSync(join(repoRoot, 'data/builds', build, 'talents', `${classSlug}.json`), 'utf8'));
    const trees = [...file.trees].sort((a, b) => a.position - b.position);
    // A tree's digits index straight into `tree.talents[i]`, which is only right when the
    // file ships each tree's talents tier/column ascending.
    for (const tree of trees) {
      for (let i = 1; i < tree.talents.length; i++) {
        const prev = tree.talents[i - 1];
        const cur = tree.talents[i];
        if (cur.tier < prev.tier || (cur.tier === prev.tier && cur.column <= prev.column)) {
          throw new Error(`${build}/${classSlug}: ${tree.name} is not tier/column ascending at index ${i}`);
        }
      }
    }
    cache.set(key, trees);
    return trees;
  };
}

/**
 * Every legality rule the game enforces: no talent above its max_rank, every prereq met,
 * every tier reached with 5 points per tier below it. One message per violation.
 */
export function legalityIssues(trees, ranksPerTree) {
  const issues = [];
  const rankOf = new Map();
  const byId = new Map();
  const pointsInTierByTree = trees.map(() => new Map());

  trees.forEach((tree, treeIndex) => {
    const ranks = ranksPerTree[treeIndex] ?? [];
    tree.talents.forEach((talent, index) => {
      const rank = ranks[index] ?? 0;
      byId.set(talent.id, talent);
      if (rank <= 0) return;
      rankOf.set(talent.id, rank);
      const tierPoints = pointsInTierByTree[treeIndex];
      tierPoints.set(talent.tier, (tierPoints.get(talent.tier) ?? 0) + rank);
      if (rank > talent.max_rank) {
        issues.push(`${tree.name}/${talent.name}: rank ${rank} > max_rank ${talent.max_rank}`);
      }
    });
  });

  for (const talent of byId.values()) {
    const have = rankOf.get(talent.id) ?? 0;
    if (have <= 0 || talent.prereq_talent_id === null || talent.prereq_talent_id === undefined) continue;
    const need = talent.prereq_rank ?? 0;
    const prereqHave = rankOf.get(talent.prereq_talent_id) ?? 0;
    if (prereqHave < need) {
      const prereqName = byId.get(talent.prereq_talent_id)?.name ?? talent.prereq_talent_id;
      issues.push(`${talent.name} needs ${need} in ${prereqName}, has ${prereqHave}`);
    }
  }

  trees.forEach((tree, treeIndex) => {
    let cumulativeBelow = 0;
    const tierPoints = pointsInTierByTree[treeIndex];
    for (const tier of [...tierPoints.keys()].sort((a, b) => a - b)) {
      const points = tierPoints.get(tier) ?? 0;
      if (points > 0 && cumulativeBelow < POINTS_PER_TIER * tier) {
        issues.push(`${tree.name} tier ${tier}: ${points} spent, only ${cumulativeBelow} below (needs ${POINTS_PER_TIER * tier})`);
      }
      cumulativeBelow += points;
    }
  });

  return issues;
}

/** The code's ranked talents: `${tree name}/${talent name}` -> rank. */
export function rankedByName(trees, ranksPerTree) {
  const ranked = new Map();
  trees.forEach((tree, treeIndex) => {
    const ranks = ranksPerTree[treeIndex] ?? [];
    tree.talents.forEach((talent, index) => {
      const rank = ranks[index] ?? 0;
      if (rank > 0) ranked.set(`${tree.name}/${talent.name}`, rank);
    });
  });
  return ranked;
}

function spentPoints(ranksPerTree) {
  return ranksPerTree.flat().reduce((sum, rank) => sum + (rank ?? 0), 0);
}

/**
 * Carries one code onto `toBuild` by talent name. `problems` is empty when the carry is
 * clean; otherwise it names everything a person has to resolve.
 */
export function carryCode(code, toBuild, talentsFor) {
  const match = CODE_RE.exec(code);
  if (!match) throw new Error(`not an FS1 code: ${code}`);
  const [, fromBuild, classSlug, raceSlug, treeField, gearTail] = match;

  const fromTrees = talentsFor(fromBuild, classSlug);
  const toTrees = talentsFor(toBuild, classSlug);
  const fromRanks = parseTreeField(treeField);

  const problems = [];
  const stampIssues = legalityIssues(fromTrees, fromRanks);
  if (stampIssues.length > 0) {
    problems.push(`illegal against its own stamped build ${fromBuild}: ${stampIssues.join('; ')}`);
  }

  const slotByName = new Map();
  toTrees.forEach((tree, treeIndex) => {
    tree.talents.forEach((talent, index) => {
      slotByName.set(`${tree.name}/${talent.name}`, { treeIndex, index, maxRank: talent.max_rank });
    });
  });

  const toRanks = toTrees.map((tree) => new Array(tree.talents.length).fill(0));
  for (const [name, rank] of rankedByName(fromTrees, fromRanks)) {
    const slot = slotByName.get(name);
    if (!slot) {
      problems.push(`${name} (${rank} point${rank === 1 ? '' : 's'}) is not in the ${toBuild} tree`);
      continue;
    }
    if (rank > slot.maxRank) {
      problems.push(`${name} has ${slot.maxRank} rank${slot.maxRank === 1 ? '' : 's'} in ${toBuild}, the build spends ${rank}`);
    }
    toRanks[slot.treeIndex][slot.index] = Math.min(rank, slot.maxRank);
  }

  problems.push(...legalityIssues(toTrees, toRanks));
  const total = spentPoints(toRanks);
  if (total !== TOTAL_POINTS) problems.push(`spends ${total} points, not ${TOTAL_POINTS}`);

  const newTreeField = toRanks.map(encodeTree).join('/');
  return {
    newCode: `FS1:${toBuild}:${classSlug}:${raceSlug}:${newTreeField}:${gearTail}`,
    changed: newTreeField !== treeField,
    problems,
  };
}

/** Every code in the file, as `{ id, path }` where path is the key chain to its `build`. */
function codesOf(raidBuilds) {
  const codes = [];
  for (const spec of Object.keys(raidBuilds).sort()) {
    codes.push({ id: spec, path: [spec] });
    for (const style of Object.keys(raidBuilds[spec].styles ?? {}).sort()) {
      codes.push({ id: `${spec}/${style}`, path: [spec, 'styles', style] });
    }
  }
  return codes;
}

function entryAt(root, path) {
  return path.reduce((node, key) => node[key], root);
}

/** A copy of root with the `build` at path replaced: the parsed file is never mutated. */
function withBuildAt(root, path, build) {
  if (path.length === 0) return { ...root, build };
  const [head, ...rest] = path;
  return { ...root, [head]: withBuildAt(root[head], rest, build) };
}

/**
 * Carries every raid build from `oldBuild` to `newBuild`. A code must be stamped with one of
 * the two (a rerun after a partial move finds codes already on the new build). Returns
 * `{ next, failures, results }`; `next` is the rewritten file, meaningful only when
 * `failures` is empty.
 */
export function carryRaidBuilds(raidBuilds, oldBuild, newBuild, talentsFor) {
  const failures = [];
  const results = [];
  let next = raidBuilds;
  for (const { id, path } of codesOf(raidBuilds)) {
    const code = entryAt(raidBuilds, path).build;
    const stamp = CODE_RE.exec(code)?.[1];
    if (stamp !== oldBuild && stamp !== newBuild) {
      failures.push({ id, problems: [`stamped ${stamp ?? 'with no build'}, not ${oldBuild} or ${newBuild}`] });
      continue;
    }
    const result = carryCode(code, newBuild, talentsFor);
    if (result.problems.length > 0) {
      failures.push({ id, problems: result.problems });
      continue;
    }
    results.push({ id, changed: result.changed });
    next = withBuildAt(next, path, result.newCode);
  }
  return { next, failures, results };
}

function main(argv) {
  const [oldBuild, newBuild] = argv;
  if (!oldBuild || !newBuild) {
    console.error('usage: tools/carry-raid-builds.mjs <oldBuild> <newBuild>');
    process.exit(2);
  }
  const repoRoot = process.env.REPO_ROOT ?? join(dirname(fileURLToPath(import.meta.url)), '..');
  const path = join(repoRoot, RAID_BUILDS);
  const raidBuilds = JSON.parse(readFileSync(path, 'utf8'));
  const { next, failures, results } = carryRaidBuilds(raidBuilds, oldBuild, newBuild, talentReader(repoRoot));
  if (failures.length > 0) {
    console.error(`${failures.length} raid build(s) do not carry cleanly onto ${newBuild}; nothing written.`);
    console.error(`Re-spend each by hand in ${RAID_BUILDS}, then rerun.\n`);
    for (const { id, problems } of failures) {
      console.error(id);
      for (const problem of problems) console.error(`  ! ${problem}`);
    }
    process.exit(1);
  }
  writeFileSync(path, `${JSON.stringify(next, null, 2)}\n`);
  const moved = results.filter((r) => r.changed).length;
  console.log(`Carried ${results.length} raid build(s) to ${newBuild} (${moved} with digits moved, ${results.length - moved} stamp-only).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main(process.argv.slice(2));
}
