<!-- web/src/components/report/PullHistory.svelte -->
<!-- The night's pull history (raid log spec 2026-12-09 section 2; AI-slop r6 MUST 1): one panel and
     one table, the Pull / Result / Boss / Time / Deaths heads drawn once. Each boss pulled more than
     once is a ruled group in the order first pulled: its name with the kills, wipes, resets, best
     wipe and time spent wiping, the boss % trend over the attempts, then a row per attempt (a button
     that opens it) with the Best tag, the first death, a Meter of how far the boss got and the four
     figures; resets are counted in the group's line, not listed. Every boss pulled once shares the
     group One pull each, a row per boss. A boss % the log does not carry is the empty figure, never
     a guess. -->
<script lang="ts">
  import {
    attemptsOf,
    bossAnchor,
    bossTrend,
    firstDeathLine,
    historyMeta,
    PULL_COLUMNS,
    pullFigures,
    pullPanels,
    pullPhoneLine,
    type BossHistory,
    type PullRow,
  } from '../../lib/report/pulls';
  import Meter from '../ui/Meter.svelte';
  import Section from '../ui/Section.svelte';
  import Spark from '../ui/Spark.svelte';
  import StatRow from '../ui/StatRow.svelte';
  import StatTable from '../ui/StatTable.svelte';
  import Tag from '../ui/Tag.svelte';

  let {
    histories,
    onSelect,
  }: {
    histories: readonly BossHistory[];
    onSelect: (index: number) => void;
  } = $props();

  const panels = $derived(pullPanels(histories));

  /** How far the boss got: none drawn without a boss %. */
  const progress = (row: PullRow): number | undefined =>
    row.bossPct === undefined ? undefined : 1 - row.bossPct / 100;

  /** The trend is worth a line from three attempts with a boss %. */
  const TREND_MIN = 3;
</script>

{#snippet firstDeath(row: PullRow)}{#if row.firstDeath !== undefined}<i
      class="not-italic"
      data-testid="pull-first-death">{firstDeathLine(row.firstDeath)}</i
    >{/if}{/snippet}

{#snippet bossMeter(row: PullRow)}{@const value = progress(row)}{#if value !== undefined}<Meter
      {value}
      tone={row.result === 'kill' ? 'kill' : 'accent'}
    />{/if}{/snippet}

{#snippet groupHead(title: string, meta: string, trend: readonly number[], anchor?: string)}
  <div id={anchor} class="pull-group scroll-mt-24" role="row">
    <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1" role="cell">
      <h3 class="pull-group-title">{title}</h3>
      {#if meta !== ''}<span class="text-small text-muted">{meta}</span>{/if}
      {#if trend.length >= TREND_MIN}<span
          class="ml-auto w-[96px] self-center"
          title={`Boss % by attempt: ${trend.map((pct) => pct.toFixed(1)).join(', ')}`}
          data-testid="pull-history-trend"><Spark values={trend} top={100} /></span
        >{/if}
    </div>
  </div>
{/snippet}

<Section title="Pull history" panel flush testid="pull-history">
  <StatTable columns={PULL_COLUMNS} nameHead="Pull" icons={false} label="Pull history">
    {#each panels as panel (panel.kind === 'boss' ? panel.history.name : 'singles')}
      {#if panel.kind === 'boss'}
        {@const history = panel.history}
        {@const attempts = attemptsOf(history)}
        <div class="contents" role="rowgroup" data-testid={`pull-history-${history.name}`}>
          {@render groupHead(
            history.name,
            historyMeta(history),
            bossTrend(history),
            bossAnchor(history.name),
          )}
          {#each attempts as row (row.index)}
            <StatRow figures={pullFigures(row)} phone={pullPhoneLine(row)} testid={`pull-row-${row.index}`}>
              {#snippet name()}<span class="inline-flex items-center gap-2"
                  ><button
                    type="button"
                    class="text-strong text-left font-bold hover:underline"
                    title="Open this pull"
                    onclick={() => onSelect(row.index)}>Pull {row.pull}</button
                  >{#if row.index === history.best && attempts.length > 1}<Tag tone="gold" testid="pull-best"
                      >Best</Tag
                    >{/if}</span
                >{/snippet}
              {#snippet sub()}{@render firstDeath(row)}{/snippet}
              {#snippet meter()}{@render bossMeter(row)}{/snippet}
            </StatRow>
          {/each}
        </div>
      {:else}
        <div class="contents" role="rowgroup" data-testid="pull-history-singles">
          {@render groupHead('One pull each', '', [])}
          {#each panel.histories as history (history.name)}
            {@const row = history.pulls[0]}
            <StatRow figures={pullFigures(row)} phone={pullPhoneLine(row)} testid={`pull-row-${row.index}`}>
              {#snippet name()}<button
                  type="button"
                  id={bossAnchor(history.name)}
                  class="text-strong scroll-mt-24 text-left font-bold hover:underline"
                  title="Open this pull"
                  onclick={() => onSelect(row.index)}>{history.name}</button
                >{/snippet}
              {#snippet sub()}{@render firstDeath(row)}{/snippet}
              {#snippet meter()}{@render bossMeter(row)}{/snippet}
            </StatRow>
          {/each}
        </div>
      {/if}
    {/each}
  </StatTable>
</Section>

<style>
  /* A boss's ruled head inside the one table: the name in the heading face over a groove, the
     rows under it. No frame of its own. */
  .pull-group {
    padding: 18px 16px 8px;
    border-bottom: 1px solid var(--color-groove);
  }
  .pull-group-title {
    font-family: var(--font-heading);
    font-size: 18px;
    line-height: 24px;
    font-weight: 400;
    letter-spacing: var(--tracking-heading);
    color: var(--color-cream);
  }
  /* One rule between a group's last row and the next group's head. */
  [role='rowgroup'] + [role='rowgroup'] > .pull-group {
    border-top: 1px solid var(--color-groove);
  }
</style>
