// The character page's words and rows (design/specs/2026-11-06-character.md C2 to C11).
import { describe, expect, it } from 'vitest';
import type { MeCharacter } from '../account/api';
import type { PaperdollSlot } from '../gear/paperdoll';
import type { CharacterPath } from '../characters';
import type { CharacterPage } from '../rankings/api';
import {
  bestRows,
  buildRows,
  bossOf,
  characterWaiting,
  characterPageCopy,
  headFacts,
  pageSpec,
  showScore,
  topUpgrade,
  upgradeTotal,
} from './page-view';

const page = {
  character: {
    name: 'Elyra Duskvale',
    region: 'us',
    ruleset: 'hardcore',
    class: 'Priest',
    guild: { name: 'Cx66 Olympus', rank: 'officer' },
    level: 60,
    race: 'Night Elf',
    // An older API still sent Blizzard's internal realm name; it never renders.
    realm: 'CAMWOW US1 Realm 2 PvP',
  },
  best: [],
  history: [],
  builds_seen: [{ talent_split: '15/31/5', spec: 'Holy', first_seen: '2026-11-03T20:40:00Z' }],
  gear_spec: 'priest-holy',
} as unknown as CharacterPage;
const path: CharacterPath = { region: 'us', ruleset: 'hardcore', slug: 'elyra-duskvale' };

function gain(slot: string, value: number | null): PaperdollSlot {
  return {
    slot,
    state: 'item',
    upgrade: { kind: 'gain', value, unit: 'dps', pick: { id: 1, name: 'Pick', icon: null, quality: 4 } },
  } as PaperdollSlot;
}

describe('headFacts', () => {
  it('reads level and race, spec, the split, guild and the ruleset, never the realm', () => {
    const facts = headFacts(page, path, null);
    expect(facts.map((fact) => fact.text)).toEqual([
      'Level 60 Night Elf',
      'Holy Priest',
      '15/31/5',
      '<Cx66 Olympus>',
      'Hardcore US',
    ]);
    expect(facts.find((fact) => fact.key === 'split')?.href).toBeUndefined();
  });

  it('puts a stored or inferred playstyle after the spec as plain words (playstyles 4.6)', () => {
    const spec = (label?: string) =>
      headFacts(page, path, null, label).find((fact) => fact.key === 'spec')?.text;
    expect(spec('Weave')).toBe('Holy Priest · Weave');
    expect(spec()).toBe('Holy Priest');
  });

  it('names the spec from the gear when nothing else does', () => {
    const bare = { ...page, builds_seen: [], gear_spec: 'hunter-beast-mastery' } as CharacterPage;
    expect(pageSpec(bare, null)).toBe('Beast Mastery');
    expect(pageSpec({ ...bare, gear_spec: null } as unknown as CharacterPage, null)).toBeNull();
  });
});

describe('the upgrade total', () => {
  it('sums priced gains and leaves out ties and unpriced slots', () => {
    const slots = [gain('head', 10.25), gain('neck', 0.01), gain('main_hand', null), gain('feet', 4)];
    expect(upgradeTotal(slots)).toBeCloseTo(14.25);
    expect(topUpgrade(slots)?.slot).toBe('head');
    expect(topUpgrade([gain('neck', 0.01)])).toBeNull();
  });
});

describe('bossOf', () => {
  it('names the boss without its zone', () => {
    expect(bossOf('Stratholme: Baron Rivendare')).toBe('Baron Rivendare');
    expect(bossOf('Wailing Caverns')).toBe('Wailing Caverns');
  });
});

