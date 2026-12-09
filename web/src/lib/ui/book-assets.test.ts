// The book's art files (design/specs/2026-12-08-book-redesign.md section 2.6): sizes, byte budgets
// and the means that let a slow tile change only the grain. Written by
// design/mocks/web/torn-nav/export_book.py.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import slotsJson from './paperdoll-slots.json';

const PUBLIC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../public');
const BOOK = path.join(PUBLIC, 'art/book');
const art = (rel: string): string => path.join(PUBLIC, 'art', rel);

async function size(file: string): Promise<[number, number]> {
  const meta = await sharp(file).metadata();
  return [meta.width ?? 0, meta.height ?? 0];
}

async function mean(file: string): Promise<number[]> {
  const { channels } = await sharp(file).removeAlpha().stats();
  return channels.slice(0, 3).map((c) => c.mean);
}

function rgb(hex: string): number[] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

describe('book textures', () => {
  it.each([
    ['paper.webp', 1024, 1024],
    ['desk.webp', 768, 768],
    ['panel.webp', 768, 768],
    ['leather.webp', 768, 768],
    ['fibre.webp', 512, 64],
    ['seal.webp', 176, 176],
    ['seal-256.webp', 256, 256],
  ])('%s is %i x %i', async (name, w, h) => {
    expect(await size(path.join(BOOK, name))).toEqual([w, h]);
  });

  it.each([
    ['paper.webp', '#ebe1cb'],
    ['desk.webp', '#342517'],
    ['panel.webp', '#2b1d13'],
    ['leather.webp', '#241a12'],
  ])('%s averages %s within 3 per channel', async (name, hex) => {
    const got = await mean(path.join(BOOK, name));
    rgb(hex).forEach((want, i) => expect(Math.abs(got[i] - want)).toBeLessThanOrEqual(3));
  });

  it('keeps the five first-view textures under 160,000 bytes', () => {
    const total = ['leather', 'paper', 'fibre', 'desk', 'seal']
      .map((n) => statSync(path.join(BOOK, `${n}.webp`)).size)
      .reduce((a, b) => a + b, 0);
    expect(total).toBeLessThan(160_000);
  });

  it('keeps the existing hero and cave art inside its budget', () => {
    for (const small of ['hero-1200.webp', 'cave-800.webp'])
      expect(statSync(art(small)).size).toBeLessThanOrEqual(60_000);
    for (const large of ['hero-2400.webp', 'cave-1600.webp'])
      expect(statSync(art(large)).size).toBeLessThanOrEqual(150_000);
  });
});

describe('book vectors', () => {
  it('draws one slot glyph per paperdoll slot', () => {
    const files = readdirSync(path.join(BOOK, 'slot-glyphs')).sort();
    expect(files).toEqual(
      Object.keys(slotsJson.slots)
        .map((s) => `${s}.svg`)
        .sort(),
    );
  });

  it('traces the flat seal as a vector', () => {
    const svg = readFileSync(path.join(BOOK, 'seal-flat.svg'), 'utf8');
    expect(svg).toMatch(/viewBox="/);
    expect(svg).not.toMatch(/<image/);
  });

  it('ships the two static tears', () => {
    for (const name of ['tear-v.svg', 'tear-h.svg'])
      expect(existsSync(path.join(BOOK, name))).toBe(true);
  });
});
