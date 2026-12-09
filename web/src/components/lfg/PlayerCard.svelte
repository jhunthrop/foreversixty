<!-- web/src/components/lfg/PlayerCard.svelte -->
<!-- One player looking for a guild (design/mocks/leftnav, Looking for guild, without the live
     marker): the class crest, the name in class colour linking to the character page, spec,
     class, level (below max only), role and item level on one line, so every card places them the
     same way; the faction with its crest, realm type and play style; the week they can raid beside its hours
     in the viewer's clock; their note; their best boss kill (percentile, boss, figure, linked to
     the fight) and when they last updated. An officer of a recruiting guild gets "Invite to
     apply" (the guild picked when they run several) only from guilds of the character's region,
     ruleset and faction; no one else sees it. -->
<script lang="ts">
  import { rulesetLabel } from '../../lib/characters';
  import { MAX_LEVEL } from '../../lib/guides/guide-character';
  import { languageName, playStyleLabel } from '../../lib/guild/directory';
  import { GuildApiError } from '../../lib/guild/api';
  import {
    ROLE_LABELS,
    activeLine,
    invitableFrom,
    inviteRefusal,
    mismatchLine,
    nightsHours,
    nightsLabel,
    parseLine,
    type InviteGuild,
    type LfgPlayer,
  } from '../../lib/lfg';
  import { parseFigure } from '../../lib/report/format';
  import { SPEC_BY_KEY } from '../../lib/sim/specs';
  import { classDisplayName } from '../../lib/sim/spec-label';
  import { PLATE_SURFACE, classColor } from '../../lib/ui/primitives';
  import Button from '../ui/Button.svelte';
  import Crest from '../ui/Crest.svelte';
  import Divided from '../ui/Divided.svelte';
  import FactionLabel from '../ui/FactionLabel.svelte';
  import Select from '../ui/Select.svelte';
  import WeekStrip from '../ui/WeekStrip.svelte';

  let {
    player,
    inviteFrom = [],
    onInvite,
    now = new Date(),
  }: {
    player: LfgPlayer;
    /** The viewer's recruiting guilds as an officer; the invite shows only with one. */
    inviteFrom?: InviteGuild[];
    onInvite?: (guildId: number, characterKey: string) => Promise<unknown>;
    now?: Date;
  } = $props();

  const c = $derived(player.character);
  const specName = $derived(c.spec === null ? null : (SPEC_BY_KEY[c.spec]?.name ?? null));
  const who = $derived(
    [
      `${specName === null ? '' : `${specName} `}${classDisplayName(c.class)}`,
      c.level === null || c.level >= MAX_LEVEL ? null : `Level ${c.level}`,
      ROLE_LABELS[player.role],
      c.item_level === null ? null : `Item level ${c.item_level}`,
    ]
      .filter((p): p is string => p !== null)
      .join(' · '),
  );
  const facts = $derived(
    [
      `${c.region.toUpperCase()} ${rulesetLabel(c.ruleset)}`,
      playStyleLabel(player.play_style),
      languageName(player.language),
    ].filter((f): f is string => f !== null),
  );
  const days = $derived(player.availability_local.map((s) => s.day));
  const hours = $derived(nightsHours(player.availability_local));
  const stripLabel = $derived(nightsLabel(player.availability_local));
  const parse = $derived(parseLine(player.best_parse));
  const rank = $derived(parse?.percentile == null ? null : parseFigure(parse.percentile));

  let guildId = $state('');
  let status = $state<'idle' | 'sending' | 'sent'>('idle');
  let line = $state<string | null>(null);
  // Only the officer's guilds this character could join offer the invite; with none, one quiet
  // line says why instead (the API refuses the rest as invite_mismatch).
  const invitable = $derived(invitableFrom(inviteFrom, c));
  const cannotJoin = $derived(inviteFrom.length === 0 ? null : mismatchLine(inviteFrom[0], c));
  const picked = $derived(guildId === '' ? (invitable[0]?.guild_id ?? 0) : Number(guildId));
  const pickedGuild = $derived(invitable.find((g) => g.guild_id === picked));

  async function invite(): Promise<void> {
    if (onInvite === undefined || picked === 0) return;
    status = 'sending';
    line = null;
    try {
      await onInvite(picked, c.key);
      status = 'sent';
      line = 'Invite sent. They hear about it in the app and on Discord.';
    } catch (error) {
      const refusal = inviteRefusal(
        error instanceof GuildApiError ? error.code : '',
        pickedGuild === undefined ? undefined : { guild: pickedGuild, character: c },
      );
      status = refusal.invited ? 'sent' : 'idle';
      line = refusal.line;
    }
  }
