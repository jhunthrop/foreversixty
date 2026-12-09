<!-- web/src/components/ui/RankGroup.svelte -->
<!-- One letter group of a ranked list (tiers spec 2026-11-06 §4.4, book spec 2.9): the letter on its
     metal tier plate (ui/tier-plate.css) over the band and the count, the group head a 3 px metal
     edge and a 7% metal tint. A compact list's letter column carries the plate alone. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import './rank-list.css';
  import './tier-plate.css';

  let {
    letter,
    band,
    count,
    label,
    title,
    testid,
    children,
  }: {
    letter: string;
    /** "Within 5% of the top"; a compact list's letter column carries the letter alone. */
    band?: string;
    /** "8 specs". */
    count?: string;
    /** The group's accessible name ("Tier B"). */
    label: string;
    /** The letter's hover title ("10 to 20% behind #1"), where the column carries the letter alone. */
    title?: string;
    testid?: string;
    children: Snippet;
  } = $props();
</script>

<li class="ui-rank-group" data-group={letter} data-testid={testid}>
  <div class="ui-rank-group-head" data-testid="rank-group-head">
    <span class="ui-rg-letter ui-tier-plate" data-tier={letter} {title} data-testid="rank-group-letter"
      ><span class="sr-only">{`${label}: `}</span><span aria-hidden="true">{letter}</span></span
    >
    {#if band !== undefined}<span class="ui-rg-band">{band}</span>{/if}
    {#if count !== undefined}<span class="ui-rg-count">{count}</span>{/if}
  </div>
  <ol class="ui-rank-group-rows" aria-label={label}>{@render children()}</ol>
</li>
