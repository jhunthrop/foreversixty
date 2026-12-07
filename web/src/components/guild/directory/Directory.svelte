<!-- web/src/components/guild/directory/Directory.svelte -->
<!-- Recruiting guilds (plan 2026-12-06-recruiting-guilds, task 3; design/mocks/leftnav): the
     filters in a left column from 1280 px and stacked above the results under it, the count, the
     Featured row, the cards ranked by support level, then fit, then recency, and paging at the
     bottom. The filters live in the page URL, so a filtered list is a link; the viewer's zone rides
     every read. Filters that match nothing say so and offer to clear them. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import {
    DIRECTORY_PAGE,
    EMPTY_FILTERS,
    fetchDirectory,
    filtersFromSearch,
    filtersToSearch,
    hasFilters,
    type Directory,
    type DirectoryFilters,
  } from '../../../lib/guild/directory';
  import { viewerZone } from '../../../lib/dates';
  import Button from '../../ui/Button.svelte';
  import EmptyState from '../../ui/EmptyState.svelte';
  import LoadError from '../../ui/LoadError.svelte';
  import Plate from '../../ui/Plate.svelte';
  import Skeleton from '../../ui/Skeleton.svelte';
  import DirectoryFiltersPanel from './DirectoryFilters.svelte';
  import FeaturedRow from './FeaturedRow.svelte';
  import GuildCard from './GuildCard.svelte';

  let {
    load = fetchDirectory,
    tz = viewerZone(),
  }: {
    /** The read; a test hands one in. */
    load?: (filters: DirectoryFilters, tz: string) => Promise<Directory>;
    tz?: string;
  } = $props();

  let filters = $state<DirectoryFilters>({ ...EMPTY_FILTERS, days: [] });
  let result = $state<Directory | null>(null);
  let status = $state<'loading' | 'ready' | 'failed'>('loading');
  let ticket = 0;

  const fits = $derived(filters.days.length > 0);
  const pages = $derived(result === null ? 1 : Math.max(1, Math.ceil(result.total / DIRECTORY_PAGE)));

  async function read(): Promise<void> {
    const mine = ++ticket;
    status = 'loading';
    try {
      const answer = await load($state.snapshot(filters), tz);
      if (mine !== ticket) return;
      result = answer;
      status = 'ready';
    } catch {
      if (mine === ticket) status = 'failed';
    }
  }

  function apply(next: DirectoryFilters): void {
    filters = next;
    const search = filtersToSearch(next);
    window.history.replaceState(null, '', `${window.location.pathname}${search === '' ? '' : `?${search}`}`);
    void read();
  }

  onMount(() => {
    filters = filtersFromSearch(window.location.search);
    void read();
  });
</script>

<section class="directory" aria-label="Recruiting guilds" data-testid="guild-directory">
  <Plate flush={false} label="Filters" testid="directory-filters-panel">
    <DirectoryFiltersPanel {filters} onChange={apply} />
  </Plate>
  <div class="flex min-w-0 flex-col gap-4">
    <div class="flex flex-wrap items-baseline gap-2.5" role="status">
      {#if result !== null}
        <span class="font-title text-cream text-[22px] leading-7" data-testid="directory-count"
          >{result.total}</span
        >
        <span class="text-muted text-[15px]"
          >{result.total === 1 ? 'guild recruiting' : 'guilds recruiting'}{fits ? ' on your nights' : ''},
          best fit first</span
        >
      {/if}
    </div>
    {#if status === 'failed'}
      <LoadError
        message="Could not load the recruiting guilds."
        onRetry={() => void read()}
        testid="directory-error"
      />
    {:else if status === 'loading' && result === null}
      <Skeleton lines={6} rowHeight="h-24" label="Loading recruiting guilds" testid="directory-skeleton" />
    {:else if result !== null && result.guilds.length === 0}
      <EmptyState
        message={hasFilters(filters)
          ? 'No recruiting guild fits these filters.'
          : 'No guild is recruiting yet.'}
        fill={hasFilters(filters) ? 'Fewer days or any class usually finds some.' : undefined}
        testid="directory-empty"
      >
        {#if hasFilters(filters)}
          <Button
            tone="secondary"
            onclick={() => apply({ ...EMPTY_FILTERS, days: [] })}
            testid="directory-empty-clear">Clear filters</Button
          >
        {/if}
      </EmptyState>
    {:else if result !== null}
      {#if filters.page === 1}<FeaturedRow guilds={result.featured} {fits} />{/if}
      <div class="grid grid-cols-[repeat(auto-fill,minmax(310px,1fr))] gap-4" data-testid="directory-results">
        {#each result.guilds as guild (guild.guild_id)}
          <GuildCard {guild} fits={fits && guild.schedule_matched} />
        {/each}
      </div>
      {#if pages > 1}
        <nav class="flex items-center justify-center gap-3" aria-label="Pages" data-testid="directory-paging">
          <Button
            tone="secondary"
            size="sm"
            disabled={filters.page <= 1}
            onclick={() => apply({ ...filters, page: filters.page - 1 })}>Previous</Button
          >
          <span class="text-muted text-[14px] tabular-nums">Page {filters.page} of {pages}</span>
          <Button
            tone="secondary"
            size="sm"
            disabled={filters.page >= pages}
            onclick={() => apply({ ...filters, page: filters.page + 1 })}>Next</Button
          >
        </nav>
      {/if}
    {/if}
  </div>
</section>

<style>
  .directory {
    display: grid;
    gap: 26px;
    align-items: start;
  }
  @media (width >= 1280px) {
    .directory {
      grid-template-columns: 260px minmax(0, 1fr);
    }
    .directory > :global(:first-child) {
      position: sticky;
      top: 16px;
    }
  }
</style>
