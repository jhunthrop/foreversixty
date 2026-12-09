// web/src/lib/site/book-guards.test.ts
// The book redesign's static guards (design/specs/2026-12-08-book-redesign.md section 12 Guards):
// (3) no glow or pulse: no looping animation of opacity or box-shadow outside the skeleton shimmer;
// (5) a boost seal is never asked for below 24 CSS px; (6) nothing reads
// `background-attachment: fixed` (spec 2.7). The rendered side of (5) and guards (2) and (7) live
// in tests/e2e/book-guards.spec.ts; (4) em dashes stay with tools/slop/scan.mjs; (1) is
// styles/retired-tokens.test.ts.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SCANNED = /\.(ts|svelte|astro|css)$/;
/** The one loop the spec allows: the loading shimmer. */
const SHIMMER = 'components/ui/skeleton.css';
const SEAL_FLOOR = 24;

interface Source {
  file: string;
  text: string;
}

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'data' ? [] : files(full);
    return SCANNED.test(entry.name) && !entry.name.includes('.test.') ? [full] : [];
  });
}

function code(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

const SOURCES: readonly Source[] = files(SRC).map((full) => ({
  file: path.relative(SRC, full).split(path.sep).join('/'),
  text: code(readFileSync(full, 'utf8')),
}));

/** The body of the block whose `{` sits at `open`. */
function block(text: string, open: number): string {
  let depth = 0;
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === '{') depth += 1;
    if (text[i] === '}') depth -= 1;
    if (depth === 0) return text.slice(open + 1, i);
  }
  return text.slice(open + 1);
}

/** Keyframes that animate opacity or box-shadow: a glow or a pulse when looped. */
function glowingKeyframes(sources: readonly Source[]): Set<string> {
  const names = sources.flatMap(({ text }) =>
    [...text.matchAll(/@keyframes\s+([\w-]+)\s*\{/g)]
      .filter((m) => /\b(opacity|box-shadow)\s*:/.test(block(text, m.index + m[0].length - 1)))
      .map((m) => m[1]),
  );
  return new Set(names);
}

describe('book guards (spec 12)', () => {
  it('(3) no looping opacity or box-shadow animation outside the shimmer', () => {
    const glowing = glowingKeyframes(SOURCES);
    const loops = SOURCES.filter(({ file }) => file !== SHIMMER).flatMap(({ file, text }) => {
      const declared = [...text.matchAll(/animation\s*:\s*([^;}]+)/g)]
        .filter((m) => /\binfinite\b/.test(m[1]))
        .filter((m) => m[1].split(/[\s,]+/).some((word) => glowing.has(word)))
        .map((m) => `${file}: animation: ${m[1].trim()}`);
      const utilities = [...text.matchAll(/\banimate-(pulse|ping)\b/g)].map((m) => `${file}: ${m[0]}`);
      return [...declared, ...utilities];
    });
    expect(loops, 'no glows or pulses (spec 12 guard 3)').toEqual([]);
  });

  it('(5) no boost seal is asked for below 24 CSS px', () => {
    const small = SOURCES.flatMap(({ file, text }) => {
      const seals = [...text.matchAll(/<SupportSeal\b[^>]*?\bsize=\{\s*(\d+)\s*\}/g)];
      const srcs = [...text.matchAll(/supportBadgeSrc\([^,()]+,\s*(\d+)\s*\)/g)];
      return [...seals, ...srcs].filter((m) => Number(m[1]) < SEAL_FLOOR).map((m) => `${file}: ${m[0]}`);
    });
    expect(small).toEqual([]);
  });

  it('(6) nothing reads background-attachment: fixed', () => {
    const fixed = SOURCES.filter(({ text }) => /background-attachment\s*:\s*fixed/.test(text)).map(
      ({ file }) => file,
    );
    expect(fixed, 'paint .desk as a fixed layer instead (spec 2.7)').toEqual([]);
  });
});
