// web/src/lib/guild/overview-view.ts
// The guild page's header band and Overview cards in a player's words (lifecycle review round 4,
// N8/N9): plurals from the one helper, days as words, and the counts only where the viewer can
// open what they count. Pure, so every rule is pinned without a page.
import { nightDate, nightDateOnly } from '../dates';
import { counted } from '../plural';
import { progressLine } from './progress-line';
import type { GuildViewerRole } from './api';
import type { Fact } from './fact-line';

/** "1 boss down · 2 pulls". */
export function bandCountsLine(killed: number, pulls: number): string {
  return `${counted(killed, 'boss', 'bosses')} down · ${counted(pulls, 'pull')}`;
}

/**
 * Whether the band prints boss and pull counts. A member or officer counts every report the
 * guild holds. A visitor counts what the public tabs list, so when the only report is
 * guild-only the band says nothing about bosses beside a tab reading "No public reports this
 * week yet".
 */
export function showBandCounts(role: GuildViewerRole, publicReportCount: number): boolean {
  return role !== 'public' || publicReportCount > 0;
}
/** The date of a report's `created_at` (an instant) for a raid-night row: "Tue 20 Oct", the same words
 *  the account's report row prints for the same night. */
export function raidNightDay(createdAt: string, now: Date = new Date()): string {
  return nightDate(new Date(createdAt), now);
}

/** A progression night's date, which the API sends as a calendar date. */
export function progressionNightDay(date: string, now: Date = new Date()): string {
  return date.length > 10 ? nightDate(new Date(date), now) : nightDateOnly(date, now);
}

/** A guild's standing in one raid: the raid, how many of its named bosses are down, of how many. */
export interface RaidProgress {
  raid: string;
  down: number;
  total: number;
}

/** The raid the guild has the most kills in, from the progression read's encounters (the first
 *  raid on a tie, or before any kill): the same pick the directory card's line makes, so an
 *  encounter only pulled is never counted as down. Null with no named encounter. */
export function raidProgress(encounters: readonly { zone: string; kills: number }[]): RaidProgress | null {
  const raids = new Map<string, RaidProgress>();
  for (const encounter of encounters) {
    const at = raids.get(encounter.zone) ?? { raid: encounter.zone, down: 0, total: 0 };
    raids.set(encounter.zone, {
      ...at,
      down: at.down + (encounter.kills > 0 ? 1 : 0),
      total: at.total + 1,
    });
  }
  return [...raids.values()].reduce<RaidProgress | null>(
    (best, raid) => (best === null || raid.down > best.down ? raid : best),
    null,
  );
}

const NONE_DOWN = 'No boss down this tier yet';

/** "Onyxia's Lair 1/1", as the directory cards and Top guilds say it; "No boss down this tier
 *  yet" before the first kill. */
export function raidProgressLine(progress: RaidProgress): string {
  return progressLine(progress.raid, progress.down, progress.total) || NONE_DOWN;
}

export interface TierCounts {
  killed: number;
  pulls: number;
}

/** The tier's bosses down and pulls from the public read's progression rows. */
export function publicTierCounts(rows: readonly { kills: number; pull_count: number }[]): TierCounts {
  return {
    killed: rows.filter((row) => row.kills > 0).length,
    pulls: rows.reduce((total, row) => total + row.pull_count, 0),
  };
}

/** The Last raid progress line from the best source the page has: the progression read names the
 *  raid, then the home's tier count, then the public read's counts. With none, or no pull logged, it
 *  says nothing rather than "No boss down" beside a guild that has kills. */
export function lastRaidProgressLine(
  progression: RaidProgress | null,
  tier: { down: number; named_encounters: number } | undefined,
  counts: TierCounts,
): string {
  if (progression !== null) return raidProgressLine(progression);
  if (tier !== undefined)
    return raidProgressLine({ raid: '', down: tier.down, total: tier.named_encounters });
  return counts.pulls > 0 ? bandCountsLine(counts.killed, counts.pulls) : '';
}

/** The Before raids open card shows while nothing is logged in the tier. */
export function showsWeekOne(role: GuildViewerRole, tier: { pulls_total: number } | undefined): boolean {
  return role !== 'public' && (tier === undefined || tier.pulls_total === 0);
}

/** The Roster card's line, "1 raider with gear on the site · 4 waiting for approval · 2 below the
 *  rating floor": a zero clause after the first is left out, like the roster's count line (guild
 *  loop round 3: "0 waiting · 0 below the rating floor"). Waiting reads gold, an officer's to-do. */
export function rosterCardFacts(summary: {
  raiders: number;
  waiting_for_approval: number;
  below_rating_floor: number;
}): Fact[] {
  const facts: Fact[] = [{ text: `${counted(summary.raiders, 'raider')} with gear on the site` }];
  if (summary.waiting_for_approval > 0)
    facts.push({ text: `${summary.waiting_for_approval} waiting for approval`, class: 'text-gold' });
  if (summary.below_rating_floor > 0)
    facts.push({ text: `${summary.below_rating_floor} below the rating floor` });
  return facts;
}

export const NO_PUBLIC_REPORTS = 'No public reports this week yet.';
/** The Progression card with nothing the viewer can open: progression is not weekly, so it never
 *  borrows the raid-nights card's `this week` (guild-page spec §4.A, guild loop round 3). */
export const NO_PUBLIC_LOGS = 'No public logs yet.';
export const NO_PUBLIC_RAID_NIGHTS = 'No public raid nights yet.';
