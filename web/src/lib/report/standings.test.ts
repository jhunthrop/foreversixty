// web/src/lib/report/standings.test.ts
import { describe, expect, it } from 'vitest';
import { deltaText, pullStandings, sampleText } from './standings';

const row = (name: string, role: string, spec: string, cls: string, dps: number, hps = 0) => ({
  guid: `P-${name}`,
  name: `${name}-Realm`,
  class: cls,
  spec,
  role,
  dps,
  hps,
});

const roster = [
  row('Hela', 'healer', 'Holy', 'Priest', 20, 600),
  row('Enna', 'dps', 'Enhancement', 'Shaman', 1000),
  row('Tor', 'tank', 'Protection', 'Warrior', 400),
  row('Enno', 'dps', 'Enhancement', 'Shaman', 1400),
  row('Fira', 'dps', 'Fire', 'Mage', 1200),
  row('Enni', 'dps', 'Enhancement', 'Shaman', 1200),
  row('Holp', 'healer', 'Holy', 'Paladin', 10, 900),
];

describe('pullStandings', () => {
  const standings = pullStandings(roster, [
    { spec: 'Enhancement', class: 'Shaman', ranked: 5, parsed: false },
    { spec: 'Holy', class: 'Priest', ranked: 34, parsed: true },
  ]);

  it('ranks each role on its own figure: damage and tanks by DPS, healers by HPS', () => {
    expect(standings.map((entry) => [entry.name, entry.role, entry.rank, entry.of, entry.rate])).toEqual([
      ['Enno', 'dps', 1, 4, 1400],
      ['Enni', 'dps', 2, 4, 1200],
      ['Fira', 'dps', 2 + 1, 4, 1200],
      ['Enna', 'dps', 4, 4, 1000],
      ['Holp', 'healer', 1, 2, 900],
      ['Hela', 'healer', 2, 2, 600],
      ['Tor', 'tank', 1, 1, 400],
    ]);
  });

  it('sets a player against the median of the spec on this pull, only where the pull has one', () => {
    const delta = (name: string): number | undefined =>
      standings.find((entry) => entry.name === name)?.specDeltaPct;
    expect(delta('Enno')).toBeCloseTo(16.67, 1);
    expect(delta('Enni')).toBe(0);
    expect(delta('Enna')).toBeCloseTo(-16.67, 1);
    // One Fire mage, and two Holy healers of different classes: no spec median for any of them.
    expect(delta('Fira')).toBeUndefined();
    expect(delta('Holp')).toBeUndefined();
    expect(delta('Hela')).toBeUndefined();
  });

  it('carries the logged kills of the spec, told apart by class', () => {
    const sample = (name: string) => standings.find((entry) => entry.name === name)?.sample;
    expect(sample('Enna')?.ranked).toBe(5);
    expect(sample('Hela')?.ranked).toBe(34);
    expect(sample('Holp')).toBeUndefined();
  });
});

describe('the standings words', () => {
  it('signs the gap to the median', () => {
    expect([deltaText(16.67), deltaText(-16.67), deltaText(0.2)]).toEqual(['+17%', '−17%', '0%']);
  });

  it('counts kills toward the floor, and past it reads the count alone', () => {
    expect(sampleText({ ranked: 5, parsed: false }, 20)).toBe('5 of 20 kills');
    expect(sampleText({ ranked: 34, parsed: true }, 20)).toBe('34 kills');
    expect(sampleText({ ranked: 0, parsed: true }, 20)).toBe('20+ kills');
  });
});
