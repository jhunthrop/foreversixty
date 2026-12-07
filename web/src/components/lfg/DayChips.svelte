<!-- web/src/components/lfg/DayChips.svelte -->
<!-- The week as seven toggle chips, Monday first, for the Looking for guild filters and the listing
     editor: ui/Chips `even`, seven equal columns on one row at every width, so Sun never wraps
     alone; the lit state is the primitive's selected mark. -->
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

<Chips {chips} {label} onToggle={(id) => onToggle(Number(id))} {testid} even />
