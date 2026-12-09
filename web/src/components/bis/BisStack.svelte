<!-- web/src/components/bis/BisStack.svelte -->
<!-- What to stack in the paperdoll's centre (dark ledger mock 06-paperdoll): "Scale factors,
     Strength = 1.00", the top weights as label and value with the sim's error on hover, what 1.00
     is worth and haste per 1%, then Hit to cap a line a cap. A playstyle with no weights of its
     own shows its guide's stat order ranked; a band with neither says so. -->
<script lang="ts">
  import type { StackPanel } from '../../lib/bis/stack-view';
  import { bisCopy } from '../../lib/bis/copy';

  let {
    stack,
    statOrder = [],
    hitTitle,
    shown = 5,
  }: {
    stack: StackPanel | undefined;
    /** A playstyle's stat order from its guide, while its band has no weights of its own. */
    statOrder?: readonly string[];
    /** Hit to cap's hover title. */
    hitTitle?: string;
    /** How many weights the centre lists. */
    shown?: number;
  } = $props();

  const rows = $derived((stack?.rows ?? []).slice(0, shown));
</script>

<div class="bis-stack" data-testid="bis-weights">
  {#if rows.length > 0}
    <h3 class="bis-stack-head">{bisCopy.stackHead(rows[0]!.label)}</h3>
    <dl class="bis-stack-rows" data-testid="bis-stack">
      {#each rows as row (row.stat)}
        <div data-testid={`bis-weight-row-${row.stat}`} title={`${row.value} ${row.error}`}>
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      {/each}
    </dl>
  {:else if statOrder.length > 0}
    <h3 class="bis-stack-head">{bisCopy.stackTitle}</h3>
    <ol class="bis-stat-order" data-testid="bis-stat-order">
      {#each statOrder as name, index (name)}<li>
          <span class="bis-stat-rank">{index + 1}</span><span>{name}</span>
        </li>{/each}
    </ol>
  {:else}
    <p class="bis-stack-line" data-testid="bis-weights-empty">{bisCopy.noWeightsYet}</p>
  {/if}
  {#each stack?.footer ?? [] as line (line.kind)}
    <p class="bis-stack-line" data-testid={`bis-weights-${line.kind}`}>{line.text}</p>
  {/each}
  {#if (stack?.caps.length ?? 0) > 0}
    <dl class="bis-caps" data-testid="bis-hit-cap" title={hitTitle}>
      {#each stack?.caps ?? [] as cap (cap.label)}
        <div>
          <dt>{cap.label}</dt>
          <dd>{cap.value}</dd>
        </div>
      {/each}
    </dl>
  {/if}
</div>

<style>
  .bis-stack {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    width: min(260px, 100%);
  }
  .bis-stack-head {
    margin: 0 0 4px;
    color: var(--color-muted);
    font: 400 13px/18px var(--font-body);
  }
  .bis-stack-rows {
    display: grid;
    gap: 4px;
    width: 100%;
    margin: 0;
  }
  .bis-stack-rows div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    font-size: 14px;
    line-height: 20px;
  }
  .bis-stack-rows dt {
    color: var(--color-muted);
  }
  .bis-stack-rows dd {
    margin: 0;
    color: var(--color-figure);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .bis-stack-line {
    margin: 0;
    color: var(--color-muted);
    font-size: 12.5px;
    line-height: 17px;
  }
  .bis-stack-line:first-of-type {
    margin-top: 6px;
  }
  .bis-stat-order {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 14px;
  }
  .bis-stat-order li {
    display: flex;
    gap: 10px;
  }
  .bis-stat-rank {
    min-width: 1ch;
    color: var(--color-muted);
    font-variant-numeric: tabular-nums;
  }
  /* Hit to cap: under a rule, one line a cap, read as the weights are (label left, figure right). */
  .bis-caps {
    display: grid;
    gap: 2px;
    width: 100%;
    margin: 8px 0 0;
    padding-top: 8px;
    border-top: 1px solid var(--color-row-rule);
  }
  .bis-caps div {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    font-size: 13px;
    line-height: 18px;
  }
  .bis-caps dt {
    color: var(--color-muted);
  }
  .bis-caps dd {
    margin: 0;
    color: var(--color-figure);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
</style>
