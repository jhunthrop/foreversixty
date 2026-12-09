<!-- web/src/components/ui/DialogHead.svelte -->
<!-- The head of a dialog or sheet (dark ledger mocks 04a and 04b): the title in the display face,
     an optional muted line under it, the close control at the right, then the hairline gilt rule.
     ConfirmDialog, the account deletion dialog and Sheet share it. The title takes focus on open
     (the caller binds `heading`); the close control is 44 px and shows the gold ring on focus. -->
<script lang="ts">
  import { ICON_CLOSE } from '../../lib/ui/ui-icons';
  import Icon from './Icon.svelte';

  let {
    id,
    title,
    line,
    closeLabel = 'Close',
    onclose,
    closeDisabled = false,
    closeTestid,
    heading = $bindable(),
  }: {
    /** The title's id: the dialog's aria-labelledby. */
    id: string;
    title: string;
    /** One muted sentence under the title ("This can't be undone."). */
    line?: string;
    closeLabel?: string;
    onclose: () => void;
    /** The call is running: the close control is off. */
    closeDisabled?: boolean;
    closeTestid?: string;
    heading?: HTMLElement;
  } = $props();
</script>

<div class="ui-dialog-head">
  <div class="flex min-w-0 flex-1 flex-col gap-1">
    <h2 bind:this={heading} {id} class="ui-dialog-title" tabindex="-1" data-testid={id}>{title}</h2>
    {#if line !== undefined}<p class="text-muted m-0 text-[15px] leading-[22px]">{line}</p>{/if}
  </div>
  <button
    type="button"
    class="ui-dialog-close"
    aria-label={closeLabel}
    disabled={closeDisabled}
    onclick={onclose}
    data-testid={closeTestid}><Icon icon={ICON_CLOSE} size={22} /></button
  >
</div>

<style>
  .ui-dialog-head {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--rule-gilt);
  }
  .ui-dialog-title {
    margin: 0;
    font-family: var(--font-title);
    font-weight: 400;
    font-size: 28px;
    line-height: 34px;
    color: var(--color-strong);
    outline: none;
    overflow-wrap: anywhere;
  }
  .ui-dialog-close {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin: -6px -10px 0 0;
    border-radius: 4px;
    color: var(--color-muted);
  }
  @media (hover: hover) and (pointer: fine) {
    .ui-dialog-close:not(:disabled):hover {
      color: var(--color-text);
      background: var(--color-chrome-hover);
    }
  }
  .ui-dialog-close:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: 0;
  }
  .ui-dialog-close:disabled {
    color: var(--color-disabled-text);
  }
  @media (max-width: 767px) {
    .ui-dialog-title {
      font-size: 24px;
      line-height: 30px;
    }
  }
</style>
