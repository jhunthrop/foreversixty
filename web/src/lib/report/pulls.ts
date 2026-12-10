// web/src/lib/report/pulls.ts
// A night's pull history, boss by boss (raid log spec 2026-12-09 section 2): every pull of a boss
// with its result, how far the boss got, its length, its deaths and its first death, and the best
// pull marked. Only what the fights list and the pulls' summaries say: a pull with no boss health
// has no boss %, and the best pull is never guessed from anything else.
import { splitUnitName } from '../characters';
import { clockDuration } from '../format/duration';
import { counted, EMPTY_FIGURE } from '../format/number';
import type { StatFigure } from '../ui/stat-table';
import type { Death, FightEntry, Summary } from './types';

/** A pull shorter than this with no deaths and no kill is a reset, not an attempt. */
export const RESET_MS = 20_000;

export type PullResult = 'kill' | 'wipe' | 'reset' | 'live';

export const PULL_RESULT_LABEL: Readonly<Record<PullResult, string>> = {
  kill: 'Kill',
  wipe: 'Wipe',
  reset: 'Reset',
  live: 'Live',
};

export interface FirstDeath {
  /** The player's name, realm left off. */
  name: string;
  guid: string;
  at_ms: number;
  spellId: number;
  /** The killing blow's spell; '' when the log kept no killing blow. */
  spell: string;
  /** Who cast it; '' when it was the player's own aura (a DoT credited to its target) or unknown. */
  source: string;
}

export interface PullRow {
  index: number;
  /** 1-based, per boss. */
  pull: number;
  result: PullResult;
  /** The boss's health when the pull ended: 0 on a kill, undefined when the log has none. */
  bossPct: number | undefined;
  duration_ms: number;
  deaths: number;
  /** null: nobody died; undefined: the pull's summary has not loaded. */
  firstDeath: FirstDeath | null | undefined;
}

export interface BossHistory {
  name: string;
  kills: number;
  wipes: number;
  resets: number;
  /** The best pull's fight index; undefined when no pull can be called best. */
  best: number | undefined;
  /** The lowest boss % on a wipe; undefined with none known. */
  bestWipePct: number | undefined;
  pulls: PullRow[];
}

/** Kill, wipe, reset (a short pull nobody died in) or live. */
export function pullResult(
  fight: Pick<FightEntry, 'kill' | 'in_progress' | 'duration_ms' | 'deaths'>,
): PullResult {
  if (fight.in_progress) return 'live';
  if (fight.kill) return 'kill';
  return fight.duration_ms < RESET_MS && (fight.deaths ?? 0) === 0 ? 'reset' : 'wipe';
}

function bossPctOf(fight: FightEntry): number | undefined {
  if (fight.kill) return 0;
  const health = fight.boss_health_pct;
  return health !== undefined && health !== null && health >= 0 ? health : undefined;
}

/** A logged unit's display name; a creature keeps its own. */
function displayName(guid: string, logged: string): string {
  return guid.startsWith('Player-') ? splitUnitName(logged).name : logged;
}

/** One death's killer, the victim's own aura left nameless rather than read as suicide. */
export function deathOf(death: Death): FirstDeath {
  const blow = death.killing_blow;
  const self = blow !== undefined && blow.source_guid === death.guid;
  return {
    name: splitUnitName(death.name ?? '').name,
    guid: death.guid,
    at_ms: death.at_ms,
    spellId: blow?.spell_id ?? 0,
    spell: blow?.spell_name || (blow === undefined ? '' : 'Melee'),
    source: blow === undefined || self ? '' : displayName(blow.source_guid ?? '', blow.source_name ?? ''),
  };
}

/** The pull's deaths in the order they happened. */
export function deathsInOrder(summary: Pick<Summary, 'deaths'>): Death[] {
  return [...summary.deaths].sort((a, b) => a.at_ms - b.at_ms);
}

/** The first death of a pull, null when nobody died. */
export function firstDeathOf(summary: Pick<Summary, 'deaths'>): FirstDeath | null {
  const first = deathsInOrder(summary)[0];
  return first === undefined ? null : deathOf(first);
}

/** "Spore Explosion (Fungus)", "Mycosis", "Melee (Ancient of Decay)". */
export function killerText(death: Pick<FirstDeath, 'spell' | 'source'>): string {
  if (death.spell === '') return death.source;
  return death.source === '' ? death.spell : `${death.spell} (${death.source})`;
}

/** "First death 0:34 Cue Bensis, Spore Explosion (Fungus)". */
export function firstDeathLine(death: FirstDeath | null): string {
  if (death === null) return 'No deaths';
  const killer = killerText(death);
  return `First death ${clockDuration(death.at_ms)} ${death.name}${killer === '' ? '' : `, ${killer}`}`;
}

/** The fastest kill, else the wipe that got the boss lowest, else none. */
function bestPull(pulls: readonly PullRow[]): number | undefined {
  const kills = pulls.filter((row) => row.result === 'kill');
  if (kills.length > 0) return kills.reduce((a, b) => (b.duration_ms < a.duration_ms ? b : a)).index;
  const known = pulls.filter((row) => row.result === 'wipe' && row.bossPct !== undefined);
  if (known.length === 0) return undefined;
  return known.reduce((a, b) => ((b.bossPct ?? 100) < (a.bossPct ?? 100) ? b : a)).index;
}

