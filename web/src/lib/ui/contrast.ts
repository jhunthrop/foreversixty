// WCAG 2.x contrast for the book's contrast tables (design/specs/2026-12-08-book-redesign.md
// sections 2.4, 3.12 and 12): the acceptance sheet renders them and contrast.test.ts holds them.

type Rgb = readonly [number, number, number];

const HEX = /^#([0-9a-f]{6})$/i;
const RGB_ALPHA = /^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)\s*\)$/;

function parseHex(hex: string): Rgb {
  const m = HEX.exec(hex.trim());
  if (!m) throw new Error(`contrast: expected #rrggbb, got ${hex}`);
  const n = Number.parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(rgb: Rgb): string {
  return `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
}

function channel(byte: number): number {
  const s = byte / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance([r, g, b]: Rgb): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** The WCAG 2.x contrast ratio of two opaque `#rrggbb` colours, 1 to 21. */
export function contrastRatio(fg: string, bg: string): number {
  const [a, b] = [luminance(parseHex(fg)), luminance(parseHex(bg))];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** `over` (`rgb(r g b / a)`) laid on the opaque `under` (`#rrggbb`), as `#rrggbb`. */
export function composite(over: string, under: string): string {
  const m = RGB_ALPHA.exec(over.trim());
  if (!m) throw new Error(`contrast: expected rgb(r g b / a), got ${over}`);
  const alpha = Number(m[4]);
  const top: Rgb = [Number(m[1]), Number(m[2]), Number(m[3])];
  const base = parseHex(under);
  const mix = (i: 0 | 1 | 2): number => top[i] * alpha + base[i] * (1 - alpha);
  return toHex([mix(0), mix(1), mix(2)]);
}
