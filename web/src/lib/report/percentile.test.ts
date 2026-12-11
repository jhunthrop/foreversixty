// web/src/lib/report/percentile.test.ts
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createPercentileLoader,
  noParseReason,
  noParses,
  specSamples,
  parseCell,
  parseMetric,
  percentileKey,
  type Placement,
} from './percentile';

const API = 'https://api.foreversixty.test';
type GlobalFetch = (...args: Parameters<typeof fetch>) => Promise<Response>;

const query = {
  encounterId: 9001,
  difficulty: 8,
  spec: 'Protection',
  phase: 'raids-1',
  metric: 'dps',
  value: 110,
};

afterEach(() => vi.unstubAllGlobals());

describe('parse percentiles', () => {
  it('keys a query by everything that changes the answer', () => {
    expect(percentileKey(query)).toBe('9001|8|Protection|raids-1|dps|110');
  });

  it('asks the API once per distinct query and caches the answer', async () => {
    const upstream = vi.fn<GlobalFetch>(
      async () =>
        new Response(JSON.stringify({ ok: true, data: { percentile: 83.4 }, error: null, request_id: 'r' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
    );
    vi.stubGlobal('fetch', upstream);
    const loader = createPercentileLoader(API);

    await expect(loader.load([query, query])).resolves.toEqual({
      placements: new Map([[percentileKey(query), { percentile: 83.4, ranked: 0 }]]),
      unavailable: false,
    });
    await loader.load([query]);
    expect(upstream).toHaveBeenCalledTimes(1);
    expect((upstream.mock.calls[0][0] as Request).url).toBe(
      `${API}/v1/rankings/percentile?encounter=9001&difficulty=8&spec=Protection&phase=raids-1&metric=dps&value=110`,
    );
  });

  it('runs at most six requests at a time', async () => {
    let running = 0;
    let peak = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn<GlobalFetch>(async () => {
        running += 1;
        peak = Math.max(peak, running);
        await new Promise((resolve) => setTimeout(resolve, 1));
        running -= 1;
        return new Response(
          JSON.stringify({ ok: true, data: { percentile: 1 }, error: null, request_id: 'r' }),
          {
            status: 200,
            headers: { 'content-type': 'application/json' },
          },
        );
      }),
    );
    const loader = createPercentileLoader(API);
    await loader.load(Array.from({ length: 20 }, (_, index) => ({ ...query, value: index })));
    expect(peak).toBeLessThanOrEqual(6);
  });

  it('leaves a row without a percentile rather than failing the table', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<GlobalFetch>(async () => {
        throw new TypeError('offline');
      }),
    );
    await expect(createPercentileLoader(API).load([query])).resolves.toEqual({
      placements: new Map(),
      unavailable: true,
    });
  });

  it('says the rankings were unavailable on a rate limit, and asks again next time', async () => {
    const upstream = vi.fn<GlobalFetch>(async () => new Response('slow down', { status: 429 }));
    vi.stubGlobal('fetch', upstream);
    const loader = createPercentileLoader(API);
    expect((await loader.load([query])).unavailable).toBe(true);
    expect((await loader.load([query])).unavailable).toBe(true);
    expect(upstream).toHaveBeenCalledTimes(2);
  });

  it('remembers a bracket nothing is ranked in, and does not ask again', async () => {
    const upstream = vi.fn<GlobalFetch>(
      async () =>
        new Response(
          JSON.stringify({ ok: false, data: null, error: { code: 'not_found' }, request_id: 'r' }),
          {
            status: 404,
            headers: { 'content-type': 'application/json' },
          },
        ),
    );
    vi.stubGlobal('fetch', upstream);
    const loader = createPercentileLoader(API);
    expect(await loader.load([query])).toEqual({ placements: new Map(), unavailable: false });
    expect(await loader.load([query])).toEqual({ placements: new Map(), unavailable: false });
    expect(upstream).toHaveBeenCalledTimes(1);
  });
});

