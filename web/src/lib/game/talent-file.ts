// web/src/lib/game/talent-file.ts
// Build-time (not browser) read of a class's talent file straight off disk: Astro's static pages
// run in Node at build time, where game/load.ts's `fetch`-based `loadTalents` cannot run.
import { readBuildJson } from '../data/build-files';
import type { TalentFile } from './types';

/** The class's talent file for `build`, read off disk; `undefined` when the build has none. */
export function loadTalentFile(build: string, classSlug: string): TalentFile | undefined {
  return readBuildJson<TalentFile>(build, `talents/${classSlug}.json`);
}
