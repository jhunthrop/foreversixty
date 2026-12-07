<!-- web/src/components/guild/overview/LastRaid.svelte -->
<!-- Last raid (web layout spec 2026-11-05 §7.1, demoted): past nights collapse to one Row linking
     the report; the guild's progress ("Onyxia's Lair 1/1") follows it, so the panel leads with the
     night, not the tier. -->
<script lang="ts">
  import { guildLastRaidCopy } from '../../../lib/guild/copy';
  import EmptyState from '../../ui/EmptyState.svelte';
  import FactLine from '../FactLine.svelte';
  import Row from '../../ui/Row.svelte';
  import Section from '../../ui/Section.svelte';

  let {
    report,
    facts,
    progression,
  }: {
    report: { id: string; title: string; zone: string; day: string } | null;
    facts: readonly string[];
    progression: string;
  } = $props();
</script>

<Section panel title={guildLastRaidCopy.title} testid="guild-overview-last-raid">
  {#if report === null}
    <EmptyState
      message={guildLastRaidCopy.empty}
      action={guildLastRaidCopy.emptyAction}
      testid="last-raid-empty"
    />
  {:else}
    <Row title={report.title === '' ? report.zone : report.title} href={`/reports/${report.id}`} open>
      {#snippet subContent()}<FactLine
          facts={[report.day, ...facts]}
          testid="guild-overview-raid-facts"
        />{/snippet}
      {#snippet trail()}<span class="text-gold font-semibold">Report ›</span>{/snippet}
    </Row>
  {/if}
  {#if progression !== ''}
    <p class="text-muted mt-2 text-[13px]" data-testid="guild-overview-progress">
      {guildLastRaidCopy.progress}: <span class="text-text">{progression}</span>
    </p>
  {/if}
</Section>
