// web/src/components/planner/SharePanel.test.ts
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import fixtureClasses from '../../fixtures/build-data/classes.json';
import fixtureCombos from '../../fixtures/build-data/combos.json';
import fixtureRaces from '../../fixtures/build-data/races.json';
import fixtureTalents from '../../fixtures/build-data/talents/warrior.json';
import { createPlannerStore } from '../../lib/planner/store.svelte';
import type { ClassRow, Combo, RaceRow, TalentFile } from '../../lib/game/types';
import SharePanel from './SharePanel.svelte';

// Same loading sequence store.test.ts's own `loaded()` uses.
function fixtureStore() {
  const store = createPlannerStore({ treeVersion: '1.15.9.69722', classSlug: 'warrior', raceSlug: 'human' });
  store.setReference({
    classes: fixtureClasses as ClassRow[],
    races: fixtureRaces as RaceRow[],
    combos: fixtureCombos as Combo[],
  });
  store.setTalents(fixtureTalents as TalentFile);
  store.addPoint(1001);
  return store;
}

describe('SharePanel', () => {
  it('shows the Share button, not a saved link, on first render', () => {
    const { body } = render(SharePanel, { props: { store: fixtureStore() } });
    expect(body).not.toContain('data-testid="share-link"');
    expect(body).toContain('>Share<');
  });

  it('does not show the confirm step before Share is clicked', () => {
    const { body } = render(SharePanel, { props: { store: fixtureStore() } });
    expect(body).not.toContain('data-testid="share-confirm"');
  });

  it('gives the Share button a stable test id for the e2e confirm flow', () => {
    const { body } = render(SharePanel, { props: { store: fixtureStore() } });
    expect(body).toContain('data-testid="share-open"');
  });

  it('offers Copy for chat (review finding 8) without restating the head as a summary line', () => {
    const { body } = render(SharePanel, { props: { store: fixtureStore() } });
    expect(body).not.toContain('data-testid="planner-text-summary"');
    expect(body).toMatch(/<button[^>]*type="button"(?![^>]*disabled)[^>]*data-testid="copy-as-text"/);
    expect(body).toContain('>Copy for chat<');
  });
});
