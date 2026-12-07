<!-- web/src/components/support/SupportLevels.svelte -->
<!-- The Support tab's "Guild levels" panel (mock design/mocks/leftnav, `.levels`): one column a level,
     its painted badge, its boosts and monthly total, Unlocked or how many boosts to go, and its perks
     from data/support.json. The guild's current level wears the selected tint; perks not yet reached
     read muted. Each level keeps everything before it. Utilities only: the tab is a lazy chunk. -->
<script lang="ts">
  import Icon from '../ui/Icon.svelte';
  import Tag from '../ui/Tag.svelte';
  import { UI_ICONS } from '../../lib/ui/ui-icons';
  import { levelNumeral, levelPriceLine, SUPPORT } from '../../lib/support';
  import SupportBadge from './SupportBadge.svelte';

  let {
    level,
    boosts,
    showState = true,
  }: {
    level: number;
    boosts: number;
    /** Unlocked / to go tags and muted perks for a guild; off on the /support explainer. */
    showState?: boolean;
  } = $props();
</script>

<div class="grid grid-cols-1 min-[1100px]:grid-cols-3" data-testid="support-levels">
  {#each SUPPORT.levels as threshold (threshold.level)}
    {@const unlocked = !showState || level >= threshold.level}
    <div
      class={[
        'border-line-soft flex flex-col gap-3 border-b p-5 last:border-b-0',
        'min-[1100px]:border-r min-[1100px]:border-b-0 min-[1100px]:last:border-r-0',
        showState && level === threshold.level && 'bg-selected shadow-selected-bar',
      ]}
      data-testid={`support-level-${threshold.level}`}
    >
      <div class="flex items-center gap-3">
        <span class="shrink-0"><SupportBadge level={threshold.level} size={72} /></span>
        <div class="flex min-w-0 flex-1 flex-col items-start gap-1">
          <h3 class="text-strong m-0 text-[16px] leading-5 font-bold">
            Level {levelNumeral(threshold.level)}
          </h3>
          <div class="text-muted text-[13px]">{levelPriceLine(threshold)}</div>
          {#if showState}
            {#if unlocked}<Tag tone="success">Unlocked</Tag>{:else}<Tag tone="gold"
                >{threshold.boosts - boosts} to go</Tag
              >{/if}
          {/if}
        </div>
      </div>
      <ul class="m-0 flex list-none flex-col gap-[9px] p-0 text-[14px]">
        {#each SUPPORT.perks[String(threshold.level)] ?? [] as perk (perk)}
          <li class="flex items-start gap-[9px]" class:text-muted={!unlocked}>
            <span class={unlocked ? 'text-gain mt-[3px]' : 'mt-[3px] opacity-40'}
              ><Icon icon={UI_ICONS.check} size={16} /></span
            >{perk}
          </li>
        {/each}
      </ul>
    </div>
  {/each}
</div>
