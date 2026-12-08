// web/src/lib/data/query.test.ts
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  QUERY_CACHE_GLOBAL,
  forgetPrivate,
  invalidate,
  query,
  sessionHinted,
  setQueryData,
  subscribe,
} from './query';

/** The next page load: the modules evaluate again and the page's in-memory cache is gone. */
function newPage(): void {
  vi.resetModules();
  delete (globalThis as Record<string, unknown>)[QUERY_CACHE_GLOBAL];
}

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (k) => void map.delete(k),
    setItem: (k, v) => void map.set(k, v),
  };
}

function hashFor(key: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

beforeEach(() => {
  vi.stubGlobal('localStorage', memoryStorage());
  document.cookie = 'fs_csrf=; Max-Age=0; path=/';
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.cookie = 'fs_csrf=; Max-Age=0; path=/';
});

describe('query()', () => {
  it('dedupes concurrent calls for the same key into one in-flight load', async () => {
    const load = vi.fn().mockResolvedValue({ n: 1 });
    const [a, b] = await Promise.all([
      query('k1', load, { scope: 'public', ttlMs: 60_000 }),
      query('k1', load, { scope: 'public', ttlMs: 60_000 }),
    ]);
    expect(load).toHaveBeenCalledTimes(1);
    expect(a).toEqual({ n: 1 });
    expect(b).toEqual({ n: 1 });
  });

  it('serves a stored answer instantly and revalidates it once in the background', async () => {
    await query('k2', () => Promise.resolve({ n: 1 }), { scope: 'public', ttlMs: 60_000 });
    newPage();
    const fresh = await import('./query'); // a new page: the entry comes from storage
    let call = 1;
    const load = vi.fn().mockImplementation(() => Promise.resolve({ n: ++call }));
    const second = await fresh.query('k2', load, { scope: 'public', ttlMs: 60_000 });
    expect(second).toEqual({ n: 1 }); // instant, from storage, before the background load settles
    await Promise.resolve().then(() => Promise.resolve());
    expect(load).toHaveBeenCalledTimes(1); // the one background revalidation ran
    await Promise.resolve();
    await fresh.query('k2', load, { scope: 'public', ttlMs: 60_000 });
    await Promise.resolve().then(() => Promise.resolve());
    expect(load).toHaveBeenCalledTimes(1); // and not again for this page
  });

  it('an entry this page loaded does not revalidate on a later read', async () => {
    const load = vi.fn().mockResolvedValue({ n: 1 });
    await query('k2b', load, { scope: 'public', ttlMs: 60_000 });
    const second = await query('k2b', load, { scope: 'public', ttlMs: 60_000 });
    expect(second).toEqual({ n: 1 });
    await Promise.resolve().then(() => Promise.resolve());
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('a revalidation answering the same data keeps the same reference and tells nobody', async () => {
    await query('k2c', () => Promise.resolve({ n: 1, list: [1, 2] }), { scope: 'public', ttlMs: 60_000 });
    newPage();
    const fresh = await import('./query');
    const before = await fresh.query('k2c', () => Promise.resolve({ n: 1, list: [1, 2] }), {
      scope: 'public',
      ttlMs: 60_000,
    });
    const seen: unknown[] = [];
    const unsubscribe = fresh.subscribe('k2c', (state) => seen.push(state.data));
    await Promise.resolve().then(() => Promise.resolve());
    await Promise.resolve();
    expect(seen).toHaveLength(1); // the synchronous replay only; the equal answer was silent
    expect(seen[0]).toBe(before);
    unsubscribe();
  });

  it('a revalidation answering different data notifies with the new value', async () => {
    await query('k2d', () => Promise.resolve({ n: 1 }), { scope: 'public', ttlMs: 60_000 });
    newPage();
    const fresh = await import('./query');
    await fresh.query('k2d', () => Promise.resolve({ n: 2 }), { scope: 'public', ttlMs: 60_000 });
    const seen: unknown[] = [];
    const unsubscribe = fresh.subscribe('k2d', (state) => seen.push(state.data));
    await Promise.resolve().then(() => Promise.resolve());
    await Promise.resolve();
    expect(seen).toEqual([{ n: 1 }, { n: 2 }]);
    unsubscribe();
  });

  it('does not show a stored entry older than its ttlMs; treats it as a first load', async () => {
    let now = 0;
    const realNow = Date.now;
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    const load = vi.fn().mockResolvedValue({ n: 1 });
    await query('k3', load, { scope: 'public', ttlMs: 1000 });
    now = 2000;
    const load2 = vi.fn().mockResolvedValue({ n: 2 });
    const result = await query('k3', load2, { scope: 'public', ttlMs: 1000 });
    expect(result).toEqual({ n: 2 });
    expect(load2).toHaveBeenCalledTimes(1);
    Date.now = realNow;
  });

  it('a failed background revalidation keeps the stale answer and does not throw', async () => {
    const load = vi.fn().mockResolvedValueOnce({ n: 1 }).mockRejectedValueOnce(new Error('offline'));
    await query('k4', load, { scope: 'public', ttlMs: 60_000 });
    const second = await query('k4', load, { scope: 'public', ttlMs: 60_000 });
    expect(second).toEqual({ n: 1 });
    await Promise.resolve().then(() => Promise.resolve());
    // no unhandled rejection, no throw: the test completing is the assertion
  });

  it('a failed first load rejects', async () => {
    const load = vi.fn().mockRejectedValue(new Error('offline'));
    await expect(query('k5', load, { scope: 'public', ttlMs: 60_000 })).rejects.toThrow('offline');
  });

  it('persists a public entry and hydrates a fresh module instance from it', async () => {
    const load = vi.fn().mockResolvedValue({ n: 7 });
    await query('k6', load, { scope: 'public', ttlMs: 60_000 });
    newPage();
    const fresh = await import('./query');
    const load2 = vi.fn().mockResolvedValue({ n: 999 });
    const result = await fresh.query('k6', load2, { scope: 'public', ttlMs: 60_000 });
    expect(result).toEqual({ n: 7 }); // hydrated from storage, no reload needed (still fresh)
    expect(load2).not.toHaveBeenCalled();
  });

  it('only reads a persisted private entry while the session cookie is present', async () => {
    document.cookie = 'fs_csrf=tok; path=/';
    const load = vi.fn().mockResolvedValue({ n: 3 });
    await query('k7', load, { scope: 'private', ttlMs: 60_000 });
    document.cookie = 'fs_csrf=; Max-Age=0; path=/';
    newPage();
    const fresh = await import('./query');
    const load2 = vi.fn().mockResolvedValue({ n: 4 });
    const result = await fresh.query('k7', load2, { scope: 'private', ttlMs: 60_000 });
    expect(result).toEqual({ n: 4 }); // cookie gone: the snapshot is not trusted, reloaded
    expect(load2).toHaveBeenCalledTimes(1);
  });

  it('drops a persisted entry on a version mismatch', async () => {
    const load = vi.fn().mockResolvedValue({ n: 1 });
    await query('k8', load, { scope: 'public', ttlMs: 60_000, version: 1 });
    newPage();
    const fresh = await import('./query');
    const load2 = vi.fn().mockResolvedValue({ n: 2 });
    const result = await fresh.query('k8', load2, { scope: 'public', ttlMs: 60_000, version: 2 });
    expect(result).toEqual({ n: 2 });
    expect(load2).toHaveBeenCalledTimes(1);
  });

  it('does not persist an entry over 256 KB', async () => {
    const big = { s: 'x'.repeat(300 * 1024) };
    await query('k9', () => Promise.resolve(big), { scope: 'public', ttlMs: 60_000 });
    expect(localStorage.getItem(`fs.q.${hashFor('k9')}`)).toBeNull();
  });

  it('evicts the oldest persisted entry once more than 64 exist', async () => {
    let now = 0;
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    for (let i = 0; i < 65; i++) {
      now = i;
      await query(`evict-${i}`, () => Promise.resolve({ i }), { scope: 'public', ttlMs: 60_000 });
    }
    const keys = Object.keys(localStorage).filter((k) => k.startsWith('fs.q.'));
    expect(keys.length).toBeLessThanOrEqual(64);
    expect(localStorage.getItem(`fs.q.${hashFor('evict-0')}`)).toBeNull(); // oldest evicted
    vi.restoreAllMocks();
  });

  it('subscribe() replays the current state synchronously, then follows updates', async () => {
    const states: string[] = [];
    const unsubscribe = subscribe('k10', (s) => states.push(s.status));
    expect(states).toEqual(['idle']);
    await query('k10', () => Promise.resolve({ n: 1 }), { scope: 'public', ttlMs: 60_000 });
    expect(states).toEqual(['idle', 'loading', 'ready']);
    unsubscribe();
  });

  it('setQueryData writes a value directly, visible to the next query() call', async () => {
    setQueryData('k11', { n: 42 });
    const load = vi.fn().mockResolvedValue({ n: 0 });
    const result = await query('k11', load, { scope: 'public', ttlMs: 60_000 });
    expect(result).toEqual({ n: 42 });
    expect(load).not.toHaveBeenCalled();
  });

  it('an inflight answer never overwrites a newer setQueryData write', async () => {
    let resolveSlow: (value: { n: number }) => void = () => {};
    const slow = new Promise<{ n: number }>((resolve) => {
      resolveSlow = resolve;
    });
    const pending = query('k-gen', () => slow, { scope: 'public', ttlMs: 60_000 });
    setQueryData('k-gen', { n: 2 });
    resolveSlow({ n: 1 });

    expect(await pending).toEqual({ n: 2 });
    let seen: { status: string; data: { n: number } | null } | null = null;
    subscribe<{ n: number }>('k-gen', (state) => {
      seen = { status: state.status, data: state.data };
    })();
    expect(seen).toEqual({ status: 'ready', data: { n: 2 } });
    const load = vi.fn().mockResolvedValue({ n: 3 });
    expect(await query('k-gen', load, { scope: 'public', ttlMs: 60_000 })).toEqual({ n: 2 });
    expect(load).not.toHaveBeenCalled();
  });

  describe('a newer setQueryData write during a load', () => {
    const options = { scope: 'public', ttlMs: 60_000 } as const;

    function deferred<T>(): { promise: Promise<T>; resolve: (v: T) => void; reject: (e: unknown) => void } {
      let resolve: (v: T) => void = () => {};
      let reject: (e: unknown) => void = () => {};
      const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    }

    function current(key: string): { status: string; error: string; stale: boolean; data: unknown } {
      let seen = { status: '', error: '', stale: false, data: null as unknown };
      subscribe<unknown>(key, (state) => {
        seen = { status: state.status, error: state.error, stale: state.stale, data: state.data };
      })();
      return seen;
    }

    function persistedData(key: string): unknown {
      const raw = localStorage.getItem(`fs.q.${hashFor(key)}`);
      return raw === null ? null : (JSON.parse(raw) as { data: unknown }).data;
    }

    it('resolves both callers that share the inflight with the newer data', async () => {
      const slow = deferred<{ n: number }>();
      const load = vi.fn(() => slow.promise);
      const first = query('k-share', load, options);
      const second = query('k-share', load, options);
      setQueryData('k-share', { n: 2 });
      slow.resolve({ n: 1 });
      expect(await Promise.all([first, second])).toEqual([{ n: 2 }, { n: 2 }]);
      expect(load).toHaveBeenCalledTimes(1);
    });

    it('a foreground failure leaves the newer data ready and resolves instead of rejecting', async () => {
      const slow = deferred<{ n: number }>();
      const pending = query('k-fail', () => slow.promise, options);
      setQueryData('k-fail', { n: 2 });
      slow.reject(new Error('boom'));
      await expect(pending).resolves.toEqual({ n: 2 });
      expect(current('k-fail')).toEqual({ status: 'ready', error: '', stale: false, data: { n: 2 } });
    });

    it('a background failure does not mark the newer data stale', async () => {
      setQueryData('k-bg-fail', { n: 1 });
      const slow = deferred<{ n: number }>();
      await query('k-bg-fail', () => slow.promise, { ...options, revalidateOnRead: true });
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
      setQueryData('k-bg-fail', { n: 2 });
      slow.reject(new Error('boom'));
      await Promise.resolve();
      await Promise.resolve();
      expect(current('k-bg-fail')).toEqual({ status: 'ready', error: '', stale: false, data: { n: 2 } });
    });

    it('still forgets private entries on a 401 from a load that lost the race', async () => {
      document.cookie = 'fs_csrf=tok; path=/';
      const slow = deferred<{ n: number }>();
      const pending = query('k-401', () => slow.promise, { scope: 'private', ttlMs: 60_000 });
      setQueryData('k-401', { n: 2 });
      slow.reject(Object.assign(new Error('unauthorized'), { status: 401 }));
      await expect(pending).resolves.toEqual({ n: 2 });
      expect(current('k-401').status).toBe('idle');
    });

    it('drops a background answer too: no notification, no overwrite, nothing persisted', async () => {
      setQueryData('k-bg', { n: 1 });
      const slow = deferred<{ n: number }>();
      const onRevalidated = vi.fn();
      await query('k-bg', () => slow.promise, { ...options, revalidateOnRead: true, onRevalidated });
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
      setQueryData('k-bg', { n: 2 });
      slow.resolve({ n: 1 });
      await Promise.resolve();
      await Promise.resolve();
      expect(onRevalidated).not.toHaveBeenCalled();
      expect(current('k-bg').data).toEqual({ n: 2 });
      expect(persistedData('k-bg')).toEqual({ n: 2 });
    });

    it('does not persist a dropped foreground answer', async () => {
      const slow = deferred<{ n: number }>();
      const pending = query('k-persist', () => slow.promise, options);
      setQueryData('k-persist', { n: 2 });
      slow.resolve({ n: 1 });
      await pending;
      expect(persistedData('k-persist')).toEqual({ n: 2 });
    });
  });

  it('invalidate(prefix) forces the next query() call to reload', async () => {
    const load = vi.fn().mockResolvedValue({ n: 1 });
    await query('list/a', load, { scope: 'public', ttlMs: 60_000 });
    invalidate('list/');
    const load2 = vi.fn().mockResolvedValue({ n: 2 });
    const result = await query('list/a', load2, { scope: 'public', ttlMs: 60_000 });
    expect(result).toEqual({ n: 2 });
    expect(load2).toHaveBeenCalledTimes(1);
  });

  it('forgetPrivate clears private entries but leaves public ones', async () => {
    document.cookie = 'fs_csrf=tok; path=/';
    await query('priv', () => Promise.resolve({ n: 1 }), { scope: 'private', ttlMs: 60_000 });
    await query('pub', () => Promise.resolve({ n: 2 }), { scope: 'public', ttlMs: 60_000 });
    forgetPrivate();
    const loadPriv = vi.fn().mockResolvedValue({ n: 3 });
    const loadPub = vi.fn().mockResolvedValue({ n: 4 });
    await query('priv', loadPriv, { scope: 'private', ttlMs: 60_000 });
    await query('pub', loadPub, { scope: 'public', ttlMs: 60_000 });
    expect(loadPriv).toHaveBeenCalledTimes(1);
    expect(loadPub).not.toHaveBeenCalled();
  });

  it('a 401 on a private load forgets every private entry', async () => {
    document.cookie = 'fs_csrf=tok; path=/';
    await query('priv-a', () => Promise.resolve({ n: 1 }), { scope: 'private', ttlMs: 60_000 });
    class Unauthorized extends Error {
      status = 401;
    }
    const load = vi.fn().mockRejectedValue(new Unauthorized('no'));
    await expect(query('priv-b', load, { scope: 'private', ttlMs: 0 })).rejects.toThrow();
    const loadAgain = vi.fn().mockResolvedValue({ n: 9 });
    await query('priv-a', loadAgain, { scope: 'private', ttlMs: 60_000 });
    expect(loadAgain).toHaveBeenCalledTimes(1); // forgotten by the 401, so this is a real load
  });
});

describe('sessionHinted', () => {
  it('is true only when fs_csrf is present', () => {
    expect(sessionHinted('fs_csrf=abc; other=1')).toBe(true);
    expect(sessionHinted('other=1')).toBe(false);
  });
});
