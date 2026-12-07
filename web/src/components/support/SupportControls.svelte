<!-- web/src/components/support/SupportControls.svelte -->
<!-- The Support tab's buy block (mock design/mocks/leftnav, `.buy`): the price, then the viewer's
     own controls. A member who does not support the guild picks 1 to 10 boosts (1 by default) and,
     with more than one character in the guild, which character supports it, then Boost opens Stripe
     Checkout. A supporter sees their boosts and when they renew, changes the count, or stops
     boosting (renewal stops, the boosts run to the end of the paid month). Anyone else reads that
     only the guild's members can boost it. -->
<script lang="ts" module>
  export interface SupportCharacter {
    key: string;
    name: string;
  }
</script>

<script lang="ts">
  import { formatDate } from '../../lib/dates';
  import { GuildApiError, GUILD_API_FAILED } from '../../lib/guild/api';
  import { counted } from '../../lib/plural';
  import { boostChoices, formatPrice, monthlyLine, SUPPORT } from '../../lib/support';
  import {
    cancelSupport,
    changeSupport,
    startSupportCheckout,
    type SupportView,
  } from '../../lib/support-api';
  import Button from '../ui/Button.svelte';
  import Select from '../ui/Select.svelte';

  let {
    guildId,
    guildName,
    view,
    characters,
    onView,
    navigate = (url: string) => window.location.assign(url),
  }: {
    guildId: number;
    guildName: string;
    view: SupportView;
    /** The viewer's own characters in the guild; empty for anyone who is not a member. */
    characters: SupportCharacter[];
    onView: (next: SupportView) => void;
    /** Sends the browser to Checkout (injected by tests). */
    navigate?: (url: string) => void;
  } = $props();

  const boostOptions = boostChoices().map((n) => ({ value: String(n), label: counted(n, 'boost') }));
  const characterOptions = $derived(characters.map((c) => ({ value: c.key, label: c.name })));

  // The pickers start from the view and characters as first given, then belong to the viewer.
  // svelte-ignore state_referenced_locally
  let boosts = $state(String(view.mine?.boosts ?? 1));
  // svelte-ignore state_referenced_locally
  let characterKey = $state(characters[0]?.key ?? '');
  let busy = $state<'boost' | 'change' | 'cancel' | null>(null);
  let confirmingCancel = $state(false);
  let error = $state('');

  const mine = $derived(view.mine);
  const periodEnd = $derived(mine?.renews_at == null ? '' : formatDate(new Date(mine.renews_at)));
  const renewLine = $derived(
    mine === null || periodEnd === '' ? '' : `${mine.cancel_at_period_end ? 'Ends' : 'Renews'} ${periodEnd}`,
  );

  async function run(kind: 'boost' | 'change' | 'cancel', action: () => Promise<void>): Promise<void> {
    busy = kind;
    error = '';
    try {
      await action();
    } catch (thrown) {
      error = thrown instanceof GuildApiError ? thrown.message : GUILD_API_FAILED;
    } finally {
      busy = null;
    }
  }

  const boost = (): Promise<void> =>
    run('boost', async () => {
      navigate(await startSupportCheckout(guildId, { character_key: characterKey, boosts: Number(boosts) }));
    });

  const change = (): Promise<void> =>
    run('change', async () => {
      onView(await changeSupport(guildId, Number(boosts)));
    });

  const stop = (): Promise<void> =>
    run('cancel', async () => {
      onView(await cancelSupport(guildId));
      confirmingCancel = false;
    });
</script>

<div class="flex flex-col gap-3" data-testid="support-controls">
  <div class="flex items-baseline gap-2">
    <b class="text-strong text-[28px] leading-none font-bold">{formatPrice(SUPPORT.priceCents)}</b>
    <span class="text-muted text-[14px]">a month per boost</span>
  </div>

  {#if mine !== null}
    <p class="text-[14px]" data-testid="support-mine">
      You give <b class="text-strong">{counted(mine.boosts, 'boost')}</b> as {mine.character}{renewLine === ''
        ? '.'
        : `. ${renewLine}.`}
    </p>
    <div class="flex flex-wrap items-end gap-3">
      <Select
        bind:value={boosts}
        options={boostOptions}
        size="compact"
        label="Boosts"
        fieldLabel="Boosts"
        testid="support-boosts"
      />
      <Button
        size="sm"
        onclick={() => void change()}
        busy={busy === 'change'}
        disabled={busy !== null || (Number(boosts) === mine.boosts && !mine.cancel_at_period_end)}
        testid="support-change"
      >
        {mine.cancel_at_period_end ? 'Keep boosting' : 'Change boosts'}
      </Button>
      {#if !mine.cancel_at_period_end && !confirmingCancel}
        <Button tone="ghost" size="sm" onclick={() => (confirmingCancel = true)} testid="support-cancel">
          Stop boosting
        </Button>
      {/if}
    </div>
    {#if confirmingCancel}
      <div class="flex flex-col gap-2" data-testid="support-cancel-confirm">
        <p class="text-[13px]">
          Your boosts stop renewing{periodEnd === '' ? '' : ` and count until ${periodEnd}`}.
        </p>
        <div class="flex gap-3">
          <Button
            tone="danger"
            size="sm"
            onclick={() => void stop()}
            busy={busy === 'cancel'}
            testid="support-cancel-confirm-button"
          >
            Stop boosting
          </Button>
          <Button tone="ghost" size="sm" onclick={() => (confirmingCancel = false)}>Keep them</Button>
        </div>
      </div>
    {/if}
  {:else if characters.length > 0}
    <p class="text-[14px]">Give 1 to {SUPPORT.maxBoosts} boosts in one monthly payment.</p>
    <div class="flex flex-wrap items-end gap-3">
      {#if characters.length > 1}
        <Select
          bind:value={characterKey}
          options={characterOptions}
          size="compact"
          label="Boost as"
          fieldLabel="Boost as"
          testid="support-character"
        />
      {/if}
      <Select
        bind:value={boosts}
        options={boostOptions}
        size="compact"
        label="Boosts"
        fieldLabel="Boosts"
        testid="support-boosts"
      />
    </div>
    <Button
      tone="primary"
      onclick={() => void boost()}
      busy={busy === 'boost'}
      busyLabel="Opening checkout…"
      disabled={busy !== null || characterKey === ''}
      testid="support-boost"
    >
      Boost {guildName}
    </Button>
    {#if Number(boosts) > 1}
      <p class="text-muted text-[13px]" data-testid="support-total">{monthlyLine(Number(boosts))} in total</p>
    {/if}
  {:else}
    <p class="text-muted text-[14px]" data-testid="support-members-only">
      Only members of {guildName} can boost it.
    </p>
  {/if}

  {#if error !== ''}<p class="text-[13px]" role="alert" data-testid="support-error">{error}</p>{/if}

  <small class="text-muted text-[13px] leading-[19px]">
    Everything for finding and running a guild stays free. Boosts renew each month until you stop them, then
    run to the end of the month you paid for. Nothing changes inside the game.
  </small>
</div>
