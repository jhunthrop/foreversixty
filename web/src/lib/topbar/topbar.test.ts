import { describe, expect, it, vi } from 'vitest';
import {
  fixtureActivity,
  fixtureActivityRows,
  fixtureSupport,
  fixtureThreads,
  fixtureUnread,
  TOPBAR_DENSE_NOW,
  TOPBAR_DENSE_WORLD,
} from '../../fixtures/topbar';
import {
  activityDataOf,
  fetchInbox,
  normaliseActivity,
  normaliseInbox,
  normaliseUnread,
  unreadPath,
} from './api';
import { bellItems, bellTabs, inTab, needsYou, newestId, rowTime } from './bell';
import {
  boostHeadLine,
  boostName,
  boostTip,
  boostWord,
  nextPerks,
  readHidden,
  trackTicks,
  writeHidden,
} from './boost';
import { countedName, pillText, risingLine, signupWord } from './copy';
import { inboxRow, inboxRows } from './inbox';
import { nextRaidView, raidDay } from './next-raid';
import { UnreadState } from './unread.svelte';
import { SUPPORT } from '../support';

const NOW = new Date(2026, 11, 10, 18, 5);
/** The fixture's Activity rows as the web keeps them, read through the edge. */
const parsedRows = () => normaliseActivity(fixtureActivity(NOW)).rows;

describe('the count pill and names', () => {
  it('draws nothing at 0, the number to 99, then 99+', () => {
    expect(pillText(0)).toBe('');
    expect(pillText(3)).toBe('3');
    expect(pillText(99)).toBe('99');
    expect(pillText(120)).toBe('99+');
  });
  it('says the count in the accessible name and announces only a rise', () => {
    expect(countedName('Notifications', 3)).toBe('Notifications, 3 unread');
    expect(countedName('Messages', 0)).toBe('Messages');
    expect(risingLine(null, 3)).toBe('');
    expect(risingLine(3, 3)).toBe('');
    expect(risingLine(3, 4)).toBe('1 new notification');
    expect(risingLine(1, 4)).toBe('3 new notifications');
  });
  it("writes the sign-up in the raid card's words", () => {
    expect(signupWord('in')).toEqual({ word: "You're In", tone: 'in' });
    expect(signupWord(null)).toEqual({ word: 'Sign up', tone: 'answer' });
    expect(signupWord('out').word).toBe("Can't come");
  });
});

describe('normalising the answers', () => {
  it('fills missing counts with 0 and drops a malformed next raid', () => {
    expect(normaliseUnread({ notifications: 2 })).toEqual({
      notifications: 2,
      messages: 0,
      by_group: { raids: 0, gear: 0, logs: 0, ladder: 0, tiers: 0, officer: 0, account: 0 },
      next_raid: null,
    });
    const raid = normaliseUnread(fixtureUnread(NOW)).next_raid;
    expect(raid).toMatchObject({ zone: 'hyjal-summit', zone_name: 'Hyjal Summit' });
    expect(normaliseUnread({ next_raid: { ...raid, zone_name: undefined } }).next_raid?.zone_name).toBe(
      'Hyjal Summit',
    );
  });
  it('asks for the current guild and character', () => {
    expect(unreadPath()).toBe('/v1/me/unread');
    expect(unreadPath({ guildId: 7, characterKey: 'us/normal/frickin' })).toBe(
      '/v1/me/unread?guild_id=7&character_key=us%2Fnormal%2Ffrickin',
    );
    expect(unreadPath({ guildId: null, characterKey: '' })).toBe('/v1/me/unread');
  });
  it('leaves out an Activity row the web cannot open', () => {
    const rows = fixtureActivityRows(NOW);
    const page = normaliseActivity({
      ...fixtureActivity(NOW),
      rows: [...rows, { ...rows[0], id: 1, web_link: '' }],
    });
    expect(page.rows).toHaveLength(rows.filter((row) => row.web_link !== null).length);
    expect(page.rows.map((row) => row.id)).not.toContain(98);
    expect(normaliseActivity(null)).toEqual({ rows: [], unread: 0, next_before: null });
  });
  it("parses a row's data from strings and drops what is not a fact", () => {
    expect(
      activityDataOf({ guild_id: '7', raid_id: '41', starts_at: '2026-12-10T20:00:00Z', class: 'druid' }),
    ).toEqual({ guild_id: 7, raid_id: 41, starts_at: '2026-12-10T20:00:00Z', class: 'druid' });
    expect(activityDataOf({ raid_id: '4x', starts_at: 'soon', application_id: '' })).toEqual({});
    expect(activityDataOf(null)).toEqual({});
  });
  it('reads an unknown group as account, and a thread without a link is left out', () => {
    const [row] = normaliseActivity({ rows: [{ ...fixtureActivityRows(NOW)[0], group: 'weird' }] }).rows;
    expect(row.group).toBe('account');
    const threads = fixtureThreads(NOW);
    const page = normaliseInbox({
      rows: [...threads, { ...threads[0], web_link: 'x' }, { ...threads[0], thread: undefined }],
      unread: 1,
      officer_guilds: [threads[0].guild],
    });
    expect(page.rows.map((row) => row.thread)).toEqual([
      'application-31',
      'application-28',
      'application-25',
    ]);
    expect(page.officer_guilds).toHaveLength(1);
  });
});

