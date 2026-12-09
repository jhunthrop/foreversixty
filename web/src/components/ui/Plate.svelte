<!-- web/src/components/ui/Plate.svelte -->
<!-- Plate (dark ledger spec 8, ui/panel.css): the page's primary object on its leather. It holds
     the page's primary object (the doll, the tier list, the result) and never a Section. `frame`
     is its level: `plain` the bevelled pad, `framed` the bronze double rule, `lead` the gilt double
     rule, `ornate` the gilt rule with the gilt corner brackets (the page's one hero card); a page
     picks a level and never draws its own border. `flat` drops the tile and the glow (prose, charts,
     class-coloured heads). `flush` drops the inner padding for content that runs its own rows edge
     to edge. -->
<script lang="ts">
  import { PLATE_BASE, frameClass, type PanelFrame } from '../../lib/ui/primitives';
  import type { Snippet } from 'svelte';
  import { REGION } from '../../lib/ui/regions';

  let {
    flush = true,
    frame = 'plain',
    flat = false,
    label,
    testid,
    children,
  }: {
    flush?: boolean;
    frame?: PanelFrame;
    /** No tile and no glow. */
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
