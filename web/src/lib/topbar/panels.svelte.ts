// web/src/lib/topbar/panels.svelte.ts
// The bell's and Messages' reads while their panel is open (spec 2026-12-07-top-bar.md 5.1, 5.2,
// 5.4): the first page on open, "Show older" past it, the read mark once the bell has been open a
// second (rows keep their bar until it closes) and Mark all read at once. Each answers the count
// it leaves to the bar's UnreadState.
import type { ActivityRow, InboxPage, InboxThread } from './api-types';
import { newestId } from './bell';
import type { SupportView } from '../support-api';

/** The bar's panels; `sheet` is the phone's Notifications and Messages sheet. */
export type PanelId = 'bell' | 'messages' | 'boost' | 'sheet';

/** What the support popover draws and does. */
export interface BoostContext {
  guild: string;
  guildHref: string;
  view: SupportView;
  hidden: boolean;
  ontoggle: () => void;
}

export type PanelLoad = 'loading' | 'ready' | 'failed';

/** The bell marks its rows read after it has been open this long. */
export const READ_AFTER_MS = 1000;

export interface BellDeps {
  fetch: (before: number | null) => Promise<{ rows: readonly ActivityRow[]; next_before: number | null }>;
  markRead: (through: number) => Promise<number>;
  /** The unread count left, for the bar. */
  onUnread: (left: number) => void;
}

export class BellState {
  load = $state<PanelLoad>('loading');
  rows = $state<readonly ActivityRow[]>([]);
  nextBefore = $state<number | null>(null);
  older = $state<'idle' | 'loading' | 'failed'>('idle');
  private markedThrough = 0;
  private readonly deps: BellDeps;

  constructor(deps: BellDeps) {
    this.deps = deps;
  }

  async open(): Promise<void> {
    this.load = 'loading';
    try {
      const page = await this.deps.fetch(null);
      this.rows = page.rows;
      this.nextBefore = page.next_before;
      this.load = 'ready';
    } catch {
      this.load = 'failed';
    }
  }

  async showOlder(): Promise<void> {
    if (this.nextBefore === null) return;
    this.older = 'loading';
    try {
      const page = await this.deps.fetch(this.nextBefore);
      this.rows = [...this.rows, ...page.rows];
      this.nextBefore = page.next_before;
      this.older = 'idle';
    } catch {
      this.older = 'failed';
    }
  }

  get unreadCount(): number {
    return this.rows.filter((row) => !row.read).length;
  }

  /** Marks every row up to the newest read on the API; the rows keep their bar. */
  async markSeen(through: number | null = newestId(this.rows)): Promise<void> {
    if (through === null || through <= this.markedThrough) return;
    this.markedThrough = through;
    try {
      this.deps.onUnread(await this.deps.markRead(through));
    } catch {
      this.markedThrough = 0;
    }
  }

  /** Mark all read: posts at once and clears the bars. */
  async markAll(): Promise<void> {
    this.rows = this.rows.map((row) => (row.read ? row : { ...row, read: true }));
    await this.markSeen();
  }
}

export interface InboxDeps {
  fetch: () => Promise<Pick<InboxPage, 'rows' | 'officer_guilds'>>;
  /** POST /v1/me/inbox/{thread}/read with the row's own `thread` (`application-12`). */
  markRead: (thread: string) => Promise<number>;
  onUnread: (left: number) => void;
}

export class InboxState {
  load = $state<PanelLoad>('loading');
  threads = $state<readonly InboxThread[]>([]);
  /** The guilds the reader is an officer of; with two or more a row names its guild. */
  officerGuilds = $state(0);
  private readonly deps: InboxDeps;

  constructor(deps: InboxDeps) {
    this.deps = deps;
  }

  async open(): Promise<void> {
    this.load = 'loading';
    try {
      const page = await this.deps.fetch();
      this.threads = page.rows;
      this.officerGuilds = page.officer_guilds.length;
      this.load = 'ready';
    } catch {
      this.load = 'failed';
    }
  }

  /** Reading a thread reads it: marked as the row opens. */
  read(thread: string): void {
    void this.deps
      .markRead(thread)
      .then((left) => this.deps.onUnread(left))
      .catch(() => undefined);
  }
}
