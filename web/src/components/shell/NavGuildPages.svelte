<!-- web/src/components/shell/NavGuildPages.svelte -->
<!-- NavGuild's markup for one guild (pure: its view and the address in, no data read), so it
     renders on the server and in tests: the crest and name as a door to the guild page, then its
     sub-pages on the indented hairline (only on the guild's own pages, so on every other page the
     nav stays short enough for Support and Account at a laptop height), the one the address names
     current. `support` (the phone drawer's support card, top bar spec 8.2) sits directly under the
     guild's door, so it is the first thing under the guild and never below the fold. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from '../ui/Icon.svelte';
  import { UI_ICONS } from '../../lib/ui/ui-icons';
  import {
    isGuildDoorCurrent,
    isGuildRowCurrent,
    isOnGuildPages,
    navGuildRows,
    type NavGuildView,
  } from '../../lib/shell/nav-guild';

  let {
    view,
    pathname,
    hash,
    support,
    supportOn = false,
  }: {
    view: NavGuildView;
    pathname: string;
    hash: string;
    support?: Snippet<[NavGuildView]>;
    /** The deployment offers guild support: the Support page shows. */
    supportOn?: boolean;
  } = $props();

  const rows = $derived(isOnGuildPages(view, pathname) ? navGuildRows(view, supportOn) : []);
</script>

<div class="nav-guild" data-testid="nav-guild">
  <a
    href={view.href}
    class="door"
    aria-current={isGuildDoorCurrent(view, pathname, hash) ? 'page' : undefined}
    data-testid="nav-guild-door"
  >
    {#if view.crestUrl !== null}
      <img class="crest" src={view.crestUrl} width="22" height="22" alt="" />
    {:else}
      <Icon icon={UI_ICONS.guild} size={22} />
    {/if}
    <span class="door-label">{view.name}</span>
  </a>
  {#if support}{@render support(view)}{/if}
  {#if rows.length > 0}
    <div class="subs" data-testid="nav-guild-subs">
      {#each rows as row (row.page.id)}
        <a
          href={row.href}
          class="door"
          data-guild-page={row.page.id}
          aria-current={isGuildRowCurrent(row, pathname, hash) ? 'page' : undefined}
        >
          <Icon icon={UI_ICONS[row.page.icon]} size={18} />
          <span class="door-label">{row.page.label}</span>
        </a>
      {/each}
    </div>
  {/if}
</div>
