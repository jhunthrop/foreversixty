import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BAND_ART, FAVICON, HERO_ART, artCssVars, catalogueIconUrl, iconUrl } from './assets';
import { SEAL } from './seal';
import { PLACEHOLDER_ICON } from '../icons/placeholder';

const publicFile = (path: string): Buffer => readFileSync(new URL(`../../../public${path}`, import.meta.url));

describe('iconUrl', () => {
  it("is the build's HD icon file for a real stem", () => {
    expect(iconUrl('1.15.8.65000', 'spell_holy_heal')).toBe('/data/1.15.8.65000/icons/spell_holy_heal.webp');
  });

  it('is null for no stem, an empty one and the red question mark placeholder', () => {
    expect(iconUrl('b', undefined)).toBeNull();
    expect(iconUrl('b', null)).toBeNull();
    expect(iconUrl('b', '')).toBeNull();
    expect(iconUrl('b', PLACEHOLDER_ICON)).toBeNull();
  });
});

describe('catalogueIconUrl', () => {
  it('is the icon url for a real stem', () => {
    expect(catalogueIconUrl('b', 'ability_hunter_swiftstrike')).toBe(
      '/data/b/icons/ability_hunter_swiftstrike.webp',
    );
  });

  it('throws on the placeholder or an empty stem', () => {
    expect(() => catalogueIconUrl('b', PLACEHOLDER_ICON)).toThrow(/not a real icon/);
    expect(() => catalogueIconUrl('b', '')).toThrow(/not a real icon/);
  });
});

describe('FAVICON', () => {
  it('is the flat oxblood seal, byte for byte the book set (web/scripts/brand-art.mjs copies it)', () => {
    expect(publicFile(FAVICON.svg).equals(publicFile(SEAL.flat))).toBe(true);
  });
});

describe('artCssVars', () => {
  it("draws the page's own band art from the given source, and the other art from its file", () => {
    expect(artCssVars('band', 'data:x')['--art-band-phone']).toBe("url('data:x')");
    expect(artCssVars('band', 'data:x')['--art-hero-phone']).toBe(`url('${HERO_ART.phone}')`);
    expect(artCssVars('hero', 'data:y')['--art-hero-phone']).toBe("url('data:y')");
    expect(artCssVars('hero', 'data:y')['--art-band-phone']).toBe(`url('${BAND_ART.phone}')`);
  });
});
