<!-- web/src/components/ui/Tag.svelte -->
<!-- A state tag: 22 px, 12 px 600 in sentence case, 1 px border on the control radius, six tones,
     an optional dot. For a state (Founder, Connected, Current, Main); source pills stay `pill`.
     `kind` is the book's kind chip (spec 3.6: Dungeon, Quest, Vendor, Crafted, Raid): never a link,
     never gold, 12/18 600 muted on the dark fill with its inset hairline, 2 px radius. -->
<script lang="ts" module>
  export type TagTone = 'gold' | 'success' | 'muted' | 'danger' | 'warn' | 'yours' | 'kind';
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';

  const BOXED = 'rounded-field h-[22px] border px-2 tracking-[.01em]';
  const TONES: Readonly<Record<TagTone, string>> = {
    gold: `${BOXED} text-gold border-gold/40 bg-gold/10`,
    success: `${BOXED} text-gain border-gain/50 bg-gain/12`,
    muted: `${BOXED} text-muted border-white/20 bg-white/[.05]`,
    danger: `${BOXED} text-wipe border-wipe/40 bg-wipe/10`,
    // The site has no separate warning hue; ember is its amber (a state to look at, not a failure).
    warn: `${BOXED} text-warn border-warn/40 bg-warn/12`,
    // The viewer's own row ("Yours", "You"): the selected state's accent edge and tint, white ink.
    yours: `${BOXED} text-strong border-selected-mark bg-selected`,
    kind: 'text-muted bg-chip shadow-chip rounded-[2px] h-[18px] px-[6px] leading-[18px]',
  };

  let {
    tone = 'gold',
    dot = false,
    title,
    testid,
    children,
  }: {
    tone?: TagTone;
    dot?: boolean;
    title?: string;
    testid?: string;
    children: Snippet;
  } = $props();
</script>

<span
  class="inline-flex items-center gap-[6px] text-[12px] font-semibold whitespace-nowrap {TONES[tone]}"
  {title}
  data-testid={testid}
  data-tone={tone}
>
  {#if dot}<span class="h-[7px] w-[7px] rounded-full bg-current" aria-hidden="true" data-testid="tag-dot"
    ></span>{/if}{@render children()}
</span>
