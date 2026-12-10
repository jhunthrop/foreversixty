// web/src/lib/planner/store.test.ts
import { describe, expect, it } from 'vitest';
import fixtureClasses from '../../fixtures/build-data/classes.json';
import fixtureCombos from '../../fixtures/build-data/combos.json';
import fixtureItems from '../../fixtures/build-data/items/warrior.json';
import fixtureRaces from '../../fixtures/build-data/races.json';
import fixtureSets from '../../fixtures/build-data/sets.json';
import fixtureTalents from '../../fixtures/build-data/talents/warrior.json';
import { messages } from '../game/rules';
import { createPlannerStore, READ_ONLY_REASON } from './store.svelte';
import type { ClassRow, Combo, ItemFile, ItemSet, RaceRow, TalentFile } from '../game/types';

const BUILD = '1.15.9.69722';

function loaded(overrides: Parameters<typeof createPlannerStore>[0] | null = null) {
  const store = createPlannerStore({
    treeVersion: BUILD,
    classSlug: 'warrior',
    raceSlug: 'human',
    ...(overrides ?? {}),
  });
  store.setReference({
    classes: fixtureClasses as ClassRow[],
    races: fixtureRaces as RaceRow[],
    combos: fixtureCombos as Combo[],
  });
  store.setTalents(fixtureTalents as TalentFile);
  store.setItems(fixtureItems as ItemFile);
  store.setSets(fixtureSets as ItemSet[]);
  return store;
}

// Fix round 2 (wow-player review finding 1): Level must agree with the Character card
// beside the page once a real character is loaded, rather than silently recomputing a
// different figure from points spent -- not every unlocked point is spent immediately.
describe('level', () => {
  it('reads the reconstructed levelReached(order) figure with no character loaded', () => {
    const store = loaded();
    store.addPoint(1001);
    expect(store.level).toBe(10);
  });

  it('reads the real character level once one is set, regardless of points spent', () => {
    const store = loaded();
    store.addPoint(1001);
    store.setCharacterLevel(24);
    expect(store.level).toBe(24);
  });

  it('falls back to levelReached(order) again once the character level is cleared', () => {
    const store = loaded();
    store.addPoint(1001);
    store.setCharacterLevel(24);
    store.setCharacterLevel(null);
    expect(store.level).toBe(10);
  });

  it('offers every point to a bare build and only the earned ones to a character', () => {
    const store = loaded();
    expect(store.pointsAvailable).toBe(51);
    store.setCharacterLevel(9);
    expect(store.pointsAvailable).toBe(0);
    store.setCharacterLevel(24);
    expect(store.pointsAvailable).toBe(15);
    store.setCharacterLevel(null);
    expect(store.pointsAvailable).toBe(51);
  });

  it('never counts points past the character level as spendable (bug B2): they are planned ahead', () => {
    const store = loaded();
    store.setCharacterLevel(10);
    expect(store.pointsAvailable).toBe(1);
    expect(store.pointsLeft).toBe(1);
    expect(store.atCap).toBe(false);
    store.addPoint(1001);
    expect(store.atCap).toBe(true);
    expect(store.pointsLeft).toBe(0);
    store.addPoint(1001);
    expect(store.spent).toBe(2);
    expect(store.pointsAvailable).toBe(1);
    expect(store.pointsLeft).toBe(0);
    expect(store.plannedAhead).toBe(1);
    store.setCharacterLevel(null);
    expect(store.plannedAhead).toBe(0);
    expect(store.atCap).toBe(false);
  });

  it('works on a read-only build too -- it is not a mutation `editable()` can refuse', () => {
    const store = loaded({ treeVersion: BUILD, classSlug: 'warrior', raceSlug: 'human', readOnly: true });
    store.setCharacterLevel(24);
    expect(store.level).toBe(24);
  });
});

