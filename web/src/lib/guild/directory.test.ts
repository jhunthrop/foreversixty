import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  EMPTY_FILTERS,
  LOOT_RULES,
  badgeLevel,
  cardFrame,
  countWords,
  defaultFilters,
  directoryPages,
  directoryQuery,
  fetchDirectory,
  filtersFromSearch,
  filterCount,
  filtersToSearch,
  hasFilters,
  languageName,
  playStyleLabel,
  scheduleLine,
  supportedBy,
  wantedChips,
  type DirectoryFilters,
} from './directory';
import { progressLine } from './progress-line';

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
    const week = [
      { day: 0, start: '20:00', end: '23:00' },
      { day: 3, start: '20:00', end: '23:00' },
      { day: 4, start: '20:00', end: '23:00' },
    ];
    expect(scheduleLine(week, 'en-US')).toBe('Wed, Thu and Sun, 8 to 11 pm your time');
    expect(scheduleLine(week, 'en-GB')).toBe('Wed, Thu and Sun, 20:00 to 23:00 your time');
    expect(scheduleLine([])).toBe('');
  });

  it('gives each night its own hours when they differ', () => {
    expect(
      scheduleLine(
        [
          { day: 0, start: '19:00', end: '22:00' },
          { day: 2, start: '19:30', end: '23:00' },
        ],
        'en-US',
      ),
    ).toBe('Tue 7:30 to 11 pm, Sun 7 to 10 pm your time');
  });

  it('names the spec a guild wants, the class when any spec will do', () => {
    const chips = wantedChips([
      { class: 'priest', spec: 'priest-holy', spec_name: 'Holy Priest', note: 'Two for the 40-man' },
      { class: 'mage', spec: null, spec_name: null, note: '' },
    ]);
    expect(chips.map((c) => c.label)).toEqual(['Holy Priest', 'Mage']);
    expect(chips[0].note).toBe('Two for the 40-man');
  });

  it('shows progress after the first kill only', () => {
    expect(progressLine("Onyxia's Lair", 1, 1)).toBe("Onyxia's Lair 1/1");
    expect(progressLine('', 3, 10)).toBe('3/10 bosses down');
    expect(progressLine("Onyxia's Lair", 0, 1)).toBe('');
  });

  it('never names a play style after the Hardcore ruleset, and offers no GDKP', () => {
    expect(playStyleLabel('hardcore')).toBe('Progression raiding');
    expect(LOOT_RULES.map((r) => r.value)).not.toContain('gdkp');
  });

  it('names a language in its own words', () => {
    expect(languageName('de')).toBe('Deutsch');
  });
});

describe('the count and the pages', () => {
  it('says what the count is of', () => {
    expect(countWords(8, false)).toBe('guilds recruiting, best fit first');
    expect(countWords(4, true)).toBe('guilds fit your filters, best fit first');
    expect(countWords(1, true)).toBe('guild fits your filters, best fit first');
  });

  it('pages the ranked guilds only, the Featured row outside them', () => {
    const featured = [1, 2, 3].map(() => ({}) as never);
    expect(directoryPages({ total: 27, featured }, 24)).toBe(1);
    expect(directoryPages({ total: 28, featured }, 24)).toBe(2);
    expect(directoryPages({ total: 0, featured: [] }, 24)).toBe(1);
  });

  it('counts the set filters, the days as one', () => {
    expect(filterCount(EMPTY_FILTERS)).toBe(0);
    expect(filterCount({ ...EMPTY_FILTERS, role: 'healer', days: [2, 4], playStyle: 'casual' })).toBe(3);
  });

  it("opens on the current character's class unless the URL says otherwise", () => {
    expect(defaultFilters(EMPTY_FILTERS, 'paladin').class).toBe('paladin');
    expect(defaultFilters(EMPTY_FILTERS, null)).toEqual(EMPTY_FILTERS);
    const linked = { ...EMPTY_FILTERS, days: [2] };
    expect(defaultFilters(linked, 'paladin')).toEqual(linked);
  });
});
