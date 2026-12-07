import { describe, expect, it } from 'vitest';
import { discordBlock } from '../../test-support/notifications-api';
import type { DiscordNotifications, Me } from './api';
import {
  blockState,
  connectAvailable,
  connectUrl,
  discordReturnFlag,
  openInDiscordUrl,
  removeQuestionFor,
  sourceOf,
  failureWarning,
  looksLikeWebhookURL,
  stateTagFor,
  webhookInputError,
} from './notifications';

function me(discord?: DiscordNotifications | null): Me {
  return {
    user: { id: 1, battletag: null, email: null, role: 'user', anonymize: false },
    characters: [],
    guilds: [],
    ...(discord === undefined ? {} : { notifications: { discord } }),
  };
}

describe('blockState', () => {
  it('is off when /v1/me has no notifications key: the deployment has the feature off', () => {
    expect(blockState(me()).state).toBe('off');
  });

  it('is empty when /v1/me carries the key with no webhook, for every account', () => {
    expect(blockState(me(null)).state).toBe('empty');
  });

  it('is saved for a working webhook and carries it', () => {
    const discord = discordBlock();
    expect(blockState(me(discord))).toEqual({ state: 'saved', discord });
  });

  it('is disabled for a switched-off webhook', () => {
    expect(blockState(me(discordBlock({ disabled_reason: 'failed five times' }))).state).toBe('disabled');
  });
});

describe('failureWarning', () => {
  it('is null with no failures and at five (the notice takes over)', () => {
    expect(failureWarning(discordBlock({ failures: 0 }))).toBeNull();
    expect(failureWarning(discordBlock({ failures: 5 }))).toBeNull();
  });

  it('uses the spec sentences', () => {
    expect(failureWarning(discordBlock({ failures: 3, last_error: 'Missing Permissions' }))).toEqual({
      failures: 'The last 3 posts failed. At 5 in a row it switches off. Send a test message to check.',
      lastError: 'Last error from Discord: Missing Permissions.',
    });
    expect(failureWarning(discordBlock({ failures: 1, last_error: 'Unknown Webhook' }))).toEqual({
      failures: 'The last post failed. At 5 in a row it switches off. Send a test message to check.',
      lastError: 'Last error from Discord: Unknown Webhook.',
    });
  });

  it('omits the error clause when there is none', () => {
    expect(failureWarning(discordBlock({ failures: 2, last_error: null }))).toEqual({
      failures: 'The last 2 posts failed. At 5 in a row it switches off. Send a test message to check.',
      lastError: null,
    });
  });
});

describe('looksLikeWebhookURL', () => {
  const ok = 'https://discord.com/api/webhooks/123456789/abc-DEF_ghi';

  it.each([
    ok,
    `  ${ok}  `,
    'https://discordapp.com/api/webhooks/1/tok',
    'https://discord.com/api/v10/webhooks/1/tok',
    'https://discord.com/api/v6/webhooks/1/tok',
  ])('accepts %s', (input) => {
    expect(looksLikeWebhookURL(input)).toBe(true);
  });

  it.each([
    '',
    'not a url',
    'http://discord.com/api/webhooks/1/tok',
    'https://ptb.discord.com/api/webhooks/1/tok',
    'https://canary.discord.com/api/webhooks/1/tok',
    'https://discord.com.evil.test/api/webhooks/1/tok',
    'https://evil.test/api/webhooks/1/tok',
    'https://user:pw@discord.com/api/webhooks/1/tok',
    'https://discord.com:8443/api/webhooks/1/tok',
    'https://discord.com/api/v5/webhooks/1/tok',
    'https://discord.com/api/v11/webhooks/1/tok',
    'https://discord.com/api/webhooks/abc/tok',
    'https://discord.com/api/webhooks/1',
    'https://discord.com/api/webhooks/1/tok/extra',
    `${ok}?wait=true#x`,
    `${ok}?wait=true`,
    `${ok}#x`,
    `${ok}?`,
    `${ok}#`,
  ])('rejects %s', (input) => {
    expect(looksLikeWebhookURL(input)).toBe(false);
  });
});

