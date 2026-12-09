<!-- web/src/components/ui/PaperdollFrame.svelte -->
<!-- The paperdoll in the gilt language (dark ledger spec, "Best in slot"; mocks 06-paperdoll-1440
     and 02c-phone-bis on dark-ledger-mocks): Plate level="ornate" holding the client's three rows of
     sockets, head to wrist down the left, hands to the trinkets down the right, the weapons along
     the bottom, and the centre between them. Item tooltips stay game-dark.
     - Socket: a gilt-rimmed bronze well with the item's real icon, its quality on the inner edge. An
       empty slot shows the slot's traced glyph; a two-hander shows greyed in the off hand, as the
       client draws it; a dark `socket` cell is the client's empty socket. A filled socket is a
       button; hover, focus or a tap selects it (`onselect`), the selected one wears the gold ring.
       An icon that fails to load draws the dark well, never a broken image.
     - Named (the frame at least NAMED_FRAME_PX, 860 px, wide): each socket carries the item's name in
       its quality colour and its source line; the weapons carry their name and slot under them.
       Narrower, the sockets stand alone in two columns around the centre (the phone frame).
     - Centre: the medallion (the character's Battle.net head render; else the spec crest when
       `crest` is given; else the seal), the title (the heading), the meta line and the set's
       figure, then the caller's `centre` snippet. With `render` (signed in) the character's model
       stands faint behind the centre.
     - Tooltips: by default the frame shows each item's tooltip in its centre, so it carries
       `data-inline-tip` and the page's floating tooltip host leaves its slots alone; `hoverTips`
       hands the sockets to the floating host instead (BiS: the centre holds the set's summary).
     - The list (under PHONE_FRAME_PX, 440 px): the slots as rows under the frame, each item's name,
       its slot and source, and its gain; `form="list"` draws only the list, with its header strip
       (`head`), at every width (the sim's saved-runs strip). `facts` gives each row the cell's line 2
       and its enchant in the client's green. With no `centre`, or `listCentre={false}`, the page's
       own tooltip host opens each listed item by the row it was tapped on.
     A page that holds its content while its state settles sets `--pdf-content: hidden` on an
     ancestor: the frame and its slot words stay, and the items, the meta, the figure and the centre
     wait hidden in place (the BiS page's pending hold). -->
<script lang="ts">
  import { COSMETIC_SLOTS, FRAME_BOTTOM, FRAME_LEFT, FRAME_RIGHT, FRAME_SLOTS } from '../../lib/gear/slots';
  import { iconUrl, slotGlyphUrl } from '../../lib/ui/assets';
  import type { Snippet } from 'svelte';
  import { medallionSrc, type FrameFigure } from '../../lib/ui/paperdoll-frame';
  import type { DollCell } from '../../lib/ui/paperdoll';
  import { rarityBorderColorFor, rarityClassFor } from '../../lib/planner/items';
  import { FACT_SEPARATOR, type ItemRef } from '../../lib/ui/primitives';
  import { REGION } from '../../lib/ui/regions';
  import { SLOT_DISPLAY_LABELS } from '../../lib/bis/slot-display-labels';
  import { gearCopy } from '../../lib/gear/copy';
  import type { Slot } from '../../lib/planner/types';
  import Plate from './Plate.svelte';
  import Crest from './Crest.svelte';
  import Figure from './Figure.svelte';

  let {
    cells,
    build,
    title,
    meta,
    figure,
    asideFigure,
    avatar = null,
    render = null,
    crest,
    heading = 'h2',
    selected = $bindable(null),
    onselect,
    centre,
    shortTitle,
    label,
    form = 'auto',
    head = true,
    facts = false,
    listCentre = true,
    hoverTips = false,
    testid = 'paperdoll-frame',
  }: {
    cells: readonly DollCell[];
    build: string;
    /** The centre's title: "Undead Fury Warrior". */
    title: string;
    /** Under the title, small: "Level 60 · Raid-ready". */
    meta?: string;
    /** The set's figure: its value, its unit, and a label above or a caption (the error) under it. */
    figure?: FrameFigure;
    /** A second figure beside it (mock 06-paperdoll: the set's average item level). */
    asideFigure?: FrameFigure;
    /** The character's Battle.net head render URL (`characters.avatar_url`); null for none. */
    avatar?: string | null;
    /** The character's Battle.net full render URL (`characters.render_url`); null for none. */
    render?: string | null;
    /** The medallion without an avatar: this class's (and spec's) crest instead of the seal. */
    crest?: { cls: string; spec?: string };
    /** The title's heading level. */
    heading?: 'h1' | 'h2';
    selected?: string | null;
    onselect?: (slot: string) => void;
    /** The centre for the selected cell; its second argument says where it renders: the frame's
     *  centre, or under the phone's list. */
    centre?: Snippet<[DollCell | undefined, 'frame' | 'list']>;
    /** The list strip's one-line title when `title` is too long for it; the rest of `title` stays
     *  in the heading for assistive tech. */
    shortTitle?: string;
    /** The group's accessible name; defaults to the title. */
    label?: string;
    /** `list`: the list form at every width, the frame never drawn. */
    form?: 'auto' | 'list';
    /** The list form's header strip (medallion, title, figure). */
    head?: boolean;
    /** List rows carry the cell's line 2, its enchant and its gain. */
    facts?: boolean;
    /** False: the centre shows in the frame only; the list's items open the page's tooltip. */
    listCentre?: boolean;
    /** The sockets open the page's floating tooltip host; the centre is the caller's own. */
    hoverTips?: boolean;
    testid?: string;
  } = $props();

  let avatarFailed = $state(false);
  let renderFailed = $state(false);
  const stripShown = $derived(shortTitle !== undefined && title.startsWith(shortTitle) ? shortTitle : title);
  const stripRest = $derived(title.slice(stripShown.length));
  /** Icons that failed to load draw the dark well, never a broken image. */
  let failedIcons = $state<Record<string, true>>({});

  function markFailed(name: string | undefined): void {
    if (name !== undefined) failedIcons = { ...failedIcons, [name]: true };
  }
  const model = $derived(render && !renderFailed ? render : null);
  /** A slot's word with no cell: the BiS slot labels, plus the client's shirt and tabard. */
  function slotWord(slot: string): string {
    if (slot === 'shirt' || slot === 'tabard') return gearCopy.paperdoll[slot];
    return SLOT_DISPLAY_LABELS[slot as Slot];
  }
  const medallion = $derived(medallionSrc(avatar, avatarFailed));
  const crestMedal = $derived(crest !== undefined && (!avatar || avatarFailed));
  const bySlot = $derived(new Map(cells.map((cell) => [cell.slot, cell])));
  const selectedCell = $derived(selected === null ? undefined : bySlot.get(selected));
  const frameTips = $derived(centre !== undefined && !hoverTips);
  /** The list's slots: every slot but the cosmetic two. */
  const listed = FRAME_SLOTS.filter((slot) => !COSMETIC_SLOTS.has(slot));

  /** What a socket shows: its own item, or the two-hander it is covered by (greyed). */
  function shown(cell: DollCell | undefined): { item: ItemRef; covered: boolean } | null {
    if (cell?.item) return { item: cell.item, covered: false };
    if (cell?.coveredBy) return { item: cell.coveredBy, covered: true };
    return null;
  }

  function choose(slot: string): void {
    if (selected === slot) return;
    selected = slot;
    onselect?.(slot);
  }

  function name(cell: DollCell, face: { item: ItemRef; covered: boolean }): string {
    return face.covered ? `${cell.label}: ${face.item.name}, two-handed` : `${cell.label}: ${face.item.name}`;
  }
</script>

{#snippet icon(face: { item: ItemRef; covered: boolean })}
  {@const src = iconUrl(build, face.item.icon)}
  {#if src !== null && !failedIcons[face.item.icon ?? '']}
    <img
      class="pdf-icon"
      class:pdf-covered={face.covered}
      {src}
      alt=""
      loading="lazy"
      decoding="async"
      style:--qb={rarityBorderColorFor(face.item.quality)}
      data-icon={face.item.icon}
      onerror={() => markFailed(face.item.icon)}
    />
  {:else}
    <span
      class="pdf-icon pdf-socket"
      data-icon-socket
      class:pdf-covered={face.covered}
      style:--qb={rarityBorderColorFor(face.item.quality)}
    ></span>
  {/if}
{/snippet}

<!-- One socket of the frame: the item's button, the dark socket, or the slot's glyph. -->
{#snippet socket(slot: string)}
  {@const cell = bySlot.get(slot)}
  {@const face = shown(cell)}
  {#if cell && face}
    <button
      type="button"
      class="pdf-slot"
      class:pdf-sel={slot === selected}
      style:--qb={rarityBorderColorFor(face.item.quality)}
      aria-label={name(cell, face)}
      aria-pressed={slot === selected}
      data-bis-item={face.item.id}
      data-testid="paperdoll-frame-slot-{slot}"
      onmouseenter={() => choose(slot)}
      onfocus={() => choose(slot)}
      onclick={() => choose(slot)}><span class="pdf-well">{@render icon(face)}</span></button
    >
  {:else if cell?.socket}
    <span
      class="pdf-slot pdf-hollow"
      role="img"
      aria-label="{cell.label}: {cell.socket}"
      data-testid="paperdoll-frame-socket-{slot}"><span class="pdf-well"></span></span
    >
  {:else}
    <span class="pdf-slot pdf-hollow" aria-hidden="true" data-testid="paperdoll-frame-empty-{slot}"
      ><span class="pdf-well pdf-glyph" style:--glyph={`url('${slotGlyphUrl(slot)}')`}></span></span
    >
  {/if}
{/snippet}

<!-- A socket's words beside it (named frames only): the name in its quality, then the source. -->
{#snippet words(slot: string, weapon = false)}
  {@const cell = bySlot.get(slot)}
  {@const face = shown(cell)}
  <span class="pdf-words">
    {#if cell && face && !face.covered}
      <span class="pdf-name {rarityClassFor(face.item.quality)}">{face.item.name}</span>
      <span class="pdf-src">{weapon ? cell.label : (cell.source ?? cell.label)}</span>
    {:else}
      <span class="pdf-faint">{cell?.label ?? slotWord(slot)}</span>
      {#if face?.covered}<span class="pdf-src">{gearCopy.paperdoll.twoHanded}</span>{/if}
      {#if cell?.socket}<span class="pdf-src">{cell.socket}</span>{/if}
    {/if}
  </span>
{/snippet}

{#snippet medal(size: number)}
  {#if crestMedal && crest}
    <Crest cls={crest.cls} spec={crest.spec} {size} eager class="pdf-medal-crest" />
  {:else}
    <img
      class="pdf-medal-img"
      src={medallion}
      alt=""
      width={size}
      height={size}
      onerror={() => (avatarFailed = true)}
    />
  {/if}
{/snippet}

{#snippet rowFacts(cell: DollCell)}
  <span class="pdf-sub"
    >{#if cell.source}<span class="pdf-fact-slot">{cell.label}{FACT_SEPARATOR}</span><span
        data-testid="paperdoll-list-line2-{cell.slot}">{cell.source}</span
      >{:else}{cell.label}{/if}</span
  >
  {#if cell.enchant}<span class="pdf-sub pdf-enchant" data-testid="paperdoll-list-enchant-{cell.slot}"
      >{cell.enchant}</span
    >{/if}
{/snippet}

{#snippet rowGain(cell: DollCell)}
  {#if cell.gain}
    <span class="pdf-gain" data-tone={cell.gain.tone} data-testid="paperdoll-list-gain-{cell.slot}">
      {#if cell.gain.basis?.item}{@render icon({ item: cell.gain.basis.item, covered: false })}{/if}
      <b>{cell.gain.value}{cell.gain.unit ? ` ${cell.gain.unit}` : ''}</b>
    </span>
  {/if}
{/snippet}

{#snippet items()}
  <ul class="pdf-items" class:pdf-facts={facts}>
    {#each listed as slot (slot)}
      {@const cell = bySlot.get(slot)}
      {@const face = shown(cell)}
      <li>
        {#if cell && face}
          <button
            type="button"
            class="pdf-item"
            class:pdf-sel={slot === selected && centre !== undefined && listCentre}
            aria-pressed={slot === selected}
            data-bis-item={face.item.id}
            data-testid="paperdoll-list-slot-{slot}"
            onclick={() => choose(slot)}
          >
            <span class="pdf-cell">{@render icon(face)}</span>
            <span class="min-w-0">
              {#if face.covered}
                <span class="pdf-sub">{cell.label}</span><span class="pdf-sub"
                  >{gearCopy.paperdoll.twoHanded}</span
                >
              {:else}
                <span class="pdf-list-name {rarityClassFor(face.item.quality)}">{face.item.name}</span>
                {#if facts}{@render rowFacts(cell)}{:else}<span class="pdf-sub"
                    >{cell.label}{#if cell.source}{FACT_SEPARATOR}{cell.source}{/if}</span
                  >{/if}
              {/if}
            </span>
            {#if facts && !face.covered}{@render rowGain(cell)}{/if}
          </button>
        {:else}
          <span class="pdf-item pdf-empty">
            <span
              class="pdf-cell"
              class:pdf-glyph={!cell?.socket}
              style:--glyph={cell?.socket ? undefined : `url('${slotGlyphUrl(slot)}')`}
            ></span>
            <span class="min-w-0">
              <span class="pdf-sub">{cell?.label ?? slotWord(slot)}</span>
              {#if cell?.socket}<span class="pdf-sub" data-testid="paperdoll-list-socket-{slot}"
                  >{cell.socket}</span
                >{/if}
            </span>
          </span>
        {/if}
      </li>
    {/each}
  </ul>
{/snippet}

<div
  class="pdf"
  class:pdf-listonly={form === 'list'}
  data-testid={testid}
  role="group"
  aria-label={label ?? title}
  data-inline-tip={centre !== undefined && listCentre && !hoverTips ? '' : undefined}
>
  {#if form !== 'list'}
    <div class="pdf-plate">
      <Plate frame="ornate">
        <div class="pdf-frame" data-inline-tip={frameTips ? '' : undefined} data-region={REGION.slots}>
          <div class="pdf-col pdf-left">
            {#each FRAME_LEFT as slot (slot)}<div class="pdf-row">
                {@render socket(slot)}{@render words(slot)}
              </div>{/each}
          </div>
          <div class="pdf-centre" class:pdf-modelled={model !== null} data-region={REGION.paperdollCentre}>
            {#if model !== null}<img
                class="pdf-model"
                src={model}
                alt=""
                decoding="async"
                onerror={() => (renderFailed = true)}
              />{/if}
            <span class="pdf-medal" data-region={REGION.paperdollMedallion}>{@render medal(104)}</span>
            <svelte:element this={heading} class="pdf-title">{title}</svelte:element>
            {#if meta}<p class="pdf-meta">{meta}</p>{/if}
            {#if figure}<span class="pdf-figure"
                >{#each asideFigure ? [figure, asideFigure] : [figure] as each, index (index)}<Figure
                    value={each.value}
                    unit={each.unit}
                    label={each.label}
                    caption={each.caption}
                  />{/each}</span
              >{/if}
            {#if centre}<div class="pdf-centre-body" class:pdf-tip-centre={frameTips}>
                {@render centre(selectedCell, 'frame')}
              </div>{/if}
          </div>
          <div class="pdf-col pdf-right">
            {#each FRAME_RIGHT as slot (slot)}<div class="pdf-row pdf-row-end">
                {@render socket(slot)}{@render words(slot)}
              </div>{/each}
          </div>
          <div class="pdf-weapons">
            {#each FRAME_BOTTOM as slot (slot)}<div class="pdf-weapon">
                {@render socket(slot)}{@render words(slot, true)}
              </div>{/each}
          </div>
        </div>
      </Plate>
    </div>
  {/if}

  <!-- The list: the slots as rows (form="list" at every width, else under the frame on a phone). -->
  <div class="pdf-list">
    {#if head && form === 'list'}<div class="pdf-strip">
        <span class="pdf-strip-medal">{@render medal(40)}</span>
        <div class="pdf-strip-title" role="heading" aria-level={heading === 'h1' ? 1 : 2}>
          {stripShown}{#if stripRest}<span class="sr-only">{stripRest}</span>{/if}
        </div>
        {#if figure}<b class="pdf-strip-figure">{figure.value} <small>{figure.unit}</small></b>{/if}
      </div>{/if}
    {#if form === 'list'}{@render items()}{:else}<Plate>
        <div class="ui-plate-band">{gearCopy.paperdoll.slotCount(listed.length)}</div>
        {@render items()}
      </Plate>{/if}
    {#if centre && listCentre && selectedCell}<div class="pdf-list-centre">
        {@render centre(selectedCell, 'list')}
      </div>{/if}
  </div>
</div>

<style>
  .pdf {
    container-type: inline-size;
    width: 100%;
  }
  .pdf-slot,
  .pdf-words,
  .pdf-meta,
  .pdf-figure,
  .pdf-centre-body,
  .pdf-list-name,
  .pdf-enchant,
  .pdf-gain,
  .pdf-list-centre {
    visibility: var(--pdf-content, visible);
  }
  .pdf-list {
    display: none;
  }
  .pdf-listonly .pdf-list {
    display: block;
  }
  /* PHONE_FRAME_PX (lib/ui/paperdoll-frame.ts): under it the list follows the frame. */
  @container (max-width: 439.98px) {
    .pdf-list {
      display: block;
      margin-top: 16px;
    }
    /* A tooltip centre has no room between a phone's socket columns: the list's rows open theirs. */
    .pdf-centre-body.pdf-tip-centre {
      display: none;
    }
  }

  /* The frame: the two socket columns around the centre, the weapons along the foot. */
  .pdf-frame {
    --sock: 44px;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    grid-template-areas: 'left centre right' 'weapons weapons weapons';
    gap: 8px 10px;
    padding: 30px 26px 26px;
  }
  .pdf-left {
    grid-area: left;
  }
  .pdf-right {
    grid-area: right;
  }
  .pdf-col {
    display: flex;
    flex-direction: column;
    gap: 8px;
    position: relative;
    z-index: 2;
  }
  .pdf-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .pdf-row-end {
    flex-direction: row-reverse;
    text-align: right;
  }
  .pdf-words {
    display: none;
  }
  .pdf-weapons {
    grid-area: weapons;
    position: relative;
    z-index: 2;
    display: flex;
    justify-content: center;
    gap: 14px;
    padding-top: 8px;
  }
  .pdf-weapon {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    text-align: center;
  }
  /* Named: from 860 px of frame, every socket carries its item's name and source. */
  @container (min-width: 860px) {
    .pdf-frame {
      --sock: 52px;
      grid-template-columns: minmax(0, 1fr) 300px minmax(0, 1fr);
      column-gap: 16px;
      padding: 34px 40px 30px;
    }
    .pdf-col {
      gap: 12px;
    }
    .pdf-words {
      display: flex;
      flex-direction: column;
      min-width: 0;
      max-width: 300px;
    }
    .pdf-weapons {
      gap: 26px;
      margin-top: 16px;
      padding-top: 0;
      border-top: 1px solid var(--color-row-rule);
    }
    .pdf-weapon {
      width: 170px;
      margin-top: calc(var(--sock) / -2 - 4px);
    }
    .pdf-weapon .pdf-words {
      align-items: center;
    }
  }
  @container (min-width: 1200px) {
    .pdf-frame {
      grid-template-columns: minmax(0, 1fr) 340px minmax(0, 1fr);
    }
  }
  .pdf-name {
    font-size: 15px;
    line-height: 19px;
    overflow-wrap: anywhere;
  }
  .pdf-src,
  .pdf-faint {
    font-size: 12.5px;
    line-height: 16px;
    color: var(--color-muted);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .pdf-faint {
    font-size: 15px;
    line-height: 19px;
  }
  .pdf-weapon .pdf-src {
    font-size: 12px;
  }

  /* The socket: a bronze rim around a dark well; the item's quality on the well's inner edge. */
  .pdf-slot {
    position: relative;
    display: block;
    text-align: left;
    flex: none;
    width: var(--sock);
    height: var(--sock);
    padding: 3px;
    border: 0;
    border-radius: 5px;
    background: linear-gradient(var(--gilt-bronze-edge), var(--metal-bronze-hi) 30%, var(--metal-bronze));
    box-shadow:
      0 0 0 1px var(--color-trough),
      0 3px 6px var(--color-groove);
    cursor: pointer;
  }
  .pdf-slot:hover,
  .pdf-slot.pdf-sel {
    background: linear-gradient(var(--color-gilt), var(--gilt-bronze-edge) 40%, var(--metal-bronze-hi));
  }
  .pdf-slot.pdf-sel {
    box-shadow:
      0 0 0 1px var(--color-trough),
      0 0 0 3px var(--color-gilt),
      0 3px 6px var(--color-groove);
  }
  .pdf-slot:focus-visible {
    outline: none;
    box-shadow:
      0 0 0 1px var(--color-trough),
      0 0 0 3px var(--color-focus),
      0 3px 6px var(--color-groove);
  }
  .pdf-slot:active {
    transform: translateY(1px);
  }
  .pdf-hollow {
    cursor: default;
  }
  .pdf-hollow:hover {
    background: linear-gradient(var(--gilt-bronze-edge), var(--metal-bronze-hi) 30%, var(--metal-bronze));
  }
  .pdf-well {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: var(--radius-icon);
    background: var(--color-trough);
    box-shadow: var(--shadow-trough);
  }
  .pdf-well::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: var(--radius-icon);
    box-shadow:
      inset 0 0 0 1.5px var(--qb, transparent),
      inset 0 0 8px var(--color-groove);
    pointer-events: none;
  }
  .pdf-well .pdf-icon {
    display: block;
    width: 100%;
    height: 100%;
  }
  .pdf-socket {
    display: block;
    background: var(--color-trough);
  }
  /* An empty slot: its traced glyph in parchment at 35%, as the client's empty slot reads. */
  .pdf-glyph::before {
    content: '';
    position: absolute;
    inset: 22%;
    background: var(--color-paper);
    opacity: 0.35;
    mask: var(--glyph) center / contain no-repeat;
  }
  .pdf-covered {
    filter: grayscale(1) brightness(0.55);
  }

  /* The centre: the medallion, the title, the meta, the figure, then the caller's centre. */
  .pdf-centre {
    grid-area: centre;
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 0;
    padding-top: 6px;
    text-align: center;
  }
  .pdf-medal {
    display: flex;
    width: 72px;
    height: 72px;
    position: relative;
  }
  .pdf-medal :global(img) {
    width: 100%;
    height: 100%;
  }
  .pdf-medal-img {
    border-radius: 50%;
    object-fit: cover;
    box-shadow:
      0 0 0 2px var(--metal-bronze-hi),
      0 0 0 3px var(--color-trough);
  }
  .pdf-title {
    position: relative;
    margin: 12px 0 0;
    font: 400 19px/1.2 var(--font-title);
    color: var(--color-cream);
    overflow-wrap: anywhere;
  }
  .pdf-meta {
    position: relative;
    margin: 4px 0 0;
    font-size: 13px;
    line-height: 18px;
    color: var(--color-muted);
  }
  /* A second figure sits beside the first where the centre holds both, else under it. */
  .pdf-figure {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px 24px;
    max-width: 100%;
    margin-top: 12px;
  }
  .pdf-figure :global(.ui-figure) {
    align-items: center;
  }
  .pdf-centre-body {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    width: 100%;
    margin-top: 14px;
  }
  @container (min-width: 860px) {
    .pdf-medal {
      width: 104px;
      height: 104px;
    }
    .pdf-title {
      font-size: 26px;
      margin-top: 14px;
    }
    .pdf-meta {
      font-size: 14px;
      line-height: 20px;
    }
    .pdf-figure {
      column-gap: 40px;
      margin-top: 16px;
    }
    .pdf-centre {
      padding-bottom: 44px;
    }
  }
  /* Signed in: the character's model stands faint behind the centre. */
  .pdf-modelled {
    overflow: hidden;
  }
  .pdf-model {
    position: absolute;
    left: 50%;
    top: 0;
    height: 120%;
    max-width: none;
    opacity: 0.32;
    transform: translateX(-51%);
    pointer-events: none;
    mask: linear-gradient(black 55%, transparent);
  }

  /* The list: a header strip (form="list"), then the slots as rows. */
  .pdf-strip {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    border-bottom: 1px solid var(--rule-gilt);
  }
  .pdf-strip-medal {
    display: flex;
    flex: none;
    width: 40px;
    height: 40px;
  }
  .pdf-strip-medal :global(img) {
    width: 100%;
    height: 100%;
  }
  .pdf-strip-title {
    min-width: 0;
    margin: 0;
    font: 400 19px/1.2 var(--font-title);
    color: var(--color-cream);
  }
  .pdf-strip-figure {
    flex: none;
    margin-left: auto;
    font-size: 17px;
    font-weight: 600;
    color: var(--color-figure);
    white-space: nowrap;
  }
  .pdf-strip-figure small {
    font-size: 0.66em;
    color: var(--color-muted);
  }
  .pdf-items {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .pdf-items > li + li {
    border-top: 1px solid var(--color-row-rule);
  }
  .pdf-item {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr);
    gap: 12px;
    align-items: center;
    width: 100%;
    min-height: 56px;
    padding: 6px 4px;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
  }
  button.pdf-item {
    cursor: pointer;
  }
  button.pdf-item:hover {
    background: var(--color-row-hover);
  }
  button.pdf-item:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: -2px;
  }
  .pdf-cell {
    position: relative;
    width: 44px;
    height: 44px;
    border-radius: var(--radius-icon);
    background: var(--color-trough);
    box-shadow: var(--shadow-trough);
  }
  .pdf-cell .pdf-icon {
    position: absolute;
    inset: 0;
    width: 44px;
    height: 44px;
    box-sizing: border-box;
    border: 2px solid var(--qb);
    border-radius: var(--radius-icon);
  }
  .pdf-item.pdf-sel .pdf-cell {
    outline: 2px solid var(--color-gilt);
    outline-offset: 2px;
  }
  .pdf-list-name {
    display: block;
    font-size: 15px;
    line-height: 20px;
    overflow-wrap: anywhere;
  }
  .pdf-sub {
    display: block;
    font-size: 13px;
    line-height: 18px;
    color: var(--color-muted);
  }
  .pdf-facts .pdf-enchant {
    color: var(--color-rarity-uncommon);
  }
  .pdf-facts .pdf-item:has(.pdf-gain) {
    grid-template-columns: 44px minmax(0, 1fr) auto;
  }
  .pdf-gain {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    white-space: nowrap;
    color: var(--color-gold);
  }
  .pdf-gain[data-tone='kill'] {
    color: var(--color-kill);
  }
  .pdf-gain[data-tone='muted'] {
    color: var(--color-muted);
  }
  .pdf-gain .pdf-icon {
    position: relative;
    width: 22px;
    height: 22px;
    border: 1px solid var(--qb);
    border-radius: var(--radius-icon);
  }
  .pdf-list-centre {
    margin-top: 10px;
  }
</style>
