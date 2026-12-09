// The book's token values (design/specs/2026-12-08-book-redesign.md sections 2.1 to 2.4, retuned by
// the dark ledger, design/specs/2026-12-08-dark-ledger-components.md), read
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
  '--color-desk': '#16110d',
  '--desk-wash': 'rgb(12 8 5 / .86)',
  '--desk-tile-size': '384px',
  '--desk-lamp': 'radial-gradient(ellipse 70% 60% at 50% 0%, rgb(255 186 118 / .05), transparent 75%)',
  '--desk-falloff': 'radial-gradient(ellipse 130% 120% at 50% 20%, transparent 55%, rgb(0 0 0 / .45) 100%)',
  '--tear-gutter': '16px',
  '--color-paper': '#dcc9a6',
  '--color-on-paper-oxblood': '#7b2219',
  '--color-raised': '#241a12',
  '--panel-tile-size': '384px',
  '--panel-lit': 'radial-gradient(ellipse 46% 120px at 50% 0, rgb(255 196 130 / .075), transparent)',
  '--color-panel-edge': 'rgb(216 178 90 / .42)',
  '--color-panel-ink': '#050302',
  '--shadow-panel':
    'inset 0 0 0 1px rgb(150 108 58 / .5), inset 0 2px 0 rgb(255 226 180 / .08), inset 0 -2px 2px rgb(0 0 0 / .45), 0 1px 1px rgb(0 0 0 / .85), 0 6px 14px rgb(0 0 0 / .55)',
  '--radius-plate': '9px',
  '--radius-field': '3px',
  '--color-groove': 'rgb(0 0 0 / .55)',
  '--color-groove-hi': 'rgb(255 226 180 / .16)',
  '--color-line-soft': 'rgb(0 0 0 / .32)',
  '--color-row-even': 'rgb(255 226 180 / .03)',
  '--color-row-hover': 'rgb(255 226 180 / .035)',
  '--color-hover': '#38291d',
  '--color-pressed': '#1f150e',
  '--color-bg': '#110a05',
  '--color-text': '#f2e6cf',
  '--color-muted': '#bdae96',
  '--color-muted-card': '#bdae96',
  '--color-muted-ground': '#bdae96',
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
  '--color-you-tint': 'rgb(110 24 16 / .25)',
  '--shadow-you-bar': 'inset 3px 0 0 #9e2a1e, inset 4px 0 0 rgb(224 83 60 / .7)',
  '--shadow-selected-bar': 'inset 3px 0 0 #d8b25a',
  '--color-selected-tint': 'rgb(216 178 90 / .06)',
  '--shadow-selected-underline': 'inset 0 -2px 0 #d8b25a',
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
  '--chrome-shade': 'drop-shadow(4px 4px 6px rgb(11 6 3 / .75))',
  '--color-chrome': '#241a12',
  '--color-chrome-rim': '#6b5643',
  '--color-chrome-ink': '#f2e6cf',
  '--color-chrome-muted': '#bdae96',
  '--color-chrome-faint': '#9a876f',
  '--color-chrome-icon': '#c9a066',
  '--color-chrome-field': '#120c08',
  '--color-chrome-field-edge': '#5c4429',
  '--color-paper-ink': '#1f140a',
  '--color-paper-muted': '#5a4630',
  '--color-row-rule': 'rgb(216 178 90 / .14)',
  '--color-row-lift': 'rgb(255 226 180 / .035)',
  '--color-row-raised': '#2f2117',
  '--rule-gilt': 'rgb(216 178 90 / .32)',
  '--metal-gold': '#9e702e',
  '--metal-silver': '#766553',
  '--metal-bronze': '#50351f',
  '--metal-umber': '#3b2e25',
  '--enamel-top': '#b32d20',
  '--enamel-bottom': '#932217',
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
  '--paper-shade',
  '--paper-glow',
  '--color-paper-fringe',
  '--color-ink',
  '--color-ink-muted',
  '--color-ink-rule',
  '--color-ink-hover',
  '--color-ink-field',
  '--color-ink-field-edge',
  '--shadow-ink-field',
  '--color-row-rule-hi',
  '--color-fleuron',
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
