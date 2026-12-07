<!-- web/src/components/guild/GuildTabs.svelte -->
<!-- Guild control-centre spec §4.0/§7: the tab strip (Support joins where support is on), hash-anchored on the one guild
     URL (#roster, #raids, ...), never a separate route. Drawn by the shared TabStrip. -->
<script lang="ts" module>
  import { tabIdOfHash } from '../../lib/guild/raids-hash';
  import { GUILD_SECTION_LABELS } from '../../lib/nav';

  export type GuildTabId =
    | 'overview'
    | 'roster'
    | 'raids'
    | 'progression'
    | 'readiness'
    | 'loot'
    | 'analytics'
    | 'support'
    | 'settings';

  const TAB_ORDER: readonly GuildTabId[] = [
    'overview',
    'roster',
    'raids',
    'progression',
    'readiness',
    'loot',
    'analytics',
    'support',
    'settings',
  ];

  /** The tabs in order, each named as the side nav names the same page (lib/nav.ts). */
  export const GUILD_TABS: { id: GuildTabId; label: string }[] = TAB_ORDER.map((id) => ({
    id,
    label: GUILD_SECTION_LABELS[id],
  }));

  const PUBLIC_TABS: readonly GuildTabId[] = ['overview', 'raids', 'progression'];
  const MEMBER_TABS: readonly GuildTabId[] = [
    'overview',
    'roster',
    'raids',
    'progression',
    'readiness',
    'loot',
  ];
  const OFFICER_TABS: readonly GuildTabId[] = [...MEMBER_TABS, 'analytics', 'settings'];

  /** Spec §4.0's visibility matrix, stated once: which tab ids a role may ever reach,
   *  including by a stale/bookmarked hash (never a 403 page, never a tab rendered with its
   *  content withheld row by row). */
  export function tabsForRole(
    role: 'public' | 'member' | 'officer' | 'moderator',
    support = false,
  ): readonly GuildTabId[] {
    const base = role === 'public' ? PUBLIC_TABS : role === 'member' ? MEMBER_TABS : OFFICER_TABS;
    return support ? withSupport(base) : base;
  }

  /** Support is public (who supports a guild is shown to everyone) and shows only where the
   *  deployment offers it; it sits before Settings. */
  function withSupport(tabs: readonly GuildTabId[]): readonly GuildTabId[] {
    const settings = tabs.indexOf('settings');
    return settings === -1 ? [...tabs, 'support'] : [...tabs.slice(0, settings), 'support', 'settings'];
  }

  export function tabFromHash(hash: string, allowed: readonly GuildTabId[]): GuildTabId {
    const id = tabIdOfHash(hash);
    return (allowed as readonly string[]).includes(id) ? (id as GuildTabId) : allowed[0];
  }

  /** A hash change: one that names a tab (or none) routes; an in-page anchor that names no tab
   *  (Settings' `#billing`, `#discord`) keeps the open tab, so following it never unmounts it. */
  export function tabAfterHashChange(
    hash: string,
    allowed: readonly GuildTabId[],
    current: GuildTabId,
  ): GuildTabId {
    const id = tabIdOfHash(hash);
    const namesTab = id === '' || GUILD_TABS.some((tab) => tab.id === id);
    return namesTab ? tabFromHash(hash, allowed) : current;
  }
</script>

<script lang="ts">
  import TabStrip from '../ui/TabStrip.svelte';
  import { watchGuildSupport } from '../../lib/support-api';
  import type { TabItem } from '../../lib/ui/tabs';

  let {
    active,
    role,
    onSelect,
    hrefBase,
    support,
    guildId,
  }: {
    active: GuildTabId;
    role: 'public' | 'member' | 'officer' | 'moderator';
    /** The deployment offers guild support: the Support tab shows. Absent, a page under the guild
     *  (a raid, Applications) passes `guildId` and the strip reads the guild's support itself. */
    support?: boolean;
    guildId?: number | null;
    onSelect?: (tab: GuildTabId) => void;
    /** Off the guild page (a raid page): each tab is a plain link to the guild page's hash. */
    hrefBase?: string;
  } = $props();

  let supportRead = $state(false);
  $effect(() =>
    support === undefined
      ? watchGuildSupport(guildId, (view) => {
          supportRead = view !== null;
        })
      : undefined,
  );
  const supportOn = $derived(support ?? supportRead);

  const tabs = $derived<TabItem[]>(
    GUILD_TABS.filter((tab) => tabsForRole(role, supportOn).includes(tab.id)).map((tab) => ({
      id: tab.id,
      label: tab.label,
      href: `${hrefBase ?? ''}#${tab.id}`,
      testid: `guild-tab-${tab.id}`,
    })),
  );
</script>

<!-- The shared TabStrip (site alignment spec 2026-10-29 D3): in-page tabs on the guild page, where
     a click selects in place and the page routes the hash; link tabs to the guild page's hash
     off it (a raid page). It scrolls with the edge fades and keeps the current tab in view. -->
<TabStrip
  {tabs}
  {active}
  label="Guild sections"
  onSelect={onSelect === undefined ? undefined : (id) => onSelect(id as GuildTabId)}
  testid="guild-tabs"
/>
