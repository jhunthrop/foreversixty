<!-- web/src/components/lfg/DayChips.svelte -->
<!-- The week as seven toggle chips, Monday first, for the Looking for guild filters and the listing
     editor: ui/Chips in seven equal columns on one row at every width (about 44 px each at 360),
     so Sun never wraps alone, and a lit day carries the selected ground plus a 2 px
     --color-selected-mark bar under its label, readable at arm's length. -->
<script lang="ts">
  import { WEEK, dayShort } from '../../lib/guild/directory';
  import Chips from '../ui/Chips.svelte';

  let {
    days,
    label,
    onToggle,
    testid,
  }: {
    /** The lit API day numbers (0 = Sunday). */
    days: readonly number[];
    label: string;
    onToggle: (day: number) => void;
    testid?: string;
  } = $props();

  const chips = $derived(
    WEEK.map((day) => ({ id: String(day), label: dayShort(day), on: days.includes(day) })),
  );
</script>

<div class="lfg-days">
  <Chips {chips} {label} onToggle={(id) => onToggle(Number(id))} {testid} />
</div>

<style>
  .lfg-days :global(.ui-chips) {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 4px;
  }
  /* Every day reads as a control: a visible box, like the editor's toggles. */
  .lfg-days :global(.ui-chip) {
    justify-content: center;
    padding: 0;
    border: 1px solid var(--color-line);
  }
  .lfg-days :global(.ui-chip[aria-pressed='true']) {
    background: var(--color-selected);
    border-color: var(--color-selected-mark);
    box-shadow: inset 0 -2px 0 var(--color-selected-mark);
  }
</style>
