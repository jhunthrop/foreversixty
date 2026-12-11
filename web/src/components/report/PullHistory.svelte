<!-- web/src/components/report/PullHistory.svelte -->
<!-- The night's pull history (raid log spec 2026-12-09 section 2): one panel per boss pulled more
     than once, in the order first pulled, a StatTable row per attempt: the pull (a button that opens
     it) with the Best tag and the first death under it, a Meter of how far the boss got, then Result,
     Boss %, Time and Deaths. The head carries the boss % trend over the attempts, and the meta the
     kills, wipes, resets, best wipe and the time spent wiping; resets are counted there, not listed.
     A run of bosses pulled once shares one light panel, a row per boss, no Best and no head row
     (AI-slop r5 items 1, 2 and 8). A boss % the log does not carry is the empty figure, never a guess. -->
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
  import { counted } from '../../lib/format/number';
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

  const bestPullOf = (history: BossHistory): PullRow | undefined =>
    history.pulls.find((row) => row.index === history.best);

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

<div class="contents" data-testid="pull-history">
  {#each panels as panel, panelIndex (panel.kind === 'boss' ? panel.history.name : `singles-${panelIndex}`)}
    {#if panel.kind === 'boss'}
      {@const history = panel.history}
      {@const best = bestPullOf(history)}
      {@const trend = bossTrend(history)}
      {@const attempts = attemptsOf(history)}
      <div id={bossAnchor(history.name)} class="scroll-mt-24">
        <Section
          title={history.name}
          meta={historyMeta(history)}
          panel
          flush
          testid={`pull-history-${history.name}`}
        >
          {#snippet head()}
            {#if trend.length >= TREND_MIN}<span
                class="w-[96px]"
                title={`Boss % by attempt: ${trend.map((pct) => pct.toFixed(1)).join(', ')}`}
                data-testid="pull-history-trend"><Spark values={trend} top={100} /></span
              >{/if}
            {#if best !== undefined && attempts.length > 1}<button
                type="button"
                class="text-gold text-[14px] font-semibold hover:underline"
                data-testid="pull-history-best"
                onclick={() => onSelect(best.index)}>Best: pull {best.pull}</button
              >{/if}
          {/snippet}
          <StatTable columns={PULL_COLUMNS} nameHead="Pull" icons={false} label={`${history.name} pulls`}>
            {#each attempts as row (row.index)}
              <StatRow figures={pullFigures(row)} phone={pullPhoneLine(row)} testid={`pull-row-${row.index}`}>
                {#snippet name()}<span class="inline-flex items-center gap-2"
                    ><button
                      type="button"
                      class="text-strong text-left font-bold hover:underline"
                      title="Open this pull"
                      onclick={() => onSelect(row.index)}>Pull {row.pull}</button
                    >{#if row.index === history.best && attempts.length > 1}<Tag
                        tone="gold"
                        testid="pull-best">Best</Tag
                      >{/if}</span
                  >{/snippet}
                {#snippet sub()}{@render firstDeath(row)}{/snippet}
                {#snippet meter()}{@render bossMeter(row)}{/snippet}
              </StatRow>
            {/each}
          </StatTable>
        </Section>
      </div>
    {:else}
      <Section
        title={panel.histories.length === 1 ? panel.histories[0].name : 'One pull each'}
        meta={panel.histories.length === 1 ? undefined : counted(panel.histories.length, 'boss', 'bosses')}
        panel
        flush
        testid="pull-history-singles"
      >
        <StatTable columns={PULL_COLUMNS} icons={false} label="Bosses pulled once">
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
        </StatTable>
      </Section>
    {/if}
  {/each}
</div>
