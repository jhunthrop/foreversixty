import { describe, expect, it, vi } from 'vitest';
import type { Me, MeCharacter } from '../account/me-types';
import { characterPath, characterStyleInputs, selectedCharacter } from './character-style';

const HUNTER = {
  key: 'us/forever/Arrow',
  region: 'us',
  ruleset: 'forever',
  name: 'Arrow',
  class: 'hunter',
  build: {
    source: 'addon',
    captured_at: '2026-12-07T00:00:00Z',
    talents: { trees: [], points: [0, 20, 31] },
  },
  playstyle: 'weave',
  playstyle_source: 'saved',
} as unknown as MeCharacter;
const ME = { characters: [HUNTER] } as unknown as Me;

describe('selectedCharacter', () => {
  it('is the signed-in account’s character the header pointer names', () => {
    expect(selectedCharacter(ME, { source: 'armory', ref: 'us/forever/Arrow' })).toBe(HUNTER);
    expect(selectedCharacter(ME, { source: 'code', ref: 'us/forever/Arrow' })).toBeUndefined();
    expect(selectedCharacter(null, { source: 'armory', ref: 'us/forever/Arrow' })).toBeUndefined();
  });
});

describe('characterStyleInputs', () => {
  it('reads only a saved choice as the saved step, and the talent points for the inference', () => {
    expect(characterStyleInputs(HUNTER)).toEqual({ saved: 'weave', points: [0, 20, 31] });
    expect(characterStyleInputs({ ...HUNTER, playstyle_source: 'inferred' } as MeCharacter)).toEqual({
      saved: null,
      points: [0, 20, 31],
    });
    expect(characterStyleInputs(undefined)).toEqual({ saved: null });
  });
});

describe('characterPath', () => {
  it('is the PATCH path the API takes', () => {
    expect(characterPath(HUNTER)).toBe('/v1/characters/us/forever/Arrow');
    expect(characterPath({ ...HUNTER, name: 'Ña ña' } as MeCharacter)).toBe(
      '/v1/characters/us/forever/%C3%91a%20%C3%B1a',
    );
  });
});

describe('saveCharacterStyle', () => {
  it('PATCHes { playstyle } and never throws on a refusal', async () => {
    const request = vi.fn().mockRejectedValue(new Error('422'));
    const { saveCharacterStyle } = await import('./character-style');
    await expect(saveCharacterStyle(HUNTER, 'weave', request)).resolves.toBe(false);
    expect(request).toHaveBeenCalledWith('/v1/characters/us/forever/Arrow', expect.anything(), {
      method: 'PATCH',
      body: { playstyle: 'weave' },
    });
  });
});
