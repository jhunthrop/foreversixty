// web/src/lib/rankings/api.ts
// Everything the rankings, character and guild views read. Shapes are the interface
// contract's, field for field -- including `ruleset` everywhere a realm used to be, since
// Forever has four rulesets per region and no realms. Tasks 19 (/rankings/<encounter-slug>)
// and 20 (character and guild pages) import this module as-is: it is a shared surface, not
// a private helper of the report island's Rankings mode.
//
// These reads are public -- a ranking is not tied to a signed-in visitor -- so this module
// goes through account/api.ts's requestEnvelope the same way every other API-reading
// module in this codebase does (account/api.ts itself, and web/src/lib/upload/
// multipart.ts), but passes `credentials: 'omit'`: a ranking read does not need the
// session cookie, and there is no reason to send it. Fix round 1 (Task 17 review) replaced
// this module's own duplicate fetch/envelope-parse implementation with that shared one --
// see `get()` below for how the two modules' slightly different failure readings are
// reconciled.
import { AccountError, requestEnvelope, type EnvelopeResult } from '../account/api';
import { query } from '../data/query';
import { API_BASE_URL } from '../planner/config';
import type { CharacterPath } from '../characters';
import { normaliseReportRatings } from '../rating/normalise';
import type { CharacterRating, ReportRatings } from '../rating/types';
import type { CharacterGear } from '../gear/types';
import type { ForeverScore, ScorePoint } from '../score/score';

export const RANKINGS_FAILED = 'Rankings did not load.';

export class RankingsError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** The API's own `error.code`, when it sent one: GET .../ratings answers 404 "flagged" for a
     *  flagged report and "not_found" for one the caller cannot open (L8.6 fix round 6 item 5). */
    readonly code: string | null = null,
  ) {
    super(message);
    this.name = 'RankingsError';
  }
}

/** The contract's Amendments metric enum, plus `execution` from the simulator contract. */
export type RankingMetric = 'dps' | 'hps' | 'damage_taken' | 'execution';

/** A ranking row's moderation state. */
export type RankingState = 'ok' | 'at_risk' | 'removed';

export interface RankingRow {
  rank: number;
  player: { key: string; name: string; class: string; spec: string };
  guild?: { name: string; ruleset: string; region: string };
  value: number;
  size: number;
  fought_at: string;
  duration_ms: number;
  /** "31/20/0". */
  talent_split: string;
  build_id?: string;
  trinkets: number[];
  buff_count: number;
  report_id: string;
  fight_index: number;
  state: RankingState;
  /** actual / simulated, clamped to [0, 2]. Null when the spec is not validated or the
   *  fight predates scoring. */
  execution_score: number | null;
}

export interface RankingsPage {
  rows: RankingRow[];
  total: number;
  page: number;
  per_page: number;
  updated_at: string;
  /** True when each row is a different character's best kill (`distinct=character`), so
   *  `total` counts characters. Absent from an API that predates the parameter. */
  deduped?: boolean;
  /** Where the requested character stands on this board, with its best kill. Absent when
   *  none was asked for, or the character has no ranked kill in the cohort. */
  character_rank?: { rank: number; row: RankingRow } | null;
}

/** No moderation state here: guild rows are aggregates, not a single ranked kill. */
export interface GuildRankingRow {
  rank: number;
  guild: { name: string; ruleset: string; region: string };
  value: number;
  fought_at: string;
  /** On a Progress row only: the first-tier raid the guild has the most kills in, how many of its
   *  bosses are down and how many it holds ("Onyxia's Lair 1/1"). */
  bosses_raid?: string;
  kills?: number;
  bosses_total?: number;
  /** Omitted on a Progress row, which spans every encounter. */
  report_id?: string;
  fight_index?: number;
}

