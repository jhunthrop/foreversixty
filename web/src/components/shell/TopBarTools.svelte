<!-- web/src/components/shell/TopBarTools.svelte -->
<!-- The top bar's utilities (spec 2026-12-07-top-bar.md 4.3 to 4.6, 8.2): the next raid (from
     1440), the Boost control, Messages and Notifications, in that order, ahead of the account
     control. One island, hydrated after load: it reads the cached `/v1/me` (the query NavGuild and
     the selector share), the bar's unread counts and next raid (GET /v1/me/unread, polled), and the
     current guild's support. The panels are their own chunk, imported on the first press. Boost is
     the book's ribbon B (book spec 2026-12-08 3.1): the guild's level seal pressed over a leather
     ribbon, the level I seal as the Boost mark at level 0 or with no guild (owner 2026-12-09); while
     support loads it holds the seal's place empty (no flash from I to the real level), and a failed
     read keeps the button with the level I seal, its panel saying so. Below
     1024 only the bell shows; its pill counts notifications plus messages and it opens the one
     sheet. Signed out it draws nothing. -->
<script lang="ts">
  import type { Component } from 'svelte';
  import Icon from '../ui/Icon.svelte';
  import ZoneIcon from '../ui/ZoneIcon.svelte';
  import SupportSeal from '../support/SupportSeal.svelte';
  import { ME_QUERY_VERSION, ME_TTL_MS, fetchMeOnce, meKey, type Me } from '../../lib/account/api';
  import { createQueryState } from '../../lib/data/query.svelte';
  import { onCurrentCharacterChange, readCurrent, type CurrentCharacter } from '../../lib/current-character';
  import { guildHref } from '../../lib/characters';
  import { API_BASE_URL } from '../../lib/planner/config';
  import { PHONE_QUERY } from '../../lib/shell/config';
  import { navGuildOf } from '../../lib/shell/nav-guild';
  import { watchGuildSupportRead, type SupportRead } from '../../lib/support-api';
  import { FIND_A_GUILD_HREF } from '../../lib/nav';
  import { boostMarkLevel } from '../../lib/support';
  import { selectedCharacter } from '../../lib/account/hero-character';
  import { fetchUnread, normaliseUnread } from '../../lib/topbar/api';
  import type { UnreadQuery } from '../../lib/topbar/api-types';
  import { boostName, boostTip, readHidden, writeHidden } from '../../lib/topbar/boost';
  import { countedName, pillText, topbarCopy as copy } from '../../lib/topbar/copy';
  import { nextRaidView } from '../../lib/topbar/next-raid';
  import type { PanelId } from '../../lib/topbar/panels.svelte';
  import { UnreadState } from '../../lib/topbar/unread.svelte';
  import { minuteClock } from '../../lib/ui/minute-clock.svelte';
  import { ICON_BELL, ICON_ENVELOPE } from '../../lib/ui/ui-icons';

  let { build }: { build: string } = $props();

  /** The seal in the Boost pill (the tiny, gilt-rimmed set) and alone when the pill is folded. */
  const PILL_SEAL_PX = 24;
  const FOLDED_SEAL_PX = 40;

  /** The capability that makes the viewer an officer for Messages and the Officer tab. */
  const APPROVE = 'approve';

  const session = createQueryState<Me | null>(meKey(API_BASE_URL), () => fetchMeOnce(), {
    scope: 'private',
    ttlMs: ME_TTL_MS,
    version: ME_QUERY_VERSION,
  });
  // The current guild's next raid and the current character's answer to it (BarNextRaid.own_state);
  // read when each poll runs, so a switch of character is in the next answer.
  let unreadQuery: UnreadQuery = {};
  const unread = new UnreadState({
    fetch: () => fetchUnread(unreadQuery),
    // `start` runs in an effect only, so the server render never touches it.
    target: globalThis as unknown as Window,
    visible: () => document.visibilityState === 'visible',
  });
  const clock = minuteClock(() => undefined);

  let pointer = $state<CurrentCharacter | null>(null);
  let phone = $state(false);
  let supportRead = $state<SupportRead>({ status: 'loading' });
  let hidden = $state(false);
  let openId = $state<PanelId | null>(null);
  let anchor = $state<HTMLElement | null>(null);
  let Panels = $state<Component<Record<string, unknown>> | null>(null);
  let bellButton: HTMLButtonElement | undefined = $state();
  let messagesButton: HTMLButtonElement | undefined = $state();
  let boostButton: HTMLButtonElement | undefined = $state();

  const me = $derived(session.status === 'ready' ? session.data : null);
  const support = $derived(supportRead.status === 'ready' ? supportRead.view : null);
  /** Support is off on this deployment: no Boost anywhere. */
  const supportOff = $derived(supportRead.status === 'ready' && supportRead.view === null);
  const guild = $derived(me === null ? null : navGuildOf(me, pointer));
  const approving = $derived((me?.guilds ?? []).filter((g) => g.can?.includes(APPROVE) === true));
  const officer = $derived(approving.length > 0);
  const messagesOn = $derived(me !== null && (me.characters.length > 0 || officer));
  const summary = $derived(unread.summary);
  const nextRaid = $derived(summary === null ? null : nextRaidView(summary.next_raid, clock.now));
  const notifications = $derived(summary?.notifications ?? 0);
  const messages = $derived(messagesOn ? (summary?.messages ?? 0) : 0);
  const bellCount = $derived(phone ? notifications + messages : notifications);
  const bellLabel = $derived(phone ? copy.panelTabs : copy.notifications);
  const applicationsHref = $derived.by(() => {
    if (guild?.officer === true) return `${guild.href}/applications`;
    const first = approving[0];
    return first === undefined ? null : `${guildHref(first.region, first.ruleset, first.name)}/applications`;
  });

  $effect(() => {
    const read = (): void => {
      pointer = readCurrent();
    };
    read();
    const query = window.matchMedia(PHONE_QUERY);
    phone = query.matches;
    const onWidth = (event: MediaQueryListEvent): void => {
      phone = event.matches;
      openId = null;
    };
    query.addEventListener('change', onWidth);
    const stop = onCurrentCharacterChange(read);
    return () => {
      query.removeEventListener('change', onWidth);
      stop();
    };
  });

  $effect(() => {
    if (me === null) return;
    // Asks again at once when the current character (and so the guild and the answer) changes.
    unreadQuery = { guildId: guild?.id ?? null, characterKey: selectedCharacter(pointer, me)?.key ?? null };
    return unread.start();
  });

  $effect(() => {
    const id = guild?.id ?? null;
    if (id === null) return;
    return watchGuildSupportRead(id, (read) => (supportRead = read));
  });

  function retrySupport(): void {
    const id = guild?.id ?? null;
    if (id === null) return;
    watchGuildSupportRead(id, (read) => (supportRead = read));
  }

  $effect(() => {
    if (me !== null) hidden = readHidden(window.localStorage, me.user.id);
  });

  async function open(id: PanelId, from: HTMLElement | undefined): Promise<void> {
    if (from === undefined) return;
    if (openId === id) {
      openId = null;
      return;
    }
    Panels ??= (await import('./topbar/Panels.svelte')).default as unknown as Component<
      Record<string, unknown>
    >;
    anchor = from;
    openId = id;
  }

  function close(returnFocus: boolean): void {
    const from = anchor;
    openId = null;
    if (returnFocus) from?.focus();
  }

  function toggleHidden(): void {
    if (me === null) return;
    hidden = !hidden;
    writeHidden(window.localStorage, me.user.id, hidden);
  }

  const bellPanel = $derived<PanelId>(phone ? 'sheet' : 'bell');
