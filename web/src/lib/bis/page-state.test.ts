// web/src/lib/bis/page-state.test.ts
// Raid first: the spec page holds the one level 60 band, so an old leveling band hash opens nothing.
import { describe, expect, it } from 'vitest';
import { parseState, stateSearch, type BisStateContext } from './page-state';

const context: BisStateContext = {
  bands: [60],
  pathBand: 60,
  presetsFor: () => ['bare'],
  racesFor: (faction) => (faction === 'horde' ? ['orc'] : ['human']),
  simRaceFor: (faction) => (faction === 'horde' ? 'orc' : 'human'),
};

describe('an old leveling band hash', () => {
  it('opens the level 60 list on the spec page, with the query for the rest', () => {
    const state = parseState('?faction=horde', '#levels-40-49', context);
    expect(state.band).toBe(60);
    expect(state.faction).toBe('horde');
  });

  it('writes nothing into the query', () => {
    expect(stateSearch(parseState('', '#levels-30-39', context), context)).toBe('');
  });

  it('leaves the path band for any other hash', () => {
    expect(parseState('', '#leveling', context).band).toBe(60);
  });
});
