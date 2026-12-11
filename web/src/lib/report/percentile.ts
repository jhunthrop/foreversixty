// web/src/lib/report/percentile.ts
// Parse percentiles for the rows the report shows. One API call per row is a lot of calls
// for a twenty-five-player raid, so: at most six at a time, cached for the life of the
// page by everything that changes the answer, and asked for only where the number means
// something -- an encounter fight, at the whole-fight window, on the tables that carry a
// role metric. ReportView enforces those three conditions; this module enforces the rest.
//
// A percentile that does not arrive leaves its row without one. It is a nice-to-have
// beside a number that is already correct, and a failed ranking service must never be the
// reason a table does not render.
import { API_BASE_URL } from '../config';
import type { StatFigure } from '../ui/stat-table';
import { parseLabel, parseText, percentileToken } from './format';

export interface PercentileQuery {
  encounterId: number;
  difficulty: number;
  spec: string;
  phase: string;
  metric: string;
  value: number;
}

export function percentileKey(query: PercentileQuery): string {
  return [query.encounterId, query.difficulty, query.spec, query.phase, query.metric, query.value].join('|');
}

/**
 * Where a value sits in its bracket, and how many ranked kills the bracket holds; or no parse
 * (`percentile` null) and why, for a bracket under the API's minimum sample or a row its role
 * is not parsed on.
 */
export interface Placement {
  percentile: number | null;
  /** 0 when the API predates the count. */
  ranked: number;
  /** The kills a parse needs, on a bracket the API called too thin; absent otherwise. */
  minSample?: number;
  /** Why there is no parse: the cell's hover. */
  why?: string;
}

/** The figure a parse means: the damage tables rank damage, the healing tables healing. */
export type ParseMetric = 'dps' | 'hps';

/**
 * The metric a row is parsed on, the way Warcraft Logs does it, or null for none: healers on
 * healing, damage dealers on damage, each on the tab that shows that figure (Summary shows
 * both). Tanks are not parsed: their damage is threat work, not their job's measure.
 */
export function parseMetric(tab: string, role: string): ParseMetric | null {
  if (role === 'tank') return null;
  const metric: ParseMetric = role === 'healer' ? 'hps' : 'dps';
  if (tab === 'summary') return metric;
  if (tab === 'damage-done') return metric === 'dps' ? metric : null;
  if (tab === 'healing') return metric === 'hps' ? metric : null;
  return null;
}

/** Why `parseMetric` gave a row none, for its cell's hover. */
export function noParseReason(tab: string, role: string): string {
  if (role === 'tank') return 'Tanks are not parsed';
  if (tab === 'damage-taken') return 'Damage taken has no parse';
  if (role === 'healer' && tab !== 'healing') return 'Healers are parsed on healing';
  return 'Parsed on damage';
}

/** The hover of a bracket the API holds too few kills in to call a parse. */
function tooFewWhy(ranked: number, minSample: number): string {
  return `Too few logs of this spec yet (${ranked} of ${minSample})`;
}

/**
 * A kill where nobody has a parse because every bracket asked is under the minimum sample: the
 * page draws no column of dashes, and the rating panel says how far each spec is (raid leader r4
 * N1; AI-slop r5 item 3: once, in the panel). False when any row has a parse or no answer was thin.
 */
export function noParses(placements: Iterable<Placement>): boolean {
  const all = [...placements];
  return (
    !all.some((placed) => placed.percentile !== null) && all.some((placed) => (placed.minSample ?? 0) > 0)
  );
}

/** One spec of the pull and the logged kills its bracket holds: the progress toward a parse. */
export interface SpecSample {
  spec: string;
  class?: string;
  ranked: number;
  /** The bracket places a parse. */
  parsed: boolean;
}

/**
 * Each spec on the pull once, with the kills its bracket holds (the most any of its rows was told),
 * fewest first: the specs furthest from a parse lead. Rows with no bracket answer are left out.
 */
export function specSamples(
  roster: readonly { guid: string; spec?: string; class?: string }[],
  placements: ReadonlyMap<string, Placement>,
): SpecSample[] {
  const bySpec = new Map<string, SpecSample>();
  for (const row of roster) {
    const placed = placements.get(row.guid);
    if (row.spec === undefined || row.spec === '' || placed === undefined) continue;
    if (placed.percentile === null && placed.minSample === undefined) continue;
    const key = `${row.class ?? ''}|${row.spec}`;
    const found = bySpec.get(key);
    const parsed = placed.percentile !== null;
    bySpec.set(key, {
      spec: row.spec,
      class: row.class,
      ranked: Math.max(found?.ranked ?? 0, placed.ranked),
      parsed: parsed || (found?.parsed ?? false),
    });
  }
  return [...bySpec.values()].sort((a, b) => a.ranked - b.ranked || a.spec.localeCompare(b.spec));
}

