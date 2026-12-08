<!-- web/src/components/shell/topbar/Panels.svelte -->
<!-- The top bar's panels (spec 2026-12-07-top-bar.md section 5), one lazy chunk the bar imports on
     the first press: the bell, Messages and the support popover on desktop, and below 1024 the one
     sheet whose own tabs are Notifications and Messages (8.2). Each opens in ui/BarPopover. The
     bell marks its rows read once it has been open a second. -->
<script lang="ts">
  import BarPopover from '../../ui/BarPopover.svelte';
  import TabStrip from '../../ui/TabStrip.svelte';
  import BellList from './BellList.svelte';
  import BoostPanel from './BoostPanel.svelte';
  import InboxList from './InboxList.svelte';
  import LoadError from '../../ui/LoadError.svelte';
  import { fetchActivity, fetchInbox, markActivityRead, markThreadRead } from '../../../lib/topbar/api';
  import type { UnreadSummary } from '../../../lib/topbar/api-types';
  import { bellTabs, type BellItem } from '../../../lib/topbar/bell';
  import { topbarCopy as copy } from '../../../lib/topbar/copy';
  import type { NextRaidView } from '../../../lib/topbar/next-raid';
  import {
    BellState,
    InboxState,
    READ_AFTER_MS,
    type BoostContext,
    type PanelId,
  } from '../../../lib/topbar/panels.svelte';

  let {
    which,
    anchor,
    onclose,
    unread,
    officer,
    messagesOn,
    nextRaid,
    build,
    guildCount,
    applicationsHref,
    boost,
    boostFailed = null,
    onNotifications,
    onMessages,
  }: {
    which: PanelId;
    anchor: HTMLElement;
    onclose: (returnFocus: boolean) => void;
    unread: UnreadSummary;
    officer: boolean;
    messagesOn: boolean;
    nextRaid: NextRaidView | null;
    build: string;
    guildCount: number;
    applicationsHref: string | null;
    boost: BoostContext | null;
    /** The support read failed: the Boost panel says so and offers this retry. */
    boostFailed?: (() => void) | null;
    onNotifications: (left: number) => void;
    onMessages: (left: number) => void;
  } = $props();

  const bell = new BellState({
    fetch: (before) => fetchActivity(before),
    markRead: (through) => markActivityRead(through),
    onUnread: (left) => onNotifications(left),
  });
  const inbox = new InboxState({
    fetch: () => fetchInbox(),
    markRead: (thread) => markThreadRead(thread),
    onUnread: (left) => onMessages(left),
  });

  /** The phone sheet's own tab. */
  let sheetTab = $state<'notifications' | 'messages'>('notifications');
  const now = new Date();
  const showsBell = $derived(which === 'bell' || (which === 'sheet' && sheetTab === 'notifications'));
  const showsInbox = $derived(which === 'messages' || (which === 'sheet' && sheetTab === 'messages'));
  const tabs = $derived(bellTabs(unread, officer));

  let bellStarted = false;
  let inboxStarted = false;
  $effect(() => {
    if (showsBell && !bellStarted) {
      bellStarted = true;
      void bell.open();
    }
    if (showsInbox && !inboxStarted) {
      inboxStarted = true;
      void inbox.open();
    }
  });

  // The bell's rows read once it has been open a second; their bars stay until it closes.
  $effect(() => {
    if (!showsBell || bell.load !== 'ready') return;
    const timer = window.setTimeout(() => void bell.markSeen(), READ_AFTER_MS);
    return () => window.clearTimeout(timer);
  });

  function opened(item: BellItem): void {
    void bell.markSeen(Math.max(...item.ids));
  }

  const HEADING = 'topbar-panel-title';
  const sheetTabs = $derived([
    {
      id: 'notifications',
      label: copy.notifications,
      count: unread.notifications > 0 ? unread.notifications : undefined,
      testid: 'sheet-tab-notifications',
    },
    ...(messagesOn
      ? [
          {
            id: 'messages',
            label: copy.messages,
            count: unread.messages > 0 ? unread.messages : undefined,
            testid: 'sheet-tab-messages',
          },
        ]
      : []),
  ]);
</script>

{#snippet markAll()}
  {#if bell.load === 'ready' && bell.unreadCount > 0}
    <button
      type="button"
      class="bar-pop-action"
      onclick={() => void bell.markAll()}
      data-testid="bell-mark-all">{copy.markAllRead}</button
    >
  {/if}
{/snippet}

{#if which === 'boost' && boost !== null}
  <BarPopover {anchor} align="start" width={360} headingId={HEADING} {onclose} testid="boost-panel">
    <BoostPanel {...boost} headingId={HEADING} />
  </BarPopover>
{:else if which === 'boost' && boostFailed !== null}
  <BarPopover {anchor} align="start" width={360} headingId={HEADING} {onclose} testid="boost-panel">
    <div class="bar-pop-head">
      <h2 id={HEADING} class="bar-pop-title" tabindex="-1">{copy.boost}</h2>
    </div>
    <LoadError message={copy.boostFailed} onRetry={boostFailed} testid="boost-error" />
  </BarPopover>
{:else if which === 'bell'}
  <BarPopover {anchor} headingId={HEADING} {onclose} testid="bell-panel">
    <div class="bar-pop-head">
      <h2 id={HEADING} class="bar-pop-title" tabindex="-1">{copy.notifications}</h2>
      {@render markAll()}
    </div>
    <BellList {bell} {tabs} {nextRaid} {build} {now} onopen={opened} />
  </BarPopover>
{:else if which === 'messages'}
  <BarPopover {anchor} headingId={HEADING} {onclose} testid="inbox-panel">
    <div class="bar-pop-head">
      <h2 id={HEADING} class="bar-pop-title" tabindex="-1">{copy.messages}</h2>
    </div>
    <InboxList {inbox} {guildCount} {applicationsHref} {now} />
  </BarPopover>
{:else if which === 'sheet'}
  <BarPopover {anchor} headingId={HEADING} {onclose} testid="phone-sheet">
    <div class="bar-pop-sheet-head">
      <h2 id={HEADING} class="sr-only" tabindex="-1">{copy.panelTabs}</h2>
      <TabStrip
        tabs={sheetTabs}
        active={sheetTab}
        label={copy.panelTabs}
        onSelect={(id) => (sheetTab = id === 'messages' ? 'messages' : 'notifications')}
        testid="sheet-tabs"
      />
      {#if sheetTab === 'notifications'}{@render markAll()}{/if}
    </div>
    {#if sheetTab === 'notifications'}
      <BellList {bell} {tabs} {nextRaid} {build} {now} onopen={opened} />
    {:else}
      <InboxList {inbox} {guildCount} {applicationsHref} {now} />
    {/if}
  </BarPopover>
{/if}
