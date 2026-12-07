<!-- web/src/components/lfg/LfgFilters.svelte -->
<!-- The Looking for guild filters (design/mocks/leftnav, Looking for guild): realm, faction, role,
     class, the days the viewer's guild raids (day chips, the viewer's own clock), play style and
     language. The same URL shape and option tables as the Recruiting guilds filters; the parent
     owns the state and every change answers new filters back at page 1. "Clear filters" is the
     Recruiting guilds reset: a text link at the right of the first label row. -->
<script lang="ts">
  import { REGIONS, RULESETS } from '../../lib/characters';
  import {
    EMPTY_FILTERS,
    LANGUAGES,
    PLAY_STYLES,
    ROLES,
    hasFilters,
    languageName,
    type DirectoryFilters,
  } from '../../lib/guild/directory';
  import { classDisplayName } from '../../lib/sim/spec-label';
  import { CLASS_SLUGS, LINK } from '../../lib/ui/primitives';
  import { FIELD_LABEL } from '../../lib/ui/field';
  import Select from '../ui/Select.svelte';
  import DayChips from './DayChips.svelte';

  let {
    filters,
    onChange,
    idPrefix = 'lfg',
  }: {
    filters: DirectoryFilters;
    onChange: (next: DirectoryFilters) => void;
    /** The controls' id prefix, distinct when the panel and the phone Sheet are both in the page. */
    idPrefix?: string;
  } = $props();

  const ANY = { value: '', label: 'Any' };
  type TextFilter = 'region' | 'ruleset' | 'faction' | 'role' | 'class' | 'playStyle' | 'language';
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
    { key: 'role', label: 'Role', options: [ANY, ...ROLES] },
    {
      key: 'class',
      label: 'Class',
      options: [ANY, ...CLASS_SLUGS.map((c) => ({ value: c, label: classDisplayName(c) }))],
    },
    { key: 'playStyle', label: 'Play style', options: [ANY, ...PLAY_STYLES] },
    {
      key: 'language',
      label: 'Language',
      options: [ANY, ...LANGUAGES.map((l) => ({ value: l, label: languageName(l) }))],
    },
  ];

  function set(key: TextFilter, value: string): void {
    onChange({ ...filters, [key]: value, page: 1 });
  }

  function toggleDay(day: number): void {
    const days = filters.days.includes(day) ? filters.days.filter((d) => d !== day) : [...filters.days, day];
    onChange({ ...filters, days: [...days].sort((a, b) => a - b), page: 1 });
  }
</script>

<div class="flex flex-col gap-3.5" data-testid={`${idPrefix}-filters`}>
  <div class="flex flex-col gap-[6px]">
    <div class="flex items-baseline justify-between gap-3">
      <span class={FIELD_LABEL}>Can raid on</span>
      {#if hasFilters(filters)}
        <button
          type="button"
          class="{LINK} text-[13px]"
          onclick={() => onChange({ ...EMPTY_FILTERS, days: [] })}
          data-testid={`${idPrefix}-clear`}>Clear filters</button
        >
      {/if}
    </div>
    <DayChips days={filters.days} label="Can raid on" onToggle={toggleDay} testid={`${idPrefix}-days`} />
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
