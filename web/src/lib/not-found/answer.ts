// web/src/lib/not-found/answer.ts
// The 404's signed-in answer (pages spec 2026-11-08 §4.4, ruling Q6): the header selector's
// character with its best in slot, then a smaller link to its own page. Every other state is the
// shared answer (lib/character-answer/answer.ts). Pure: the mount feeds it the account read and
// the pointer.
import type { Me } from '../account/api';
import { selectedCharacter } from '../account/hero-character';
import { characterHref } from '../characters';
import type { CurrentCharacter } from '../current-character';
import { characterAnswerFrom, type CharacterAnswer } from '../character-answer/answer';
import { notFoundCopy } from './copy';

/** The index of the smaller third link (`Your character ›`). */
export const CHARACTER_LINK_INDEX = 1;

export function notFoundAnswerFrom(
  me: Pick<Me, 'characters' | 'main_character_key'> | null,
  current: CurrentCharacter | null,
  failed = false,
): CharacterAnswer {
  const answer = characterAnswerFrom(me, current, failed);
  if (answer.state !== 'ready' || me === null) return answer;
  const raw = selectedCharacter(current, me);
  return {
    ...answer,
    links: [
      ...answer.links,
      ...(raw === null
        ? []
        : [
            {
              label: `${notFoundCopy.yourCharacter} ›`,
              href: characterHref(raw.region, raw.ruleset, raw.name),
            },
          ]),
    ],
  };
}
