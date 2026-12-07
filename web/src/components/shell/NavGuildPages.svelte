<!-- web/src/components/shell/NavGuildPages.svelte -->
<!-- NavGuild's markup for one guild (pure: its view and the address in, no data read), so it
     renders on the server and in tests: the crest and name as a door to the guild page, then its
     sub-pages on the indented hairline, the one the address names current, then `support`. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from '../ui/Icon.svelte';
  import { UI_ICONS } from '../../lib/ui/ui-icons';
  import {
    isGuildDoorCurrent,
    isGuildRowCurrent,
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

  const rows = $derived(navGuildRows(view, supportOn));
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
  <div class="subs">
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
  {#if support}{@render support(view)}{/if}
</div>
