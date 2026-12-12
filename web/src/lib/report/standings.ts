// web/src/lib/report/standings.ts
// A pull's standings, what the Rating tab shows while the fight cannot be rated (info-density r6
// MUST 1): every player's rank in this pull within the role (healers by HPS, damage dealers and
// tanks by DPS), the gap to the pull's median for the spec where the pull has one, and how many
// kills of the spec are logged toward a parse. Only the pull's own roster and the bracket counts
// the rankings already answered; nothing here stands in for a rating.
import { splitUnitName } from '../characters';
import type { SpecSample } from './percentile';
import type { RosterRow } from './types';

export type StandingRole = 'dps' | 'healer' | 'tank';

/** The roles in the order the table lists them. */
export const STANDING_ROLES: readonly StandingRole[] = ['dps', 'healer', 'tank'];

export const STANDING_ROLE_LABEL: Readonly<Record<StandingRole, string>> = {
  dps: 'Damage',
  healer: 'Healing',
  tank: 'Tanks',
};

/** A spec needs this many players on the pull before it has a median to stand against. */
export const SPEC_MEDIAN_MIN = 2;

export interface Standing {
  guid: string;
  name: string;
  class?: string;
  spec?: string;
  role: StandingRole;
  metric: 'dps' | 'hps';
  rate: number;
  /** 1-based, within the role. */
  rank: number;
  /** Players of the role on the pull. */
  of: number;
  /** Percent over or under the pull's median for the spec; undefined with too few of the spec. */
  specDeltaPct?: number;
  /** Players of the spec on the pull. */
  specCount: number;
  /** The spec's logged kills on this boss; undefined when the rankings gave no count. */
  sample?: SpecSample;
}

function roleOf(role: string): StandingRole {
  return role === 'healer' || role === 'tank' ? role : 'dps';
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const specKey = (row: { class?: string; spec?: string }): string => `${row.class ?? ''}|${row.spec ?? ''}`;

type StandingRow = Pick<RosterRow, 'guid' | 'name' | 'class' | 'spec' | 'role' | 'dps' | 'hps'>;

/** The pull's standings: damage, then healing, then tanks, each role's best rate first. */
export function pullStandings(
  roster: readonly StandingRow[],
  samples: readonly SpecSample[] = [],
): Standing[] {
  const sampleOf = new Map(samples.map((sample) => [specKey(sample), sample]));
  const rated = roster.map((row) => {
    const role = roleOf(row.role);
    const metric = role === 'healer' ? ('hps' as const) : ('dps' as const);
    return { row, role, metric, rate: metric === 'hps' ? row.hps : row.dps };
  });
  // A spec's median is taken within its role: a Feral tank is not measured against a Feral cat.
  const peers = (entry: (typeof rated)[number]): number[] =>
    entry.row.spec === undefined || entry.row.spec === ''
      ? []
      : rated
          .filter((other) => other.role === entry.role && specKey(other.row) === specKey(entry.row))
          .map((other) => other.rate);

  return STANDING_ROLES.flatMap((role) => {
    const inRole = rated
      .filter((entry) => entry.role === role)
      .sort((a, b) => b.rate - a.rate || a.row.name.localeCompare(b.row.name));
    return inRole.map((entry, index): Standing => {
      const same = peers(entry);
      const mid = same.length >= SPEC_MEDIAN_MIN ? median(same) : 0;
      return {
        guid: entry.row.guid,
        name: splitUnitName(entry.row.name).name,
        class: entry.row.class,
        spec: entry.row.spec,
        role,
        metric: entry.metric,
        rate: entry.rate,
        rank: index + 1,
        of: inRole.length,
        specDeltaPct: mid > 0 ? ((entry.rate - mid) / mid) * 100 : undefined,
        specCount: same.length,
        sample: sampleOf.get(specKey(entry.row)),
      };
    });
  });
}

/** "+12%", "−8%", "0%": the gap to the spec's median, whole percent. */
export function deltaText(pct: number): string {
  const rounded = Math.round(pct);
  return `${rounded > 0 ? '+' : rounded < 0 ? '−' : ''}${Math.abs(rounded)}%`;
}

/** "5 of 20 kills"; past the floor, the count alone ("34 kills"); with no count, the floor met. */
export function sampleText(sample: Pick<SpecSample, 'ranked' | 'parsed'>, minSample: number): string {
  if (sample.ranked >= minSample || sample.parsed)
    return sample.ranked > 0 ? `${sample.ranked} kills` : `${minSample}+ kills`;
  return `${sample.ranked} of ${minSample} kills`;
}
