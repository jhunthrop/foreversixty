<!-- web/src/components/support/SupportProgress.svelte -->
<!-- The guild's support card in the phone drawer (NavGuild's `support` slot, top bar spec
     2026-12-07-top-bar.md 8.2): directly under the guild's door, the phone's Boost control. The level
     badge and "Level II" (at level 0 the empty ring and "Boost"), the meter toward level III and
     "6 boosts · 4 more for level III". The whole card links to the guild's Support tab. From 1024
     the top bar's Boost control stands in for it (styles/shell.css hides it). -->
<script lang="ts">
  import { levelNumeral, progressPercent, supportCardLine } from '../../lib/support';
  import type { SupportView } from '../../lib/support-api';
  import { topbarCopy } from '../../lib/topbar/copy';
  import SupportBadge from './SupportBadge.svelte';

  let { href, view }: { href: string; view: SupportView } = $props();
</script>

<a class="nav-support" href={`${href}#support`} data-testid="nav-support">
  <span class="nav-support-name">
    {#if view.level > 0}<SupportBadge level={view.level} size={24} />{:else}<span
        class="boost-ring"
        aria-hidden="true"
      ></span>{/if}
    <span class="nav-support-title"
      >{view.level > 0 ? `Level ${levelNumeral(view.level)}` : topbarCopy.boost}</span
    >
  </span>
  <span class="nav-support-meter" aria-hidden="true">
    <i style:width={`${progressPercent(view.boosts)}%`}></i>
  </span>
  <span class="nav-support-line" data-testid="nav-support-line">{supportCardLine(view.boosts)}</span>
</a>
