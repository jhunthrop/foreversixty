// The one source of the side nav (plan 2026-12-06-left-nav-shell.md, mock
// design/mocks/leftnav/template.html): its sections of doors in the mock's order, the viewer's
// guild sub-pages and "is this page current". components/shell/SideNav.astro
// renders from this and NavGuild.svelte from GUILD_PAGES; nav.test.ts asserts against it
// directly, so a reordering shows up as a data-level test failure rather than a markup diff.

import {
  sharedNavGuides,
  sharedNavPlanner,
  sharedNavRankings,
  sharedNavReports,
  sharedNavSim,
  sharedNavTierList,
  sharedNavUploadLog,
} from './copy/shared/nav.generated';
import type { UiIconName } from './ui/ui-icons';

export interface NavItem {
  readonly label: string;
  readonly href: string;
  /** Current on its own path alone, never a sub-path (`/guild` is the directory; `/guild/us/...`
   *  is a guild's own page). */
  readonly exact?: true;
}

/** A door in the side nav: its label leads with the owner's custom icon (lib/ui/ui-icons.ts). */
export interface NavDoor extends NavItem {
  readonly icon: UiIconName;
}

export type NavSectionId = 'tools' | 'logs' | 'guilds';

/** A group of doors; the tools lead with no heading, the others under a sentence-case label. */
export interface NavSection {
  readonly id: NavSectionId;
  readonly label?: string;
  readonly doors: readonly NavDoor[];
}

const door = (label: string, href: string, icon: UiIconName, exact?: true): NavDoor =>
  exact === undefined ? { label, href, icon } : { label, href, icon, exact };

/** The guild directory: the nav's door, and the bar's Boost for a player with no guild. */
export const FIND_A_GUILD_HREF = '/guild';

/** Your reports: the nav's door, marked on a report page only for the report's owner. */
export const YOUR_REPORTS_HREF = '/reports';

export const NAV_SECTIONS: readonly NavSection[] = [
  {
    id: 'tools',
    doors: [
      door('Home', '/', 'home'),
      door('Best in slot', '/bis', 'bis'),
      door(sharedNavGuides, '/guides', 'guides'),
      door(sharedNavTierList, '/tiers', 'tier-list'),
      door(sharedNavSim, '/sim', 'sim'),
      door(sharedNavPlanner, '/planner', 'planner'),
    ],
  },
  {
    id: 'logs',
    label: 'Logs',
    doors: [
      door(sharedNavUploadLog, '/logs', 'upload'),
      // Exact: a report page is anyone's, so it marks Your reports only once the viewer is its
      // owner (markDoorCurrent, from the report island).
      door(sharedNavReports, YOUR_REPORTS_HREF, 'logs', true),
      door(sharedNavRankings, '/rankings', 'rankings'),
    ],
  },
  {
    id: 'guilds',
    label: 'Guilds',
    doors: [
      door('Find a guild', FIND_A_GUILD_HREF, 'guild', true),
      door('Looking for guild', '/looking-for-guild', 'search'),
    ],
  },
];

/** Get set up: the guild claim flow's link (the account panel carries its own row). */
export const SETUP_NAV_ITEM: NavItem = { label: 'Get set up', href: '/setup' };

/** The guild's sections: the nav's guild pages and the guild page's tabs (GuildTabs.svelte). */
export type GuildSectionId =
  | 'overview'
  | 'raids'
  | 'roster'
  | 'progression'
  | 'applications'
  | 'loot'
  | 'readiness'
  | 'analytics'
  | 'support'
  | 'settings';

/** One name per guild section, the same in the nav and on the tab strip. */
export const GUILD_SECTION_LABELS: Readonly<Record<GuildSectionId, string>> = {
  overview: 'Overview',
  raids: 'Raids',
  roster: 'Roster',
  progression: 'Progression',
  applications: 'Applications',
  loot: 'Loot',
  readiness: 'Readiness',
  analytics: 'Analytics',
  support: 'Support',
  settings: 'Settings',
};

/** The viewer's guild's sub-pages under its name in the nav. Support shows only where the
 *  deployment offers it (NavGuild reads the guild's support first). */
export type GuildPageId = Exclude<GuildSectionId, 'progression'>;

export interface GuildPage {
  readonly id: GuildPageId;
  readonly label: string;
  readonly icon: UiIconName;
  /** Shown to officers only. */
  readonly officer?: true;
}

const page = (id: GuildPageId, icon: UiIconName, officer?: true): GuildPage =>
  officer === undefined
    ? { id, label: GUILD_SECTION_LABELS[id], icon }
    : { id, label: GUILD_SECTION_LABELS[id], icon, officer };

/** Overview is the guild's own door in the nav (its name), so NavGuild draws no row for it. */
export const GUILD_PAGES: readonly GuildPage[] = [
  page('overview', 'guild'),
  page('raids', 'planner'),
  page('roster', 'character'),
  page('applications', 'paste-export'),
  page('loot', 'bis'),
  page('readiness', 'target'),
  page('analytics', 'rankings', true),
  page('support', 'premium'),
  page('settings', 'manage', true),
];

/**
 * A guild page's link under the guild's own path (`/guild/us/normal/censored`). The tabs are
 * hashes on the one guild URL; Applications is a sub-route: the officers' list for an officer,
 * the recruiting card and its form for a member.
 */
export function guildPageHref(guildPath: string, page: GuildPage, officer: boolean): string {
  if (page.id === 'overview') return guildPath;
  if (page.id === 'applications') return `${guildPath}/${officer ? 'applications' : 'recruit'}`;
  return `${guildPath}#${page.id}`;
}

/**
 * True for the item's own page and any sub-path of it (`/guides/mage/fire` marks Guides), so a
 * tool's own sub-pages still mark its door. Never a different page that merely shares a prefix
 * (`/planner` does not match `/plannerx`); Home and an `exact` door are current on their own path
 * alone (the query, the hash and a trailing slash ignored).
 */
export function isCurrent(item: NavItem, path: string): boolean {
  const bare = path.split(/[?#]/)[0].replace(/(.)\/+$/, '$1');
  if (item.href === '/' || item.exact === true) return bare === item.href;
  return bare === item.href || bare.startsWith(`${item.href}/`);
}

/**
 * Marks the side nav's door to `href` current from the client, for a page the server renders the
 * same for everyone (a report is the viewer's own only once /v1/me says so).
 */
export function markDoorCurrent(href: string, root: ParentNode = document): void {
  for (const link of root.querySelectorAll<HTMLAnchorElement>(`a.door[href="${href}"]`))
    link.setAttribute('aria-current', 'page');
}
