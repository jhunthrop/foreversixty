<!-- web/src/components/ui/Plate.svelte -->
<!-- The page's primary object on its leather pad (book spec 3.3, ui/panel.css). It holds the page's
     primary object (the doll, the tier list, the result) and never a Section. `frame` marks a
     featured panel: `framed` the bookplate rule, `lead` the gilt bookplate (two or three framed
     panels a page at most). `ornate` adds the page's one fleuron; `flat` drops the tile and the lit
     top (prose, charts, class-coloured heads). `flush` drops the inner padding for content that
     runs its own rows edge to edge. -->
<script lang="ts">
  import { PLATE_BASE, frameClass, type PanelFrame } from '../../lib/ui/primitives';
  import type { Snippet } from 'svelte';
  import { REGION } from '../../lib/ui/regions';
  import Fleuron from './Fleuron.svelte';

  let {
    flush = true,
    frame = 'plain',
    ornate = false,
    flat = false,
    label,
    testid,
    children,
  }: {
    flush?: boolean;
    frame?: PanelFrame;
    /** The page's one hero card: the fleuron on its top rule. */
    ornate?: boolean;
    /** No tile and no lit top. */
    flat?: boolean;
    /** The region's accessible name, when the plate is a landmark of its own. */
    label?: string;
    testid?: string;
    children: Snippet;
  } = $props();
</script>

<div
  class="{PLATE_BASE} {frameClass(frame, { flat })}"
  class:ui-plate-pad={!flush && frame === 'plain'}
  class:ui-framed-pad={!flush && frame !== 'plain'}
  role={label ? 'region' : undefined}
  aria-label={label}
  data-testid={testid}
  data-region={REGION.plate}
>
  {#if ornate}<Fleuron />{/if}
  {@render children()}
</div>

<style>
  .ui-plate-pad {
    padding: 16px 14px;
  }
  .ui-framed-pad {
    padding: 22px 24px;
  }
</style>
