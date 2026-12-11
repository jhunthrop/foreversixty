<!-- web/src/components/report/PullCompare.svelte -->
<!-- A wipe set against the night's best tries at the same boss (raid log verdict r2 N6): this pull,
     the best other wipe and the fastest kill (lib/report/pull-compare.ts), each on the pull table's
     figures (Result, Boss, Time, Deaths) plus the raid's DPS, filled in as each pull's summary lands.
     The other pulls' names open them. -->
<script lang="ts">
  import { EMPTY_FIGURE } from '../../lib/format/number';
  import { formatRate } from '../../lib/report/frame';
  import { COMPARE_ROLE_LABEL, type CompareRow } from '../../lib/report/pull-compare';
  import { PULL_COLUMNS, pullFigures, pullPhoneLine } from '../../lib/report/pulls';
  import type { StatFigure } from '../../lib/ui/stat-table';
  import Section from '../ui/Section.svelte';
  import StatRow from '../ui/StatRow.svelte';
  import StatTable from '../ui/StatTable.svelte';

  let {
    rows,
    dps,
    onSelect,
  }: {
    rows: readonly CompareRow[];
    /** Raid DPS by fight index; a pull whose summary has not landed is absent. */
    dps: Readonly<Record<number, number>>;
    onSelect: (index: number) => void;
  } = $props();

  const COLUMNS = [...PULL_COLUMNS, { id: 'dps', label: 'Raid DPS' }, { id: 'delta', label: 'This pull' }];

  /** This pull's raid DPS against the row's: "+8.1%", "−3.0%"; the empty figure on this pull or unloaded. */
  function delta(row: CompareRow): StatFigure {
    const self = rows.find((entry) => entry.role === 'this');
    const mine = self === undefined ? undefined : dps[self.index];
    const theirs = dps[row.index];
    if (row.role === 'this' || mine === undefined || theirs === undefined || theirs === 0)
      return { value: EMPTY_FIGURE, muted: true };
    const change = (mine / theirs - 1) * 100;
    return {
      value: `${change >= 0 ? '+' : '−'}${Math.abs(change).toFixed(1)}%`,
      tone: change >= 0 ? 'kill' : 'wipe',
      label: `This pull's raid DPS ${change >= 0 ? 'above' : 'below'} this row's`,
    };
  }

  function figures(row: CompareRow): StatFigure[] {
    const value = dps[row.index];
    return [
      ...pullFigures(row),
      value === undefined ? { value: EMPTY_FIGURE, muted: true } : { value: formatRate(value) },
      delta(row),
    ];
  }

  function phoneLine(row: CompareRow): string {
    const value = dps[row.index];
    return value === undefined ? pullPhoneLine(row) : `${pullPhoneLine(row)} · ${formatRate(value)} DPS`;
  }
</script>

<Section title="Against other pulls" panel flush testid="pull-compare">
  <StatTable
    columns={COLUMNS}
    nameHead="Pull"
    icons={false}
    bar={false}
    dense
    label="This pull against the other pulls"
  >
    {#each rows as row (row.role)}
      <StatRow bar={false} figures={figures(row)} phone={phoneLine(row)} testid={`pull-compare-${row.role}`}>
        {#snippet name()}{#if row.role === 'this'}<b class="text-strong">{COMPARE_ROLE_LABEL[row.role]}</b
            >{:else}<button
              type="button"
              class="text-strong text-left font-bold hover:underline"
              title="Open this pull"
              onclick={() => onSelect(row.index)}>{COMPARE_ROLE_LABEL[row.role]}</button
            >{/if}{/snippet}
        {#snippet sub()}Pull {row.pull}{/snippet}
      </StatRow>
    {/each}
  </StatTable>
</Section>
