<!-- web/src/components/ui/Band.svelte -->
<!-- A full-bleed section wrapper on the desk (book spec 2026-12-08 3.2): no art, the content back in
     the page column. A page reaches for it only for a strip of its own under the head. -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { testid, children }: { testid?: string; children: Snippet } = $props();
</script>

<div class="ui-band full-bleed" data-testid={testid}>
  <div class="page-column">{@render children()}</div>
</div>
