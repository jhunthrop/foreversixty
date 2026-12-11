<!-- web/src/components/sim/tools/ComboResults.svelte -->
<!-- Design 3.3. Every number here comes from the result: the ranking, the within-error
     grouping and each delta's own error are the engine's, and this component neither sorts
     nor recomputes any of them. -->
<script lang="ts">
  import type { Item, ItemSet } from '../../../lib/game/types';
  import { slotLabelForClass } from '../../../lib/bis/slot-display-labels';
  import type { BulkResult } from '../../../lib/sim/bulk-types';
  import { confidenceBand, formatMargin } from '../../../lib/sim/estimate';
  import {
    anyKeepsSetBonus,
    closestOverlappingPair,
    collapsedComboCount,
    comboKey,
    comboRows,
    deltaLabel,
    exactTieGroups,
    headlineFor,
    keepsSetBonus,
    rowName,
    signedGainLabel,
    slotSummary,
  } from '../../../lib/sim/combos';
  import { bulkCopy, toolFixCopy } from '../../../lib/sim/copy';
  import { poolQualityCopy } from '../../../lib/sim/pool-quality-copy';
  import type { StatColumn } from '../../../lib/ui/stat-table';
  import Row from '../../ui/Row.svelte';
  import StatRow from '../../ui/StatRow.svelte';
  import StatTable from '../../ui/StatTable.svelte';
  import SaveSimForm from './SaveSimForm.svelte';
  import SubstitutionChips from './SubstitutionChips.svelte';
  import ToolSection from './ToolSection.svelte';

  import { grouped } from '../../../lib/format/number';
  let {
    result,
    items,
    sets,
    treeVersion,
    partial,
    onsave,
  }: {
    result: BulkResult;
    items: ReadonlyMap<number, Item>;
    sets: readonly ItemSet[];
    treeVersion: string;
    partial: boolean;
    /** `store.save`, kept a callback rather than a `store` prop -- this component only
     *  ever needs the one method. */
    onsave: (title: string) => Promise<string | null>;
  } = $props();

  /** The ranking's figure columns: the combination's DPS (primary), its gain, its share. */
  const COLUMNS: readonly StatColumn[] = [
    { id: 'dps', label: bulkCopy.resultsDps },
    { id: 'delta', label: bulkCopy.resultsDelta },
    { id: 'percent', label: bulkCopy.resultsPercent },
  ];

  function dpsOf(mean: number): string {
    return grouped(mean);
  }

  const FOUR_PIECE = 4;
  let keepSet = $state(false);

  const rows = $derived(
    comboRows(result).filter((row) => !keepSet || keepsSetBonus(row.combo, result, items, sets, FOUR_PIECE)),
  );
  /**
   * How many of `result.combos` `comboRows`' own de-dupe folded away -- computed off the
   * result itself, not off `rows` above: `rows` also runs the "keep 4-piece" filter, an
   * unrelated, player-chosen reduction that has nothing to do with the ring/trinket
   * both-slots collapse this note explains (final whole-branch review, Important 2). Tying
   * the note to that filter too would make it flicker (or misreport "0 collapsed") every
   * time the player ticks the box, for a reason the note does not describe.
   */
  const collapsed = $derived(collapsedComboCount(result));
  const summary = $derived(slotSummary(result));

  /**
   * dps D24: "Only combinations keeping a 4-piece set bonus" and its checkbox used to show
   * over every result, including a character with no 4-piece set anywhere in play, where
   * ticking it can only empty the table. Shown only when the result proves it can matter.
   */
  const canKeepSet = $derived(anyKeepsSetBonus(result, items, sets, FOUR_PIECE));

  /** dps D36: rows tied to the decimal on genuinely different items, explained once. */
  const tieGroups = $derived(exactTieGroups(rows));

  /**
   * newcomer round 4 / dps D25-pattern: "too close to separate" shown only when it is
   * actually true of an adjacent pair in the ranking, named to that pair.
   */
  const overlap = $derived(closestOverlappingPair(rows));

  /**
   * newcomer round 4 (review.md:83-110): the same pasted build reads a different DPS in
   * the editor's own preview (that build's own gear) and in this table (the CURRENT
   * character's gear, only the talents substituted) -- both correct, never explained.
   * `bulkCopy.talentsIntro` says this once at the top of the page; this repeats it beside
   * the numbers themselves, since that is where the disagreement is actually read.
   */
  const isTalentsMode = $derived(result.request.bulk?.mode === 'talents');

  const equippedFigure = $derived(grouped(result.equipped.mean));
  const equippedBand = $derived(formatMargin(confidenceBand(result.equipped)));

  /**
   * `store.save` (bulk-store.svelte.ts) has no fallback title of its own -- unlike `/sim`'s
   * `save()`, which falls back to the settings clause -- so this page always passes one,
   * composed from the result's own headline (combos.ts's `headlineFor`) with `bulkCopy`'s
   * own "nothing beat what you have on" line as the one case that has no winner to name.
   */
  const saveTitleFor = $derived(headlineFor(result) === '' ? bulkCopy.noGain : headlineFor(result));

  /** A stopped run has nothing finished worth naming and saving. */
  const canSave = $derived(!partial);
</script>

