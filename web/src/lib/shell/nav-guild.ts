// web/src/lib/shell/nav-guild.ts
// The viewer's guild in the side nav (plan 2026-12-06-left-nav-shell.md Task 3), pure: the
// current character's guild from the cached `/v1/me` (the same rule as the selector's
// session guild, character-selector/session-guild.ts), with its crest and whether the viewer
// is an officer there, and the rows NavGuild draws for it.
import type { Me } from '../account/api';
import type { CurrentCharacter } from '../current-character';
import { currentGuildOf } from '../character-selector/session-guild';
import { selectedCharacter } from '../account/hero-character';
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
 *  deployment offers support (`support`). */
export function navGuildRows(view: NavGuildView, support = false): readonly NavGuildRow[] {
  return GUILD_PAGES.filter(
    (page) => (page.officer !== true || view.officer) && (page.id !== 'support' || support),
  ).map((page) => ({
    page,
    href: guildPageHref(view.href, page, view.officer),
  }));
}

/** True for the row the address names: its path, and its hash where it is a tab. */
export function isGuildRowCurrent(row: NavGuildRow, pathname: string, hash: string): boolean {
  const [rowPath, rowHash = ''] = row.href.split('#');
  if (pathname.replace(/\/+$/, '') !== rowPath) return false;
  if (rowHash !== '') return hash === `#${rowHash}`;
  return hash === '' || hash === '#' || hash === `#${row.page.id}`;
}
