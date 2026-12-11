// web/src/components/sim/SavedSim.test.ts
// Which view each saved result kind gets, from a static render (svelte/server, no jsdom), the
// setup SavedWeights.test.ts uses.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import bulkFixture from '../../fixtures/sim/bulk-result.json';
import fullFixture from '../../fixtures/sim/result-full.json';
import runFixture from '../../fixtures/sim/result.json';
import type { SimResult } from '../../lib/sim/types';
import SavedKind from './SavedKind.svelte';
import SavedSim from './SavedSim.svelte';

const runResult = runFixture as unknown as SimResult;
const fullResult = fullFixture as unknown as SimResult;
const bulkResult = bulkFixture as unknown as SimResult;

describe('SavedSim: which view a kind gets', () => {
  it('a run gets the one-page body: the table on the Plate, the spread and every open section', () => {
    const { body } = render(SavedSim, { props: { result: fullResult, onrerun: () => {} } });
    expect(body).toContain('sim-saved-run');
    expect(body).toContain('data-region="plate"');
    expect(body).toContain('sim-damage-card');
    expect(body).toContain('data-region="section-dps-spread"');
    for (const id of ['timeline', 'gear', 'talents', 'resource', 'buffs', 'settings']) {
      expect(body).toContain(`data-testid="sim-section-${id}"`);
    }
    for (const region of [
      'timeline',
      'gear',
      'talents',
      'rage',
      'buffs-and-debuffs',
      'this-run',
    ]) {
      expect(body).toContain(`data-region="section-${region}"`);
    }
    expect(body).not.toContain('sim-section-nav');
    expect(body).not.toContain('sim-section-rotation');
  });

  it('an older run falls back without a broken section: no bins, no Saved', () => {
    const { body } = render(SavedSim, { props: { result: runResult, onrerun: () => {} } });
    expect(body).toContain('sim-spread-range');
    expect(body).toContain('This run kept the range, not the shape.');
    expect(body).not.toContain('sim-spread-plot');
    expect(body).not.toContain('sim-fact-saved');
  });

  it('a run with no sample and no gear keeps its sections standing', () => {
    const request = {
      ...fullResult.request,
      character: { ...fullResult.request.character, gear: [] },
    };
    const { body } = render(SavedSim, {
      props: { result: { ...fullResult, sample: undefined, request }, onrerun: () => {} },
    });
    expect(body).toContain('data-region="section-timeline"');
    expect(body).toContain('data-region="section-gear"');
    expect(body).not.toContain('The median run');
  });

  it('a bulk result keeps its own view: not the run head, its own chunk (SavedKind)', () => {
    const { body } = render(SavedSim, { props: { result: bulkResult, onrerun: () => {} } });
    expect(body).not.toContain('sim-saved-run');
    expect(body).not.toContain('data-region="head"');
    expect(render(SavedKind, { props: { result: bulkResult, onrerun: () => {} } }).body).toContain(
      'sim-saved-header',
    );
  });
});

describe('SavedSim: no game code (raid first)', () => {
  it('a run and a bulk result offer no Copy for the game', () => {
    for (const body of [
      render(SavedSim, { props: { result: fullResult, onrerun: () => {} } }).body,
      render(SavedKind, { props: { result: bulkResult, onrerun: () => {} } }).body,
    ]) {
      expect(body).not.toContain('sim-saved-copy-for-game');
    }
  });
});
