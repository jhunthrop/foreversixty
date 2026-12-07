// web/src/components/guild/GuildLoot.test.ts
// The Loot tab's first paint (svelte/server, no effects): the skeleton while the nights load, and
// no plan gate for anyone (every tool is free, 2026-12-06). The council itself is drawn by
// loot/*.svelte (loot.test.ts) and driven by loot-council-state.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import GuildLoot from './GuildLoot.svelte';

function html(officer: boolean): string {
  return render(GuildLoot, { props: { guildId: 7, officer } }).body;
}

describe('GuildLoot', () => {
  it('reserves the tab with a skeleton while the nights load', () => {
    const body = html(true);
    expect(body).toContain('data-testid="guild-loot-tab"');
    expect(body).toContain('data-testid="guild-loot-skeleton"');
  });

  it('draws the council for an officer of a guild with no plan: no plan gate, no officer-tools gate', () => {
    for (const officer of [true, false]) {
      const body = html(officer);
      expect(body).not.toContain('guild-loot-plan-gate');
      expect(body).not.toContain('officer-tools-gate');
      expect(body).not.toContain('/premium');
    }
  });
});