/** One ranked fight, in `best[]` and in `history[]` alike: the API returns the same row shape for both. */
export interface CharacterFight {
  /** The encounter's display name. */
  encounter: string;
  encounter_id: number;
  difficulty: number;
  metric: RankingMetric;
  value: number;
  percentile?: number;
  spec?: string;
  fought_at: string;
  report_id: string;
  fight_index: number;
  /** False for a wipe; only history carries it, and only newer APIs. */
  kill?: boolean;
  /** actual / simulated, clamped to [0, 2]. Null when the spec is not validated or the
   *  fight predates scoring. */
  execution_score: number | null;
}

/**
 * A build seen at pull. There is no build_id: a planner build hashes the order points were
 * spent in, and the combat log does not record that. The split is text, not a link.
 */
export interface BuildSeen {
  /** "31/20/0". */
  talent_split: string;
  spec?: string;
  first_seen: string;
}

/** A character's verified guild membership (api/openapi.yaml `CharacterIdentity.guild`): the
 *  name and rank only, never an id. */
export interface CharacterGuild {
  name: string;
  rank: 'member' | 'officer' | 'leader';
}

/** The Forever Score fields ride on the same answer (api/openapi.yaml `ForeverScore`); optional
 *  because an API that predates them sends none, which reads as no score. */
export interface CharacterPage extends Partial<ForeverScore> {
  character: {
    name: string;
    region: string;
    ruleset: string;
    class?: string;
    /** Blizzard's own render-CDN images (design/DESIGN-SYSTEM.md), omitted when the
     *  Battle.net import has not captured them. */
    avatar_url?: string;
    render_url?: string;
    /** Who the character is in game (api/openapi.yaml `CharacterIdentity`). The API always
     *  sends all four, null when no source knows one; optional here too, because an API that
     *  predates them sends none, which reads as unknown. */
    guild?: CharacterGuild | null;
    level?: number | null;
    /** The race's display name, "Night Elf". */
    race?: string | null;
    /** The realm as the client names it ("Classic Beta PvP"), or the logged unit's realm half
     *  ("ClassicBetaPvP") when that is the only source. */
    realm?: string | null;
  };
  /** The owning account shows the Supporter mark; absent from an API that predates it. */
  supporter?: boolean;
  /** The owner hid the Forever Score and the viewer is someone else: every score field is null and
   *  the page shows no score block at all. Absent otherwise, the owner's own view included. */
  score_hidden?: boolean;
  best: CharacterFight[];
  history: CharacterFight[];
  builds_seen: BuildSeen[];
  /** The Forever Score over time (api/openapi.yaml `ScorePoint`): one point per UTC date, the
   *  newest 30, oldest first, `[]` when there is none. Optional for an API that predates it. */
  score_history?: ScorePoint[];
  /** The gear panel (api/openapi.yaml `CharacterGear`, Task L6.7): the 17 slots of the newest
   *  addon export, `[]` with none. Optional for an API that predates it, which draws no Gear
   *  section at all. */
  gear?: CharacterGear['gear'];
  gear_gap_total?: CharacterGear['gear_gap_total'];
  gear_spec?: CharacterGear['gear_spec'];
  gear_spec_source?: CharacterGear['gear_spec_source'];
}

export interface GuildProgressionRow {
  encounter: string;
  encounter_id: number;
  difficulty: number;
  kills: number;
  pull_count: number;
  /** Absent until the boss dies. */
  first_kill_at?: string;
}

export interface GuildRosterBest {
  player: { key: string; name: string; class: string; spec: string };
  encounter: string;
  encounter_id: number;
  metric: RankingMetric;
  value: number;
  fought_at: string;
  /** actual / simulated, clamped to [0, 2]. Null when the spec is not validated or the
   *  fight predates scoring. There is no `report_id`/`fight_index` here -- `roster_best`
   *  rows are per-encounter aggregates, not a single fight, so this score is never a link
   *  into compare mode the way the rankings and character rows' scores are. */
  execution_score: number | null;
}

