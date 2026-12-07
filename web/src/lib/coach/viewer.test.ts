import { describe, expect, it } from 'vitest';
import type { Me } from '../account/me-types';
import { SIGNED_OUT_VIEWER, coachTabListed, ownedKey, viewerFromMe } from './viewer';

function me(overrides: Partial<Me> = {}): Me {
  return {
    user: { id: 1, battletag: null, email: null, role: 'user', anonymize: false },
    characters: [{ key: 'us/pvp/bow-jackzon', region: 'us', ruleset: 'pvp', name: 'Bow Jackzon' }],
    guilds: [],
    ...overrides,
  } as Me;
}

describe('viewerFromMe', () => {
  it('null is the signed-out viewer', () => {
    expect(viewerFromMe(null)).toBe(SIGNED_OUT_VIEWER);
  });
  it('reads officer from a verified officer rank in a guild, with no plan', () => {
    const viewer = viewerFromMe(
      me({ guilds: [{ id: 2, name: 'OLYMPUS XXVII', rank: 'officer', verified: true }] as Me['guilds'] }),
    );
    expect(viewer).toMatchObject({ signedIn: true, officer: true });
    expect(viewer).not.toHaveProperty('premium');
  });
  it('a member with no officer rank is not an officer', () => {
    expect(viewerFromMe(me())).toMatchObject({ signedIn: true, officer: false });
  });
});

describe('ownedKey', () => {
  const viewer = viewerFromMe(me());
  it('matches the logged unit by display name, ignoring case and the realm segment', () => {
    expect(ownedKey(viewer, 'Bow-Jackzon-ClassicBetaPvP-')).toBe('us/pvp/bow-jackzon');
  });
  it('a same-named stranger on another ruleset is not the viewer', () => {
    expect(ownedKey(viewer, 'Bow-Jackzon-ClassicBetaPvE-')).toBeNull();
  });
  it('two own characters of one name resolve by ruleset, and an unknown realm is ambiguous', () => {
    const twins = viewerFromMe(
      me({
        characters: [
          { key: 'us/pvp/bow-jackzon', region: 'us', ruleset: 'pvp', name: 'Bow Jackzon' },
          { key: 'us/normal/bow-jackzon', region: 'us', ruleset: 'normal', name: 'Bow Jackzon' },
        ],
      }),
    );
    expect(ownedKey(twins, 'Bow-Jackzon-ClassicBetaPvP-')).toBe('us/pvp/bow-jackzon');
    expect(ownedKey(twins, 'Bow-Jackzon-ClassicBetaPvE-')).toBe('us/normal/bow-jackzon');
    expect(ownedKey(twins, 'Bow-Jackzon')).toBeNull();
  });
  it('is null for anyone else', () => {
    expect(ownedKey(viewer, 'Simfury-ClassicBetaPvP-')).toBeNull();
  });
});

describe('coachTabListed', () => {
  const roster = [{ name: 'Simfury' }, { name: 'Bow-Jackzon-ClassicBetaPvP-' }];
  it('lists for an owner of a rostered character', () => {
    expect(coachTabListed(viewerFromMe(me()), roster)).toBe(true);
  });
  it('hides from a viewer who owns nobody in the report', () => {
    expect(coachTabListed(viewerFromMe(me()), [{ name: 'Simfury' }])).toBe(false);
  });
  it('lists for an officer', () => {
    const officer = viewerFromMe(
      me({ guilds: [{ id: 2, name: 'OLYMPUS XXVII', rank: 'officer', verified: true }] as Me['guilds'] }),
    );
    expect(coachTabListed(officer, [{ name: 'Simfury' }])).toBe(true);
  });
  it('hides from the signed-out', () => {
    expect(coachTabListed(SIGNED_OUT_VIEWER, roster)).toBe(false);
  });
});
