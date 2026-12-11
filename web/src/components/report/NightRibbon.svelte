<!-- web/src/components/report/NightRibbon.svelte -->
<!-- The night at a glance (UX r5 MUST 4, after the Warcraft Logs fight list's ribbon): the tally,
     then one group per boss in the order first pulled, its name (which scrolls to its pull panel)
     and a 12 px pip per pull, kill, wipe or reset, each opening its pull. Wraps on a phone. -->
<script lang="ts">
  import {
    bossAnchor,
    nightTally,
    PULL_RESULT_LABEL,
    bossPctText,
    type BossHistory,
    type PullRow,
  } from '../../lib/report/pulls';
  import { clockDuration } from '../../lib/format/duration';
  import Section from '../ui/Section.svelte';

  let {
    histories,
    onSelect,
  }: {
    histories: readonly BossHistory[];
    onSelect: (index: number) => void;
  } = $props();

  function pipTitle(boss: string, row: PullRow): string {
    const pct = row.result === 'wipe' && row.bossPct !== undefined ? ` at ${bossPctText(row.bossPct)}` : '';
    return `${boss} pull ${row.pull}: ${PULL_RESULT_LABEL[row.result]}${pct}, ${clockDuration(row.duration_ms)}`;
  }

  function jump(name: string): void {
    document.getElementById(bossAnchor(name))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
</script>

<Section title="Pulls" meta={nightTally(histories)} panel testid="night-ribbon">
  <ol class="flex flex-wrap gap-x-5 gap-y-3">
    {#each histories as history (history.name)}
      <li class="flex min-w-0 items-center gap-2">
        <button
          type="button"
          class="text-strong max-w-[160px] truncate text-[14px] font-semibold hover:underline"
          title={history.name}
          data-testid="night-ribbon-boss"
          onclick={() => jump(history.name)}>{history.name}</button
        >
        <span class="flex flex-wrap gap-1">
          {#each history.pulls as row (row.index)}
            <button
              type="button"
              class="ribbon-pip"
              data-result={row.result}
              title={pipTitle(history.name, row)}
              aria-label={pipTitle(history.name, row)}
              data-testid="night-ribbon-pip"
              onclick={() => onSelect(row.index)}
            ></button>
          {/each}
        </span>
      </li>
    {/each}
  </ol>
</Section>

<style>
  .ribbon-pip {
    width: 12px;
    height: 12px;
    border-radius: 2px;
    background: var(--color-trough);
    cursor: pointer;
  }
  .ribbon-pip[data-result='kill'] {
    background: var(--color-kill);
  }
  .ribbon-pip[data-result='wipe'] {
    background: var(--color-wipe);
  }
  .ribbon-pip[data-result='live'] {
    background: var(--color-gold);
  }
  .ribbon-pip:hover {
    outline: 1px solid var(--color-strong);
  }
  .ribbon-pip:focus-visible {
    outline: 2px solid var(--color-gold);
    outline-offset: 2px;
  }
  /* A phone's tap target: the pip draws 12 px inside a 24 px hit area. */
  @media (pointer: coarse) {
    .ribbon-pip {
      width: 20px;
      height: 20px;
    }
  }
</style>