</script>

<article class="{PLATE_SURFACE} flex flex-col" data-testid="player-card">
  <div class="flex items-center gap-3 px-4 pt-4 pb-2">
    <Crest cls={c.class} size={48} />
    <div class="min-w-0">
      <a
        class="font-title block truncate text-[18px] leading-[22px] hover:underline"
        style={`color: ${classColor(c.class)}`}
        href={c.path}
        data-testid="player-card-name">{c.name}</a
      >
      <div class="text-muted mt-0.5 text-[13px] leading-[18px]">{who}</div>
    </div>
  </div>
  <div class="text-text flex flex-wrap gap-x-3.5 gap-y-1 px-4 text-[13.5px]">
    {#if c.faction !== null}<FactionLabel
        faction={c.faction}
        size={16}
        gap={6}
        testid="player-card-faction"
      />{/if}
    {#each facts as fact (fact)}<span>{fact}</span>{/each}
  </div>
  <div class="flex flex-wrap items-end gap-x-3 gap-y-1 px-4 py-3" data-testid="player-card-when">
    <WeekStrip {days} label={stripLabel} />
    {#if hours !== ''}
      <span class="text-text text-[13.5px] leading-[16px] tabular-nums" aria-hidden="true">{hours}</span>
    {/if}
  </div>
  {#if player.note !== ''}
    <p class="text-text px-4 pb-3 text-[13.5px] leading-[20px] break-words" data-testid="player-card-note">
      {player.note}
    </p>
  {/if}
  {#if invitable.length === 0 && cannotJoin !== null}
    <p class="text-muted px-4 pb-3 text-[13px]" data-testid="player-card-invite-mismatch">{cannotJoin}</p>
  {:else if invitable.length > 0}
    <div class="flex flex-wrap items-center gap-2.5 px-4 pb-3" data-testid="player-card-invite">
      {#if invitable.length > 1}
        <Select
          id={`invite-guild-${c.key}`}
          size="compact"
          label="Invite to"
          options={invitable.map((g) => ({ value: String(g.guild_id), label: g.name }))}
          bind:value={guildId}
        />
      {/if}
      <Button
        tone="secondary"
        size="sm"
        disabled={status === 'sent'}
        busy={status === 'sending'}
        onclick={() => void invite()}
        testid="player-card-invite-button">{status === 'sent' ? 'Invited' : 'Invite to apply'}</Button
      >
      {#if line !== null}<span class="text-muted text-[13px]" role="status">{line}</span>{/if}
    </div>
  {/if}
  <div class="text-muted mt-auto px-4 pb-2.5 text-[13px]">
    <Divided gap={0}>
      <div class="flex w-full justify-between gap-2.5">
        {#if parse !== null}
          <a
            class="flex min-w-0 gap-1.5 truncate hover:underline"
            href={parse.href}
            data-testid="player-card-parse"
          >
            <!-- Every kill leads with its parse slot, a dash without one, so the rows line up. -->
            {#if rank !== null}
              <b style:color={rank.color} aria-label={rank.label}>{rank.text}</b>
            {:else}
              <b aria-label="No parse">–</b>
            {/if}
            <span aria-hidden="true">·</span>
            <span class="text-text truncate">{parse.encounter}</span>
            <span aria-hidden="true">·</span>
            <span class="shrink-0 tabular-nums">{parse.figure}</span>
          </a>
        {:else}
          <span>No boss kills logged</span>
        {/if}
        <span class="shrink-0">{activeLine(player.updated_at, now)}</span>
      </div>
    </Divided>
  </div>
</article>
