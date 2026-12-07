// web/src/components/guild/recruit/applicant-sheet.ts
// The applicant sheet on an officer's application row, in short facts (Forever Score, the latest
// sim, attunement to the next raid, enchants, the gap to the spec's raid list, the guilds raided
// with), the kill's link
// and the thread toggle's words. Pure.
import { counted } from '../../../lib/plural';
import { outputFigure, outputUnit } from '../../../lib/guild/output-figure';
import { enchantSlotLabel } from '../../../lib/guild/readiness-view';
import type { ApplicantBestParse, ApplicantSheet, OfficerApplication } from '../../../lib/guild/recruit-api';

/** The kill in its report. */
export function killHref(parse: Pick<ApplicantBestParse, 'report_id' | 'fight_index'>): string {
  return `/reports/${parse.report_id}?fight=${parse.fight_index}`;
}

function attunementFact(sheet: ApplicantSheet): string {
  const a = sheet.attunement;
  if (a === null || a.state === 'unknown') return '';
  return a.state === 'ok' ? `Attuned to ${a.zone_name}` : `Not attuned to ${a.zone_name}`;
}

function enchantsFact(sheet: ApplicantSheet): string {
  const e = sheet.enchants;
  if (e === null || e.slots === 0) return '';
  const missing = e.missing.length === 0 ? '' : `, none on ${e.missing.map(enchantSlotLabel).join(', ')}`;
  return `Enchants ${e.enchanted} of ${e.slots}${missing}`;
}

/** The list's spec: the API names the list "Holy Paladin, 60 raid"; players say "Holy Paladin BiS". */
function bisListSpec(list: string): string {
  return list.split(',')[0]?.trim() ?? list;
}

function bisFact(sheet: ApplicantSheet): string {
  const gap = sheet.bis_gap;
  if (gap === null) return '';
  const spec = bisListSpec(gap.list);
  return gap.pieces === 0
    ? `Best in slot for ${spec}`
    : `${counted(gap.pieces, 'piece')} short of ${spec} BiS`;
}

/** The other guilds the character raided with: "Raided with Stoneward Collective, Ashfall Remnant". */
function historyFact(sheet: ApplicantSheet): string {
  const names = sheet.history.map((row) => row.guild_name).filter((name) => name !== '');
  return names.length === 0 ? '' : `Raided with ${names.join(', ')}`;
}

/** The sheet's facts in reading order, each with its unit named; none when the sheet is absent. */
export function sheetFacts(sheet: ApplicantSheet | null | undefined): string[] {
  if (sheet === null || sheet === undefined) return [];
  return [
    sheet.score === null ? '' : `Forever Score ${sheet.score}`,
    sheet.sim === null ? '' : `Sim ${outputFigure(sheet.sim.value)} ${outputUnit(sheet.sim.unit)}`,
    attunementFact(sheet),
    enchantsFact(sheet),
    bisFact(sheet),
    historyFact(sheet),
  ].filter((fact) => fact !== '');
}

/** The thread toggle: "Messages (3)" closed, "Hide messages" open; "Messages" with none yet. */
export function threadToggleLabel(app: Pick<OfficerApplication, 'message_count'>, open: boolean): string {
  if (open) return 'Hide messages';
  const count = app.message_count ?? 0;
  return count === 0 ? 'Messages' : `Messages (${count})`;
}

/** The applicant wrote last: an officer owes a reply. */
export function applicantReplied(app: Pick<OfficerApplication, 'last_message_from'>): boolean {
  return app.last_message_from === 'applicant';
}
