// web/src/test-support/me-fixtures.ts
// Typed `/v1/me` fixtures: the owner's account as production holds it and a guild entry with its
// claim standing. Each is a full `Me`, so `npm run check` proves it against the contract.
import type { GuildClaimView, Me, MeCharacter, MeGuild } from '../lib/account/me-types';

/** Freezes a fixture and everything under it, so a test cannot mutate what other tests share. */
function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

export const OLYMPUS = { id: 2, name: 'OLYMPUS XXVII', slug: 'olympus-xxvii' } as const;
export const MILLENNIALS = { id: 3, name: 'Employed Millennials', slug: 'employed-millennials' } as const;

const UNCLAIMED: GuildClaimView = {
  state: 'unclaimed',
  yours: false,
  pending_yours: false,
  holder_name: null,
};

/** A `/v1/me` guild entry; the owner's OLYMPUS XXVII (Horde, as production holds it) unless
 *  overridden. The owner's character in it reads its rank and verify mark from here. */
export function stepGuild(overrides: Partial<MeGuild> = {}): MeGuild {
  return {
    ...OLYMPUS,
    region: 'us',
    ruleset: 'pvp',
    ruleset_label: 'PvP',
    verified: false,
    verified_count: 0,
    crest_url: null,
    faction: 'horde',
    rank: 'member',
    claim: { ...UNCLAIMED },
    verify: { has_approver: false },
    ...overrides,
  };
}

const OWNER_BARE: MeCharacter = {
  key: 'us/pvp/obnoxious-yell',
  region: 'us',
  ruleset: 'pvp',
  name: 'Obnoxious Yell',
  class: 'Warrior',
  spec: 'Fury',
  level: 21,
  faction: 'horde',
};
const OWNER_CHARACTER: MeCharacter = {
  ...OWNER_BARE,
  guild: { id: OLYMPUS.id, name: OLYMPUS.name, rank: 'member', verified: false },
};
/** The owner's character in Employed Millennials, as production holds it. */
const OWNER_SECOND_BARE: MeCharacter = {
  key: 'us/pvp/bow-jackzon',
  region: 'us',
  ruleset: 'pvp',
  name: 'Bow Jackzon',
  class: 'Hunter',
  spec: 'Beast Mastery',
  level: 24,
  faction: 'horde',
};

/** `bare` in `guild`: the character's rank and verify mark are the guild entry's. */
function inGuild(bare: MeCharacter, guild: MeGuild): MeCharacter {
  return { ...bare, guild: { id: guild.id, name: guild.name, rank: guild.rank, verified: guild.verified } };
}

/** The owner's characters for a set of guild entries: Obnoxious Yell in OLYMPUS XXVII and Bow
 *  Jackzon with Employed Millennials, each carrying that entry's rank and verify mark. */
function ownerCharacters(guilds: readonly MeGuild[]): MeCharacter[] {
  const olympus = guilds.find((guild) => guild.id === OLYMPUS.id);
  const millennials = guilds.find((guild) => guild.id === MILLENNIALS.id);
  const main = olympus === undefined ? OWNER_CHARACTER : inGuild(OWNER_BARE, olympus);
  return millennials === undefined ? [main] : [main, inGuild(OWNER_SECOND_BARE, millennials)];
}

interface MeParts {
  characters?: MeCharacter[];
  guilds?: MeGuild[];
  extra?: Partial<Me>;
}

/** A signed-in `Me`: the owner's characters in the given guilds by default. */
export function buildMe({ characters, guilds = [], extra }: MeParts): Me {
  return deepFreeze(
    structuredClone({
      user: { id: 78, battletag: 'hunthrop#1894', email: null, role: 'user', anonymize: false },
      characters: characters ?? ownerCharacters(guilds),
      guilds,
      main_character_key: OWNER_CHARACTER.key,
      ...extra,
    }),
  );
}
