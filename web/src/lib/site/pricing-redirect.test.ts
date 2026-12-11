// web/src/lib/site/pricing-redirect.test.ts
// /pricing is an edge 301 to /guild; /premium and /checkout go to /support: the static build has no page for
// them, so the rules in public/_redirects are the only thing that answers the old URLs.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('public/_redirects', () => {
  it('sends the old plan pages to /guild with a 301', () => {
    const rules = readFileSync(new URL('../../../public/_redirects', import.meta.url), 'utf8')
      .split('\n')
      .map((line) => line.trim().split(/\s+/));
    for (const from of ['/pricing']) {
      expect(rules).toContainEqual([from, '/guild', '301']);
    }
    for (const from of ['/premium', '/premium/*', '/checkout', '/checkout/*']) {
      expect(rules).toContainEqual([from, '/support', '301']);
    }
  });

  it('sends every old BiS band page to the spec page, and the old pre-raid page to its new path, with a 301', () => {
    const rules = readFileSync(new URL('../../../public/_redirects', import.meta.url), 'utf8')
      .split('\n')
      .map((line) => line.trim().split(/\s+/));
    for (const band of ['20-29', '30-39', '40-49', '50-59', '60']) {
      expect(rules).toContainEqual([`/bis/:class/:spec/${band}`, '/bis/:class/:spec', '301']);
    }
    expect(rules).toContainEqual(['/bis/:class/:spec/60/pre-raid', '/bis/:class/:spec/pre-raid', '301']);
  });
});
