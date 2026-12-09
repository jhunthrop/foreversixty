<!-- web/src/components/support/SupportProgress.svelte -->
<!-- NavBoostCard (dark ledger spec 4; NavGuild's `support` slot): the parchment card under the
     guild's door: the level seal (24 px, tiny set) and "Level II" (at level 0 the empty
     ring and "Boost"), the meter toward level III, "6 boosts · 4 more for level III", and the enamel
     button "Boost Culture" to the guild's Support tab. While the support loads it holds its final
     120 px with a skeleton; a failed read, or a deployment without support, draws nothing (the
     bar's Boost panel owns the error). On the 72 px rail only the seal shows (styles/shell.css). -->
<script lang="ts">
  import { levelNumeral, progressPercent, supportCardLine } from '../../lib/support';
  import type { SupportView } from '../../lib/support-api';
  import { topbarCopy } from '../../lib/topbar/copy';
  import { button } from '../../lib/ui/button';
  import SupportSeal from './SupportSeal.svelte';

  type Status = 'loading' | 'ready' | 'error';

  let {
    href,
    guildName,
    status,
    view = null,
  }: { href: string; guildName: string; status: Status; view?: SupportView | null } = $props();

  /** The card's final height, held while the support loads (spec 3.1 Nav state table). */
  const CARD_PX = 120;
  const SEAL_PX = 24;
</script>

{#if status === 'loading'}
  <div
    class="nav-support nav-support-loading skeleton-block"
    style:height={`${CARD_PX}px`}
    role="status"
    aria-busy="true"
    data-testid="nav-support-loading"
  >
    <span class="sr-only">{topbarCopy.boost}</span>
  </div>
{:else if status === 'ready' && view !== null}
  <div class="nav-support" data-testid="nav-support">
    <span class="nav-support-name">
      {#if view.level > 0}<SupportSeal level={view.level} size={SEAL_PX} />{:else}<span
          class="boost-ring"
          aria-hidden="true"
        ></span>{/if}
      <span class="nav-support-title"
        >{view.level > 0 ? `Level ${levelNumeral(view.level)}` : topbarCopy.boost}</span
      >
    </span>
    <span class="nav-support-meter" aria-hidden="true">
      <i style:width={`${progressPercent(view.boosts)}%`}></i>
    </span>
    <span class="nav-support-line" data-testid="nav-support-line">{supportCardLine(view.boosts)}</span>
    <a class={`${button('primary')} nav-support-boost w-full text-center !whitespace-normal`} href={`${href}#support`}>{topbarCopy.boostGuild(guildName)}</a>
  </div>
{/if}
