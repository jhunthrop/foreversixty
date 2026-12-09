<!-- web/src/components/home/HomeSignedIn.svelte -->
<!-- The signed-in Home's one island (book spec 4.1), the spec card's own bottom row. It reads the
     session the header reads and then: signed out after all (a stale hint) brings the signed-out page
     back (HOME_OUT_ATTR); a character paints its spec into the server-rendered card
     (lib/home/home-hero.ts), shows its faction's excerpt and week and marks its row; no character,
     or a failed read, leaves the card's message with its one action and the class picker under it
     (HOME_MESSAGE_ATTR). The row itself is the BiS gap from the character's imported gear
     (lib/home/gap-view.ts): how many slots are not yet best in slot, the sim of the gear against
     the full set, the three biggest upgrades with their tooltips and "Your BiS list"; without
     imported gear it says so and points at the sim. It holds its final height while it loads. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { createCharacterCardState } from '../../lib/bis/character-card-state.svelte';
  import { fetchBisFileStrict } from '../../lib/bis/hover';
  import { fetchHomeAnswer } from '../../lib/home/home-answer';
  import { bisLink, homeCopy } from '../../lib/home/home-view';
  import { HOME_MESSAGE_ATTR, HOME_OUT_ATTR } from '../../lib/home/home-layout';
  import {
    HOME_HERO_ID,
    characterFaction,
    paintHomeHero,
    heroFigure,
    readHomeHeroConfig,
    showFaction,
  } from '../../lib/home/home-hero';
  import { gapCopy, gapView, type GapView } from '../../lib/home/gap-view';
  import { cachedUpgradesFor, type CachedUpgrades } from '../../lib/home/upgrades-loader';
  import { fetchItemTooltipModel } from '../../lib/items/lookup';
  import { showHeroMessage } from '../../lib/tiers/hero-fill';
  import { specViewKeyForCharacter } from '../../lib/tiers/tier-callout';
  import { tiersCopy } from '../../lib/tiers/tier-copy';
  import { markOwnRow } from '../../lib/ui/rank-mark';
  import { classSlugFromName } from '../../lib/report/tree-sizes';
  import { button } from '../../lib/ui/button';
  import { LINK } from '../../lib/ui/primitives';
  import BisTooltipHost from '../BisTooltipHost.svelte';
  import ItemRow from '../ui/ItemRow.svelte';

  let { build }: { build: string } = $props();

  /** The card's own buttons beside Best in slot and Guide (index.astro); each message shows one. */
  const ACTIONS = ['retry', 'check', 'setup'] as const;
  type Action = (typeof ACTIONS)[number];

  const session = createCharacterCardState();
  const settled = $derived(session.status === 'ready' || session.status === 'failed');
  const me = $derived(session.me);
  const character = $derived(session.character);
  const failed = $derived(session.status === 'failed' && me === null);
  const signedOut = $derived(session.status === 'ready' && me === null);

  let upgrades = $state<CachedUpgrades | null>(null);
  let currentDps = $state<number | null>(null);
  let loaded = $state(false);

  /** The card's figure for the character's spec, where the gap row's arrow ends. */
  function fullFigure(target: NonNullable<typeof character>): string | null {
    const config = readHomeHeroConfig();
    return config === null
      ? null
      : heroFigure(config, specViewKeyForCharacter(target), characterFaction(target));
  }

  function heroRoot(): HTMLElement | null {
    return document.getElementById(HOME_HERO_ID);
  }

  function showActions(root: HTMLElement, shown: Action | null): void {
    for (const name of ACTIONS) {
      const node = root.querySelector<HTMLElement>(`[data-field="${name}"]`);
      if (node !== null) node.hidden = name !== shown;
    }
  }

  function showMessage(root: HTMLElement, heading: string, line: string, action: Action | null): void {
    showHeroMessage(root, heading, line);
    showActions(root, action);
    document.documentElement.setAttribute(HOME_MESSAGE_ATTR, '');
  }

  /** The card for this read of the account. */
  function paint(): void {
    const root = heroRoot();
    const config = readHomeHeroConfig();
    if (root === null || config === null) return;
    if (failed) return showMessage(root, tiersCopy.card.heading, homeCopy.loadError, 'retry');
    if (me === null) return;
    if (character === null) return showMessage(root, homeCopy.getIn, homeCopy.checkAgainSub, 'check');
    const faction = characterFaction(character);
    showFaction(faction);
    const key = specViewKeyForCharacter(character);
    markOwnRow(document, key);
    if (key !== undefined && paintHomeHero(root, config, key, faction)) {
      showActions(root, null);
      document.documentElement.removeAttribute(HOME_MESSAGE_ATTR);
      return;
    }
    showMessage(root, character.name, tiersCopy.card.unknown(character.name), 'setup');
  }

  $effect(() => {
    document.documentElement.toggleAttribute(HOME_OUT_ATTR, signedOut);
  });

  $effect(() => {
    void [settled, me, character];
    if (settled) untrack(paint);
  });

  $effect(() => {
    const root = heroRoot();
    if (root === null) return;
    const handlers: [Action, () => void][] = [
      ['retry', () => session.refresh()],
      ['check', () => session.refresh()],
    ];
    const bound = handlers.flatMap(([name, run]) => {
      const node = root.querySelector<HTMLElement>(`[data-field="${name}"]`);
      node?.addEventListener('click', run);
      return node === null ? [] : [() => node.removeEventListener('click', run)];
    });
    return () => bound.forEach((unbind) => unbind());
  });

  $effect(() => {
    const target = character;
    untrack(() => {
      upgrades = null;
      currentDps = null;
      loaded = false;
      if (target === null) return;
      const answer = fetchHomeAnswer(target.key)
        .then((found) => (found.import_sim?.state === 'done' ? found.import_sim.dps : null))
        .catch(() => null);
      const list = cachedUpgradesFor(target, fetchBisFileStrict).catch(() => null);
      void Promise.all([list, answer]).then(([found, dps]) => {
        if (target !== character) return;
        upgrades = found;
        currentDps = dps;
        loaded = true;
      });
    });
  });

  const gap = $derived<GapView | null>(
    character === null || !loaded
      ? null
      : gapView({
          name: character.name,
          gear: character.build?.gear,
          upgrades,
          currentDps,
          fullDps: fullFigure(character),
        }),
  );
  const bis = $derived(character === null ? null : bisLink(character));
  const classSlug = $derived(classSlugFromName(character?.class ?? ''));
  /** The gap's items open their tooltip from the character's class item file. */
  const resolve = (itemId: number) => fetchItemTooltipModel(build, classSlug, itemId);
