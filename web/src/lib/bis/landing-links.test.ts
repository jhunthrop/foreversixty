// web/src/lib/bis/landing-links.test.ts
import { describe, expect, it } from 'vitest';
import { specLinkHref } from './landing-links';

describe('specLinkHref', () => {
  it('opens the spec’s level 60 page, with no faction signed out', () => {
    expect(specLinkHref({ classSlug: 'warrior', specSlug: 'fury' })).toBe('/bis/warrior/fury');
  });

  it('carries the character’s Horde faction in the query', () => {
    expect(specLinkHref({ classSlug: 'warrior', specSlug: 'fury', faction: 'horde' })).toBe(
      '/bis/warrior/fury?faction=horde',
    );
  });

  it('leaves the default faction out', () => {
    expect(specLinkHref({ classSlug: 'druid', specSlug: 'feral-bear', faction: 'alliance' })).toBe(
      '/bis/druid/feral-bear',
    );
  });
});
