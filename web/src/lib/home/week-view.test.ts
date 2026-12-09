import { describe, expect, it } from 'vitest';
import { WEEK_ROWS, weekView, type WeekPick, type WeekSpec } from './week-view';

function spec(key: string, rank: number, value = '1,000.0'): WeekSpec {
  const [classSlug, specSlug] = key.split('/') as [string, string];
  return { key, classSlug, specSlug, name: key, rank, value };
}

function pick(itemId: number): WeekPick {
  return {
    itemId,
    itemName: `Item ${itemId}`,
    quality: 4,
    classSlug: 'warrior',
    specName: 'Fury Warrior',
    slot: 'Head',
    source: 'Blackrock Spire',
  };
}

describe('weekView', () => {
  const previous = [
    spec('druid/feral', 1),
    spec('warrior/arms', 2),
    spec('warrior/fury', 4),
    spec('mage/fire', 3),
  ];
  const current = [
    spec('druid/feral', 1),
    spec('warrior/fury', 2, '1,053.1'),
    spec('mage/fire', 3),
    spec('warrior/arms', 4),
  ];

  it('names the build and the day it went live', () => {
    const view = weekView({
      build: '1.60.1.71309',
      liveAt: '2026-12-07T00:15:58Z',
      previous,
      current,
      picks: [],
    });
    expect(view.since).toBe('Since build 1.60.1.71309 went live, 7 Dec');
  });

  it('carries an arrow and both places on every move, never colour alone', () => {
    const view = weekView({ build: 'b', liveAt: '2026-12-07', previous, current, picks: [] });
    expect(view.moves.map((move) => move.label)).toEqual(['▲ #4 → #2', '▼ #2 → #4']);
    expect(view.moves[0]).toMatchObject({ direction: 'up', value: '1,053.1', title: 'Up from #4 to #2' });
    expect(view.moves.map((move) => move.key)).not.toContain('druid/feral');
  });

  it('shows five of each and counts every changed pick', () => {
    const many = Array.from({ length: 9 }, (_, i) => spec(`s/${i}`, i + 1));
    const flipped = many.map((s) => ({ ...s, rank: many.length - s.rank + 1 }));
    const picks = Array.from({ length: 62 }, (_, i) => pick(i));
    const view = weekView({ build: 'b', liveAt: '2026-12-07', previous: many, current: flipped, picks });
    expect(view.moves).toHaveLength(WEEK_ROWS);
    expect(view.picks).toHaveLength(WEEK_ROWS);
    expect(view.pickCount).toBe(62);
  });
});
