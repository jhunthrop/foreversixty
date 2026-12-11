// The W3-C1 files (spec F9): the generator against the build data on disk and the contract fixtures
// under docs/contracts/fixtures/app. The Go contract test holds the fixtures to api/openapi.yaml;
// this holds the generator to the fixtures. Floors only: no count or id is pinned. The suites
// that read build data skip on a checkout without it.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import activeBuild from '../../data/active-build.json';
import { APP_FILE_BUDGETS, appChangelog, appTiers, encodeAppFile } from './app-files';
import { markdownBlocks } from './changelog-file';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const FIXTURES = path.join(ROOT, 'docs/contracts/fixtures/app');
const BUILD = activeBuild.build;
const hasBuild = existsSync(path.join(ROOT, 'data/builds', BUILD, 'talents'));

function fixture(name: string): Record<string, unknown> {
  return JSON.parse(readFileSync(path.join(FIXTURES, `${name}.json`), 'utf8')) as Record<string, unknown>;
}

function keysOf(value: unknown): string[] {
  return Object.keys(value as Record<string, unknown>).sort();
}

describe('markdown helpers', () => {
  it('splits a changelog body into paragraphs, headings and items', () => {
    expect(markdownBlocks('One\nline.\n\n## Head\n- **a** item\n- b\n\nLast [link](https://x.gg).')).toEqual([
      { type: 'p', text: 'One line.' },
      { type: 'h', text: 'Head' },
      { type: 'li', text: 'a item' },
      { type: 'li', text: 'b' },
      { type: 'p', text: 'Last link.' },
    ]);
  });
});

describe('budgets', () => {
  it('fails a file over its gzipped budget', () => {
    const big = { text: Array.from({ length: 40_000 }, (_, i) => `${i * 7919}`).join('') };
    expect(() => encodeAppFile('tiers', 'tiers.json', big)).toThrow(/over its 40960-byte budget/);
  });
});

describe.skipIf(!hasBuild)('W3-C1 generator', () => {
  it('writes the tier lists inside their budget', () => {
    expect(() => encodeAppFile('tiers', 'tiers', appTiers(BUILD))).not.toThrow();
    expect(APP_FILE_BUDGETS.tiers).toBe(40 * 1024);
  });

  it('ranks the tier lists exactly as the web does, with the callout sentences on each row', () => {
    const tiers = appTiers(BUILD);
    const dps = tiers.factions.horde.dps.rows;
    expect(dps[0]?.gap_text).toBe('Top');
    expect(dps.map((row) => row.rank)).toEqual(dps.map((_, i) => i + 1));
    for (const row of dps)
      expect(row.title).toMatch(
        new RegExp(`^${row.name} is \\d+(st|nd|rd|th) of ${dps.length} DPS specs\\.$`),
      );
    expect(tiers.factions.horde.tank.rows.every((row) => row.tier === null)).toBe(true);
  });

  it('carries every field the fixtures name', () => {
    expect(keysOf(appTiers(BUILD))).toEqual(keysOf(fixture('cdn.tiers')));
    const entry = appChangelog().entries[0]!;
    const wantEntry = (fixture('cdn.changelog').entries as unknown[])[0];
    expect(keysOf(entry)).toEqual(keysOf(wantEntry));
  });
});

describe('changelog', () => {
  it('is newest first', () => {
    const dates = appChangelog().entries.map((entry) => entry.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});
