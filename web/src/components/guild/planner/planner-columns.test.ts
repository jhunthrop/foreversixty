import { describe, expect, it } from 'vitest';
import { plannerFactColumns, plannerFactHeads } from './planner-columns';

describe('the planner figure columns', () => {
  it('leaves Ready out when no row has a readiness read, one track fewer', () => {
    expect(plannerFactHeads(true)).toContain('Ready');
    expect(plannerFactHeads(false)).not.toContain('Ready');
    const tracks = (ready: boolean) => plannerFactColumns(ready).match(/\d+px/g)?.length;
    expect(tracks(true)).toBe(plannerFactHeads(true).length);
    expect(tracks(false)).toBe(plannerFactHeads(false).length);
  });
});
