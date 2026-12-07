// web/src/components/sim/tools/DropResults.test.ts
// D48's own newcomer-review repro: a boss whose Substitution.SourceName never rode along
// (a result saved before contract 10.1 A6's field existed) used to fall back to the raw
// `drop:`-stripped origin id verbatim -- "dungeon:blackrock-spire:175245" as a boss name.
// A static-render check (svelte/server, no jsdom), the same pattern
// SubstitutionChips.test.ts uses for a component whose whole surface is a few props.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { decodeFS1 } from '../../../lib/planner/fs1';
import type { Item } from '../../../lib/planner/types';
import type { BulkResult, Combo } from '../../../lib/sim/bulk-types';
import { bulkCopy } from '../../../lib/sim/copy';
import { handoffCopy } from '../../../lib/sim/handoff-copy';
import DropResults from './DropResults.svelte';

function comboFor(
  origin: string,
  sourceName?: string,
  { slot = 'head', itemId = 16963, delta = 30 }: { slot?: string; itemId?: number; delta?: number } = {},
): Combo {
  return {
    substitutions: [
      {
        kind: 'item',
        slot,
        item_id: itemId,
        origin,
        name: 'Helm of Wrath',
        source_name: sourceName,
      },
    ],
    dps: { mean: 1400 + delta, stddev: 0, error: 0, min: 0, max: 0 },
    delta: { mean: delta, stddev: 0, error: 0, min: 0, max: 0 },
    group: 0,
  };
}

/**
 * Task 7: every "Every upgrade" row now carries a Plan it link, built from
 * `result.request.character` -- so the fixture result needs a real (if minimal) character
 * on it, where before it needed none.
 */
function resultWith(...combos: Combo[]): BulkResult {
  return {
    request: {
      character: {
        name: 'Fury',
        race: 'orc',
        class: 'warrior',
        level: 60,
        talents: '0-5530515-',
        gear: [{ slot: 'main_hand', item_id: 12784 }],
        buffs: [],
        consumes: [],
      },
    },
    combos,
    equipped: { mean: 1400, stddev: 0, error: 12, min: 0, max: 0 },
  } as unknown as BulkResult;
}

function renderDrops(result: BulkResult): string {
  const items: ReadonlyMap<number, Item> = new Map();
  const { body } = render(DropResults, {
    props: { result, items, treeVersion: 'test', untried: [], onpin: () => {} },
  });
  return body;
}

describe('DropResults', () => {
  it('names a boss from its source name when one rode along', () => {
    const body = renderDrops(resultWith(comboFor('drop:raid:molten-core:11502', 'Ragnaros')));
    expect(body).toContain('Ragnaros');
  });

  it('humanises the origin id, never showing it raw, for a result with no source name', () => {
    const body = renderDrops(resultWith(comboFor('drop:dungeon:blackrock-spire:175245')));
    expect(body).not.toContain('dungeon:blackrock-spire:175245');
    expect(body).not.toContain('drop:');
    expect(body).toContain('Dungeon Blackrock spire 175245');
  });

  it('renders a Plan it link on every upgrade row, targeting the planner with that row’s own item', () => {
    const body = renderDrops(resultWith(comboFor('drop:raid:molten-core:11502', 'Ragnaros')));
    expect(body).toContain('/planner?code=');
    expect(body).toContain(handoffCopy.planIt);
    const href = /href="(\/planner\?code=[^"]+)"/.exec(body)?.[1];
    expect(href).toBeDefined();
    const code = decodeURIComponent(href!.replace('/planner?code=', ''));
    const decoded = decodeFS1(code);
    if (!decoded.ok) throw new Error(decoded.message);
    expect(decoded.build.gearSlots.find((slot) => slot.slot === 'head')?.itemId).toBe(16963);
  });

  // Moved from the sim-drops e2e spec, which reached these rows through the server run the web
  // no longer starts (2026-12-06): the browser lane's fake engine ties every combination.
  it('lists only genuine upgrades, never a tie, and Best here is the leader', () => {
    const ragnaros = 'drop:raid:molten-core:11502';
    const body = renderDrops(
      resultWith(
        comboFor(ragnaros, 'Ragnaros', { slot: 'finger1', itemId: 19325, delta: 80 }),
        comboFor(ragnaros, 'Ragnaros', { slot: 'head', itemId: 16963, delta: 30 }),
        comboFor(ragnaros, 'Ragnaros', { slot: 'main_hand', itemId: 12784, delta: 0 }),
      ),
    );
    expect(body).toContain('data-testid="sim-drops-pin-finger1:19325"');
    expect(body).toContain('data-testid="sim-drops-pin-head:16963"');
    expect(body).not.toContain('data-testid="sim-drops-pin-main_hand:12784"');
    expect(body).toContain(bulkCopy.dropsUpgrades(2, 3));
    const best = /data-testid="sim-drops-best"[^>]*>([^<]*)</.exec(body)?.[1] ?? '';
    expect(best).toContain('+80');
  });
});
