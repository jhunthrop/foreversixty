<!-- web/src/components/ui/LedgerSheet.svelte -->
<!-- The dark ledger's surfaces and form set on the design sheet (spec
     design/specs/2026-12-08-dark-ledger-components.md; mocks 03, 04a and 04b): the four Plate
     levels, the inset field in each state, the checkbox in each state, the boxed notice in each
     tone, and a dialog plate drawn in place (not modal) with its head, body and actions. Hover and
     focus are forced with `data-force` or a static class so one capture shows them. -->
<script lang="ts">
  import type { PanelFrame } from '../../lib/ui/primitives';
  import Button from './Button.svelte';
  import DialogHead from './DialogHead.svelte';
  import Field from './Field.svelte';
  import NoticeBox, { type NoticeTone } from './NoticeBox.svelte';
  import Overlay from './Overlay.svelte';
  import Plate from './Plate.svelte';

  const LEVELS: readonly { frame: PanelFrame; note: string }[] = [
    { frame: 'plain', note: 'The table tray: a bevelled rim.' },
    { frame: 'framed', note: 'A bronze double rule.' },
    { frame: 'lead', note: 'The gilt double rule.' },
    { frame: 'ornate', note: 'Gilt corners: the page’s one hero card.' },
  ];
  const TONES: readonly { tone: NoticeTone; text: string }[] = [
    { tone: 'ok', text: 'Sent. Check the channel.' },
    { tone: 'info', text: 'Your talents changed in game. The planner follows them.' },
    { tone: 'warn', text: 'The bot lost its channel. Pick another.' },
    { tone: 'error', text: 'Discord switched the webhook off.' },
  ];
  const CHECKS: readonly {
    id: string;
    label: string;
    checked: boolean;
    disabled?: boolean;
    force?: string;
  }[] = [
    { id: 'chk-off', label: 'off', checked: false },
    { id: 'chk-on', label: 'on', checked: true },
    { id: 'chk-hover', label: 'hover', checked: false, force: 'hover' },
    { id: 'chk-focus', label: 'focus-visible', checked: true, force: 'focus-visible' },
    { id: 'chk-disabled', label: 'disabled', checked: true, disabled: true },
  ];

  let webhook = $state('https://discord.com/api/webhooks/1309/Kx');
  let invalid = $state('discord.com/channels');
</script>

{#snippet label(text: string)}
  <span class="text-muted numeric text-[11px]">{text}</span>
{/snippet}

<section class="flex flex-col gap-5" aria-labelledby="sheet-plates" data-testid="sheet-plates">
  <h2 id="sheet-plates" class="text-strong text-[22px] leading-7">Plates</h2>
  <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
    {#each LEVELS as level (level.frame)}
      <Plate frame={level.frame} flush={false}>
        <p class="text-strong m-0 text-[17px]">{level.frame}</p>
        <p class="text-muted m-0 pt-1 text-[14px]">{level.note}</p>
      </Plate>
    {/each}
  </div>
</section>

<section class="flex flex-col gap-5" aria-labelledby="sheet-fields" data-testid="sheet-fields">
  <h2 id="sheet-fields" class="text-strong text-[22px] leading-7">Fields</h2>
  <div class="grid gap-6 md:grid-cols-2">
    <Field
      id="sheet-field-default"
      label="Webhook URL"
      bind:value={webhook}
      hint="We store the URL encrypted."
    />
    <div data-force="focus-visible">
      <Field id="sheet-field-focus" label="Focused" value="delete" />
    </div>
    <Field
      id="sheet-field-error"
      label="Invalid"
      bind:value={invalid}
      error="That is a channel link, not a webhook URL."
    />
    <Field id="sheet-field-disabled" label="Disabled" value="Saved" disabled />
    <Field id="sheet-field-empty" label="Empty" placeholder="Paste the webhook URL" />
    <Field id="sheet-field-message" label="A message" rows={3} placeholder="Tell the officers about you" />
  </div>
</section>

<section class="flex flex-col gap-4" aria-labelledby="sheet-checks" data-testid="sheet-checks">
  <h2 id="sheet-checks" class="text-strong text-[22px] leading-7">Checkbox</h2>
  <div class="flex flex-wrap items-end gap-x-8 gap-y-4">
    {#each CHECKS as one (one.id)}
      <label class="flex flex-col gap-2" data-force={one.force}>
        {@render label(one.label)}
        <input type="checkbox" checked={one.checked} disabled={one.disabled} aria-label={one.label} />
      </label>
    {/each}
  </div>
  <label class="flex items-start gap-3 text-[15px] leading-[22px]">
    <input type="checkbox" checked class="mt-[1px]" />
    <span>A combat log you upload finishes parsing</span>
  </label>
</section>

<section class="flex flex-col gap-4" aria-labelledby="sheet-notices" data-testid="sheet-notices">
  <h2 id="sheet-notices" class="text-strong text-[22px] leading-7">Notices</h2>
  <div class="grid max-w-[640px] gap-3">
    {#each TONES as one (one.tone)}
      <NoticeBox tone={one.tone} role="none">{one.text}</NoticeBox>
    {/each}
  </div>
</section>

<section class="flex flex-col gap-4" aria-labelledby="sheet-ledger-dialog" data-testid="sheet-ledger-dialog">
  <h2 id="sheet-ledger-dialog" class="text-strong text-[22px] leading-7">Dialog</h2>
  {@render label('the ornate plate every modal and sheet draws, here in place')}
  <div class="max-w-[620px]">
    <Overlay kind="dialog" role="none">
      <div class="flex flex-col gap-4 px-6 pt-7 pb-7 md:px-10">
        <DialogHead
          id="sheet-ledger-dialog-title"
          title="Remove the channel?"
          line="The old channel stops getting posts."
          onclose={() => {}}
        />
        <p class="m-0 text-[15px] leading-[22px]">
          Posts stop at once. You can connect another channel any time.
        </p>
        <div class="flex justify-end gap-3 pt-2">
          <Button>Cancel</Button>
          <Button tone="danger">Remove channel</Button>
        </div>
      </div>
    </Overlay>
  </div>
</section>

<style>
  :global([data-force='focus-visible'] .ui-input),
  :global([data-force='focus-visible'] input[type='checkbox']) {
    border-color: var(--field-rim-focus);
    box-shadow: var(--field-shadow), var(--field-ring);
  }
  :global([data-force='hover'] input[type='checkbox']) {
    border-color: var(--field-rim-hover);
  }
</style>
