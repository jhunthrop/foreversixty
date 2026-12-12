// web/src/lib/report/death-order.test.ts
import { describe, expect, it } from 'vitest';
import { deathKey, deathOrdinals, repeatDeathLabel } from './death-order';

describe('deathOrdinals', () => {
  // Gendis Sham on 26g4xo3x4nll fight 24: dead at 4:37, 4:43 and 5:24.
  const deaths = [
    { guid: 'P-1', at_ms: 283_000 },
    { guid: 'P-2', at_ms: 280_000 },
    { guid: 'P-1', at_ms: 277_000 },
    { guid: 'P-1', at_ms: 324_000 },
  ];
  const nth = deathOrdinals(deaths);

  it('numbers a player’s deaths in the order they happened, whatever the list’s order', () => {
    expect(deaths.map((death) => nth.get(deathKey(death)))).toEqual([2, 1, 1, 3]);
  });

  it('starts again in each pull of a night', () => {
    const night = deathOrdinals([
      { guid: 'P-1', at_ms: 10, label: 'Pull 1' },
      { guid: 'P-1', at_ms: 900, label: 'Pull 2' },
    ]);
    expect([...night.values()]).toEqual([1, 1]);
  });
});

describe('repeatDeathLabel', () => {
  it('marks the second death on, never the first', () => {
    expect([1, 2, 3, 4, 11, undefined].map(repeatDeathLabel)).toEqual([
      null,
      '2nd death',
      '3rd death',
      '4th death',
      '11th death',
      null,
    ]);
  });
});
