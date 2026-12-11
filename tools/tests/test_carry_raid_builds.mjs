// node --test tools/tests/test_carry_raid_builds.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { carryRaidBuilds } from '../carry-raid-builds.mjs';

const OLD = '1.60.1.1';
const NEW = '1.60.1.2';

/** One tree of five-rank talents named in order: one per tier, or all on tier 0 (`flat`). */
function tree(name, names, flat = false) {
  return {
    name,
    position: 0,
    talents: names.map((talentName, tier) => ({
      id: `${name}-${talentName}`,
      name: talentName,
      tier: flat ? 0 : tier,
      column: flat ? tier : 0,
      max_rank: 5,
      prereq_talent_id: null,
    })),
  };
}

// 51 points: 11 tiers' worth in the first tree (55 > 51), so ten five-rank talents and one point.
const FIRST = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'];
const FULL_CODE = (build) => `FS1:${build}:mage:gnome:5555555555/0/1:`;

function treesBy(build) {
  const second = build === NEW ? ['Moved', 'Stay'] : ['Stay', 'Moved'];
  const third = ['Only'];
  return [tree('Arcane', FIRST), { ...tree('Fire', second, true), position: 1 }, { ...tree('Frost', third, true), position: 2 }];
}

const talentsFor = (build) => treesBy(build);

test('carries a code by name across a moved talent', () => {
  const file = { 'mage-frost': { build: `FS1:${OLD}:mage:gnome:5555555555/01/:`, recommendedRaces: ['gnome', 'undead'], statPriority: [] } };
  const { next, failures } = carryRaidBuilds(file, OLD, NEW, talentsFor);
  assert.deepEqual(failures, []);
  // The Fire point sat on "Moved" (index 1 on OLD), which is index 0 on NEW.
  assert.equal(next['mage-frost'].build, `FS1:${NEW}:mage:gnome:5555555555/1/0:`);
  assert.equal(file['mage-frost'].build, `FS1:${OLD}:mage:gnome:5555555555/01/:`, 'the input is not mutated');
});

test('fails naming spec and talent when a talent is gone', () => {
  const gone = (build) => (build === NEW ? [tree('Arcane', FIRST.slice(0, 10).concat('Z')), tree('Fire', ['Stay', 'Moved'], true), tree('Frost', ['Only'], true)] : treesBy(build));
  const file = { 'mage-arcane': { build: `FS1:${OLD}:mage:gnome:55555555551/0/0:`, recommendedRaces: ['gnome', 'undead'], statPriority: [] } };
  const { failures } = carryRaidBuilds(file, OLD, NEW, gone);
  assert.equal(failures.length, 1);
  assert.equal(failures[0].id, 'mage-arcane');
  assert.match(failures[0].problems.join('\n'), /Arcane\/K/);
});

test('rewrites style builds too', () => {
  const file = {
    'hunter-survival': {
      build: FULL_CODE(OLD).replace(':mage:', ':hunter:'),
      recommendedRaces: ['night-elf', 'orc'],
      statPriority: [],
      styles: { weave: { build: `FS1:${OLD}:hunter:night-elf:5555555555/1/:`, statPriority: ['Hit'] } },
    },
  };
  const hunter = (build) => treesBy(build);
  const { next, failures } = carryRaidBuilds(file, OLD, NEW, hunter);
  assert.deepEqual(failures, []);
  assert.ok(next['hunter-survival'].build.startsWith(`FS1:${NEW}:`));
  assert.equal(next['hunter-survival'].styles.weave.build, `FS1:${NEW}:hunter:night-elf:5555555555/01/0:`);
  assert.deepEqual(next['hunter-survival'].styles.weave.statPriority, ['Hit']);
});

test('a code stamped with neither build fails naming the spec', () => {
  const file = { 'mage-fire': { build: FULL_CODE('1.60.1.0'), recommendedRaces: ['gnome', 'undead'], statPriority: [] } };
  const { failures } = carryRaidBuilds(file, OLD, NEW, talentsFor);
  assert.equal(failures[0].id, 'mage-fire');
  assert.match(failures[0].problems[0], /1\.60\.1\.0/);
});
