<!-- web/src/components/guild/GuildTitleMarks.svelte -->
<!-- The marks beside a guild's name in its header, on every guild page: the support level's painted
     badge and, from level I, the guild tag ("<OLY>"). Nothing below level I. -->
<script lang="ts">
  import { tagLabel } from '../../lib/guild/header-api';
  import { hasLevelPerks } from '../../lib/support';
  import SupportBadge from '../support/SupportBadge.svelte';

  let { level, tag = null }: { level: number; tag?: string | null } = $props();

  const label = $derived(hasLevelPerks(level) ? tagLabel(tag) : '');
</script>

{#if hasLevelPerks(level)}
  <span class="inline-flex items-center gap-2">
    <SupportBadge {level} size={32} testid="guild-support-badge" />
    {#if label !== ''}<span class="text-muted text-[16px] font-semibold" data-testid="guild-header-tag"
        >{label}</span
      >{/if}
  </span>
{/if}
