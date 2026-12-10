<!-- web/src/components/report/NightView.svelte -->
<!-- The whole night, the Summary over "All boss pulls" (logs spec 2026-11-07 6.3; raid log spec
     2026-12-09 section 1): the night's story first, each boss's pull history (PullHistory), then
     the framed panel Players across every boss pull (one StatTable: the crest, the name, the spec,
     Pulls, Damage and DPS, Healing and HPS, Taken, Active, Deaths). Trash is left out for the reason
     the rankings leave it out; a zone's trash entry gets the same Players view of its own pulls
     (`trash`), with no pull history. -->
<script lang="ts">
  import { unitLabel } from '../../lib/report/names.svelte';
  import { specCell, type UnitClass } from '../../lib/report/roster-class';
  import { classColorVar } from '../../lib/report/format';
  import { formatRate } from '../../lib/report/frame';
  import type { Night, NightPlayer } from '../../lib/report/night';
  import type { StatFigure } from '../../lib/ui/stat-table';
  import { compact, percent } from '../../lib/format/number';
  import Section from '../ui/Section.svelte';
  import StatRow from '../ui/StatRow.svelte';
  import StatTable from '../ui/StatTable.svelte';
  import Crest from '../ui/Crest.svelte';
  import CopyCsv from './CopyCsv.svelte';
  import PullHistory from './PullHistory.svelte';

  let {
    night,
    trash = false,
    loading,
    onSelect,
    onSelectPlayer,
    unitClasses = new Map<string, UnitClass>(),
    inScope = () => true,
  }: {
    night: Night;
    /** One zone's trash folded together rather than the night's boss pulls. */
    trash?: boolean;
    loading: boolean;
    onSelect: (index: number) => void;
    onSelectPlayer: (guid: string) => void;
    unitClasses?: ReadonlyMap<string, UnitClass>;
    /** The page's Source scope: the players it keeps (the group, by default). */
    inScope?: (guid: string) => boolean;
  } = $props();

  const players = $derived(night.players.filter((player) => inScope(player.guid)));

  const PLAYER_COLUMNS = [
    { id: 'pulls', label: 'Pulls' },
    { id: 'damage', label: 'Damage' },
    { id: 'dps', label: 'DPS' },
    { id: 'healing', label: 'Healing' },
    { id: 'hps', label: 'HPS' },
    { id: 'taken', label: 'Taken' },
    { id: 'active', label: 'Active' },
    { id: 'deaths', label: 'Deaths' },
  ];

  const meta = $derived(
    [
      trash ? 'across every trash pull' : 'across every boss pull',
      ...(loading ? [`loading ${night.fights} of ${night.expected}`] : []),
    ].join(' · '),
  );

  const csvLines = (): string[][] => [
    ['Player', 'Class', ...PLAYER_COLUMNS.map((column) => column.label)],
    ...players.map((player) => [
      unitLabel(player.name).text,
      specCell(player, unitClasses).text,
      ...playerFigures(player).map((figure) => figure.value),
    ]),
  ];

  function playerFigures(player: NightPlayer): StatFigure[] {
    return [
      { value: String(player.fights) },
      { value: compact(player.damage_done) },
      { value: formatRate(player.dps) },
      { value: compact(player.healing_done) },
      { value: formatRate(player.hps) },
      { value: compact(player.damage_taken) },
      { value: percent(player.activity_pct) },
      { value: String(player.deaths), muted: player.deaths === 0 },
    ];
  }
</script>

{#if !trash}
  <PullHistory histories={night.histories} {onSelect} />
{/if}

<Section title="Players" {meta} metaTestid="night-summary" testid="night-view" panel flush>
  {#snippet head()}<CopyCsv lines={csvLines} inHead />{/snippet}
  <!-- Eight figures beside the name: the name keeps a floor (a raider's full name and spec) and the
       panel scrolls sideways rather than squeezing it to a letter a line. -->
  <div class="night-players">
    <StatTable
      columns={PLAYER_COLUMNS}
      nameHead="Player"
      bar={false}
      dense
      label="Players"
      testid="night-players"
    >
      {#each players as player (player.guid)}
        {@const display = unitLabel(player.name)}
        {@const cell = specCell(player, unitClasses)}
        <StatRow
          bar={false}
          figures={playerFigures(player)}
          phone={`${formatRate(player.dps)} DPS · ${player.fights} pulls`}
          testid={`night-player-${player.guid}`}
        >
          {#snippet icon()}<Crest cls={cell.class} size={28} />{/snippet}
          {#snippet name()}<button
              type="button"
              class="text-left font-bold hover:underline"
              style:color={classColorVar(cell.class)}
              title={display.title}
              data-testid="night-player-name"
              onclick={() => onSelectPlayer(player.guid)}>{display.text}</button
            >{/snippet}
          {#snippet sub()}{cell.text}{/snippet}
        </StatRow>
      {/each}
    </StatTable>
  </div>
</Section>

<style>
  .night-players {
    overflow-x: auto;
  }
  .night-players :global(.ui-st) {
    --st-name: minmax(150px, 2fr);
  }
</style>
