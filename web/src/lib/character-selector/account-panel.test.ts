import { describe, expect, it } from 'vitest';
import type { Me, MeCharacter } from '../account/api';
import { accountPanelOf, creatorRowsOf } from './account-panel';

const SHAMAN: MeCharacter = {
  key: 'us/normal/lightningbolltz',
  region: 'us',
  ruleset: 'normal',
  name: 'Lightningbolltz',
  class: 'Shaman',
};

function meWith(user: Partial<Me['user']>, extra: Partial<Me> = {}): Me {
  return {
    user: { id: 1, battletag: 'Hunthrop#1894', email: null, role: 'user', anonymize: false, ...user },
    characters: [],
    guilds: [],
    ...extra,
  };
}

describe('accountPanelOf', () => {
  it('heads a Battle.net account with its BattleTag', () => {
    const panel = accountPanelOf(meWith({}), null);
    expect(panel.head).toEqual({ name: 'Hunthrop#1894', via: 'bnet' });
  });

  it('heads an email account with the whole address', () => {
    const panel = accountPanelOf(meWith({ battletag: null, email: 'a@b.co' }), null);
    expect(panel.head).toMatchObject({ name: 'a@b.co', via: 'email' });
  });

  it('carries no plan row: every tool is free', () => {
    expect(accountPanelOf(meWith({}), null)).not.toHaveProperty('plan');
  });

  it('Your profile exists only for a character saved to the account', () => {
    expect(accountPanelOf(meWith({}), SHAMAN).profile).toEqual({
      href: '/character/us/normal/lightningbolltz',
    });
    expect(accountPanelOf(meWith({}), null).profile).toBeNull();
  });
});

describe('the creator program rows', () => {
  it('adds Creator stats for a creator and nothing for anyone else', () => {
    expect(creatorRowsOf(meWith({}))).toEqual([]);
    expect(creatorRowsOf(meWith({}, { creator: true }))).toEqual([
      { href: '/creators/stats', title: 'Creator stats', badge: null },
    ]);
  });

  it('gives the owner a badge while requests wait', () => {
    expect(creatorRowsOf(meWith({ role: 'admin' }, { creator_requests: 2 }))).toEqual([
      { href: '/admin/creators', title: '2 creator requests', badge: 2 },
    ]);
    expect(creatorRowsOf(meWith({ role: 'admin' }, { creator_requests: 0 }))).toEqual([]);
  });
});