describe('characterWaiting', () => {
  const own = {
    key: 'us/normal/felsnap',
    level: 60,
    build: { talents: { points: [49, 0, 0] } },
  } as unknown as MeCharacter;
  const top = { name: 'Hood', source: 'Wailing Caverns', icon: 'inv_helmet_01', quality: 3 };

  it('reads unspent talent points, then the top upgrade, as plain facts', () => {
    expect(characterWaiting({ own, top, bisHref: '/bis' })).toEqual([
      { key: 'talents', text: '2 talent points unspent' },
      {
        key: 'upgrade',
        lead: 'Upgrade: ',
        text: 'Hood, Wailing Caverns',
        href: '/bis',
        item: { icon: 'inv_helmet_01', quality: 3 },
      },
    ]);
  });

  it('names only the upgrade when every point is spent, and nothing with neither', () => {
    const spent = { ...own, build: { talents: { points: [51, 0, 0] } } } as unknown as MeCharacter;
    expect(characterWaiting({ own: spent, top, bisHref: null })).toEqual([
      {
        key: 'upgrade',
        lead: 'Upgrade: ',
        text: 'Hood, Wailing Caverns',
        href: null,
        item: { icon: 'inv_helmet_01', quality: 3 },
      },
    ]);
    expect(characterWaiting({ own: spent, top: null, bisHref: null })).toEqual([]);
  });
});

describe('below level 60: no score and no upgrades (raid first, ruling 6)', () => {
  it('showScore is false below 60', () => {
    expect(showScore(45)).toBe(false);
    expect(showScore(59)).toBe(false);
    expect(showScore(null)).toBe(false);
    expect(showScore(60)).toBe(true);
  });

  it('a level 45 owner is offered no upgrade', () => {
    const leveling = { key: 'us/normal/felsnap', level: 45, build: { talents: { points: [36, 0, 0] } } };
    const top = { name: 'Hood', source: 'Wailing Caverns', icon: 'inv_helmet_01', quality: 3 };
    expect(
      characterWaiting({ own: leveling as unknown as MeCharacter, top, bisHref: '/bis' }).map(
        (fact) => fact.key,
      ),
    ).toEqual([]);
  });
});

describe('fights and builds', () => {
  it('keeps five best fights, each with its parse colour', () => {
    const row = {
      encounter: 'Lucifron',
      encounter_id: 1,
      difficulty: 9,
      metric: 'hps',
      value: 1012.4,
      percentile: 98.4,
      spec: 'Holy',
      fought_at: '2026-11-03T20:40:00Z',
    };
    const rows = bestRows(
      Array.from({ length: 7 }, (_, index) => ({ ...row, encounter_id: index }) as never),
    );
    expect(rows).toHaveLength(5);
    expect(rows[0]).toMatchObject({
      boss: 'Lucifron',
      sub: '3 Nov · Holy',
      percentile: '98',
      value: '1,012',
    });
    expect(rows[0].color).toBe('var(--color-parse-orange)');
    expect(bestRows([{ ...row, execution_score: 0.9 } as never])[0].sub).toBe('3 Nov · Holy · Execution 90%');
    const before = { ...row, value: 930, percentile: 88, fought_at: '2026-10-27T20:40:00Z' };
    const [withHistory] = bestRows([row as never], [row as never, before as never]);
    expect(withHistory.sub).toBe('3 Nov · Holy');
    expect(withHistory.since).toBe('+82 vs 27 Oct');
    expect(bestRows([row as never], [], 'Holy')[0].sub).toBe('3 Nov');
    expect(withHistory.trend).toEqual([88, 98.4]);
    expect(characterPageCopy.allFights(7)).toBe('All fights (7)');
  });

  it('lists the three newest builds', () => {
    const builds = ['2026-10-01', '2026-11-01', '2026-10-15', '2026-09-01'].map((day, index) => ({
      talent_split: `${index}/0/0`,
      spec: 'Holy',
      first_seen: `${day}T20:00:00Z`,
    }));
    const rows = buildRows('Priest', builds);
    expect(rows.map((row) => row.split)).toEqual(['1/0/0', '2/0/0', '0/0/0']);
    // One point names no tree (the addon's Talents.decideTree asks), so the row keeps its filed spec.
    expect(rows[0].sub).toBe('Holy · 1 Nov');
  });
});
