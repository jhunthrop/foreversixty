<!-- web/src/components/support/SupportProgress.svelte -->
<!-- The guild's support card in the side nav (NavGuild's `support` slot, mock design/mocks/leftnav
     `.prem`): the guild's name and level badge, the meter toward level III and one line, "4 supporters ·
     6 boosts · 4 more for level III". The whole card links to the guild's Support tab. Hidden on the
     icon rail (styles/shell.css). -->
<script lang="ts">
  import { progressPercent, supportSummary } from '../../lib/support';
  import type { SupportView } from '../../lib/support-api';
  import SupportBadge from './SupportBadge.svelte';

  let { name, href, view }: { name: string; href: string; view: SupportView } = $props();
</script>

<a class="nav-support" href={`${href}#support`} data-testid="nav-support">
  <span class="nav-support-name">
    <span class="nav-support-title">{name}</span>
    <SupportBadge level={view.level} size={20} />
  </span>
  <span class="nav-support-meter" aria-hidden="true">
    <i style:width={`${progressPercent(view.boosts)}%`}></i>
  </span>
  <span class="nav-support-line" data-testid="nav-support-line">
    {supportSummary(view.supporters.length, view.boosts)}
  </span>
</a>