export interface GuildPage {
  // `id` (plan ruling 2): every session-gated guild endpoint (spec section 2.6) is
  // addressed by numeric id, and this public read is the only way a browser learns which
  // guild a region/ruleset/name resolves to. Not in the spec's own GuildPage row — flagged
  // for the coordinator to route to api/internal/rankings/guilds.go.
  // `faction` (control-centre contract addition, design/specs/2026-10-04-guild-page.md
  // §12.2.B): optional and `null` are both "no faction" -- see `GuildSummary.faction`'s own
  // comment (lib/guild/api.ts) for the full ruling, restated here since this public shape
  // carries its own inline `guild` object rather than importing that type.
  // `crest_url` (docs/contracts/2026-10-05-guild-crest-api.md): the public half of the
  // same field `GuildSummary.crest_url` carries on the member-gated home response -- see
  // that comment (lib/guild/api.ts) for the full ruling; read through the same
  // `guildMarkSrc` helper, never compared directly.
  guild: {
    id: number;
    name: string;
    region: string;
    ruleset: string;
    faction?: 'alliance' | 'horde' | null;
    crest_url?: string | null;
  };
  progression: GuildProgressionRow[];
  roster_best: GuildRosterBest[];
  reports: { id: string; title: string; zone: string; created_at: string }[];
}

/** One row of GET /v1/encounters: every encounter any report has ever ranked. */
export interface EncounterOption {
  id: number;
  name: string;
  slug: string;
}

/** An encounter with ranked kills: the zone its newest log named and its usual raid size (null
 *  when no log says), and how many kills its boards rank. */
export interface RankedEncounter extends EncounterOption {
  zone: string | null;
  size: number | null;
  kills: number;
}

export interface RankingsQuery {
  /** The numeric encounter id or the `/rankings/<encounter-slug>` slug -- the API accepts either. */
  encounter: string;
  difficulty?: number;
  metric?: RankingMetric;
  spec?: string;
  class?: string;
  phase?: string;
  region?: string;
  ruleset?: string;
  faction?: string;
  since?: string;
  page?: number;
  /** `character` ranks each character's best kill only. */
  distinct?: 'character';
  /** A player key (`region/ruleset/name`) to place on the board; needs `distinct`. */
  character?: string;
}

/**
 * The `/rankings/<encounter-slug>` identifier a fight's own display name maps to -- the
 * same slug `GET /v1/rankings?encounter=` accepts in place of the numeric id. Lowercased,
 * every run of non-alphanumeric characters (spaces, apostrophes, punctuation) collapsed to
 * one hyphen, and any leading or trailing hyphen trimmed: "Warden Kelthas" becomes
 * "warden-kelthas", "Skolex the Insatiable" becomes "skolex-the-insatiable".
 *
 * This is the one place that derivation lives. The report island's own Rankings mode
 * (ReportView.svelte's `encounterSlug` value, computed from the selected fight's name) and
 * Task 19's `/rankings/<encounter-slug>` route both need exactly this identifier for
 * exactly the same encounter name, and two independent derivations of one identifier drift
 * apart at the first name with punctuation in it -- an apostrophe becoming its own hyphen
 * in one copy and not the other, say. Both import this function rather than reimplementing
 * the regex.
 */
export function encounterSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Only the filters that are set reach the URL, so a bare rankings link stays short. */
export function search(query: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === '') continue;
    params.set(key, String(value));
  }
  const text = params.toString();
  return text === '' ? '' : `?${text}`;
}

/**
 * The shared transport (`account/api.ts`'s `requestEnvelope`) reads failure off the HTTP
 * status alone, unchanged from how the account module has always used it -- a caller that
 * needs `data` to be non-null on success checks that itself, the same way
 * `web/src/lib/upload/multipart.ts`'s `post()` already does. Every type this module
 * exports is non-nullable, so that check happens here: a resolved-but-null `data` (an
 * envelope that was `ok` with nothing in it, or a 200 response whose body did not parse)
 * becomes a `RankingsError` using the envelope's own message when the response carried
 * one, the same message fidelity the original standalone implementation had.
 */