describe('followRace', () => {
  it('starts the race picker on the character’s race', () => {
    const store = loaded();
    store.followRace('Gnome');
    expect(store.raceSlug).toBe('gnome');
    expect(store.raceRow?.name).toBe('Gnome');
  });

  it('applies when the reference data lands after the character', () => {
    const store = createPlannerStore({ treeVersion: BUILD, classSlug: 'warrior', raceSlug: 'human' });
    store.followRace('Gnome');
    store.setReference({
      classes: fixtureClasses as ClassRow[],
      races: fixtureRaces as RaceRow[],
      combos: fixtureCombos as Combo[],
    });
    expect(store.raceSlug).toBe('gnome');
  });

  it('leaves a race the planner does not know alone', () => {
    const store = loaded();
    store.followRace('Draenei');
    expect(store.raceSlug).toBe('human');
    store.followRace(null);
    expect(store.raceSlug).toBe('human');
  });

  it('lets a manual pick win for the session, until another character is selected', () => {
    const store = loaded();
    store.followRace('Gnome');
    store.selectRace('orc');
    store.followRace('Gnome');
    expect(store.raceSlug).toBe('orc');
    store.followRace('Dwarf');
    expect(store.raceSlug).toBe('dwarf');
  });

  it('keeps the character’s race across a class switch when it is legal there', () => {
    const store = loaded();
    store.followRace('Gnome');
    store.selectClass('mage');
    expect(store.raceSlug).toBe('gnome');
  });
});

describe('resetTree', () => {
  it('clears one tree and keeps the other trees in their order', () => {
    const store = loaded();
    for (const id of [1001, 2001, 1001]) store.addPoint(id);
    store.resetTree(0);
    expect(store.order).toEqual([2001]);
    store.resetTree(5);
    expect(store.order).toEqual([2001]);
  });
});

describe('spending points', () => {
  it('adds a legal point, tracks the level and the split, and clears the refusal', () => {
    const store = loaded();
    store.addPoint(1001);
    store.addPoint(2001);
    expect(store.order).toEqual([1001, 2001]);
    expect(store.spent).toBe(2);
    expect(store.level).toBe(11);
    expect(store.splitLabel).toBe('1/1');
    expect(store.refusal).toBeNull();
  });

  it('refuses an illegal point, records the reason and leaves the order alone', () => {
    const store = loaded();
    store.addPoint(1003);
    expect(store.order).toEqual([]);
    expect(store.refusal).toBe(messages.tierLocked(5, 'Arms', 0));
    store.addPoint(1001);
    expect(store.order).toEqual([1001]);
    expect(store.refusal).toBeNull();
  });

  it('removes the last point in a talent and refuses when something depends on it', () => {
    const store = loaded();
    for (const id of [1001, 1001, 1001, 1002, 1002]) store.addPoint(id);
    store.addPoint(1003);
    store.removePoint(1001);
    expect(store.refusal).toBe(messages.tierLocked(5, 'Arms', 4));
    expect(store.order).toHaveLength(6);
    store.removePoint(1003);
    expect(store.refusal).toBeNull();
    expect(store.order).toEqual([1001, 1001, 1001, 1002, 1002]);
  });

  it('exposes per-talent ranks for the cells', () => {
    const store = loaded();
    store.addPoint(1001);
    store.addPoint(1001);
    expect(store.ranks.get(1001)).toBe(2);
    expect(store.ranks.get(1002)).toBeUndefined();
  });
});

describe('applyOrder', () => {
  it('replaces the order and gear wholesale, and clears the refusal', () => {
    const store = loaded();
    store.addPoint(1003);
    expect(store.refusal).not.toBeNull();
    store.applyOrder([1001, 1001, 1002], { head: 12640 });
    expect(store.order).toEqual([1001, 1001, 1002]);
    expect(store.gear).toEqual({ head: 12640 });
    expect(store.refusal).toBeNull();
  });

  it('refuses while read-only, like every other edit', () => {
    const store = loaded({
      treeVersion: BUILD,
      classSlug: 'warrior',
      raceSlug: 'human',
      order: [1001],
      readOnly: true,
      sourceId: 'k7x2qm4a',
    });
    store.applyOrder([1001, 1002], {});
    expect(store.order).toEqual([1001]);
    expect(store.refusal).toBe(READ_ONLY_REASON);
  });
});

