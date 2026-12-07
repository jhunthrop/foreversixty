<!-- web/src/components/support/GuildSupport.svelte -->
<!-- The guild page's Support tab (plan 2026-12-06-guild-support.md Task 5, mock design/mocks/leftnav
     "Boost"): the guild levels and their perks, what a supporter gets from their first boost, then the
     Supporters panel, the guild's boosts on the meter to level III, who supports it, and the buy
     block (SupportControls). Numbers and perks come from data/support.json (lib/support.ts); the
     view from GET /v1/guilds/{id}/support. Utilities only: the tab is a lazy chunk. -->
<script lang="ts">
  import { classColorVar } from '../../lib/report/format';
  import { counted } from '../../lib/plural';
  import {
    nextLevelLine,
    progressPercent,
    SUPPORT,
    supportersForViewer,
    TOP_LEVEL_BOOSTS,
    levelNumeral,
  } from '../../lib/support';
  import { UI_ICONS } from '../../lib/ui/ui-icons';
  import Icon from '../ui/Icon.svelte';
  import type { SupportView } from '../../lib/support-api';
  import EmptyState from '../ui/EmptyState.svelte';
  import Plate from '../ui/Plate.svelte';
  import Ruled from '../ui/Ruled.svelte';
  import Section from '../ui/Section.svelte';
  import Tag from '../ui/Tag.svelte';
  import SupportBadge from './SupportBadge.svelte';
  import SupportControls, { type SupportCharacter } from './SupportControls.svelte';
  import SupportLevels from './SupportLevels.svelte';

  let {
    guildId,
    guildName,
    view,
    characters,
    thanks = false,
    onView,
  }: {
    guildId: number;
    guildName: string;
    view: SupportView;
    characters: SupportCharacter[];
    /** Back from Checkout (`#support?thanks=1`). */
    thanks?: boolean;
    onView: (next: SupportView) => void;
  } = $props();

  const next = $derived(nextLevelLine(view.boosts));
  const supporters = $derived(supportersForViewer(view.supporters, view.mine));
  const tickLeft = (boosts: number): string => `${(boosts / TOP_LEVEL_BOOSTS) * 100}%`;
</script>

<div
  class="grid grid-cols-1 items-start gap-7 min-[1280px]:grid-cols-[minmax(0,1fr)_380px]"
  data-testid="guild-support"
>
  <div class="flex min-w-0 flex-col gap-(--section-gap)">
    {#if thanks}
      <p class="text-kill text-[14px] font-semibold" role="status" data-testid="support-thanks">
        Thank you for supporting {guildName}. Your boosts count as soon as Stripe confirms the payment.
      </p>
    {/if}
    <Section title="Guild levels" meta="Each level keeps everything before it">
      <Plate frame="framed">
        <SupportLevels level={view.level} boosts={view.boosts} />
      </Plate>
    </Section>
    <Section title="Yours from your first boost" boxed>
      <div class="flex items-start gap-3 py-2">
        <SupportBadge level={1} size={28} />
        <ul class="m-0 flex list-none flex-col gap-2 p-0 text-[14px]" data-testid="support-perks-all">
          {#each SUPPORT.perks.all ?? [] as perk (perk)}
            <li class="flex items-start gap-[9px]">
              <span class="text-gain mt-[3px]"><Icon icon={UI_ICONS.check} size={16} /></span>{perk}
            </li>
          {/each}
        </ul>
      </div>
    </Section>
  </div>

  <div class="max-[1279px]:order-first">
    <Section title="Supporters" meta={counted(view.supporters.length, 'member')}>
      <Plate>
        <div class="px-[18px] pt-[18px] pb-3">
          <div data-testid="support-boosts-line">
            <b class="text-strong text-[34px] leading-none font-bold">{view.boosts}</b>
            <span class="text-muted"
              >{view.boosts === 1 ? 'boost' : 'boosts'}{next === '' ? '' : ` · ${next}`}</span
            >
          </div>
          <div class="bg-line-soft relative mt-[14px] mb-[6px] h-2 rounded-[4px]" aria-hidden="true">
            <i
              class="bg-accent absolute inset-y-0 left-0 rounded-[4px]"
              style:width={`${progressPercent(view.boosts)}%`}
            ></i>
            {#each SUPPORT.levels as t (t.level)}
              <u
                class="bg-line absolute -top-[3px] h-[14px] w-[2px]"
                style:left={`calc(${tickLeft(t.boosts)} - 2px)`}
              ></u>
            {/each}
          </div>
          <div class="text-muted flex justify-between text-[12px]">
            <span>0</span>
            {#each SUPPORT.levels as t (t.level)}<span>{levelNumeral(t.level)} · {t.boosts}</span>{/each}
          </div>
        </div>
        <Ruled testid="support-supporters-block">
          {#if view.supporters.length > 0}
            <ul class="m-0 list-none px-[18px] py-0" data-testid="support-supporters">
              {#each supporters as s (s.character)}
                <li
                  class={[
                    'flex min-h-[46px] items-center gap-[10px] font-bold',
                    s.you && 'bg-selected shadow-selected-bar -mx-[18px] px-[18px]',
                  ]}
                  data-testid={s.you ? 'support-supporter-you' : undefined}
                >
                  <span style:color={classColorVar(s.class)}>{s.character}</span>
                  <SupportBadge level={s.level} size={24} />
                  {#if s.you}
                    <Tag tone="yours">You</Tag>
                    <span class="text-muted ml-auto text-[13px] font-normal"
                      >{counted(s.boosts, 'boost')}</span
                    >
                  {/if}
                </li>
              {/each}
            </ul>
          {:else}
            <EmptyState inset testid="support-none" message="No one supports {guildName} yet." />
          {/if}
          <div class="p-[18px]">
            <SupportControls {guildId} {guildName} {view} {characters} {onView} />
          </div>
        </Ruled>
      </Plate>
    </Section>
  </div>
</div>
