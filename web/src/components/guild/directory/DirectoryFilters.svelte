<!-- web/src/components/guild/directory/DirectoryFilters.svelte -->
<!-- The Recruiting guilds filters (design/mocks/leftnav, Recruiting guilds): realm, faction, the
     days the viewer can raid (day chips, their own clock), the role and class the guild must
     want, play style, loot rules and language. The parent owns the state; every change answers a
     new DirectoryFilters back at page 1. The seven days sit in one row at every width; "Clear
     filters" is a text link beside the first label, shown while any filter is set. -->
<script lang="ts">
  import { REGIONS, RULESETS } from '../../../lib/characters';
  import {
    EMPTY_FILTERS,
    LANGUAGES,
    LOOT_RULES,
    PLAY_STYLES,
    ROLES,
    WEEK,
    dayShort,
    hasFilters,
    languageName,
    type DirectoryFilters,
  } from '../../../lib/guild/directory';
  import { classDisplayName } from '../../../lib/sim/spec-label';
  import { CLASS_SLUGS, LINK } from '../../../lib/ui/primitives';
  import { FIELD_LABEL } from '../../../lib/ui/field';
  import Chips from '../../ui/Chips.svelte';
  import Select from '../../ui/Select.svelte';

  let {
    filters,
    onChange,
    idPrefix = 'directory',
  }: {
    filters: DirectoryFilters;
    onChange: (next: DirectoryFilters) => void;
    /** Field ids start with it, so the rail panel and the phone sheet never share an id. */
    idPrefix?: string;
  } = $props();

  const ANY = { value: '', label: 'Any' };
  type TextFilter = Exclude<keyof DirectoryFilters, 'days' | 'page'>;
  const fields: { key: TextFilter; label: string; options: { value: string; label: string }[] }[] = [
    {
      key: 'region',
      label: 'Region',
      options: [ANY, ...REGIONS.map((r) => ({ value: r, label: r.toUpperCase() }))],
    },
    {
      key: 'ruleset',
      label: 'Ruleset',
      options: [ANY, ...RULESETS.map((r) => ({ value: r.id, label: r.label }))],
    },
    {
      key: 'faction',
      label: 'Faction',
      options: [ANY, { value: 'alliance', label: 'Alliance' }, { value: 'horde', label: 'Horde' }],
    },
    { key: 'role', label: 'Needs my role', options: [ANY, ...ROLES] },
    {
      key: 'class',
      label: 'Needs my class',
      options: [ANY, ...CLASS_SLUGS.map((c) => ({ value: c, label: classDisplayName(c) }))],
    },
    { key: 'playStyle', label: 'Play style', options: [ANY, ...PLAY_STYLES] },
    { key: 'loot', label: 'Loot rules', options: [ANY, ...LOOT_RULES] },
    {
      key: 'language',
      label: 'Language',
      options: [ANY, ...LANGUAGES.map((l) => ({ value: l, label: languageName(l) }))],
    },
  ];

  const chips = $derived(
    WEEK.map((day) => ({ id: String(day), label: dayShort(day), on: filters.days.includes(day) })),
  );

  function set(key: TextFilter, value: string): void {
    onChange({ ...filters, [key]: value, page: 1 });
  }

  function toggleDay(id: string): void {
    const day = Number(id);
    const days = filters.days.includes(day) ? filters.days.filter((d) => d !== day) : [...filters.days, day];
    onChange({ ...filters, days: days.sort((a, b) => a - b), page: 1 });
  }
</script>

<div class="flex flex-col gap-3.5" data-testid="directory-filters">
  <div class="flex flex-col gap-[6px]">
    <div class="flex items-baseline justify-between gap-3">
      <span class={FIELD_LABEL} id={`${idPrefix}-days-label`}>I can raid on</span>
      {#if hasFilters(filters)}
        <button
          type="button"
          class="{LINK} text-[13px]"
          onclick={() => onChange({ ...EMPTY_FILTERS, days: [] })}
          data-testid="directory-clear">Clear filters</button
        >
      {/if}
    </div>
    <Chips {chips} even label="I can raid on" onToggle={toggleDay} testid="directory-days" />
  </div>
  {#each fields as field (field.key)}
    <div class="flex flex-col gap-[6px]">
      <label class={FIELD_LABEL} for={`${idPrefix}-${field.key}`}>{field.label}</label>
      <Select
        id={`${idPrefix}-${field.key}`}
        size="compact"
        options={field.options}
        bind:value={() => filters[field.key], (value) => set(field.key, value)}
      />
    </div>
  {/each}
</div>
