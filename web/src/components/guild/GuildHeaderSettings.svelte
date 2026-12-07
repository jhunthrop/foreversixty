<!-- web/src/components/guild/GuildHeaderSettings.svelte -->
<!-- Guild settings: the header image and the guild tag (plan 2026-12-06-guild-support.md Task 6),
     next to the crest. Both are level I perks of guild support: they can be set at any level and
     show on the guild page, the recruiting card, the roster and the Discord raid posts from level
     I. The header is a 4:1 banner (stored 1600 x 400, at least 800 x 200 sent). Officer only (the
     Settings tab's own gate). Utilities only: the settings tab is a lazy chunk. -->
<script lang="ts">
  import { GuildApiError, GUILD_API_FAILED, type GuildSummary } from '../../lib/guild/api';
  import { CREST_ACCEPT_ATTR, precheckCrestFile } from '../../lib/guild/crest';
  import { deleteGuildHeader, putGuildHeader, putGuildTag, tagError } from '../../lib/guild/header-api';
  import { hasLevelPerks } from '../../lib/support';
  import { button } from '../../lib/ui/button';
  import Button from '../ui/Button.svelte';
  import Field from '../ui/Field.svelte';
  import Section from '../ui/Section.svelte';

  let {
    guildId,
    guild,
    frozen = false,
    onCrestChanged,
  }: {
    guildId: number;
    guild: GuildSummary;
    frozen?: boolean;
    /** Re-reads the guild home, which carries the header and tag. */
    onCrestChanged: () => void;
  } = $props();

  let file = $state<File | null>(null);
  let preview = $state<string | null>(null);
  let tag = $state(guild.tag ?? '');
  let busy = $state<'header' | 'remove' | 'tag' | null>(null);
  let line = $state<{ ok: boolean; text: string } | null>(null);
  const tagProblem = $derived(tagError(tag));
  const unlocked = $derived(hasLevelPerks(guild.support_level ?? 0));

  function pick(event: Event): void {
    const input = event.currentTarget as HTMLInputElement;
    const chosen = input.files?.[0] ?? null;
    line = null;
    if (preview !== null) URL.revokeObjectURL(preview);
    preview = null;
    file = null;
    if (chosen === null) return;
    const problem = precheckCrestFile(chosen);
    if (problem !== null) {
      line = { ok: false, text: problem };
      input.value = '';
      return;
    }
    file = chosen;
    preview = URL.createObjectURL(chosen);
  }

  async function run(kind: 'header' | 'remove' | 'tag', action: () => Promise<string>): Promise<void> {
    busy = kind;
    line = null;
    try {
      line = { ok: true, text: await action() };
      onCrestChanged();
    } catch (thrown) {
      line = { ok: false, text: thrown instanceof GuildApiError ? thrown.message : GUILD_API_FAILED };
    } finally {
      busy = null;
    }
  }

  const saveHeader = (): Promise<void> =>
    run('header', async () => {
      if (file === null) return '';
      await putGuildHeader(guildId, file);
      file = null;
      return 'Header saved.';
    });
  const removeHeader = (): Promise<void> =>
    run('remove', async () => {
      await deleteGuildHeader(guildId);
      return 'Header removed.';
    });
  const saveTag = (): Promise<void> =>
    run('tag', async () => ((await putGuildTag(guildId, tag)) === null ? 'Tag cleared.' : 'Tag saved.'));

  $effect(() => () => {
    if (preview !== null) URL.revokeObjectURL(preview);
  });
</script>

<Section title="Header and tag" panel testid="guild-header-settings">
  <div class="flex flex-col gap-4">
    <p class="text-muted text-[13px]" data-testid="guild-header-level-note">
      {unlocked
        ? 'Shown on your guild page, recruiting card, roster and Discord raid posts.'
        : 'These show once the guild reaches support level I.'}
    </p>
    {#if preview !== null || guild.header_url}
      <img
        src={preview ?? guild.header_url ?? ''}
        alt=""
        class="rounded-field aspect-[4/1] w-full max-w-[640px] object-cover"
        data-testid="guild-header-preview"
      />
    {/if}
    <div class="flex flex-wrap items-center gap-3">
      <label
        class="{button(
          'secondary',
          'sm',
        )} has-[:focus-visible]:outline-gold cursor-pointer has-[:focus-visible]:outline-2"
      >
        Choose a header
        <input
          type="file"
          accept={CREST_ACCEPT_ATTR}
          class="sr-only"
          onchange={pick}
          disabled={busy !== null || frozen}
          aria-label="Header image, 4 to 1, at least 800 by 200"
          data-testid="guild-header-file"
        />
      </label>
      <Button
        size="sm"
        onclick={() => void saveHeader()}
        busy={busy === 'header'}
        disabled={file === null || busy !== null || frozen}
        testid="guild-header-save">Save header</Button
      >
      {#if guild.header_url}
        <Button
          tone="ghost"
          size="sm"
          onclick={() => void removeHeader()}
          busy={busy === 'remove'}
          disabled={busy !== null || frozen}>Remove</Button
        >
      {/if}
    </div>
    <form
      class="flex flex-wrap items-end gap-3"
      onsubmit={(event) => {
        event.preventDefault();
        void saveTag();
      }}
    >
      <Field
        id="guild-tag"
        label="Guild tag"
        hint="2 to 5 letters or digits, shown beside members' names."
        error={tagProblem === '' ? undefined : tagProblem}
        bind:value={tag}
        testid="guild-tag-input"
      />
      <Button
        size="sm"
        type="submit"
        busy={busy === 'tag'}
        disabled={busy !== null || frozen || tagProblem !== ''}
        testid="guild-tag-save">Save tag</Button
      >
    </form>
    {#if line !== null && line.text !== ''}
      <p class="text-[13px] {line.ok ? 'text-kill' : 'text-wipe'}" role={line.ok ? 'status' : 'alert'}>
        {line.text}
      </p>
    {/if}
  </div>
</Section>
