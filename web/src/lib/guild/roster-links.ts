// web/src/lib/guild/roster-links.ts
// The guild roster's hand-off (spec section 4.1): a member's shared export opens in the
// simulator as the addon export it is.
import { simExportHref } from '../handoff-links';
import type { GuildRosterRow } from './api';

export function rosterSimHref(code: string): string {
  return simExportHref(code);
}

/** Whether a roster row holds the Open in simulator slot, decided from the home's own
 *  payload so the row is drawn at its final height at first paint: gear shared and an export the
 *  sim input reads (`sim_export`). An API that predates `sim_export` keeps the slot, and its
 *  lookup decides. */
export function rosterHoldsHandoff(row: Pick<GuildRosterRow, 'consent' | 'sim_export'>): boolean {
  return row.consent !== 'roster' && row.sim_export !== false;
}
