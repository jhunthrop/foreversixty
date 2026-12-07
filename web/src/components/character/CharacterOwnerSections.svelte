<!-- web/src/components/character/CharacterOwnerSections.svelte -->
<!-- The owner's extras below the fights (character spec 2026-11-06 C8), one History panel since the
     h-audit review (2026-11-09: two panels each holding one closed line read thin): the score and
     parse charts collapsed with the fight count beside them, their chunk read only when opened, then
     the coach's reviews, collapsed. -->
<script lang="ts">
  import type { Component } from 'svelte';
  import type { CharacterPath } from '../../lib/characters';
  import { characterPageCopy as copy } from '../../lib/character/page-view';
  import { createLazyComponent } from '../../lib/report/lazy-component.svelte';
  import { RULE_TOP } from '../../lib/ui/primitives';
  import Disclosure from '../ui/Disclosure.svelte';
  import Section from '../ui/Section.svelte';

  let {
    path,
    fights,
    inPanel = false,
  }: {
    path: CharacterPath;
    fights: number;
    /** Drawn inside the Best per encounter panel, under its fights, instead of a History panel of its own. */
    inPanel?: boolean;
  } = $props();

  let historyOpen = $state(false);
  let coachOpen = $state(false);
  const charts = createLazyComponent<{ path: CharacterPath }>(
    () => import('./CharacterHistory.svelte') as Promise<{ default: Component<{ path: CharacterPath }> }>,
  );
  const reviews = createLazyComponent<{ path: CharacterPath }>(
    () =>
      import('../coach/CoachHistoryList.svelte') as Promise<{ default: Component<{ path: CharacterPath }> }>,
  );
  /** The account page's and the coach tab's links land here (`#history`, `#coach`): the address opens
   *  its Disclosure, whether the page opened on it or the hash changed after; the opened section
   *  (CharacterHistory, CoachHistoryList) carries the id and scrolls itself into view. */
  const HISTORY_ANCHOR = 'history';
  const COACH_ANCHOR = 'coach';
  $effect(() => {
    const openFromHash = (): void => {
      const hash = window.location.hash.slice(1);
      if (hash === HISTORY_ANCHOR) historyOpen = true;
      if (hash === COACH_ANCHOR) coachOpen = true;
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  });
  $effect(() => {
    if (historyOpen) charts.load();
  });
  $effect(() => {
    if (coachOpen) reviews.load();
  });
</script>

{#snippet body()}
  <Disclosure
    summary={copy.history}
    meta={copy.fightCount(fights)}
    link
    bind:open={historyOpen}
    testid="character-history-toggle"
  >
    {#if charts.current}<charts.current {path} />{/if}
  </Disclosure>
  <div data-testid="character-coach-section">
    <Disclosure summary={copy.coach} link bind:open={coachOpen} testid="character-coach-toggle">
      {#if reviews.current}<reviews.current {path} />{/if}
    </Disclosure>
  </div>
{/snippet}

<!-- In the fights panel (`inPanel`, h-audit 2026-11-09): under the best fights, no plate of its own; with no
     best fights, its own History panel. -->
{#if inPanel}
  <div class="{RULE_TOP} mt-2 pt-1" data-testid="character-owner-history">
    {@render body()}
  </div>
{:else}
  <Section title={copy.history} panel testid="character-owner-history">{@render body()}</Section>
{/if}
