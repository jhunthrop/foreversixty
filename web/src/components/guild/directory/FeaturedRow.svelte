<!-- web/src/components/guild/directory/FeaturedRow.svelte -->
<!-- The Featured row above the results (spec 2026-12-06, level III): up to 3 level III guilds that
     fit the viewer's filters, rotated daily by the API and left out of the ranked list below. Its
     own row at the head of the results column, beside the filters: 3 across where they fit (each at least 300 px), else one row
     that scrolls sideways with snap points, so it is never 2 + 1 and never an empty slot. Nothing at
     all when none qualifies. -->
<script lang="ts">
  import type { DirectoryGuild } from '../../../lib/guild/directory';
  import GuildCard from './GuildCard.svelte';

  let { guilds, fits = false }: { guilds: readonly DirectoryGuild[]; fits?: boolean } = $props();
</script>

{#if guilds.length > 0}
  <section aria-label="Featured guilds" class="featured-row" data-testid="directory-featured">
    {#each guilds as guild (guild.guild_id)}
      <div class="featured-cell">
        <GuildCard {guild} featured fits={fits && guild.schedule_matched} />
      </div>
    {/each}
  </section>
{/if}

<style>
  .featured-row {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: thin;
    /* Room for the frames' outer line, which the scroll box would clip. */
    margin: -3px;
    padding: 3px;
  }
  /* A third of the row less the gaps, never under 300 px (a phone shows one and the next peeks). */
  .featured-cell {
    display: flex;
    flex: 1 0 max(min(300px, 86%), calc((100% - 32px) / 3));
    min-width: 0;
    max-width: calc((100% - 16px) / 2);
    scroll-snap-align: start;
  }
  .featured-cell > :global(*) {
    flex: 1;
    min-width: 0;
  }
</style>