describe('webhookInputError', () => {
  it('asks for a paste when empty or blank', () => {
    expect(webhookInputError('')).toBe('Paste a Discord webhook URL.');
    expect(webhookInputError('   ')).toBe('Paste a Discord webhook URL.');
  });

  it('gives the one message for any bad value and never echoes it', () => {
    const secret = 'https://evil.test/api/webhooks/1/SECRETTOKEN';
    const message = webhookInputError(secret);
    expect(message).toBe(
      'That is not a Discord webhook URL. It starts with https://discord.com/api/webhooks/.',
    );
    expect(message).not.toContain('SECRETTOKEN');
  });

  it('is null for a good value', () => {
    expect(webhookInputError('https://discord.com/api/webhooks/1/tok')).toBeNull();
  });
});

describe('connectAvailable', () => {
  it('reads the flag; a missing key or no notifications reads false', () => {
    const withFlag = (connect: boolean | undefined): Me => ({
      ...me(null),
      notifications: { ...(connect === undefined ? {} : { connect }), discord: null },
    });
    expect(connectAvailable(withFlag(true))).toBe(true);
    expect(connectAvailable(withFlag(false))).toBe(false);
    expect(connectAvailable(withFlag(undefined))).toBe(false);
    expect(connectAvailable(me())).toBe(false);
  });
});

describe('discordReturnFlag', () => {
  it.each([
    ['?discord=connected', 'connected'],
    ['?discord=denied', 'denied'],
    ['?discord=failed', 'failed'],
    ['?a=1&discord=failed', 'failed'],
    ['?discord=other', null],
    ['?discord=', null],
    ['?discord=Connected', null],
    ['?refreshed=1', null],
    ['', null],
  ])('%s -> %s', (search, expected) => {
    expect(discordReturnFlag(search)).toBe(expected);
  });
});

describe('connected destination helpers', () => {
  it('treats a missing source as pasted', () => {
    const { source: _source, ...older } = discordBlock();
    expect(sourceOf(older)).toBe('pasted');
    expect(sourceOf(discordBlock({ source: 'connected' }))).toBe('connected');
  });

  it('asks the remove question that matches the source', () => {
    expect(removeQuestionFor(discordBlock())).toContain('It stays in Discord');
    expect(removeQuestionFor(discordBlock({ source: 'connected' }))).toContain(
      'delete its webhook from Discord',
    );
  });

  it('builds the Open in Discord link from numeric ids only', () => {
    const known = discordBlock({ channel_id: '222', guild_id: '111' });
    expect(openInDiscordUrl(known)).toBe('https://discord.com/channels/111/222');
    expect(openInDiscordUrl(discordBlock({ guild_id: null }))).toBeNull();
    expect(openInDiscordUrl({ guild_id: '111', channel_id: '' })).toBeNull();
    expect(openInDiscordUrl(discordBlock({ guild_id: '1/../x' }))).toBeNull();
  });
});

describe('connectUrl', () => {
  it('points at the API origin, never a path on the website host', () => {
    expect(connectUrl('https://api.example.test')).toBe(
      'https://api.example.test/v1/notifications/discord/connect',
    );
  });

  it('defaults to the configured API base', () => {
    expect(connectUrl()).toMatch(/^https?:\/\/.+\/v1\/notifications\/discord\/connect$/);
  });
});

describe('stateTagFor', () => {
  const NBSP = '\u00A0';

  it('is none when nothing is saved', () => {
    expect(stateTagFor(me(null))).toBeNull();
    expect(stateTagFor(me(null))).toBeNull();
    expect(stateTagFor(me())).toBeNull();
  });

  it('on with its event count is a success tag with a dot', () => {
    expect(stateTagFor(me(discordBlock()))).toEqual({
      text: `On${NBSP}·${NBSP}2${NBSP}events`,
      tone: 'success',
      dot: true,
    });
  });

  it('saved with no event chosen is a quiet muted tag', () => {
    const none = discordBlock({
      events: { sim_finished: false, upload_parsed: false, upload_private: false },
    });
    expect(stateTagFor(me(none))).toMatchObject({ tone: 'muted', dot: false });
  });

  it('switched off is a danger tag in the needs-attention words', () => {
    const off = discordBlock({ disabled_reason: 'failed five times' });
    expect(stateTagFor(me(off))).toEqual({
      text: `Off${NBSP}· needs attention`,
      tone: 'danger',
      dot: false,
    });
  });
});
