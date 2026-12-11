// web/src/lib/bis/landing-bands.test.ts
import { describe, expect, it } from 'vitest';
import { FIRST_BAND_LEVEL, characterBand } from './landing-bands';

describe('the landing’s one level (raid first)', () => {
  it('starts the answer at level 60', () => {
    expect(FIRST_BAND_LEVEL).toBe(60);
  });

  it('counts a character against 60 only at the cap', () => {
    expect(characterBand(60)).toBe(60);
    expect(characterBand(59)).toBeUndefined();
    expect(characterBand(undefined)).toBeUndefined();
  });
});
