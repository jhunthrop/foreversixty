<!-- web/src/components/guild/GuildRecords.svelte -->
<!-- Records: every officer, every state, as two link rows of the Records card (lib/guild/records). -->
<script lang="ts">
  import { RECORD_DOWNLOADS, exportHref } from '../../lib/guild/records';
  import SettingsRow from '../ui/SettingsRow.svelte';

  let { guildId }: { guildId: number } = $props();
</script>

<div data-testid="guild-records">
  {#each RECORD_DOWNLOADS as download (download.kind)}
    <SettingsRow
      open
      label={download.label}
      href={exportHref(guildId, download.kind)}
      testid={`guild-export-${download.kind}`}
    />
  {/each}
</div>
