<!-- web/src/components/shell/topbar/InboxList.svelte -->
<!-- Messages' body (spec 2026-12-07-top-bar.md 5.2, 5.4), shared by the desktop popover and the
     phone sheet: one row per conversation, newest first, the per-thread unread pill and the
     application's status at right; "All applications" for officers at the foot. -->
<script lang="ts">
  import CharacterName from '../../ui/CharacterName.svelte';
  import Crest from '../../ui/Crest.svelte';
  import GuildMark from '../../ui/GuildMark.svelte';
  import LoadError from '../../ui/LoadError.svelte';
  import { rowTime } from '../../../lib/topbar/bell';
  import { pillText, topbarCopy as copy } from '../../../lib/topbar/copy';
  import { inboxRows } from '../../../lib/topbar/inbox';
  import type { InboxState } from '../../../lib/topbar/panels.svelte';

  let {
    inbox,
    guildCount,
    applicationsHref,
    now,
  }: {
    inbox: InboxState;
    /** How many guilds the viewer is an officer of. */
    guildCount: number;
    /** The officers' foot link; null for anyone else. */
    applicationsHref: string | null;
    now: Date;
  } = $props();

  const rows = $derived(inboxRows(inbox.threads, Math.max(guildCount, inbox.officerGuilds)));
  const times = $derived(new Map(inbox.threads.map((thread) => [thread.thread, thread.updated_at])));
</script>

<div class="bar-pop-list" data-testid="inbox-list">
  {#if inbox.load === 'loading'}
    <div aria-busy="true" data-testid="inbox-loading">
      {#each [0, 1, 2] as n (n)}
        <div class="bar-pop-skel" aria-hidden="true">
          <i style="height:36px"></i>
          <span
            ><i style="height:13px;width:60%"></i><i style="height:11px;width:90%;margin-top:7px"></i></span
          >
          <i style="height:11px"></i>
        </div>
      {/each}
    </div>
  {:else if inbox.load === 'failed'}
    <div class="bar-pop-line">
      <LoadError message={copy.messagesFailed} onRetry={() => void inbox.open()} testid="inbox-error" />
    </div>
  {:else if rows.length === 0}
    <p class="bar-pop-line" data-testid="inbox-empty">{copy.noMessages}</p>
  {:else}
    {#each rows as row (row.thread)}
      <a
        class="bar-pop-row"
        class:is-unread={row.unread > 0}
        href={row.href}
        data-testid="inbox-row"
        onclick={() => inbox.read(row.thread)}
      >
        {#if row.lead.kind === 'class'}
          <Crest cls={row.lead.cls} size={36} />
        {:else}
          <GuildMark crestUrl={row.lead.crestUrl} faction={row.lead.faction} size={36} />
        {/if}
        <span class="min-w-0">
          <span class="bar-pop-row-title"
            >{#if row.titleClass !== null}<CharacterName
                name={row.title}
                cls={row.titleClass}
                weight="inherit"
              />{:else}<span class="bar-pop-guild">{row.title}</span>{/if}</span
          >
          {#if row.detail !== ''}<span class="bar-pop-row-body">{row.detail}</span>{/if}
          {#if row.preview !== ''}<span class="bar-pop-row-body bar-pop-one">{row.preview}</span>{/if}
        </span>
        <span class="bar-pop-row-side">
          <span>{rowTime(times.get(row.thread) ?? '', now)}</span>
          {#if row.unread > 0}<span class="bar-pill" aria-label={`${row.unread} unread`}
              >{pillText(row.unread)}</span
            >{/if}
          {#if row.status !== null}<span class="bar-pop-status" data-tone={row.status.tone}
              >{row.status.word}</span
            >{/if}
        </span>
      </a>
    {/each}
  {/if}
</div>
{#if applicationsHref !== null}
  <div class="bar-pop-foot">
    <a class="bar-pop-link" href={applicationsHref} data-testid="inbox-applications"
      >{copy.allApplications} ›</a
    >
  </div>
{/if}
