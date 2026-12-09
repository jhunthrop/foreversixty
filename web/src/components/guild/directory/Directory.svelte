<!-- web/src/components/guild/directory/Directory.svelte -->
<!-- Find a guild (plan 2026-12-06-recruiting-guilds, task 3; persona gate 2026-12-06): the
     answer first. The count, then the results grid (up to 3 Featured guilds first in their framed
     cards, then the ranked cards, every card one width) with the filters alone in a sticky 340 px
     rail beside it from 1024 px. The page's own panels (`aside`) follow the list as one
     full-width row at one height: three across from 1280 px, two (then one) below, so no rail column runs empty beside the list. Below
     1024 the filters sit behind one "Filters · n" button that opens the shared Sheet. The Featured guilds are not repeated in the ranked list (the API leaves them out), so
     the count matches the cards. The filters live in the page URL, so a filtered list is a link;
     with none in the URL the list opens on the current character's class. The viewer's zone rides
     every read. Filters that match nothing say so and offer to clear them. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import {
    DIRECTORY_PAGE,
    EMPTY_FILTERS,
    countWords,
    defaultFilters,
    directoryPages,
    fetchDirectory,
    filterCount,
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
  import Sheet from '../../ui/Sheet.svelte';
  import Skeleton from '../../ui/Skeleton.svelte';
  import DirectoryFiltersPanel from './DirectoryFilters.svelte';
  import GuildCard from './GuildCard.svelte';

  let {
    load = fetchDirectory,
    tz = viewerZone(),
    currentClass = () => null,
    aside,
  }: {
    /** The read; a test hands one in. */
    load?: (filters: DirectoryFilters, tz: string) => Promise<Directory>;
    tz?: string;
    /** The current character's class slug, the default class filter; null with no character. */
    currentClass?: () => string | null;
    /** The page's own panels: one full-width row after the results. */
    aside?: Snippet;
  } = $props();

  let filters = $state<DirectoryFilters>({ ...EMPTY_FILTERS, days: [] });
  let result = $state<Directory | null>(null);
  let status = $state<'loading' | 'ready' | 'failed'>('loading');
  let sheetOpen = $state(false);
  let ticket = 0;

  const fits = $derived(filters.days.length > 0);
  const filtered = $derived(hasFilters(filters));
  const setCount = $derived(filterCount(filters));
  const pages = $derived(result === null ? 1 : directoryPages(result, DIRECTORY_PAGE));
  const featured = $derived(result !== null && filters.page === 1 ? result.featured : []);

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

  function clearAll(): void {
    apply({ ...EMPTY_FILTERS, days: [] });
  }

  onMount(() => {
    filters = defaultFilters(filtersFromSearch(window.location.search), currentClass());
    void read();
  });
</script>

{#snippet panel(idPrefix: string)}
  <DirectoryFiltersPanel {filters} onChange={apply} {idPrefix} />
{/snippet}

<section class="flex flex-col gap-4" aria-label="Find a guild" data-testid="guild-directory">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-wrap items-baseline gap-2.5" role="status">
      {#if result !== null}
        <span class="font-title text-cream text-[22px] leading-7" data-testid="directory-count"
          >{result.total}</span
        >
        <span class="text-muted text-[15px]" data-testid="directory-count-words"
          >{countWords(result.total, filtered)}</span
        >
      {/if}
    </div>
    <span class="lg:hidden">
      <Button tone="secondary" size="sm" onclick={() => (sheetOpen = true)} testid="directory-filters-open"
        >{setCount > 0 ? `Filters · ${setCount}` : 'Filters'}</Button
      >
    </span>
  </div>
  <div class="directory-body">
    <div class="flex min-w-0 flex-col gap-4">
      {#if status === 'failed'}
        <LoadError
          message="Could not load the recruiting guilds."
          onRetry={() => void read()}
          testid="directory-error"
        />
      {:else if status === 'loading' && result === null}
        <Skeleton lines={6} rowHeight="h-24" label="Loading recruiting guilds" testid="directory-skeleton" />
      {:else if result !== null && result.guilds.length === 0 && featured.length === 0}
        <EmptyState
          message={filtered ? 'No recruiting guild fits these filters.' : 'No guild is recruiting yet.'}
          fill={filtered ? 'Fewer days or any class usually finds some.' : undefined}
          testid="directory-empty"
        >
          {#if filtered}
            <Button tone="secondary" onclick={clearAll} testid="directory-empty-clear">Clear filters</Button>
          {/if}
        </EmptyState>
      {:else if result !== null}
        {#if result.guilds.length > 0 || featured.length > 0}
          <div
            class="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4"
            data-testid="directory-results"
          >
            <!-- The Featured guilds (level III, up to 3, rotated daily by the API and left out of
                 the ranked list) lead the grid in their framed cards, at the cards' own width. -->
            {#if featured.length > 0}
              <div
                class="contents"
                role="group"
                aria-label="Featured guilds"
                data-testid="directory-featured"
              >
                {#each featured as guild (guild.guild_id)}
                  <GuildCard {guild} featured fits={fits && guild.schedule_matched} />
                {/each}
              </div>
            {/if}
            {#each result.guilds as guild (guild.guild_id)}
              <GuildCard {guild} fits={fits && guild.schedule_matched} />
            {/each}
          </div>
        {/if}
        {#if pages > 1}
          <nav
            class="flex items-center justify-center gap-3"
            aria-label="Pages"
            data-testid="directory-paging"
          >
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
    <div class="directory-rail max-lg:hidden">
      <Plate flush={false} label="Filters" testid="directory-filters-panel">
        {@render panel('directory')}
      </Plate>
    </div>
  </div>
  {#if aside}
    <div class="directory-below" data-testid="directory-below">{@render aside()}</div>
  {/if}
  <Sheet
    open={sheetOpen}
    title="Filters"
    onclose={() => (sheetOpen = false)}
    testid="directory-filters-sheet"
  >
    {@render panel('directory-sheet')}
    {#snippet foot()}
      <Button tone="primary" onclick={() => (sheetOpen = false)} testid="directory-filters-done"
        >{result === null
          ? 'Show guilds'
          : `Show ${result.total} ${result.total === 1 ? 'guild' : 'guilds'}`}</Button
      >
    {/snippet}
  </Sheet>
</section>

<style>
  .directory-body {
    display: grid;
    gap: 22px;
    align-items: start;
  }
  /* The panels under the results stand at one height, side by side. */
  .directory-below {
    display: grid;
    gap: 22px;
    align-items: stretch;
  }
  .directory-below > :global(.ui-section-panel) {
    display: flex;
    flex-direction: column;
  }
  .directory-below > :global(.ui-section-panel) > :global([data-region='plate']) {
    flex: 1;
  }
  @media (width >= 768px) {
    .directory-below {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (width >= 1024px) {
    .directory-body {
      grid-template-columns: minmax(0, 1fr) 340px;
      column-gap: 28px;
    }
    .directory-rail {
      position: sticky;
      top: 16px;
    }
  }
  @media (width >= 1280px) {
    .directory-below {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
</style>