</script>

<div class="home-gap" data-testid="home-gap">
  {#if !settled || (character !== null && gap === null)}
    <div
      class="home-gap-skeleton skeleton-block"
      role="status"
      aria-busy="true"
      data-testid="home-gap-loading"
    >
      <span class="sr-only">{homeCopy.loadingTitle}</span>
    </div>
  {:else if gap?.kind === 'gap'}
    <div class="home-gap-row">
      <p class="home-gap-count">
        <span class="home-gap-n" data-testid="home-gap-count">{gap.count}</span>
        <span class="home-gap-words">{gapCopy.slots}</span>
      </p>
      {#if gap.to !== null}
        <p class="home-gap-figures" data-testid="home-gap-figures">
          {#if gap.from !== null}{gap.from} <span aria-hidden="true">→&#32;</span><span class="sr-only"
              >to</span
            >
          {/if}<span class="home-gap-to">{gap.to}</span>
          {gap.unit}
        </p>
      {/if}
      <div class="home-gap-items">
        {#each gap.top as upgrade (upgrade.itemId)}
          <ItemRow
            item={{ id: upgrade.itemId, name: upgrade.name, quality: upgrade.quality, icon: upgrade.icon }}
            {build}
            iconSize={40}
            source={upgrade.line}
            bare
            testid="home-gap-upgrade"
          />
        {/each}
      </div>
      {#if bis !== null}
        <a class="{button('secondary')} home-gap-list" href={bis.href} data-testid="home-gap-bis"
          >{gapCopy.bisList}</a
        >
      {/if}
    </div>
  {:else if gap?.kind === 'no-gear'}
    <p class="home-gap-none" data-testid="home-gap-no-gear">
      {gapCopy.noGear(gap.name)}
      <a class={LINK} href={gapCopy.simHref}>{gapCopy.openSim} ›</a>
    </p>
  {:else}
    <span data-foot-empty hidden></span>
  {/if}
</div>
{#if character !== null}<BisTooltipHost {build} {resolve} />{/if}

<style>
  /* The row's final height while the account and the list load (from 1440 one line of 40 px items, 640 to 1439 two lines;
     the phone: the stacked count, figures, three items and the button). */
  .home-gap-skeleton {
    height: 46px;
    border-radius: 4px;
  }
  .home-gap-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }
  .home-gap-count {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
  }
  .home-gap-n {
    font: 400 32px/32px var(--font-title);
    color: var(--color-figure);
    font-variant-numeric: tabular-nums;
  }
  .home-gap-words {
    max-width: 10ch;
    font-size: 13px;
    line-height: 18px;
    color: var(--color-label);
  }
  .home-gap-figures {
    margin: 0;
    font: 600 15px/22px var(--font-body);
    color: var(--color-muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .home-gap-to {
    color: var(--color-figure);
  }
  .home-gap-items {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }
  .home-gap-list {
    justify-self: stretch;
  }
  .home-gap-none {
    margin: 0;
    font-size: 15px;
    line-height: 22px;
    color: var(--color-text);
  }
  @media (max-width: 639px) {
    .home-gap-skeleton {
      height: 288px;
    }
  }
  /* From 640 the count, the figures and the button share a line and the three upgrades sit in a row
     under it; from 1440 (the mock's width) everything is one line. */
  @media (min-width: 640px) {
    .home-gap-skeleton {
      height: 100px;
    }
    .home-gap-row {
      grid-template-columns: auto auto minmax(0, 1fr) auto;
      grid-template-areas:
        'count figures . list'
        'items items items items';
      align-items: center;
      gap: 14px 24px;
    }
    .home-gap-count {
      grid-area: count;
    }
    .home-gap-figures {
      grid-area: figures;
    }
    .home-gap-items {
      grid-area: items;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }
    .home-gap-list {
      grid-area: list;
      justify-self: end;
    }
  }
  @media (min-width: 1440px) {
    .home-gap-skeleton {
      height: 46px;
    }
    .home-gap-row {
      grid-template-areas: 'count figures items list';
      grid-template-columns: auto auto minmax(0, 1fr) auto;
    }
  }
</style>
