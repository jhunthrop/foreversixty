<!-- web/src/components/home/FeaturedGuilds.svelte -->
<!-- The home page's Featured places (spec 2026-12-06, level II): up to 3 recruiting guilds at
     support level II or III, rotated daily by the API (GET /v1/guilds/featured), as the same
     recruiting cards the directory shows. One row: all 3 from 1024 px, the first 2 below (side by
     side from 640, stacked under), so no card is ever left alone on a row. Nothing at all, no heading, while loading, on a failure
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

  /** Below 1024 px the row holds two. */
  const PHONE_FEATURED = 2;
  const shown = $derived(guilds.slice(0, HOME_FEATURED));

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
    <div
      class="featured-guilds"
      style:--featured-count={shown.length}
      style:--featured-narrow={Math.min(shown.length, PHONE_FEATURED)}
    >
      {#each shown as guild, i (guild.guild_id)}
        <div class={['flex min-w-0 [&>*]:flex-1', i >= PHONE_FEATURED && 'max-lg:hidden']}>
          <GuildCard {guild} />
        </div>
      {/each}
    </div>
  </Section>
{/if}

<style>
  .featured-guilds {
    display: grid;
    gap: 16px;
    grid-template-columns: minmax(0, 1fr);
  }
  @media (width >= 640px) {
    .featured-guilds {
      grid-template-columns: repeat(var(--featured-narrow), minmax(0, 1fr));
    }
  }
  @media (width >= 1024px) {
    .featured-guilds {
      grid-template-columns: repeat(var(--featured-count), minmax(0, 1fr));
    }
  }
</style>
