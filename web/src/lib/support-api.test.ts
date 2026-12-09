// web/src/lib/support-api.test.ts
// watchGuildSupportRead: the support read as the nav card and the bar's Boost draw it.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { watchGuildSupportRead, type SupportRead } from './support-api';

const answer = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

async function reads(guildId: number, response: Response): Promise<SupportRead[]> {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => response),
  );
  const seen: SupportRead[] = [];
  watchGuildSupportRead(guildId, (read) => seen.push(read));
  await vi.waitFor(() => expect(seen.length).toBeGreaterThan(1));
  return seen;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('watchGuildSupportRead', () => {
  it('starts loading, then answers the view', async () => {
    const view = { level: 2, boosts: 6 };
    const seen = await reads(9101, answer(200, { ok: true, data: view, error: null }));
    expect(seen[0]).toEqual({ status: 'loading' });
    expect(seen[1]).toEqual({ status: 'ready', view });
  });

  it('reads a 404 as support off', async () => {
    const seen = await reads(9102, answer(404, { ok: false, data: null, error: { message: 'not found' } }));
    expect(seen[1]).toEqual({ status: 'ready', view: null });
  });

  it('reads a failure as an error', async () => {
    const seen = await reads(9103, answer(500, { ok: false, data: null, error: { message: 'boom' } }));
    expect(seen[1]).toEqual({ status: 'error' });
  });

  it('drops an answer that lands after the cleanup', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => answer(200, { ok: true, data: { level: 1 }, error: null })),
    );
    const seen: SupportRead[] = [];
    const stop = watchGuildSupportRead(9104, (read) => seen.push(read));
    stop();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(seen).toEqual([{ status: 'loading' }]);
  });
});
