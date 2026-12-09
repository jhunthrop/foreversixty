// web/src/styles/undefined-vars.test.ts
// Every var(--x) in web/src without a fallback names a property something defines: tokens.css, a
// stylesheet or component declaration, a Svelte style: directive, an Astro define:vars, a
// setProperty or a style object key. A removed token otherwise fails silently: the declaration
// becomes invalid and the element loses its paint (the meters after 5d8998463). Comments and tests
// are not scanned.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCANNED = /\.(ts|svelte|astro|css)$/;
const SKIP_DIRS = new Set(['node_modules', 'data', 'fixtures']);
/** Tailwind's own internals, defined by the generated stylesheet. */
const FRAMEWORK = /^--tw-/;
/** The shortest dynamic prefix that counts (`--color-${x}`); `--${x}` would excuse everything. */
const MIN_PREFIX = '--color-'.length;

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return SKIP_DIRS.has(entry.name) ? [] : files(full);
    return SCANNED.test(entry.name) && !entry.name.includes('.test.') ? [full] : [];
  });
}

function code(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

const DEFINITIONS = [
  /(--[\w-]+)\s*:/g,
  /style:(--[\w-]+)/g,
  /setProperty\(\s*['"`](--[\w-]+)/g,
  /['"](--[\w-]+)['"]\s*[:,\]]/g,
  /@property\s+(--[\w-]+)/g,
];

interface Scan {
  defined: Set<string>;
  prefixes: string[];
  uses: Map<string, string[]>;
}

function scan(): Scan {
  const defined = new Set<string>();
  const prefixes: string[] = [];
  const uses = new Map<string, string[]>();
  for (const file of files(SRC)) {
    const text = code(readFileSync(file, 'utf8'));
    for (const pattern of DEFINITIONS) for (const m of text.matchAll(pattern)) defined.add(m[1]);
    for (const m of text.matchAll(/define:vars=\{\{([^}]*)\}\}/g))
      for (const name of m[1].split(',')) defined.add(`--${name.split(':')[0].trim()}`);
    for (const m of text.matchAll(/(--[\w-]*)\$\{/g)) if (m[1].length >= MIN_PREFIX) prefixes.push(m[1]);
    // A use without a fallback: var(--x) closed straight away.
    for (const m of text.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) {
      const where = path.relative(SRC, file);
      uses.set(m[1], [...(uses.get(m[1]) ?? []), where]);
    }
  }
  return { defined, prefixes, uses };
}

describe('custom properties', () => {
  it('every var(--x) without a fallback names a defined property', () => {
    const { defined, prefixes, uses } = scan();
    const undefinedUses = [...uses.entries()]
      .filter(([name]) => !defined.has(name) && !FRAMEWORK.test(name))
      .filter(([name]) => !prefixes.some((prefix) => name.startsWith(prefix)))
      .map(([name, where]) => `${name} in ${[...new Set(where)].join(', ')}`);
    expect(undefinedUses, 'define the token or give the var() a fallback').toEqual([]);
  });
});
