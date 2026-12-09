<!-- web/src/components/ui/NoticeBox.svelte -->
<!-- The boxed notice (dark ledger mocks 03 and 04b, ledger.css `.notice`): a flat inset plate with a
     ringed mark at the left in the tone's colour: ok (a tick, "Sent. Check the channel."), info (a
     bolt, gilt), warn (the ember "!"), error (the wipe "!"). It answers an action or names a state
     that needs the viewer; a standing sentence with no box is ui/Notice. `role="status"` unless the
     caller says `alert`. -->
<script lang="ts" module>
  export type NoticeTone = 'ok' | 'info' | 'warn' | 'error';
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import { ICON_BOLT, ICON_CHECK } from '../../lib/ui/ui-icons';
  import Icon from './Icon.svelte';

  let {
    tone = 'info',
    role = 'status',
    testid,
    children,
  }: {
    tone?: NoticeTone;
    role?: 'status' | 'alert' | 'none';
    testid?: string;
    children: Snippet;
  } = $props();
</script>

<div class="ui-notice-box" data-tone={tone} role={role === 'none' ? undefined : role} data-testid={testid}>
  <span class="ui-notice-mark" aria-hidden="true">
    {#if tone === 'ok'}<Icon icon={ICON_CHECK} size={15} />{:else if tone === 'info'}<Icon
        icon={ICON_BOLT}
        size={15}
      />{:else}<b>!</b>{/if}
  </span>
  <div class="min-w-0 flex-1">{@render children()}</div>
</div>

<style>
  .ui-notice-box {
    --notice-mark: var(--color-gilt);
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 11px 14px 11px 12px;
    border: 1px solid #4a3622;
    border-radius: 5px;
    background: var(--color-pressed);
    box-shadow:
      inset 0 1px 0 rgb(255 222 170 / 0.06),
      inset 3px 0 0 var(--notice-mark);
    color: var(--color-text);
    font-size: 15px;
    line-height: 22px;
  }
  .ui-notice-box[data-tone='ok'] {
    --notice-mark: var(--color-kill);
  }
  .ui-notice-box[data-tone='warn'] {
    --notice-mark: var(--color-warn);
  }
  .ui-notice-box[data-tone='error'] {
    --notice-mark: var(--color-wipe);
  }
  .ui-notice-mark {
    display: grid;
    flex: none;
    place-items: center;
    width: 24px;
    height: 24px;
    margin-top: -1px;
    border-radius: 50%;
    background: var(--color-foot);
    box-shadow:
      0 0 0 1.5px var(--notice-mark),
      inset 0 1px 2px rgb(0 0 0 / 0.6);
    color: var(--notice-mark);
    font-size: 14px;
    line-height: 1;
  }
</style>
