// web/src/lib/topbar/unread.svelte.ts
// The bar's counts and next raid (spec 2026-12-07-top-bar.md 9.5): GET /v1/me/unread after first
// paint, again on window focus and every 60 s while the tab is visible. A failed read keeps the
// last counts (none before the first answer): the bar never shows an error. A panel that marks
// rows read sets the count it gets back at once.
import { UNREAD_GROUPS, type UnreadGroup, type UnreadSummary } from './api-types';
import { risingLine } from './copy';

/** How often a visible tab asks again. */
export const UNREAD_POLL_MS = 60_000;

export interface UnreadDeps {
  fetch: () => Promise<UnreadSummary>;
  /** The page's window and document, injected so tests drive focus and visibility. */
  target: Pick<Window, 'addEventListener' | 'removeEventListener' | 'setInterval' | 'clearInterval'>;
  visible: () => boolean;
}

export class UnreadState {
  summary = $state<UnreadSummary | null>(null);
  /** The polite live line: "3 new notifications" when the count rose while the page is open. */
  announcement = $state('');
  private readonly deps: UnreadDeps;

  constructor(deps: UnreadDeps) {
    this.deps = deps;
  }

  /** Reads now; answers the cleanup that stops the polling. */
  start(): () => void {
    const { target, visible } = this.deps;
    const onFocus = (): void => void this.refresh();
    target.addEventListener('focus', onFocus);
    const timer = target.setInterval(() => {
      if (visible()) void this.refresh();
    }, UNREAD_POLL_MS);
    void this.refresh();
    return () => {
      target.removeEventListener('focus', onFocus);
      target.clearInterval(timer);
    };
  }

  async refresh(): Promise<void> {
    try {
      const next = await this.deps.fetch();
      this.announcement = risingLine(this.summary?.notifications ?? null, next.notifications);
      this.summary = next;
    } catch {
      // Keep what the bar shows.
    }
  }

  /** The notifications count a read mark answered; the group counts clear with All at 0. */
  setNotifications(left: number): void {
    if (this.summary === null) return;
    const cleared = Object.fromEntries(UNREAD_GROUPS.map((group) => [group, 0])) as Record<
      UnreadGroup,
      number
    >;
    const groups = left === 0 ? cleared : this.summary.by_group;
    this.summary = { ...this.summary, notifications: left, by_group: groups };
  }

  /** The messages count a thread's read mark answered. */
  setMessages(left: number): void {
    if (this.summary === null) return;
    this.summary = { ...this.summary, messages: left };
  }
}
