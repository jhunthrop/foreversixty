// web/src/lib/app-data/app-files.ts
// The W3-C1 files, built for one build, and their size budgets (spec F9 "Sync with the nightly
// data"): tiers.json at most 40 KB gzipped, the changelog 60 KB. The site build fails over a
// budget, so a file the phones download never grows unnoticed.
import { gzipSync } from 'node:zlib';
import { loadTierData } from '../tiers/tier-load';
import { buildChangelog, type AppChangelog } from './changelog-file';
import { buildTiersFile, type AppTiersFile } from './tiers-file';

const KB = 1024;

export const APP_FILE_BUDGETS = {
  tiers: 40 * KB,
  changelog: 60 * KB,
} as const;

export type AppFileKind = keyof typeof APP_FILE_BUDGETS;

/** The body as compact JSON; throws when its gzipped size passes the kind's budget. */
export function encodeAppFile(kind: AppFileKind, name: string, body: unknown): string {
  const text = JSON.stringify(body);
  const size = gzipSync(text).length;
  const budget = APP_FILE_BUDGETS[kind];
  if (size > budget) throw new Error(`${name} is ${size} bytes gzipped, over its ${budget}-byte budget`);
  return text;
}

export function appTiers(build: string): AppTiersFile {
  return buildTiersFile(build, loadTierData());
}

export function appChangelog(): AppChangelog {
  return buildChangelog();
}
