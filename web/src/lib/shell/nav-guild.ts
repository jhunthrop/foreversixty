// web/src/lib/shell/nav-guild.ts
// The viewer's guild in the side nav (plan 2026-12-06-left-nav-shell.md Task 3), pure: the
// current character's guild from the cached `/v1/me` (the same rule as the selector's
// session guild, character-selector/session-guild.ts), with its crest and whether the viewer
// is an officer there, and the rows NavGuild draws for it.
import type { Me } from '../account/api';
import type { CurrentCharacter } from '../current-character';
import { currentGuildOf } from '../character-selector/session-guild';
import { selectedCharacter } from '../account/hero-character';
import { tabIdOfHash } from '../guild/raids-hash';
import { GUILD_PAGES, guildPageHref, type GuildPage } from '../nav';

/** The capability (`MeGuild.can`) that makes the viewer an officer of the guild. */
const OFFICER_CAPABILITY = 'settings';

export interface NavGuildView {
  /** The guild's id, for its support read; null when `/v1/me` names none. */
  readonly id: number | null;
  readonly name: string;
  /** The guild page's own path, `/guild/us/normal/censored`. */
  readonly href: string;
  readonly crestUrl: string | null;
  readonly officer: boolean;
}

export interface NavGuildRow {
  readonly page: GuildPage;
  readonly href: string;
}

/** `null` signed out, before `/v1/me` answers, and when the current character has no guild. */
export function navGuildOf(me: Me | null | undefined, pointer: CurrentCharacter | null): NavGuildView | null {
  const guild = currentGuildOf(me, pointer);
  if (me === null || me === undefined || guild === null) return null;
  const id = selectedCharacter(pointer, me)?.guild?.id;
  const entry = (me.guilds ?? []).find((g) => g.id === id);
  return {
    id: id ?? null,
    name: guild.name,
    href: guild.href,
    crestUrl: entry?.crest_url ?? null,
    officer: entry?.can?.includes(OFFICER_CAPABILITY) === true,
  };
}

/** The guild's sub-pages the viewer may open, in GUILD_PAGES order; Support only where the
 *  deployment offers support (`support`). Overview is the guild's own door, so it has no row. */
export function navGuildRows(view: NavGuildView, support = false): readonly NavGuildRow[] {
  return GUILD_PAGES.filter(
    (page) =>
      page.id !== 'overview' && (page.officer !== true || view.officer) && (page.id !== 'support' || support),
  ).map((page) => ({
    page,
    href: guildPageHref(view.href, page, view.officer),
  }));
}

const bare = (pathname: string): string => pathname.replace(/\/+$/, '');

/** True for the row the address names: its path, and its tab where it is one (`#support?thanks=1`
 *  names Support). A raid's own page (`/raids/7`) marks Raids. */
export function isGuildRowCurrent(row: NavGuildRow, pathname: string, hash: string): boolean {
  const [rowPath, rowHash = ''] = row.href.split('#');
  const path = bare(pathname);
  if (row.page.id === 'raids' && path.startsWith(`${rowPath}/raids/`)) return true;
  if (path !== rowPath) return false;
  return rowHash === '' || tabIdOfHash(hash) === rowHash;
}

/** True on the guild's own pages (its path or any sub-path, `/raids/7`, `/applications`): only
 *  there does the nav open the guild's sub-pages, so elsewhere Support and Account stay in view. */
export function isOnGuildPages(view: NavGuildView, pathname: string): boolean {
  const path = bare(pathname);
  return path === view.href || path.startsWith(`${view.href}/`);
}

/** True on the guild's Overview: its own path with no tab named (or `#overview`). */
export function isGuildDoorCurrent(view: NavGuildView, pathname: string, hash: string): boolean {
  const tab = tabIdOfHash(hash);
  return bare(pathname) === view.href && (tab === '' || tab === 'overview');
}
