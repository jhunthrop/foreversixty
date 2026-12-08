// SSR render only: the selected weapon's lines under its client tooltip carry the pick's enchant in
// the client's green, and an unpriced runner-up (a style with no band numbers) is named with no
// figure (survival playstyles build review, 2026-12-07).
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import BisSlotLines from './BisSlotLines.svelte';
import type { DollCell } from '../../lib/ui/paperdoll';

const REAPER: DollCell = {
  slot: 'main_hand',
  label: 'Main Hand',
  item: { id: 12784, name: 'Arcanite Reaper', quality: 3 },
  enchant: 'Agility',
  gain: {
    value: '—',
    basis: { prefix: 'Runner-up', item: { id: 19106, name: 'Ice Barbed Spear', quality: 3 } },
    tone: 'muted',
  },
};

describe('BisSlotLines', () => {
  it('prints the weapon enchant and names the runner-up without a number', () => {
    const { body } = render(BisSlotLines, { props: { cell: REAPER } });
    expect(body).toContain('data-testid="bis-slot-enchant"');
    expect(body).toContain('Agility');
    expect(body).toContain('Runner-up');
    expect(body).toContain('Ice Barbed Spear');
    expect(body).not.toMatch(/\d+(\.\d+)? DPS/);
  });

  it('prints no enchant line for a cell without one', () => {
    const { body } = render(BisSlotLines, { props: { cell: { ...REAPER, enchant: undefined } } });
    expect(body).not.toContain('bis-slot-enchant');
  });
});
