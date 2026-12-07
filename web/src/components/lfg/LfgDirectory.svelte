<!-- web/src/components/lfg/LfgDirectory.svelte -->
<!-- Looking for guild (plan 2026-12-06-looking-for-guild, task 2; design/mocks/leftnav without the
     Live now strip): the band with "I'm looking too" ("Edit your listing", secondary, once the
     viewer has a live listing), the listing editor under it when opened (or on
     /looking-for-guild#looking), then the filters (behind a "Filters · n" Sheet below 1024 px, in a
     left column from 1280 px) beside the count,
     the player cards newest first and paging. The filters live in the page URL; the viewer's zone
     rides every read. An officer of a recruiting guild gets "Invite to apply" on every card. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { battlenetStartUrl, fetchMeOnce, type Me } from '../../lib/account/api';
  import { viewerZone } from '../../lib/dates';
  import {
    EMPTY_FILTERS,
    filtersFromSearch,
    filtersToSearch,
    hasFilters,
    type DirectoryFilters,
  } from '../../lib/guild/directory';
  import {
    LFG_PAGE,
    fetchLfg,
    fetchMyLfg,
    filterCount,
    hasLiveListing,
    inviteToApply,
    type LfgListing,
    type LfgPage,
    type MyLfg,
  } from '../../lib/lfg';
  import Button from '../ui/Button.svelte';
  import Sheet from '../ui/Sheet.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import LoadError from '../ui/LoadError.svelte';
  import Notice from '../ui/Notice.svelte';
  import Page from '../ui/Page.svelte';
  import PageHeader from '../ui/PageHeader.svelte';
  import Plate from '../ui/Plate.svelte';
  import Section from '../ui/Section.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import LfgEditor from './LfgEditor.svelte';
  import LfgFiltersPanel from './LfgFilters.svelte';
  import PlayerCard from './PlayerCard.svelte';

  let { tz = viewerZone() }: { tz?: string } = $props();

  const EDITOR_HASH = '#looking';

  let filters = $state<DirectoryFilters>({ ...EMPTY_FILTERS, days: [] });
  let result = $state<LfgPage | null>(null);
  let status = $state<'loading' | 'ready' | 'failed'>('loading');
  let editing = $state(false);
  let me = $state<Me | null | undefined>(undefined);
  let mine = $state<MyLfg | null>(null);
  let emailsOff = $state(false);
  let sheetOpen = $state(false);
  let ticket = 0;

  const listed = $derived(mine !== null && hasLiveListing(mine.listings));
  const filterTotal = $derived(filterCount(filters));
  const pages = $derived(result === null ? 1 : Math.max(1, Math.ceil(result.total / LFG_PAGE)));

  async function read(): Promise<void> {
    const mineTicket = ++ticket;
    status = 'loading';
    try {
      const answer = await fetchLfg($state.snapshot(filters), tz);
      if (mineTicket !== ticket) return;
      result = answer;
      status = 'ready';
    } catch {
      if (mineTicket === ticket) status = 'failed';
    }
  }

  function apply(next: DirectoryFilters): void {
    filters = next;
    const search = filtersToSearch(next);
    window.history.replaceState(null, '', `${window.location.pathname}${search === '' ? '' : `?${search}`}`);
    void read();
  }

  /** The viewer and their listings, read once: the header action and the editor both need them. */
  async function loadMine(): Promise<void> {
    if (me !== undefined) return;
    me = await fetchMeOnce().catch(() => null);
    if (me !== null) mine = await fetchMyLfg().catch(() => ({ listings: [], email_verified: false }));
  }

  function openEditor(): void {
    editing = true;
    void loadMine();
  }

  function listingsChanged(listings: LfgListing[]): void {
    if (mine !== null) mine = { ...mine, listings };
  }

  onMount(() => {
    filters = filtersFromSearch(window.location.search);
    emailsOff = new URLSearchParams(window.location.search).get('emails') === 'off';
    if (window.location.hash === EDITOR_HASH) openEditor();
    else void loadMine();
    void read();
  });
</script>

