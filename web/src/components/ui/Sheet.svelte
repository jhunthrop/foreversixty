<!-- web/src/components/ui/Sheet.svelte -->
<!-- The overlay sheet (sim spec 2026-11-06 §5.2, ruling S7; dark ledger mock 04b): the ornate plate
     (ui/overlay.css kind dialog) over the shared scrim, with DialogHead's title and 44 px close
     control, a scrolling body and a foot of actions. From 768 px a 440 px plate floats at the top
     right; below, a bottom sheet of at most 88vh. It is fixed, so the page under it never moves. Focus goes to the title on
     open, stays inside, and returns to the control that opened it; Escape and the scrim close. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { tick } from 'svelte';
  import { trapTab } from '../../lib/ui/focus-trap';
  import DialogHead from './DialogHead.svelte';

  let {
    open,
    title,
    closeLabel = 'Close',
    onclose,
    testid,
    children,
    foot,
  }: {
    open: boolean;
    title: string;
    closeLabel?: string;
    onclose: () => void;
    testid?: string;
    children: Snippet;
    foot?: Snippet;
  } = $props();

  let panel = $state<HTMLElement | undefined>(undefined);
  let heading = $state<HTMLElement | undefined>(undefined);
  const titleId = $derived(testid ? `${testid}-title` : 'ui-sheet-title');
  /** The control focused when the sheet opened, given focus back on close. */
  let opener: HTMLElement | null = null;

  $effect(() => {
    if (!open) return;
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    void tick().then(() => heading?.focus());
    return () => {
      opener?.focus();
      opener = null;
    };
  });

  function onkeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      onclose();
      return;
    }
    if (panel !== undefined) trapTab(event, panel, heading);
  }
</script>

{#if open}
  <div class="ui-scrim" aria-hidden="true" onclick={onclose}></div>
  <div
    bind:this={panel}
    class="ui-sheet ui-overlay"
    data-kind="dialog"
    role="dialog"
    aria-modal="true"
    aria-labelledby={titleId}
    data-testid={testid}
    tabindex="-1"
    {onkeydown}
  >
    <div class="ui-sheet-head">
      <DialogHead
        id={titleId}
        {title}
        bind:heading
        {closeLabel}
        {onclose}
        closeTestid={testid ? `${testid}-close` : undefined}
      />
    </div>
    <div class="ui-sheet-body">{@render children()}</div>
    {#if foot}<div class="ui-sheet-foot">{@render foot()}</div>{/if}
  </div>
{/if}

<style>
  .ui-sheet {
    position: fixed;
    z-index: 61;
    display: flex;
    flex-direction: column;
    right: 0;
    left: 0;
    bottom: 0;
    max-height: 88vh;
    outline: none;
  }
  .ui-sheet-head {
    padding: 26px 24px 0;
  }
  .ui-sheet-body {
    flex: 1;
    overflow: auto;
    padding: 8px 24px 16px;
  }
  .ui-sheet-foot {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: flex-end;
    padding: 16px 24px calc(24px + env(safe-area-inset-bottom));
    border-top: 1px solid var(--rule-gilt);
  }
  @media (max-width: 767px) {
    .ui-sheet-foot > :global(*) {
      flex: 1;
    }
  }
  /* From 768 a 440 px ornate plate floats at the top right, 16 px in (mock 04b). */
  @media (min-width: 768px) {
    .ui-sheet {
      top: 16px;
      right: 16px;
      bottom: auto;
      left: auto;
      width: 440px;
      max-height: calc(100vh - 32px);
    }
    .ui-sheet-head {
      padding: 30px 34px 0;
    }
    .ui-sheet-body {
      padding: 8px 34px 16px;
    }
    .ui-sheet-foot {
      padding: 18px 34px 30px;
    }
  }
</style>
