// heroView (book spec 3.5): the hero card's and its phone line's text, from one spec's standing.
import { describe, expect, it } from 'vitest';
import { heroView, type HeroInput } from './hero-view';

const FURY = { classSlug: 'warrior', specSlug: 'fury', name: 'Fury Warrior' };
const FERAL = { classSlug: 'druid', specSlug: 'feral', name: 'Feral Druid' };

const INPUT: HeroInput = {
  spec: FURY,
  rank: 2,
  of: 20,
  faction: 'alliance',
  dps: 1053.1,
  leader: { spec: FERAL, dps: 1100.4 },
  tiers: [
    { letter: 'S', minDps: 1080 },
    { letter: 'A', minDps: 1000 },
  ],
};

describe('heroView', () => {
  it('reads the standing, the gap, the boundary and the phone line', () => {
    const view = heroView(INPUT);
    expect(view.name).toBe('Fury Warrior');
    expect(view.classSlug).toBe('warrior');
    expect(view.tierLetter).toBe('A');
    expect(view.standing).toBe('#2 of 20');
    expect(view.value).toBe('1,053.1');
    expect(view.gapPct).toBe('−4.3%');
    expect(view.gapDps).toBe('47.3 DPS');
    expect(view.leaderName).toBe('Feral Druid');
    expect(view.leaderClass).toBe('druid');
    expect(view.boundary).toBe('26.9 DPS to S');
    expect(view.phoneLine).toBe('#2 · 1,053.1 DPS · −4.3%');
    expect(view.faction).toBe('alliance');
  });

  it('gives the top spec no boundary and a level gap', () => {
    const view = heroView({ ...INPUT, rank: 1, dps: 1100.4 });
    expect(view.boundary).toBeNull();
    expect(view.gapPct).toBe('0.0%');
    expect(view.tierLetter).toBe('S');
  });

  it('writes a six-digit figure with separators', () => {
    const view = heroView({ ...INPUT, dps: 123456.7, leader: { spec: FERAL, dps: 130000 } });
    expect(view.value).toBe('123,456.7');
    expect(view.phoneLine).toBe('#2 · 123,456.7 DPS · −5.0%');
  });

  it('carries no letter and no boundary on a list without tiers, in its own unit', () => {
    const view = heroView({ ...INPUT, tiers: [], unit: 'HPS' });
    expect(view.tierLetter).toBeNull();
    expect(view.boundary).toBeNull();
    expect(view.phoneLine).toBe('#2 · 1,053.1 HPS · −4.3%');
  });

  it('signs a gap above the leader with a plus (a tank takes more damage)', () => {
    const view = heroView({ ...INPUT, tiers: [], dps: 330, leader: { spec: FERAL, dps: 300 } });
    expect(view.gapPct).toBe('+10.0%');
  });

  it('names the rows either side with their figure and the difference, and the spec crests', () => {
    const view = heroView({
      ...INPUT,
      above: { spec: FERAL, rank: 1, dps: 1100.4 },
      below: {
        spec: { classSlug: 'hunter', specSlug: 'marksmanship', name: 'Marksmanship Hunter' },
        rank: 3,
        dps: 1015.6,
      },
    });
    expect(view.specSlug).toBe('fury');
    expect(view.leaderSpec).toBe('feral');
    expect(view.neighbours).toEqual([
      {
        place: 'above',
        rank: '#1',
        name: 'Feral Druid',
        classSlug: 'druid',
        specSlug: 'feral',
        value: '1,100.4',
        delta: '+47.3 DPS',
      },
      {
        place: 'below',
        rank: '#3',
        name: 'Marksmanship Hunter',
        classSlug: 'hunter',
        specSlug: 'marksmanship',
        value: '1,015.6',
        delta: '−37.5 DPS',
      },
    ]);
  });

  it('has no neighbours when none are given', () => {
    expect(heroView(INPUT).neighbours).toEqual([]);
  });

  it('fails fast on a rank outside its list', () => {
    expect(() => heroView({ ...INPUT, rank: 21 })).toThrow(/rank 21 of 20/);
    expect(() => heroView({ ...INPUT, rank: 0 })).toThrow(/rank 0 of 20/);
  });
});
