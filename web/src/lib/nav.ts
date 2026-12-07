// The one source of the side nav (plan 2026-12-06-left-nav-shell.md, mock
// design/mocks/leftnav/template.html): its sections of doors in the mock's order, the footer's
// doors, the viewer's guild sub-pages and "is this page current". components/shell/SideNav.astro
// renders from this and NavGuild.svelte from GUILD_PAGES; nav.test.ts asserts against it
// directly, so a reordering shows up as a data-level test failure rather than a markup diff.

import type { UiIconName } from './ui/ui-icons';

export interface NavItem {
  readonly label: string;
  readonly href: string;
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

const door = (label: string, href: string, icon: UiIconName): NavDoor => ({ label, href, icon });

export const NAV_SECTIONS: readonly NavSection[] = [
  {
    id: 'tools',
    doors: [
      door('Home', '/', 'home'),
      door('Best in slot', '/bis', 'bis'),
      door('Guides', '/guides', 'guides'),
      door('Tier list', '/tiers', 'tier-list'),
      door('Sim', '/sim', 'sim'),
      door('Planner', '/planner', 'planner'),
    ],
  },
  {
    id: 'logs',
    label: 'Logs',
    doors: [
      door('Upload a log', '/logs', 'upload'),
      door('Your reports', '/reports', 'logs'),
      door('Rankings', '/rankings', 'rankings'),
    ],
  },
  {
    id: 'guilds',
    label: 'Guilds',
    doors: [
      door('Recruiting guilds', '/guild', 'guild'),
      door('Looking for guild', '/looking-for-guild', 'search'),
    ],
  },
];

/** Get set up: the nav footer's door, the footer's link and the guild claim flow's link. */
export const SETUP_NAV_ITEM: NavItem = { label: 'Get set up', href: '/setup' };

export const NAV_FOOTER: readonly NavDoor[] = [
  { ...SETUP_NAV_ITEM, icon: 'setup' },
  door('Account', '/account', 'account'),
];

/** The viewer's guild's sub-pages under its name in the nav. Support shows only where the
 *  deployment offers it (NavGuild reads the guild's support first). */
export type GuildPageId =
  | 'overview'
  | 'raids'
  | 'roster'
  | 'applications'
  | 'loot'
  | 'readiness'
  | 'analytics'
  | 'support'
  | 'settings';

export interface GuildPage {
  readonly id: GuildPageId;
  readonly label: string;
  readonly icon: UiIconName;
  /** Shown to officers only. */
  readonly officer?: true;
}

export const GUILD_PAGES: readonly GuildPage[] = [
  { id: 'overview', label: 'Overview', icon: 'guild' },
  { id: 'raids', label: 'Raid nights', icon: 'planner' },
  { id: 'roster', label: 'Roster', icon: 'character' },
  { id: 'applications', label: 'Applications', icon: 'paste-export' },
  { id: 'loot', label: 'Loot council', icon: 'bis' },
  { id: 'readiness', label: 'Readiness', icon: 'target' },
  { id: 'analytics', label: 'Analytics', icon: 'rankings', officer: true },
  { id: 'support', label: 'Support', icon: 'premium' },
  { id: 'settings', label: 'Settings', icon: 'manage', officer: true },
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
 * (`/planner` does not match `/plannerx`); Home is current on `/` alone.
 */
export function isCurrent(item: NavItem, path: string): boolean {
  if (item.href === '/') return path === '/';
  return path === item.href || path.startsWith(`${item.href}/`);
}
