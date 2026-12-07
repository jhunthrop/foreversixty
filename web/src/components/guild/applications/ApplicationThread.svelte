<!-- web/src/components/guild/applications/ApplicationThread.svelte -->
<!-- An application's message thread (plan 2026-12-06-applications-and-signups.md Task 3): the
     applicant and the guild's officers, oldest first, each line with who wrote it and when, then a
     box to write (up to 1000 characters). Messages are plain text, shown as text (Svelte escapes
     them). The site is the source; the bot mirrors each message into the recruiting channel. A
     decided application closes to new messages 14 days after the decision, a withdrawn one at once:
     the box then reads closed. `thread` and `onSend` are injected so the component renders in tests
     without a network. -->
<script lang="ts">
  import { relativeTime } from '../../../lib/dates';
  import { GuildApiError, GUILD_API_FAILED } from '../../../lib/guild/api';
  import {
    APPLICATION_MESSAGE_MAX,
    fetchApplicationThread,
    postApplicationMessage,
    type ApplicationMessage,
    type ApplicationThread,
  } from '../../../lib/guild/recruit-api';
  import Button from '../../ui/Button.svelte';
  import Field from '../../ui/Field.svelte';

  let {
    guildId,
    applicationId,
    thread: given = null,
    load = fetchApplicationThread,
    send = postApplicationMessage,
    now = new Date(),
    testid = 'application-thread',
  }: {
    guildId: number;
    applicationId: number;
    /** A thread already read (tests, or a parent that read it); null reads it on mount. */
    thread?: ApplicationThread | null;
    load?: (guildId: number, appId: number) => Promise<ApplicationThread>;
    send?: (guildId: number, appId: number, body: string) => Promise<ApplicationMessage>;
    now?: Date;
    testid?: string;
  } = $props();

  // svelte-ignore state_referenced_locally
  let thread = $state<ApplicationThread | null>(given);
  let status = $state<'loading' | 'ready' | 'failed'>(given === null ? 'loading' : 'ready');
  let draft = $state('');
  let sending = $state(false);
  let error = $state('');

  $effect(() => {
    if (given !== null) return;
    let live = true;
    load(guildId, applicationId)
      .then((read) => {
        if (!live) return;
        thread = read;
        status = 'ready';
      })
      .catch(() => {
        if (live) status = 'failed';
      });
    return () => {
      live = false;
    };
  });

  const trimmed = $derived(draft.trim());
  const tooLong = $derived(draft.length > APPLICATION_MESSAGE_MAX);

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    if (thread === null || trimmed === '' || tooLong) return;
    sending = true;
    error = '';
    try {
      const message = await send(guildId, applicationId, trimmed);
      thread = { ...thread, messages: [...thread.messages, message] };
      draft = '';
    } catch (thrown) {
      error = thrown instanceof GuildApiError ? thrown.message : GUILD_API_FAILED;
      if (thrown instanceof GuildApiError && thrown.code === 'thread_closed')
        thread = { ...thread, closed: true };
    } finally {
      sending = false;
    }
  }

  const who = (m: ApplicationMessage): string => (m.own ? 'You' : m.author_name);
  const side = (m: ApplicationMessage): string => (m.author_role === 'officer' ? 'Officer' : 'Applicant');
</script>

<div class="flex flex-col gap-3" data-testid={testid}>
  {#if status === 'loading'}
    <p class="text-muted text-[13px]">Reading messages…</p>
  {:else if status === 'failed' || thread === null}
    <p class="text-wipe text-[13px]" role="alert">The messages did not load.</p>
  {:else}
    {#if thread.messages.length === 0}
      <p class="text-muted text-[13px]" data-testid={`${testid}-empty`}>
        {thread.role === 'officer'
          ? 'No messages yet. Ask the applicant anything.'
          : 'No messages yet. Officers can reply here.'}
      </p>
    {:else}
      <ol class="m-0 flex list-none flex-col gap-2 p-0" data-testid={`${testid}-messages`}>
        {#each thread.messages as m (m.id)}
          <li
            class={['rounded-field border-line-soft border px-3 py-2', m.own && 'bg-selected']}
            data-testid={`${testid}-message`}
          >
            <div class="text-muted flex flex-wrap gap-x-2 text-[12px]">
              <b class="text-strong">{who(m)}</b><span>{side(m)}</span><span
                >{relativeTime(new Date(m.created_at), now)}</span
              >
            </div>
            <p class="m-0 text-[14px] [overflow-wrap:anywhere] whitespace-pre-line">{m.body}</p>
          </li>
        {/each}
      </ol>
    {/if}
    {#if thread.closed}
      <p class="text-muted text-[13px]" data-testid={`${testid}-closed`}>This thread is closed.</p>
    {:else}
      <form class="flex flex-col gap-2" onsubmit={(event) => void submit(event)}>
        <Field
          id={`${testid}-${applicationId}-box`}
          label="Message"
          labelHidden
          rows={3}
          maxlength={APPLICATION_MESSAGE_MAX}
          placeholder={thread.role === 'officer' ? 'Reply to the applicant' : 'Write to the officers'}
          bind:value={draft}
          disabled={sending}
          testid={`${testid}-box`}
        />
        <div class="flex items-center gap-3">
          <Button
            size="sm"
            type="submit"
            busy={sending}
            busyLabel="Sending…"
            disabled={sending || trimmed === '' || tooLong}
            testid={`${testid}-send`}>Send</Button
          >
          <span class="text-muted text-[12px] tabular-nums">{draft.length} / {APPLICATION_MESSAGE_MAX}</span>
        </div>
        {#if error !== ''}<p class="text-wipe text-[13px]" role="alert">{error}</p>{/if}
      </form>
    {/if}
  {/if}
</div>
