// web/src/lib/report/wipe.test.ts
// "Why we wiped" reads only the pull's summary: deaths in order, deaths by killing spell, and the
// raid's damage taken by ability with its biggest hit. Enemies taking damage never count.
import { describe, expect, it } from 'vitest';
import { wipeRead } from './wipe';
import type { Actor, Death } from './types';

function death(guid: string, at: number, spell: string, source = 'C-1'): Death {
  return {
    guid,
    name: `${guid}-PvP-US`,
    at_ms: at,
    killing_blow: {
      at_ms: at,
      source_guid: source,
      source_name: 'Fungus',
      spell_id: spell.length,
      spell_name: spell,
      amount: 1,
    },
    last: [],
    auras_held: [],
    auras_lost: [],
  };
}

function taken(guid: string, abilities: [string, number, number][]): Actor {
  return {
    guid,
    name: `${guid}-PvP-US`,
    total: 0,
    effective: 0,
    active_ms: 0,
    targets: [],
    series: [],
    abilities: abilities.map(([name, effective, max]) => ({
      spell_id: name.length,
      name,
      total: effective,
      effective,
      hits: 1,
      crits: 0,
      ticks: 0,
      min: 0,
      max,
    })),
  };
}

const read = wipeRead(
  {
    deaths: [
      death('Ou', 36_000, 'Spore Explosion'),
      death('Cue', 34_000, 'Spore Explosion'),
      death('Joe', 70_000, 'Mycosis', 'Joe'),
    ],
    damage_taken: [
      taken('Cue', [
        ['Spore Explosion', 3000, 2936],
        ['', 500, 400],
      ]),
      taken('Ou', [['Spore Explosion', 4000, 3914]]),
      taken('Creature-boss', [['Auto Shot', 99_999, 900]]),
    ],
  },
  new Set(['Cue', 'Ou', 'Joe']),
);

describe('wipeRead', () => {
  it('orders the deaths and counts the first minute', () => {
    expect(read.first.map((row) => row.name)).toEqual(['Cue', 'Ou', 'Joe']);
    expect(read.firstAt).toBe(34_000);
    expect(read.deadByMinute).toBe(2);
  });

  it('counts deaths by the spell that killed', () => {
    expect(read.causes.map((row) => [row.spell, row.deaths])).toEqual([
      ['Spore Explosion', 2],
      ['Mycosis', 1],
    ]);
  });

  it('sums the raid damage taken by ability with the biggest hit and who took it, enemies left out', () => {
    expect(read.taken.map((row) => row.spell)).toEqual(['Spore Explosion', 'Melee']);
    expect(read.taken[0]).toMatchObject({ total: 7000, players: 2, max: 3914, maxOn: 'Ou' });
  });
});
