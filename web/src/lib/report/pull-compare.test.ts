// web/src/lib/report/pull-compare.test.ts
// On the shape of report intw7rravd2v: Old Gloomlurker wiped seven times and died on pull 8;
// Ancient of Decay never died, its best wipe at 73.1%.
import { describe, expect, it } from 'vitest';
import { COMPARE_ROLE_LABEL, compareRows, raidDps } from './pull-compare';
import type { FightEntry, RosterRow } from './types';

function pull(index: number, name: string, extra: Partial<FightEntry> = {}): FightEntry {
  return {
    index,
    kind: 'encounter',
    name,
    kill: false,
    in_progress: false,
    start: '2026-12-10T02:00:00Z',
    end: '2026-12-10T02:02:00Z',
    duration_ms: 120_000,
    players: [],
    deaths: 10,
    ...extra,
  };
}

const fights: FightEntry[] = [
  pull(10, 'Old Gloomlurker', { boss_health_pct: 61.9, duration_ms: 105_000, deaths: 19 }),
  pull(11, 'Old Gloomlurker', { boss_health_pct: 34.0, duration_ms: 229_000, deaths: 19 }),
  pull(12, 'Old Gloomlurker', { kill: true, duration_ms: 284_000, deaths: 0 }),
  pull(28, 'Ancient of Decay', { boss_health_pct: 73.14, duration_ms: 101_000, deaths: 19 }),
  pull(29, 'Ancient of Decay', { boss_health_pct: 73.3, duration_ms: 124_000, deaths: 18 }),
  pull(51, 'Priestess of the Eclipse', { boss_health_pct: -1, duration_ms: 40_000, deaths: 15 }),
  pull(52, 'Priestess of the Eclipse', { boss_health_pct: -1, duration_ms: 34_000, deaths: 14 }),
];

describe('compareRows', () => {
  it('sets a wipe against the best other wipe and the kill', () => {
    expect(compareRows(fights, 10).map((row) => [row.role, row.pull])).toEqual([
      ['this', 1],
      ['best-wipe', 2],
      ['kill', 3],
    ]);
    expect(compareRows(fights, 10)[2]).toMatchObject({ bossPct: 0, duration_ms: 284_000, deaths: 0 });
  });

  it('compares the best wipe with the next best when there is no kill, and says which it is', () => {
    expect(compareRows(fights, 28).map((row) => [row.role, row.pull, row.bossPct])).toEqual([
      ['this', 1, 73.14],
      ['next-wipe', 2, 73.3],
    ]);
    expect(COMPARE_ROLE_LABEL['next-wipe']).toBe('Next best wipe');
    // The other wipe, not the best of the night, is still "Best wipe" from pull 2.
    expect(compareRows(fights, 29).map((row) => row.role)).toEqual(['this', 'best-wipe']);
  });

  it('sets the night’s best wipe against the kill and the next best wipe', () => {
    expect(compareRows(fights, 11).map((row) => [row.role, row.pull])).toEqual([
      ['this', 2],
      ['next-wipe', 1],
      ['kill', 3],
    ]);
  });

  it('sets a kill, or a pull with no boss health, against the attempt before it', () => {
    expect(compareRows(fights, 12).map((row) => [row.role, row.pull])).toEqual([
      ['this', 3],
      ['best-wipe', 2],
    ]);
    expect(compareRows(fights, 52).map((row) => [row.role, row.pull])).toEqual([
      ['this', 2],
      ['previous', 1],
    ]);
  });

  it('has nothing to say with no boss health and no kill, nor off a boss pull', () => {
    expect(compareRows(fights, 51)).toEqual([]);
    expect(compareRows([...fights, { ...pull(2, 'Trash'), kind: 'trash' }], 2)).toEqual([]);
    expect(compareRows(fights, 99)).toEqual([]);
  });
});

describe('raidDps', () => {
  it('sums the raid’s damage over the pull', () => {
    const row = (guid: string, damage_done: number) => ({ guid, damage_done }) as RosterRow;
    const summary = { duration_ms: 100_000, roster: [row('a', 300_000), row('b', 180_000), row('pet', 9)] };
    expect(raidDps(summary, new Set(['a', 'b']))).toBe(4800);
    expect(raidDps({ ...summary, duration_ms: 0 }, new Set())).toBe(0);
  });
});
