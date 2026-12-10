// web/src/lib/report/low-performers.test.ts
// On the shape of Ancient of Decay pull 1 (report intw7rravd2v, fight 28): damage dealers around
// 70% Active and 400 DPS, Iloveshrooms Forever at 24% Active, Joe Frostbolt at 157 DPS.
import { describe, expect, it } from 'vitest';
import { lowPerformers, lowTail, type PerformerRow } from './low-performers';

const dps = (guid: string, activity_pct: number, value: number): PerformerRow => ({
  guid,
  role: 'dps',
  activity_pct,
  dps: value,
  hps: 0,
});

const raid: PerformerRow[] = [
  dps('a', 92, 684),
  dps('b', 86, 537),
  dps('c', 80, 461),
  dps('d', 70, 415),
  dps('e', 66, 370),
  dps('shrooms', 24, 212),
  dps('joe', 72, 157),
];

describe('lowPerformers', () => {
  it('marks low Active and low DPS against the role median on the pull', () => {
    const marks = lowPerformers(raid);
    expect([...marks.keys()].sort()).toEqual(['joe', 'shrooms']);
    expect(marks.get('shrooms')?.active).toBe('Active 24%, the damage dealers’ median is 72%');
    expect(marks.get('shrooms')?.output).toBe('');
    expect(marks.get('joe')?.output).toBe('DPS 157, under half the damage dealers’ median of 415');
    expect(marks.get('joe')?.active).toBe('');
  });

  it('judges healers on HPS and tanks on Active alone', () => {
    const healer = (guid: string, hps: number): PerformerRow => ({
      guid,
      role: 'healer',
      activity_pct: 45,
      dps: 0,
      hps,
    });
    const tank = (guid: string, activity_pct: number): PerformerRow => ({
      guid,
      role: 'tank',
      activity_pct,
      dps: 10,
      hps: 0,
    });
    const marks = lowPerformers([
      healer('h1', 300),
      healer('h2', 280),
      healer('h3', 90),
      tank('t1', 90),
      tank('t2', 88),
      tank('t3', 20),
    ]);
    expect(marks.get('h3')?.output).toContain('HPS 90');
    expect(marks.get('t3')?.active).toContain('the tanks’ median');
    expect(marks.get('t3')?.output).toBe('');
  });

  it('never judges a role with too few players or an unknown role', () => {
    expect(lowPerformers([dps('a', 90, 500), dps('b', 10, 10)]).size).toBe(0);
    expect(lowPerformers(raid.map((row) => ({ ...row, role: '' }))).size).toBe(0);
  });
});

describe('lowTail', () => {
  it('names what is low for the phone line', () => {
    expect(lowTail(undefined)).toBe('');
    expect(lowTail({ active: 'x', output: '', outputLabel: 'DPS' })).toBe(' · low Active');
    expect(lowTail({ active: 'x', output: 'y', outputLabel: 'DPS' })).toBe(' · low DPS and Active');
  });
});
