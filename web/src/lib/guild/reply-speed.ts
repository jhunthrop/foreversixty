// web/src/lib/guild/reply-speed.ts
// How fast a guild usually answers an application (plan 2026-12-06-applications-and-signups.md
// Task 3): the API's `reply_hours` (the median over 90 days, null with fewer than three answered)
// as one line. The recruiting card and the directory's guild cards read it from here.
import { counted } from '../plural';

/** Under a day the line counts hours; players count anything longer in days. */
const HOURS_LIMIT = 24;
const HOURS_PER_DAY = 24;

/** "Usually replies within 6 hours", "within 3 days"; "" with no figure. */
export function replySpeedLine(hours: number | null | undefined): string {
  if (hours === null || hours === undefined || hours < 0) return '';
  if (hours < HOURS_LIMIT) return `Usually replies within ${counted(Math.max(1, hours), 'hour')}`;
  return `Usually replies within ${counted(Math.ceil(hours / HOURS_PER_DAY), 'day')}`;
}
