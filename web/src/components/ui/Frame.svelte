<!-- web/src/components/ui/Frame.svelte -->
<!-- A featured panel (book spec 3.3): the leather pad with the bookplate rule (`frame`, default
     framed; `lead` the gilt rule). `ornate` adds the fleuron on the top rule: the page's one hero
     card. Two or three framed panels a page, never more; everything else is a plain Plate.
     `art` puts a painted background behind the content under its veil (the raid plaque's cave,
     lib/ui/hero-art.ts RAID_ART through `--raid-art`, laid in once decoded so nothing moves).
     `frame="plain"` drops the rule: a rail panel in the frame's padding that is never a card inside
     a card (home's How to start, h-audit 2026-11-09). -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { RAID_ART, showArt } from '../../lib/ui/hero-art';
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
    /** A painted background (lib/ui/hero-art.ts), cover, under the hero veil. */
    art?: 'cave';
    /** The panel's accessible name, when it is a landmark of its own. */
    label?: string;
    testid?: string;
    /** The parity region it carries, when it is one (lib/ui/regions.ts). */
    region?: string;
    children: Snippet;
  } = $props();

  let artLayer = $state<HTMLElement | undefined>(undefined);

  $effect(() => {
    if (artLayer === undefined) return;
    // A painting that fails to decode leaves the veil over the pad: decorative, nothing to report.
    void showArt(RAID_ART, [artLayer], window.innerWidth).catch(() => undefined);
  });
</script>

<div
  class="ui-frame {frameClass(frame, { flat })}"
  data-art={art}
  role={label ? 'region' : undefined}
  aria-label={label}
  data-testid={testid}
  data-region={region}
>
  {#if art === 'cave'}<div
      class="ui-frame-art"
      data-raid-art
      aria-hidden="true"
      bind:this={artLayer}
    ></div>{/if}
  {#if ornate}<Fleuron />{/if}
  {@render children()}
</div>

<style>
  .ui-frame {
    min-width: 0;
    overflow: hidden;
    padding: 22px 24px;
  }
  /* The art under the veil, behind the content and the bookplate rule; the pad shows through the
     veil until the painting has decoded. */
  .ui-frame[data-art] {
    isolation: isolate;
  }
  .ui-frame-art {
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    background: var(--hero-veil);
  }
  .ui-frame-art[data-ready='true'] {
    background:
      var(--hero-veil),
      var(--raid-art) center 40% / cover no-repeat;
    animation: ui-frame-art-in var(--texture-fade) ease-out;
  }
  @keyframes ui-frame-art-in {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .ui-frame-art[data-ready='true'] {
      animation: none;
    }
  }
  @media (max-width: 767px) {
    .ui-frame {
      padding: 18px 16px;
    }
  }
</style>