describe('the reads', () => {
  it('give every request a deadline, so a hung read ends in the error state', async () => {
    let signal: AbortSignal | null = null;
    const answer = {
      ok: true,
      data: { rows: [], unread: 0, officer_guilds: [] },
      error: null,
      request_id: 'r',
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(async (request: Request) => {
        signal = request.signal;
        return new Response(JSON.stringify(answer), { headers: { 'content-type': 'application/json' } });
      }),
    );
    try {
      await fetchInbox('http://api.test');
    } finally {
      vi.unstubAllGlobals();
    }
    expect(signal).toBeInstanceOf(AbortSignal);
    expect(signal!.aborted).toBe(false);
  });
});

describe('the next raid', () => {
  it('reads today, tomorrow, then the night date', () => {
    expect(raidDay(new Date(2026, 11, 10, 20), NOW)).toBe('today');
    expect(raidDay(new Date(2026, 11, 11, 20), NOW)).toBe('tomorrow');
    expect(raidDay(new Date(2026, 11, 16, 20), NOW)).toBe('Wed 16 Dec');
  });
  it('writes the bar and the bell lines from the summary', () => {
    const view = nextRaidView(
      fixtureUnread(NOW).next_raid,
      NOW,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
    expect(view).toMatchObject({
      zone: 'Hyjal Summit',
      stateWord: "You're In",
      signed: '17 of 20 signed',
      until: 'in 2 h',
    });
    expect(view?.when.startsWith('today ')).toBe(true);
  });
  it('is absent outside the next 7 days', () => {
    const far = { ...fixtureUnread(NOW).next_raid!, starts_at: new Date(2026, 11, 20).toISOString() };
    expect(nextRaidView(far, NOW)).toBeNull();
    expect(nextRaidView(null, NOW)).toBeNull();
  });
});

describe('the bell', () => {
  const unread = fixtureUnread(NOW);
  it('has an Officer tab for officers only, and each count is its unread rows', () => {
    const rows = parsedRows().filter((row) => !row.read);
    const counted = (group: string) => rows.filter((row) => row.group === group).length;
    expect(bellTabs(unread, true).map((t) => `${t.label} ${t.count}`)).toEqual([
      `All ${rows.length}`,
      'Raids 0',
      `Gear ${counted('gear')}`,
      'Logs 0',
      `Officer ${counted('officer')}`,
    ]);
    const member = fixtureUnread(NOW, {}, { viewer: 'member' });
    expect(bellTabs(member, false).map((t) => `${t.label} ${t.count}`)).toEqual([
      'All 2',
      'Raids 1',
      'Gear 1',
      'Logs 0',
    ]);
  });
  it('shows any other group holding unread rows, so the tabs add up to All', () => {
    const by_group = { raids: 1, gear: 0, logs: 0, ladder: 2, tiers: 0, officer: 0, account: 1 };
    const tabs = bellTabs({ ...unread, notifications: 4, by_group }, false);
    expect(tabs.map((t) => t.label)).toEqual(['All', 'Raids', 'Gear', 'Logs', 'Ladder', 'Account']);
    const [all, ...groups] = tabs;
    expect(groups.reduce((sum, tab) => sum + tab.count, 0)).toBe(all.count);
  });
  it("folds a raid's short row and its late answers into one row: the newest change and the rest counted", () => {
    const hyjal = bellItems(parsedRows(), 'all', NOW).find((item) => item.row.kind === 'raid.short')!;
    expect(hyjal.row.title).toBe('Hyjal Summit: 2 healers short');
    expect(hyjal.row.body).toBe('Healer 3 of 5, 3 not answered. 17 of 20 signed, 24 hours out.');
    expect(hyjal.change?.body).toBe("Uzi Uzi changed to Can't come (was I'm in), 2 hours before the start.");
    expect(hyjal.earlier).toBe(1);
    expect(hyjal.ids).toHaveLength(3);
  });
  it('on raid day leads with the readiness alert, then needs-you rows, then the rest, newest first', () => {
    const kinds = bellItems(parsedRows(), 'all', NOW).map((item) => item.row.kind);
    expect(kinds).toEqual([
      'raid.not_ready',
      'guild.applicant',
      'roster.pending',
      'raid.short',
      'loot.awarded',
      'sim.finished',
    ]);
    const dayBefore = new Date(NOW.getTime() - 24 * 3_600_000);
    expect(bellItems(parsedRows(), 'all', dayBefore)[0].row.kind).not.toBe('raid.not_ready');
    expect(needsYou('roster.pending')).toBe(true);
    expect(needsYou('sim.finished')).toBe(false);
  });
  it('names the first three not raid-ready with their shortfalls, the rest counted, and opens Readiness', () => {
    const notReady = parsedRows().find((row) => row.kind === 'raid.not_ready')!;
    expect(notReady.title).toBe('Hyjal Summit: 4 not raid-ready');
    expect(notReady.body).toBe(
      'Kraggor: 2 enchants missing, no food · Ironhide: no flask or elixir · Pinewhisper: 3 talent points unspent · and 1 more',
    );
    expect(notReady.segments?.filter((s) => s.style === 'name').map((s) => s.class)).toEqual([
      'warrior',
      'warrior',
      'druid',
    ]);
    expect(notReady.web_link).toBe('/guild/us/normal/censored#readiness');
  });
  it('shows the readiness alert under Raids and Officer, never a message row', () => {
    const notReady = parsedRows().find((row) => row.kind === 'raid.not_ready')!;
    expect(inTab(notReady, 'raids')).toBe(true);
    expect(inTab(notReady, 'officer')).toBe(true);
    expect(inTab(notReady, 'gear')).toBe(false);
    expect(inTab({ ...notReady, group: 'messages', kind: 'application.message' }, 'all')).toBe(false);
  });
  it("gives a member none of the officers' rows, and loot that is theirs", () => {
    const rows = fixtureActivityRows(NOW, { viewer: 'member' });
    expect(rows.map((row) => row.kind)).toEqual(['raid.roster_set', 'loot.awarded']);
    const dense = fixtureActivityRows(TOPBAR_DENSE_NOW, { world: TOPBAR_DENSE_WORLD, viewer: 'member' });
    expect(dense.find((row) => row.kind === 'loot.awarded')?.body).toBe(
      "Shard of the Scale to you, Onyxia's Lair",
    );
  });
  it('writes a time in minutes today, then yesterday, then the night date', () => {
    expect(rowTime(new Date(NOW.getTime() - 5 * 60_000).toISOString(), NOW)).toBe('5 min ago');
    expect(rowTime(new Date(2026, 11, 9, 20).toISOString(), NOW)).toBe('yesterday');
    expect(rowTime(new Date(2026, 11, 2, 20).toISOString(), NOW)).toBe('Wed 2 Dec');
    const rows = parsedRows();
    expect(newestId(rows)).toBe(Math.max(...rows.map((row) => row.id)));
    expect(newestId([])).toBeNull();
  });
});

describe('the dense world agrees with the guild page under the bar', () => {
  it("names raid 45, its start and its signed count, and the Readiness board's six", () => {
    const unread = fixtureUnread(TOPBAR_DENSE_NOW, {}, { world: TOPBAR_DENSE_WORLD });
    expect(unread.next_raid).toMatchObject({
      raid_id: 45,
      zone_name: "Onyxia's Lair",
      starts_at: '2027-01-14T02:00:00.000Z',
      signed: 29,
      size: 40,
    });
    const rows = fixtureActivityRows(TOPBAR_DENSE_NOW, { world: TOPBAR_DENSE_WORLD });
    expect(rows.find((row) => row.kind === 'raid.short')?.body).toContain('Healer 6 of 9');
    expect(rows.find((row) => row.kind === 'raid.not_ready')?.title).toBe("Onyxia's Lair: 6 not raid-ready");
  });
});

describe('messages', () => {
  it("draws an officer's applicant with spec and item level, no role word, no guild name for one guild", () => {
    const row = inboxRow(fixtureThreads(NOW)[0], 1);
    expect(row.title).toBe('Merrowyn');
    expect(row.detail).toBe('Restoration Druid 60 · 63 item level');
    expect(row.status).toEqual({ word: 'Pending', tone: 'muted' });
    expect(inboxRow(fixtureThreads(NOW)[0], 2).detail.endsWith(' · Censored')).toBe(true);
    const [thread] = fixtureThreads(NOW);
    const noSpec = { ...thread, character: { ...thread.character!, spec: null, spec_name: null } };
    expect(inboxRow(noSpec, 1).detail).toBe('Druid 60 · Healer · 63 item level');
  });
  it('prefixes the viewer’s own last message and keeps rows newest first', () => {
    const rows = inboxRows([...fixtureThreads(NOW)].reverse(), 1);
    expect(rows.map((r) => r.thread)).toEqual(['application-31', 'application-28', 'application-25']);
    expect(rows[2].preview.startsWith('You: ')).toBe(true);
    expect(rows[2].detail).toBe('Frost Mage 58');
  });
  it('draws the applicant view and an invite with the guild', () => {
    const [thread] = fixtureThreads(NOW);
    const mine = inboxRow({ ...thread, side: 'applicant' }, 0);
    expect(mine.title).toBe('Censored');
    expect(mine.detail).toBe('Your application · Restoration 60');
    expect(inboxRow({ ...thread, kind: 'invite', status: null, character: null }, 0).title).toBe(
      'Censored invited you to apply',
    );
  });
});

describe('boost', () => {
  it('says Boost when not supporting and the level when supporting', () => {
    expect(boostWord(fixtureSupport(false))).toBe('Boost');
    expect(boostWord(fixtureSupport(true))).toBe('Level II');
    expect(boostWord({ ...fixtureSupport(true), level: 0 })).toBe('Boost');
  });
  it('names the guild, level and boosts in the tip and the accessible name', () => {
    expect(boostTip('Censored', fixtureSupport(true))).toBe('Censored, level II, 6 of 10 boosts');
    expect(boostName('Censored', fixtureSupport(true))).toBe(
      'Censored, level II, 6 of 10 boosts. You support it.',
    );
    expect(boostName('Censored', fixtureSupport(false)).endsWith('. Boost')).toBe(true);
    expect(boostHeadLine(fixtureSupport(true))).toBe('Level II · 6 boosts');
  });
  it("serves data/support.json's level III perks", () => {
    expect(fixtureSupport(true).perks['3']).toEqual(SUPPORT.perks['3']);
  });
  it('lists the next level and its perks, and the track ticks', () => {
    expect(nextPerks(fixtureSupport(true))).toMatchObject({ more: 4, level: 'III' });
    expect(nextPerks({ ...fixtureSupport(true), boosts: 10, level: 3 })).toBeNull();
    expect(trackTicks().map((t) => t.label)).toEqual(['0', 'I · 3', 'II · 5', 'III · 10']);
  });
  it('keeps the hidden choice per account', () => {
    const map = new Map<string, string>();
    const store = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
    };
    writeHidden(store, 78, true);
    expect(readHidden(store, 78)).toBe(true);
    expect(readHidden(store, 79)).toBe(false);
    writeHidden(store, 78, false);
    expect(readHidden(store, 78)).toBe(false);
  });
});

describe('UnreadState', () => {
  const ALL = fixtureUnread(NOW).notifications;
  it('reads on start, again on focus, keeps the counts on a failure and announces a rise', async () => {
    const listeners = new Map<string, () => void>();
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(fixtureUnread(NOW))
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValueOnce(fixtureUnread(NOW, { notifications: ALL + 2 }));
    const state = new UnreadState({
      fetch,
      target: {
        addEventListener: (name: string, fn: () => void) => void listeners.set(name, fn),
        removeEventListener: () => undefined,
        setInterval: () => 1,
        clearInterval: () => undefined,
      } as never,
      visible: () => true,
    });
    const stop = state.start();
    await vi.waitFor(() => expect(state.summary?.notifications).toBe(ALL));
    await state.refresh();
    expect(state.summary?.notifications).toBe(ALL);
    await state.refresh();
    expect(state.announcement).toBe('2 new notifications');
    state.setNotifications(0);
    expect(state.summary?.by_group.officer).toBe(0);
    state.setMessages(0);
    expect(state.summary?.messages).toBe(0);
    expect(listeners.has('focus')).toBe(true);
    stop();
  });
});
