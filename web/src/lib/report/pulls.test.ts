// web/src/lib/report/pulls.test.ts
// The pull history and the Discord post, on the shape of the first real Forever raid night
// (report intw7rravd2v): a boss with no boss health logged, a reset, a DoT credited to its victim.
import { describe, expect, it } from 'vitest';
import {
  bossHistories,
  firstDeathLine,
  firstDeathOf,
  historyMeta,
  nightPost,
  pullResult,
  RESET_MS,
} from './pulls';
import type { Death, FightEntry } from './types';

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
    deaths: 10,
    ...extra,
  } as FightEntry;
}

function death(guid: string, name: string, at: number, source: string, spell: string): Death {
  return {
    guid,
    name,
    at_ms: at,
    killing_blow: {
      at_ms: at,
      source_guid: source,
      source_name: source === guid ? name : 'Fungus',
      spell_id: 1,
      spell_name: spell,
      amount: 100,
    },
    last: [],
    auras_held: [],
    auras_lost: [],
  };
}

const night: FightEntry[] = [
  pull(11, 'Old Gloomlurker', { boss_health_pct: 61.9 }),
  pull(12, 'Old Gloomlurker', { boss_health_pct: 97.9, duration_ms: 20_673, deaths: 0 }),
  { ...pull(15, 'Trash'), kind: 'trash' },
  pull(14, 'Old Gloomlurker', { boss_health_pct: 47.5 }),
  pull(20, 'Old Gloomlurker', { kill: true, deaths: 0, duration_ms: 284_329 }),
  pull(28, 'Ancient of Decay', { deaths: 19 }),
  pull(31, 'Ancient of Decay', { duration_ms: 8487, deaths: 0 }),
];

describe('pullResult', () => {
  it('a short pull nobody died in is a reset; one with a death is a wipe', () => {
    const base = { kill: false, in_progress: false, duration_ms: RESET_MS - 1, deaths: 0 };
    expect(pullResult(base)).toBe('reset');
    expect(pullResult({ ...base, deaths: 1 })).toBe('wipe');
    expect(pullResult({ ...base, kill: true })).toBe('kill');
    expect(pullResult({ ...base, in_progress: true })).toBe('live');
  });
});

describe('bossHistories', () => {
  const histories = bossHistories(night, new Map());

  it('groups boss pulls by boss in the order first pulled, numbering each boss from 1, trash left out', () => {
    expect(histories.map((boss) => boss.name)).toEqual(['Old Gloomlurker', 'Ancient of Decay']);
    expect(histories[0].pulls.map((row) => row.pull)).toEqual([1, 2, 3, 4]);
  });

  it('marks the kill best, and counts wipes apart from resets', () => {
    expect(histories[0].best).toBe(20);
    expect(histories[0].bestWipePct).toBe(47.5);
    expect(historyMeta(histories[0])).toBe('1 kill · 3 wipes');
    expect(historyMeta(histories[1])).toBe('1 wipe · 1 reset');
  });

  it('never names a best pull when no wipe has a boss %', () => {
    expect(histories[1].best).toBeUndefined();
    expect(histories[1].pulls[0].bossPct).toBeUndefined();
  });

  it('first death is undefined until the summary loads, then the earliest death', () => {
    expect(histories[1].pulls[0].firstDeath).toBeUndefined();
    const deaths = [
      death('P-2', 'Ou-Ch-PvP-US', 36_300, 'C-1', 'Spore Explosion'),
      death('P-1', 'Cue-Bensis-PvP-US', 34_239, 'C-1', 'Spore Explosion'),
    ];
    const loaded = bossHistories(night, new Map([[28, { deaths }]]));
    expect(loaded[1].pulls[0].firstDeath?.name).toBe('Cue Bensis');
  });
});

describe('first death', () => {
  it('reads time, name and killer', () => {
    const first = firstDeathOf({
      deaths: [death('P-1', 'Cue-Bensis-PvP-US', 34_239, 'C-1', 'Spore Explosion')],
    });
    expect(firstDeathLine(first)).toBe('First death 0:34.2 Cue Bensis, Spore Explosion (Fungus)');
  });

  it('a DoT credited to its own victim names the spell alone', () => {
    const first = firstDeathOf({ deaths: [death('P-3', 'Joe-Frostbolt-PvP-US', 40_000, 'P-3', 'Mycosis')] });
    expect(firstDeathLine(first)).toBe('First death 0:40 Joe Frostbolt, Mycosis');
  });

  it('says so when nobody died', () => {
    expect(firstDeathLine(firstDeathOf({ deaths: [] }))).toBe('No deaths');
  });
});

describe('nightPost', () => {
  it('writes the heading with the tally, one line per boss pulled in earnest, then the link', () => {
    const text = nightPost(
      'Go Hogs · 9 Dec 2026',
      bossHistories([...night, pull(53, 'Encounter 3341', { duration_ms: 7200, deaths: 0 })], new Map()),
      'https://foreversixty.gg/reports/x',
    );
    expect(text).toBe(
      [
        'Go Hogs · 9 Dec 2026 · 1 kill, 4 wipes',
        'Old Gloomlurker: Kill on pull 4 in 4:44 (3 wipes, best wipe 47.5%)',
        'Ancient of Decay: 1 wipe, no boss health logged',
        'https://foreversixty.gg/reports/x',
      ].join('\n'),
    );
  });
});
