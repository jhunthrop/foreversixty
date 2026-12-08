// SSR render only: an unpriced weapon row (a style band with no figure) names its real runner-up,
// icon and name, where a figure would sit; an unpriced armour row shows nothing there (survival
// playstyles build review r2, 2026-12-07: a bare "Runner-up" on every row was a placeholder).
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import BisItinerary from './BisItinerary.svelte';
import type { ItineraryStop } from '../../lib/bis/frame-view';

const STOP: ItineraryStop = {
  key: 'Crafted · Blacksmithing',
  title: 'Crafted · Blacksmithing',
  anchor: 'stop-crafted-blacksmithing',
  rows: [
    {
      cell: {
        slot: 'main_hand',
        label: 'Main hand',
        item: { id: 12784, name: 'Arcanite Reaper', quality: 3 },
        runnerUp: { id: 19106, name: 'Ice Barbed Spear', quality: 3 },
      },
      line: 'Main hand · skill 300',
    },
    {
      cell: { slot: 'head', label: 'Head', item: { id: 15045, name: 'Black Dragonscale Helm', quality: 4 } },
      line: 'Head · skill 300',
    },
  ],
};

describe('BisItinerary', () => {
  const { body } = render(BisItinerary, {
    props: { stops: [STOP], build: '1.60.1.71309', label: 'Where to go' },
  });

  it('names the weapon row runner-up by item', () => {
    expect(body).toContain('data-testid="bis-row-runner-up-main_hand"');
    expect(body).toContain('Ice Barbed Spear');
    expect(body).toContain('data-bis-item="19106"');
  });

  it('puts no word on an armour row with no figure', () => {
    expect(body).not.toContain('bis-row-runner-up-head');
    expect(body.match(/Runner-up/g)).toHaveLength(1);
  });
});
