// web/src/lib/bis/raid-builds.test.ts
import { describe, expect, it } from 'vitest';
import { SPEC_BY_KEY } from '../sim/specs';
import { raidBuildFor } from './raid-builds';

describe('raidBuildFor', () => {
  it('every spec in SPEC_BY_KEY has a raid build', () => {
    for (const spec of Object.keys(SPEC_BY_KEY)) {
      const raid = raidBuildFor(spec);
      expect(raid.build, spec).toMatch(/^FS1:/);
      expect(raid.statPriority.length, spec).toBeGreaterThan(0);
      expect(raid.recommendedRaces.length, spec).toBeGreaterThan(0);
    }
  });

  it('hunter-survival has a weave style with its own statPriority', () => {
    const survival = raidBuildFor('hunter-survival');
    const weave = survival.styles?.weave;
    expect(weave).toBeDefined();
    expect(weave!.build).toMatch(/^FS1:/);
    expect(weave!.statPriority.length).toBeGreaterThan(0);
    expect(weave!.statPriority).not.toEqual(survival.statPriority);
  });

  it('unknown spec throws naming it', () => {
    expect(() => raidBuildFor('hunter-nonesuch')).toThrow(/hunter-nonesuch/);
  });
});
