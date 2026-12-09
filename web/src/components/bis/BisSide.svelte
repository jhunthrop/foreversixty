<!-- web/src/components/bis/BisSide.svelte -->
<!-- Beside the paperdoll (book spec 4.3): a tank's or a healer's set figures (the frame's bar holds
     one number), then What to stack and Where to go, every figure from the data.
     - What to stack: the top weights as share bars (8 px trough, the share fill), each value and its
       sim error; under them what 1.00 is worth, haste per 1% and Expertise to cap when published;
       then Hit to cap as figures in a ruled row, and the sim's weights page for the rest.
     - Where to go: a table of the sources the shown picks come from (the name the only link, to its
       stop in the itinerary below; its kind as a muted chip; how many pieces; the pieces' icons with
       the item tooltip), then the dungeons-only line from the band's filtered set figures.
     Closed by Install the addon, which marks these picks on the player's own tooltips in game. -->
<script lang="ts">
  import Section from '../ui/Section.svelte';
  import Facts from '../ui/Facts.svelte';
  import ItemIcon from '../ui/ItemIcon.svelte';
  import type { Fact } from '../../lib/ui/facts';
  import type { DollCell } from '../../lib/ui/paperdoll';
  import type { BisBandModel } from '../../lib/bis/page-model';
  import { bisCopy } from '../../lib/bis/copy';
  import { SOURCE_KIND_LABEL, sourceRows } from '../../lib/bis/sources-view';
  import { INSTALL_ADDON_LINK } from '../../lib/addon/install-link';
  import { KIND_CHIP_CLASS } from '../../lib/ui/primitives';

  let {
    model,
    cells,
    build,
    weightsHref,
    whereAction,
    statOrder = [],
  }: {
    model: BisBandModel;
    /** The doll's cells: Where to go lists the picks it shows (after the source filters). */
    cells: readonly DollCell[];
    build: string;
    weightsHref?: string;
    /** Where to go's one link (the pre-raid list). */
    whereAction?: { label: string; href: string; onclick?: (event: MouseEvent) => void };
    /** A playstyle's stat order from its guide, shown ranked with no figure while its band has
     *  no weights of its own (style-model.ts: it never borrows the default's). */
    statOrder?: readonly string[];
  } = $props();

  const setFacts = $derived.by((): Fact[] => {
    const answer = model.answer;
    if (answer.tank) {
      return answer.tank.figures.map((figure) => ({
        id: figure.id,
        label: figure.label,
        value: figure.value,
        testid: `bis-tank-figure-${figure.id}`,
      }));
    }
    return (answer.healer?.metrics ?? []).map((metric) => ({
      id: metric.key,
      label: metric.label,
      value: metric.value,
      testid: `bis-healer-${metric.key}`,
    }));
  });

  const stack = $derived(model.weights.stack?.rows ?? []);
  const footer = $derived(model.weights.stack?.footer ?? []);
  const caps = $derived(model.weights.stack?.caps ?? []);
  const sources = $derived(sourceRows(model, cells));
  const dungeons = $derived(model.answer.dungeonsOnly);
</script>