<ToolSection title={bulkCopy.resultsTitle} testid="sim-combos">
  <div class="flex flex-col gap-3">
    {#if partial}
      <p class="text-strong text-[13px]" role="status">{bulkCopy.partial}</p>
    {/if}

    <p class="text-strong text-[15px] tabular-nums" data-testid="sim-equipped-line">
      {bulkCopy.resultsEquipped}: {equippedFigure} ± {equippedBand}
      <span class="text-muted text-[13px]">{bulkCopy.ranAtStages(result.stages)}</span>
    </p>

    {#if isTalentsMode}
      <p class="text-muted text-[13px]" data-testid="sim-talents-gear-locked">
        {poolQualityCopy.talentsGearLockedNote}
      </p>
    {/if}

    {#if canKeepSet}
      <label class="text-text flex min-h-11 w-fit items-center gap-2 text-[14px]">
        <input
          type="checkbox"
          class="accent-gold h-5 w-5"
          data-testid="sim-keep-set"
          bind:checked={keepSet}
        />
        {bulkCopy.keepFourPiece}
      </label>
    {/if}

    {#if rows.length === 0}
      <p class="text-muted text-[13px]">{bulkCopy.noGain}</p>
    {:else}
      {#if tieGroups.length > 0}
        <p class="text-muted text-[13px]" data-testid="sim-exact-ties">
          {poolQualityCopy.exactTieNote(tieGroups.reduce((total, group) => total + group.length, 0))}
        </p>
      {/if}
      <!-- The ranking as a ui/StatTable: the rank in the lead column, what the combination
           changed as the name, then DPS, gain and share. The leader's within-error group is
           named on its sub line. Below 1024 the
           table keeps the DPS with the gain under it. -->
      <StatTable
        columns={COLUMNS}
        nameHead={bulkCopy.resultsChange}
        bar={false}
        open
        label={bulkCopy.resultsTitle}
      >
        {#each rows as row (comboKey(row))}
          <StatRow
            bar={false}
            figures={[
              { value: dpsOf(row.combo.dps.mean) },
              { value: deltaLabel(row.combo.delta) },
              { value: `${row.percent.toFixed(1)}%`, muted: true },
            ]}
            phone={deltaLabel(row.combo.delta)}
            testid="sim-combo-row"
          >
            {#snippet icon()}
              <span class="text-muted block text-right text-[15px] leading-7 font-bold tabular-nums"
                >{row.rank}</span
              >
            {/snippet}
            {#snippet name()}
              <span class="sr-only">{bulkCopy.resultsRank} {row.rank}</span>
              <SubstitutionChips
                substitutions={row.combo.substitutions}
                {items}
                {treeVersion}
                classSlug={result.request.character.class}
              />
            {/snippet}
            {#snippet sub()}
              {#if row.withinError}
                <span>{bulkCopy.withinError}</span>
              {/if}
            {/snippet}
          </StatRow>
        {/each}
      </StatTable>
      <!-- Fix round 1, minor 1: nothing to "tell apart" with exactly one finalist.
           newcomer round 4 / dps D25-pattern: shown only when `closestOverlappingPair`
           proves an adjacent pair actually overlaps, named to the pair it is true of. -->
      {#if overlap !== null}
        <p class="text-muted text-[13px]" data-testid="sim-within-error-note">
          {poolQualityCopy.withinErrorNoteNaming(rowName(overlap.a), rowName(overlap.b))}
        </p>
      {/if}
      <!-- Final whole-branch review, Important 2: the run bar's own count (store.combinations)
           is the engine's simCount over the submitted request, before comboRows' de-dupe
           collapses a ring or trinket tried in both slots into one row -- so this table can
           show fewer rows than that count said. -->
      {#if collapsed > 0}
        <p class="text-muted text-[13px]" data-testid="sim-combos-collapsed">
          {toolFixCopy.combosCollapsedNote(collapsed)}
        </p>
      {/if}
    {/if}

    {#if summary.length > 0}
      <div class="pt-3" data-testid="sim-slot-summary">
        <h3 class="text-strong text-[15px] leading-5 font-bold">{bulkCopy.slotSummary}</h3>
        <p class="text-muted text-[13px]">{bulkCopy.slotSummaryNote}</p>
        <div class="pt-1">
          {#each summary as row (`${row.slot}-${row.item_id}`)}
            <Row
              title={row.name}
              sub={slotLabelForClass(row.slot, result.request.character.class)}
              open
              density="slim"
            >
              {#snippet trail()}
                <span class="text-gold text-[15px] font-bold tabular-nums">{signedGainLabel(row.gain)}</span>
              {/snippet}
            </Row>
          {/each}
        </div>
      </div>
    {/if}

    <!-- The bulk store's `save()` has no fallback title of its own, so `saveTitleFor` above is
         always passed explicitly. SaveSimForm is the one save flow every bulk tool page and
         StatWeights share. -->
    <SaveSimForm {onsave} titleFor={saveTitleFor} {canSave} />

    <div class="pt-3" data-testid="sim-rules">
      <h3 class="text-strong text-[15px] leading-5 font-bold">{bulkCopy.rulesTitle}</h3>
      <ul class="text-muted flex list-disc flex-col gap-1 pt-1 pl-5 text-[13px]">
        {#each bulkCopy.rules as rule (rule)}
          <li>{rule}</li>
        {/each}
      </ul>
    </div>
  </div>
</ToolSection>
