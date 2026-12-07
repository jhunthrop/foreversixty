<!-- web/src/components/shell/topbar/BellList.svelte -->
<!-- The bell's body (spec 2026-12-07-top-bar.md 5.1, 5.4), shared by the desktop popover and the
     phone sheet: the filter strip with each tab's unread count, the pinned Next raid row, then the
     notifications, needs-you first, a raid's updates folded into one row. Loading draws three
     skeleton rows, a failed read one line and Try again, an empty list "Nothing new". -->
<script lang="ts">
  import CharacterName from '../../ui/CharacterName.svelte';
  import Crest from '../../ui/Crest.svelte';
  import ItemIcon from '../../ui/ItemIcon.svelte';
  import LoadError from '../../ui/LoadError.svelte';
  import LoadOlder from '../../ui/LoadOlder.svelte';
  import SpellIcon from '../../ui/SpellIcon.svelte';
  import TabStrip from '../../ui/TabStrip.svelte';
  import ZoneIcon from '../../ui/ZoneIcon.svelte';
  import FeedSentence from '../../home/FeedSentence.svelte';
  import { iconUrl } from '../../../lib/ui/assets';
  import { bellItems, rowTime, titleName, type BellItem, type BellTabView } from '../../../lib/topbar/bell';
  import { topbarCopy as copy } from '../../../lib/topbar/copy';
  import type { NextRaidView } from '../../../lib/topbar/next-raid';
  import type { BellState } from '../../../lib/topbar/panels.svelte';

  let {
    bell,
    tabs,
    nextRaid,
    build,
    now,
    onopen,
  }: {
    bell: BellState;
    tabs: readonly BellTabView[];
    nextRaid: NextRaidView | null;
    build: string;
    now: Date;
    /** A row was opened: its folded ids are marked read. */
    onopen: (item: BellItem) => void;
  } = $props();

  let tab = $state<string>('all');
  const items = $derived(bellItems(bell.rows, tab as BellTabView['id'], now));
  const strip = $derived(
    tabs.map((t) => ({
      id: t.id,
      label: t.label,
      count: t.count > 0 ? t.count : undefined,
      ariaLabel: t.count > 0 ? `${t.label}, ${t.count} unread` : t.label,
      testid: `bell-tab-${t.id}`,
    })),
  );
</script>

<div class="bar-pop-tabs">
  <TabStrip
    tabs={strip}
    active={tab}
    label={copy.filters}
    onSelect={(id) => (tab = id)}
    testid="bell-filters"
  />
</div>
<div class="bar-pop-list" data-testid="bell-list">
  {#if nextRaid !== null}
    <div class="bar-pop-label">{copy.nextRaid}</div>
    <a class="bar-pop-row is-pinned" href={nextRaid.href} data-testid="bell-next-raid">
      <ZoneIcon zone={nextRaid.zone} {build} size={36} />
      <span>
        <span class="bar-pop-row-title">{nextRaid.zone}, {nextRaid.when}</span>
        <span class="bar-pop-row-body"
          ><b class="bar-pop-state" data-tone={nextRaid.stateTone}>{nextRaid.stateWord}</b> · {nextRaid.signed}</span
        >
      </span>
      <span class="bar-pop-row-side">{nextRaid.until}</span>
    </a>
    <div class="bar-pop-label">{copy.notifications}</div>
  {/if}
  {#if bell.load === 'loading'}
    <div aria-busy="true" data-testid="bell-loading">
      {#each [0, 1, 2] as n (n)}
        <div class="bar-pop-skel" aria-hidden="true">
          <i style="height:36px"></i>
          <span
            ><i style="height:13px;width:70%"></i><i style="height:11px;width:90%;margin-top:7px"></i></span
          >
          <i style="height:11px"></i>
        </div>
      {/each}
    </div>
  {:else if bell.load === 'failed'}
    <div class="bar-pop-line">
      <LoadError message={copy.notificationsFailed} onRetry={() => void bell.open()} testid="bell-error" />
    </div>
  {:else if items.length === 0}
    <p class="bar-pop-line" data-testid="bell-empty">{copy.nothingNew}</p>
  {:else}
    {#each items as item (item.row.id)}
      {@const row = item.row}
      {@const named = titleName(row)}
      <a
        class="bar-pop-row"
        class:is-unread={item.unread}
        href={row.web_link}
        data-kind={row.kind}
        data-testid="bell-row"
        onclick={() => onopen(item)}
      >
        {#if row.crest !== undefined}
          <Crest cls={row.crest} size={36} />
        {:else if row.quality !== undefined}
          <ItemIcon icon={row.icon} quality={row.quality} {build} size={36} />
        {:else}
          <SpellIcon url={iconUrl(build, row.icon)} size={36} socket />
        {/if}
        <span class="min-w-0">
          <span class="bar-pop-row-title"
            >{#if named !== null}<CharacterName
                name={named.name}
                cls={row.crest}
                weight="inherit"
              />{named.rest}{:else}{row.title}{/if}</span
          >
          <span class="bar-pop-row-body"
            >{#if row.segments !== undefined}<FeedSentence
                segments={row.segments}
              />{:else}{row.body}{/if}{#if row.figure !== undefined}&#32;·&#32;<b class="bar-pop-figure"
                >{row.figure} DPS</b
              >{/if}</span
          >
          {#if item.change !== null}
            <span class="bar-pop-row-body"
              >{#if item.change.segments !== undefined}<FeedSentence
                  segments={item.change.segments}
                />{:else}{item.change.body}{/if}</span
            >
          {/if}
          {#if item.earlier > 0}<span class="bar-pop-row-more">{copy.andEarlier(item.earlier)}</span>{/if}
        </span>
        <span class="bar-pop-row-side">{rowTime(row.occurred_at, now)}</span>
      </a>
    {/each}
    {#if bell.nextBefore !== null}
      <div class="bar-pop-older">
        <LoadOlder
          label={copy.showOlder}
          loading={bell.older === 'loading'}
          failed={bell.older === 'failed'}
          onLoad={() => void bell.showOlder()}
          testid="bell-older"
        />
      </div>
    {/if}
  {/if}
</div>
<div class="bar-pop-foot">
  <a class="bar-pop-link" href={copy.settingsHref} data-testid="bell-settings">{copy.settings}</a>
</div>
