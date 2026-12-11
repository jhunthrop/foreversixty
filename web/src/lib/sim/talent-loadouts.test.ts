// web/src/lib/sim/talent-loadouts.test.ts
import { describe, expect, it } from 'vitest';
import talentsFixture from '../../fixtures/build-data/talents/warrior.json';
import { indexTalents } from '../game/rules';
import type { TalentFile } from '../game/types';
import { talentRanks } from './talent-loadouts';

describe('talentRanks', () => {
  const index = indexTalents(talentsFixture as unknown as TalentFile);

  it('reads each talent at the rank its position in its tree’s string gives it', () => {
    const ranks = talentRanks(index, '23');
    const [first, second] = index.trees[0].talents;
    expect(ranks.get(first.id)).toBe(Math.min(2, first.max_rank));
    expect(ranks.get(second.id)).toBe(Math.min(3, second.max_rank));
    expect(index.trees[1].talents.every((talent) => ranks.get(talent.id) === 0)).toBe(true);
  });

  it('never reads a rank past the talent’s own maximum', () => {
    const first = index.trees[0].talents[0];
    expect(talentRanks(index, '9').get(first.id)).toBe(first.max_rank);
  });
});
