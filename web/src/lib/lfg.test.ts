import { describe, expect, it } from 'vitest';
import { EMPTY_FILTERS, filtersFromSearch, filtersToSearch } from './guild/directory';
import { activeLine, draftOf, emailSwitch, inputOf, inviteRefusal, listingPath } from './lfg';

describe('Looking for guild filters', () => {
  it('round-trip through the URL', () => {
    const filters = {
      ...EMPTY_FILTERS,
      region: 'us',
      ruleset: 'normal',
      faction: 'horde',
      role: 'healer',
      class: 'priest',
      playStyle: 'casual',
      language: 'de',
      days: [0, 3],
      page: 2,
    };
    const search = filtersToSearch(filters);
    expect(search).toBe(
      'region=us&ruleset=normal&faction=horde&role=healer&class=priest&play_style=casual&language=de&days=0%2C3&page=2',
    );
    expect(filtersFromSearch(search)).toEqual(filters);
  });

  it('drops values the API would refuse', () => {
    expect(filtersFromSearch('role=wizard&days=9,2&faction=scourge')).toEqual({
      ...EMPTY_FILTERS,
      days: [2],
    });
  });
});

describe('listing editor', () => {
  it('starts an unlisted character on 20:00 to 23:00 with nothing chosen', () => {
    expect(draftOf(null)).toMatchObject({ role: 'damage', days: [], start: '20:00', end: '23:00', note: '' });
  });

  it('turns the form into the API body in the viewer zone', () => {
    const draft = {
      ...draftOf(null),
      role: 'healer' as const,
      spec: 'priest-holy',
      days: [3, 6],
      note: ' Holy ',
    };
    expect(inputOf(draft, 'America/Chicago')).toEqual({
      role: 'healer',
      spec: 'priest-holy',
      availability: [
        { day: 3, start: '20:00', end: '23:00' },
        { day: 6, start: '20:00', end: '23:00' },
      ],
      timezone: 'America/Chicago',
      note: 'Holy',
      language: 'en',
      play_style: null,
      email_matches: false,
    });
  });

  it('says why match emails are off without a verified email', () => {
    expect(emailSwitch(true)).toEqual({ disabled: false, why: null });
    expect(emailSwitch(false).disabled).toBe(true);
    expect(emailSwitch(false).why).toMatch(/email on your account/);
  });

  it('names the listing route by the character key', () => {
    expect(listingPath('us/normal/solenne')).toBe('/v1/characters/us/normal/solenne/lfg');
  });
});

describe('words', () => {
  it('words the invite refusals and recency', () => {
    expect(inviteRefusal('already_invited')).toMatch(/30 days/);
    expect(inviteRefusal('invite_budget')).toMatch(/20 invites/);
    const now = new Date('2026-12-09T12:00:00Z');
    expect(activeLine('2026-12-09T08:00:00Z', now)).toBe('Active today');
    expect(activeLine('2026-12-08T08:00:00Z', now)).toBe('Active yesterday');
    expect(activeLine('2026-12-06T08:00:00Z', now)).toBe('Active 3 days ago');
  });
});
