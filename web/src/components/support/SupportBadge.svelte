<!-- web/src/components/support/SupportBadge.svelte -->
<!-- A guild's support level as its painted badge (design/assets/brand/boost, copied to
     web/public/art/boost): bronze I, gold II, crowned III. No glow of its own; nothing at level 0. -->
<script lang="ts">
  import { levelNumeral, supportBadgeSrc, type SupportBadgeSize } from '../../lib/support';

  let { level, size = 32, testid }: { level: number; size?: SupportBadgeSize; testid?: string } = $props();

  const src = $derived(supportBadgeSrc(level, size));
</script>

{#if src !== null}
  <img
    {src}
    width={size}
    height={size}
    alt={`Level ${levelNumeral(level)}`}
    title={`Supported guild, level ${levelNumeral(level)}`}
    class="inline-block shrink-0 align-middle"
    style:width={`${size}px`}
    style:height={`${size}px`}
    loading="lazy"
    decoding="async"
    data-testid={testid ?? 'support-badge'}
  />
{/if}
