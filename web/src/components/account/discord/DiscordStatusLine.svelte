<!-- web/src/components/account/discord/DiscordStatusLine.svelte -->
<!-- The result line under the Discord block's actions. Where a result must never move the buttons
     (the connect view, the guild section) the 21 px line is reserved; the account card passes
     `reserve={false}` and draws the line only when there is a result, so no dead band sits under
     its action row, and draws the result as a boxed notice (dark ledger mock 03, ui/NoticeBox).
     Success is a polite status, a failure an alert in the failure colour. -->
<script lang="ts">
  import NoticeBox from '../../ui/NoticeBox.svelte';

  let {
    status,
    reserve = true,
  }: { status: { ok: boolean; message: string; target?: string } | null; reserve?: boolean } = $props();
</script>

{#if !reserve && status !== null}
  <div class="mt-4" data-testid="discord-status">
    <NoticeBox tone={status.ok ? 'ok' : 'error'} role={status.ok ? 'status' : 'alert'}
      >{status.message}</NoticeBox
    >
  </div>
{:else if reserve}
  <div class="mt-2 text-[13px] {reserve ? 'min-h-[21px]' : ''}" data-testid="discord-status">
    {#if status !== null}
      <p class={status.ok ? 'text-text' : 'text-wipe'} role={status.ok ? 'status' : 'alert'}>
        {status.message}
      </p>
    {/if}
  </div>
{/if}