describe('loadImported', () => {
  it('replaces class, race, order and gear, and drops the source id, title and refusal', () => {
    const store = loaded({
      treeVersion: BUILD,
      classSlug: 'warrior',
      raceSlug: 'human',
      order: [1001],
      title: 'Original',
      sourceId: 'k7x2qm4a',
    });
    store.addPoint(1003);
    expect(store.refusal).not.toBeNull();

    store.loadImported({ classSlug: 'shaman', raceSlug: 'orc', order: [1001, 1001], gear: { head: 12640 } });

    expect(store.classSlug).toBe('shaman');
    expect(store.raceSlug).toBe('orc');
    expect(store.order).toEqual([1001, 1001]);
    expect(store.gear).toEqual({ head: 12640 });
    expect(store.title).toBe('');
    expect(store.sourceId).toBeNull();
    expect(store.refusal).toBeNull();
  });

  it('repairs a race the reference data does not have, so the build stays savable', () => {
    // decodeFS1 never validates the race field, so "notarace" reaches the store verbatim.
    // Left alone it makes `raceRow` null, which makes `toDraft()` throw -- and the share
    // button, which calls it, would sit on "Saving" forever.
    const store = loaded();
    store.loadImported({ classSlug: 'warrior', raceSlug: 'notarace', order: [1001], gear: {} });
    expect(store.raceSlug).toBe('human');
    expect(store.raceRow).not.toBeNull();
    expect(() => store.toDraft()).not.toThrow();
  });

  it('repairs a race that exists but cannot be the imported class', () => {
    // A gnome shaman is a legal-looking string and an illegal combo: the race select would
    // show a value missing from its own options, and the save would post a pair the API
    // refuses. `selectClass` already repairs this; `loadImported` is the third writer of
    // classSlug/raceSlug and has to repair it the same way.
    const store = loaded();
    store.loadImported({ classSlug: 'shaman', raceSlug: 'gnome', order: [], gear: {} });
    expect(store.classSlug).toBe('shaman');
    expect(store.raceSlug).toBe('orc');
    expect(store.legalRaces.map((r) => r.slug)).toContain(store.raceSlug);
  });

  it('refuses while read-only, like every other edit', () => {
    const store = loaded({
      treeVersion: BUILD,
      classSlug: 'warrior',
      raceSlug: 'human',
      order: [1001],
      readOnly: true,
      sourceId: 'k7x2qm4a',
    });
    store.loadImported({ classSlug: 'shaman', raceSlug: 'orc', order: [1002], gear: {} });
    expect(store.classSlug).toBe('warrior');
    expect(store.order).toEqual([1001]);
    expect(store.sourceId).toBe('k7x2qm4a');
    expect(store.refusal).toBe(READ_ONLY_REASON);
  });
});

describe('class and race selection', () => {
  it('clears the build and the loaded trees when the class changes', () => {
    const store = loaded();
    store.addPoint(1001);
    store.selectClass('paladin');
    expect(store.classSlug).toBe('paladin');
    expect(store.order).toEqual([]);
    expect(store.talents).toBeNull();
    expect(store.talentIndex).toBeNull();
  });

  it('keeps the build when only the race changes', () => {
    const store = loaded();
    store.addPoint(1001);
    store.selectRace('dwarf');
    expect(store.raceSlug).toBe('dwarf');
    expect(store.order).toEqual([1001]);
  });

  it('moves to the first legal race when the current one cannot be the new class', () => {
    const store = loaded({ treeVersion: BUILD, classSlug: 'warrior', raceSlug: 'gnome' });
    store.selectClass('shaman');
    expect(store.legalRaces.map((r) => r.slug)).toEqual(['orc', 'tauren', 'troll']);
    expect(store.raceSlug).toBe('orc');
  });
});

