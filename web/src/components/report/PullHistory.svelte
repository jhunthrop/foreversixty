<!-- web/src/components/report/PullHistory.svelte -->
<!-- The night's pull history (raid log spec 2026-12-09 section 2): one panel per boss in the order
     first pulled, a StatTable row per pull: the pull (a button that opens it) with the Best or Reset
     tag and the first death under it, a Meter of how far the boss got, then Result, Boss %, Time and
     Deaths. A boss % the log does not carry is the site's empty figure, never a guess. -->
<script lang="ts">
  import {
    firstDeathLine,
    historyMeta,
    PULL_COLUMNS,
    pullFigures,
    pullPhoneLine,
    type BossHistory,
    type PullRow,
  } from '../../lib/report/pulls';
  import Meter from '../ui/Meter.svelte';
  import Section from '../ui/Section.svelte';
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

  /** How far the boss got: none drawn without a boss %. */
  const progress = (row: PullRow): number | undefined =>
    row.bossPct === undefined ? undefined : 1 - row.bossPct / 100;

  const bestPullOf = (history: BossHistory): PullRow | undefined =>
    history.pulls.find((row) => row.index === history.best);
</script>

<div class="contents" data-testid="pull-history">
  {#each histories as history (history.name)}
    {@const best = bestPullOf(history)}
    <Section
      title={history.name}
      meta={historyMeta(history)}
      panel
      flush
      testid={`pull-history-${history.name}`}
    >
      {#snippet head()}
        {#if best !== undefined}<button
            type="button"
            class="text-gold text-[14px] font-semibold hover:underline"
            data-testid="pull-history-best"
            onclick={() => onSelect(best.index)}>Best: pull {best.pull} ›</button
          >{/if}
      {/snippet}
      <StatTable columns={PULL_COLUMNS} nameHead="Pull" icons={false} label={`${history.name} pulls`}>
        {#each history.pulls as row (row.index)}
          {@const value = progress(row)}
          <StatRow figures={pullFigures(row)} phone={pullPhoneLine(row)} testid={`pull-row-${row.index}`}>
            {#snippet name()}<span class="inline-flex items-center gap-2"
                ><button
                  type="button"
                  class="text-strong text-left font-bold hover:underline"
                  title="Open this pull"
                  onclick={() => onSelect(row.index)}>Pull {row.pull}</button
                >{#if row.index === history.best}<Tag tone="gold" testid="pull-best">Best</Tag>{/if}</span
              >{/snippet}
            {#snippet sub()}{#if row.firstDeath !== undefined}<i
                  class="not-italic"
                  data-testid="pull-first-death">{firstDeathLine(row.firstDeath)}</i
                >{/if}{/snippet}
            {#snippet meter()}{#if value !== undefined}<Meter
                  {value}
                  tone={row.result === 'kill' ? 'kill' : 'accent'}
                />{/if}{/snippet}
          </StatRow>
        {/each}
      </StatTable>
    </Section>
  {/each}
</div>
