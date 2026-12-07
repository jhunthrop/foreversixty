<!-- web/src/components/guild/GuildAnalytics.svelte -->
<!-- The officers' Analytics tab (plan 2026-12-06-guild-analytics-and-previews, task 2): the last 30
     days of guild page views and how often the recruiting card was shown, applications started, the
     chart's legend and a tooltip per day (hover, focus with the arrow keys, or a tap), the class and
     spec mix of signed-in viewers (applications started links to the Applications page) (a class shows from 3 viewers) and how the guild's page views
     compare with the other recruiting guilds on its realm type. Level II and III; below, one line
     naming the level that opens it and a link to the Support tab. Counted first-party only. -->
<script lang="ts">
  import {
    classRows,
    compareLine,
    compareRatio,
    dayBarLine,
    dayBars,
    SERIES,
    lockedLine,
    supportHref,
    type GuildAnalytics,
  } from '../../lib/guild/analytics';
  import { guildApplicationsHref } from '../../lib/characters';
  import { grouped } from '../../lib/format/number';
  import { LINK, classColor } from '../../lib/ui/primitives';
  import Section from '../ui/Section.svelte';
  import StatTile from '../ui/StatTile.svelte';
  import Meter from '../ui/Meter.svelte';
  import EmptyState from '../ui/EmptyState.svelte';
  import Overlay from '../ui/Overlay.svelte';

  let { analytics, guildPath }: { analytics: GuildAnalytics; guildPath: string } = $props();

  const bars = $derived(dayBars(analytics.days ?? []));
  const classes = $derived(classRows(analytics.classes ?? []));
  const ratio = $derived(analytics.compare === undefined ? null : compareRatio(analytics.compare));

  /** The day whose tooltip shows: hovered, focused or tapped; null with none. */
  let active = $state<number | null>(null);
  /** The one bar in the tab order (roving): the last day until the officer moves. */
  let focusIndex = $state<number | null>(null);
  const tabStop = $derived(focusIndex ?? bars.length - 1);
  let chart = $state<HTMLDivElement | undefined>(undefined);
  const TIP_ID = 'guild-analytics-tip';

  function moveFocus(event: KeyboardEvent, index: number): void {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const to = event.key === 'Home' ? 0 : event.key === 'End' ? bars.length - 1 : index + step;
    if (to === index || to < 0 || to >= bars.length) return;
    event.preventDefault();
    focusIndex = to;
    active = to;
    chart?.querySelectorAll<HTMLButtonElement>('button')[to]?.focus();
  }

  /** The tooltip's left edge: centred on its bar, kept inside the chart. */
  const tipLeft = (index: number): string =>
    `clamp(0px, calc(${((index + 0.5) / Math.max(1, bars.length)) * 100}% - 110px), calc(100% - 220px))`;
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
        label="Times your card was shown"
        testid="guild-analytics-card"
      />
      <StatTile
        value={grouped(analytics.applications)}
        label="Applications started"
        testid="guild-analytics-apps"
      >
        {#snippet note()}<a
            class="{LINK} text-[13px]"
            href={guildApplicationsHref(guildPath)}
            data-testid="guild-analytics-apps-link">Review</a
          >{/snippet}
      </StatTile>
    </div>

    <Section title="Views by day" boxed>
      <div
        class="text-muted mb-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px]"
        data-testid="guild-analytics-legend"
      >
        <span class="inline-flex items-center gap-2"
          ><i class="bg-accent inline-block size-[10px] rounded-[2px]"></i>{SERIES.page}</span
        >
        <span class="inline-flex items-center gap-2"
          ><i class="bg-accent/35 inline-block size-[10px] rounded-[2px]"></i>{SERIES.card}</span
        >
      </div>
      <div class="relative">
        {#if active !== null && bars[active] !== undefined}
          <Overlay
            id={TIP_ID}
            class="pointer-events-none absolute bottom-[calc(100%+6px)] z-10 w-[220px] px-3 py-2 text-[13px]"
            style="left: {tipLeft(active)}"
            testid="guild-analytics-tip"
          >
            {dayBarLine(bars[active])}
          </Overlay>
        {/if}
        <div
          bind:this={chart}
          class="flex h-[140px] items-end gap-[3px] px-1"
          role="list"
          aria-label="Views by day"
          onmouseleave={() => (active = null)}
        >
          {#each bars as bar, i (bar.day)}
            <div class="flex h-full min-w-0 flex-1" role="listitem">
              <button
                type="button"
                class="flex h-full w-full min-w-0 flex-col justify-end rounded-[2px] hover:bg-white/[.05] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--color-gold)"
                tabindex={i === tabStop ? 0 : -1}
                aria-label={dayBarLine(bar)}
                aria-describedby={active === i ? TIP_ID : undefined}
                onmouseenter={() => (active = i)}
                onfocus={() => {
                  active = i;
                  focusIndex = i;
                }}
                onblur={() => (active = null)}
                onclick={() => (active = active === i ? null : i)}
                onkeydown={(event) => moveFocus(event, i)}
                data-testid="guild-analytics-bar"
              >
                <span class="bg-accent/35 block rounded-t-[2px]" style:height="{bar.cardHeight * 100}%"
                ></span>
                <span class="bg-accent block" style:height="{bar.pageHeight * 100}%"></span>
              </button>
            </div>
          {/each}
        </div>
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
            <li class="grid grid-cols-[120px_1fr_48px] items-center gap-x-3 gap-y-1 text-[14px]">
              <span class="font-bold" style:color={classColor(row.class)}>{row.name}</span>
              <span class="min-w-0"
                ><Meter value={row.share} tone="class" color={classColor(row.class)} /></span
              >
              <span class="text-strong text-right tabular-nums">{grouped(row.viewers)}</span>
              {#if row.specs !== ''}<span
                  class="text-muted col-span-3 text-[12px] md:col-span-1 md:col-start-2 md:truncate"
                  >{row.specs}</span
                >{/if}
            </li>
          {/each}
        </ul>
      {/if}
    </Section>
  </div>
{/if}
