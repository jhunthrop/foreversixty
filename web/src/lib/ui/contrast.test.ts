// The book's contrast floors (design/specs/2026-12-08-book-redesign.md sections 2.4, 3.12, 12),
// measured with WCAG 2.x relative luminance. The class and series colours are read from
// tokens.css so the floors cannot drift from the tokens they guard.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { composite, contrastRatio } from './contrast';

const TOKENS = readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), '../../styles/tokens.css'),
  'utf8',
);
const PANEL = '#2b1d13';
const AA = 4.5;

function hexTokens(pattern: RegExp): [string, string][] {
  return [...TOKENS.matchAll(pattern)].map((m) => [m[1], m[2].toLowerCase()]);
}

describe('contrastRatio', () => {
  it.each([
    ['#efe9e0', PANEL, 13.51],
    ['#cfc5b6', PANEL, 9.56],
    ['#ffec71', PANEL, 13.58],
    ['#d8b25a', PANEL, 8.1],
    ['#f7eedb', '#9e2a1e', 6.49],
    ['#24180e', '#ebe1cb', 13.34],
    ['#5e4a36', '#ebe1cb', 6.44],
    ['#7b2219', '#ebe1cb', 7.75],
    ['#ffffff', '#9e2a1e', 7.49],
    ['#fbf3e2', '#9e2a1e', 6.78],
    ['#e0533c', PANEL, 4.25],
    ['#9e2a1e', PANEL, 2.18],
    ['#3f8fe0', PANEL, 4.83],
    ['#8788ee', PANEL, 5.27],
    ['#3d94f0', PANEL, 5.2],
    ['#b866f5', PANEL, 4.86],
    ['#8c8c8c', PANEL, 4.85],
  ])('%s on %s is %s:1', (fg, bg, ratio) => {
    expect(contrastRatio(fg, bg)).toBeCloseTo(ratio, 1);
  });

  it('is symmetric and 1 for equal colours', () => {
    expect(contrastRatio('#2b1d13', '#ebe1cb')).toBeCloseTo(contrastRatio('#ebe1cb', '#2b1d13'), 6);
    expect(contrastRatio('#123456', '#123456')).toBe(1);
  });

  it('rejects a colour it cannot read', () => {
    expect(() => contrastRatio('red', PANEL)).toThrow(/#rrggbb/);
  });
});

describe('composite', () => {
  it('lays an alpha colour over an opaque one', () => {
    expect(composite('rgb(255 226 180 / .06)', PANEL)).toBe('#38291d');
    expect(composite('rgb(0 0 0 / 0)', PANEL)).toBe(PANEL);
    expect(composite('rgb(255 255 255 / 1)', PANEL)).toBe('#ffffff');
  });

  it('rejects anything but rgb(r g b / a)', () => {
    expect(() => composite('#ffffff', PANEL)).toThrow(/rgb\(r g b \/ a\)/);
  });
});

describe('the book holds 4.5:1', () => {
  const classes = hexTokens(/--color-class-([a-z]+):\s*(#[0-9a-f]{6})/gi).filter(([name]) => name !== 'monk');
  const hovered = composite('rgb(255 226 180 / .025)', PANEL);
  const own = composite('rgb(216 140 90 / .035)', PANEL);

  it('reads the nine class colours', () => {
    expect(classes.map(([name]) => name)).toHaveLength(9);
  });

  it('every class colour holds 4.5 on a hovered row and the own row', () => {
    for (const [name, hex] of classes) {
      expect(contrastRatio(hex, hovered), `${name} hovered`).toBeGreaterThanOrEqual(AA);
      expect(contrastRatio(hex, own), `${name} own row`).toBeGreaterThanOrEqual(AA);
    }
  });

  it('every chart series holds 4.5 on the pad (spec 3.12)', () => {
    const series = [
      ...classes,
      ...hexTokens(/--color-(kill|wipe|death|gain|warn|alliance|horde):\s*(#[0-9a-f]{6})/gi),
      ...hexTokens(/--color-(parse-(?:grey-text|green|orange|pink|gold)):\s*(#[0-9a-f]{6})/gi),
      ...hexTokens(/--color-(rarity-(?:rare|epic)-text):\s*(#[0-9a-f]{6})/gi),
      ...hexTokens(/--color-(school-[a-z]+):\s*(#[0-9a-f]{6})/gi),
    ];
    expect(series.length).toBeGreaterThanOrEqual(9 + 7 + 5 + 2 + 7);
    for (const [name, hex] of series) {
      expect(contrastRatio(hex, PANEL), name).toBeGreaterThanOrEqual(AA);
    }
  });
});
