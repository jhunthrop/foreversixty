<!-- web/src/components/sim/SimHolding.svelte -->
<!-- /sim while it restores the stored character (lib/sim/hold.ts): the character page at its
     ready geometry, so nothing moves when the character arrives. The head is the character's
     (its name, its class crest and title colour from the pre-paint pointer hints, the tool tabs),
     the answer and meta line shimmer, the run line is the real one at its defaults and inert, and
     the gear holds the same skeleton SimView shows while the before-a-run chunk loads. The page
     shell (sim.astro) renders this with an empty name for the head script to fill; SimView renders
     it with the pointer's name, the same markup either way. -->
<script lang="ts">
  import PageHeader from '../ui/PageHeader.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import SimRunBar from './SimRunBar.svelte';
  import SimToolTabs from './SimToolTabs.svelte';
  import { defaultSettings } from '../../lib/sim/settings';
  import { MAX_LEVEL } from '../../lib/sim/character';

  let { name }: { name: string } = $props();

  const settings = defaultSettings();
  const ignore = (): void => {};
</script>

<div class="sim-hold" data-testid="sim-hold" aria-busy="true">
  <PageHeader title={name} testid="sim-hold-head">
    {#snippet crest()}<span class="crest sim-hold-crest" aria-hidden="true"></span>{/snippet}
    {#snippet meta()}
      <!-- The ready head's two meta lines (race, spec, level, talents, item level; where the gear came from). -->
      <span class="flex w-full flex-col gap-3 py-[3px]" aria-hidden="true">
        <span class="skeleton-block h-3.5 w-96 max-w-full"></span>
        <span class="skeleton-block h-3.5 w-40"></span>
      </span>
    {/snippet}
    {#snippet answer()}
      <!-- Before a run the answer is at most a label and one caption line (lib/sim/answer.ts). -->
      <span class="flex flex-col gap-2 min-[900px]:items-end" aria-hidden="true">
        <span class="skeleton-block h-3 w-28"></span>
        <span class="skeleton-block h-3.5 w-72 max-w-full"></span>
      </span>
    {/snippet}
    {#snippet tabs()}<SimToolTabs />{/snippet}
  </PageHeader>
  <div inert>
    <SimRunBar
      {settings}
      precisionId="normal"
      spec=""
      level={MAX_LEVEL}
      primary="disabled"
      busy={false}
      onsettings={ignore}
      onprecision={ignore}
      onprimary={ignore}
      onmore={ignore}
    />
  </div>
  <div class="sim-hold-pad pt-7">
    <Skeleton lines={9} minHeight="min-h-[560px]" testid="sim-hold-skeleton" />
  </div>
</div>

<style>
  .sim-hold-pad {
    padding-inline: var(--page-inset);
  }
  /* The name lands before the island (sim.astro's head script); the title takes the pointer's
     class colour from the same pre-paint hint the header's crest uses (styles/crest.css). */
  .sim-hold :global(.ui-title) {
    color: var(--pointer-color, var(--color-cream)) !important;
  }
  .sim-hold-crest {
    width: 56px;
    height: 56px;
    --c: var(--pointer-color);
    background-image: var(--pointer-crest, none);
    background-size: cover;
  }
</style>
