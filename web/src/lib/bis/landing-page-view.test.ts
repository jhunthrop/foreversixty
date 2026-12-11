import { describe, expect, it } from 'vitest';
import { landingPageView } from './landing-page-view';

describe('landingPageView', () => {
  it('signed out: no faction, nothing is Yours', () => {
    expect(landingPageView(null)).toEqual({ faction: undefined, yoursSpecKey: undefined });
  });

  it('with a character: their spec is Yours and their faction rides the links', () => {
    expect(landingPageView({ faction: 'horde', specKey: 'warrior-fury' })).toEqual({
      faction: 'horde',
      yoursSpecKey: 'warrior-fury',
    });
  });

  it('a character with no spec yet marks no row', () => {
    expect(landingPageView({ faction: 'alliance', specKey: undefined }).yoursSpecKey).toBeUndefined();
  });
});
