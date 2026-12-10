<!-- web/src/components/ui/ClassPicker.svelte -->
<!-- The class picker (component audit 2026-11-10 cluster 26; home spec 2026-11-06 H8, pages spec
     2026-11-08 §4.4): nine Rows in three columns from 1024, the ringed crest, the class name in its
     colour and its specs. Each row links its class best in slot; with `specLinks` the class name and each
     spec are their own links instead. The caller frames it (a Plate or a Section). -->
<script lang="ts">
  import { pickerClasses, specSummary, treeSpecs, type PickerClass } from '../../lib/class-picker';
  import { PLATE_BASE, frameClass } from '../../lib/ui/primitives';
  import Crest from './Crest.svelte';
  import Row from './Row.svelte';
  import RowGrid from './RowGrid.svelte';

  let {
    classes = pickerClasses(),
    specLinks = false,
    layout = 'rows',
    testidPrefix,
  }: {
    classes?: readonly PickerClass[];
    specLinks?: boolean;
    /** `cards` (Home's "Best in slot by class", book spec 4.1): one flat panel per class, 4 up from
     *  1024, 2 from 640, 1 below; the crest at 56, the class name and every spec its own link. */
    layout?: 'rows' | 'cards';
    /** Each row's testid before its class slug. */
    testidPrefix: string;
  } = $props();

  const CREST_PX = 44;
  const CARD_CREST_PX = 56;
  /** Between two specs, outside the links. */
  const SPEC_SEPARATOR = ', ';
</script>

{#if layout === 'cards'}
  <ul class="cpick-cards">
    {#each classes as c (c.slug)}
      <li
        class="cpick-card {PLATE_BASE} {frameClass('plain', { flat: true })}"
        data-testid={`${testidPrefix}${c.slug}`}
      >
        <Crest cls={c.slug} size={CARD_CREST_PX} />
        <div class="cpick-card-body">
          <a class="cpick-card-class" href={c.href} style={`color: var(--color-class-${c.slug})`}>{c.name}</a>
          <span class="cpick-card-specs"
            >{#each c.specs as spec (spec.key)}<a class="cpick-card-spec" href={spec.href}>{spec.name}</a
              >{/each}</span
          >
        </div>
      </li>
    {/each}
  </ul>
{:else}
  <RowGrid cols={3}>
    {#each classes as c (c.slug)}
      {#if specLinks}
        <Row title={c.name} titleTone={{ classSlug: c.slug }} testid={`${testidPrefix}${c.slug}`}>
          {#snippet lead()}<Crest cls={c.slug} size={CREST_PX} />{/snippet}
          {#snippet titleContent()}<a class="cpick-class" href={c.href}>{c.name}</a>{/snippet}
          {#snippet subContent()}{#each treeSpecs(c) as spec, i (spec.key)}{#if i > 0}{SPEC_SEPARATOR}{/if}<a
                class="cpick-spec"
                href={spec.href}>{spec.name}</a
              >{/each}{/snippet}
        </Row>
      {:else}
        <Row
          title={c.name}
          titleTone={{ classSlug: c.slug }}
          sub={specSummary(c, SPEC_SEPARATOR)}
          href={c.href}
          open
          testid={`${testidPrefix}${c.slug}`}
        >
          {#snippet lead()}<Crest cls={c.slug} size={CREST_PX} />{/snippet}
        </Row>
      {/if}
    {/each}
  </RowGrid>
{/if}

<style>
  .cpick-cards {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  @media (min-width: 640px) {
    .cpick-cards {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (min-width: 1024px) {
    .cpick-cards {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  /* The whole card opens the class (its name's link stretched over it); the specs sit above that. */
  .cpick-card {
    position: relative;
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 96px;
    padding: 12px 14px;
    transition: background-color 120ms;
  }
  .cpick-card:hover {
    background-color: var(--color-secondary-hover);
  }
  .cpick-card:active {
    background-color: var(--color-pressed);
  }
  .cpick-card-body {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 4px;
  }
  .cpick-card-class {
    font: 400 20px/24px var(--font-title);
    text-decoration: none;
  }
  .cpick-card-class::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }
  .cpick-card:hover .cpick-card-class {
    text-decoration: underline;
  }
  .cpick-card-class:focus-visible {
    outline: none;
  }
  .cpick-card:has(.cpick-card-class:focus-visible) {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }
  .cpick-card-specs {
    position: relative;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    gap: 0 12px;
  }
  .cpick-card-spec {
    font-size: 13px;
    line-height: 24px;
    color: var(--color-gold);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .cpick-card-spec:hover {
    color: var(--color-gold-hover);
  }
  .cpick-card-spec:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }
  /* 24 px tall targets (WCAG 2.5.8): the class and each spec are separate links on one row. */
  .cpick-class,
  .cpick-spec {
    display: inline-block;
    line-height: 24px;
  }
  /* The class name keeps its class colour (the Row's title tone), never the link gold. */
  .cpick-class {
    color: inherit;
  }
  .cpick-class:hover {
    text-decoration: underline;
  }
  .cpick-spec {
    color: var(--color-muted);
  }
  .cpick-spec:hover {
    color: var(--color-gold-hover);
  }
  .cpick-class:focus-visible,
  .cpick-spec:focus-visible {
    outline: 2px solid var(--color-gold);
    outline-offset: 2px;
  }
</style>
