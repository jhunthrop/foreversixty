// The painted art files per viewport (book spec 2.6, 3.5, 3.14): the hero card's camp and the
// raid plaque's cave, each laid in through its own custom property.
import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import Frame from '../../components/ui/Frame.svelte';
import { HERO_ART, RAID_ART, artSrc } from './hero-art';

describe('artSrc', () => {
  it('serves the 1200 hero painting below 640 and the 2400 from 640', () => {
    expect(artSrc(HERO_ART, 390)).toBe(HERO_ART.small);
    expect(artSrc(HERO_ART, 639)).toBe('/art/hero-1200.webp');
    expect(artSrc(HERO_ART, 640)).toBe('/art/hero-2400.webp');
  });

  it('serves the 800 cave below 640 and the 1600 from 640, through --raid-art', () => {
    expect(artSrc(RAID_ART, 390)).toBe('/art/cave-800.webp');
    expect(artSrc(RAID_ART, 640)).toBe('/art/cave-1600.webp');
    expect(RAID_ART.property).toBe('--raid-art');
    expect(HERO_ART.property).toBe('--hero-art');
  });
});

describe('Frame art="cave"', () => {
  const children = createRawSnippet(() => ({ render: () => '<p>x</p>' }));

  it('draws the raid art layer, waiting for its decoded painting', () => {
    const body = render(Frame, { props: { art: 'cave', children } }).body;
    expect(body).toContain('data-raid-art');
    expect(render(Frame, { props: { children } }).body).not.toContain('data-raid-art');
  });

  it('reads no retired art or veil token', () => {
    const source = readFileSync(new URL('../../components/ui/Frame.svelte', import.meta.url), 'utf8');
    expect(source).not.toMatch(/--art-cave|--color-veil/);
    expect(source).toContain('var(--raid-art)');
  });
});
