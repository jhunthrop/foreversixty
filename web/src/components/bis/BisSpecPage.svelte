<!-- web/src/components/bis/BisSpecPage.svelte -->
<!-- The Best in slot page on the in-game paperdoll (design/specs/2026-11-09-directions.md,
     Paperdoll and Best in slot): the band holds the nav and the one control bar; the frame's title
     bar is the page's h1 (the spec, the band and faction, the set's figure), its centre the
     selected slot's client tooltip, what it is worth and Open in the sim. Signed in, the
     character's Battle.net render stands in the centre and those lines go in a bar under the frame.
     Beside the frame: the set's figures (a tank, a healer), What to stack and Where to go; below
     it the itinerary. Under 423 px the frame is its strip and two-column list. One island owns the
     state (band, faction, preset, race, sources) from the URL; it is server-rendered at the
     default state so first paint needs no script, and a deep link's non-default state is applied
     on mount behind html[data-bis-pending] (geometry kept, content hidden) so nothing swaps. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import Page from '../ui/Page.svelte';
  import ControlBar from '../ui/ControlBar.svelte';
  import PaperdollFrame from '../ui/PaperdollFrame.svelte';
  import PageHeader from '../ui/PageHeader.svelte';
  import Crest from '../ui/Crest.svelte';
  import Plate from '../ui/Plate.svelte';
  import BisSources from './BisSources.svelte';
  import BisSlotLines from './BisSlotLines.svelte';
  import BisSide from './BisSide.svelte';
  import BisItinerary from './BisItinerary.svelte';
  import ItemIcon from '../ui/ItemIcon.svelte';
  import ItemName from '../ui/ItemName.svelte';
  import ItemTooltip from '../ItemTooltip.svelte';
  import type { ItemTooltipModel } from '../../lib/items/tooltip';
  import {
    defaultReadoutSlot,
    dollTitle,
    raceName,
    LOSS_SIGN,
    readoutAlternatives,
    type Alternative,
  } from '../../lib/bis/readout';
  import { bandSlug } from '../../lib/bis/band-path';
  import { presetLabel } from '../../lib/bis/page-context';
  import { addTooltipModels, readBisPageData, readTooltipModels } from '../../lib/bis/page-registry';
  import { bandModelKey } from '../../lib/bis/model-key';
  import type { BisFullData } from '../../lib/bis/page-model';
  import {
    defaultSources,
    isDefaultState,
    parseState,
    stateSearch,
    withChange,
    type BisPageState,
  } from '../../lib/bis/page-state';
  import { choiceWords, setFigureFor, sourceChoiceFor } from '../../lib/bis/source-choice';
  import {
    changedCount,
    dollCellsFor,
    dollSummary,
    filteredPicks,
    sourceCounts,
    twoHandedSockets,
    type DollCharacter,
  } from '../../lib/bis/doll-view';
  import { itinerary, pickedSlots, simWeightsHref } from '../../lib/bis/frame-view';
  import { numberlessModel } from '../../lib/bis/style-model';
  import { bisCopy } from '../../lib/bis/copy';
  import { oneDecimal } from '../../lib/format/number';
  import { defaultSelection, type DollCell } from '../../lib/ui/paperdoll';
  import { averageItemLevel } from '../../lib/gear/paperdoll';
  import { BIS_SHOW_EVENT, takePendingShow, type BisShowDetail } from '../../lib/bis/show-event';
  import type { CompareSession } from '../../lib/bis/compare-session';
  import { readStoredSources, storeSources } from '../../lib/bis/source-store';
  import type { BisPresetId, Faction, SourceFilterKind } from '../../lib/bis/types';
  import { SOURCE_FILTER_KINDS } from '../../lib/bis/source-filter';
  import type { ControlOption } from '../../lib/ui/primitives';
  import { bisContext } from '../../lib/bis/page-context';
  import { bisBarGroups } from '../../lib/bis/bar-groups';
  import { bandHash, bisBandPath, bisSpecPath, isFoldedBand } from '../../lib/bis/band-path';
  import { bisSeoCopy } from '../../lib/bis/seo-copy';
  import {
    PRE_RAID_KINDS,
    PRE_RAID_SLUG,
    isPreRaidView,
    preRaidCopy,
    preRaidOffered,
  } from '../../lib/bis/pre-raid';
  import { specLabel } from '../../lib/sim/spec-row';
  import { SPEC_BY_KEY, type SpecStyle } from '../../lib/sim/specs';
  import { withParam } from '../../lib/ui/control-bar';
  import {
    STYLE_PARAM,
    defaultStyle,
    playstyleGroup,
    selectableStyle,
    showsMarker,
    styleOf,
  } from '../../lib/styles/playstyle';
  import { urlStyle } from '../../lib/styles/choice';
  import type { MeCharacter } from '../../lib/account/me-types';
  import { playstyleCopy } from '../../lib/styles/copy';

  let {
    spec,
    classSlug,
    specSlug,
    pathBand,
    bandInPath = false,
    pathPreRaid = false,
    preRaid,
    crestColor,
    specOptions,
    styles = [],
    raceOptions,
    dataHref,
    styleStatOrder = {},
  }: {
    spec: string;
    classSlug: string;
    specSlug: string;
    /** The band this page's URL names (lib/bis/band-path.ts); the server renders it. */
    pathBand: number;
    /** The path names the band (/60, /60/pre-raid); false on /bis/<class>/<spec>, which opens on
     *  level 60 and then follows the selected character. */
    bandInPath?: boolean;
    /** The URL is the band's pre-raid list, /bis/<class>/<spec>/60/pre-raid (lib/bis/pre-raid.ts). */
    pathPreRaid?: boolean;
    /** The level 60 list holds no raid drop: its h1 says Pre-Raid (lib/bis/seo-copy.ts). */
    preRaid: boolean;
    /** The class colour, for the signed-in character's name in the centre. */
    crestColor: string;
    specOptions: readonly ControlOption[];
    /** The spec's playstyles (lib/styles/playstyle.ts); empty for a spec with one. */
    styles?: readonly SpecStyle[];
    raceOptions: Readonly<Record<Faction, readonly { value: string; label: string }[]>>;
    /** The page's full data (every band); the HTML carries only the default state's slice. */
    dataHref: string;
    /** Each playstyle's stat order from its raid build, by style id (What to stack before weights). */
    styleStatOrder?: Readonly<Record<string, readonly string[]>>;
  } = $props();

  const inline = readBisPageData(spec);
  const inlineTooltips = readTooltipModels(spec);
  let lateTooltips = $state.raw<ReadonlyMap<number, ItemTooltipModel>>(new Map());
  let data = $state.raw(inline);
  const context = $derived(bisContext(data, raceOptions, pathBand, pathPreRaid));
  const firstBand = (): number => data.bands[0] ?? pathBand;
  /** A state's page (lib/bis/band-path.ts): the spec's path below 60 and, on the spec page, at 60
   *  too (its own band); /60 on a band page; /60/pre-raid for the pre-raid list. */
  const stateHref = (next: Pick<BisPageState, 'band' | 'sources'>): string => {
    if (isPreRaidView(next.band, next.sources))
      return `${bisBandPath(classSlug, specSlug, next.band, firstBand())}/${PRE_RAID_SLUG}`;
    return bandInPath
      ? bisBandPath(classSlug, specSlug, next.band, firstBand())
      : bisSpecPath(classSlug, specSlug);
  };
  /** A folded band's hash (`#levels-40-49`), the part of the URL after the query. */
  const stateHash = (band: number): string => (isFoldedBand(band) ? bandHash(band) : '');
  /** Settles once the full data is in (at once when the page inlined all of it). */
  let ready: Promise<void> = Promise.resolve();

  async function loadFull(): Promise<void> {
    if (!inline.partial) return;
    const response = await fetch(dataHref);
    if (!response.ok) throw new Error(`${dataHref} answered ${response.status}`);
    const { tooltips: more, ...full } = (await response.json()) as BisFullData;
    lateTooltips = new Map(addTooltipModels(more));
    data = full;
  }

  /** Runs a state change once the full data is in; a failed load keeps the default state shown. */
  function whenReady(change: () => void): void {
    void ready.then(change, () => {});
  }

  let state = $state<BisPageState>(
    parseState('', '', bisContext(inline, raceOptions, pathBand, pathPreRaid)),
  );
  let selected = $state<string | null>(null);
  let character = $state<DollCharacter | undefined>(undefined);
  let root = $state<HTMLElement | undefined>(undefined);
  let compare: CompareSession | undefined;

  function shownBand() {
    return { band: state.band, faction: state.faction, preset: state.preset };
  }

  // Read the band before the optional call: `compare?.show(shownBand())` skips the read while the
  // session is still loading, and the effect then tracks nothing and never runs again.
  $effect(() => {
    const shown = shownBand();
    compare?.show(shown);
  });

  const fallbackStyle = defaultStyle(styles)?.id;
  /** The playstyle shown (survival playstyles spec 4.2); the server renders the default. */
  let styleId = $state<string | undefined>(fallbackStyle);
  /** A style's data is published for a band: the default always, another when the page carries it. */
  const styleHasData = (id: string, band: number): boolean =>
    id === fallbackStyle || (data.styles?.[id]?.bands.includes(band) ?? false);
  const shownStyle = $derived.by(() => {
    const style = styleOf(styles, styleId);
    return style !== undefined && selectableStyle(style, state.band, (id) => styleHasData(id, state.band))
      ? style.id
      : fallbackStyle;
  });
  const styleData = $derived(shownStyle === fallbackStyle ? undefined : data.styles?.[shownStyle ?? '']);
  const styleModel = $derived(styleData?.models[bandModelKey(state.faction, state.band, state.preset)]);
  const baseModel = $derived(data.models[bandModelKey(state.faction, state.band, state.preset)]!);
  /** A style shown with no band for this faction and preset: the default's list, none of its
   *  numbers (style-model.ts), and the empty note says so. */
  const styleMissing = $derived(styleData !== undefined && styleModel === undefined);
  const model = $derived(styleModel ?? (styleMissing ? numberlessModel(baseModel) : baseModel));
  const items = $derived(styleModel && styleData ? { ...data.items, ...styleData.items } : data.items);
  const marked = $derived(styleModel !== undefined && showsMarker(styles, shownStyle));
  const choice = $derived(sourceChoiceFor(state.sources, state.band));
  const picks = $derived(filteredPicks(model, choice));
  const changed = $derived(changedCount(model, picks));
  const deps = $derived({ items, unit: model.unit, character });
  const listCells = $derived(dollCellsFor(model, deps, picks, choiceWords(state.sources, state.band)));
  /** A playstyle's list draws a two-hander's off hand as the dark "Two-handed" socket (spec 4.2). */
  const cells = $derived(styleModel ? twoHandedSockets(listCells) : listCells);
  const stops = $derived(itinerary(model, cells));
  /** A style with no weights of its own: its raid build's stat order fills What to stack. */
  const statOrder = $derived(shownStyle === fallbackStyle ? [] : (styleStatOrder[shownStyle ?? ''] ?? []));
  const figure = $derived(setFigureFor(model, state.sources, changed));
  /** The label carries the unit ("Set DPS"); a style not yet checked against logs says "simmed". */
  const figureUnit = $derived(marked ? playstyleCopy.simmed : undefined);
  /** The shown picks' mean item level, beside the set's figure. */
  const averageIlvl = $derived(averageItemLevel(pickedSlots(cells, items)));
  const counts = $derived(sourceCounts(model));
  const preRaidView = $derived(isPreRaidView(state.band, state.sources));
  /** The Pre-raid toggle shows by itself once a level 60 band holds raid or PvP gear. */
  const preRaidToggle = $derived(
    preRaidOffered(
      state.band,
      model.rows.map((row) => row.filter),
    ),
  );
  // The spec's full name, the catalogue's own ("Feral Druid (Bear)"): the h1, the list's label, the guide link.
  const fullName = $derived(specLabel(spec));
  const seoSubject = $derived({ fullName, preRaid: preRaid || preRaidView });
  /** The well's default (book spec 4.3): signed in, the first upgrade over what is worn; else the
   *  pick with the largest lead over its next best, so the readout is never empty. */
  const openingSlot = $derived.by(() => {
    if (character !== undefined) return defaultSelection(cells);
    const shown = new Map(
      cells.filter((cell) => cell.item !== null).map((cell) => [cell.slot, cell.item!.id]),
    );
    const slot = defaultReadoutSlot(
      model.rows.filter((row) => row.id !== undefined && shown.get(row.slot) === row.id),
    );
    return slot ?? defaultSelection(cells);
  });
  /** The selected slot, else the well's default. */
  const shownSlot = $derived(
    selected !== null && cells.some((cell) => cell.slot === selected) ? selected : openingSlot,
  );
  const shownCell = $derived(cells.find((each) => each.slot === shownSlot));
  const shownAlts = $derived(shownCell?.item ? alternativesFor(shownCell) : []);
  /** The well's runners-up for a cell: only while it shows the band's own pick (a source filter's
   *  re-pick has no published runners-up of its own). */
  function alternativesFor(cell: DollCell): Alternative[] {
    const row = model.rows.find((candidate) => candidate.slot === cell.slot);
    return row !== undefined && row.id !== undefined && row.id === cell.item?.id
      ? readoutAlternatives(row, items, model.unit)
      : [];
  }
  /** The doll's meta, the control values word for word (book spec 4.3): "Level 60 · Raid-ready". */
  const doll = $derived(
    dollTitle({
      spec: fullName,
      level: bandSlug(state.band),
      gear: context.presetsFor(state.faction, state.band).length > 1 ? presetLabel(state.preset) : undefined,
      preRaid: state.band >= 60 && preRaidView,
    }),
  );
  /** The frame's title, the race and the spec: "Undead Fury Warrior". */
  const dollName = $derived(`${raceName(state.race)} ${fullName}`);
  /** The head's fact line: the band's controls word for word, then when the sims ran. */
  const headMeta = $derived([doll.meta, model.answer.simmed].join(' · '));
  const preRaidAction = $derived.by(() => {
    if (!preRaidToggle) return undefined;
    const target = {
      band: state.band,
      sources: preRaidView ? defaultSources(state.band) : [...PRE_RAID_KINDS],
    };
    return {
      label: preRaidView ? preRaidCopy.turnOff : preRaidCopy.turnOn,
      href: stateHref(target),
      onclick: (event: MouseEvent) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        whenReady(() => apply(withChange(state, { sources: target.sources }, context)));
      },
    };
  });

  const barPage = $derived({
    spec,
    classSlug,
    specSlug,
    bands: data.bands,
    firstBand: firstBand(),
    specOptions,
    raceOptions,
  });
  const playstyleBar = $derived(
    playstyleGroup(styles, shownStyle ?? '', {
      level: state.band,
      hasData: (id) => styleHasData(id, state.band),
    }),
  );
  const groupsBar = $derived(
    bisBarGroups(
      barPage,
      state,
      context.presetsFor(state.faction, state.band),
      playstyleBar,
      model.raceNotes?.[state.race],
    ),
  );

  function apply(next: BisPageState, push = true): void {
    if (data.models[bandModelKey(next.faction, next.band, next.preset)] === undefined) return;
    if (next.band !== state.band || next.faction !== state.faction) selected = null;
    if (next.band !== state.band || next.faction !== state.faction || next.preset !== state.preset)
      character = undefined;
    state = next;
    if (!push) return;
    writeUrl();
  }

  /** The address for the shown state and style: the style leaves the URL at its default. */
  function writeUrl(): void {
    const search = withParam(stateSearch(state, context), STYLE_PARAM, shownStyle ?? '', fallbackStyle);
    window.history.replaceState(null, '', `${stateHref(state)}${search}${stateHash(state.band)}`);
  }

  /** The Playstyle press: shown at once, the URL and the guest choice written (spec 3.2). */
  /** The signed-in character the choice is stored on, once known. */
  let styleCharacter: MeCharacter | undefined;

  function chooseStyle(id: string): void {
    if (styleOf(styles, id) === undefined) return;
    styleId = id;
    void import('../../lib/styles/character-style').then((m) => m.rememberStyle(spec, id, styleCharacter));
    writeUrl();
  }

  /** On load: the URL, the character's saved choice, the guest's, the talents, the default
   *  (section 3.2). A spec with one style loads nothing. */
  async function applyStoredStyle(): Promise<void> {
    if (styles.length === 0) return;
    const { resolvePageStyle } = await import('../../lib/styles/character-style');
    const { resolved, character } = await resolvePageStyle(spec, {
      styles,
      level: state.band,
      ownTree: SPEC_BY_KEY[spec]?.tree_index ?? 0,
      hasData: (id) => styleHasData(id, state.band),
    });
    styleCharacter = character;
    styleId = resolved.style;
    // A ?style= the page cannot show (below its level, no list yet) is dropped from the address.
    if (urlStyle(window.location.search) !== null && resolved.source !== 'url') writeUrl();
  }

  function onControl(param: string, value: string): void {
    whenReady(() => control(param, value));
  }

  function control(param: string, value: string): void {
    if (param === 'band') apply(withChange(state, { band: Number(value) }, context));
    else if (param === 'faction') apply(withChange(state, { faction: value as Faction }, context));
    else if (param === 'preset') apply(withChange(state, { preset: value as BisPresetId }, context));
    else if (param === 'race') apply(withChange(state, { race: value }, context));
    else if (param === STYLE_PARAM) chooseStyle(value);
  }

  function onSources(next: readonly SourceFilterKind[]): void {
    storeSources(state.band, next);
    whenReady(() => apply(withChange(state, { sources: next }, context)));
  }

  function applyUrlState(): void {
    const params = new URLSearchParams(window.location.search);
    let initial = parseState(window.location.search, window.location.hash, context);
    if (!params.has('sources') && !pathPreRaid) {
      const stored = readStoredSources(initial.band);
      if (stored !== undefined) initial = { ...initial, sources: stored };
    }
    // A legacy #band-<faction>-<band> link keeps its URL: the hash is read, not rewritten.
    if (!isDefaultState(initial, context)) apply(initial, false);
  }

  /** The full data failed: the first band stays shown, with the error line and Try again. */
  let loadFailed = $state(false);

  function load(): void {
    ready = loadFull();
    void ready
      .then(
        () => {
          loadFailed = false;
          applyUrlState();
          void applyStoredStyle().catch(() => {}); // the default style stands
        },
        (error: unknown) => {
          console.error('BiS page data failed to load', error);
          loadFailed = true;
        },
      )
      .finally(() => {
        document.documentElement.removeAttribute('data-bis-pending');
      });
  }

  onMount(() => {
    load();
    const show = (detail: BisShowDetail) => {
      if (root !== undefined) delete root.dataset.bisShow;
      if (!data.bands.includes(detail.band)) return;
      whenReady(() => apply(withChange(state, { faction: detail.faction, band: detail.band }, context)));
    };
    const onShow = (event: Event) => show((event as CustomEvent<BisShowDetail>).detail);
    root?.addEventListener(BIS_SHOW_EVENT, onShow);
    const pending = root === undefined ? undefined : takePendingShow(root);
    if (pending !== undefined) show(pending);
    void import('../../lib/bis/compare-session').then(({ watchCompare }) => {
      compare = watchCompare({ build: data.build, spec, classSlug }, shownBand(), (next, race) => {
        character = next;
        if (race !== undefined && race !== state.race && context.racesFor(state.faction).includes(race)) {
          whenReady(() => apply(withChange(state, { race }, context)));
        }
      });
    });
    return () => {
      root?.removeEventListener(BIS_SHOW_EVENT, onShow);
      compare?.stop();
    };
  });
