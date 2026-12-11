// web/src/lib/bis/seo-copy.test.ts
import { describe, expect, it } from 'vitest';
import { TITLE_MAX_LENGTH } from '../seo';
import { readSpecCatalog } from './load';
import { bisSeoCopy } from './seo-copy';

const fury = { fullName: 'Fury Warrior', preRaid: true };
const furyRaids = { ...fury, preRaid: false };

describe('bisSeoCopy', () => {
  it('puts the spec before the class, as players search, and never an em dash', () => {
    const all = [
      bisSeoCopy.specTitle(fury),
      bisSeoCopy.heading(fury),
      bisSeoCopy.specDescription(fury),
      bisSeoCopy.preRaidTitle(fury),
      bisSeoCopy.preRaidCrumb(fury),
    ];
    for (const text of all) {
      expect(text.startsWith('Fury Warrior')).toBe(true);
      expect(text).not.toContain('—');
    }
    expect(bisSeoCopy.specTitle(fury)).toBe('Fury Warrior BiS: Pre-Raid, Level 60, WoW Forever');
  });

  it('names level 60 only, never leveling', () => {
    for (const text of [bisSeoCopy.specTitle(fury), bisSeoCopy.specDescription(furyRaids)]) {
      expect(text).toContain('60');
      expect(text).not.toMatch(/[Ll]eveling/);
    }
  });

  it('says Pre-Raid only while the level 60 list holds no raid drop', () => {
    expect(bisSeoCopy.meta(fury)).toBe('Pre-raid best in slot · Level 60');
    expect(bisSeoCopy.meta(furyRaids)).toBe('Best in slot · Level 60');
    expect(bisSeoCopy.specTitle(furyRaids)).toBe('Fury Warrior BiS: Level 60, WoW Forever');
  });

  it('keeps every spec page and pre-raid page title within the search cut-off', () => {
    const titles = readSpecCatalog().flatMap((spec) =>
      [true, false].flatMap((preRaid) => {
        const subject = { fullName: spec.full_name, preRaid };
        return [bisSeoCopy.specTitle(subject), bisSeoCopy.preRaidTitle(subject)];
      }),
    );
    expect(titles.length).toBeGreaterThan(0);
    expect(titles.filter((title) => title.length > TITLE_MAX_LENGTH)).toEqual([]);
  });
});
