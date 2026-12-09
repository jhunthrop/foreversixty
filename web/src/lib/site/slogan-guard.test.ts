// web/src/lib/site/slogan-guard.test.ts
// No slogan on any surface (tenet 14, owner 2026-12-08): the site, the apps' copy and code, the
// companion, the addon, the store listing and the Discord server plan. A test that asserts the
// slogan's absence (`not.toContain`) is the only place it may be named.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const ROOTS = [
  'web/src',
  'apps/shared/copy',
  'apps/ios',
  'apps/android',
  'companion/ui',
  'addon/ForeverSixty',
  'design/listing',
  'design/community/discord',
];
const SKIP_DIRS = new Set(['node_modules', 'build', '.gradle', 'gallery', 'media', 'DerivedData']);
const TEXT = /\.(ts|svelte|astro|md|json|swift|kt|xml|xcstrings|lua|toc|html|css|txt|mjs)$/;
const SLOGAN = /play your class better/i;
const SELF = 'web/src/lib/site/slogan-guard.test.ts';

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return SKIP_DIRS.has(name) ? [] : files(full);
    return TEXT.test(name) ? [full] : [];
  });
}

describe('the slogan guard', () => {
  it('ships no slogan', () => {
    const hits = ROOTS.flatMap((root) => files(path.join(ROOT, root)))
      .filter((file) =>
        readFileSync(file, 'utf8')
          .split('\n')
          .some((line) => SLOGAN.test(line) && !line.includes('not.toContain')),
      )
      .map((file) => path.relative(ROOT, file))
      .filter((file) => file !== SELF);
    expect(hits).toEqual([]);
  });
});
