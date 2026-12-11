// web/src/lib/report/imported.ts
// Where an imported report came from (GET /v1/reports/{id} `source`, the feed's and the ranking
// rows' `source`). A report imported from Warcraft Logs carries the real names, no owner, and a
// mark that links its page on forever.warcraftlogs.com.

export type ReportSourceKind = 'wcl';

/** `source` as GET /v1/reports/{id} sends it; null or absent on an uploaded report. */
export interface ReportSource {
  kind: ReportSourceKind;
  code: string;
  url: string;
}

/** The mark an imported report and its parses carry. */
export const IMPORTED_FROM_WCL = 'Imported from Warcraft Logs';

/** The mark's words for a source kind; empty for an uploaded report. */
export function importedLabel(kind: string | null | undefined): string {
  return kind === 'wcl' ? IMPORTED_FROM_WCL : '';
}

/** The mark and the source page, or null on an uploaded report. Only an https link is kept. */
export function reportImport(
  source: ReportSource | null | undefined,
): { label: string; href: string } | null {
  if (source === null || source === undefined) return null;
  const label = importedLabel(source.kind);
  if (label === '') return null;
  return { label, href: source.url.startsWith('https://') ? source.url : '' };
}
