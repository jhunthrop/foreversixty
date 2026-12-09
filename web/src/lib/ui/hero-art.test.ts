// The hero card's art file per viewport (book spec 2.6, 3.5).
import { describe, expect, it } from 'vitest';
import { HERO_ART, heroArtSrc } from './hero-art';

describe('heroArtSrc', () => {
  it('serves the 1200 painting below 640 and the 2400 from 640', () => {
    expect(heroArtSrc(390)).toBe(HERO_ART.small);
    expect(heroArtSrc(639)).toBe('/art/hero-1200.webp');
    expect(heroArtSrc(640)).toBe('/art/hero-2400.webp');
  });
});
