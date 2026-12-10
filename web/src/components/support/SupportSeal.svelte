<!-- web/src/components/support/SupportSeal.svelte -->
<!-- The one boost seal renderer (book spec 3.6): a guild's support level as its gilded oxblood seal
     (design/assets/brand/boost-v2, copied to web/public/art/boost), the file picked from the size by
     lib/support.ts supportBadgeSrc. Never below 24 CSS px; named "Level II" unless the caller gives
     its own `label`; an empty `label` makes it decorative (the caller names the control). No glow
     of its own; the disc, not the file box, sits on the line's centre (supportSealDrop); nothing at level 0 (a Boost mark asks lib/support.ts boostMarkLevel for level I). -->
<script lang="ts">
  import { levelNumeral, supportBadgeSrc, supportSealDrop, type SupportBadgeSize } from '../../lib/support';

  let {
    level,
    size = 32,
    label,
    testid,
  }: {
    level: number;
    size?: SupportBadgeSize;
    /** The accessible name; "Level II" by default, "" for a decorative seal. */
    label?: string;
    testid?: string;
  } = $props();

  const src = $derived(supportBadgeSrc(level, size));
  const drop = $derived(supportSealDrop(level, size));
  const name = $derived(label ?? `Level ${levelNumeral(level)}`);
</script>

{#if src !== null}
  <img
    {src}
    width={size}
    height={size}
    alt={name}
    title={name === '' ? undefined : `Supported guild, level ${levelNumeral(level)}`}
    aria-hidden={name === '' ? 'true' : undefined}
    class="inline-block shrink-0 align-middle"
    style:width={`${size}px`}
    style:height={`${size}px`}
    style:translate={drop === 0 ? undefined : `0 ${drop}px`}
    loading="lazy"
    decoding="async"
    data-testid={testid ?? 'support-badge'}
  />
{/if}
