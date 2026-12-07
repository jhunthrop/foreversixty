<!-- web/src/components/ui/TabStrip.svelte -->
<!-- The one tab strip (site alignment spec 2026-10-29 D3, S7): the report's underline tabs.
     Two kinds, one look:
     - In-page tabs (`onSelect` given): a `tablist` of `tab`s with `aria-selected`, a roving
       tabindex (only the current tab is a tab stop), and the arrow keys, Home and End moving
       and selecting (automatic activation). A tab with an `href` stays a real link (a hash the
       page routes on) whose click selects in place. `idPrefix` wires each tab to its panel:
       tab `${idPrefix}-tab-${id}` controls `${idPrefix}-panel-${id}`.
     - Link tabs (no `onSelect`): a `nav` of links, the current one `aria-current="page"`.
     The strip scrolls sideways on a phone with a 40 px fade and a chevron on a clipped edge, and the current
     tab scrolls into view in the strip, never moving the page. TabStrip.astro is the static
     link-tab twin. `testid` names the strip itself (the scroller); its fades are
     `${testid}-fade-start` and `-fade-end`. Tailwind utilities only: the guild tabs mount client-side after a fetch. -->
<script lang="ts">
  import { scrollFade } from '../../lib/scroll-fade';
  import {
    TAB_STRIP,
    TAB_STRIP_CHEVRON,
    scrollTabIntoView,
    tabClass,
    tabIdForKey,
    tabStripFadeTestids,
    type TabItem,
  } from '../../lib/ui/tabs';

  let {
    tabs,
    active,
    label,
    onSelect,
    idPrefix,
    testid,
    wrap = false,
  }: {
    tabs: readonly TabItem[];
    /** The current tab's id. */
    active: string;
    /** The strip's accessible name ("Guild sections"). */
    label: string;
    /** In-page tabs: called with the chosen tab's id. Omitted, the tabs are links. */
    onSelect?: (id: string) => void;
    idPrefix?: string;
    testid?: string;
    /** Wrap to two lines below 768 instead of scrolling (a strip whose every tab must show). */
    wrap?: boolean;
  } = $props();

  let strip = $state<HTMLElement | undefined>(undefined);

  const tablist = $derived(onSelect !== undefined);
  const fades = $derived(tabStripFadeTestids(testid));

  function tabElement(id: string): HTMLElement | null {
    return strip?.querySelector<HTMLElement>(`[data-tab-id="${CSS.escape(id)}"]`) ?? null;
  }

  function choose(tab: TabItem, event: MouseEvent): void {
    if (onSelect === undefined) return;
    event.preventDefault();
    if (tab.disabled === true) return;
    onSelect(tab.id);
  }

  function onKeydown(event: KeyboardEvent): void {
    if (onSelect === undefined) return;
    const id = tabIdForKey(event.key, tabs, active);
    if (id === null) return;
    event.preventDefault();
    onSelect(id);
    tabElement(id)?.focus();
  }

  // Reruns when the tabs change too: a tab list that grows after the role resolves (a guild's
  // officer tabs) moves the current tab, which must come back into view.
  $effect(() => {
    const current = active;
    void tabs.length;
    if (strip === undefined) return;
    const tab = tabElement(current);
    if (tab !== null) scrollTabIntoView(strip, tab);
  });
</script>

{#snippet tabLabel(tab: TabItem)}
  {tab.label}{#if tab.suffix !== undefined}<span class={TAB_STRIP.suffix}>{tab.suffix}</span
    >{/if}{#if tab.count !== undefined}<span class={TAB_STRIP.count}>{tab.count}</span>{/if}
{/snippet}

<div class={TAB_STRIP.wrapper}>
  {#if tablist}
    <!-- The tabs are the focus stops (roving tabindex); the list only hears their keys. -->
    <!-- svelte-ignore a11y_interactive_supports_focus -->
    <div
      bind:this={strip}
      use:scrollFade
      class={wrap ? TAB_STRIP.stripWrap : TAB_STRIP.strip}
      role="tablist"
      aria-label={label}
      aria-orientation="horizontal"
      data-testid={testid}
      onkeydown={onKeydown}
    >
      {#each tabs as tab (tab.id)}
        {@const current = tab.id === active}
        {@const disabled = tab.disabled === true}
        {#if tab.href !== undefined && !disabled}
          <a
            href={tab.href}
            role="tab"
            id={idPrefix === undefined ? undefined : `${idPrefix}-tab-${tab.id}`}
            aria-controls={idPrefix === undefined ? undefined : `${idPrefix}-panel-${tab.id}`}
            aria-selected={current}
            aria-label={tab.ariaLabel}
            tabindex={current ? 0 : -1}
            class={tabClass(current, false)}
            data-tab-id={tab.id}
            data-testid={tab.testid}
            {...tab.attrs}
            onclick={(event) => choose(tab, event)}>{@render tabLabel(tab)}</a
          >
        {:else}
          <button
            type="button"
            role="tab"
            id={idPrefix === undefined ? undefined : `${idPrefix}-tab-${tab.id}`}
            aria-controls={idPrefix === undefined ? undefined : `${idPrefix}-panel-${tab.id}`}
            aria-selected={current}
            aria-label={tab.ariaLabel}
            aria-disabled={disabled || undefined}
            tabindex={current && !disabled ? 0 : -1}
            class={tabClass(current, disabled)}
            data-tab-id={tab.id}
            data-testid={tab.testid}
            {...tab.attrs}
            onclick={(event) => choose(tab, event)}>{@render tabLabel(tab)}</button
          >
        {/if}
      {/each}
    </div>
  {:else}
    <nav
      bind:this={strip}
      use:scrollFade
      class={wrap ? TAB_STRIP.stripWrap : TAB_STRIP.strip}
      aria-label={label}
      data-testid={testid}
    >
      {#each tabs as tab (tab.id)}
        {@const current = tab.id === active}
        {#if tab.href !== undefined && tab.disabled !== true}
          <a
            href={tab.href}
            aria-current={current ? 'page' : undefined}
            class={tabClass(current, false)}
            data-tab-id={tab.id}
            data-testid={tab.testid}
            {...tab.attrs}>{@render tabLabel(tab)}</a
          >
        {:else}
          <span
            aria-disabled="true"
            class={tabClass(false, true)}
            data-tab-id={tab.id}
            data-testid={tab.testid}
            {...tab.attrs}>{@render tabLabel(tab)}</span
          >
        {/if}
      {/each}
    </nav>
  {/if}
  <div class={TAB_STRIP.fadeStart} aria-hidden="true" data-testid={fades.start}>
    {TAB_STRIP_CHEVRON.start}
  </div>
  <div class={TAB_STRIP.fadeEnd} aria-hidden="true" data-testid={fades.end}>{TAB_STRIP_CHEVRON.end}</div>
</div>
