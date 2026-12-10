// web/src/lib/report/low-performers.ts
// Who fell behind on a pull, read from that pull's own rows (raid log verdict r2 N4): a player
// is marked when their Active is well under the median of their role in the raid, or their
// output (DPS for damage dealers, HPS for healers) is well under that median. Only the raid's own
// numbers on the same pull: no spec medians from anywhere else, and a role with too few players
// to have a median is never judged.
import { median } from '../chart/drawn';
import { grouped } from '../format/number';
import { roleOf, type Role } from './role-icon';

/** Marked when Active is under this share of the role's median Active. */
export const LOW_ACTIVE_SHARE = 0.6;
/** Marked when DPS (or a healer's HPS) is under this share of the role's median. */
export const LOW_OUTPUT_SHARE = 0.5;
/** A role needs at least this many players on the pull to have a median worth judging against. */
export const MIN_ROLE_PLAYERS = 3;

export interface PerformerRow {
  guid: string;
  role: string;
  activity_pct: number;
  dps: number;
  hps: number;
}

export interface LowMark {
  /** Why Active is marked; '' when it is not. */
  active: string;
  /** Why DPS (or HPS) is marked; '' when it is not. */
  output: string;
  /** The figure `output` is about: 'DPS', 'HPS', or '' for a tank. */
  outputLabel: string;
}

const ROLE_GROUP: Readonly<Record<Role, string>> = {
  dps: 'damage dealers',
  healer: 'healers',
  tank: 'tanks',
};

/** The figure a role is judged on; tanks are judged on Active alone. */
const OUTPUT: Readonly<Record<Role, { label: string; of: (row: PerformerRow) => number } | null>> = {
  dps: { label: 'DPS', of: (row) => row.dps },
  healer: { label: 'HPS', of: (row) => row.hps },
  tank: null,
};

function markOf(row: PerformerRow, role: Role, peers: readonly PerformerRow[]): LowMark {
  const group = ROLE_GROUP[role];
  const activeMedian = median(peers.map((peer) => peer.activity_pct));
  const active =
    row.activity_pct < activeMedian * LOW_ACTIVE_SHARE
      ? `Active ${grouped(row.activity_pct)}%, the ${group}’ median is ${grouped(activeMedian)}%`
      : '';
  const output = OUTPUT[role];
  if (output === null) return { active, output: '', outputLabel: '' };
  const outputMedian = median(peers.map(output.of));
  const low = outputMedian > 0 && output.of(row) < outputMedian * LOW_OUTPUT_SHARE;
  return {
    active,
    output: low
      ? `${output.label} ${grouped(output.of(row))}, under half the ${group}’ median of ${grouped(outputMedian)}`
      : '',
    outputLabel: output.label,
  };
}

/** The marked players of one pull (or one slice of the night), by GUID; unmarked players are absent. */
export function lowPerformers(rows: readonly PerformerRow[]): Map<string, LowMark> {
  const byRole = new Map<Role, PerformerRow[]>();
  for (const row of rows) {
    const role = roleOf(row.role);
    if (role !== null) byRole.set(role, [...(byRole.get(role) ?? []), row]);
  }
  const marks = new Map<string, LowMark>();
  for (const [role, peers] of byRole) {
    if (peers.length < MIN_ROLE_PLAYERS) continue;
    for (const row of peers) {
      const mark = markOf(row, role, peers);
      if (mark.active !== '' || mark.output !== '') marks.set(row.guid, mark);
    }
  }
  return marks;
}

/** The phone line's short tail for a marked player: " · low Active", " · low DPS". */
export function lowTail(mark: LowMark | undefined): string {
  if (mark === undefined) return '';
  const parts = [mark.output !== '' ? mark.outputLabel : '', mark.active !== '' ? 'Active' : ''].filter(
    (part) => part !== '',
  );
  return parts.length === 0 ? '' : ` · low ${parts.join(' and ')}`;
}
