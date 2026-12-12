// web/src/lib/report/night-rail.test.ts
import { describe, expect, it } from 'vitest';
import type { NightPlayer } from './night';
import { nightDeaths, nightPrep, wipeKillers } from './night-rail';
import { LAST_HIT_UNLOGGED, type BossHistory, type FirstDeath, type PullRow } from './pulls';
import type { CombatantRow, FightEntry, GearItem } from './types';

const piece = (ID: number, enchant = 0): GearItem => ({
  ID,
  ItemLevel: 60,
  Enchants: enchant === 0 ? null : [enchant, 0, 0],
  BonusIDs: null,
  Gems: null,
});
/** The log's 19 slots, all enchanted unless overridden. */
const sheet = (overrides: Partial<Record<number, GearItem>> = {}): GearItem[] =>
  Array.from({ length: 19 }, (_, index) => overrides[index] ?? piece(1000 + index, 1));

const combatant = (guid: string, missing: string[] | null, gear: GearItem[] = sheet()): CombatantRow =>
  ({
    guid,
    name: `${guid}-Realm`,
    item_level: 60,
    gear,
    talents: [],
    raid_buffs: [],
    missing_buffs: [],
    ...(missing === null ? {} : { prep: { known: true, present: {}, missing } }),
  }) as CombatantRow;

const fight = (index: number, kind = 'encounter'): FightEntry =>
  ({ index, kind, name: 'Boss', kill: false, in_progress: false, duration_ms: 60_000 }) as FightEntry;

describe('nightPrep', () => {
  const prep = nightPrep(
    [fight(1), fight(2), fight(3, 'trash')],
    new Map([
      [
        1,
        {
          combatants: [
            combatant('Ann', ['flask', 'world_buffs'], sheet({ 0: piece(1) })),
            combatant('Bo', ['world_buffs']),
            combatant('Cy', null, []),
          ],
        },
      ],
      [2, { combatants: [combatant('Ann', ['flask']), combatant('Bo', ['flask'])] }],
      [3, { combatants: [combatant('Dee', ['flask'])] }],
    ]),
  );

  it('counts the boss pulls each player started with no flask, the most first, with the first to open', () => {
    expect(
      prep.noFlask.map((player) => [player.name, player.noFlask, player.checked, player.firstNoFlask]),
    ).toEqual([
      ['Ann', 2, 2, 1],
      ['Bo', 1, 2, 2],
    ]);
  });

  it('reads unenchanted slots off the last sheet, and never lists a player with no sheet or a trash pull', () => {
    expect(prep.checked).toBe(2);
    expect(prep.unenchanted).toEqual([]);
    const early = nightPrep(
      [fight(1)],
      new Map([[1, { combatants: [combatant('Ann', [], sheet({ 0: piece(1) }))] }]]),
    );
    expect(early.unenchanted.map((player) => [player.name, player.unenchanted])).toEqual([['Ann', ['Head']]]);
  });
});

describe('nightDeaths', () => {
  it('lists the players who died, the most deaths first, with the pulls they died in', () => {
    const player = (name: string, deaths: number[]): NightPlayer =>
      ({
        guid: name,
        name: `${name}-Realm`,
        class: 'Mage',
        fights: deaths.length,
        deaths: deaths.reduce((sum, count) => sum + count, 0),
        by_fight: deaths.map((count, index) => ({ index, deaths: count })),
      }) as NightPlayer;
    expect(nightDeaths([player('Ann', [0, 0]), player('Bo', [1, 0, 1]), player('Cy', [2, 1, 1])])).toEqual([
      { guid: 'Cy', name: 'Cy', class: 'Mage', deaths: 4, diedIn: 3, pulls: 3 },
      { guid: 'Bo', name: 'Bo', class: 'Mage', deaths: 2, diedIn: 2, pulls: 3 },
    ]);
  });
});

describe('wipeKillers', () => {
  const first = (spell: string, source: string): FirstDeath => ({
    name: 'Ann',
    guid: 'P-1',
    at_ms: 1000,
    spellId: 7,
    spell,
    source,
  });
  const row = (index: number, result: PullRow['result'], firstDeath: PullRow['firstDeath']): PullRow => ({
    index,
    pull: index,
    result,
    bossPct: 50,
    duration_ms: 60_000,
    deaths: 20,
    firstDeath,
  });
  const history = (name: string, pulls: PullRow[]): BossHistory => ({
    name,
    kills: 0,
    wipes: pulls.length,
    resets: 0,
    best: undefined,
    bestWipePct: undefined,
    pulls,
  });

  it('groups wipes by what killed the first player, the most wipes first; kills, resets and unloaded pulls left out', () => {
    const killers = wipeKillers([
      history('Council of Thorns', [
        row(1, 'wipe', first('Moonfire', 'Lady Starsong')),
        row(2, 'wipe', first('Moonfire', 'Lady Starsong')),
        row(3, 'wipe', first('', '')),
        row(4, 'kill', first('Hurricane', 'Elder Sendariel')),
        row(5, 'reset', null),
        row(6, 'wipe', undefined),
      ]),
    ]);
    expect(killers.map((killer) => [killer.killer, killer.pulls.map((pull) => pull.index)])).toEqual([
      ['Moonfire (Lady Starsong)', [1, 2]],
      [LAST_HIT_UNLOGGED, [3]],
    ]);
    expect(killers[0].pulls[0]).toEqual({ index: 1, boss: 'Council of Thorns', pull: 1 });
  });
});
