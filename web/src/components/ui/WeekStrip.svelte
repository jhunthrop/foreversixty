<!-- web/src/components/ui/WeekStrip.svelte -->
<!-- A raid week at a glance (design/mocks/leftnav: the recruiting and looking-for-guild cards):
     seven day letters, Monday first, over seven 10 px bars, the raid days lit in the accent and
     the rest on the --color-line-soft track. `days` are API day numbers (0 = Sunday). The label
     carries the words for assistive tech. -->
<script lang="ts">
  import { WEEK, dayLetter } from '../../lib/guild/directory';

  let { days, label, testid }: { days: readonly number[]; label: string; testid?: string } = $props();

  const lit = $derived(new Set(days));
</script>

<div class="week" role="img" aria-label={label} data-testid={testid}>
  {#each WEEK as day (day)}<span class:on={lit.has(day)} aria-hidden="true">{dayLetter(day)}</span>{/each}
  {#each WEEK as day (day)}<i class:on={lit.has(day)} data-day={day} aria-hidden="true"></i>{/each}
</div>

<style>
  .week {
    display: grid;
    grid-template-columns: repeat(7, 16px);
    gap: 3px;
    text-align: center;
  }
  span {
    font-size: 12px;
    font-weight: 600;
    color: var(--color-muted);
  }
  span.on {
    color: var(--color-strong);
  }
  i {
    height: 10px;
    border-radius: 2px;
    background: var(--color-line-soft);
  }
  i.on {
    background: var(--color-accent);
  }
</style>
