<!-- web/src/components/support/SupportPerks.svelte -->
<!-- "Yours from your first boost": the level I badge and the perks every supporter gets, as plain
     lines (no check glyphs; the list says what you get, not that you have it). One component for the
     guild Support tab and /support so the two cannot drift. Perks come from data/support.json. -->
<script lang="ts">
  import { SUPPORT } from '../../lib/support';
  import SupportBadge from './SupportBadge.svelte';
</script>

<div class="flex items-start gap-4 py-2">
  <span class="shrink-0">
    <SupportBadge level={1} size={28} />
  </span>
  <ul class="m-0 flex list-none flex-col gap-2 p-0 text-[14px] leading-5" data-testid="support-perks-all">
    {#each SUPPORT.perks.all ?? [] as perk (perk)}
      <li>{perk}</li>
    {/each}
  </ul>
</div>
