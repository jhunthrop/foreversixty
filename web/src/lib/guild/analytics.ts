// web/src/lib/guild/analytics.ts
// The officers' Analytics tab (plan 2026-12-06-guild-analytics-and-previews, task 2): the read of
// GET /v1/guilds/{id}/analytics and the words and bars the tab draws from it. Pure apart from the
// fetch, so GuildAnalytics.svelte only lays it out.
import { API_BASE_URL } from '../planner/config';
import { query } from '../data/query';
import { grouped } from '../format/number';
import { classDisplayName, specLabel } from '../sim/spec-label';
import { rulesetLabel } from '../characters';
import { call, GUILD_TTL_MS } from './api';

export interface AnalyticsDay {
  /** YYYY-MM-DD, UTC. */
  day: string;
  page_views: number;
  card_views: number;
}

export interface AnalyticsSpec {
  spec: string;
  viewers: number;
}

export interface AnalyticsClass {
  class: string;
  viewers: number;
  specs: AnalyticsSpec[];
}

export interface AnalyticsCompare {
  page_views: number;
  /** The peers' median page views; null with no peers. */
  median: number | null;
  guilds: number;
  region: string;
  ruleset: string;
}

export interface GuildAnalytics {
  locked: boolean;
  unlock_level?: number;
  days?: AnalyticsDay[];
  page_views: number;
  card_views: number;
  applications: number;
  classes?: AnalyticsClass[];
  compare?: AnalyticsCompare;
}

export function fetchGuildAnalytics(
  guildId: number,
  apiBase: string = API_BASE_URL,
): Promise<GuildAnalytics> {
  const path = `/v1/guilds/${guildId}/analytics`;
  return query<GuildAnalytics>(`${apiBase}${path}`, () => call<GuildAnalytics>(path, apiBase), {
    scope: 'private',
    ttlMs: GUILD_TTL_MS,
  });
}

const ROMAN = ['', 'I', 'II', 'III'] as const;

/** "Level II" for 2. */
export function levelName(level: number): string {
  return `Level ${ROMAN[level] ?? String(level)}`;
}

/** The locked tab's one line. */
export function lockedLine(unlockLevel: number): string {
  return `Analytics open at ${levelName(unlockLevel)}: who looked at your guild and how you compare.`;
}

/** The Support tab's link on the locked line. */
export function supportHref(guildPath: string): string {
  return `${guildPath}#support`;
}

export interface DayBar {
  day: string;
  /** "Sat 6 Dec": the bar's label. */
  label: string;
  page: number;
  card: number;
  /** 0 to 1 of the tallest day's total. */
  pageHeight: number;
  cardHeight: number;
}

const DAY_LABEL = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

/** The 30 bars, each day's page views and card impressions stacked against the busiest day. */
export function dayBars(days: readonly AnalyticsDay[]): DayBar[] {
  const top = Math.max(1, ...days.map((d) => d.page_views + d.card_views));
  return days.map((d) => ({
    day: d.day,
    label: DAY_LABEL.format(new Date(`${d.day}T00:00:00Z`)),
    page: d.page_views,
    card: d.card_views,
    pageHeight: d.page_views / top,
    cardHeight: d.card_views / top,
  }));
}

/** The chart's two series as the legend and the bar's tooltip name them. */
export const SERIES = { page: 'Page views', card: 'Card shown in Recruiting guilds' } as const;

/** A bar's tooltip: "Sat 7 Nov · 12 page views · card shown 31 times". */
export function dayBarLine(bar: DayBar): string {
  const views = `${grouped(bar.page)} page ${bar.page === 1 ? 'view' : 'views'}`;
  const shown = `card shown ${grouped(bar.card)} ${bar.card === 1 ? 'time' : 'times'}`;
  return `${bar.label} · ${views} · ${shown}`;
}

/** "312 page views against a median of 140 for 18 recruiting guilds on US Normal". */
export function compareLine(c: AnalyticsCompare): string {
  const where = `${c.region.toUpperCase()} ${rulesetLabel(c.ruleset)}`;
  const views = `${grouped(c.page_views)} page ${c.page_views === 1 ? 'view' : 'views'}`;
  if (c.median === null || c.guilds === 0) return `${views}. No other ${where} guild is recruiting yet.`;
  const guilds = `${grouped(c.guilds)} recruiting ${c.guilds === 1 ? 'guild' : 'guilds'}`;
  return `${views} against a median of ${grouped(c.median)} for ${guilds} on ${where}.`;
}

/** How far over or under the median, as a share of it: 1 is level. Null with no median. */
export function compareRatio(c: AnalyticsCompare): number | null {
  if (c.median === null || c.guilds === 0) return null;
  if (c.median === 0) return c.page_views > 0 ? 2 : 1;
  return c.page_views / c.median;
}

export interface ClassRow {
  class: string;
  name: string;
  viewers: number;
  /** 0 to 1 of the largest class. */
  share: number;
  specs: string;
}

/** The class mix as rows: the class, its viewers and the specs among them in words. */
export function classRows(classes: readonly AnalyticsClass[]): ClassRow[] {
  const top = Math.max(1, ...classes.map((c) => c.viewers));
  return classes.map((c) => ({
    class: c.class,
    name: classDisplayName(c.class),
    viewers: c.viewers,
    share: c.viewers / top,
    specs: c.specs.map((s) => `${specLabel(s.spec)} ${grouped(s.viewers)}`).join(', '),
  }));
}
