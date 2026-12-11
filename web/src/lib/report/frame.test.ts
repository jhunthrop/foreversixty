// web/src/lib/report/frame.test.ts
// The report frame's words (logs spec 2026-11-07 6.1): the tab strip, the Fight list, the head's
// answer and This pull, on the bundled real log's own pulls.
import { describe, expect, it } from 'vitest';
import sample from '../../../public/sample-report/sample/meta.json';
import {
  NO_BOSS_PULLS,
  TABS_MD,
  fightLabel,
  fightOptions,
  formatRate,
  idleToggleLabel,
  listedTabs,
  pullLength,
  reportFigure,
  reportMeta,
  thisPullFacts,
  reportMetaTail,
} from './frame';
import { logClock } from '../dates';
import type { FightEntry } from './types';

const FIGHTS = sample.fights as FightEntry[];
const PULL_9 = FIGHTS.find((fight) => fight.index === 9) as FightEntry;
const TRASH_ONLY = FIGHTS.filter((fight) => fight.kind !== 'encounter');
const BOSS: FightEntry = {
  ...PULL_9,
  index: 90,
  kind: 'encounter',
  name: 'Warden Kelthas',
  kill: false,
  boss_health_pct: 34,
  duration_ms: 72_000,
};

describe('the report tabs (decision R3)', () => {
  it('lists the seven first tabs in the spec’s order, Coach only when listed', () => {
    expect(
      listedTabs(false)
        .slice(0, TABS_MD)
        .map((tab) => tab.label),
    ).toEqual(['Summary', 'Damage done', 'Healing', 'Damage taken', 'Deaths', 'Mechanics', 'Timeline']);
    expect(listedTabs(false).some((tab) => tab.id === 'coach')).toBe(false);
    expect(listedTabs(true).some((tab) => tab.id === 'coach')).toBe(true);
    expect(listedTabs(true).at(-1)?.label).toBe('Compare');
  });
});

describe('the Fight list (decision R2)', () => {
  it('says a report with no boss pull has none, and numbers trash by length', () => {
    const options = fightOptions(TRASH_ONLY, 9, false);
    expect(options[0]).toMatchObject({ label: NO_BOSS_PULLS, disabled: true, group: 'Boss pulls' });
    expect(options.find((option) => option.value === '9')).toMatchObject({ label: 'Trash · 1:47' });
    expect(options.find((option) => option.value === '9')?.description).toMatch(
      /^\d{1,2}:\d\d:\d\d(?: [ap]m)? · 12 mobs died$/,
    );
  });

  it('hides the pulls that killed nothing until asked, and says how many', () => {
    const idle = FIGHTS.filter((fight) => fight.kind !== 'encounter' && (fight.mob_deaths ?? 0) === 0);
    expect(idle.length).toBeGreaterThan(0);
    expect(fightOptions(FIGHTS, 6, false).some((option) => option.value === String(idle[0].index))).toBe(
      false,
    );
    expect(fightOptions(FIGHTS, 6, true).some((option) => option.value === String(idle[0].index))).toBe(true);
    expect(idleToggleLabel(FIGHTS)).toBe(`Show ${idle.length} pulls that killed nothing`);
  });

  it('reads one mob died, never one mobs', () => {
    const one = { ...PULL_9, index: 99, mob_deaths: 1 };
    expect(fightOptions([one], 99, false)[1].description).toMatch(/· 1 mob died$/);
  });

  it('numbers a boss pull and its wipe', () => {
    expect(fightLabel(BOSS, 2)).toBe('Warden Kelthas #2 · Wipe 34.0% · 1:12');
    const options = fightOptions([BOSS], 90, false);
    expect(options.map((option) => option.label)).toEqual(['All boss pulls', 'Pull 1 · Wipe 34.0% · 1:12']);
    // Grouped under its boss (raid log spec 2026-12-09 section 3); the closed field names the boss.
    expect(options[1]).toMatchObject({
      group: 'Warden Kelthas · 1 pull',
      faceLabel: 'Warden Kelthas #1 · Wipe 34.0% · 1:12',
    });
  });

  it('keeps each boss’s pulls under one group, bosses in the order first pulled', () => {
    const other = { ...BOSS, index: 91, name: 'Skolex', kill: true };
    const again = { ...BOSS, index: 92, kill: true };
    const options = fightOptions([BOSS, other, again], 90, false);
    expect(options.slice(1).map((option) => [option.group, option.label])).toEqual([
      ['Warden Kelthas · 1 kill, 2 pulls', 'Pull 1 · Wipe 34.0% · 1:12'],
      ['Warden Kelthas · 1 kill, 2 pulls', 'Pull 2 · Kill · 1:12'],
      ['Skolex · 1 kill, 1 pull', 'Pull 1 · Kill · 1:12'],
    ]);
  });
});

