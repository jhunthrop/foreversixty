// web/src/lib/bis/raid-builds.ts
// Each spec's raid build (data/curated/raid-builds.json), read at build time: its talents, its
// stat priority and recommended races, and a playstyle's own build and stat priority. Node only.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { repoRoot } from '../data/build-files';

const RAID_BUILDS_FILE = 'data/curated/raid-builds.json';

export interface RaidBuildStyle {
  build: string;
  statPriority: string[];
}

export interface RaidBuild {
  build: string;
  statPriority: string[];
  recommendedRaces: string[];
  styles?: Record<string, RaidBuildStyle>;
}

let cache: Readonly<Record<string, RaidBuild>> | undefined;

function raidBuilds(): Readonly<Record<string, RaidBuild>> {
  cache ??= JSON.parse(readFileSync(path.join(repoRoot(), RAID_BUILDS_FILE), 'utf8')) as Record<
    string,
    RaidBuild
  >;
  return cache;
}

/** `spec`'s raid build (`hunter-survival`); throws naming the spec when the file has none. */
export function raidBuildFor(spec: string): RaidBuild {
  const builds = raidBuilds();
  const raid = Object.hasOwn(builds, spec) ? builds[spec] : undefined;
  if (raid === undefined) throw new Error(`${RAID_BUILDS_FILE} has no raid build for ${spec}`);
  return raid;
}
