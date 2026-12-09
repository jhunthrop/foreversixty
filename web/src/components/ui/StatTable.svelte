<!-- web/src/components/ui/StatTable.svelte -->
<!-- A numeric table (sim spec 2026-11-06 §4.7, ruling S8): a lead icon, the name and its sub line,
     an optional Meter column, then right-aligned figure columns, all on one grid (stat-table.css)
     shared by the heads and every StatRow. On the Plate it is the ability table; `open` (no Plate,
     no side padding) it is the Rage sources and the aura uptimes. An ARIA table: the heads are
     columnheaders, a sortable head holds a button and carries aria-sort; with no `nameHead` the
     table draws no head row (an open list whose columns explain themselves). `wrap` lets a reading
     section's lane carry its rows under the prose, the head row repeated (lib/ui/reading-wrap.ts).
     `wide` (book spec 3.9: rankings, reports, rosters) keeps every column on a narrow screen: the
     table scrolls inside its panel, never the page, its first column (icon and name, 140 px at
     most) sticky on an opaque pad, with an edge shadow once scrolled (lib/scroll-fade.ts). -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { scrolledEdge } from '../../lib/scroll-fade';
  import { ariaSortOf, sortMark, type StatColumn, type StatSort } from '../../lib/ui/stat-table';
  import './stat-table.css';

  let {
    columns,
    nameHead,
    barHead = '',
    bar = true,
    open = false,
    icons = true,
    dense = false,
    action = false,
    sort,
    onsort,
    label,
    wrap = false,
    wide = false,
    testid,
    children,
  }: {
    /** The figure columns, in order; the first is the primary figure. */
    columns: readonly StatColumn[];
    /** The name column's head; absent, the table draws no head row. */
    nameHead?: string;
    /** The bar column's head ("Share of damage"). */
    barHead?: string;
    /** Whether the rows carry a Meter column. */
    bar?: boolean;
    open?: boolean;
    /** Whether the rows lead with an icon; false drops the icon track (a part, a weight, a query's columns). */
    icons?: boolean;
    /** 40 px rows at 14 px: a table of forty raiders (guild roster, readiness, loot) or a log (Events). */
    dense?: boolean;
    /** A last fixed-width column for each row's one action (StatRow `action`): Nudge on the guild readiness board. */
    action?: boolean;
    sort?: StatSort;
    /** A sortable head was pressed. */
    onsort?: (column: string) => void;
    /** The table's accessible name. */
    label?: string;
    /** In a reading section's lane: the rows may wrap under the prose, the head row with them. */
    wrap?: boolean;
    /** Every column at every width, scrolling inside the panel with a sticky first column. */
    wide?: boolean;
    testid?: string;
    /** The StatRows. */
    children: Snippet;
  } = $props();
</script>

<!-- A wide table scrolls sideways inside its panel on a phone, so a keyboard can reach and scroll
     it (axe scrollable-region-focusable). -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class="ui-st"
  role="table"
  aria-label={label}
  tabindex={wide ? 0 : undefined}
  data-open={open ? 'true' : undefined}
  data-dense={dense ? 'true' : undefined}
  data-action={action ? 'true' : undefined}
  data-bar={bar ? 'true' : 'false'}
  data-icons={icons ? undefined : 'false'}
  style:--st-n={Math.max(columns.length, 1)}
  data-wrap-list={wrap ? '' : undefined}
  data-wide={wide ? 'true' : undefined}
  use:scrolledEdge={wide}
  data-testid={testid}
>
  {#if nameHead !== undefined}
    <div class="ui-st-h ui-st-c" role="row" data-wrap-repeat={wrap ? '' : undefined}>
      <span class="ui-st-icon" aria-hidden="true"></span>
      <span class="ui-st-head" role="columnheader">{nameHead}</span>
      {#if bar}
        {#if barHead === ''}<span aria-hidden="true"></span>
        {:else}<span class="ui-st-head" role="columnheader">{barHead}</span>{/if}
      {/if}
      {#each columns as column (column.id)}
        {@const on = sort?.column === column.id}
        <span
          class="ui-st-head"
          role="columnheader"
          data-align="end"
          data-on={on ? 'true' : undefined}
          aria-sort={ariaSortOf(column, sort)}
        >
          {#if column.sortable === true && onsort !== undefined}
            <button
              type="button"
              class="ui-st-sort"
              data-game-tip={column.tip}
              data-testid={`stat-sort-${column.id}`}
              onclick={() => onsort(column.id)}
              >{column.label}{#if on && sort !== undefined}<span class="ui-st-mark" aria-hidden="true"
                  >{sortMark(sort.direction)}</span
                >{/if}</button
            >
          {:else}{column.label}{/if}
        </span>
      {/each}
      {#if action}<span aria-hidden="true"></span>{/if}
    </div>
  {/if}
  {@render children()}
</div>
