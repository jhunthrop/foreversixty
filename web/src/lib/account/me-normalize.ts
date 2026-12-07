// web/src/lib/account/me-normalize.ts
// The read boundary for `GET /v1/me`'s guild entries: a field the API did not send (an older
// response) or a value outside the contract becomes null, which the web draws as "unknown".
import { CLAIM_STATES, GUILD_FACTIONS, type GuildClaimView, type Me, type MeGuild } from './me-types';

type Wire = Record<string, unknown>;

function isWire(value: unknown): value is Wire {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function oneOf<T extends string>(words: readonly T[], value: unknown): T | null {
  return words.find((word) => word === value) ?? null;
}

function stringOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function normalizeClaim(value: unknown): GuildClaimView | null {
  if (!isWire(value)) return null;
  const state = oneOf(CLAIM_STATES, value.state);
  if (state === null) return null;
  return {
    state,
    yours: value.yours === true,
    pending_yours: value.pending_yours === true,
    holder_name: stringOrNull(value.holder_name),
  };
}

function rosterCountOf(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : null;
}

/**
 * One `/v1/me` guild entry read defensively; an absent `slug` is "" (no hand-off link) and
 * an empty `ruleset_label` is absent.
 */
export function normalizeMeGuild(guild: unknown): MeGuild {
  const { ruleset_label: label, ...wire } = (isWire(guild) ? guild : {}) as Wire & MeGuild;
  return {
    ...wire,
    ...(typeof label === 'string' && label !== '' ? { ruleset_label: label } : {}),
    slug: stringOrNull(wire.slug) ?? '',
    crest_url: stringOrNull(wire.crest_url),
    faction: oneOf(GUILD_FACTIONS, wire.faction),
    roster_count: rosterCountOf(wire.roster_count),
    claim: normalizeClaim(wire.claim),
    verify: isWire(wire.verify) ? { has_approver: wire.verify.has_approver === true } : null,
  };
}

/** `GET /v1/me` with every guild entry normalized. */
export function normalizeMe(me: Me | null): Me | null {
  if (me === null) return null;
  return Array.isArray(me.guilds) ? { ...me, guilds: me.guilds.map(normalizeMeGuild) } : me;
}
