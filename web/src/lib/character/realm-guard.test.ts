// Owner rule (2026-12-09): a Forever character is named by name only, never by realm. Blizzard's
// realm names for Forever are internal ("CAMWOW US1 Realm 2 PvP", the committed table in
// api/internal/bnetapi/forever_realms.go), so none of them may reach a character surface, even
// from a payload that still carries one.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { MeCharacter } from '../account/api';
import type { CharacterPath } from '../characters';
import { characterDescriptor } from '../account/character-descriptor';
import { profileHeader } from '../character-profile';
import type { CharacterPage } from '../rankings/api';
import { headFacts } from './page-view';

const REALMS_GO = fileURLToPath(
  new URL('../../../../api/internal/bnetapi/forever_realms.go', import.meta.url),
);
const realmNames = [...readFileSync(REALMS_GO, 'utf8').matchAll(/Name: "([^"]+)"/g)].map((match) => match[1]);

const PATH: CharacterPath = { region: 'us', ruleset: 'pvp', slug: 'go-hogs' };

function account(realm: string): MeCharacter {
  return {
    key: 'us/pvp/go-hogs',
    region: 'us',
    ruleset: 'pvp',
    name: 'Go Hogs',
    class: 'warrior',
    race: 'Windshaper Skyborne',
    level: 60,
    realm,
  } as MeCharacter;
}

function page(realm: string): CharacterPage {
  return {
    character: {
      key: 'us/pvp/go-hogs',
      name: 'Go Hogs',
      region: 'us',
      ruleset: 'pvp',
      class: 'Warrior',
      guild: { name: 'Culture', rank: 'member' },
      level: 60,
      race: 'Windshaper Skyborne',
      realm,
    },
    best: [],
    history: [],
    builds_seen: [],
  } as unknown as CharacterPage;
}

describe('no realm name renders', () => {
  it('reads the realm table', () => {
    expect(realmNames.length).toBeGreaterThan(0);
  });

  it.each(realmNames)('%s stays off the account line, the profile header and the page facts', (realm) => {
    const rendered = [
      characterDescriptor(account(realm)),
      ...profileHeader(page(realm), PATH).pieces.map((piece) => piece.text),
      ...headFacts(page(realm), PATH, null).map((fact) => fact.text),
    ].join(' | ');
    expect(rendered).not.toContain(realm);
    expect(rendered).toContain('PvP US');
  });
});
