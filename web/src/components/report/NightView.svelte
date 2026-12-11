<!-- web/src/components/report/NightView.svelte -->
<!-- The whole night, the Summary over "All boss pulls" (logs spec 2026-11-07 6.3; raid log spec
     2026-12-09 section 1): the night's story first, each boss's pull history (PullHistory), then
     the framed panel Players across every boss pull (one StatTable: the crest, the name, the spec,
     Pulls, Damage and DPS, Healing and HPS, Taken, Active, Deaths), sliced to one boss's pulls from
     the select in its head, with the players well behind their role marked (lib/report/low-performers).
     Trash is left out for the reason
     the rankings leave it out; a zone's trash entry gets the same Players view of its own pulls
     (`trash`), with no pull history. -->
<script lang="ts">
  import { unitLabel } from '../../lib/report/names.svelte';
  import { specCell, type UnitClass } from '../../lib/report/roster-class';
  import { classColorVar } from '../../lib/report/format';
  import { formatRate } from '../../lib/report/frame';
  import type { Night, NightPlayer } from '../../lib/report/night';
  import type { StatFigure } from '../../lib/ui/stat-table';
  import { compact, counted, EMPTY_FIGURE, percent } from '../../lib/format/number';
  import { lowPerformers, lowTail, type LowMark } from '../../lib/report/low-performers';
  import Select from '../ui/Select.svelte';
  import Section from '../ui/Section.svelte';
  import StatRow from '../ui/StatRow.svelte';
  import StatTable from '../ui/StatTable.svelte';
  import Crest from '../ui/Crest.svelte';
  import CopyCsv from './CopyCsv.svelte';
  import NightRibbon from './NightRibbon.svelte';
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

  /** The boss the table is sliced to; ALL_BOSSES for every boss pull. */
  const ALL_BOSSES = '';
  let slice = $state(ALL_BOSSES);
  const sliceOptions = $derived([
    { value: ALL_BOSSES, label: 'All bosses' },
    ...night.bosses.map((boss) => ({ value: boss.name, label: boss.name })),
  ]);
  const sliced = $derived(
    slice === ALL_BOSSES ? night.players : (night.playersByBoss.get(slice) ?? night.players),
  );
  const players = $derived(sliced.filter((player) => inScope(player.guid)));
  const lowMarks = $derived(lowPerformers(players));
  const sliceBoss = $derived(night.bosses.find((boss) => boss.name === slice));

  const PLAYER_COLUMNS = [
    { id: 'pulls', label: 'Pulls' },
    { id: 'ilvl', label: 'ilvl' },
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
      // The night needs no "across every boss pull": the page says it. A slice or trash says its scope.
      trash
        ? 'across every trash pull'
        : sliceBoss === undefined
          ? ''
          : `across ${counted(sliceBoss.pulls, 'pull')}`,
      ...(loading ? [`loading ${night.fights} of ${night.expected}`] : []),
    ]
      .filter((part) => part !== '')
      .join(' · '),
  );

  const csvLines = (): string[][] => [
    ['Player', 'Class', ...PLAYER_COLUMNS.map((column) => column.label)],
    ...players.map((player) => [
      unitLabel(player.name).text,
      specCell(player, unitClasses).text,
      ...playerFigures(player).map((figure) => figure.value),
    ]),
  ];

  /** The phone line's rate: a healer's HPS, everyone else's DPS. */
  const phoneRate = (player: NightPlayer): string =>
    player.role === 'healer' ? `${formatRate(player.hps)} HPS` : `${formatRate(player.dps)} DPS`;

  /** The reason a figure is marked, for StatFigure.note; undefined when it is not. */
  function noteFor(mark: LowMark | undefined, label: string): string | undefined {
    if (mark === undefined) return undefined;
    if (label === 'Active') return mark.active || undefined;
    return mark.outputLabel === label ? mark.output || undefined : undefined;
  }

  function playerFigures(player: NightPlayer): StatFigure[] {
    const mark = lowMarks.get(player.guid);
    return [
      { value: String(player.fights) },
      player.item_level
        ? { value: String(player.item_level) }
        : { value: EMPTY_FIGURE, muted: true, label: 'No item level in the log' },
      { value: compact(player.damage_done) },
      { value: formatRate(player.dps), note: noteFor(mark, 'DPS') },
      { value: compact(player.healing_done) },
      { value: formatRate(player.hps), note: noteFor(mark, 'HPS') },
      { value: compact(player.damage_taken) },
      { value: percent(player.activity_pct), note: noteFor(mark, 'Active') },
      { value: String(player.deaths), muted: player.deaths === 0 },
    ];
  }
</script>

{#if !trash}
  <NightRibbon histories={night.histories} {onSelect} />
  <PullHistory histories={night.histories} {onSelect} />
{/if}

<Section title="Players" meta={meta || undefined} metaTestid="night-summary" testid="night-view" panel flush>
  {#snippet head()}{#if !trash && night.bosses.length > 1}<Select
        id="night-players-boss"
        class="w-[160px] md:w-[220px]"
        size="dense"
        label="Boss"
        value={slice}
        options={sliceOptions}
        testid="night-players-boss"
        onchange={(event) => (slice = (event.currentTarget as HTMLSelectElement).value)}
      />{/if}<CopyCsv lines={csvLines} inHead />{/snippet}
  <!-- Nine figures beside the name: the name keeps a floor (a raider's full name and spec) and the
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
          phone={`${phoneRate(player)} in ${counted(player.fights, 'pull')}${lowTail(lowMarks.get(player.guid))}`}
          nameTitle={display.text}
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
    --st-name: minmax(176px, 2fr);
  }
  /* A Forever name is first name and surname: from 768 it holds one line and the panel scrolls
     before it folds; on a phone it wraps whole rather than losing its surname to an ellipsis. */
  @media (min-width: 768px) {
    .night-players :global(.ui-st-name),
    .night-players :global(.ui-st-name > *) {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
</style>
