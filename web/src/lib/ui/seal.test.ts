// The oxblood LX seal's files (book spec 0 and 2.6): the flat trace at 24 px and below, the painted
// seal (176 px file) from 25 to 88 px, its 256 px file above.
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SEAL, sealFor } from './seal';

describe('sealFor', () => {
  it('is the flat seal at 24 px and below', () => {
    expect(sealFor(16)).toBe(SEAL.flat);
    expect(sealFor(24)).toBe(SEAL.flat);
    expect(SEAL.flat).toBe('/art/book/seal-flat.svg');
  });

  it('is the painted seal from 25 to 88 px', () => {
    for (const size of [25, 36, 88]) expect(sealFor(size)).toBe('/art/book/seal.webp');
  });

  it('is the 256 px painted seal above 88 px', () => {
    expect(sealFor(89)).toBe('/art/book/seal-256.webp');
    expect(sealFor(128)).toBe(SEAL.painted256);
  });

  it('names only files that ship', () => {
    for (const file of Object.values(SEAL)) {
      expect(existsSync(new URL(`../../../public${file}`, import.meta.url)), file).toBe(true);
    }
  });
});
