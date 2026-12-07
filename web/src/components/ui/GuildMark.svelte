<!-- web/src/components/ui/GuildMark.svelte -->
<!-- A guild's mark at a row's size (one crest language): its uploaded crest, else its faction's
     logo (lib/guild/mark.ts guildMarkSrc), in the ringed circle every crest wears (styles/crest.css
     `.crest`), the ring in the faction's colour. With neither, the muted ring alone. -->
<script lang="ts">
  import { guildMarkSrc } from '../../lib/guild/mark';

  let {
    crestUrl,
    faction,
    size,
    testid,
  }: {
    crestUrl: string | null;
    faction: 'alliance' | 'horde' | null;
    size: number;
    testid?: string;
  } = $props();

  const src = $derived(guildMarkSrc({ crest_url: crestUrl, faction }));
  const ring = $derived(faction === null ? undefined : `var(--color-${faction})`);
</script>

{#if src !== null}
  <img
    class="crest"
    {src}
    width={size}
    height={size}
    alt=""
    loading="lazy"
    decoding="async"
    style:--c={ring}
    data-testid={testid}
  />
{:else}
  <span class="crest crest-none" style:width={`${size}px`} style:height={`${size}px`} data-testid={testid}
  ></span>
{/if}
