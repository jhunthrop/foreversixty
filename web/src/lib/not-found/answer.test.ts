// web/src/lib/not-found/answer.test.ts
// The 404's signed-in answer (pages spec 2026-11-08 §4.4, ruling Q6): your best in slot (the
// level 60 raid page), then the smaller Your character; every other state the shared answer's.
import { describe, expect, it } from 'vitest';
import type { MeCharacter } from '../account/api';
import { answerCopy } from '../account/answer-copy';
import { CHARACTER_LINK_INDEX, notFoundAnswerFrom } from './answer';

const felsnap: MeCharacter = {
  key: 'us/normal/felsnap',
  region: 'us',
  ruleset: 'normal',
  name: 'Felsnap',
  class: 'Hunter',
  spec: 'Beast Mastery',
  race: 'Dwarf',
  level: 34,
  faction: 'alliance',
};

describe('the 404 answer', () => {
  it('links your raid best in slot, then your character, and no guide (raid first)', () => {
    const answer = notFoundAnswerFrom({ characters: [felsnap], main_character_key: felsnap.key }, null);
    expect(answer.state).toBe('ready');
    if (answer.state !== 'ready') return;
    expect(answer.links).toEqual([
      { label: `${answerCopy.bis} ›`, href: '/bis/hunter/beast-mastery' },
      { label: 'Your character ›', href: '/character/us/normal/felsnap' },
    ]);
    expect(answer.links[CHARACTER_LINK_INDEX]?.label).toBe('Your character ›');
  });

  it('keeps the shared answer for every other state', () => {
    expect(notFoundAnswerFrom(null, null)).toEqual({ state: 'hidden' });
    expect(notFoundAnswerFrom(null, null, true).state).toBe('error');
    expect(notFoundAnswerFrom({ characters: [] }, null).state).toBe('none');
    const unknown = { ...felsnap, class: undefined, spec: undefined };
    expect(notFoundAnswerFrom({ characters: [unknown], main_character_key: unknown.key }, null).state).toBe(
      'unknown',
    );
  });
});
