import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import FactionLabel from './FactionLabel.svelte';

const html = (props: Record<string, unknown>) =>
  render(FactionLabel, { props: { faction: 'horde', ...props } }).body.replace(/<!--[^>]*-->/g, '');

describe('FactionLabel', () => {
  it('draws the ringed crest and the name together', () => {
    const body = html({});
    expect(body).toMatch(/<img[^>]+class="crest ui-faction-crest"/);
    expect(body).toContain('>Horde</span>');
  });

  it('names the faction for a screen reader when the name is hidden', () => {
    const body = html({ name: false });
    expect(body).toContain('aria-label="Horde"');
    expect(body).not.toContain('>Horde</span>');
  });

  it('holds the crest to 14..28 px', () => {
    expect(html({ size: 40 })).toContain('width="28"');
    expect(html({ size: 4 })).toContain('width="14"');
  });

  it('colours the name only as a heading', () => {
    expect(html({})).not.toContain('--color-horde)');
    expect(html({ heading: true })).toContain('var(--color-horde)');
  });
});