describe('read-only builds, fork and reset', () => {
  it('refuses every edit while read-only', () => {
    const store = loaded({
      treeVersion: BUILD,
      classSlug: 'warrior',
      raceSlug: 'human',
      order: [1001],
      readOnly: true,
      sourceId: 'k7x2qm4a',
    });
    store.addPoint(1002);
    expect(store.order).toEqual([1001]);
    expect(store.refusal).toBe(READ_ONLY_REASON);
    store.removePoint(1001);
    expect(store.order).toEqual([1001]);
  });

  it('refuses class, race and title changes while read-only', () => {
    const store = loaded({
      treeVersion: BUILD,
      classSlug: 'warrior',
      raceSlug: 'human',
      order: [1001],
      title: 'Original',
      readOnly: true,
      sourceId: 'k7x2qm4a',
    });

    store.selectClass('paladin');
    expect(store.classSlug).toBe('warrior');
    expect(store.refusal).toBe(READ_ONLY_REASON);

    store.clearRefusal();
    store.selectRace('dwarf');
    expect(store.raceSlug).toBe('human');
    expect(store.refusal).toBe(READ_ONLY_REASON);

    store.clearRefusal();
    store.setTitle('New title');
    expect(store.title).toBe('Original');
    expect(store.refusal).toBe(READ_ONLY_REASON);

    expect(store.order).toEqual([1001]);
  });

  it('fork makes the same build editable and drops the source id and title', () => {
    const store = loaded({
      treeVersion: BUILD,
      classSlug: 'warrior',
      raceSlug: 'human',
      order: [1001],
      title: 'Original',
      readOnly: true,
      sourceId: 'k7x2qm4a',
    });
    store.fork();
    expect(store.readOnly).toBe(false);
    expect(store.sourceId).toBeNull();
    expect(store.title).toBe('');
    expect(store.order).toEqual([1001]);
    store.addPoint(1002);
    expect(store.order).toEqual([1001, 1002]);
  });

  it('reset clears points, gear and the refusal', () => {
    const store = loaded();
    store.addPoint(1001);
    store.equip('head', 12640);
    store.addPoint(1003);
    store.reset();
    expect(store.order).toEqual([]);
    expect(store.gear).toEqual({});
    expect(store.refusal).toBeNull();
  });
});

describe('gear', () => {
  it('equips a fitting item and refuses one that does not fit', () => {
    const store = loaded();
    store.equip('head', 12640);
    expect(store.gear).toEqual({ head: 12640 });
    store.equip('chest', 12640);
    expect(store.gear).toEqual({ head: 12640 });
    expect(store.refusal).toBe(messages.wrongSlot('Lionheart Helm', 'Chest'));
  });

  it('unequips a slot and keeps the rest', () => {
    const store = loaded();
    store.equip('head', 12640);
    store.equip('main_hand', 12784);
    store.unequip('head');
    expect(store.gear).toEqual({ main_hand: 12784 });
  });

  it('totals stats and activates set bonuses from the equipped items', () => {
    const store = loaded();
    store.equip('head', 16963);
    store.equip('shoulder', 16966);
    expect(store.statTotals).toEqual({ strength: 45, stamina: 38, armor: 1110 });
    expect(store.activeSets).toHaveLength(1);
    expect(store.activeSets[0].pieces).toBe(2);
    expect(store.activeSets[0].active).toHaveLength(1);
  });
});

describe('toDraft', () => {
  it('produces exactly the POST /v1/builds body', () => {
    const store = loaded();
    store.addPoint(1001);
    store.equip('head', 12640);
    store.setTitle('  Arms leveling  ');
    expect(store.toDraft()).toEqual({
      class_id: 1,
      race_id: 1,
      tree_version: BUILD,
      point_order: [1001],
      gear: { head: 12640 },
      title: 'Arms leveling',
    });
  });

  it('never carries a worn item the planner does not list', () => {
    const store = loaded({
      treeVersion: BUILD,
      classSlug: 'warrior',
      raceSlug: 'human',
      gear: { head: 12640, finger1: 264908, trinket2: 1 },
    });
    expect(store.toDraft().gear).toEqual({ head: 12640 });
    expect(store.leftOutSlots).toEqual(['finger1', 'trinket2']);
    // The character's own map is untouched: only the draft is filtered.
    expect(store.gear.finger1).toBe(264908);
  });

  it('drops nothing before the item catalogue has loaded', () => {
    const store = createPlannerStore({
      treeVersion: BUILD,
      classSlug: 'warrior',
      raceSlug: 'human',
      gear: { finger1: 264908 },
    });
    store.setReference({
      classes: fixtureClasses as ClassRow[],
      races: fixtureRaces as RaceRow[],
      combos: fixtureCombos as Combo[],
    });
    expect(store.toDraft().gear).toEqual({ finger1: 264908 });
    expect(store.leftOutSlots).toEqual([]);
  });

  it('omits an empty title and caps a long one at 60 characters', () => {
    const store = loaded();
    expect(store.toDraft().title).toBeUndefined();
    store.setTitle('x'.repeat(80));
    expect(store.toDraft().title).toHaveLength(60);
  });

  it('throws rather than silently drafting a build with no resolved class or race', () => {
    const store = createPlannerStore({ treeVersion: BUILD, classSlug: 'warrior', raceSlug: 'human' });
    expect(() => store.toDraft()).toThrow('no class found for slug "warrior"');
  });
});
