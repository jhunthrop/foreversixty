// web/src/lib/topbar/bell.ts
// The bell's list (spec 2026-12-07-top-bar.md 5.1), pure: the filter tabs and their counts, which
// rows a tab shows, the order (needs-you first: officer and raid kinds above the viewer's own
// results, newest first in each band), a raid's unread updates folded into one row, and each row's
// time. The officer readiness alert `raid.not_ready` shows under both Raids and Officer.
import { compactAgo, dayWord, nightDate } from '../dates';
import type { ActivityRow, UnreadGroup, UnreadSummary } from './api-types';

export type BellTab = 'all' | UnreadGroup;

export interface BellTabView {
  id: BellTab;
  label: string;
  /** The tab's unread count; 0 draws none. */
  count: number;
}

const TAB_LABELS: Readonly<Record<BellTab, string>> = {
  all: 'All',
  raids: 'Raids',
  gear: 'Gear',
  logs: 'Logs',
  ladder: 'Ladder',
  tiers: 'Tiers',
  officer: 'Officer',
  account: 'Account',
};

/** The tabs every viewer has (spec 5.1); Officer joins them for an officer. */
const STANDING_TABS: readonly UnreadGroup[] = ['raids', 'gear', 'logs'];
/** The other groups: a tab only while they hold unread rows, so the tab counts always add to All. */
const OCCASIONAL_TABS: readonly UnreadGroup[] = ['ladder', 'tiers', 'officer', 'account'];

/** All, Raids, Gear, Logs, Officer for an officer, and any other group with unread rows, each
 *  with its count: the group counts add up to All (UnreadView.by_group). */
export function bellTabs(unread: UnreadSummary, officer: boolean): readonly BellTabView[] {
  const shown = (group: UnreadGroup): boolean =>
    STANDING_TABS.includes(group) || (group === 'officer' && officer) || unread.by_group[group] > 0;
  const groups = [...STANDING_TABS, ...OCCASIONAL_TABS].filter(shown);
  return [
    { id: 'all', label: TAB_LABELS.all, count: unread.notifications },
    ...groups.map((id) => ({ id, label: TAB_LABELS[id], count: unread.by_group[id] })),
  ];
}

/** Kinds that show under a tab besides their own group's. */
const ALSO_UNDER: Readonly<Record<string, readonly UnreadGroup[]>> = {
  'raid.not_ready': ['raids', 'officer'],
};

export function inTab(row: ActivityRow, tab: BellTab): boolean {
  if (row.group === 'messages') return false;
  if (tab === 'all') return true;
  return row.group === tab || (ALSO_UNDER[row.kind] ?? []).includes(tab);
}

/** Needs-you kinds lead the list: an applicant, a raid's state, the roster. */
export function needsYou(kind: string): boolean {
  return kind === 'guild.applicant' || kind.startsWith('raid.') || kind.startsWith('roster.');
}

/** The raid updates that fold into one row per raid. */
const FOLDED_KINDS = new Set(['raid.short', 'raid.late_change', 'roster.pending', 'raid.changed']);
/** The kinds that name the raid's state: the folded row's title. */
const STATE_KINDS = new Set(['raid.short', 'roster.pending']);

export interface BellItem {
  /** The row drawn: the newest state row of a folded raid, else the row itself. */
  row: ActivityRow;
  /** Every row this item stands for; opening it marks them all read. */
  ids: readonly number[];
  /** The newest sign-up change under the counts line, on a folded raid. */
  change: ActivityRow | null;
  /** Folded rows not drawn as a line: "and 1 earlier update". */
  earlier: number;
  unread: boolean;
}

function foldKey(row: ActivityRow): string | null {
  const raid = row.data.raid_id;
  return !row.read && FOLDED_KINDS.has(row.kind) && raid !== undefined ? `raid:${raid}` : null;
}

function foldedItem(rows: readonly ActivityRow[]): BellItem {
  const newest = [...rows].sort((a, b) => b.id - a.id);
  const lead = newest.find((row) => STATE_KINDS.has(row.kind)) ?? newest[0];
  const change = newest.find((row) => row.kind === 'raid.late_change' && row !== lead) ?? null;
  const drawn = 1 + (change === null ? 0 : 1);
  return {
    row: lead,
    ids: newest.map((row) => row.id),
    change,
    earlier: Math.max(0, rows.length - drawn),
    unread: true,
  };
}

/** On its raid's own day the readiness alert leads the list, under the pinned Next raid and
 *  ahead of the raid's folded updates: it is the thing to act on hours before the pull. */
function pinnedOnRaidDay(row: ActivityRow, now: Date): boolean {
  const starts = row.data.starts_at;
  return row.kind === 'raid.not_ready' && starts !== undefined && sameLocalDay(new Date(starts), now);
}

/** Whether two moments fall on the same day in the viewer's own zone. */
function sameLocalDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** The tab's rows as items, folded and in the bell's order: the raid-day readiness alert, the
 *  needs-you rows, then the rest, newest first within each. */
export function bellItems(rows: readonly ActivityRow[], tab: BellTab, now: Date): readonly BellItem[] {
  const groups = new Map<string, ActivityRow[]>();
  const items: BellItem[] = [];
  for (const row of rows) {
    if (!inTab(row, tab)) continue;
    const key = foldKey(row);
    if (key === null) {
      items.push({ row, ids: [row.id], change: null, earlier: 0, unread: !row.read });
      continue;
    }
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  for (const folded of groups.values()) items.push(foldedItem(folded));
  const band = (item: BellItem): number => {
    if (pinnedOnRaidDay(item.row, now)) return 0;
    return needsYou(item.row.kind) ? 1 : 2;
  };
  return items.sort((a, b) => band(a) - band(b) || b.row.id - a.row.id);
}

/** "5 min ago" today, "yesterday", then the night date. */
export function rowTime(at: string, now: Date): string {
  const d = new Date(at);
  const word = dayWord(d, now);
  if (word === 'today') return compactAgo(d, now);
  if (word === 'yesterday') return word;
  return nightDate(d, now);
}

/** The newest row's id: what reading the list marks read through. */
export function newestId(rows: readonly ActivityRow[]): number | null {
  return rows.reduce<number | null>((top, row) => (top === null || row.id > top ? row.id : top), null);
}

const APPLIED = ' applied';

/** An applicant row's name, drawn in class colour ahead of the rest of its title; null for any
 *  other row. */
export function titleName(row: ActivityRow): { name: string; rest: string } | null {
  if (row.kind !== 'guild.applicant' || row.crest === undefined || !row.title.endsWith(APPLIED)) return null;
  return { name: row.title.slice(0, -APPLIED.length), rest: APPLIED };
}
