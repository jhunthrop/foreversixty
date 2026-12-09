// SSR render only: a StatTable with no figure column (a ranked list of names, the guide's stat
// order before a playstyle has weights) keeps a valid grid. `repeat(0, ...)` is invalid CSS and
// dropped the whole template, stacking each rank over its name (build review r2, 2026-12-07).
// The wide table (book spec 3.9): it scrolls inside its panel, its first column sticky.
import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';
import StatRow from './StatRow.svelte';
import StatTable from './StatTable.svelte';

const children = createRawSnippet(() => ({ render: () => '<div></div>' }));

describe('StatTable figure tracks', () => {
  it('never asks the grid to repeat a figure track zero times', () => {
    const { body } = render(StatTable, {
      props: { columns: [], label: 'Stat priority', open: true, children },
    });
    expect(body).toMatch(/--st-n:\s*1/);
  });

  it('keeps one track per figure column', () => {
    const columns = [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ];
    const { body } = render(StatTable, { props: { columns, label: 'Stats', open: true, children } });
    expect(body).toMatch(/--st-n:\s*2/);
  });
});

describe('StatTable wide (book spec 3.9)', () => {
  const css = readFileSync(new URL('./stat-table.css', import.meta.url), 'utf8');

  it('scrolls inside its panel and marks itself wide', () => {
    const { body } = render(StatTable, { props: { columns: [], wide: true, children } });
    expect(body).toContain('data-wide="true"');
    expect(css).toMatch(/\.ui-st\[data-wide='true'\] \{[^}]*overflow-x: auto;/);
  });

  it('holds the first column sticky on an opaque pad, 140 px at most', () => {
    const rule = /\.ui-st\[data-wide='true'\] \.ui-st-name \{[^}]*\}/.exec(css)?.[0] ?? '';
    expect(rule).toContain('max-width: 140px;');
    expect(rule).toContain('text-overflow: ellipsis;');
    expect(css).toMatch(
      /\.ui-st\[data-wide='true'\] :is\(\.ui-st-icon, \.ui-st-name\) \{[^}]*position: sticky;[^}]*background: var\(--color-raised\);/,
    );
    expect(css).toMatch(
      /\.ui-st\[data-wide='true'\]\.is-scrolled \.ui-st-name \{[^}]*box-shadow: var\(--shadow-sticky-col\);/,
    );
  });

  it("titles the name cell with the row's full name", () => {
    const name = createRawSnippet(() => ({ render: () => '<span>Bartholomew the Long</span>' }));
    const { body } = render(StatRow, {
      props: { name, nameTitle: 'Bartholomew the Long', figures: [{ value: '1' }] },
    });
    expect(body).toMatch(/class="ui-st-name" role="cell" title="Bartholomew the Long"/);
  });
});
