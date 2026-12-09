// SSR render only: What to stack in the paperdoll's centre (dark ledger mock 06-paperdoll) lists
// the top weights with their values (the sim's error on hover), the footer and the Hit to cap
// figures from the band; a playstyle with no weights of its own lists the guide's stat order,
// ranked, no figure; a band with neither says so.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import BisStack from './BisStack.svelte';
import type { ScaleRow } from '../../lib/bis/scale-view';
import { stackPanel } from '../../lib/bis/stack-view';

const ORDER = ['Hit', 'Critical strike', 'Attack speed', 'Agility'];

function scale(stat: string, label: string, scaleFactor: number, scaleError: number): ScaleRow {
  return {
    stat,
    label,
    scaleFactor,
    dpsPerPoint: scaleFactor * 0.312,
    scaleError,
    perPointUnit: 'DPS',
    significant: true,
    reading: 'value',
    barPercent: scaleFactor * 100,
  };
}

describe('BisStack', () => {
  it("lists the style's stat order, ranked, when the band has no weights", () => {
    const { body } = render(BisStack, { props: { stack: undefined, statOrder: ORDER } });
    expect(body).toContain('data-testid="bis-stat-order"');
    for (const name of ORDER) expect(body).toContain(`>${name}<`);
    expect(body).not.toMatch(/\d\.\d\d/);
  });

  it('says there are no weights yet when the band has none and no order', () => {
    const { body } = render(BisStack, { props: { stack: undefined } });
    expect(body).toContain('No weights for this spec yet.');
  });

  it('lists the weights under their reference, the footer and Hit to cap from the band', () => {
    const rows = [scale('hit', 'Hit rating', 1, 0.08), scale('crit', 'Crit rating', 0.67, 0.004)];
    const stack = stackPanel({ rows, hit: { baseline: 11, specials: 0, white: 17 }, hasteFactor: 6.5 });
    const { body } = render(BisStack, { props: { stack, statOrder: ORDER } });
    expect(body).toContain('Scale factors, Hit rating = 1.00');
    expect(body).toContain('bis-weight-row-hit');
    expect(body).toContain('>0.67<');
    expect(body).toContain('±0.08');
    expect(body).toContain('1.00 = 0.312 DPS');
    expect(body).toContain('Haste, 1% = 2.03 DPS');
    for (const text of ['Hit on this set', '11%', 'Specials, 9% cap', 'capped', 'White swings, 28% cap', '17% to go'])
      expect(body).toContain(text);
    expect(body).not.toContain('bis-stat-order');
  });
});
