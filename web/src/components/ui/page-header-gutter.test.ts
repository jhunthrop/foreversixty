import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const source = readFileSync(fileURLToPath(new URL('./PageHeader.svelte', import.meta.url)), 'utf8');
const style = source.slice(source.indexOf('<style>'));

/** Every top padding the head declares, at any width. */
function headTopPaddings(): string[] {
  const rules = [...style.matchAll(/\.ui-page-header\s*\{([^}]*)\}/g)].map((m) => m[1] ?? '');
  return rules.flatMap((body) => {
    const top = /padding-top:\s*([^;]+);/.exec(body)?.[1];
    const shorthand = /padding:\s*(\S+(?:\([^)]*\))?)/.exec(body)?.[1];
    return [top, shorthand].filter((v): v is string => v !== undefined);
  });
}

describe('PageHeader under the torn bar', () => {
  it('never starts above the opaque tear gutter, at any width', () => {
    const paddings = headTopPaddings();
    expect(paddings.length).toBeGreaterThan(1);
    for (const padding of paddings) expect(padding).toContain('var(--tear-gutter)');
  });
});
