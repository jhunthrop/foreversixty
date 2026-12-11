// web/src/lib/report/pull-compare.ts
// A pull next to the night's other tries at the same boss (raid log verdict r2 N6; info-density r5
// MUST 4, kills too): this pull, the attempt before it, the wipe that got the boss lowest (the next best on the best wipe itself) and the fastest kill, each with boss %, time, deaths and raid DPS.
// Only pulls of the same boss in the same report; a row the night does not have is left out.
import { bossHistories, type PullResult, type PullRow } from './pulls';
import type { FightEntry, Summary } from './types';

export type CompareRole = 'this' | 'previous' | 'best-wipe' | 'next-wipe' | 'kill';

export const COMPARE_ROLE_LABEL: Readonly<Record<CompareRole, string>> = {
  this: 'This pull',
  previous: 'Previous pull',
  'best-wipe': 'Best wipe',
  // On the night's best wipe itself, the other wipe beside it is the next best, not the best.
  'next-wipe': 'Next best wipe',
  kill: 'Kill',
};

export interface CompareRow {
  role: CompareRole;
  index: number;
  pull: number;
  result: PullResult;
  bossPct: number | undefined;
  duration_ms: number;
  deaths: number;
}

const rowOf = (role: CompareRole, pull: PullRow): CompareRow => ({
  role,
  index: pull.index,
  pull: pull.pull,
  result: pull.result,
  bossPct: pull.bossPct,
  duration_ms: pull.duration_ms,
  deaths: pull.deaths,
});

/**
 * This pull with the boss's best wipe and fastest kill, when the night has either (and it is not
 * this pull); empty when there is nothing to set it against.
 */
export function compareRows(fights: readonly FightEntry[], current: number): CompareRow[] {
  const fight = fights.find((entry) => entry.index === current);
  if (fight === undefined || fight.kind !== 'encounter') return [];
  const history = bossHistories(
    fights.filter((entry) => entry.kind === 'encounter' && entry.name === fight.name),
    new Map(),
  )[0];
  const self = history?.pulls.find((row) => row.index === current);
  if (history === undefined || self === undefined) return [];
  const others = history.pulls.filter((row) => row.index !== current);
  const kill = others
    .filter((row) => row.result === 'kill')
    .reduce<PullRow | undefined>(
      (a, b) => (a === undefined || b.duration_ms < a.duration_ms ? b : a),
      undefined,
    );
  const bestWipe = others
    .filter((row) => row.result === 'wipe' && row.bossPct !== undefined)
    .reduce<PullRow | undefined>(
      (a, b) => (a === undefined || (b.bossPct ?? 100) < (a.bossPct ?? 100) ? b : a),
      undefined,
    );
  const selfIsBest =
    self.result === 'wipe' &&
    self.bossPct !== undefined &&
    bestWipe !== undefined &&
    self.bossPct <= (bestWipe.bossPct ?? 100);
  // The attempt just before this one (resets are no attempt), unless it is already a row below.
  const previous = history.pulls.filter((row) => row.index < current && row.result !== 'reset').at(-1);
  const shown = new Set([bestWipe?.index, kill?.index]);
  const rows = [
    previous === undefined || shown.has(previous.index) ? null : rowOf('previous', previous),
    bestWipe === undefined ? null : rowOf(selfIsBest ? 'next-wipe' : 'best-wipe', bestWipe),
    kill === undefined ? null : rowOf('kill', kill),
  ].filter((row): row is CompareRow => row !== null);
  return rows.length === 0 ? [] : [rowOf('this', self), ...rows];
}

/** The raid's DPS over a pull: its players' damage over the pull's length. */
export function raidDps(
  summary: Pick<Summary, 'roster' | 'duration_ms'>,
  players: ReadonlySet<string>,
): number {
  const damage = summary.roster
    .filter((row) => players.size === 0 || players.has(row.guid))
    .reduce((sum, row) => sum + row.damage_done, 0);
  return summary.duration_ms <= 0 ? 0 : damage / (summary.duration_ms / 1000);
}
