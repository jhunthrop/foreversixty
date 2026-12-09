<!-- web/src/components/ui/FoldPanel.svelte -->
<!-- A folded section on a phone (dark ledger states mock: nothing sits bare on the canvas): the
     Disclosure's summary line on the plain plate while it is closed; opened, the plate goes and the
     body brings its own panel (a sim result's lazy Section), so no panel is ever drawn twice. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { PLATE_SURFACE } from '../../lib/ui/primitives';
  import Disclosure from './Disclosure.svelte';

  let {
    summary,
    open = $bindable(false),
    summaryTestid,
    children,
  }: {
    summary: string;
    open?: boolean;
    summaryTestid?: string;
    children: Snippet;
  } = $props();
</script>

<div class={['ui-fold-panel', !open && `${PLATE_SURFACE} ui-fold-panel-closed`]}>
  <Disclosure {summary} bind:open {summaryTestid}>{@render children()}</Disclosure>
</div>

<style>
  .ui-fold-panel-closed {
    padding: 0 14px;
  }
</style>
