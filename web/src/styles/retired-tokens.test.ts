// web/src/styles/retired-tokens.test.ts
// The book redesign's grep gate (design/specs/2026-12-08-book-redesign.md section 2.5): no guarded
// surface reads a retired token, and the retired art files are gone. Spec 2.4 names each
// replacement (--color-here for --color-accent and --color-selected-mark, --color-you-tint for
// --color-selected, --color-primary for --color-teal, --color-secondary for --color-blue,
// --color-desk for --color-ground, --color-ink on paper for --color-nav). Tests name the retired
// tokens to assert their absence, so test files are not scanned; comments explain history, so only
// code counts.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

/** Retired custom properties; a trailing `-` retires the whole family. */
export const RETIRED_TOKENS: readonly string[] = [
  '--color-band',
  '--color-nav-bar',
  '--color-navy',
  '--color-night',
  '--color-veil-band',
  '--color-veil-night',
  '--color-veil-cave',
  '--color-teal',
  '--color-teal-edge',
  '--color-blue',
  '--color-blue-edge',
  '--color-rule',
  '--color-rule-warm',
  '--color-frame-line',
  '--color-ground',
  '--color-accent',
  '--color-selected',
  '--color-selected-mark',
  '--color-nav',
  '--art-ground',
  '--art-band',
  '--art-band-phone',
  '--art-hero',
  '--art-cave',
  '--band-',
];

/** The surfaces the gate covers. Batch C lanes append companion/ui, addon and apps; the last to
 *  land empties retiredWeb in design/tokens/tokens.json. */
export const GUARDED_ROOTS: readonly string[] = ['web/src'];

/** Deleted from web/public/art (spec 2.5). A task group that stops reading a staged file deletes it
 *  and appends it here. */
export const RETIRED_ART: readonly string[] = [
  'seal-88.webp',
  'seal-128.webp',
  'seal-disc-128.webp',
  ...[1, 2, 3].flatMap((level) =>
    [16, 20, 24, 32, 40, 48, 64].map((px) => `boost/boost-${level}-${px}.webp`),
  ),
];

const SCANNED = /\.(ts|svelte|astro|css|mjs|js)$/;
const SKIP_DIRS = new Set(['node_modules', 'data', 'fixtures']);

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return SKIP_DIRS.has(entry.name) ? [] : files(full);
    return SCANNED.test(entry.name) && !entry.name.includes('.test.') ? [full] : [];
  });
}

/** Comments name retired tokens to explain what replaced them; only code counts. */
function code(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

function retiredPattern(): RegExp {
  const names = RETIRED_TOKENS.map((name) => (name.endsWith('-') ? `${name}[\\w-]+` : `${name}(?![\\w-])`));
  return new RegExp(`(?<![\\w-])(?:${names.join('|')})`, 'g');
}

/** The Tailwind colour utilities that read a property through the theme (bg-x reads --color-x). */
const COLOUR_UTILITIES =
  'bg|text|border(?:-[trblxy])?|ring|outline|fill|stroke|from|via|to|decoration|divide|accent|caret|placeholder|shadow';

/** A retired colour as a utility class (bg-accent, aria-pressed:ring-selected-mark, text-nav/60):
 *  Tailwind emits nothing for a theme colour that no longer exists, so the element loses its paint
 *  silently. An attribute or declaration (fill-rule=, fill-rule:) is not a utility. */
function retiredUtilityPattern(): RegExp {
  const colours = RETIRED_TOKENS.filter((name) => name.startsWith('--color-') && !name.endsWith('-')).map(
    (name) => name.slice('--color-'.length),
  );
  return new RegExp(
    `(?<![\\w-])(?:${COLOUR_UTILITIES})-(?:${colours.join('|')})(?:/[\\w.\\[\\]]+)?(?![\\w-]|\\s*[=:])`,
    'g',
  );
}

describe('retired tokens (book spec 2.5)', () => {
  it('no guarded file reads a retired token', () => {
    const pattern = retiredPattern();
    const hits = GUARDED_ROOTS.flatMap((root) => files(path.join(ROOT, root))).flatMap((file) =>
      (code(readFileSync(file, 'utf8')).match(pattern) ?? []).map(
        (token) => `${path.relative(ROOT, file)}: ${token}`,
      ),
    );
    expect(hits, 'use the spec 2.4 replacement token').toEqual([]);
  });

  it('no guarded file paints with a retired colour utility', () => {
    const pattern = retiredUtilityPattern();
    const hits = GUARDED_ROOTS.flatMap((root) => files(path.join(ROOT, root))).flatMap((file) =>
      (code(readFileSync(file, 'utf8')).match(pattern) ?? []).map(
        (utility) => `${path.relative(ROOT, file)}: ${utility}`,
      ),
    );
    expect(hits, 'use the live token (bg-meter for a fill, bg-gilt or border-you-edge for a mark)').toEqual(
      [],
    );
  });

  it('the utility pattern catches a retired colour and spares SVG fill-rule', () => {
    const pattern = retiredUtilityPattern();
    expect('class="h-2 bg-accent"'.match(pattern)).toEqual(['bg-accent']);
    expect('aria-pressed:ring-selected-mark'.match(pattern)).toEqual(['ring-selected-mark']);
    expect('<path fill-rule="evenodd" />'.match(pattern)).toBeNull();
    expect('bg-meter text-strong'.match(pattern)).toBeNull();
  });

  it('the retired art files are deleted', () => {
    const left = RETIRED_ART.filter((file) => existsSync(path.join(ROOT, 'web/public/art', file)));
    expect(left).toEqual([]);
  });
});
