// web/tests/e2e/real-data.spec.ts
// The pre-deploy smoke against the real pipeline output. Every other spec in this directory
// runs on src/fixtures/build-data (see playwright.config.ts), because they assert on talent
// names, item ids and counts that the real data moves under them on every regeneration. This
// one runs only under FOREVER_DATA=real -- `npm run test:e2e:real` -- and asserts on
// structure plus the names it reads back out of the synced data itself, never on hardcoded
// Forever facts, so regenerating data/builds cannot turn it red on its own.
//
// The talent files stay for the exports, the sim and the read-only talent views; the planner
// that once drove this smoke is gone (raid first, 2026-12-10), so it reads the served files.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from './support/test';
import { ACTIVE_BUILD } from './support/active-build';

const WEB_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Classic's three trees per class. */
const TREES_PER_CLASS = 3;

// The suite defaults to the fixture, so an unset FOREVER_DATA means the served build is the
// fixture and these assertions would be measuring the wrong thing.
test.skip(
  process.env.FOREVER_DATA !== 'real',
  'real-data smoke; run it with FOREVER_DATA=real (npm run test:e2e:real)',
);

interface SyncedTree {
  name: string;
  position: number;
  background: string;
}

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}

function readSynced<T>(...segments: string[]): T {
  const { build } = readJson<{ build: string }>(path.join(WEB_ROOT, 'src/data/active-build.json'));
  return readJson<T>(path.join(WEB_ROOT, 'public/data', build, ...segments));
}

function classSlugs(): string[] {
  return readSynced<{ slug: string }[]>('classes.json').map((row) => row.slug);
}

test('every class serves its talent file with three named trees', async ({ page }) => {
  for (const slug of classSlugs()) {
    const response = await page.request.get(`/data/${ACTIVE_BUILD}/talents/${slug}.json`);
    expect(response.status(), slug).toBe(200);
    const trees = ((await response.json()) as { trees: SyncedTree[] }).trees;
    expect(trees, slug).toHaveLength(TREES_PER_CLASS);
    for (const tree of trees) expect(tree.name, slug).not.toBe('');
  }
});

test('every tree ships its own processed art', async ({ page }) => {
  for (const slug of classSlugs()) {
    const trees = readSynced<{ trees: SyncedTree[] }>('talents', `${slug}.json`).trees;
    for (const tree of trees) {
      const response = await page.request.get(`/data/${ACTIVE_BUILD}/trees/${tree.background}.webp`);
      expect(response.status(), `${slug} ${tree.name}`).toBe(200);
      expect(response.headers()['content-type']).toContain('image/webp');
    }
  }
});
