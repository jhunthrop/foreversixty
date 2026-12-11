// web/src/lib/bis/hover.test.ts
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  bandForLevel,
  bisAssetUrl,
  bisPageHref,
  fetchBisFile,
  MAX_BAND,
  MIN_BAND,
  resetBisHoverCache,
} from './hover';
import type { BisBand, BisFile, BisSlot } from './types';

function slot(item_id: number, item_name: string): BisSlot {
  return {
    slot: 'head',
    item_id,
    item_name,
    source: 'Vendor: Someone',
    source_kind: 'vendor',
    score: 1,
    verified: true,
  };
}

function band(bandLevel: number, faction: BisBand['faction'], slots: BisSlot[]): BisBand {
  return {
    spec: 'hunter-marksmanship',
    band: bandLevel,
    faction,
    race: 'Dwarf',
    talents: '',
    talent_points: 1,
    weights: [],
    slots,
    set_dps: 0,
    no_source_count: 0,
    new_at_band: [],
    weights_run_seconds: 0,
    verify_run_seconds: 0,
    coverage: {},
  };
}

function fileWith(bands: BisBand[]): BisFile {
  return {
    spec: 'hunter-marksmanship',
    build: 'b1',
    engine_version: 'e1',
    generated_at: '2026-01-01',
    bands,
  };
}

describe('bandForLevel', () => {
  it('reads the one level 60 band at every level below the cap (raid first)', () => {
    expect(MIN_BAND).toBe(MAX_BAND);
    expect(bandForLevel(1)).toBe(60);
    expect(bandForLevel(27)).toBe(60);
    expect(bandForLevel(59)).toBe(60);
  });

  it('clamps at and above the top band to the top band', () => {
    expect(bandForLevel(60)).toBe(MAX_BAND);
    expect(bandForLevel(75)).toBe(MAX_BAND);
  });
});

describe('bisAssetUrl', () => {
  it('builds the per-spec static asset path', () => {
    expect(bisAssetUrl('1.60.1.70374', 'hunter-marksmanship')).toBe(
      '/data/1.60.1.70374/bis/hunter-marksmanship.json',
    );
  });
});

describe('bisPageHref', () => {
  it('links to the spec’s level 60 page, Horde in the query', () => {
    expect(bisPageHref('hunter-marksmanship', 'alliance')).toBe('/bis/hunter/marksmanship');
    expect(bisPageHref('hunter-marksmanship', 'horde')).toBe('/bis/hunter/marksmanship?faction=horde');
  });

  it('falls back to the index for a spec key the generated list does not carry', () => {
    expect(bisPageHref('not-a-real-spec', 'horde')).toBe('/bis');
  });
});

describe('fetchBisFile', () => {
  afterEach(() => {
    resetBisHoverCache();
    vi.unstubAllGlobals();
  });

  it('parses and returns the file on a 200', async () => {
    const file = fileWith([band(10, 'alliance', [slot(1, 'Cap')])]);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(file), { status: 200 })),
    );
    await expect(fetchBisFile('b1', 'hunter-marksmanship')).resolves.toEqual(file);
  });

  it('resolves null on a 404 rather than throwing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('not found', { status: 404 })),
    );
    await expect(fetchBisFile('b1', 'priest-shadow')).resolves.toBeNull();
  });

  it('resolves null on a network failure rather than throwing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('offline');
      }),
    );
    await expect(fetchBisFile('b1', 'hunter-marksmanship')).resolves.toBeNull();
  });

  it('fetches a given (build, spec) at most once, sharing the cached promise', async () => {
    const file = fileWith([band(10, 'alliance', [slot(1, 'Cap')])]);
    const fetchSpy = vi.fn(async () => new Response(JSON.stringify(file), { status: 200 }));
    vi.stubGlobal('fetch', fetchSpy);

    await fetchBisFile('b1', 'hunter-marksmanship');
    await fetchBisFile('b1', 'hunter-marksmanship');
    await fetchBisFile('b1', 'hunter-marksmanship');

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('fetches each spec independently', async () => {
    const fetchSpy = vi.fn(async (input: string) => {
      const body = fileWith([band(10, 'alliance', [slot(1, String(input))])]);
      return new Response(JSON.stringify(body), { status: 200 });
    });
    vi.stubGlobal('fetch', fetchSpy);

    await fetchBisFile('b1', 'hunter-marksmanship');
    await fetchBisFile('b1', 'warrior-fury');

    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
