// web/src/lib/topbar/copy.test.ts
// The bar's words (book spec 2026-12-08 sections 3.1 and 5): the count pill, the counted names
// and the panels' states, verbatim.
import { describe, expect, it } from 'vitest';
import { countedName, pillText, topbarCopy } from './copy';

describe('pillText', () => {
  it('shows nothing at 0, the number to 99, then 99+', () => {
    expect(pillText(0)).toBe('');
    expect(pillText(1)).toBe('1');
    expect(pillText(99)).toBe('99');
    expect(pillText(100)).toBe('99+');
  });
});

describe('countedName', () => {
  it('names the control and its unread count', () => {
    expect(countedName('Notifications and messages', 4)).toBe('Notifications and messages, 4 unread');
    expect(countedName('Notifications', 3)).toBe('Notifications, 3 unread');
    expect(countedName('Messages', 1)).toBe('Messages, 1 unread');
  });
});

describe('topbarCopy', () => {
  it('carries the spec words', () => {
    expect(topbarCopy.searchPlaceholder).toBe('Search characters and guilds');
    expect(topbarCopy.boostFailed).toBe('Boosts did not load.');
    expect(topbarCopy.notificationsFailed).toBe('Notifications did not load.');
    expect(topbarCopy.messagesFailed).toBe('Messages did not load.');
    expect(topbarCopy.nothingNew).toBe('Nothing new');
    expect(topbarCopy.noMessages).toBe('No messages');
    expect(topbarCopy.panelTabs).toBe('Notifications and messages');
    expect(topbarCopy.boostGuild('Culture')).toBe('Boost Culture');
  });
});
