// web/src/components/home/HomeSignedIn.test.ts
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import HomeSignedIn from './HomeSignedIn.svelte';

describe('HomeSignedIn', () => {
  it('holds the gap row at its final height while the account loads, with no heading of its own', () => {
    const { body } = render(HomeSignedIn, { props: { build: '1.60.1.71309' } });
    expect(body).toContain('data-testid="home-gap-loading"');
    expect(body).toContain('aria-busy="true"');
    expect(body).not.toMatch(/<h[1-6][\s>]/);
  });
});
