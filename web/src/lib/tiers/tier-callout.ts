// web/src/lib/tiers/tier-callout.ts
// The signed-in answer on the tier list: the visitor's own spec, ranked, in the spec panel beside
// the list. The page embeds one ready-made view per spec and faction, and a small script picks
// the one that matches the visitor's selected character, so the text is written once, here, and
// tested. The apps' tiers file reads the same views (lib/app-data/tiers-file.ts).
import { classSlugFromName } from '../report/tree-sizes';
import type { BisRole, Faction } from '../bis/types';
import { bisBandPath } from '../bis/band-path';
import { MAX_BAND, MIN_BAND } from '../bis/band-levels';
import { ROLE_LABELS, ROLE_PATHS, formatMetric, specFullName, tiersCopy } from './tier-copy';
import { roleHasTiers, type TierRow } from './tier-list';
import { TIER_BANDS } from './tier-rules';
import { heroView, type HeroNeighbourInput, type HeroSpec, type HeroTier, type HeroView } from './hero-view';
import { ordinal } from '../format/number';

/** What the page needs to answer for one spec. Every field is final text or a path. */
export interface TierSpecView {
  role: BisRole;
  classSlug: string;
  /** "Fury Warrior" */
  fullName: string;
  /** "Fury Warrior is 2nd of 20 DPS specs.": the apps' callout (lib/app-data/tiers-file.ts). */
  title: string;
  /** The spec panel's line: "Tier A · #2 · 1,004.2 DPS", "=2 · 912.4 HPS", or the figure alone
   *  on a list not ranked yet. */
  standing: string;
  /** "Tier A · 8.2% behind Marksmanship Hunter" */
  detail: string;
  bisHref: string;
  guideHref: string;
  /** The role's path, where an answer on another role's page points. */
  rolePath: string;
}

export type TierSpecViews = Record<string, TierSpecView>;

/** The key the script looks a character up by: `<class slug>/<spec slug>`. */
export function specViewKey(classSlug: string, specSlug: string): string {
  return `${classSlug}/${specSlug}`;
}

/** The lookup key for a signed-in character, or `undefined` while its class or spec is not
 *  known yet (never a guess at either). */
export function specViewKeyForCharacter(character: { class?: string; spec?: string }): string | undefined {
  if (character.class === undefined || character.spec === undefined) return undefined;
  return specViewKey(classSlugFromName(character.class), classSlugFromName(character.spec));
}

function detailFor(row: TierRow, top: TierRow): string {
  if (!row.ranked) return 'Ranks appear once the next ranking publishes the measured error.';
  if (row.role === 'healer' && row.tie !== null) return 'Tied';
  if (row.rank === 1) return row.role === 'tank' ? 'Takes the least damage.' : 'Level with the top spec.';
  const gap =
    row.role === 'tank'
      ? tiersCopy.tankGapTitle(row.gapPercent, specFullName(top))
      : `${row.gapPercent.toFixed(1)}% behind ${specFullName(top)}`;
  return row.tier === null ? gap : `Tier ${row.tier} · ${gap}`;
}

/** Where a row stands, in words: no place on a list not ranked yet, "tied" on a shared rank. */
function placeTitle(row: TierRow, fullName: string, count: number): string {
  const role = ROLE_LABELS[row.role];
  if (!row.ranked) {
    return `${fullName} is on the ${role} list; ranks appear once the next ranking publishes the measured error.`;
  }
  const tied = tiersCopy.sharesRank(row) ? 'tied ' : '';
  return `${fullName} is ${tied}${ordinal(row.rank)} of ${count} ${role} specs.`;
}

function standingOf(row: TierRow): string {
  const figure = `${formatMetric(row.role, row.metric)} ${tiersCopy.units[row.role]}`;
  if (!row.ranked) return figure;
  const place = tiersCopy.sharesRank(row) ? `=${row.rank}` : `#${row.rank}`;
  const tier = row.tier === null ? [] : [tiersCopy.tierLabel(row.tier)];
  return [...tier, place, figure].join(' · ');
}

/** One view per row of one faction's lists. */
export function tierSpecViews(lists: Record<BisRole, readonly TierRow[]>): TierSpecViews {
  const views: TierSpecViews = {};
  for (const [role, rows] of Object.entries(lists) as [BisRole, readonly TierRow[]][]) {
    const top = rows[0];
    if (top === undefined) continue;
    for (const row of rows) {
      const path = `${row.classSlug}/${row.specSlug}`;
      const fullName = specFullName(row);
      views[specViewKey(row.classSlug, row.specSlug)] = {
        role,
        classSlug: row.classSlug,
        fullName,
        title: placeTitle(row, fullName, rows.length),
        standing: standingOf(row),
        detail: detailFor(row, top),
        bisHref: bisBandPath(row.classSlug, row.specSlug, MAX_BAND, MIN_BAND),
        guideHref: `/guides/${path}`,
        rolePath: ROLE_PATHS[role],
      };
    }
  }
  return views;
}

/** The tier lines of a list in its own figure: each letter's floor is where the next letter's
 *  band starts (S runs down to 5% behind the top); the last letter has none. */
function heroTiers(role: BisRole, top: TierRow): HeroTier[] {
  if (!roleHasTiers(role)) return [];
  return TIER_BANDS.map((band, index) => {
    const next = TIER_BANDS[index + 1];
    return { letter: band.letter, minDps: next === undefined ? 0 : top.metric * (1 - next.from / 100) };
  });
}

function heroSpecOf(row: TierRow): HeroSpec {
  return { classSlug: row.classSlug, specSlug: row.specSlug, name: specFullName(row) };
}

function neighbourAt(rows: readonly TierRow[], index: number): HeroNeighbourInput | undefined {
  const row = rows[index];
  return row === undefined ? undefined : { spec: heroSpecOf(row), rank: row.rank, dps: row.metric };
}

function heroOf(row: TierRow, rows: readonly TierRow[], top: TierRow, faction: Faction): HeroView {
  const index = rows.indexOf(row);
  // The row above is shown unless it is the leader, which the #1 stat already names.
  const above = index > 1 ? neighbourAt(rows, index - 1) : undefined;
  const below = neighbourAt(rows, index + 1);
  return heroView({
    spec: heroSpecOf(row),
    rank: row.rank,
    of: rows.length,
    faction,
    dps: row.metric,
    leader: { spec: heroSpecOf(top), dps: top.metric },
    tiers: heroTiers(row.role, top),
    unit: tiersCopy.units[row.role],
    format: (value) => formatMetric(row.role, value),
    ...(above === undefined ? {} : { above }),
    ...(below === undefined ? {} : { below }),
  });
}

/** The hero card's view per spec of one faction's lists (book spec 3.5), keyed as the spec views. */
export function tierHeroViews(
  lists: Record<BisRole, readonly TierRow[]>,
  faction: Faction,
): Record<string, HeroView> {
  const heroes: Record<string, HeroView> = {};
  for (const rows of Object.values(lists)) {
    const top = rows[0];
    if (top === undefined) continue;
    for (const row of rows)
      heroes[specViewKey(row.classSlug, row.specSlug)] = heroOf(row, rows, top, faction);
  }
  return heroes;
}
