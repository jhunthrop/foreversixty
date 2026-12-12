// web/src/lib/report/pulls.test.ts
// The pull history and the Discord post, on the shape of the first real Forever raid night
// (report intw7rravd2v): a boss with no boss health logged, a reset, a DoT credited to its victim.
import { describe, expect, it } from 'vitest';
import {
  attemptsOf,
  bossAnchor,
  bossHistories,
  bossTrend,
  nightTally,
  pullPanels,
  wipeTimeMs,
  firstDeathLine,
  firstDeathOf,
  historyMeta,
  nightPost,
  pullPost,
  pullResult,
  RESET_MAX_DEATHS,
  RESET_MIN_BOSS_PCT,
  RESET_MS,
  RESET_NO_DEATH_MS,
} from './pulls';
import type { PullRow } from './pulls';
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
  it('a short pull nobody died in is a reset; kills and live pulls are themselves', () => {
    const base = { kill: false, in_progress: false, duration_ms: RESET_MS - 1, deaths: 0 };
    expect(pullResult(base)).toBe('reset');
    expect(pullResult({ ...base, kill: true })).toBe('kill');
    expect(pullResult({ ...base, in_progress: true })).toBe('live');
  });

  // Priestess of the Eclipse pulls 2 to 9 on intw7rravd2v: a few seconds, the boss untouched
  // (100%, or -1 when the log saw no boss health), one player dead at most.
  it.each([
    ['boss at 100%, one death', { duration_ms: 3614, deaths: 1, boss_health_pct: 100 }],
    ['no boss health (-1), one death', { duration_ms: 6967, deaths: 1, boss_health_pct: -1 }],
    ['no boss health (-1), nobody dead', { duration_ms: 7231, deaths: 0, boss_health_pct: -1 }],
    ['boss barely scratched', { duration_ms: 8487, deaths: 0, boss_health_pct: 99.998 }],
  ])('a short pull with the boss untouched is a reset: %s', (_, extra) => {
    expect(pullResult({ kill: false, in_progress: false, ...extra })).toBe('reset');
  });

  it('a short pull that hurt the boss or lost two players is a wipe', () => {
    const base = { kill: false, in_progress: false, duration_ms: 10_000, deaths: 1 };
    expect(pullResult({ ...base, boss_health_pct: RESET_MIN_BOSS_PCT - 1 })).toBe('wipe');
    expect(pullResult({ ...base, deaths: RESET_MAX_DEATHS + 1, boss_health_pct: 100 })).toBe('wipe');
    expect(pullResult({ ...base, duration_ms: RESET_MS, boss_health_pct: 100 })).toBe('wipe');
  });
});

// Old Gloomlurker pulls 2 and 5 on intw7rravd2v read "Wipe" beside Ancient of Decay's "Reset"
// (wow-player r6 MUST 3): nobody died, so the raid dropped the pull, on every boss alike.
describe('pullResult with nobody dead', () => {
  it.each([
    ['0:20.7 at 97.9%', { duration_ms: 20_673, boss_health_pct: 97.86 }],
    ['0:40.5 at 82.0%', { duration_ms: 40_493, boss_health_pct: 82.02 }],
    ['just under the minute, no boss health', { duration_ms: RESET_NO_DEATH_MS - 1, boss_health_pct: -1 }],
  ])('under a minute is a reset whatever the boss was left at: %s', (_, extra) => {
    expect(pullResult({ kill: false, in_progress: false, deaths: 0, ...extra })).toBe('reset');
  });

  it('with deaths, or past the minute, it stays a wipe', () => {
    const pulled = { kill: false, in_progress: false, duration_ms: 40_493, boss_health_pct: 82 };
    expect(pullResult({ ...pulled, deaths: 3 })).toBe('wipe');
    expect(pullResult({ ...pulled, deaths: 0, duration_ms: RESET_NO_DEATH_MS })).toBe('wipe');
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
    expect(historyMeta(histories[0])).toBe('1 kill · 2 wipes · 1 reset · best wipe 47.5% · 4:00 wiping');
    expect(historyMeta(histories[1])).toBe('1 wipe · 1 reset · 2:00 wiping');
  });

  it('a reset reads no boss %, and the trend and attempts leave resets out', () => {
    const ancient = histories[1];
    expect(ancient.pulls[1]).toMatchObject({ result: 'reset', bossPct: undefined });
    expect(attemptsOf(ancient).map((row) => row.index)).toEqual([28]);
    expect(bossTrend(histories[0])).toEqual([61.9, 47.5, 0]);
    expect(wipeTimeMs(ancient)).toBe(120_000);
  });

  it('every boss pulled once shares one group, where the first was pulled; a boss pulled again gets its own', () => {
    const panels = pullPanels(
      bossHistories(
        [
          pull(1, 'Bandalar', { kill: true }),
          pull(2, 'Ancient', { kill: true }),
          ...night,
          pull(40, 'Tracker Stillwind', { kill: true }),
        ],
        new Map(),
      ),
    );
    expect(panels.map((panel) => panel.kind)).toEqual(['singles', 'boss', 'boss']);
    expect(panels[0].kind === 'singles' && panels[0].histories.map((history) => history.name)).toEqual([
      'Bandalar',
      'Ancient',
      'Tracker Stillwind',
    ]);
  });

  it('tallies the night and anchors each boss', () => {
    expect(nightTally(histories)).toBe('6 pulls · 1 kill · 3 wipes · 2 resets');
    expect(bossAnchor("The Restoration of Ala'ro")).toBe('boss-the-restoration-of-ala-ro');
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
        'Go Hogs · 9 Dec 2026 · 1 kill, 3 wipes',
        'Old Gloomlurker: Kill on pull 4 in 4:44 (2 wipes, best wipe 47.5%)',
        'Ancient of Decay: 1 wipe, no boss health logged',
        'https://foreversixty.gg/reports/x',
      ].join('\n'),
    );
  });
});

describe('pullPost', () => {
  const row = (extra: Partial<PullRow>): PullRow => ({
    index: 19,
    pull: 3,
    result: 'wipe',
    bossPct: 73.14,
    duration_ms: 101_000,
    deaths: 19,
    firstDeath: {
      name: 'Cue',
      guid: 'g',
      at_ms: 34_000,
      spellId: 1,
      spell: 'Spore Explosion',
      source: 'Fungus',
    },
    ...extra,
  });
  const url = 'https://foreversixty.gg/reports/x?fight=19';

  it('writes a wipe with the boss health, time, deaths and first death', () => {
    expect(pullPost('Go Hogs · 9 Dec 2026', 'Old Gloomlurker', row({}), url)).toBe(
      [
        'Go Hogs · 9 Dec 2026 · Old Gloomlurker pull 3',
        'Wipe at 73.1% in 1:41 · 19 deaths · First death 0:34 Cue, Spore Explosion (Fungus)',
        url,
      ].join('\n'),
    );
  });

  it('writes a kill with its time and a reset as a reset', () => {
    const kill = pullPost('H', 'B', row({ result: 'kill', bossPct: 0, duration_ms: 284_000 }), url);
    expect(kill.split('\n')[1]).toMatch(/^Kill in 4:44 · 19 deaths/);
    const reset = pullPost(
      'H',
      'B',
      row({ result: 'reset', bossPct: undefined, duration_ms: 7_000, deaths: 0, firstDeath: null }),
      url,
    );
    expect(reset.split('\n')[1]).toBe('Reset after 0:07 · 0 deaths');
  });
});