export async function get<T>(path: string, apiBase: string, signal?: AbortSignal): Promise<T> {
  let result: EnvelopeResult<T>;
  try {
    result = await requestEnvelope<T>(path, apiBase, {
      credentials: 'omit',
      failureMessage: RANKINGS_FAILED,
      signal,
    });
  } catch (error) {
    if (error instanceof AccountError) throw new RankingsError(error.message, error.status, error.code);
    throw new RankingsError(RANKINGS_FAILED, 0);
  }
  if (result.data === null) throw new RankingsError(result.message ?? RANKINGS_FAILED, result.status);
  return result.data;
}

/** All reads below are public (a ranking, character page, guild page, report card and
 *  encounter list are not tied to a signed-in visitor), so each goes through query.ts's
 *  shared cache with `scope: 'public'`. `fetchRankings`/`fetchGuildRankings`/character/guild/
 *  ratings reads share one 60-second TTL. */
const RANKINGS_TTL_MS = 60_000;

export function fetchRankings(query_: RankingsQuery, apiBase: string = API_BASE_URL): Promise<RankingsPage> {
  const path = `/v1/rankings${search({ ...query_ })}`;
  return query<RankingsPage>(`${apiBase}${path}`, () => get<RankingsPage>(path, apiBase), {
    scope: 'public',
    ttlMs: RANKINGS_TTL_MS,
  });
}

export function fetchGuildRankings(
  q: { encounter: string; kind: string; phase?: string },
  apiBase: string = API_BASE_URL,
): Promise<{ rows: GuildRankingRow[] }> {
  const path = `/v1/rankings/guilds${search({ ...q })}`;
  return query<{ rows: GuildRankingRow[] }>(`${apiBase}${path}`, () => get(path, apiBase), {
    scope: 'public',
    ttlMs: RANKINGS_TTL_MS,
  });
}

/**
 * The encounters with ranked kills, most kills first (GET /v1/rankings/encounters): the /rankings
 * picker and the Encounter filter offer only bosses a board has rows for, each with its zone, its
 * usual raid size and its kill count. A count moves with every upload, so it shares the boards' TTL.
 */
export async function fetchRankedEncounters(
  apiBase: string = API_BASE_URL,
): Promise<{ rows: RankedEncounter[] }> {
  const path = '/v1/rankings/encounters';
  const { encounters } = await query<{ encounters: RankedEncounter[] }>(
    `${apiBase}${path}`,
    () => get(path, apiBase),
    { scope: 'public', ttlMs: RANKINGS_TTL_MS },
  );
  return { rows: encounters };
}

export function fetchCharacter(path: CharacterPath, apiBase: string = API_BASE_URL): Promise<CharacterPage> {
  const p = `/v1/characters/${path.region}/${path.ruleset}/${path.slug}`;
  return query<CharacterPage>(`${apiBase}${p}`, () => get<CharacterPage>(p, apiBase), {
    scope: 'public',
    ttlMs: RANKINGS_TTL_MS,
  });
}

export function fetchGuild(path: CharacterPath, apiBase: string = API_BASE_URL): Promise<GuildPage> {
  const p = `/v1/guilds/${path.region}/${path.ruleset}/${path.slug}`;
  return query<GuildPage>(`${apiBase}${p}`, () => get<GuildPage>(p, apiBase), {
    scope: 'public',
    ttlMs: RANKINGS_TTL_MS,
  });
}

export function fetchReportRatings(
  reportId: string,
  fightIndex: number,
  apiBase: string = API_BASE_URL,
): Promise<ReportRatings> {
  const p = `/v1/reports/${reportId}/fights/${fightIndex}/ratings`;
  return query<ReportRatings>(
    `${apiBase}${p}`,
    () => get<ReportRatings>(p, apiBase).then(normaliseReportRatings),
    {
      scope: 'public',
      ttlMs: RANKINGS_TTL_MS,
    },
  );
}

export function fetchCharacterRating(
  path: CharacterPath,
  apiBase: string = API_BASE_URL,
): Promise<CharacterRating> {
  const p = `/v1/characters/${path.region}/${path.ruleset}/${path.slug}/rating`;
  return query<CharacterRating>(`${apiBase}${p}`, () => get<CharacterRating>(p, apiBase), {
    scope: 'public',
    ttlMs: RANKINGS_TTL_MS,
  });
}
