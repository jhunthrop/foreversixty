// web/src/lib/topbar/next-raid.ts
// The next raid in the bar and as the bell's pinned first row (spec 2026-12-07-top-bar.md 4.6),
// pure: shown when the raid starts in the next 7 days; its day as "today", "tomorrow" or the night
// date, its time on the viewer's clock, the viewer's own sign-up word and how far off it is. Every
// time goes through lib/dates.ts; the API writes none.
import { fillShared } from '../copy/shared';
import { sharedRaidAnswered } from '../copy/shared/raid.generated';
import { DAY_MS, clock, compactIn, nightDate, viewerZone } from '../dates';
import type { NextRaidSummary } from './api-types';
import { signupWord, type StateTone } from './copy';

/** The raid shows in the shell when it starts inside this window. */
export const NEXT_RAID_WINDOW_MS = 7 * DAY_MS;
/** A raid already under way stays shown this long after its start (the night is still on). */
const STARTED_GRACE_MS = 4 * 60 * 60 * 1000;

export interface NextRaidView {
  href: string;
  zone: string;
  /** "today 8 pm". */
  when: string;
  stateWord: string;
  stateTone: StateTone;
  /** The link's name: "Hyjal Summit: Going, today 8 pm", the shared line every surface shows
   *  (shared.raid.answered); "Hyjal Summit, today 8 pm" while unanswered. */
  label: string;
  /** "17 of 20 signed"; "17 signed" while the size is unknown. */
  signed: string;
  /** "in 2 h". */
  until: string;
}

/** The viewer's calendar-day word for a moment ahead: today, tomorrow, else "Wed 16 Dec". */
export function raidDay(start: Date, now: Date): string {
  const day = (d: Date): number => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS);
  const ahead = day(start) - day(now);
  if (ahead <= 0) return 'today';
  if (ahead === 1) return 'tomorrow';
  return nightDate(start, now);
}

/** The view, or null when there is no raid or it is outside the window. */
export function nextRaidView(
  raid: NextRaidSummary | null,
  now: Date,
  zone: string = viewerZone(),
): NextRaidView | null {
  if (raid === null) return null;
  const start = new Date(raid.starts_at);
  const ahead = start.getTime() - now.getTime();
  if (Number.isNaN(ahead) || ahead > NEXT_RAID_WINDOW_MS || ahead < -STARTED_GRACE_MS) return null;
  const { word, tone } = signupWord(raid.own_state);
  const when = `${raidDay(start, now)} ${clock(start, zone)}`;
  const head =
    raid.own_state === null
      ? raid.zone_name
      : fillShared(sharedRaidAnswered, { raid: raid.zone_name, answer: word });
  return {
    href: raid.path,
    zone: raid.zone_name,
    when,
    stateWord: word,
    stateTone: tone,
    label: `${head}, ${when}`,
    signed: raid.size === null ? `${raid.signed} signed` : `${raid.signed} of ${raid.size} signed`,
    until: compactIn(start, now),
  };
}
