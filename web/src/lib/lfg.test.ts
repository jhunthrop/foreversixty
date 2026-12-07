import { describe, expect, it } from 'vitest';
import { EMPTY_FILTERS, filtersFromSearch, filtersToSearch } from './guild/directory';
import {
  activeLine,
  draftOf,
  emailSwitch,
  inputOf,
  invitableFrom,
  inviteMismatch,
  inviteRefusal,
  listingPath,
  mismatchLine,
  nightsHours,
  parseLine,
  type InviteGuild,
  type LfgCharacter,
} from './lfg';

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

describe('invite to apply across realms', () => {
  const horde: InviteGuild = {
    guild_id: 2,
    name: 'Olympus XXVII',
    region: 'us',
    ruleset: 'pvp',
    faction: 'horde',
  };
  const solenne: LfgCharacter = {
    key: 'us/pvp/solenne',
    name: 'Solenne',
    class: 'paladin',
    spec: 'paladin-holy',
    level: 60,
    faction: 'alliance',
    region: 'us',
    ruleset: 'pvp',
    path: '/character/us/pvp/solenne',
    item_level: 66,
  };

  it('offers only the guilds the character could join', () => {
    const alliance = { ...horde, guild_id: 3, faction: 'alliance' as const };
    expect(invitableFrom([horde, alliance], solenne)).toEqual([alliance]);
    expect(invitableFrom([{ ...horde, faction: null }], solenne)).toHaveLength(1);
    expect(inviteMismatch(horde, { ...solenne, faction: null })).toBeNull();
  });

  it('names the first fact they do not share, region then ruleset then faction', () => {
    expect(mismatchLine(horde, solenne)).toBe('Solenne is Alliance; your guild is Horde.');
    expect(mismatchLine(horde, { ...solenne, region: 'eu' })).toBe(
      'Solenne plays in EU; your guild is in US.',
    );
    expect(inviteMismatch(horde, { ...solenne, ruleset: 'normal' })).toBe('ruleset');
    expect(mismatchLine(horde, { ...solenne, faction: 'horde' })).toBeNull();
    expect(inviteRefusal('invite_mismatch', { guild: horde, character: solenne }).line).toBe(
      'Solenne is Alliance; your guild is Horde.',
    );
  });
});

describe('words', () => {
  it('words the invite refusals and recency', () => {
    expect(inviteRefusal('already_invited')).toEqual({
      line: 'Already invited. Your guild can invite them again 30 days after the last one.',
      invited: true,
    });
    expect(inviteRefusal('invite_budget')).toEqual({
      line: "Your guild has sent all 20 of today's invites. More tomorrow.",
      invited: false,
    });
    expect(inviteRefusal('boom').invited).toBe(false);
    expect(inviteRefusal('invite_mismatch')).toEqual({
      line: 'They could never join your guild.',
      invited: false,
    });
    const now = new Date('2026-12-09T12:00:00Z');
    expect(activeLine('2026-12-09T08:00:00Z', now)).toBe('Active today');
    expect(activeLine('2026-12-08T08:00:00Z', now)).toBe('Active yesterday');
    expect(activeLine('2026-12-06T08:00:00Z', now)).toBe('Active 3 days ago');
  });

  it('writes the raid hours in the viewer clock with the end time', () => {
    const week = [
      { day: 2, start: '19:30', end: '23:00' },
      { day: 4, start: '19:30', end: '23:00' },
    ];
    expect(nightsHours(week, 'en-US')).toBe('7:30 to 11 pm');
    expect(nightsHours(week, 'en-GB')).toBe('19:30 to 23:00');
    expect(nightsHours([{ day: 6, start: '11:00', end: '14:00' }], 'en-US')).toBe('11 am to 2 pm');
    expect(nightsHours([...week, { day: 6, start: '14:00', end: '18:00' }], 'en-US')).toBe(
      '7:30 to 11 pm, 2 to 6 pm',
    );
    expect(nightsHours([], 'en-US')).toBe('');
  });

  it('writes the best parse with its unit and fight link', () => {
    expect(parseLine(null)).toBeNull();
    expect(
      parseLine({
        metric: 'hps',
        value: 465.4,
        percentile: 91,
        encounter: 'Onyxia',
        report_id: 'abc',
        fight_index: 4,
      }),
    ).toEqual({ percentile: 91, encounter: 'Onyxia', figure: '465 HPS', href: '/reports/abc?fight=4' });
  });
});
