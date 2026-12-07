<!-- web/src/components/lfg/LfgEditor.svelte -->
<!-- The listing editor (plan 2026-12-06-looking-for-guild, task 2): pick one of your characters,
     then its role and spec, the days and hours you can raid (your own clock), a note, language,
     play style and the weekly match emails. Saving lists the character for 30 days; Refresh
     starts the 30 days again in one click; Stop looking deletes the listing. Match emails need an
     email on the account, and the switch says so when there is none. -->
<script lang="ts">
  import type { MeCharacter } from '../../lib/account/me-types';
  import { viewerZone } from '../../lib/dates';
  import { GuildApiError } from '../../lib/guild/api';
  import {
    HALF_HOURS,
    LANGUAGES,
    PLAY_STYLES,
    ROLES,
    WEEK,
    dayShort,
    languageName,
    type PlayStyle,
  } from '../../lib/guild/directory';
  import {
    NOTE_MAX,
    deleteListing,
    draftOf,
    emailSwitch,
    inputOf,
    putListing,
    refreshListing,
    type LfgListing,
    type LfgRole,
    type MyLfg,
  } from '../../lib/lfg';
  import { specsForClass } from '../../lib/guild/raid-spec';
  import { FIELD_LABEL } from '../../lib/ui/field';
  import { withRetry } from '../../lib/ui/copy';
  import Button from '../ui/Button.svelte';
  import Chips from '../ui/Chips.svelte';
  import Field from '../ui/Field.svelte';
  import Select from '../ui/Select.svelte';
  import Switch from '../ui/Switch.svelte';

  let {
    characters,
    mine,
    tz = viewerZone(),
    save = putListing,
    remove = deleteListing,
    refresh = refreshListing,
  }: {
    characters: MeCharacter[];
    mine: MyLfg;
    tz?: string;
    save?: typeof putListing;
    remove?: typeof deleteListing;
    refresh?: typeof refreshListing;
  } = $props();

  // The editor keeps its own copy of the listings once it starts writing.
  // svelte-ignore state_referenced_locally
  let listings = $state<LfgListing[]>([...mine.listings]);
  // svelte-ignore state_referenced_locally
  let key = $state(mine.listings[0]?.character_key ?? characters[0]?.key ?? '');
  const listing = $derived(listings.find((l) => l.character_key === key) ?? null);
  const current = $derived(characters.find((c) => c.key === key) ?? null);
  // svelte-ignore state_referenced_locally
  let draft = $state(draftOf(mine.listings.find((l) => l.character_key === key) ?? null));
  let busy = $state<'save' | 'refresh' | 'remove' | null>(null);
  let line = $state<string | null>(null);

  const mail = $derived(emailSwitch(mine.email_verified));
  const characterOptions = $derived(characters.map((c) => ({ value: c.key, label: c.name })));
  const specOptions = $derived([
    { value: '', label: 'Any spec' },
    ...specsForClass(current?.class ?? '').map((s) => ({ value: s.spec, label: s.name })),
  ]);
  const languages = LANGUAGES.map((code) => ({ value: code, label: languageName(code) }));
  const chips = $derived(
    WEEK.map((day) => ({ id: String(day), label: dayShort(day), on: draft.days.includes(day) })),
  );
  const until = $derived(
    listing === null
      ? null
      : new Date(listing.expires_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
  );

  function pick(next: string): void {
    key = next;
    draft = draftOf(listings.find((l) => l.character_key === next) ?? null);
    line = null;
  }

  function toggleDay(id: string): void {
    const day = Number(id);
    draft.days = draft.days.includes(day)
      ? draft.days.filter((d) => d !== day)
      : [...draft.days, day].sort((a, b) => a - b);
  }

  function keep(next: LfgListing): void {
    listings = [...listings.filter((l) => l.character_key !== next.character_key), next];
  }

  async function run(kind: 'save' | 'refresh' | 'remove', done: string): Promise<void> {
    busy = kind;
    line = null;
    try {
      if (kind === 'save') keep(await save(key, inputOf(draft, tz)));
      if (kind === 'refresh') keep(await refresh(key));
      if (kind === 'remove') {
        await remove(key);
        listings = listings.filter((l) => l.character_key !== key);
        draft = draftOf(null);
      }
      line = done;
    } catch (error) {
      line = error instanceof GuildApiError ? error.message : withRetry('That did not work.');
    } finally {
      busy = null;
    }
  }
</script>

<div class="flex flex-col gap-4" data-testid="lfg-editor">
  {#if characters.length === 0}
    <p class="text-muted text-[14px]">Add a character to your account first, then list it here.</p>
  {:else}
    <div class="flex flex-wrap items-end gap-3">
      <div class="flex flex-col gap-[6px]">
        <label class={FIELD_LABEL} for="lfg-edit-character">Character</label>
        <Select
          id="lfg-edit-character"
          size="compact"
          options={characterOptions}
          bind:value={() => key, pick}
        />
      </div>
      <p class="text-muted pb-2 text-[13px]" data-testid="lfg-edit-state">
        {listing === null ? 'Not listed' : `Listed until ${until}`}
      </p>
    </div>
    <div class="grid gap-4 md:grid-cols-4">
      <div class="flex flex-col gap-[6px]">
        <label class={FIELD_LABEL} for="lfg-edit-role">Role</label>
        <Select
          id="lfg-edit-role"
          size="compact"
          options={[...ROLES]}
          bind:value={() => draft.role, (v) => (draft.role = v as LfgRole)}
        />
      </div>
      <div class="flex flex-col gap-[6px]">
        <label class={FIELD_LABEL} for="lfg-edit-spec">Spec</label>
        <Select id="lfg-edit-spec" size="compact" options={specOptions} bind:value={draft.spec} />
      </div>
      <div class="flex flex-col gap-[6px]">
        <label class={FIELD_LABEL} for="lfg-edit-style">Play style</label>
        <Select
          id="lfg-edit-style"
          size="compact"
          options={[{ value: '', label: 'Any' }, ...PLAY_STYLES]}
          bind:value={() => draft.playStyle, (v) => (draft.playStyle = v as PlayStyle | '')}
        />
      </div>
      <div class="flex flex-col gap-[6px]">
        <label class={FIELD_LABEL} for="lfg-edit-language">Language</label>
        <Select id="lfg-edit-language" size="compact" options={languages} bind:value={draft.language} />
      </div>
    </div>
    <div class="flex flex-col gap-[6px]">
      <span class={FIELD_LABEL}>Can raid on</span>
      <Chips {chips} label="Can raid on" onToggle={toggleDay} testid="lfg-edit-days" />
    </div>
    <div class="flex flex-wrap items-end gap-3">
      <div class="flex flex-col gap-[6px]">
        <label class={FIELD_LABEL} for="lfg-edit-start">From</label>
        <Select id="lfg-edit-start" size="compact" options={HALF_HOURS} bind:value={draft.start} />
      </div>
      <div class="flex flex-col gap-[6px]">
        <label class={FIELD_LABEL} for="lfg-edit-end">Until</label>
        <Select id="lfg-edit-end" size="compact" options={HALF_HOURS} bind:value={draft.end} />
      </div>
      <p class="text-muted pb-2 text-[13px]">Your time ({tz}). Guilds see it in theirs.</p>
    </div>
    <Field
      id="lfg-edit-note"
      label="Note"
      rows={3}
      maxlength={NOTE_MAX}
      hint={`${draft.note.length} of ${NOTE_MAX}`}
      bind:value={draft.note}
    />
    <div class="flex items-start gap-3" data-testid="lfg-edit-email">
      <Switch
        checked={draft.emailMatches && !mail.disabled}
        disabled={mail.disabled}
        labelledby="lfg-edit-email-label"
        describedby={mail.why === null ? undefined : 'lfg-edit-email-why'}
        onchange={(next) => (draft.emailMatches = next)}
        testid="lfg-edit-email-switch"
      />
      <div class="flex flex-col gap-0.5">
        <span id="lfg-edit-email-label" class="text-text text-[14px]"
          >Email me up to 3 guilds that fit, once a week</span
        >
        {#if mail.why !== null}
          <span id="lfg-edit-email-why" class="text-muted text-[13px]" data-testid="lfg-edit-email-why"
            >{mail.why}</span
          >
        {/if}
      </div>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      <Button
        tone="primary"
        busy={busy === 'save'}
        disabled={busy !== null}
        onclick={() => void run('save', 'Listed for 30 days.')}
        testid="lfg-edit-save">{listing === null ? 'Start looking' : 'Save'}</Button
      >
      {#if listing !== null}
        <Button
          tone="secondary"
          busy={busy === 'refresh'}
          disabled={busy !== null}
          onclick={() => void run('refresh', 'Listed for another 30 days.')}
          testid="lfg-edit-refresh">Refresh</Button
        >
        <Button
          tone="secondary"
          busy={busy === 'remove'}
          disabled={busy !== null}
          onclick={() => void run('remove', 'You are no longer listed.')}
          testid="lfg-edit-remove">Stop looking</Button
        >
      {/if}
      {#if line !== null}<span class="text-muted text-[13px]" role="status">{line}</span>{/if}
    </div>
  {/if}
</div>
