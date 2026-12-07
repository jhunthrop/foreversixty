<!-- web/src/components/home/FeaturedGuilds.svelte -->
<!-- The home page's Featured places (spec 2026-12-06, level II): up to 4 recruiting guilds at
     support level II or III, rotated daily by the API (GET /v1/guilds/featured), as the same
     recruiting cards the directory shows. Nothing at all, no heading, while loading, on a failure
     or with none: an empty Featured panel would only advertise its own absence. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { HOME_FEATURED, fetchFeatured, type DirectoryGuild } from '../../lib/guild/directory';
  import Section from '../ui/Section.svelte';
  import GuildCard from '../guild/directory/GuildCard.svelte';

  let {
    guilds: given = null,
    load = fetchFeatured,
  }: {
    /** The guilds, when a test hands them in; the island reads its own on mount. */
    guilds?: DirectoryGuild[] | null;
    load?: () => Promise<DirectoryGuild[]>;
  } = $props();

  // svelte-ignore state_referenced_locally
  let guilds = $state<DirectoryGuild[]>(given ?? []);

  onMount(() => {
    if (given !== null) return;
    load()
      .then((rows) => (guilds = rows.slice(0, HOME_FEATURED)))
      .catch(() => (guilds = []));
  });
</script>

{#if guilds.length > 0}
  <Section
    title="Featured guilds"
    action={{ label: 'All recruiting guilds', href: '/guild' }}
    testid="home-featured-guilds"
  >
    <div class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
      {#each guilds.slice(0, HOME_FEATURED) as guild (guild.guild_id)}
        <GuildCard {guild} />
      {/each}
    </div>
  </Section>
{/if}
