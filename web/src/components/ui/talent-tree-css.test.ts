// The compact trees' heads (guide At a glance): a tree name wider than its four-cell column wraps
// at every width, never shrinks under the points (survival playstyles build review, 2026-12-07:
// "Beast Mastery 5" and "Marksmanship 20" ran under their counts at 1280).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./talent-tree.css', import.meta.url), 'utf8');

/** The CSS outside every @media and @container block. */
function topLevel(source: string): string {
  let depth = 0;
  let inAt = false;
  let out = '';
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (depth === 0 && char === '@') inAt = true;
    if (char === '{') depth += 1;
    if (!inAt) out += char;
    if (char === '}') {
      depth -= 1;
      if (depth === 0) inAt = false;
    }
  }
  return out;
}

describe('compact tree heads', () => {
  const rules = topLevel(css).replace(/\s+/g, ' ');

  it('wrap the name at every width, not only on a phone', () => {
    expect(rules).toContain(".tt-trees[data-size='sm'] .tt-h { flex-wrap: wrap;");
    expect(rules).toMatch(
      /\.tt-trees\[data-size='sm'\] \.tt-h h3 \{ white-space: normal; min-width: auto; \}/,
    );
  });

  it('start the three grids level: the heads share one subgrid row, aligned to its foot', () => {
    expect(rules).toContain(
      ".tt-trees[data-size='sm'] .tt-col { display: grid; grid-row: span 2; grid-template-rows: subgrid; }",
    );
    expect(rules).toContain(".tt-trees[data-size='sm'] .tt { display: contents; }");
    expect(rules).toMatch(/\.tt-trees\[data-size='sm'\] \.tt-h \{[^}]*align-self: end;/);
  });
});
