// web/src/lib/bis/page-server.test.ts
import { describe, expect, it } from 'vitest';
import { SPEC_BY_KEY, type SpecStyle } from '../sim/specs';
import { publishedStyles, withStyleSlices } from './page-server';
import type { BisPageData } from './page-model';
import type { BisServerPage } from './page-data';

const MELEE: SpecStyle = {
  id: 'melee',
  label: 'Melee',
  default: true,
  fromLevel: 1,
  logChecked: true,
  enabled: true,
};
const WEAVE: SpecStyle = {
  id: 'weave',
  label: 'Weave',
  default: false,
  fromLevel: 60,
  logChecked: false,
  enabled: true,
};

function page(bands: number[]): BisPageData {
  return { spec: 'hunter-survival', build: 'b', bands, models: {}, items: {} };
}

function served(bands: number[]): BisServerPage {
  return { data: page(bands), tooltips: {} };
}

describe('publishedStyles (the gate)', () => {
  it('builds no page for a style while its flag is off', () => {
    expect(publishedStyles([MELEE, { ...WEAVE, enabled: false }], () => served([60]))).toEqual({});
  });

  it('builds a page for an enabled style that has bands', () => {
    expect(Object.keys(publishedStyles([MELEE, WEAVE], () => served([60])))).toEqual(['weave']);
  });

  it('builds none for an enabled style with no band yet, and never for the default', () => {
    expect(publishedStyles([MELEE, WEAVE], () => null)).toEqual({});
    expect(publishedStyles([MELEE, WEAVE], () => served([]))).toEqual({});
  });

  it('is empty for live hunter-survival today: Weave ships disabled', () => {
    expect(publishedStyles(SPEC_BY_KEY['hunter-survival']?.styles, () => served([60]))).toEqual({});
  });
});

describe('withStyleSlices', () => {
  it('carries each style slice that has the page band, nothing else', () => {
    const base = page([20, 60]);
    const weave = page([60]);
    expect(withStyleSlices(base, { weave }, 60, (data) => data).styles).toEqual({ weave });
    expect(withStyleSlices(base, { weave }, 20, (data) => data).styles).toBeUndefined();
    expect(withStyleSlices(base, {}, 60, (data) => data)).toBe(base);
  });
});
