<!-- web/src/components/guild/recruit/RecruitDetails.svelte -->
<!-- The recruiting card's structured details in the officers' editor (plan 2026-12-06-recruiting-
     guilds, task 4): play style, loot rules, language, and the raid week as day chips plus one
     start and end time in half hours. Labels come from the one table the directory reads
     (lib/guild/directory.ts). -->
<script lang="ts">
  import type { CardDraft } from '../../../lib/guild/applications-view';
  import {
    LANGUAGES,
    LOOT_RULES,
    PLAY_STYLES,
    WEEK,
    dayShort,
    languageName,
    type LootRule,
    type PlayStyle,
  } from '../../../lib/guild/directory';
  import { applicationsCopy as copy } from '../../../lib/guild/recruit-copy';
  import { FIELD_LABEL } from '../../../lib/ui/field';
  import Chips from '../../ui/Chips.svelte';
  import Select from '../../ui/Select.svelte';

  let { draft = $bindable() }: { draft: CardDraft } = $props();

  const NONE = { value: '', label: copy.card.notSet };
  const HALF_HOURS = Array.from({ length: 48 }, (_, i) => {
    const clock = `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'}`;
    return { value: clock, label: clock };
  });
  const languages = LANGUAGES.map((code) => ({ value: code, label: languageName(code) }));
  const chips = $derived(
    WEEK.map((day) => ({ id: String(day), label: dayShort(day), on: draft.raidDays.includes(day) })),
  );

  function toggleDay(id: string): void {
    const day = Number(id);
    draft.raidDays = draft.raidDays.includes(day)
      ? draft.raidDays.filter((d) => d !== day)
      : [...draft.raidDays, day].sort((a, b) => a - b);
  }
</script>

<div class="grid gap-4 md:grid-cols-3" data-testid="guild-recruit-edit-details">
  <div class="flex flex-col gap-[6px]">
    <label class={FIELD_LABEL} for="guild-recruit-edit-play-style">{copy.card.playStyle}</label>
    <Select
      id="guild-recruit-edit-play-style"
      size="compact"
      options={[NONE, ...PLAY_STYLES]}
      bind:value={() => draft.playStyle, (v) => (draft.playStyle = v as PlayStyle | '')}
    />
  </div>
  <div class="flex flex-col gap-[6px]">
    <label class={FIELD_LABEL} for="guild-recruit-edit-loot">{copy.card.loot}</label>
    <Select
      id="guild-recruit-edit-loot"
      size="compact"
      options={[NONE, ...LOOT_RULES]}
      bind:value={() => draft.loot, (v) => (draft.loot = v as LootRule | '')}
    />
  </div>
  <div class="flex flex-col gap-[6px]">
    <label class={FIELD_LABEL} for="guild-recruit-edit-language">{copy.card.language}</label>
    <Select id="guild-recruit-edit-language" size="compact" options={languages} bind:value={draft.language} />
  </div>
</div>
<div class="flex flex-col gap-[6px]">
  <span class={FIELD_LABEL}>{copy.card.raidDays}</span>
  <Chips {chips} label={copy.card.raidDays} onToggle={toggleDay} testid="guild-recruit-edit-days" />
</div>
<div class="flex flex-wrap items-end gap-3">
  <div class="flex flex-col gap-[6px]">
    <label class={FIELD_LABEL} for="guild-recruit-edit-start">{copy.card.raidStart}</label>
    <Select id="guild-recruit-edit-start" size="compact" options={HALF_HOURS} bind:value={draft.start} />
  </div>
  <div class="flex flex-col gap-[6px]">
    <label class={FIELD_LABEL} for="guild-recruit-edit-end">{copy.card.raidEnd}</label>
    <Select id="guild-recruit-edit-end" size="compact" options={HALF_HOURS} bind:value={draft.end} />
  </div>
  <p class="text-muted pb-2 text-[13px]">{copy.card.raidHoursHint}</p>
</div>
