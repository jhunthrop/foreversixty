<!-- web/src/components/report/GroupBuffs.svelte -->
<!-- The Summary rail's buffs (owner review 2026-11-09; wow-player r6 MUST 2): what the raid brought,
     compact, with the Buffs › link. Consumables and raid-wide auras only (lib/report/raid-buffs),
     one row per buff: who held it and its uptime on them, the pull's full length counting as 100%,
     the longest held first. Heals over time, shields and procs are the Buffs tab's. The top eight. -->
<script lang="ts">
  import activeBuild from '../../data/active-build.json';
  import { counted, percent } from '../../lib/format/number';
  import { loadSharedSpellNames, nameAuras, type SpellNames } from '../../lib/report/aura-names';
  import { raidBuffRows } from '../../lib/report/raid-buffs';
  import type { SpellIconOf } from '../../lib/guild/report-spell-icons';
  import type { Summary } from '../../lib/report/types';
  import Meter from '../ui/Meter.svelte';
  import Section from '../ui/Section.svelte';
  import StatRow from '../ui/StatRow.svelte';
  import StatTable from '../ui/StatTable.svelte';
  import SpellIcon from '../ui/SpellIcon.svelte';

  let {
    summary,
    durationMs,
    players,
    spellIcon,
    tabHref,
  }: {
    summary: Summary;
    durationMs: number;
    /** The report's players; the pull's roster is counted, never a passer-by. */
    players: ReadonlySet<string>;
    spellIcon: SpellIconOf;
    tabHref: string;
  } = $props();

  const ROWS = 8;
  const COLUMNS = [{ id: 'uptime', label: 'Uptime' }] as const;

  /** The pull's roster in the scope: the players the uptime is counted over. */
  const scope = $derived(
    new Set(summary.roster.map((row) => row.guid).filter((guid) => players.size === 0 || players.has(guid))),
  );
  /** An aura up from before the pull can reach the summary unnamed: the build's spell table names it. */
  let spellNames = $state<SpellNames>({});
  $effect(() => {
    void loadSharedSpellNames(activeBuild.build).then((loaded) => {
      spellNames = loaded;
    });
  });
  const rows = $derived(raidBuffRows(nameAuras(summary.auras, spellNames), scope, durationMs).slice(0, ROWS));
</script>

{#if rows.length > 0}
  <Section
    title="Buffs"
    action={{ label: 'Buffs', href: tabHref, arrow: true }}
    panel
    flush
    testid="panel-buffs"
  >
    <div class="group-buffs">
      <StatTable columns={COLUMNS} nameHead="Buff" label="Buffs">
        {#each rows as row (row.name)}
          <StatRow figures={[{ value: percent(row.share * 100) }]}>
            {#snippet icon()}<SpellIcon
                socket
                tip={row.spellId}
                size={24}
                url={spellIcon(row.spellId, row.name, row.school)}
              />{/snippet}
            {#snippet name()}<b class="text-strong">{row.name}</b>{/snippet}
            {#snippet sub()}{counted(row.holders, 'player')}{/snippet}
            {#snippet meter()}<Meter value={row.share} tone="gold" />{/snippet}
          </StatRow>
        {/each}
      </StatTable>
    </div>
  </Section>
{/if}

<style>
  /* In the rail: a short bar in the Buffs tab's gold. A long name wraps onto a second line in its
     own column, whole, never under the bar and never cut ("Power Word: Fortitude"). */
  .group-buffs :global(.ui-st) {
    --st-bar: minmax(0, 32px);
  }
  .group-buffs :global(.ui-st-name),
  .group-buffs :global(.ui-st-name > *) {
    min-width: 0;
    white-space: normal;
    overflow-wrap: anywhere;
  }
</style>
