// web/src/lib/report/heading.ts
// A report's title: the uploader's own, else the zone and the night's date ("Hyjal Summit · 9 Dec
// 2026", so two untitled nights in one raid never share a name), else the log's date, so an untitled
// upload of a log with no zone reads "17 Sep 2026 · 42 fights" and not blank, and leads with
// the logging character when the report is credited ("Bow Jackzon · 17 Sep 2026 · 42 fights").
import { viewerZone, zonedDayMonthYear } from '../dates';
import { counted } from '../format/number';
import type { ReportMeta } from './types';

export function reportHeading(
  meta: Pick<ReportMeta, 'title' | 'zone' | 'created_at'> & {
    fights: readonly { start: string; kind?: string }[];
  },
  character?: string,
  zone: string = viewerZone(),
): string {
  if (meta.title !== '') return meta.title;
  const date = reportDate(meta, zone);
  if (meta.zone !== '') return date === '' ? meta.zone : `${meta.zone} · ${date}`;
  const when = date === '' ? fightCount(meta.fights) : `${date} · ${fightCount(meta.fights)}`;
  return character ? `${character} · ${when}` : when;
}

/** The night's date on the viewer's calendar: a raid that starts at 7 pm Central on the 9th is the 9th. */
function reportDate(
  meta: Pick<ReportMeta, 'created_at'> & { fights: readonly { start: string }[] },
  zone: string,
): string {
  return (
    zonedDayMonthYear(meta.fights[0]?.start ?? meta.created_at, zone) ||
    zonedDayMonthYear(meta.created_at, zone)
  );
}

/** "26 boss pulls" when the night has any (trash is not an attempt), else "42 fights". */
export function fightCount(fights: readonly { kind?: string }[]): string {
  const bosses = fights.filter((fight) => fight.kind === 'encounter').length;
  return bosses > 0 ? counted(bosses, 'boss pull') : counted(fights.length, 'fight');
}

/**
 * The words the report page's subtitle and the /logs sample row both say about a report: where,
 * when (the first fight's date, the page's format), how many fights, and how many bosses died.
 * One function, so the two surfaces cannot drift apart.
 */
export function reportFacts(
  meta: Pick<ReportMeta, 'zone' | 'created_at'> & {
    fights: readonly { start: string; kind: string; kill: boolean }[];
  },
): { zone: string; date: string; fights: string; bosses: string } {
  const kills = meta.fights.filter((fight) => fight.kind === 'encounter' && fight.kill).length;
  return {
    zone: meta.zone,
    date: zonedDayMonthYear(meta.fights[0]?.start ?? meta.created_at),
    fights: `${meta.fights.length} ${meta.fights.length === 1 ? 'fight' : 'fights'}`,
    bosses: kills === 0 ? '' : `${kills} ${kills === 1 ? 'boss' : 'bosses'}`,
  };
}