</script>

{#snippet simLink()}
  {#if model.answer.simHref}<a class="bis-sim-link" href={model.answer.simHref} data-testid="bis-sim-link"
      >{bisCopy.openInSim} ›</a
    >{/if}
{/snippet}

<!-- The frame's centre (owner ruling 2026-11-11): the signed-in character, then the selected
     slot's client tooltip, game-dark under the frame's gilt rule, ending in what the pick is worth;
     its runners-up are the readout under the frame. -->
{#snippet centre(cell: DollCell | undefined, form: 'frame' | 'list')}
  {@const shown = cell?.item ?? cell?.coveredBy}
  {@const tip = shown ? (inlineTooltips.get(shown.id) ?? lateTooltips.get(shown.id)) : undefined}
  {#if form === 'frame' && character?.render}
    <p class="bis-who" style:--c={crestColor} data-testid="bis-who">
      <b>{character.name}</b>
      <small>{bisCopy.whoLine(character.level, character.raceClass)}</small>
      <small class="bis-who-as">{bisCopy.asLastLoggedOut}</small>
    </p>
  {/if}
  {#if form === 'frame'}<span class="bis-rule" aria-hidden="true"></span>{/if}
  {#if tip}
    <div class="bis-tip" data-form={form} data-picked={selected !== null ? '' : undefined}>
      <ItemTooltip model={tip} build={data.build} floating={false}>
        {#snippet tail()}<BisSlotLines {cell} />{/snippet}
      </ItemTooltip>
    </div>
  {:else if form === 'frame' && cells.every((each) => each.item === null)}
    <p class="bis-well-empty" data-testid="bis-well-empty">
      {bisCopy.sourcesEmpty}
      <button type="button" class="bis-sim-link" onclick={() => onSources(SOURCE_FILTER_KINDS)}
        >{bisCopy.showAllSources} ›</button
      >
    </p>
  {/if}
  {#if character === undefined}{@render simLink()}{/if}
{/snippet}

<!-- The readout under the frame (mock 06-paperdoll): the shown slot and its pick on the band, then
     its runners-up, each with what it loses against the pick. -->
{#snippet readout(cell: DollCell, alts: Alternative[])}
  {@const item = cell.item}
  <section class="bis-readout" aria-label={bisCopy.alternativesTitle} data-testid="bis-alternatives">
    <Plate>
      <div class="ui-plate-band bis-readout-band">
        <h2 class="bis-readout-title">
          <span class="bis-readout-slot">{cell.label}</span>
          {#if item}<ItemName id={item.id} name={item.name} quality={item.quality} />{/if}
          {#if cell.source}<span class="bis-readout-source">{cell.source}</span>{/if}
        </h2>
        <span class="bis-readout-lead">{bisCopy.alternativesLead(model.unit)}</span>
      </div>
      <ul class="bis-alts-list">
        {#each alts as alt (alt.id)}
          <li class="bis-alt">
            <ItemIcon icon={alt.icon} quality={alt.quality} build={data.build} size={36} />
            <span class="bis-alt-text">
              <ItemName id={alt.id} name={alt.name} quality={alt.quality} />
              {#if alt.source}<small>{alt.source}</small>{/if}
            </span>
            {#if alt.dpsGain}<b class="bis-alt-gain" class:bis-alt-loss={alt.dpsGain.startsWith(LOSS_SIGN)}
                >{alt.dpsGain}</b
              >{/if}
          </li>
        {/each}
      </ul>
    </Plate>
  </section>
{/snippet}

<div
  class="bis-root"
  bind:this={root}
  data-bis-spec={spec}
  data-bis-faction={state.faction}
  data-bis-band={state.band}
  data-bis-preset={state.preset}
  data-bis-path-band={bandInPath ? pathBand : undefined}
  data-testid="bis-page"
>
  <Page layout="ledger" testid="bis-ledger">
    {#snippet header()}
      <PageHeader title={bisSeoCopy.heading(seoSubject)} testid="bis-head">
        {#snippet crest()}<Crest cls={classSlug} spec={specSlug} size={64} eager />{/snippet}
        {#snippet meta()}<span class="bis-head-meta" data-testid="bis-head-meta">{headMeta}</span>{/snippet}
      </PageHeader>
    {/snippet}
    {#snippet bar()}
      <ControlBar
        groups={groupsBar}
        label="Best in slot controls"
        labelsFrom={0}
        onchange={onControl}
        testid="bis-controls"
      >
        {#snippet end()}
          <BisSources on={state.sources} {counts} band={state.band} onchange={onSources} />
        {/snippet}
      </ControlBar>
    {/snippet}

    {#if loadFailed}
      <!-- Loaded on demand: the error state is rare and the island's budget is full. -->
      {#await import('../ui/LoadError.svelte') then { default: LoadError }}
        <LoadError message={bisCopy.loadFailed} onRetry={load} testid="bis-load-error" />
      {/await}
    {/if}
    <div class="bis-pending-hide" data-testid={`bis-band-${state.faction}-${state.band}`}>
      <div class="bis-doll">
        <PaperdollFrame
          {cells}
          build={data.build}
          title={dollName}
          shortTitle={fullName}
          meta={doll.meta}
          figure={figure
            ? {
                value: figure.value,
                unit: figureUnit,
                label: bisCopy.setFigureLabel(model.unit),
                caption:
                  figure.caption ?? (figure.error === undefined ? undefined : `±${oneDecimal(figure.error)}`),
              }
            : undefined}
          asideFigure={averageIlvl === null
            ? undefined
            : { value: averageIlvl, label: bisCopy.itemLevelLabel, caption: bisCopy.itemLevelCaption }}
          avatar={character?.avatar ?? null}
          render={character?.render ?? null}
          crest={{ cls: classSlug, spec: specSlug }}
          selected={shownSlot}
          onselect={(slot) => (selected = slot)}
          {centre}
          label={`${fullName} best in slot, ${model.label}`}
          testid="bis-doll"
        />
      </div>
      {#if shownCell?.item && shownAlts.length > 0}{@render readout(shownCell, shownAlts)}{/if}
      {#if (marked || styleMissing) && shownStyle !== undefined}
        <div class="bis-after">
          <Plate flush={false}>
            <p class="bis-style-marker" data-testid="bis-style-marker">
              {styleMissing
                ? playstyleCopy.emptyNote(
                    styleOf(styles, shownStyle)?.label ?? shownStyle,
                    styleOf(styles, fallbackStyle)?.label ?? '',
                  )
                : playstyleCopy.marker(styleOf(styles, shownStyle)?.label ?? shownStyle)}
            </p>
          </Plate>
        </div>
      {/if}
      {#if character !== undefined}
        <div class="bis-after" data-testid="bis-after">
          <Plate flush={false}>
            <div class="bis-after-row">
              <p data-testid="bis-summary">{dollSummary(cells, character, model.unit)}</p>
              {@render simLink()}
            </div>
          </Plate>
        </div>
      {/if}
      <div class="bis-side-wrap">
        <BisSide
          {model}
          {cells}
          build={data.build}
          weightsHref={simWeightsHref(model.answer.simHref)}
          whereAction={preRaidAction}
          {statOrder}
        />
      </div>
      <div class="bis-route">
        <BisItinerary {stops} build={data.build} label={`${fullName}, where to go`} />
      </div>
    </div>
  </Page>
</div>

<style>
  .bis-doll {
    width: 100%;
  }
  .bis-head-meta {
    color: var(--color-muted);
  }
  /* The signed-in character's name over the model at the top of the centre. */
  .bis-who {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: 0;
    color: var(--c);
    font-size: 15px;
    line-height: 20px;
  }
  .bis-who small {
    color: var(--color-text);
    font-size: 13px;
  }
  .bis-who .bis-who-as {
    font-style: italic;
    color: var(--color-muted);
  }
  .bis-rule {
    display: block;
    width: min(260px, 100%);
    height: 1px;
    background: var(--rule-gilt);
  }
  /* The tooltip keeps the client's dark ground; the gilt hairline seats it in the frame. */
  .bis-tip[data-form='frame'] {
    max-width: 100%;
    text-align: left;
    outline: 1px solid var(--rule-gilt);
    outline-offset: 3px;
  }
  /* The phone list shows a slot's tooltip once the player taps it, never one left open by default. */
  @media (max-width: 767px) {
    .bis-tip[data-form='list']:not([data-picked]) {
      display: none;
    }
  }
  /* The source filter emptied every slot: say so, with the press that turns every source back on. */
  .bis-well-empty {
    max-width: 260px;
    margin: 0;
    color: var(--color-text);
    font-size: 14px;
  }
  .bis-well-empty button {
    display: block;
    margin: 6px auto 0;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .bis-readout,
  .bis-after,
  .bis-side-wrap,
  .bis-route {
    margin-top: var(--section-gap);
  }
  .bis-readout-band {
    flex-wrap: wrap;
    row-gap: 4px;
    padding-block: 10px;
  }
  .bis-readout-title {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 10px;
    margin: 0;
    font: inherit;
    font-size: 15px;
    color: var(--color-text);
  }
  .bis-readout-slot {
    font-weight: 700;
    color: var(--color-label);
  }
  .bis-readout-source,
  .bis-readout-lead {
    font-weight: 400;
    color: var(--color-muted);
  }
  .bis-alts-list {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .bis-alt {
    display: grid;
    grid-template-columns: 36px minmax(0, 1fr) auto;
    gap: 14px;
    align-items: center;
    min-height: 60px;
    padding: 8px 24px 8px 16px;
    font-size: 15px;
    line-height: 20px;
  }
  .bis-alt + .bis-alt {
    border-top: 1px solid var(--color-row-rule);
  }
  .bis-alt-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .bis-alt-text small {
    color: var(--color-muted);
    font-size: 13px;
    line-height: 18px;
  }
  .bis-alt-gain.bis-alt-loss {
    color: var(--color-wipe);
  }
  .bis-alt-gain {
    color: var(--color-muted);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  /* The one quiet line for a style not yet checked against logs (spec section 8). */
  .bis-style-marker {
    color: var(--color-muted);
    font-size: 13px;
    line-height: 18px;
  }
  .bis-after-row {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px 16px;
    font-size: 14px;
    line-height: 20px;
  }
  .bis-sim-link {
    color: var(--color-gold);
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
  }
  /* Pending (lib/bis/page-pending.ts): the page keeps its frame and the side's panels, their
     titles the same at every band, and hides what the band changes until the island draws it; the
     doll waits with empty sockets (ui/PaperdollFrame's --pdf-content). */
  :global(html[data-bis-pending]) .bis-pending-hide {
    --pdf-content: hidden;
  }
  :global(html[data-bis-pending]) .bis-pending-hide :global(.bis-side-body),
  :global(html[data-bis-pending]) .bis-pending-hide :global(.bis-side-after),
  :global(html[data-bis-pending]) .bis-readout,
  :global(html[data-bis-pending]) .bis-route {
    visibility: hidden;
  }
  /* Following the character, the bar already shows its band and faction (the head script's
     style); its race and the Sources count keep their room until the island fills them. */
  :global(html[data-bis-pending][data-bis-follow]) .bis-root :global([data-param='race']),
  :global(html[data-bis-pending][data-bis-follow]) .bis-root :global([data-testid='bis-sources']) {
    visibility: hidden;
  }
</style>
