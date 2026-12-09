import { describe, expect, it } from 'vitest';
import {
  defaultReadoutSlot,
  deltaText,
  dollTitle,
  raceMargin,
  readoutAlternatives,
  type ReadoutRow,
} from './readout';
import type { BisItem } from './page-model';

const row = (slot: string, alts: number[], filled = true): ReadoutRow => ({
  slot,
  id: filled ? 1 : undefined,
  alts: alts.map((delta, index) => ({ id: 100 + index, delta })),
  sources: {},
});

describe('defaultReadoutSlot', () => {
  it('opens on the pick with the largest lead over its next best', () => {
    expect(defaultReadoutSlot([row('head', [-5.2, -9]), row('hands', [-15.5]), row('neck', [-0.1])])).toBe(
      'hands',
    );
  });

  it('reads the closest runner-up as the lead, not the furthest', () => {
    expect(defaultReadoutSlot([row('head', [-1, -40]), row('legs', [-6])])).toBe('legs');
  });

  it('falls back to the first filled slot when nothing is priced', () => {
    expect(defaultReadoutSlot([row('head', [], false), row('neck', []), row('back', [])])).toBe('neck');
  });

  it('is null with no pick', () => {
    expect(defaultReadoutSlot([row('head', [], false)])).toBeNull();
  });
});

describe('readoutAlternatives', () => {
  const items: Record<number, BisItem> = {
    100: { name: 'Fury Visor', quality: 3, icon: 'inv_helmet_a' },
    101: { name: "Lieutenant Commander's Plate Helm", quality: 3, icon: 'inv_helmet_b' },
    102: { name: 'Helm of Valor', quality: 3 },
    103: { name: 'Crown of Tyranny', quality: 4 },
  };
  const head: ReadoutRow = {
    slot: 'head',
    id: 1,
    alts: [
      { id: 101, delta: -5.19 },
      { id: 100, delta: -9.02 },
      { id: 102, delta: -12 },
      { id: 103, delta: -20 },
    ],
    sources: {
      101: { line: 'Vendor: Outfitter Eric, Stormwind · PvP rank 10', kind: 'vendor' },
      100: { line: 'Quest: Voodoo Feathers · Searing Gorge', kind: 'quest' },
    },
  };

  it('returns at most three, the closest to the pick first, with their whole source line', () => {
    const alts = readoutAlternatives(head, items, 'DPS');
    expect(alts.map((alt) => alt.name)).toEqual([
      "Lieutenant Commander's Plate Helm",
      'Fury Visor',
      'Helm of Valor',
    ]);
    expect(alts[0]).toMatchObject({
      dpsGain: '−5.2 DPS',
      source: 'Vendor: Outfitter Eric, Stormwind · PvP rank 10',
    });
    expect(alts[2]?.source).toBeUndefined();
  });

  it('prices nothing on an unpriced band', () => {
    expect(readoutAlternatives({ ...head, unpriced: true }, items, 'DPS')[0]?.dpsGain).toBeUndefined();
  });
});

describe('deltaText', () => {
  it('signs a figure and keeps the unit', () => {
    expect(deltaText(0.44, 'HPS')).toBe('+0.4 HPS');
    expect(deltaText(0, 'DPS')).toBe('Same');
    expect(deltaText(-0.04, 'DPS')).toBe('Same');
  });
});

describe('dollTitle', () => {
  it('is the control values word for word', () => {
    expect(dollTitle({ spec: 'Fury Warrior', level: '60', gear: 'Raid-ready' })).toEqual({
      title: 'Fury Warrior BiS',
      meta: 'Level 60 · Raid-ready',
    });
    expect(dollTitle({ spec: 'Fury Warrior', level: '20-29' }).meta).toBe('Level 20-29');
  });

  it('never writes "Pre-raid 60" as its own string', () => {
    const { title, meta } = dollTitle({
      spec: 'Fury Warrior',
      level: '60',
      gear: 'Raid-ready',
      preRaid: true,
    });
    expect(title).toBe('Fury Warrior BiS');
    expect(meta).toBe('Level 60 · Raid-ready · Pre-raid');
    expect(`${title} ${meta}`).not.toMatch(/Pre-raid 60/i);
  });
});

describe('raceMargin', () => {
  const sweep = {
    best_race: 'night-elf',
    margin_pct: 0,
    races: [
      { race: 'human', score: 360.2 },
      { race: 'night-elf', score: 361.8 },
    ],
  };

  it('names the best race and its lead', () => {
    expect(raceMargin(sweep, 'night-elf')).toBe('Night Elf · best, 0%');
  });

  it('names another race by its distance under the best', () => {
    expect(raceMargin(sweep, 'human')).toBe('Human · 0.4% under Night Elf');
  });

  it('says nothing without a sweep or for a race it did not measure', () => {
    expect(raceMargin(undefined, 'human')).toBeUndefined();
    expect(raceMargin(sweep, 'gnome')).toBeUndefined();
  });
});
