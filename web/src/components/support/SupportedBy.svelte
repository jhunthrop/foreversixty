<!-- web/src/components/support/SupportedBy.svelte -->
<!-- The guild header's "Supported by" line (a level I perk): up to four supporters by name in their
     class colours, then "and N more". Most boosts first, as the API orders them. -->
<script lang="ts">
  import { classColorVar } from '../../lib/report/format';
  import { supportedBy } from '../../lib/support';
  import type { Supporter } from '../../lib/support-api';

  let { supporters }: { supporters: readonly Supporter[] } = $props();

  const line = $derived(supportedBy(supporters));
  /** The joiner before the i-th name: ", " between, " and " before the last when nothing follows. */
  const joiner = (i: number): string => {
    if (i === 0) return ' ';
    return i === line.shown.length - 1 && line.more === 0 ? ' and ' : ', ';
  };
</script>

<span class="text-gold" data-testid="guild-supported-by"
  >Supported by{#each line.shown as s, i (s.character)}{joiner(i)}<b style:color={classColorVar(s.class)}
      >{s.character}</b
    >{/each}{#if line.more > 0}{` and ${line.more} more`}{/if}</span
>
