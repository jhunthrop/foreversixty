import { describe, expect, it } from 'vitest';
import { META_DESCRIPTION_MAX, factSchema, guideSchema } from './content.config';

const valid = {
  title: 'Hall of Thanes',
  updated: new Date('2026-09-12'),
  confidence: 'single-source',
  sources: [{ label: 'Blizzard panel recap', url: 'https://news.blizzard.com/x', kind: 'blizzard' }],
};

describe('factSchema', () => {
  it('accepts a complete entry', () => {
    expect(factSchema.safeParse(valid).success).toBe(true);
  });
  it('rejects a missing updated date', () => {
    const { updated, ...rest } = valid;
    expect(factSchema.safeParse(rest).success).toBe(false);
  });
  it('rejects an empty sources list', () => {
    expect(factSchema.safeParse({ ...valid, sources: [] }).success).toBe(false);
  });
  it('rejects an unknown source kind', () => {
    expect(
      factSchema.safeParse({ ...valid, sources: [{ ...valid.sources[0], kind: 'rumor' }] }).success,
    ).toBe(false);
  });
});

describe('guideSchema', () => {
  const guide = { ...valid, classSlug: 'mage' };
  const withDescription = (length: number): boolean =>
    guideSchema.safeParse({ ...guide, description: 'x'.repeat(length) }).success;

  it('takes a description that fits a search snippet', () => {
    expect(withDescription(META_DESCRIPTION_MAX)).toBe(true);
  });
  it('rejects a description a search result would cut off', () => {
    expect(withDescription(META_DESCRIPTION_MAX + 1)).toBe(false);
  });
});

describe('guideSchema styles (survival playstyles spec 9.2)', () => {
  const survival = { ...valid, classSlug: 'hunter', spec: 'survival' };
  const weave = { build: 'FS1:1.60.1.71309:hunter:night-elf::', buildWhy: 'Weave', statPriority: ['Hit'] };

  it('takes a style the spec names', () => {
    expect(guideSchema.safeParse({ ...survival, styles: { weave } }).success).toBe(true);
  });
  it('refuses a style id the spec does not name', () => {
    expect(guideSchema.safeParse({ ...survival, styles: { ranged: weave } }).success).toBe(false);
  });
  it('refuses the default style: build and raidBuild already describe it', () => {
    expect(guideSchema.safeParse({ ...survival, styles: { melee: weave } }).success).toBe(false);
  });
  it('refuses styles on a spec without styles', () => {
    expect(
      guideSchema.safeParse({ ...valid, classSlug: 'warrior', spec: 'fury', styles: { weave } }).success,
    ).toBe(false);
  });
  it('refuses a buildWhy longer than buildWhy allows', () => {
    const long = { ...weave, buildWhy: 'x'.repeat(65) };
    expect(guideSchema.safeParse({ ...survival, styles: { weave: long } }).success).toBe(false);
  });
});
