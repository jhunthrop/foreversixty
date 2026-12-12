// web/src/lib/report/raid-buffs.test.ts
import { describe, expect, it } from 'vitest';
import { buffKind, raidBuffRows } from './raid-buffs';
import type { AuraTrack } from './types';

function aura(name: string, target: string, uptime: number, type = 'BUFF'): AuraTrack {
  return {
    target_guid: target,
    target_name: target,
    spell_id: name.length,
    name,
    type,
    applications: 1,
    max_stacks: 1,
    uptime_ms: uptime,
    segments: [],
    appliers: [],
  };
}

describe('buffKind', () => {
  it.each([
    'Elixir of the Mongoose',
    'Greater Arcane Elixir',
    'Flask of the Titans',
    'Supreme Power',
    'Potion of Elemental Purging',
    'Rumsey Rum Black Label',
    'Juju Power',
    'Winterfall Firewater',
    'Songflower Serenade',
  ])('%s is a consumable', (name) => {
    expect(buffKind(name)).toBe('consumable');
  });

  it.each([
    'Battle Shout',
    'Leader of the Pack',
    'Moonkin Aura',
    'Prayer of Fortitude',
    'Greater Blessing of Kings',
    'Blessing of Might',
    'Retribution Aura',
  ])('%s is a raid aura', (name) => {
    expect(buffKind(name)).toBe('raid');
  });

  // wow-player r6 MUST 2: heals over time, shields, stances and procs are not raid buffs.
  it.each([
    'Rejuvenation',
    'Wild Growth',
    'Prayer of Mending',
    'Regrowth',
    'Renew',
    'Power Word: Shield',
    'Inspiration',
    'Ancestral Fortitude',
    'Clearcasting',
    'Flurry',
    'Berserker Stance',
    'Aspect of the Wild',
    'Spell #17628',
  ])('%s is left out', (name) => {
    expect(buffKind(name)).toBeNull();
  });
});

describe('raidBuffRows', () => {
  const scope = new Set(['P-1', 'P-2']);
  const rows = raidBuffRows(
    [
      aura('Rejuvenation', 'P-1', 90_000),
      aura('Elixir of the Mongoose', 'P-1', 100_000),
      aura('Elixir of the Mongoose', 'P-2', 80_000),
      aura('Greater Arcane Elixir', 'P-2', 100_000),
      aura('Battle Shout', 'P-1', 50_000),
      aura('Prayer of Fortitude', 'P-1', 0),
      aura('Juju Power', 'P-9', 100_000),
      aura('Flask of the Titans', 'P-1', 100_000, 'DEBUFF'),
    ],
    scope,
    100_000,
  );

  it('keeps consumables and raid auras of the scope, the longest held first', () => {
    expect(rows.map((row) => row.name)).toEqual([
      'Greater Arcane Elixir',
      'Elixir of the Mongoose',
      'Battle Shout',
    ]);
  });

  it('reads uptime over the players who held it, and counts them', () => {
    expect(rows[1]).toMatchObject({ holders: 2, share: 0.9, kind: 'consumable' });
    expect(rows[2]).toMatchObject({ holders: 1, share: 0.5, kind: 'raid' });
  });
});
