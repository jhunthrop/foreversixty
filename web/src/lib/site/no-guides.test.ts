// web/src/lib/site/no-guides.test.ts
// Raid first (spec 2026-12-10): the class and spec guides are gone. Nothing under src may import
// the old guide modules, and the guide content collection must not come back.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = path.resolve(import.meta.dirname, '../..');
const SOURCE_EXTENSIONS = ['.ts', '.mjs', '.svelte', '.astro'];
const GUIDE_IMPORT =
  /(?:from\s+|import\()\s*['"][^'"]*\/(?:lib\/guides|components\/guides|guides)\/[^'"]*['"]/;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return SOURCE_EXTENSIONS.some((ext) => name.endsWith(ext)) ? [full] : [];
  });
}

describe('no guides', () => {
  it('no source file under src imports from lib/guides or components/guides', () => {
    const importers = sourceFiles(SRC)
      .filter((file) => GUIDE_IMPORT.test(readFileSync(file, 'utf8')))
      .map((file) => path.relative(SRC, file));
    expect(importers).toEqual([]);
  });

  it('src/content/guides, src/lib/guides and src/components/guides do not exist', () => {
    for (const dir of ['content/guides', 'lib/guides', 'components/guides', 'pages/guides']) {
      expect(existsSync(path.join(SRC, dir)), dir).toBe(false);
    }
  });
});
