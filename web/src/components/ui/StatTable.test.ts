// SSR render only: a StatTable with no figure column (a ranked list of names, the guide's stat
// order before a playstyle has weights) keeps a valid grid. `repeat(0, ...)` is invalid CSS and
// dropped the whole template, stacking each rank over its name (build review r2, 2026-12-07).
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';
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
