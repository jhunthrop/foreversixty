<!-- web/src/components/ui/ConfirmDialog.svelte -->
<!-- The one modal confirm (dark ledger mock 04a): the ornate plate (Overlay kind="dialog") over the
     dim scrim, a 620 px box centred from 768, a full-width bottom sheet below. A title, one line
     that says what the confirm does, any lines the caller adds (a balance, a problem), then Cancel
     and the confirm Button, which reads busy (spinner plus the busy word) while the call runs and
     is off while `disabled`. Focus goes to the title on open and stays inside (lib/ui/focus-trap);
     Escape, the scrim and Cancel close it, never while busy. The caller gives focus back to the
     control that opened it. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { tick } from 'svelte';
  import { type ButtonTone } from '../../lib/ui/button';
  import { busyCopy, uiCopy } from '../../lib/ui/copy';
  import { trapTab } from '../../lib/ui/focus-trap';
  import { REGION } from '../../lib/ui/regions';
  import Button from './Button.svelte';
  import DialogHead from './DialogHead.svelte';
  import Overlay from './Overlay.svelte';

  let {
    title,
    line,
    confirmLabel,
    cancelLabel = uiCopy.cancel,
    tone = 'primary',
    busy = false,
    busyLabel = busyCopy.working,
    disabled = false,
    onconfirm,
    onclose,
    testid = 'confirm',
    children,
  }: {
    title: string;
    /** What confirming does, in one sentence. */
    line: string;
    confirmLabel: string;
    cancelLabel?: string;
    /** The confirm button's tone: primary, or danger for something that cannot be undone. */
    tone?: ButtonTone;
    /** The call is running: the confirm reads busy and nothing closes the dialog. */
    busy?: boolean;
    busyLabel?: string;
    /** The confirm is off (a check has not passed yet); the caller says why in `children`. */
    disabled?: boolean;
    onconfirm: () => void;
    onclose: () => void;
    /** The base of the test ids: `{testid}-dialog`, `-title`, `-cancel`, `-confirm`. */
    testid?: string;
    /** Lines under the sentence (a balance, a problem), each with its own test id. */
    children?: Snippet;
  } = $props();

  let panel = $state<HTMLElement | undefined>(undefined);
  let heading = $state<HTMLElement | undefined>(undefined);
  const titleId = $derived(`${testid}-title`);

  $effect(() => {
    void tick().then(() => heading?.focus());
  });

  function close(): void {
    if (!busy) onclose();
  }

  function onkeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (panel !== undefined) trapTab(event, panel, heading);
  }
</script>

<div class="ui-scrim" aria-hidden="true" onclick={close}></div>
<div
  bind:this={panel}
  class="ui-confirm"
  role="dialog"
  aria-modal="true"
  aria-labelledby={titleId}
  tabindex="-1"
  data-region={REGION.dialog}
  data-testid={`${testid}-dialog`}
  {onkeydown}
>
  <Overlay kind="dialog" role="none" class="ui-confirm-box">
    <div class="ui-confirm-body">
      <DialogHead
        id={titleId}
        {title}
        bind:heading
        closeLabel={cancelLabel}
        closeDisabled={busy}
        onclose={close}
      />
      <p class="m-0 pt-4 text-[15px] leading-[22px]">{line}</p>
      {#if children}{@render children()}{/if}
    </div>
    <div class="ui-confirm-actions">
      <Button tone="secondary" onclick={close} disabled={busy} testid={`${testid}-cancel`}
        >{cancelLabel}</Button
      >
      <Button
        tone={disabled ? 'secondary' : tone}
        {busy}
        {busyLabel}
        {disabled}
        onclick={onconfirm}
        testid={`${testid}-confirm`}>{confirmLabel}</Button
      >
    </div>
  </Overlay>
</div>

<style>
  .ui-confirm {
    position: fixed;
    z-index: 61;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    flex-direction: column;
    outline: none;
  }
  .ui-confirm-body {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 30px 28px 0;
  }
  .ui-confirm-actions {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    padding: 22px 28px calc(28px + env(safe-area-inset-bottom));
  }
  @media (max-width: 767px) {
    .ui-confirm-actions > :global(*) {
      flex: 1;
    }
  }
  @media (min-width: 768px) {
    .ui-confirm {
      top: 50%;
      right: auto;
      bottom: auto;
      left: 50%;
      width: 620px;
      max-width: calc(100% - 48px);
      transform: translate(-50%, -50%);
    }
    .ui-confirm-body {
      padding: 34px 40px 0;
    }
    .ui-confirm-actions {
      padding: 22px 40px 32px;
    }
  }
</style>
