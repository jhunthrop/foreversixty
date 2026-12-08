// SSR render only: a playstyle with no weights of its own yet (no band numbers) fills What to stack
// with the guide's stat order for it, ranked, no figure; a band with weights keeps its figures and
// shows no order (survival playstyles build review r2, 2026-12-07: one link over empty space).
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import BisSide from './BisSide.svelte';
import type { BisBandModel } from '../../lib/bis/page-model';
import type { StackView } from '../../lib/bis/frame-view';

const MODEL = {
  answer: {},
  rows: [],
  weights: { rows: [], note: '' },
  unit: 'DPS',
} as unknown as BisBandModel;
const EMPTY: StackView = { rows: [] } as unknown as StackView;
const ORDER = ['Hit', 'Critical strike', 'Attack speed', 'Agility'];

describe('BisSide What to stack', () => {
  it("lists the style's stat order, ranked, when the band has no weights", () => {
    const { body } = render(BisSide, {
      props: { model: MODEL, stack: EMPTY, stops: [], notes: [], statOrder: ORDER },
    });
    expect(body).toContain('data-testid="bis-stat-order"');
    for (const name of ORDER) expect(body).toContain(`>${name}<`);
    expect(body).not.toMatch(/\d\.\d\d/);
  });

  it('keeps the weights and shows no order when the band has its own', () => {
    const stack = {
      rows: [{ stat: 'agility', label: 'Agility', scaleFactor: 1 }],
    } as unknown as StackView;
    const { body } = render(BisSide, {
      props: { model: MODEL, stack, stops: [], notes: [], statOrder: ORDER },
    });
    expect(body).toContain('bis-weight-row-agility');
    expect(body).not.toContain('bis-stat-order');
  });
});
