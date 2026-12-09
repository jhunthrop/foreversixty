// web/src/lib/home/week-view.ts
// Home's "This week" block (book spec 4.1, 5): what the build that went live changed, from the
// nightly build's own files. Tier moves are the damage list's places before and after, each an
// arrow and both places ("▲ #4 → #2"), never colour alone; new best in slot is every slot whose
// pick changed. Pure: lib/home/week-load.ts reads the files at build time, this only words them.
import { utcDayMonth } from '../dates';

/** How many rows each half of the block shows. */
export const WEEK_ROWS = 5;

/** One spec on a damage list, as both builds' lists read it. */
export interface WeekSpec {
  /** `<class>/<spec>` */
  key: string;
  classSlug: string;
  specSlug: string;
  /** "Fury Warrior" */
  name: string;
  rank: number;
  /** The list's figure, written ("1,053.1"). */
  value: string;
}

/** A pick that changed between the builds. */
export interface WeekPick {
  itemId: number;
  itemName: string;
  quality: number;
  icon?: string;
  classSlug: string;
  /** "Fury Warrior" */
  specName: string;
  /** "Trinket" */
  slot: string;
  /** "Blackrock Spire: Mother Smolderweb" */
  source: string;
}

export interface WeekInput {
  /** The build the lists were ranked on. */
  build: string;
  /** When that build went live (an RFC 3339 instant or a date). */
  liveAt: string;
  previous: readonly WeekSpec[];
  current: readonly WeekSpec[];
  /** Every changed pick, best first. */
  picks: readonly WeekPick[];
}

/** One new item on the block: every spec that took it, on one row. */
export interface WeekPickRow extends Omit<WeekPick, 'specName'> {
  /** "Assassination Rogue, Subtlety Rogue · Head" */
  specLine: string;
}

export interface WeekMove {
  key: string;
  classSlug: string;
  specSlug: string;
  name: string;
  direction: 'up' | 'down';
  /** "▲" or "▼" */
  arrow: string;
  /** "#4 → #2" */
  places: string;
  /** "▲ #4 → #2" */
  label: string;
  /** "Up from #4 to #2": the move in words, for a screen reader. */
  title: string;
  value: string;
}

export interface WeekView {
  /** "Since build 1.60.1.71309 went live, 7 Dec" */
  since: string;
  moves: WeekMove[];
  picks: WeekPickRow[];
  /** Every new item across every spec, the head's count. */
  pickCount: number;
}

/** How many spec names a merged row spells out before "and N more". */
const SPECS_NAMED = 2;

export const weekCopy = {
  title: 'This week',
  since: (build: string, date: string): string => `Since build ${build} went live, ${date}`,
  moves: 'Tier moves',
  picks: 'New best in slot',
  picksCount: (count: number): string => `${count} across every spec`,
  noMoves: 'No spec changed place.',
  noPicks: 'No pick changed.',
  /** The figure column's unit, over the moves. */
  unit: 'DPS',
  specs: (names: readonly string[]): string =>
    names.length <= SPECS_NAMED
      ? names.join(', ')
      : `${names.slice(0, SPECS_NAMED).join(', ')} and ${names.length - SPECS_NAMED} more`,
} as const;

const ARROW = { up: '▲', down: '▼' } as const;

function moveOf(before: WeekSpec, after: WeekSpec): WeekMove {
  const direction = after.rank < before.rank ? 'up' : 'down';
  const words = direction === 'up' ? 'Up' : 'Down';
  return {
    key: after.key,
    classSlug: after.classSlug,
    specSlug: after.specSlug,
    name: after.name,
    direction,
    arrow: ARROW[direction],
    places: `#${before.rank} → #${after.rank}`,
    label: `${ARROW[direction]} #${before.rank} → #${after.rank}`,
    title: `${words} from #${before.rank} to #${after.rank}`,
    value: after.value,
  };
}

/** The specs that changed place, the biggest moves first, then by today's place. Written to the
 *  signature of lane A1's `tierMoves(current, previous)` in lib/tiers/: at merge this becomes a
 *  thin adapter over that one (rank movement), keeping only the words here. */
export function tierMoves(current: readonly WeekSpec[], previous: readonly WeekSpec[]): WeekMove[] {
  const before = new Map(previous.map((spec) => [spec.key, spec]));
  return current
    .flatMap((after) => {
      const was = before.get(after.key);
      return was === undefined || was.rank === after.rank ? [] : [{ was, after }];
    })
    .toSorted(
      (a, b) =>
        Math.abs(b.was.rank - b.after.rank) - Math.abs(a.was.rank - a.after.rank) ||
        a.after.rank - b.after.rank,
    )
    .slice(0, WEEK_ROWS)
    .map(({ was, after }) => moveOf(was, after));
}

/** The picks merged by item, in the order each item first appears: two rogue specs taking the
 *  same cap make one row naming both. */
export function mergePicks(picks: readonly WeekPick[]): WeekPickRow[] {
  return [...Map.groupBy(picks, (pick) => pick.itemId).values()].map((group) => {
    const { specName: _first, ...pick } = group[0];
    const names = [...new Set(group.map((each) => each.specName))];
    return { ...pick, specLine: `${weekCopy.specs(names)} · ${pick.slot}` };
  });
}

export function weekView(input: WeekInput): WeekView {
  const rows = mergePicks(input.picks);
  return {
    since: weekCopy.since(input.build, utcDayMonth(input.liveAt)),
    moves: tierMoves(input.current, input.previous),
    picks: rows.slice(0, WEEK_ROWS),
    pickCount: rows.length,
  };
}
