// web/src/lib/tiers/tier-controls.test.ts
import { describe, expect, it } from 'vitest';
import {
  ALL_CLASSES,
  classFilter,
  hrefWithFaction,
  initialFaction,
  nextTabIndex,
  parseClassFilter,
  parseFaction,
  rowsCsv,
} from './tier-controls';

describe('parseFaction', () => {
  it('reads horde and alliance from the query', () => {
    expect(parseFaction('?faction=horde')).toBe('horde');
    expect(parseFaction('?faction=alliance')).toBe('alliance');
  });

  it('falls back to alliance for nothing or nonsense', () => {
    expect(parseFaction('')).toBe('alliance');
    expect(parseFaction('?faction=orc')).toBe('alliance');
    expect(parseFaction('?other=horde')).toBe('alliance');
  });
});

describe('hrefWithFaction', () => {
  it('carries horde and drops the default', () => {
    expect(hrefWithFaction('/tiers/tank', 'horde')).toBe('/tiers/tank?faction=horde');
    expect(hrefWithFaction('/tiers/tank', 'alliance')).toBe('/tiers/tank');
  });
});

describe('initialFaction (owner decision T3)', () => {
  it('lets the URL win over the current character', () => {
    expect(initialFaction('?faction=alliance', { faction: 'horde' })).toBe('alliance');
    expect(initialFaction('?faction=horde', { faction: 'alliance' })).toBe('horde');
  });

  it("opens on the current character's faction with no URL choice", () => {
    expect(initialFaction('', { faction: 'horde' })).toBe('horde');
    expect(initialFaction('?faction=orc', { faction: 'horde' })).toBe('horde');
  });

  it('falls back to Alliance with no pointer, an older pointer, or nonsense', () => {
    expect(initialFaction('', null)).toBe('alliance');
    expect(initialFaction('', {})).toBe('alliance');
    expect(initialFaction('', { faction: 'scourge' })).toBe('alliance');
  });
});

describe('nextTabIndex', () => {
  it('wraps with the arrow keys and jumps with Home and End', () => {
    expect(nextTabIndex('ArrowRight', 2, 3)).toBe(0);
    expect(nextTabIndex('ArrowLeft', 0, 3)).toBe(2);
    expect(nextTabIndex('Home', 2, 3)).toBe(0);
    expect(nextTabIndex('End', 0, 3)).toBe(2);
    expect(nextTabIndex('Enter', 0, 3)).toBeNull();
  });
});

describe('the class filter (book spec 4.2)', () => {
  const rows = [
    { classSlug: 'druid', name: 'Feral' },
    { classSlug: 'warrior', name: 'Fury' },
    { classSlug: 'hunter', name: 'Marksmanship' },
    { classSlug: 'warrior', name: 'Arms' },
  ];

  it('keeps only the chosen class, in order', () => {
    expect(classFilter(rows, 'warrior').map((r) => r.name)).toEqual(['Fury', 'Arms']);
  });

  it('keeps every row for all', () => {
    expect(classFilter(rows, ALL_CLASSES)).toEqual(rows);
  });

  it('reads the class from the query; anything else is all', () => {
    expect(parseClassFilter('?class=warrior')).toBe('warrior');
    expect(parseClassFilter('?class=monkey')).toBe(ALL_CLASSES);
    expect(parseClassFilter('')).toBe(ALL_CLASSES);
  });
});

describe('rowsCsv (book spec 4.2, Copy CSV)', () => {
  const rows = [
    { classSlug: 'druid', rank: '1', spec: 'Feral Druid', value: '1100.7', gap: '0.0%' },
    { classSlug: 'warrior', rank: '2', spec: 'Fury Warrior', value: '1053.1', gap: '-4.3%' },
  ];

  it('heads Rank, Spec, the figure and vs #1, one line a row', () => {
    expect(rowsCsv(rows, 'DPS')).toBe(
      'Rank,Spec,DPS,vs #1\n1,Feral Druid,1100.7,0.0%\n2,Fury Warrior,1053.1,-4.3%\n',
    );
  });

  it('quotes a cell holding a comma or a quote', () => {
    const odd = [{ ...rows[0]!, spec: 'Feral "Cat", Druid' }];
    expect(rowsCsv(odd, 'DPS').split('\n')[1]).toBe('1,"Feral ""Cat"", Druid",1100.7,0.0%');
  });
});