describe('the band’s meta line (directions b1)', () => {
  it('reads a trash pull as zone, pull, length and mobs died', () => {
    expect(reportMeta('Excavation Site: Wetlands', PULL_9, undefined, 5)).toBe(
      'Excavation Site: Wetlands · Pull 9, Trash · 1:47 · 12 mobs died',
    );
  });

  it('reads a boss pull with its attempt, outcome, length and players', () => {
    expect(reportMeta('', BOSS, 2, 40)).toBe('Pull 90, Warden Kelthas #2 · Wipe 34.0% · 1:12 · 40 players');
  });

  it('leaves the players to the band’s desktop tail when it is not given them', () => {
    expect(reportMeta('', BOSS, 2)).toBe('Pull 90, Warden Kelthas #2 · Wipe 34.0% · 1:12');
    expect(reportMetaTail(BOSS, 40)).toBe(' · 40 players');
    expect(reportMetaTail(PULL_9, 5)).toBe(' · 12 mobs died');
    expect(reportMeta('', PULL_9, undefined)).toBe('Pull 9, Trash · 1:47');
  });
});

describe('the band’s figure follows the tab (directions b1)', () => {
  const totals = {
    damageDone: 2_400,
    healing: 142,
    damageTaken: 737,
    deaths: 2,
    durationMs: 763_000,
    bossPull: true,
  };

  it('is the group’s rate on the rate tabs', () => {
    expect(reportFigure({ ...totals, tab: 'summary', player: false })).toEqual({
      value: '3.1',
      unit: 'group DPS',
    });
    expect(reportFigure({ ...totals, tab: 'healing', player: false })).toEqual({
      value: '0.2',
      unit: 'group HPS',
    });
    expect(reportFigure({ ...totals, tab: 'damage-taken', player: false })).toEqual({
      value: '1.0',
      unit: 'group DTPS',
    });
  });

  it('is the player’s own rate on their view, and deaths on Deaths and Mechanics', () => {
    expect(reportFigure({ ...totals, tab: 'damage-done', player: true })).toEqual({
      value: '3.1',
      unit: 'DPS',
    });
    expect(reportFigure({ ...totals, tab: 'deaths', player: false })).toEqual({ value: '2', unit: 'deaths' });
    expect(reportFigure({ ...totals, tab: 'mechanics', player: false, deaths: 1 })).toEqual({
      value: '1',
      unit: 'death',
    });
  });

  it('is absent where no one figure answers the tab', () => {
    for (const tab of ['timeline', 'threat', 'resources', 'queries', 'coach'] as const)
      expect(reportFigure({ ...totals, tab, player: false })).toBeNull();
    expect(reportFigure({ ...totals, tab: 'mechanics', player: false, bossPull: false })).toBeNull();
  });

  it('reads a rate with one decimal under 100 and whole from 100', () => {
    expect(formatRate(1.84)).toBe('1.8');
    expect(formatRate(1374.4)).toBe('1,374');
    expect(pullLength(4_000)).toBe('0:04');
  });
});

describe('This pull (directions b1)', () => {
  it('says only what the band does not: the start', () => {
    const facts = thisPullFacts({ fight: PULL_9, phases: [] });
    expect(facts.map((fact) => [fact.label, fact.value])).toEqual([['Started', logClock(PULL_9.start)]]);
  });

  it('adds a boss pull’s phases, one line each', () => {
    const facts = thisPullFacts({
      fight: BOSS,
      phases: [
        { name: 'Phase 1', start_ms: 0, end_ms: 14_000 },
        { name: 'Phase 2', start_ms: 14_000, end_ms: 60_000 },
      ],
    });
    expect(facts.map((fact) => [fact.label, fact.value])).toEqual([
      ['Started', expect.any(String)],
      ['Phase 1', '0:00–0:14'],
      ['Phase 2', '0:14–1:00'],
    ]);
  });
});
