import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  EMPTY_FILTERS,
  badgeLevel,
  cardFrame,
  directoryQuery,
  fetchDirectory,
  filtersFromSearch,
  filtersToSearch,
  hasFilters,
  languageName,
  scheduleLine,
  supportedBy,
  type DirectoryFilters,
} from './directory';

const SOME: DirectoryFilters = {
  ...EMPTY_FILTERS,
  region: 'us',
  ruleset: 'hardcore',
  faction: 'horde',
  days: [0, 3, 5],
  role: 'healer',
  class: 'priest',
  playStyle: 'semi_hardcore',
  loot: 'loot_council',
  language: 'de',
  page: 3,
};

describe('directory filter state', () => {
  it('round-trips through the URL query', () => {
    expect(filtersFromSearch(`?${filtersToSearch(SOME)}`)).toEqual(SOME);
    expect(filtersToSearch(EMPTY_FILTERS)).toBe('');
  });

  it('drops what it does not know, never sending it on', () => {
    const f = filtersFromSearch('?region=mars&days=1,9,1,x&role=bard&page=-2&play_style=hardcore');
    expect(f).toEqual({ ...EMPTY_FILTERS, days: [1], playStyle: 'hardcore' });
  });

  it('asks the API for the directory with the page and the browser zone', () => {
    const q = new URLSearchParams(directoryQuery({ ...EMPTY_FILTERS, days: [5] }, 'America/Chicago'));
    expect(q.get('page')).toBe('1');
    expect(q.get('tz')).toBe('America/Chicago');
    expect(q.get('days')).toBe('5');
  });

  it('knows when anything narrows the list', () => {
    expect(hasFilters({ ...EMPTY_FILTERS, page: 4 })).toBe(false);
    expect(hasFilters({ ...EMPTY_FILTERS, days: [2] })).toBe(true);
  });
});

describe('fetchDirectory', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends the zone it is given as tz', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ ok: true, data: { guilds: [], featured: [], total: 0, page: 1 } }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
    );
    vi.stubGlobal('fetch', fetchMock);
    await fetchDirectory(EMPTY_FILTERS, 'Europe/Berlin', 'https://api.test');
    const url = new URL(((fetchMock.mock.calls[0] as unknown[])[0] as Request).url);
    expect(url.pathname).toBe('/v1/guilds/recruiting');
    expect(url.searchParams.get('tz')).toBe('Europe/Berlin');
  });
});

describe('card words', () => {
  it('frames level II and leads level III', () => {
    expect([0, 1, 2, 3].map(cardFrame)).toEqual(['plain', 'plain', 'framed', 'lead']);
    expect([0, 1, 2, 3].map(badgeLevel)).toEqual([null, 1, 2, 3]);
  });

  it('says who supports it and when it raids', () => {
    expect(supportedBy(6)).toBe('Supported by 6 members');
    expect(supportedBy(1)).toBe('Supported by 1 member');
    expect(
      scheduleLine([
        { day: 0, start: '20:00', end: '23:00' },
        { day: 3, start: '20:00', end: '23:00' },
        { day: 4, start: '20:00', end: '23:00' },
      ]),
    ).toBe('Wed, Thu and Sun at 20:00 your time');
    expect(scheduleLine([])).toBe('');
  });

  it('names a language in its own words', () => {
    expect(languageName('de')).toBe('Deutsch');
  });
});
