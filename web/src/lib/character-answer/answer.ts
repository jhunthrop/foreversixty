// web/src/lib/character-answer/answer.ts
// The signed-in answer (pages spec 2026-11-08 §4.4): the header selector's character
// (`selectedCharacter`, never the account's first, bug B1) and its best in slot, the level 60
// raid page. Pure: the mount feeds it the account read and the pointer.
import type { Me, MeCharacter } from '../account/api';
import { answerCopy } from '../account/answer-copy';
import { addonCopy } from '../addon/copy';
import { selectedCharacter } from '../account/hero-character';
import type { CurrentCharacter } from '../current-character';
import { withRuleSpec } from '../character-spec';
import { descriptorLines } from '../character-header/descriptor';
import { classSlugFromName } from '../report/format';
import { classDisplayName } from '../sim/spec-label';

export interface AnswerLink {
  label: string;
  href: string;
}

/** The character the answer names, and what it means for the page under it. */
export interface AnswerCharacter {
  name: string;
  classSlug: string;
  specSlug: string;
  className: string;
  specName: string;
  level: number | undefined;
  faction: 'alliance' | 'horde' | undefined;
  /** "Level 34" */
  levelLine: string | null;
  /** "Dwarf Survival Hunter" */
  identity: string;
}

export type CharacterAnswer =
  /** Signed out, or a pointer that names no account character: no answer at all. */
  | { state: 'hidden' }
  | { state: 'none'; message: string; link: AnswerLink }
  | { state: 'unknown'; message: string; linkLabel: string }
  | { state: 'error'; message: string; retry: string }
  | {
      state: 'ready';
      character: AnswerCharacter;
      links: AnswerLink[];
    };

const SETUP_HREF = '/setup';

/** The answer's character, or undefined while its class or spec is not known. */
export function answerCharacterOf(raw: MeCharacter): AnswerCharacter | undefined {
  const character = withRuleSpec(raw);
  if (character.class === undefined || character.spec === undefined) return undefined;
  const lines = descriptorLines(character);
  const classSlug = classSlugFromName(character.class);
  return {
    name: character.name,
    classSlug,
    specSlug: classSlugFromName(character.spec),
    className: classDisplayName(classSlug),
    specName: character.spec,
    level: character.level,
    faction: character.faction,
    levelLine: lines.level,
    identity: lines.identity,
  };
}

/** The answer's one line under the name: "34 Dwarf Survival". The name is in the class colour
 *  and the spec names the class, so "Level" and "Hunter" are dropped (h-audit 2026-11-09). */
export function answerDetail(level: number | undefined, identity: string, className: string): string {
  const suffix = ` ${className}`;
  const who = identity.endsWith(suffix) ? identity.slice(0, -suffix.length) : identity;
  return [level === undefined ? undefined : String(level), who].filter(Boolean).join(' ');
}

/** The character's best in slot: the level 60 raid page of its spec. */
function bisLink(character: AnswerCharacter): AnswerLink {
  return { label: `${answerCopy.bis} ›`, href: `/bis/${character.classSlug}/${character.specSlug}` };
}

/** The answer for one read: `me` null is signed out; `failed` a read that threw. */
export function characterAnswerFrom(
  me: Pick<Me, 'characters' | 'main_character_key'> | null,
  current: CurrentCharacter | null,
  failed = false,
): CharacterAnswer {
  if (failed) return { state: 'error', message: answerCopy.error, retry: answerCopy.retry };
  if (me === null) return { state: 'hidden' };
  if (me.characters.length === 0) {
    return {
      state: 'none',
      message: answerCopy.noCharacter,
      link: { label: addonCopy.setupPageTitle, href: SETUP_HREF },
    };
  }
  const raw = selectedCharacter(current, me);
  if (raw === null) return { state: 'hidden' };
  const character = answerCharacterOf(raw);
  if (character === undefined) {
    return { state: 'unknown', message: answerCopy.unknown(raw.name), linkLabel: answerCopy.unknownLink };
  }
  return { state: 'ready', character, links: [bisLink(character)] };
}
