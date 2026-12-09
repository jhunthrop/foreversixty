// The book's token values (design/specs/2026-12-08-book-redesign.md sections 2.1 to 2.4), read
// from the generated tokens.css. Colours compare as rgba numbers so `#rrggbb`, `rgba(r, g, b, a)`
// and `rgb(r g b / a)` spellings of the same value are equal; other values compare with their
// whitespace collapsed.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const CSS = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'tokens.css'), 'utf8');

function prop(name: string): string | undefined {
  const m = new RegExp(`^\\s*${name}:\\s*([^;]+);`, 'm').exec(CSS);
  return m?.[1].trim();
}

/** A colour as [r, g, b, a], or the collapsed string when it is not one colour. */
function normal(value: string): string {
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (hex) {
    const n = Number.parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1].join(',');
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[,/]\s*([\d.]+))?\s*\)$/.exec(value);
  if (rgb) return [rgb[1], rgb[2], rgb[3], Number(rgb[4] ?? 1)].join(',');
  return value.replace(/\s+/g, ' ');
}

const EXPECTED: Record<string, string> = {
  '--color-desk': '#1a120c',
  '--desk-wash': 'rgb(10 6 4 / .8)',
  '--desk-tile-size': '384px',
  '--desk-lamp':
    'radial-gradient(ellipse 70% 80% at 24% 0%, rgb(255 186 118 / .15), rgb(255 170 100 / .06) 45%, transparent 80%)',
  '--desk-falloff': 'radial-gradient(ellipse 130% 120% at 35% 20%, transparent 50%, rgb(0 0 0 / .55) 100%)',
  '--paper-shade': 'drop-shadow(2px 3px 11px rgb(8 4 2 / .6))',
  '--paper-glow': 'drop-shadow(0 0 44px rgb(230 192 138 / .14))',
  '--tear-gutter': '16px',
  '--color-paper': '#ebe1cb',
  '--color-paper-fringe': '#f7f1e3',
  '--color-ink': '#24180e',
  '--color-ink-muted': '#5e4a36',
  '--color-ink-rule': 'rgb(70 48 26 / .24)',
  '--color-ink-hover': 'rgb(90 60 25 / .08)',
  '--color-ink-field': 'rgb(90 60 25 / .07)',
  '--color-ink-field-edge': 'rgb(70 48 26 / .38)',
  '--shadow-ink-field': 'inset 0 1px 2px rgb(60 40 20 / .28)',
  '--color-on-paper-oxblood': '#7b2219',
  '--color-raised': '#2b1d13',
  '--panel-tile-size': '384px',
  '--panel-lit': 'linear-gradient(rgb(255 226 184 / .1), transparent 44px)',
  '--color-panel-edge': 'rgb(216 178 90 / .42)',
  '--color-panel-ink': '#050302',
  '--shadow-panel':
    'inset 0 0 0 1px rgb(216 178 90 / .42), inset 0 2px 0 rgb(255 230 190 / .1), inset 0 -2px 3px rgb(0 0 0 / .4), 0 1px 1px rgb(0 0 0 / .85), 0 4px 7px rgb(0 0 0 / .6), 0 12px 22px rgb(0 0 0 / .5)',
  '--radius-plate': '9px',
  '--radius-field': '3px',
  '--color-groove': 'rgb(0 0 0 / .55)',
  '--color-groove-hi': 'rgb(255 226 180 / .16)',
  '--color-line-soft': 'rgb(0 0 0 / .32)',
  '--color-row-rule-hi': 'rgb(255 226 180 / .045)',
  '--color-row-even': 'rgb(255 226 180 / .022)',
  '--color-row-hover': 'rgb(255 226 180 / .025)',
  '--color-hover': '#38291d',
  '--color-pressed': '#1f150e',
  '--color-bg': '#110a05',
  '--color-text': '#efe9e0',
  '--color-muted': '#cfc5b6',
  '--color-muted-card': '#cfc5b6',
  '--color-muted-ground': '#cfc5b6',
  '--color-label': '#d0c5b4',
  '--color-gap': '#d8cebf',
  '--color-figure': '#fffaf0',
  '--color-gilt': '#d8b25a',
  '--color-primary': '#9e2a1e',
  '--color-primary-edge': '#5e1710',
  '--color-primary-text': '#f7eedb',
  '--color-primary-hover': '#b0321f',
  '--color-primary-pressed': '#7c2017',
  '--color-secondary': 'rgb(0 0 0 / .18)',
  '--color-secondary-edge': 'rgb(216 178 90 / .55)',
  '--color-secondary-hover': 'rgb(255 226 180 / .06)',
  '--color-here': '#e0533c',
  '--color-you-edge': '#9e2a1e',
  '--color-you-tint': 'rgb(216 140 90 / .035)',
  '--shadow-selected-bar': 'inset 3px 0 0 #9e2a1e, inset 4px 0 0 rgb(224 83 60 / .7)',
  '--shadow-selected-underline': 'inset 0 -3px 0 #e0533c',
  '--color-tier-s': '#d8b25a',
  '--color-tier-a': '#c4c8cc',
  '--color-tier-b': '#c38b55',
  '--color-tier-c': '#9a948c',
  '--color-trough': '#110a05',
  '--shadow-trough': 'inset 0 1px 2px rgb(0 0 0 / .85), 0 1px 0 rgb(255 226 180 / .16)',
  '--color-focus': '#ffec71',
  '--color-focus-ink': '#24180e',
  '--color-foot': '#1a120c',
  '--color-ribbon': '#9e2a1e',
  '--color-ribbon-text': '#fbf3e2',
  '--color-disabled-text': '#8f8577',
  '--color-scrim': 'rgb(10 6 4 / .72)',
  '--color-scrim-drawer': 'rgb(10 6 4 / .5)',
  '--shadow-sticky-col': '6px 0 8px -4px rgb(0 0 0 / .55)',
  '--color-gold': '#ffec71',
  '--color-gold-hover': '#f7b90a',
  '--color-class-shaman': '#3f8fe0',
  '--measure-reading': '70ch',
};

const RETIRED_WEB = [
  '--color-band',
  '--color-nav-bar',
  '--color-navy',
  '--color-night',
  '--color-veil-band',
  '--color-veil-night',
  '--color-veil-cave',
  '--color-teal',
  '--color-teal-edge',
  '--color-blue',
  '--color-blue-edge',
  '--color-rule',
  '--color-rule-warm',
  '--color-frame-line',
  '--color-ground',
  '--color-accent',
  '--color-selected',
  '--color-selected-mark',
  '--color-nav',
];

describe('book tokens', () => {
  it.each(Object.entries(EXPECTED))('%s is %s', (name, value) => {
    const actual = prop(name);
    expect(actual, `${name} missing from tokens.css`).toBeDefined();
    expect(normal(actual ?? '')).toBe(normal(value));
  });

  it.each(RETIRED_WEB)('the web no longer defines %s', (name) => {
    expect(CSS).not.toMatch(new RegExp(`${name}:`));
  });
});
