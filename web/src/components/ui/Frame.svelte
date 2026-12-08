<!-- web/src/components/ui/Frame.svelte -->
<!-- A featured panel (book spec 3.3): the leather pad with the bookplate rule (`frame`, default
     framed; `lead` the gilt rule). `ornate` adds the fleuron on the top rule: the page's one hero
     card. Two or three framed panels a page, never more; everything else is a plain Plate.
     `art` puts a painted background behind the content under its veil (the raid plaque's cave).
     `frame="plain"` drops the rule: a rail panel in the frame's padding that is never a card inside
     a card (home's How to start, h-audit 2026-11-09). -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { frameClass, type PanelFrame } from '../../lib/ui/primitives';
  import Fleuron from './Fleuron.svelte';

  let {
    ornate = false,
    frame = 'framed',
    flat = false,
    art,
    label,
    testid,
    region,
    children,
  }: {
    ornate?: boolean;
    frame?: PanelFrame;
    /** No tile and no lit top. */
    flat?: boolean;
    /** A painted background (lib/ui/assets.ts), cover, under the cave veil. */
    art?: 'cave';
    /** The panel's accessible name, when it is a landmark of its own. */
    label?: string;
    testid?: string;
    /** The parity region it carries, when it is one (lib/ui/regions.ts). */
    region?: string;
    children: Snippet;
  } = $props();
</script>

<div
  class="ui-frame {frameClass(frame, { flat })}"
  data-art={art}
  role={label ? 'region' : undefined}
  aria-label={label}
  data-testid={testid}
  data-region={region}
>
  {#if ornate}<Fleuron />{/if}
  {@render children()}
</div>

<style>
  .ui-frame {
    min-width: 0;
    overflow: hidden;
    padding: 22px 24px;
  }
  .ui-frame[data-art='cave'] {
    background:
      linear-gradient(var(--color-veil-cave), var(--color-veil-cave)),
      var(--art-cave, none) 35% 40% / 160% auto no-repeat,
      var(--color-raised);
  }
  @media (max-width: 767px) {
    .ui-frame {
      padding: 18px 16px;
    }
    .ui-frame[data-art='cave'] {
      background-image:
        linear-gradient(var(--color-veil-cave), var(--color-veil-cave)), var(--art-cave-phone, none);
    }
  }
</style>
