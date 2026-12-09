<!-- web/src/components/bis/BisSide.svelte -->
<!-- Under the paperdoll (dark ledger mock 06-paperdoll; What to stack is the frame's centre,
     components/bis/BisStack.svelte): a tank's or a healer's set figures (the frame holds one
     number), then Where to go, every figure from the data.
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
  import { KIND_CHIP_CLASS, ROW_HAIRLINE } from '../../lib/ui/primitives';

  let {
    model,
    cells,
    build,
    whereAction,
  }: {
    model: BisBandModel;
    /** The doll's cells: Where to go lists the picks it shows (after the source filters). */
    cells: readonly DollCell[];
    build: string;
    /** Where to go's one link (the pre-raid list). */
    whereAction?: { label: string; href: string; onclick?: (event: MouseEvent) => void };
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
            <tr class={ROW_HAIRLINE} data-testid="bis-where-row">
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
                  {#each row.items as item (item.id)}<ItemIcon
                      icon={item.icon}
                      quality={item.quality}
                      {build}
                      size={24}
                      hover={{ id: item.id, name: item.name }}
                    />{/each}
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
  /* The set's figures beside Where to go where the column holds both. */
  .bis-side {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
    align-items: start;
    gap: var(--section-gap);
    min-width: 0;
  }
  .bis-side-body {
    display: flex;
    flex-direction: column;
    padding-bottom: 8px;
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
  }
  .bis-where tbody tr:last-child {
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
  .bis-where-foot {
    padding-top: 8px;
    border-top: 1px solid var(--color-groove);
  }
</style>
