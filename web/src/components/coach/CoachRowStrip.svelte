<!-- web/src/components/coach/CoachRowStrip.svelte -->
<!-- The row strip's face (spec 3.2 and 4.3): a full-width link under the viewer's own row, read as
     the row's second line (no band, no rule of its own: the row's hairline closes both), 36 px
     on desktop and 52 px on phone, the row hover ground on hover, the lead muted, the title strong and 600 with its 20 px spell
     icon, a `›` at the far right. Presentational: CoachRowLine owns
     the fetch. A strip that is loading holds its height so the list never moves. -->
<script lang="ts">
  import { COACH_SEPARATOR, coachCopy } from '../../lib/coach/copy';
  import type { IconUrl } from '../../lib/coach/names';
  import { STRIP_RESERVE, type RowLine, type StripPhase } from '../../lib/coach/row-line';
  import SpellIcon from '../ui/SpellIcon.svelte';
  import { ROW_HOVER } from '../../lib/ui/row';

  let {
    phase,
    line = null,
    href,
    iconUrl,
    label,
    onOpen,
    onRetry,
  }: {
    phase: StripPhase;
    line?: RowLine | null;
    href: string;
    iconUrl: IconUrl;
    /** The strip's accessible name: the whole sentence, in order. */
    label: string;
    onOpen: (event: MouseEvent) => void;
    onRetry: () => void;
  } = $props();

  const BASE = $derived(
    `flex ${STRIP_RESERVE} items-center pr-2 pl-12 text-[13px] leading-[18px] md:pl-[100px]`,
  );
  const FOCUS = 'focus-visible:outline-gold focus-visible:-outline-offset-2 focus-visible:outline-2';
</script>

{#if phase === 'loading'}
  <div class={BASE} role="status" aria-busy="true" data-testid="coach-row-loading">
    <span class="sr-only">{coachCopy.loading}</span>
    <span class="skeleton-block h-3 w-[260px] max-w-full" aria-hidden="true"></span>
  </div>
{:else if phase === 'error'}
  <button
    type="button"
    class="{BASE} {FOCUS} {ROW_HOVER} text-muted w-full text-left"
    onclick={onRetry}
    data-testid="coach-row-error"
  >
    {coachCopy.rowError}&nbsp;<span class="underline">{coachCopy.rowRetry}</span>
  </button>
{:else if line !== null}
  <a
    {href}
    class="{BASE} {FOCUS} {ROW_HOVER} group"
    aria-label={label}
    onclick={onOpen}
    data-testid="coach-row-line"
  >
    <span class="text-muted">{line.lead}</span>
    {#if line.title !== ''}
      <SpellIcon url={iconUrl(line.spellId)} size={20} tip={line.spellId ?? undefined} />
      <span class="text-strong ml-1 font-semibold group-hover:underline group-hover:underline-offset-[3px]"
        >{line.title}</span
      >
    {/if}
    <span class="text-muted ml-auto pl-2" aria-hidden="true">›</span>
  </a>
{/if}
