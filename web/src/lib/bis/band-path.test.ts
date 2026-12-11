// web/src/lib/bis/band-path.test.ts
import { describe, expect, it } from 'vitest';
import { bandSlug, bisBandHref, bisBandPath, bisSpecPath, specPageBand } from './band-path';

describe('band paths (raid first)', () => {
  it('every band maps to /bis/c/s', () => {
    expect(bisSpecPath('warrior', 'fury')).toBe('/bis/warrior/fury');
    expect(bisBandPath('warrior', 'fury')).toBe('/bis/warrior/fury');
    expect(bisBandHref('warrior', 'fury', '?faction=horde')).toBe('/bis/warrior/fury?faction=horde');
  });

  it('pre-raid maps to /bis/c/s/pre-raid', () => {
    expect(bisBandPath('warrior', 'fury', true)).toBe('/bis/warrior/fury/pre-raid');
    expect(bisBandHref('warrior', 'fury', '?faction=horde', true)).toBe(
      '/bis/warrior/fury/pre-raid?faction=horde',
    );
  });

  it('opens the spec page on 60, and on nothing for a spec not ranked at 60', () => {
    expect(specPageBand([60])).toBe(60);
    expect(specPageBand([20, 30])).toBeUndefined();
    expect(specPageBand([])).toBeUndefined();
  });

  it('labels the top band 60', () => {
    expect(bandSlug(60)).toBe('60');
  });
});
