// The painted art files per viewport (book spec 2.6, 3.5; dark ledger spec 22): the hero card's
// camp, laid in through its own custom property, and the tier list's landscape band (ArtBleed).
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HERO_ART, LANDSCAPE_ART, artSrc } from './hero-art';

describe('artSrc', () => {
  it('serves the 1200 hero painting below 640 and the 2400 from 640', () => {
    expect(artSrc(HERO_ART, 390)).toBe(HERO_ART.small);
    expect(artSrc(HERO_ART, 639)).toBe('/art/hero-1200.webp');
    expect(artSrc(HERO_ART, 640)).toBe('/art/hero-2400.webp');
    expect(HERO_ART.property).toBe('--hero-art');
  });

  it('serves the one landscape band at every width, a file that ships', () => {
    expect(artSrc(LANDSCAPE_ART, 390)).toBe('/art/landscape-1x.webp');
    expect(artSrc(LANDSCAPE_ART, 2576)).toBe('/art/landscape-1x.webp');
    expect(existsSync(new URL('../../../public/art/landscape-1x.webp', import.meta.url))).toBe(true);
  });
});
