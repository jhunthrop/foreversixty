// web/src/lib/tiers/tier-moves.ts
// What changed on a tier list since the previous client build (owner 2026-12-08: "whether each
// spec went up or down since the last build change"): each spec's rank movement and the change in
// its figure, read from the previous build's published BiS files (data/builds/<build>/bis). Pure,
// so the tier list's rows and Home's "This week" tier moves (book spec 4.1) read the same answer
// (lib/home/week-view.ts words Home's from these).
// Every figure comes from the files; nothing here is typed in.
import { formatDate } from '../dates';

/** The fields a move is read from: a tier row (lib/tiers/tier-list.ts) has them all. */
export interface MoveRow {
  classSlug: string;
  specSlug: string;
  rank: number;
  metric: number;
}

export interface TierMove {
  /** `<class>/<spec>`, the tier list's row key. */
  key: string;
  /** Places gained (2 is up two, -1 down one, 0 held); `null` for a spec the previous list lacks. */
  rankChange: number | null;
  /** The figure now less the figure then; `null` for a spec the previous list lacks. */
  metricChange: number | null;
}

/** What the moves are dated by: the build the list is ranked on and when it went live. The list
 *  is compared with the newest older ranked build, so "since it went live" is the same span. */
export interface MovesBasis {
  build: string;
  liveAt: Date;
}

const UP = '▲';
const DOWN = '▼';
const HELD = '–';
const MINUS = '−';

export function moveKey(row: Pick<MoveRow, 'classSlug' | 'specSlug'>): string {
  return `${row.classSlug}/${row.specSlug}`;
}

/** Each current row's move against the previous list of the same role and faction. */
export function tierMoves(current: readonly MoveRow[], previous: readonly MoveRow[]): Map<string, TierMove> {
  const before = new Map(previous.map((row) => [moveKey(row), row]));
  return new Map(
    current.map((row) => {
      const key = moveKey(row);
      const then = before.get(key);
      const move: TierMove =
        then === undefined
          ? { key, rankChange: null, metricChange: null }
          : { key, rankChange: then.rank - row.rank, metricChange: row.metric - then.metric };
      return [key, move];
    }),
  );
}

/** "▲2", "▼1", "–" held, "New" for a spec the previous list lacks: an arrow and a number, never
 *  colour alone. The phone's form of the cell. */
export function moveText(move: TierMove): string {
  if (move.rankChange === null) return 'New';
  if (move.rankChange === 0) return HELD;
  return `${move.rankChange > 0 ? UP : DOWN}${Math.abs(move.rankChange)}`;
}

/** The wide cell: the places moved, then the figure's change when it has one ("▲2", "▼1 −77.4");
 *  a held spec reads its change alone ("+0.7"), and "–" when nothing moved at all. */
export function moveCell(move: TierMove, format: (value: number) => string): string {
  if (move.rankChange === null) return 'New';
  const delta = moveDelta(move, format);
  const changed = !/^0(?:\.0)?$/.test(delta);
  if (move.rankChange === 0) return changed ? delta : HELD;
  return changed ? `${moveText(move)} ${delta}` : moveText(move);
}

/** Whether any spec on the list moved a place or changed its figure by a shown digit: a list that
 *  did not change shows no Change column (nothing to read in a column of dashes). */
export function anyMoved(moves: Iterable<TierMove>, format: (value: number) => string): boolean {
  for (const move of moves) {
    if (move.rankChange === null || move.rankChange !== 0) return true;
    if (moveCell(move, format) !== HELD) return true;
  }
  return false;
}

/** "+12.3", "−4.1" (U+2212), "0.0" with no change worth a digit; empty for a new spec. */
export function moveDelta(move: TierMove, format: (value: number) => string): string {
  if (move.metricChange === null) return '';
  const text = format(Math.abs(move.metricChange));
  if (/^0(?:\.0)?$/.test(text)) return text;
  return `${move.metricChange < 0 ? MINUS : '+'}${text}`;
}

/** The direction for colour and for a test: up, down, held or new. */
export type MoveTone = 'better' | 'worse' | 'held' | 'new';

/** Whether the move is good news: the places when it moved, else the shown change of the figure,
 *  read the right way round (`lowerIsBetter` for damage taken, where +6 is worse). */
export function moveTone(move: TierMove, format: (value: number) => string, lowerIsBetter = false): MoveTone {
  if (move.rankChange === null) return 'new';
  if (move.rankChange !== 0) return move.rankChange > 0 ? 'better' : 'worse';
  const delta = moveDelta(move, format);
  if (/^0(?:\.0)?$/.test(delta)) return 'held';
  return delta.startsWith('+') !== lowerIsBetter ? 'better' : 'worse';
}

/** The cell a narrow row has room for: the places when it moved, else the same as the wide cell
 *  (a held spec's change, "–", "New"), so both widths read one value for a held row. */
export function moveCompact(move: TierMove, format: (value: number) => string): string {
  return move.rankChange !== null && move.rankChange !== 0 ? moveText(move) : moveCell(move, format);
}

function places(n: number): string {
  return `${n} place${n === 1 ? '' : 's'}`;
}

/** The move in words, for assistive tech and the hover: "Up 2 places, +12.3 DPS". */
export function moveLabel(move: TierMove, unit: string, format: (value: number) => string): string {
  const rank = move.rankChange;
  if (rank === null) return 'New on this list';
  const where = rank === 0 ? 'Same place' : `${rank > 0 ? 'Up' : 'Down'} ${places(Math.abs(rank))}`;
  return `${where}, ${moveDelta(move, format)} ${unit}`;
}

/** "Since build 1.60.1.71309 went live, 7 Dec": the one wording of the moves' span, on the tier
 *  list's band and Home's This week alike. */
export function movesSince(basis: MovesBasis): string {
  return `Since build ${basis.build} went live, ${formatDate(basis.liveAt)}`;
}

/** The column's key, after the band's "Since build" line: "▲▼ places, then DPS". */
export function movesKey(unit: string): string {
  return `${UP}${DOWN} places, then ${unit}`;
}
