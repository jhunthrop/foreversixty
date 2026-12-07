<!-- web/src/components/guild/GuildAnalytics.svelte -->
<!-- The officers' Analytics tab (plan 2026-12-06-guild-analytics-and-previews, task 2): the last 30
     days of guild page views and recruiting card impressions, applications started, the class and
     spec mix of signed-in viewers (a class shows from 3 viewers) and how the guild's page views
     compare with the other recruiting guilds on its realm type. Level II and III; below, one line
     naming the level that opens it and a link to the Support tab. Counted first-party only. -->
<script lang="ts">
  import {
    classRows,
    compareLine,
    compareRatio,
    dayBars,
    lockedLine,
    supportHref,
    type GuildAnalytics,
  } from '../../lib/guild/analytics';
  import { grouped } from '../../lib/format/number';
  import { LINK, classColor } from '../../lib/ui/primitives';
  import Section from '../ui/Section.svelte';
  import StatTile from '../ui/StatTile.svelte';
  import Meter from '../ui/Meter.svelte';
  import EmptyState from '../ui/EmptyState.svelte';

  let { analytics, guildPath }: { analytics: GuildAnalytics; guildPath: string } = $props();

  const bars = $derived(dayBars(analytics.days ?? []));
  const classes = $derived(classRows(analytics.classes ?? []));
  const ratio = $derived(analytics.compare === undefined ? null : compareRatio(analytics.compare));
</script>

{#if analytics.locked}
  <p class="text-muted text-[14px] leading-[20px]" data-testid="guild-analytics-locked">
    {lockedLine(analytics.unlock_level ?? 2)}
    <a class={LINK} href={supportHref(guildPath)}>Open Support</a>
  </p>
{:else}
  <div class="flex flex-col gap-(--section-gap)" data-testid="guild-analytics">
    <div class="grid grid-cols-2 gap-3 md:grid-cols-3">
      <StatTile
        value={grouped(analytics.page_views)}
        label="Page views, 30 days"
        testid="guild-analytics-page"
      />
      <StatTile
        value={grouped(analytics.card_views)}
        label="Card impressions"
        testid="guild-analytics-card"
      />
      <StatTile
        value={grouped(analytics.applications)}
        label="Applications started"
        testid="guild-analytics-apps"
      />
    </div>

    <Section title="Views by day" meta="Page views over card impressions, one viewer a day" boxed>
      <div class="flex h-[140px] items-end gap-[3px] px-1" role="list" aria-label="Views by day">
        {#each bars as bar (bar.day)}
          <div
            class="flex h-full min-w-0 flex-1 flex-col justify-end"
            role="listitem"
            title="{bar.label}: {bar.page} page, {bar.card} card"
            aria-label="{bar.label}: {bar.page} page views, {bar.card} card impressions"
          >
            <span class="bg-accent/45 block rounded-t-[2px]" style:height="{bar.cardHeight * 100}%"></span>
            <span class="bg-accent block" style:height="{bar.pageHeight * 100}%"></span>
          </div>
        {/each}
      </div>
      <div class="text-muted mt-2 flex justify-between px-1 text-[12px]">
        <span>{bars[0]?.label ?? ''}</span>
        <span>{bars.at(-1)?.label ?? ''}</span>
      </div>
    </Section>

    {#if analytics.compare !== undefined}
      <Section title="How you compare" boxed>
        <p class="text-text text-[14px] leading-[20px]" data-testid="guild-analytics-compare">
          {compareLine(analytics.compare)}
        </p>
        {#if ratio !== null}
          <div class="mt-3 max-w-[420px]">
            <Meter
              value={ratio / 2}
              tone={ratio >= 1 ? 'kill' : 'gold'}
              label="Page views against the median"
            />
          </div>
        {/if}
      </Section>
    {/if}

    <Section title="Who looked" meta="Signed-in viewers' classes; a class shows from 3 viewers" boxed>
      {#if classes.length === 0}
        <EmptyState
          message="Not enough signed-in viewers yet."
          inset
          section
          testid="guild-analytics-classes-empty"
        />
      {:else}
        <ul class="flex flex-col gap-3" data-testid="guild-analytics-classes">
          {#each classes as row (row.class)}
            <li class="grid grid-cols-[120px_1fr_48px] items-center gap-3 text-[14px]">
              <span class="font-bold" style:color={classColor(row.class)}>{row.name}</span>
              <span class="flex min-w-0 flex-col gap-1">
                <Meter value={row.share} tone="class" color={classColor(row.class)} />
                {#if row.specs !== ''}<span class="text-muted truncate text-[12px]">{row.specs}</span>{/if}
              </span>
              <span class="text-strong text-right tabular-nums">{grouped(row.viewers)}</span>
            </li>
          {/each}
        </ul>
      {/if}
    </Section>
  </div>
{/if}