/** The placeholder of a Parse cell with no number. */
const EMPTY_PARSE = '–';

/** A parse cell: the floored figure in its colour, or the placeholder with why on hover. */
export function parseCell(placed: Placement | undefined, fallback: string): StatFigure {
  if (placed === undefined) return { value: fallback || EMPTY_PARSE, muted: true };
  if (placed.percentile === null)
    return { value: EMPTY_PARSE, muted: true, ...(placed.why ? { note: placed.why } : {}) };
  return {
    value: parseText(placed.percentile),
    color: percentileToken(placed.percentile),
    label: parseLabel(placed.percentile),
  };
}

/** The placements that came back, and whether any row's request failed outright. */
export interface PercentileAnswers {
  placements: Map<string, Placement>;
  /**
   * True when a request failed (the service down, a rate limit, the network): an empty
   * cell then means "could not ask", not "nothing is ranked", and the page can say so.
   */
  unavailable: boolean;
}

export interface PercentileLoader {
  load(queries: PercentileQuery[]): Promise<PercentileAnswers>;
}

const CONCURRENCY = 6;
const REQUEST_TIMEOUT_MS = 8000;

/**
 * A 404's answer: a bracket under the minimum sample ("too_few_logs", with how many it ranks
 * and needs) is no parse with its reason; anything else is nothing ranked (null).
 */
async function thinBracket(response: Response): Promise<Placement | null> {
  try {
    const envelope = (await response.json()) as {
      error?: { code?: string; fields?: { ranked?: string; min_sample?: string } };
    };
    const error = envelope.error;
    if (error?.code !== 'too_few_logs') return null;
    const ranked = Number(error.fields?.ranked ?? 0);
    const minSample = Number(error.fields?.min_sample ?? 0);
    return { percentile: null, ranked, minSample, why: tooFewWhy(ranked, minSample) };
  } catch {
    return null;
  }
}

export function createPercentileLoader(apiBase: string = API_BASE_URL): PercentileLoader {
  // null remembers "nothing is ranked in that bracket": the API's 404 is as final as a
  // number for the life of the page, and re-asking on every tab switch tripped the limiter.
  const cache = new Map<string, Placement | null>();

  /** Whether the request got an answer (a placement or a 404); false is retried next time. */
  async function one(query: PercentileQuery): Promise<boolean> {
    const key = percentileKey(query);
    if (cache.has(key)) return true;
    const params = new URLSearchParams({
      encounter: String(query.encounterId),
      difficulty: String(query.difficulty),
      spec: query.spec,
      phase: query.phase,
      metric: query.metric,
      value: String(query.value),
    });
    try {
      // A Request, not a bare URL string: the test asserts on `.url`, and passing a
      // Request here is no different for a real fetch implementation.
      // A request that hangs is a failure like any other, not a row left waiting: past the
      // timeout the cell says the rankings could not be reached, and Try again asks anew.
      const response = await fetch(
        new Request(`${apiBase}/v1/rankings/percentile?${params.toString()}`, {
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        }),
      );
      if (response.status === 404) {
        cache.set(key, await thinBracket(response));
        return true;
      }
      if (!response.ok) return false;
      const envelope = (await response.json()) as {
        ok: boolean;
        data: { percentile?: number; ranked?: number } | null;
      };
      const percentile = envelope.data?.percentile;
      if (envelope.ok && typeof percentile === 'number') {
        cache.set(key, { percentile, ranked: envelope.data?.ranked ?? 0 });
        return true;
      }
      return false;
    } catch {
      /* No percentile for this row. The row still renders. */
      return false;
    }
  }

  return {
    async load(queries: PercentileQuery[]): Promise<PercentileAnswers> {
      // Deduplicated by key, not just filtered against the cache: two identical queries in
      // the same call (a tank and a healer both parsed at the same rounded dps, say) would
      // otherwise both pass the "not cached yet" check before either request lands, and
      // the second would count as a second call.
      const seen = new Set<string>();
      const pending: PercentileQuery[] = [];
      for (const query of queries) {
        const key = percentileKey(query);
        if (cache.has(key) || seen.has(key)) continue;
        seen.add(key);
        pending.push(query);
      }
      // A fixed pool of workers pulling off one queue: simpler than batching, and it keeps
      // exactly CONCURRENCY requests in flight rather than CONCURRENCY per batch.
      const queue = [...pending];
      let unavailable = false;
      const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
        for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
          if (!(await one(next))) unavailable = true;
        }
      });
      await Promise.all(workers);

      const placements = new Map<string, Placement>();
      for (const query of queries) {
        const key = percentileKey(query);
        const found = cache.get(key);
        if (found !== undefined && found !== null) placements.set(key, found);
      }
      return { placements, unavailable };
    },
  };
}
