// web/src/lib/spec-crest.test.ts
// The spec crests (book redesign plan D1): one HD ringed crest per spec in lib/sim/specs.ts, made by
// tools/art/spec_icons.py from the client's own spec icon. Pins that every spec has its file, that
// each file is the 128 px round crest, and that two specs share a picture only where the client draws
// both with one icon (Arms Warrior and Assassination Rogue: both trees' TalentTab icon is
// ability_rogue_eviscerate, kept as the game shows it).
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { SPECS } from './sim/specs';
import { SPEC_CREST_PX, specCrestSrc } from './spec-crest';
import { isClassSlug, type ClassSlug } from './ui/primitives';

const publicDir = fileURLToPath(new URL('../../public', import.meta.url));
/** The most a corner pixel's alpha may be: gen-addon-icons.mjs's round-crest check. */
const CORNER_ALPHA_MAX = 8;
/** Mean per-channel difference two different pictures clear by far; two encodes of one do not. */
const DISTINCT_MEAN_DIFF = 6;

interface Raster {
  readonly width: number;
  readonly height: number;
  readonly data: Buffer;
}

function classOf(slug: string): ClassSlug {
  if (!isClassSlug(slug)) throw new Error(`specs.ts names an unknown class: ${slug}`);
  return slug;
}

function filePath(cls: string, spec: string): string {
  return `${publicDir}${specCrestSrc(classOf(cls), spec)}`;
}

async function raster(cls: string, spec: string): Promise<Raster> {
  const { data, info } = await sharp(filePath(cls, spec))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { width: info.width, height: info.height, data };
}

function meanDiff(a: Raster, b: Raster): number {
  let sum = 0;
  for (let i = 0; i < a.data.length; i += 1) sum += Math.abs(a.data[i] - b.data[i]);
  return sum / a.data.length;
}

function cornerAlphas({ width, height, data }: Raster): number[] {
  const at = (x: number, y: number): number => data[(y * width + x) * 4 + 3];
  return [at(0, 0), at(width - 1, 0), at(0, height - 1), at(width - 1, height - 1)];
}

function specsOf(cls: string): string[] {
  return SPECS.filter((s) => s.class_slug === cls).map((s) => s.spec_slug);
}

describe('specCrestSrc', () => {
  it('builds the HD spec crest path from the class and the spec slug', () => {
    expect(specCrestSrc('warrior', 'fury')).toBe('/icons/hd/specs/warrior-fury.webp');
    expect(specCrestSrc('druid', 'feral-bear')).toBe('/icons/hd/specs/druid-feral-bear.webp');
  });

  it('refuses a spec that is not a slug', () => {
    expect(() => specCrestSrc('warrior', 'Fury')).toThrow(/spec slug/);
    expect(() => specCrestSrc('warrior', '../fury')).toThrow(/spec slug/);
    expect(() => specCrestSrc('warrior', '')).toThrow(/spec slug/);
  });
});

describe('the shipped spec crests', () => {
  it('ships a file for every spec in lib/sim/specs.ts', () => {
    const missing = SPECS.filter((s) => !existsSync(filePath(s.class_slug, s.spec_slug))).map((s) => s.spec);
    expect(missing).toEqual([]);
  });

  it('draws each as the 128 px round crest with transparent corners', async () => {
    for (const s of SPECS) {
      const image = await raster(s.class_slug, s.spec_slug);
      expect([s.spec, image.width, image.height]).toEqual([s.spec, SPEC_CREST_PX, SPEC_CREST_PX]);
      for (const alpha of cornerAlphas(image))
        expect([s.spec, alpha <= CORNER_ALPHA_MAX]).toEqual([s.spec, true]);
    }
  });

  it('gives Arms and Fury different crests', async () => {
    const diff = meanDiff(await raster('warrior', 'arms'), await raster('warrior', 'fury'));
    expect(diff).toBeGreaterThan(DISTINCT_MEAN_DIFF);
  });

  it.each(['hunter', 'rogue'])('gives the three %s specs pairwise different crests', async (cls) => {
    const specs = specsOf(cls);
    expect(specs).toHaveLength(3);
    const images = await Promise.all(specs.map((spec) => raster(cls, spec)));
    for (let i = 0; i < images.length; i += 1) {
      for (let j = i + 1; j < images.length; j += 1) {
        expect([specs[i], specs[j], meanDiff(images[i], images[j]) > DISTINCT_MEAN_DIFF]).toEqual([
          specs[i],
          specs[j],
          true,
        ]);
      }
    }
  });

  it('shares a crest between two specs only where the client draws both with one icon', () => {
    for (let i = 0; i < SPECS.length; i += 1) {
      for (let j = i + 1; j < SPECS.length; j += 1) {
        const [a, b] = [SPECS[i], SPECS[j]];
        const same = readFileSync(filePath(a.class_slug, a.spec_slug)).equals(
          readFileSync(filePath(b.class_slug, b.spec_slug)),
        );
        expect([a.spec, b.spec, same]).toEqual([a.spec, b.spec, a.icon === b.icon]);
      }
    }
  });
});
