// web/src/lib/home/floor-load.ts
// Build-time inputs for the feed's floor (lib/home/floor.ts): each spec's published BiS file
// date, the site changelog and the raid opening. Node only (reads the BiS files from disk).
import activeBuild from '../../data/active-build.json';
import dates from '../../data/dates.json';
import { loadBisFile } from '../bis/load';
import { SPECS } from '../sim/specs';
import type { FloorInputs } from './floor';

export interface ChangelogEntry {
  id: string;
  title: string;
  date: Date;
}

/** The first tier's opening (dates.json role `raids`, midnight UTC), ahead or past; null without one. */
export function raidsDayIso(): string | null {
  const raids = dates.find((entry) => 'role' in entry && entry.role === 'raids');
  return raids === undefined ? null : new Date(`${raids.iso}T00:00:00Z`).toISOString();
}

/** The raid opening while it is still ahead of `now`. */
export function raidsOpenIso(now: Date): string | null {
  const day = raidsDayIso();
  return day !== null && new Date(day).getTime() > now.getTime() ? day : null;
}

export function floorInputs(
  changelog: readonly ChangelogEntry[],
  now: Date,
  build: string = activeBuild.build,
): FloorInputs {
  const bis = SPECS.flatMap((spec) => {
    const file = loadBisFile(spec.spec, build);
    if (file === null) return [];
    return [
      {
        spec: spec.spec,
        generatedAt: file.generated_at,
        href: `/bis/${spec.class_slug}/${spec.spec_slug}`,
        icon: spec.icon,
      },
    ];
  });
  return {
    raidsOpen: raidsOpenIso(now),
    bis,
    changelog: changelog.map((entry) => ({
      id: entry.id,
      title: entry.title,
      date: entry.date.toISOString(),
    })),
  };
}
