// web/src/lib/home/upgrades-loader.test.ts
import { describe, expect, it } from 'vitest';
import protectionJson from '../../data/fixtures/bis/warrior-protection.json';
import type { MeCharacter } from '../account/api';
import type { BisFile } from '../bis/types';
import { loadBisContextFor, upgradesCacheKey } from './upgrades-loader';

type Subject = Pick<MeCharacter, 'key' | 'level' | 'faction' | 'build'>;
const EXPORT = { source: 'addon' as const, captured_at: '2026-10-04T00:00:00Z' };
const BASE: Subject = {
  key: 'us/pvp/thoradin',
  level: 60,
  faction: 'alliance',
  build: { ...EXPORT, gear: { head: 1, chest: 2 } },
};

describe('upgradesCacheKey', () => {
  it('names the build, the character, their band inputs and the exact worn set', () => {
    expect(upgradesCacheKey(BASE, 'b1')).toBe('fs.upgrades:b1:us/pvp/thoradin:60:alliance:chest=2,head=1');
  });

  it('changes when a worn item, the level or the faction changes', () => {
    const same = upgradesCacheKey(BASE, 'b1');
    expect(upgradesCacheKey({ ...BASE, build: { ...EXPORT, gear: { head: 1, chest: 3 } } }, 'b1')).not.toBe(
      same,
    );
    expect(upgradesCacheKey({ ...BASE, level: 59 }, 'b1')).not.toBe(same);
    expect(upgradesCacheKey({ ...BASE, faction: 'horde' }, 'b1')).not.toBe(same);
  });

  it('is stable across gear key order and tolerates a character with no export yet', () => {
    const reordered: Subject = { ...BASE, build: { ...EXPORT, gear: { chest: 2, head: 1 } } };
    expect(upgradesCacheKey(reordered, 'b1')).toBe(upgradesCacheKey(BASE, 'b1'));
    expect(upgradesCacheKey({ key: 'k' }, 'b1')).toBe('fs.upgrades:b1:k:::');
  });
});

describe('loadBisContextFor: upgrades are for level 60 only (raid first, ruling 6)', () => {
  const raid = protectionJson as unknown as BisFile;
  // The fixture as a file that also ranked a 40 band, so a level 45 character has a band to
  // match and only the level gate can turn it away.
  const withBand40: BisFile = {
    ...raid,
    bands: [...raid.bands, ...raid.bands.map((band) => ({ ...band, band: 40 }))],
  };
  const fetchFile = async (): Promise<BisFile | null> => withBand40;
  const warrior = { class: 'Warrior', spec: 'Protection', faction: 'alliance' as const };

  it('level 45 gets no upgrades', async () => {
    expect(await loadBisContextFor({ ...warrior, level: 45 }, fetchFile)).toBeNull();
  });

  it('level 60 with spec gets upgrades', async () => {
    const ctx = await loadBisContextFor({ ...warrior, level: 60 }, fetchFile);
    expect(ctx?.specKey).toBe('warrior-protection');
    expect(ctx?.band.band).toBe(60);
  });

  it('level 60 with no spec gets none: no leveling spec stands in', async () => {
    expect(
      await loadBisContextFor({ class: 'Warrior', faction: 'alliance', level: 60 }, fetchFile),
    ).toBeNull();
  });
});