describe('a parse waits for its bracket', () => {
  it('keeps a bracket under the minimum sample as no parse, with how far it has to go', async () => {
    const upstream = vi.fn<GlobalFetch>(
      async () =>
        new Response(
          JSON.stringify({
            ok: false,
            data: null,
            error: { code: 'too_few_logs', fields: { ranked: '2', min_sample: '20' } },
            request_id: 'r',
          }),
          { status: 404, headers: { 'content-type': 'application/json' } },
        ),
    );
    vi.stubGlobal('fetch', upstream);
    const loader = createPercentileLoader(API);
    const { placements } = await loader.load([query]);
    expect(placements.get(percentileKey(query))).toEqual({
      percentile: null,
      ranked: 2,
      minSample: 20,
      why: 'Too few logs of this spec yet (2 of 20)',
    });
    await loader.load([query]);
    expect(upstream).toHaveBeenCalledTimes(1);
  });

  it('prints no parse as the placeholder with its reason on hover, never a number', () => {
    const thin = { percentile: null, ranked: 2, why: 'Too few logs of this spec yet (2 of 20)' };
    expect(parseCell(thin, '')).toEqual({
      value: '–',
      muted: true,
      note: 'Too few logs of this spec yet (2 of 20)',
    });
    expect(parseCell(undefined, 'wipe')).toEqual({ value: 'wipe', muted: true });
    expect(parseCell({ percentile: 98.6, ranked: 40 }, '')).toMatchObject({
      value: '98',
      label: '98th percentile',
    });
  });
});

// Raid leader r4 N1: a kill where no spec had 20 logs showed a Parse column of dashes. The column
// goes, and the rating panel shows each spec's way to a parse (AI-slop r5 item 3).
describe('a kill with no parse at all', () => {
  const thin = (ranked: number) => ({ percentile: null, ranked, minSample: 20, why: 'thin' });
  const tank = { percentile: null, ranked: 0, why: 'Tanks are not parsed' };

  it('is every parsed row under the minimum', () => {
    expect(noParses([thin(3), tank, thin(11), thin(0)])).toBe(true);
  });

  it('is not while any row has a parse, or when no answer was a thin bracket', () => {
    expect(noParses([thin(3), { percentile: 42, ranked: 25 }])).toBe(false);
    expect(noParses([tank])).toBe(false);
    expect(noParses([])).toBe(false);
  });

  it('lists each spec once with its kills, fewest first, tanks and unanswered rows left out', () => {
    const roster = [
      { guid: 'a', spec: 'Fire', class: 'Mage' },
      { guid: 'b', spec: 'Fire', class: 'Mage' },
      { guid: 'c', spec: 'Fury', class: 'Warrior' },
      { guid: 'd', spec: 'Protection', class: 'Warrior' },
      { guid: 'e', spec: 'Holy', class: 'Priest' },
    ];
    const placements = new Map<string, Placement>([
      ['a', thin(8)],
      ['b', thin(8)],
      ['c', { percentile: 40, ranked: 26 }],
      ['d', tank],
    ]);
    expect(specSamples(roster, placements)).toEqual([
      { spec: 'Fire', class: 'Mage', ranked: 8, parsed: false },
      { spec: 'Fury', class: 'Warrior', ranked: 26, parsed: true },
    ]);
  });
});

describe('what a row is parsed on', () => {
  it.each([
    ['summary', 'dps', 'dps'],
    ['summary', 'healer', 'hps'],
    ['summary', 'tank', null],
    ['damage-done', 'dps', 'dps'],
    ['damage-done', 'healer', null],
    ['damage-done', 'tank', null],
    ['healing', 'healer', 'hps'],
    ['healing', 'dps', null],
    ['damage-taken', 'dps', null],
  ])('%s, %s: %s', (tab, role, metric) => {
    expect(parseMetric(tab, role)).toBe(metric);
  });

  it('says why a row has none', () => {
    expect(noParseReason('summary', 'tank')).toBe('Tanks are not parsed');
    expect(noParseReason('damage-done', 'healer')).toBe('Healers are parsed on healing');
    expect(noParseReason('healing', 'dps')).toBe('Parsed on damage');
  });
});
