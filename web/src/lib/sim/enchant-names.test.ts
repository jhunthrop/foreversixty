// web/src/lib/sim/enchant-names.test.ts
// One enchant format on every worn-gear list: the number first, as the tooltip writes it.
import { describe, expect, it } from 'vitest';
import { enchantNames, statFirstToNumberFirst } from './enchant-names';

describe('statFirstToNumberFirst', () => {
  it('turns a stat-first name round and leaves every other name alone', () => {
    expect(statFirstToNumberFirst('Strength +8')).toBe('+8 Strength');
    expect(statFirstToNumberFirst('Attack Power +24')).toBe('+24 Attack Power');
    expect(statFirstToNumberFirst('+5 Agility')).toBe('+5 Agility');
    expect(statFirstToNumberFirst('Crusader')).toBe('Crusader');
    expect(statFirstToNumberFirst('+1% Hit')).toBe('+1% Hit');
  });
});

describe('enchantNames', () => {
  it('maps each displayed enchant in the number-first form and skips a row with no display', () => {
    const names = enchantNames([
      { id: 1, name: 'Lesser Arcanum of Voracity', display: 'Strength +8' },
      { id: 2, name: 'Enchant Cloak - Lesser Agility', display: '+3 Agility' },
      { id: 3, name: 'Enchant Boots - Minor Speed', display: '' },
    ] as Parameters<typeof enchantNames>[0]);
    expect([...names]).toEqual([
      [1, '+8 Strength'],
      [2, '+3 Agility'],
    ]);
  });
});
