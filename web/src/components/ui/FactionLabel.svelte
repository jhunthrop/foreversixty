<!-- web/src/components/ui/FactionLabel.svelte -->
<!-- The one faction label (book spec 3.5): the ringed faction crest and the faction name together,
     always (the faction toggle draws the bare emblem, as the dark ledger reference does). The ring
     is crest.css's in the faction's bar colour; the name is the body ink, or the
     faction's own colour where the label is a heading. With `name={false}` the crest carries the
     name as its accessible label; the crest never stands alone. FactionLabel.astro is the twin. -->
<script lang="ts">
  import { factionLogoSrc, factionName, type Faction } from '../../lib/faction-mark';
  import { factionLabelSize } from '../../lib/ui/faction';

  let {
    faction,
    size = 18,
    name = true,
    heading = false,
    gap = 8,
    ring = true,
    testid,
  }: {
    faction: Faction;
    /** The crest in px, held to 14..28. */
    size?: number;
    name?: boolean;
    /** A heading label: the name in the faction's colour. */
    heading?: boolean;
    /** 8 by default and in the toggle, 6 in the hero line, 5 in the phone summary. */
    gap?: 8 | 6 | 5;
    /** The crest in its ring (crest.css); false draws the bare emblem, as the faction toggle does. */
    ring?: boolean;
    testid?: string;
  } = $props();

  const px = $derived(factionLabelSize(size));
  const label = $derived(factionName(faction));
</script>

<span
  class="ui-faction-label"
  data-faction={faction}
  style:gap="{gap}px"
  aria-label={name ? undefined : label}
  role={name ? undefined : 'img'}
  data-testid={testid}
>
  <img
    class={ring ? 'crest ui-faction-crest' : 'ui-faction-crest ui-faction-emblem'}
    src={factionLogoSrc(faction)}
    alt=""
    width={px}
    height={px}
    loading="lazy"
    decoding="async"
    style:--c={ring ? `var(--color-${faction}-bar)` : undefined}
  />{#if name}<span class="ui-faction-name" style:color={heading ? `var(--color-${faction})` : undefined}
      >{label}</span
    >{/if}
</span>
