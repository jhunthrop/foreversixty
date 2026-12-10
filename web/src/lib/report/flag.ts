// web/src/lib/report/flag.ts
// Why a flagged report has no parses or ratings, in one line a raid leader reads (raid log
// verdict r2 N3): the API's flag value in plain words, then what the page still gives them. The
// values are the API's (api/internal/parse/sample.go FlagTampered, api/internal/reports/store.go
// FlagMetricsMismatch); an unknown one reads the general reason rather than the code.

const FLAG_REASONS: Readonly<Record<string, string>> = {
  tampered: 'the saved fights did not match the raw log the companion sent',
  metrics_mismatch: 'a pull’s totals did not match its log',
};

/** The reason for a flag value the page does not know yet. */
export const FLAG_REASON_OTHER = 'it did not pass the log checks';

/** What the leader can still use on a flagged report. */
export const FLAG_STILL_USEFUL = 'Pulls, deaths, damage and healing still read straight from the log.';

/** The flag value in plain words. */
export function flagReason(flag: string): string {
  return FLAG_REASONS[flag] ?? FLAG_REASON_OTHER;
}

/** "No parses or ratings: <why>. Pulls, deaths, damage and healing still read straight from the log." */
export function flaggedLine(flag: string): string {
  return `No parses or ratings: ${flagReason(flag)}. ${FLAG_STILL_USEFUL}`;
}
