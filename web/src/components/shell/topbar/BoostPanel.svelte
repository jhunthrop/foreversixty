<!-- web/src/components/shell/topbar/BoostPanel.svelte -->
<!-- The guild support popover's body (spec 2026-12-07-top-bar.md 5.3): the badge, the guild's
     name and "Level II · 6 boosts"; the track with its level ticks; the next level and its perks;
     "Supported by"; the viewer's own boost or the blue Boost button with the price; the foot's
     "Levels and perks" and "Hide from the bar". -->
<script lang="ts">
  import SupportBadge from '../../support/SupportBadge.svelte';
  import SupportedBy from '../../support/SupportedBy.svelte';
  import { boostHeadLine, isSupporting, nextPerks, trackTicks } from '../../../lib/topbar/boost';
  import { topbarCopy as copy } from '../../../lib/topbar/copy';
  import { formatPrice, progressPercent } from '../../../lib/support';
  import type { SupportView } from '../../../lib/support-api';
  import { button } from '../../../lib/ui/button';

  let {
    guild,
    guildHref,
    view,
    headingId,
    hidden,
    ontoggle,
  }: {
    guild: string;
    guildHref: string;
    view: SupportView;
    headingId: string;
    /** The control is folded to its badge. */
    hidden: boolean;
    ontoggle: () => void;
  } = $props();

  const supportHref = $derived(`${guildHref}#support`);
  const next = $derived(nextPerks(view));
  const ticks = trackTicks();
</script>

<div class="boost-head">
  {#if view.level > 0}<SupportBadge level={view.level} size={48} />{:else}<span
      class="boost-ring boost-ring-lg"
      aria-hidden="true"
    ></span>{/if}
  <div class="min-w-0">
    <h2 id={headingId} class="bar-pop-title" tabindex="-1">{guild}</h2>
    <p class="boost-line">{boostHeadLine(view)}</p>
  </div>
</div>
<div class="boost-track" aria-hidden="true">
  <i style:width={`${progressPercent(view.boosts)}%`}></i>
  {#each ticks.slice(1) as tick (tick.label)}<u style:left={`${tick.at}%`}></u>{/each}
</div>
<div class="boost-ticks" aria-hidden="true">
  {#each ticks as tick (tick.label)}<span>{tick.label}</span>{/each}
</div>
{#if next === null}
  <p class="boost-next">{copy.topLevel}</p>
{:else}
  <p class="boost-next"><b>{next.more} more</b> for level {next.level}:</p>
  <ul class="boost-perks">
    {#each next.perks as perk (perk)}<li>{perk}</li>{/each}
  </ul>
{/if}
{#if view.supporters.length > 0}
  <p class="boost-by"><SupportedBy supporters={view.supporters} /></p>
{/if}
{#if isSupporting(view) && view.mine !== null}
  <div class="boost-mine" data-testid="boost-mine">
    <SupportBadge level={view.level > 0 ? view.level : 1} size={20} />
    <span>You give <b>{view.mine.boosts}</b> boost{view.mine.boosts === 1 ? '' : 's'}</span>
    <a class="bar-pop-link ml-auto" href={supportHref}>{copy.change}</a>
  </div>
{:else}
  <div class="boost-buy">
    <a class={button('secondary', 'sm')} href={supportHref} data-testid="boost-buy">Boost {guild}</a>
    <span>{formatPrice(view.price_cents)} a month</span>
  </div>
{/if}
<div class="bar-pop-foot">
  <a class="bar-pop-link" href={supportHref}>{copy.levelsAndPerks} ›</a>
  <button type="button" class="bar-pop-quiet" onclick={ontoggle} data-testid="boost-hide"
    >{hidden ? copy.showInBar : copy.hideFromBar}</button
  >
</div>
