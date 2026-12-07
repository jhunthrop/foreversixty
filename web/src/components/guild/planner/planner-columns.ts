// web/src/components/guild/planner/planner-columns.ts
// The planner's figure columns (last 5 nights, item level, ready, rating, 30 nights), one track list shared by the
// roster's head line and every sign-up row so the figures sit under their heads. With no readiness read
// for any row, the Ready column is left out rather than a column of dashes.

const WITH_READY = 'grid-cols-[84px_72px_64px_48px_64px] items-center gap-x-3 text-right tabular-nums';
const WITHOUT_READY = 'grid-cols-[84px_72px_48px_64px] items-center gap-x-3 text-right tabular-nums';

/** The grid tracks for the figure columns, with or without Ready. */
export function plannerFactColumns(ready: boolean): string {
  return ready ? WITH_READY : WITHOUT_READY;
}

/** The figure column heads, with or without Ready. */
export function plannerFactHeads(ready: boolean): readonly string[] {
  return ready
    ? ['Last 5', 'Item level', 'Ready', 'Rating', '30 nights']
    : ['Last 5', 'Item level', 'Rating', '30 nights'];
}

/** The raid nights the officer's attendance strip covers. */
export const ATTENDANCE_NIGHTS = 5;