/** Every boss of the night in the order first pulled, each with its pulls. */
export function bossHistories(
  fights: readonly FightEntry[],
  summaries: ReadonlyMap<number, Pick<Summary, 'deaths'>>,
): BossHistory[] {
  const byBoss = new Map<string, PullRow[]>();
  for (const fight of fights) {
    if (fight.kind !== 'encounter') continue;
    const rows = byBoss.get(fight.name) ?? [];
    const summary = summaries.get(fight.index);
    rows.push({
      index: fight.index,
      pull: rows.length + 1,
      result: pullResult(fight),
      bossPct: bossPctOf(fight),
      duration_ms: fight.duration_ms,
      deaths: fight.deaths ?? summary?.deaths.length ?? 0,
      firstDeath: summary === undefined ? undefined : firstDeathOf(summary),
    });
    byBoss.set(fight.name, rows);
  }
  return [...byBoss].map(([name, pulls]) => {
    const wipePcts = pulls
      .filter((row) => row.result === 'wipe' && row.bossPct !== undefined)
      .map((row) => row.bossPct as number);
    return {
      name,
      kills: pulls.filter((row) => row.result === 'kill').length,
      wipes: pulls.filter((row) => row.result === 'wipe').length,
      resets: pulls.filter((row) => row.result === 'reset').length,
      best: bestPull(pulls),
      bestWipePct: wipePcts.length === 0 ? undefined : Math.min(...wipePcts),
      pulls,
    };
  });
}

/** "47.5%" with one decimal, as the boss frame reads. */
export function bossPctText(pct: number): string {
  return `${pct === 0 ? 0 : pct.toFixed(1)}%`;
}

/** The figures every pull row shares: what a pull table's Result, Boss, Time and Deaths read. */
export type PullFigures = Pick<PullRow, 'result' | 'bossPct' | 'duration_ms' | 'deaths'>;

export const PULL_COLUMNS: readonly { id: string; label: string }[] = [
  { id: 'result', label: 'Result' },
  { id: 'boss', label: 'Boss' },
  { id: 'time', label: 'Time' },
  { id: 'deaths', label: 'Deaths' },
];

const RESULT_TONE: Partial<Record<PullResult, 'kill' | 'wipe'>> = { kill: 'kill', wipe: 'wipe' };

/** Result, Boss %, Time and Deaths; a boss % the log does not carry is the empty figure, never a guess. */
export function pullFigures(row: PullFigures): StatFigure[] {
  return [
    { value: PULL_RESULT_LABEL[row.result], tone: RESULT_TONE[row.result], muted: row.result === 'reset' },
    row.bossPct === undefined
      ? { value: EMPTY_FIGURE, muted: true, label: 'No boss health in the log' }
      : { value: bossPctText(row.bossPct) },
    { value: clockDuration(row.duration_ms) },
    { value: String(row.deaths), muted: row.deaths === 0 },
  ];
}

/** The phone line under a pull's Result: "47.5% · 2:21 · 19 deaths". */
export function pullPhoneLine(row: PullFigures): string {
  const boss = row.bossPct === undefined ? EMPTY_FIGURE : bossPctText(row.bossPct);
  return `${boss} · ${clockDuration(row.duration_ms)} · ${counted(row.deaths, 'death')}`;
}

/** The boss panel's meta: "1 kill · 7 wipes", "8 wipes · 1 reset". */
export function historyMeta(history: Pick<BossHistory, 'kills' | 'wipes' | 'resets'>): string {
  return [
    history.kills > 0 ? counted(history.kills, 'kill') : '',
    history.wipes > 0 ? counted(history.wipes, 'wipe') : '',
    history.resets > 0 ? counted(history.resets, 'reset') : '',
  ]
    .filter((part) => part !== '')
    .join(' · ');
}

/** A boss's line in the Discord post. */
function bossPostLine(history: BossHistory): string {
  const kill = history.pulls.find((row) => row.result === 'kill');
  const wipes = counted(history.wipes, 'wipe');
  const bestWipe = history.bestWipePct === undefined ? '' : `, best wipe ${bossPctText(history.bestWipePct)}`;
  if (kill !== undefined)
    return `${history.name}: Kill on pull ${kill.pull} in ${clockDuration(kill.duration_ms)}${history.wipes > 0 ? ` (${wipes}${bestWipe})` : ''}`;
  const best = history.pulls.find((row) => row.index === history.best);
  const tail =
    best === undefined
      ? ', no boss health logged'
      : `, best pull ${best.pull} at ${bossPctText(best.bossPct ?? 100)}`;
  return `${history.name}: ${wipes}${tail}`;
}

/**
 * The night as plain text for Discord (spec section 6): the heading with kills and wipes, one
 * line per boss, the link.
 */
export function nightPost(heading: string, histories: readonly BossHistory[], url: string): string {
  const kills = histories.reduce((sum, boss) => sum + boss.kills, 0);
  const wipes = histories.reduce((sum, boss) => sum + boss.wipes, 0);
  const tally = [counted(kills, 'kill'), counted(wipes, 'wipe')].join(', ');
  // A boss only reset (pulled and dropped) was never attempted: it has no line.
  const attempted = histories.filter((boss) => boss.kills + boss.wipes > 0);
  return [`${heading} · ${tally}`, ...attempted.map(bossPostLine), url].join('\n');
}
