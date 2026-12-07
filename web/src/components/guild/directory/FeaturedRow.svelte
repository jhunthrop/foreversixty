<!-- web/src/components/guild/directory/FeaturedRow.svelte -->
<!-- The Featured row above the results (spec 2026-12-06, level III): up to 3 level III guilds that
     fit the viewer's filters, rotated daily by the API. They are also listed in their place below.
     Nothing at all when none qualifies. -->
<script lang="ts">
  import type { DirectoryGuild } from '../../../lib/guild/directory';
  import GuildCard from './GuildCard.svelte';

  let { guilds, fits = false }: { guilds: readonly DirectoryGuild[]; fits?: boolean } = $props();
</script>

{#if guilds.length > 0}
  <section aria-label="Featured guilds" class="flex flex-col gap-3" data-testid="directory-featured">
    <div class="grid grid-cols-[repeat(auto-fill,minmax(310px,1fr))] gap-4">
      {#each guilds as guild (guild.guild_id)}
        <GuildCard {guild} featured fits={fits && guild.schedule_matched} />
      {/each}
    </div>
  </section>
{/if}
