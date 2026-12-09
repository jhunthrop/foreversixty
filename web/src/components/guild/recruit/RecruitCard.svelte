<!-- web/src/components/guild/recruit/RecruitCard.svelte -->
<!-- The guild's public facts, the recruit rail's first panel (batch 3, b3-guild-recruit; web layout
     spec 2026-11-05 §7.2 Recruitment): where it plays, its side and size, the raid nights in the
     officers' words, the next planned nights in the viewer's clock, and its progress this tier.
     A supported guild's card wears its level (lib/support.ts): the badge by the name, its header
     image from level I, the framed panel at II and the lead panel at III. Under the facts, how fast
     the guild usually answers an application. -->
<script lang="ts">
  import type { RecruitCard } from '../../../lib/guild/recruit-api';
  import { recruitFacts } from '../../../lib/guild/recruit-view';
  import { replySpeedLine } from '../../../lib/guild/reply-speed';
  import { supportFrame } from '../../../lib/support';
  import SupportSeal from '../../support/SupportSeal.svelte';
  import FactionLabel from '../../ui/FactionLabel.svelte';
  import Facts from '../../ui/Facts.svelte';
  import Section from '../../ui/Section.svelte';

  let { card, viewerTimezone, locale }: { card: RecruitCard; viewerTimezone: string; locale: string } =
    $props();

  const level = $derived(card.guild.support_level ?? 0);
  const reply = $derived(replySpeedLine(card.reply_hours));
  // The faction fact is the shared faction label: its crest beside its name (owner rule).
  const facts = $derived(
    recruitFacts(card, viewerTimezone, locale).map((fact) =>
      fact.id === 'faction' ? { ...fact, content: factionValue } : fact,
    ),
  );
</script>

{#snippet factionValue()}
  {#if card.guild.faction !== null}<FactionLabel faction={card.guild.faction} size={16} gap={6} />{/if}
{/snippet}

<Section title={card.guild.name} panel frame={supportFrame(level)} testid="guild-recruit-card">
  {#snippet head()}<SupportSeal {level} size={32} testid="guild-recruit-badge" />{/snippet}
  <div class="flex flex-col gap-3">
    {#if card.guild.header_url}
      <img
        src={card.guild.header_url}
        alt=""
        class="rounded-field aspect-[4/1] w-full object-cover"
        data-testid="guild-recruit-header"
      />
    {/if}
    <Facts items={facts} testid="guild-recruit-facts" />
    {#if reply !== ''}<p class="text-muted text-[13px]" data-testid="guild-recruit-reply">{reply}</p>{/if}
  </div>
</Section>
