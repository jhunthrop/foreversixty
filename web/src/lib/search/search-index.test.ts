import { describe, expect, it } from 'vitest';
import { ITEM_USES_SHARDS, buildSearchIndex, encodeSearchIndex } from './search-index';

const cape = {
  id: 11623,
  name: 'Spritecaster Cape',
  icon: 'inv_misc_cape_20',
  quality: 3,
  slot: 'back',
  item_level: 52,
  required_level: 47,
};
const helm = {
  id: 16866,
  name: 'Helm of Wrath',
  icon: 'inv_helmet_71',
  quality: 4,
  slot: 'head',
  item_level: 76,
  required_level: 60,
};

describe('buildSearchIndex', () => {
  const index = buildSearchIndex({
    build: 'b1',
    classItems: [
      { classSlug: 'mage', items: [cape] },
      { classSlug: 'shaman', items: [cape, helm] },
      { classSlug: 'warrior', items: [helm] },
    ],
  });

  it('carries each item once with every class whose file lists it', () => {
    expect(index.items).toEqual([
      { ...cape, classes: ['mage', 'shaman'] },
      { ...helm, classes: ['shaman', 'warrior'] },
    ]);
  });

  it('index has no guides or talents keys (raid first)', () => {
    expect(Object.keys(index).sort()).toEqual(['build', 'item_uses_shards', 'items']);
  });

  it('publishes the shard count the item-uses files use', () => {
    expect(index.item_uses_shards).toBe(ITEM_USES_SHARDS);
  });
});

describe('encodeSearchIndex', () => {
  const index = buildSearchIndex({
    build: 'b1',
    classItems: [],
  });

  it('writes the index as JSON under the ceiling', () => {
    expect(JSON.parse(encodeSearchIndex(index))).toEqual(index);
  });

  it('fails the build over the gzipped ceiling', () => {
    expect(() => encodeSearchIndex(index, 10)).toThrow(/over the 10-byte ceiling/);
  });
});
