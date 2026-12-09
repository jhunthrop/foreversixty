<!-- web/src/components/support/SupportSeal.svelte -->
<!-- The one boost seal renderer (book spec 3.6): a guild's support level as its gilded oxblood seal
     (design/assets/brand/boost-v2, copied to web/public/art/boost), the file picked from the size by
     lib/support.ts supportBadgeSrc. Never below 24 CSS px; named "Level II" unless the caller gives
     its own `label`. No glow of its own; nothing at level 0. -->
<script lang="ts">
  import { levelNumeral, supportBadgeSrc, type SupportBadgeSize } from '../../lib/support';

  let {
    level,
    size = 32,
    label,
    testid,
  }: {
    level: number;
    size?: SupportBadgeSize;
    /** The accessible name; "Level II" by default. */
    label?: string;
    testid?: string;
  } = $props();

  const src = $derived(supportBadgeSrc(level, size));
  const name = $derived(label ?? `Level ${levelNumeral(level)}`);
</script>

{#if src !== null}
  <img
    {src}
    width={size}
    height={size}
    alt={name}
    title={`Supported guild, level ${levelNumeral(level)}`}
    class="inline-block shrink-0 align-middle"
    style:width={`${size}px`}
    style:height={`${size}px`}
    loading="lazy"
    decoding="async"
    data-testid={testid ?? 'support-badge'}
  />
{/if}
