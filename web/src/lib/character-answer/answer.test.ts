// web/src/lib/character-answer/answer.test.ts
// The signed-in answer's model (pages spec 2026-11-08 §4.4): its states, the header selector's
// character (bug B1: never silently the account's first), and its one link, the raid best in slot.
import { describe, expect, it } from 'vitest';
import type { MeCharacter } from '../account/api';
import { answerCopy } from '../account/answer-copy';
import { pointerForCharacter } from '../account/main-character';
import { addonCopy } from '../addon/copy';
import { answerCharacterOf, answerDetail, characterAnswerFrom, type CharacterAnswer } from './answer';

describe('answerDetail', () => {
  it('is the level, race and spec: the spec and the name colour say the class', () => {
    expect(answerDetail(34, 'Dwarf Beast Mastery Hunter', 'Hunter')).toBe('34 Dwarf Beast Mastery');
    expect(answerDetail(undefined, 'Orc Fury Warrior', 'Warrior')).toBe('Orc Fury');
  });
});

function character(name: string, overrides: Partial<MeCharacter> = {}): MeCharacter {
  return { key: `us/normal/${name.toLowerCase()}`, region: 'us', ruleset: 'normal', name, ...overrides };
}

const armsy = character('Armsy', { class: 'Warrior', spec: 'Arms', level: 60, faction: 'alliance' });
const bow = character('Bow', {
  class: 'Hunter',
  spec: 'Survival',
  level: 34,
  race: 'Dwarf',
  faction: 'alliance',
});

function ready(answer: CharacterAnswer): Extract<CharacterAnswer, { state: 'ready' }> {
  if (answer.state !== 'ready') throw new Error(`expected a ready answer, got ${answer.state}`);
  return answer;
}

describe('characterAnswerFrom states', () => {
  it('is hidden signed out', () => {
    expect(characterAnswerFrom(null, null)).toEqual({ state: 'hidden' });
  });

  it('says so, with the setup link, for an account with no character', () => {
    expect(characterAnswerFrom({ characters: [] }, null)).toEqual({
      state: 'none',
      message: answerCopy.noCharacter,
      link: { label: addonCopy.setupPageTitle, href: '/setup' },
    });
  });

  it('names the character whose spec is not known yet, with the selector link', () => {
    const unknown = character('Nospec', { class: 'Mage' });
    expect(characterAnswerFrom({ characters: [unknown] }, null)).toEqual({
      state: 'unknown',
      message: answerCopy.unknown('Nospec'),
      linkLabel: answerCopy.unknownLink,
    });
  });

  it('reports a failed read with a retry, whatever else it was handed', () => {
    expect(characterAnswerFrom({ characters: [armsy] }, null, true)).toEqual({
      state: 'error',
      message: answerCopy.error,
      retry: answerCopy.retry,
    });
  });

  it('is hidden when the pointer names no account character (a pasted export is its own identity)', () => {
    const pasted = { ...pointerForCharacter(character('Stranger', { class: 'Mage', spec: 'Frost' })) };
    expect(characterAnswerFrom({ characters: [armsy, bow] }, pasted)).toEqual({ state: 'hidden' });
  });
});

describe('the character the answer names (bug B1)', () => {
  it('is the header pointer’s character, not the account’s first', () => {
    const answer = ready(characterAnswerFrom({ characters: [armsy, bow] }, pointerForCharacter(bow)));
    expect(answer.character.name).toBe('Bow');
  });

  it('is the account main with no pointer at all', () => {
    const answer = ready(
      characterAnswerFrom({ characters: [armsy, bow], main_character_key: bow.key }, null),
    );
    expect(answer.character.name).toBe('Bow');
  });

  it('carries the slugs, the level line and the identity line', () => {
    expect(answerCharacterOf(bow)).toEqual({
      name: 'Bow',
      classSlug: 'hunter',
      specSlug: 'survival',
      className: 'Hunter',
      specName: 'Survival',
      level: 34,
      faction: 'alliance',
      levelLine: 'Level 34',
      identity: 'Dwarf Survival Hunter',
    });
  });

  it('slugs a two-word spec for its BiS link', () => {
    const bm = character('Pets', { class: 'Hunter', spec: 'Beast Mastery', level: 60 });
    expect(answerCharacterOf(bm)?.specSlug).toBe('beast-mastery');
  });

  it('is undefined until the class and spec are known', () => {
    expect(answerCharacterOf(character('X', { class: 'Mage' }))).toBeUndefined();
    expect(answerCharacterOf(character('X', { spec: 'Frost' }))).toBeUndefined();
  });
});

describe('the answer’s link', () => {
  const me = { characters: [armsy, bow] };

  it('is its raid best in slot at any level, with no guide, talents or band (raid first)', () => {
    for (const who of [bow, armsy]) {
      const answer = ready(characterAnswerFrom(me, pointerForCharacter(who)));
      const href = who === bow ? '/bis/hunter/survival' : '/bis/warrior/arms';
      expect(answer.links).toEqual([{ label: `${answerCopy.bis} ›`, href }]);
    }
  });
});
