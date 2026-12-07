import { beforeEach, describe, expect, it, vi } from 'vitest';
import { countCardView, forgetCountedCards, sendGuildView, type ViewBeaconDeps } from './view-beacon';

function deps(character: string | null = null): ViewBeaconDeps & { fetch: ReturnType<typeof vi.fn> } {
  return {
    fetch: vi.fn().mockResolvedValue(new Response(null, { status: 204 })),
    apiBase: 'https://api.test',
    csrf: () => 'tok',
    characterKey: () => Promise.resolve(character),
    afterLoad: (send) => send(),
  };
}

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('view beacon', () => {
  beforeEach(() => forgetCountedCards());

  it('posts the source and the selected character with keepalive and the full referer', async () => {
    const d = deps('us/normal/ana');
    sendGuildView(7, 'page', d);
    await settle();
    expect(d.fetch).toHaveBeenCalledTimes(1);
    const [url, init] = d.fetch.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.test/v1/guilds/7/views');
    expect(init.keepalive).toBe(true);
    expect(init.referrerPolicy).toBe('no-referrer-when-downgrade');
    expect(JSON.parse(init.body as string)).toEqual({ source: 'page', character: 'us/normal/ana' });
    expect((init.headers as Record<string, string>)['x-csrf-token']).toBe('tok');
  });

  it('sends no character signed out', async () => {
    const d = deps(null);
    sendGuildView(7, 'card', d);
    await settle();
    const [, init] = d.fetch.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({ source: 'card' });
  });

  it('fires once per card per page load', async () => {
    const d = deps();
    expect(countCardView(3, d)).toBe(true);
    expect(countCardView(3, d)).toBe(false);
    expect(countCardView(4, d)).toBe(true);
    await settle();
    expect(d.fetch).toHaveBeenCalledTimes(2);
  });

  it('swallows a failed send', async () => {
    const d = deps();
    d.fetch.mockRejectedValue(new TypeError('offline'));
    expect(() => sendGuildView(1, 'page', d)).not.toThrow();
    await settle();
  });

  it('waits for the page to load before sending', () => {
    const d = deps();
    const queued: (() => void)[] = [];
    sendGuildView(1, 'page', { ...d, afterLoad: (send) => queued.push(send) });
    expect(d.fetch).not.toHaveBeenCalled();
    expect(queued).toHaveLength(1);
  });
});