</script>

{#if me !== null}
  {#if nextRaid !== null}
    <a class="tb-raid" href={nextRaid.href} aria-label={nextRaid.label} data-testid="topbar-next-raid">
      <ZoneIcon zone={nextRaid.zone} {build} size={28} />
      <span class="tb-raid-text">
        <span class="tb-raid-zone">{nextRaid.zone}</span>
        <span class="tb-raid-when"
          >{nextRaid.when} ·
          <b class="bar-pop-state" data-tone={nextRaid.stateTone}>{nextRaid.stateWord}</b></span
        >
      </span>
    </a>
  {/if}
  {#if guild === null}
    <span class="tb-slot">
      <a class="tb-boost" data-boost="b" href={FIND_A_GUILD_HREF} data-testid="topbar-boost">
        <SupportSeal level={boostMarkLevel(null)} size={PILL_SEAL_PX} label="" />
        <span class="tb-boost-word">{copy.boost}</span>
      </a>
    </span>
  {:else if !supportOff}
    {@const name = guild.name}
    <span class="tb-slot">
      <button
        type="button"
        class="tb-boost"
        class:is-folded={hidden && support !== null}
        data-boost="b"
        aria-haspopup="dialog"
        aria-expanded={openId === 'boost'}
        aria-busy={supportRead.status === 'loading' ? 'true' : undefined}
        aria-label={support === null ? copy.boost : boostName(name, support)}
        aria-describedby={support === null ? undefined : 'tb-boost-tip'}
        data-testid="topbar-boost"
        bind:this={boostButton}
        onclick={() => void open('boost', boostButton)}
      >
        {#if supportRead.status === 'loading'}<span class="tb-boost-hold" aria-hidden="true"
          ></span>{:else}<SupportSeal
            level={boostMarkLevel(support?.level ?? null)}
            size={hidden && support !== null ? FOLDED_SEAL_PX : PILL_SEAL_PX}
            label={support !== null && support.level > 0 ? undefined : ''}
          />{/if}
        <span class="tb-boost-word">{copy.boost}</span>
      </button>
      {#if support !== null}<span
          class="tb-tip ui-overlay"
          data-kind="tooltip"
          role="tooltip"
          id="tb-boost-tip">{boostTip(name, support)}</span
        >{/if}
    </span>
  {/if}
  {#if messagesOn}
    <span class="tb-slot tb-messages">
      <button
        type="button"
        class="tb-btn"
        aria-haspopup="dialog"
        aria-expanded={openId === 'messages'}
        aria-label={countedName(copy.messages, messages)}
        aria-describedby="tb-messages-tip"
        data-testid="topbar-messages"
        bind:this={messagesButton}
        onclick={() => void open('messages', messagesButton)}
      >
        <Icon icon={ICON_ENVELOPE} size={21} />
        {#if messages > 0}<span class="bar-pill tb-pill" data-testid="topbar-messages-count"
            >{pillText(messages)}</span
          >{/if}
      </button>
      <span class="tb-tip ui-overlay" data-kind="tooltip" role="tooltip" id="tb-messages-tip"
        >{copy.messagesTip}</span
      >
    </span>
  {/if}
  <span class="tb-slot">
    <button
      type="button"
      class="tb-btn"
      aria-haspopup="dialog"
      aria-expanded={openId === 'bell' || openId === 'sheet'}
      aria-label={countedName(bellLabel, bellCount)}
      aria-describedby="tb-bell-tip"
      data-testid="topbar-bell"
      bind:this={bellButton}
      onclick={() => void open(bellPanel, bellButton)}
    >
      <Icon icon={ICON_BELL} size={21} />
      {#if bellCount > 0}<span class="bar-pill tb-pill" data-testid="topbar-bell-count"
          >{pillText(bellCount)}</span
        >{/if}
    </button>
    <span class="tb-tip ui-overlay" data-kind="tooltip" role="tooltip" id="tb-bell-tip"
      >{copy.notifications}</span
    >
  </span>
  <span class="sr-only" aria-live="polite">{unread.announcement}</span>
{:else}
  <span class="tb-reserve" aria-hidden="true"></span>
{/if}

{#if Panels !== null && openId !== null && anchor !== null}
  <Panels
    which={openId}
    {anchor}
    onclose={close}
    unread={summary ?? normaliseUnread(null)}
    {officer}
    {messagesOn}
    {nextRaid}
    {build}
    guildCount={approving.length}
    {applicationsHref}
    boost={guild !== null && support !== null
      ? { guild: guild.name, guildHref: guild.href, view: support, hidden, ontoggle: toggleHidden }
      : null}
    boostFailed={supportRead.status === 'error' ? retrySupport : null}
    onNotifications={(left: number) => unread.setNotifications(left)}
    onMessages={(left: number) => unread.setMessages(left)}
  />
{/if}
