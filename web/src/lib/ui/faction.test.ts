import { describe, expect, it } from 'vitest';
import { defaultFaction, factionLabelSize } from './faction';

describe('defaultFaction', () => {
  it("opens on the character's faction, else Alliance", () => {
    expect(defaultFaction({ race: 'Night Elf' })).toBe('alliance');
    expect(defaultFaction({ race: 'Tauren' })).toBe('horde');
    expect(defaultFaction(null)).toBe('alliance');
    expect(defaultFaction({ race: null })).toBe('alliance');
  });
});

describe('factionLabelSize', () => {
  it('holds the crest to 14..28 px', () => {
    expect(factionLabelSize(8)).toBe(14);
    expect(factionLabelSize(18)).toBe(18);
    expect(factionLabelSize(40)).toBe(28);
  });
});
