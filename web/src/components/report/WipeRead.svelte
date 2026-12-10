<!-- web/src/components/report/WipeRead.svelte -->
<!-- Why a boss pull wiped (raid log spec 2026-12-09 section 4), from the pull's summary alone
     (lib/report/wipe.ts). `part="deaths"`: the panel Why we wiped, its meta the first death and how
     many were dead by the first minute, its table the spells that killed (SpellIcon, Deaths, a Meter
     of the share). `part="taken"`: a wipe's Damage taken by ability, the enemy abilities that hit the
     raid with Amount, the Biggest hit, and under the name how many it hit and the biggest on whom; it stands in for the Summary's
     usual Damage taken panel on a wipe. The deaths one by one stay in the rail's Deaths panel. -->
<script lang="ts">
  import { clockDuration } from '../../lib/format/duration';
  import { compact, counted, grouped } from '../../lib/format/number';
  import type { SpellIconOf } from '../../lib/guild/report-spell-icons';
  import type { WipeRead } from '../../lib/report/wipe';
  import Meter from '../ui/Meter.svelte';
  import Section from '../ui/Section.svelte';
  import SpellIcon from '../ui/SpellIcon.svelte';
  import StatRow from '../ui/StatRow.svelte';
  import StatTable from '../ui/StatTable.svelte';

  let {
    read,
    part,
    spellIcon,
    tabHref,
  }: {
    read: WipeRead;
    part: 'deaths' | 'taken';
    spellIcon: SpellIconOf;
    /** The full tab's url: Deaths for `deaths`, Damage taken for `taken`. */
    tabHref: string;
  } = $props();

  const DEATH_COLUMNS = [
    { id: 'deaths', label: 'Deaths' },
    { id: 'share', label: 'Share' },
  ];
  const TAKEN_COLUMNS = [
    { id: 'amount', label: 'Amount' },
    { id: 'max', label: 'Biggest hit' },
  ];

  const deathsMeta = $derived(
    read.firstAt === undefined
      ? ''
      : [
          `First death ${clockDuration(read.firstAt)}`,
          `${read.deadByMinute} dead by 1:00`,
          counted(read.deaths, 'death'),
        ].join(' · '),
  );
</script>

{#if part === 'deaths'}
  <Section
    title="Why we wiped"
    meta={deathsMeta}
    action={{ label: 'Deaths', href: tabHref, arrow: true }}
    panel
    flush
    testid="wipe-read"
  >
    <StatTable columns={DEATH_COLUMNS} nameHead="Killed by" label="Deaths by ability">
      {#each read.causes as row (row.spell)}
        {@const share = read.deaths === 0 ? 0 : row.deaths / read.deaths}
        <StatRow
          figures={[{ value: String(row.deaths) }, { value: `${Math.round(share * 100)}%` }]}
          phone={`${Math.round(share * 100)}% of deaths`}
          testid="wipe-cause"
        >
          {#snippet icon()}<SpellIcon
              socket
              tip={row.spellId}
              size={24}
              url={spellIcon(row.spellId, row.spell, row.school)}
            />{/snippet}
          {#snippet name()}<b class="text-strong">{row.spell}</b>{/snippet}
          {#snippet meter()}<Meter value={share} tone="muted" />{/snippet}
        </StatRow>
      {/each}
    </StatTable>
  </Section>
{:else}
  <Section
    title="Damage taken by ability"
    action={{ label: 'Damage taken', href: tabHref, arrow: true }}
    panel
    flush
    testid="wipe-taken"
  >
    <StatTable columns={TAKEN_COLUMNS} nameHead="Ability" bar={false} label="Damage taken by ability">
      {#each read.taken as row (row.spell)}
        <StatRow
          bar={false}
          figures={[{ value: compact(row.total) }, { value: grouped(row.max) }]}
          phone={`${row.players} hit · biggest ${grouped(row.max)}`}
          testid="wipe-taken-row"
        >
          {#snippet icon()}<SpellIcon
              socket
              tip={row.spellId}
              size={24}
              url={spellIcon(row.spellId, row.spell, row.school)}
            />{/snippet}
          {#snippet name()}<b class="text-strong">{row.spell}</b>{/snippet}
          {#snippet sub()}{counted(row.players, 'player')} hit, biggest on {row.maxOn}{/snippet}
        </StatRow>
      {/each}
    </StatTable>
  </Section>
{/if}