<div class="bis-side">
  {#if setFacts.length > 0}
    <Section title={bisCopy.setTitle} boxed testid="bis-set">
      <div class="bis-side-body">
        <Facts items={setFacts} />
        {#if model.answer.tank}<p
            class="bis-side-line"
            title={model.answer.tank.secondaryTitle}
            data-testid="bis-tank-secondary"
          >
            {model.answer.tank.secondaryLine}
          </p>{/if}
      </div>
    </Section>
  {/if}
  <Section title={bisCopy.stackTitle} boxed testid="bis-weights">
    <div class="bis-side-body">
      {#if stack.length > 0}
        <ul class="bis-stack" data-testid="bis-stack">
          {#each stack as row (row.stat)}
            <li class="bis-stack-row" data-testid={`bis-weight-row-${row.stat}`}>
              <span class="bis-stack-label">{row.label}</span>
              <span class="bis-share" aria-hidden="true"
                ><span class="bis-share-fill" style:width={`${(row.share * 100).toFixed(1)}%`}></span></span
              >
              <b class="bis-stack-value">{row.value}</b>
              <span class="bis-stack-error">{row.error}</span>
            </li>
          {/each}
        </ul>
      {:else if statOrder.length > 0}
        <ol class="bis-stat-order" data-testid="bis-stat-order">
          {#each statOrder as name, index (name)}<li>
              <span class="bis-stat-rank">{index + 1}</span><span>{name}</span>
            </li>{/each}
        </ol>
      {:else}
        <p class="bis-side-line" data-testid="bis-weights-empty">{bisCopy.noWeightsYet}</p>
      {/if}
      {#each footer as line (line.kind)}
        <p
          class="bis-side-line"
          data-testid={`bis-weights-${line.kind}`}
          title={line.kind === 'expertise' ? model.weights.expertiseCap?.title : undefined}
        >
          {line.text}
        </p>
      {/each}
      {#if caps.length > 0}
        <dl class="bis-caps" data-testid="bis-hit-cap" title={model.weights.hitCap?.title}>
          {#each caps as cap (cap.label)}
            <div>
              <dt>{cap.label}</dt>
              <dd>{cap.value}</dd>
            </div>
          {/each}
        </dl>
      {/if}
      {#if weightsHref}<a class="bis-side-link" href={weightsHref} data-testid="bis-weights-sim-link"
          >{bisCopy.allWeightsLink} ›</a
        >{/if}
    </div>
  </Section>
  <Section title={bisCopy.whereTitle} boxed testid="bis-where">
    {#if sources.length === 0}
      <p class="bis-side-line" data-testid="bis-where-empty">{bisCopy.whereEmpty}</p>
    {:else}
      <table class="bis-where" data-testid="bis-where-table">
        <thead>
          <tr
            ><th scope="col">Source</th><th scope="col" class="bis-num">BiS</th><th scope="col">Items</th></tr
          >
        </thead>
        <tbody>
          {#each sources as row (`${row.kind}:${row.source}`)}
            <tr data-testid="bis-where-row">
              <td>
                <span class="bis-where-name"
                  ><a href={`#${row.anchor}`}>{row.source}</a><span class={KIND_CHIP_CLASS} data-tone="kind"
                    >{SOURCE_KIND_LABEL[row.kind]}</span
                  ></span
                >
                {#if row.zone}<small class="bis-where-zone">{row.zone}</small>{/if}
              </td>
              <td class="bis-num">{row.count}</td>
              <td>
                <span class="bis-where-items">
                  {#each row.items as item (item.id)}<span
                      class="bis-where-item"
                      data-bis-item={item.id}
                      tabindex="0"
                      role="img"
                      aria-label={item.name}
                      ><ItemIcon icon={item.icon} quality={item.quality} {build} size={24} /></span
                    >{/each}
                </span>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
    {#if dungeons}<p class="bis-side-line bis-where-foot" data-testid="bis-dungeons-only">
        {dungeons}
      </p>{/if}
    {#if whereAction}<p class="bis-side-after">
        <a
          class="bis-side-link"
          href={whereAction.href}
          onclick={whereAction.onclick}
          data-testid="bis-pre-raid-toggle">{whereAction.label} ›</a
        >
      </p>{/if}
    <div class="bis-side-install">{@render installAddon()}</div>
  </Section>
</div>

{#snippet installAddon()}
  <a class="bis-side-link" href={INSTALL_ADDON_LINK.href} data-testid="bis-install-addon"
    >{INSTALL_ADDON_LINK.label} ›</a
  >
{/snippet}

<style>
  .bis-side {
    display: flex;
    flex-direction: column;
    gap: 28px;
    min-width: 0;
  }
  .bis-side-body {
    display: flex;
    flex-direction: column;
    padding-bottom: 8px;
  }
  /* What to stack (book spec 4.3): label, the 8 px share bar, the value, its error. */
  .bis-stack {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .bis-stack-row {
    display: grid;
    grid-template-columns: minmax(96px, 1fr) minmax(80px, 140px) 40px 52px;
    gap: 12px;
    align-items: center;
    min-height: 40px;
    border-bottom: 1px solid var(--color-line-soft);
  }
  .bis-stack-label {
    color: var(--color-label);
    font-size: 13px;
    line-height: 20px;
  }
  .bis-share {
    position: relative;
    height: 8px;
    border-radius: 2px;
    background: var(--color-trough);
    box-shadow: var(--shadow-trough);
  }
  .bis-share-fill {
    position: absolute;
    inset: 0 auto 0 0;
    border-radius: 2px;
    background: var(--color-share);
    box-shadow: var(--shadow-share);
  }
  .bis-stack-value {
    color: var(--color-figure);
    font-size: 15px;
    font-weight: 600;
    line-height: 20px;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .bis-stack-error {
    color: var(--color-muted);
    font-size: 13px;
    line-height: 20px;
    font-variant-numeric: tabular-nums;
  }
  /* Hit to cap: three figures in a ruled row, 12/16 labels over 600 15/20 figures. */
  .bis-caps {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
    gap: 8px 16px;
    margin: 12px 0 0;
    padding: 12px 0;
    border-top: 1px solid var(--color-groove);
    border-bottom: 1px solid var(--color-groove);
  }
  .bis-caps dt {
    color: var(--color-muted);
    font-size: 12px;
    line-height: 16px;
  }
  .bis-caps dd {
    margin: 2px 0 0;
    color: var(--color-figure);
    font-size: 15px;
    font-weight: 600;
    line-height: 20px;
    font-variant-numeric: tabular-nums;
  }
  /* The guide's stat order, ranked like its Stat priority, until the band has weights. */
  .bis-stat-order {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 14px;
  }
  .bis-stat-order li {
    display: flex;
    gap: 10px;
  }
  .bis-stat-rank {
    min-width: 1ch;
    color: var(--color-muted);
    font-variant-numeric: tabular-nums;
  }
  .bis-side-line {
    margin-top: 10px;
    color: var(--color-muted);
    font-size: 13px;
    line-height: 20px;
  }
  .bis-side-link {
    margin-top: 12px;
    color: var(--color-gold);
    font-size: 14px;
    font-weight: 600;
  }
  .bis-side-after {
    margin-top: 10px;
  }
  .bis-side-install {
    margin-top: 12px;
  }
  /* Where to go (book spec 4.3): Source, BiS, Items; rows ruled soft. */
  .bis-where {
    width: 100%;
    border-collapse: collapse;
  }
  .bis-where th {
    height: 32px;
    padding: 0 8px 0 0;
    color: var(--color-muted);
    font-size: 12px;
    font-weight: 600;
    line-height: 16px;
    text-align: left;
    border-bottom: 1px solid var(--color-groove);
  }
  .bis-where td {
    padding: 8px 8px 8px 0;
    vertical-align: middle;
    border-bottom: 1px solid var(--color-line-soft);
  }
  .bis-where tbody tr:last-child td {
    border-bottom: 0;
  }
  .bis-where .bis-num {
    width: 40px;
    padding-right: 16px;
    color: var(--color-figure);
    font-weight: 600;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .bis-where-name {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    font-size: 15px;
    line-height: 20px;
  }
  .bis-where-name a {
    color: var(--color-gold);
    font-weight: 600;
  }
  .bis-where-name a:hover {
    color: var(--color-gold-hover);
    text-decoration: underline;
  }
  .bis-where-zone {
    display: block;
    color: var(--color-muted);
    font-size: 12px;
    line-height: 16px;
  }
  /* The pieces stay on one line; the source's name and chip wrap instead. */
  .bis-where-items {
    display: flex;
    gap: 4px;
  }
  .bis-where-item {
    display: inline-flex;
    border-radius: var(--radius-icon);
  }
  .bis-where-item:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }
  .bis-where-foot {
    padding-top: 8px;
    border-top: 1px solid var(--color-groove);
  }
</style>