<div data-testid="lfg-page">
  {#snippet header()}
    <PageHeader title="Looking for guild" testid="lfg-head">
      {#snippet meta()}Players who want a guild, with the nights they can raid in your time zone{/snippet}
      {#snippet actions()}
        <Button tone={listed ? 'secondary' : 'primary'} onclick={openEditor} testid="lfg-looking-too"
          >{listed ? 'Edit your listing' : "I'm looking too"}</Button
        >
      {/snippet}
    </PageHeader>
  {/snippet}
  <Page {header} testid="lfg-directory-page">
    {#if emailsOff}
      <Notice tone="neutral" text="Match emails are off. Your listing stays up." testid="lfg-emails-off" />
    {/if}
    {#if editing}
      <Section title="Your listing" panel anchor="looking" testid="lfg-editor-section">
        {#if me === undefined || (me !== null && mine === null)}
          <Skeleton lines={4} label="Loading your characters" />
        {:else if me === null}
          <div class="flex flex-col items-start gap-3">
            <p class="text-text text-[14px]">Sign in to list a character as looking for a guild.</p>
            <Button href={battlenetStartUrl('/looking-for-guild#looking')}>Sign in with Battle.net</Button>
          </div>
        {:else if mine !== null}
          <LfgEditor characters={me.characters} {mine} {tz} onListings={listingsChanged} />
        {/if}
      </Section>
    {/if}
    <section class="lfg-dir" aria-label="Players looking for a guild" data-testid="lfg-directory">
      <div class="lfg-dir-filters">
        <Plate flush={false} label="Filters" testid="lfg-filters-panel">
          <LfgFiltersPanel {filters} onChange={apply} />
        </Plate>
      </div>
      <div class="lfg-dir-filter-button">
        <Button tone="secondary" onclick={() => (sheetOpen = true)} testid="lfg-filters-open"
          >{filterTotal === 0 ? 'Filters' : `Filters · ${filterTotal}`}</Button
        >
      </div>
      <Sheet open={sheetOpen} title="Filters" onclose={() => (sheetOpen = false)} testid="lfg-filters-sheet">
        <LfgFiltersPanel {filters} onChange={apply} idPrefix="lfg-sheet" />
        {#snippet foot()}
          <Button tone="primary" onclick={() => (sheetOpen = false)} testid="lfg-filters-done"
            >{result === null
              ? 'Show players'
              : `Show ${result.total} ${result.total === 1 ? 'player' : 'players'}`}</Button
          >
        {/snippet}
      </Sheet>
      <div class="flex min-w-0 flex-col gap-4">
        <div class="flex flex-wrap items-baseline gap-2.5" role="status">
          {#if result !== null}
            <span class="font-title text-cream text-[22px] leading-7" data-testid="lfg-count"
              >{result.total}</span
            >
            <span class="text-muted text-[15px]"
              >{result.total === 1 ? 'player looking' : 'players looking'}, newest first</span
            >
          {/if}
        </div>
        {#if status === 'failed'}
          <LoadError
            message="Could not load the players looking."
            onRetry={() => void read()}
            testid="lfg-error"
          />
        {:else if status === 'loading' && result === null}
          <Skeleton lines={6} rowHeight="h-24" label="Loading players" testid="lfg-skeleton" />
        {:else if result !== null && result.players.length === 0}
          <EmptyState
            message={hasFilters(filters) ? 'No one looking fits these filters.' : 'No one is looking yet.'}
            fill={hasFilters(filters) ? 'Fewer days or any class usually finds some.' : undefined}
            testid="lfg-empty"
          >
            {#if hasFilters(filters)}
              <Button tone="secondary" onclick={() => apply({ ...EMPTY_FILTERS, days: [] })}
                >Clear filters</Button
              >
            {/if}
          </EmptyState>
        {:else if result !== null}
          <div class="grid grid-cols-[repeat(auto-fill,minmax(310px,1fr))] gap-4" data-testid="lfg-results">
            {#each result.players as player (player.character.key)}
              <PlayerCard {player} inviteFrom={result.invite_from} onInvite={inviteToApply} />
            {/each}
          </div>
          {#if pages > 1}
            <nav class="flex items-center justify-center gap-3" aria-label="Pages" data-testid="lfg-paging">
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
  </Page>
</div>

<style>
  /* Below 1024 the filters fold behind one "Filters · n" button that opens the Sheet, so the
     players follow the header; from 1024 the panel sits above the list, from 1280 beside it at the
     Recruiting guilds rail width (340 px), so the seven day chips keep room for their labels. */
  .lfg-dir {
    display: grid;
    gap: 16px;
    align-items: start;
  }
  .lfg-dir-filters {
    display: none;
  }
  @media (width >= 1024px) {
    .lfg-dir {
      gap: 26px;
    }
    .lfg-dir-filters {
      display: block;
    }
    .lfg-dir-filter-button {
      display: none;
    }
  }
  @media (width >= 1280px) {
    .lfg-dir {
      grid-template-columns: 340px minmax(0, 1fr);
    }
    .lfg-dir-filters {
      position: sticky;
      top: 16px;
    }
  }
</style>
