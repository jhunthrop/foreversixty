<!-- web/src/components/ui/ReadingPanel.svelte -->
<!-- ReadingPanel (dark ledger spec, "Guides"; mock unseen/07-reading): a reading page's sections
     on one flat panel, the leather's colour with no tile and no glow under the text. Each
     ReadingSection's heading is Marcellus cream with a gilt hairline running on from it to the
     panel's edge (no rule under it, none between sections), each section padded 28/32 (18/16
     below 768); a paragraph's bold lead-in ("The pull.", lib/content-pages/markdown.ts markLeadIns) reads in gold. From 1280 the prose keeps
     its reading measure (70ch) and the lane, behind a gilt hairline, 380 px and the rest. Class,
     quality and faction colours in the lanes sit on the panel, where they clear contrast. Holds
     ReadingSections, or a DatedGroup (a changelog month) drawn the same way. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { PLATE_BASE, frameClass } from '../../lib/ui/primitives';

  let {
    testid,
    children,
  }: {
    testid?: string;
    children: Snippet;
  } = $props();

  const surface = `${PLATE_BASE} ${frameClass('plain', { flat: true })}`;
</script>

<div class="{surface} ui-reading-panel" data-testid={testid}>{@render children()}</div>

<style>
  .ui-reading-panel {
    min-width: 0;
  }
  .ui-reading-panel > :global(:is(.ui-rsec, .ui-dgroup)) {
    padding: 28px 32px 8px;
  }
  .ui-reading-panel > :global(:is(.ui-rsec, .ui-dgroup):last-child) {
    padding-bottom: 28px;
  }
  /* The head: no rule under it; a gilt hairline runs on from the title to the panel's edge. */
  .ui-reading-panel > :global(:is(.ui-rsec, .ui-dgroup) > :first-child) {
    padding-bottom: 0;
    border-bottom: 0;
  }
  .ui-reading-panel > :global(.ui-rsec > :first-child) {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .ui-reading-panel > :global(.ui-rsec > :first-child::after) {
    content: '';
    flex: 1 1 auto;
    height: 1px;
    background: var(--rule-gilt);
  }
  .ui-reading-panel :global(:is(.ui-rsec-title, .ui-dgroup-title)) {
    font-family: var(--font-title);
    font-weight: 400;
    font-size: var(--text-section-reading);
    line-height: var(--text-section-reading--line-height);
    letter-spacing: var(--tracking-heading);
    color: var(--color-cream);
  }
  .ui-reading-panel :global(.ui-rd) {
    padding-top: 16px;
  }
  /* A paragraph's bold lead-in names the moment ("The pull.", "Fears."): gold, as the mock sets it. */
  .ui-reading-panel :global(.ui-rd-prose strong[data-lead]) {
    color: var(--color-gold);
  }
  @media (max-width: 767px) {
    .ui-reading-panel > :global(:is(.ui-rsec, .ui-dgroup)) {
      padding: 18px 16px 4px;
    }
    .ui-reading-panel > :global(:is(.ui-rsec, .ui-dgroup):last-child) {
      padding-bottom: 18px;
    }
  }
  @media (min-width: 1280px) {
    /* The prose keeps its reading measure; the lane takes 380 px and every pixel past the measure
       (a wide screen's gutter goes to the lane's trees and tables, owner 2026-11-09). */
    .ui-reading-panel :global(.ui-rd:not([data-solo])) {
      grid-template-columns: minmax(0, var(--measure-reading)) minmax(380px, 1fr);
      column-gap: 32px;
    }
    .ui-reading-panel :global(.ui-rd:not([data-solo]) > .ui-rd-lane) {
      padding-left: 20px;
      border-left: 1px solid var(--rule-gilt);
    }
  }
</style>
