import { describe, expect, it } from 'vitest';
import { readGuestStyle, storeGuestStyle, urlStyle } from './choice';

function memory(): Pick<Storage, 'getItem' | 'setItem'> & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

describe('the guest choice', () => {
  it('stores and reads the style per spec under fs.style.<spec>', () => {
    const storage = memory();
    storeGuestStyle('hunter-survival', 'weave', storage);
    expect(storage.data.get('fs.style.hunter-survival')).toBe('weave');
    expect(readGuestStyle('hunter-survival', storage)).toBe('weave');
    expect(readGuestStyle('hunter-marksmanship', storage)).toBeNull();
  });

  it('stores the default too, so a weaver who goes back stays on melee', () => {
    const storage = memory();
    storeGuestStyle('hunter-survival', 'melee', storage);
    expect(readGuestStyle('hunter-survival', storage)).toBe('melee');
  });

  it('never throws without storage', () => {
    expect(readGuestStyle('hunter-survival', undefined)).toBeNull();
    expect(() => storeGuestStyle('hunter-survival', 'weave', undefined)).not.toThrow();
  });
});

describe('urlStyle', () => {
  it('reads ?style= and nothing else', () => {
    expect(urlStyle('?style=weave&band=60')).toBe('weave');
    expect(urlStyle('?band=60')).toBeNull();
  });
});
