// web/src/lib/guild/view-beacon.ts
// The first-party guild view beacon (plan 2026-12-06-guild-analytics-and-previews, task 1):
// POST /v1/guilds/{id}/views with { source, character } once the page has loaded, for the guild
// page ('page') and for each recruiting card the first time it scrolls into view ('card', once per
// card per page load). Nothing third-party; failures are ignored and nothing waits on it.
//
// Sent with fetch `keepalive` rather than navigator.sendBeacon: a signed-in viewer's request
// carries the session cookie, so the API's CSRF check needs the X-CSRF-Token header sendBeacon
// cannot set, and the API drops a beacon whose Referer is not one of our guild pages, so the
// request asks for the full Referer (the default policy would send the origin alone).
import { API_BASE_URL } from '../planner/config';
import { csrfToken, fetchMeOnce } from '../account/api';
import { selectedCharacter } from '../account/hero-character';
import { readCurrent } from '../current-character';

export type GuildViewSource = 'page' | 'card';

export interface ViewBeaconDeps {
  readonly fetch: typeof globalThis.fetch;
  readonly apiBase: string;
  readonly csrf: () => string;
  /** The signed-in viewer's selected character key, null signed out. */
  readonly characterKey: () => Promise<string | null>;
  /** Runs the send once the page is idle after load. */
  readonly afterLoad: (send: () => void) => void;
}

async function selectedCharacterKey(): Promise<string | null> {
  const me = await fetchMeOnce();
  if (me === null) return null;
  return selectedCharacter(readCurrent(), me)?.key ?? null;
}

function whenIdleAfterLoad(send: () => void): void {
  const idle = (): void => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(send);
    else setTimeout(send, 0);
  };
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}

const defaultDeps: ViewBeaconDeps = {
  fetch: (...args) => globalThis.fetch(...args),
  apiBase: API_BASE_URL,
  csrf: csrfToken,
  characterKey: selectedCharacterKey,
  afterLoad: whenIdleAfterLoad,
};

/** Sends one view after load; never throws and never rejects. */
export function sendGuildView(
  guildId: number,
  source: GuildViewSource,
  deps: ViewBeaconDeps = defaultDeps,
): void {
  deps.afterLoad(() => {
    void (async () => {
      try {
        const character = await deps.characterKey();
        await deps.fetch(`${deps.apiBase}/v1/guilds/${guildId}/views`, {
          method: 'POST',
          keepalive: true,
          credentials: 'include',
          referrerPolicy: 'no-referrer-when-downgrade',
          headers: { 'content-type': 'application/json', 'x-csrf-token': deps.csrf() },
          body: JSON.stringify(character === null ? { source } : { source, character }),
        });
      } catch {
        // A view that does not arrive is not counted; the page never knows.
      }
    })();
  });
}

/** The cards already counted on this page load. */
const countedCards = new Set<number>();

/** Tests only: a fresh page load. */
export function forgetCountedCards(): void {
  countedCards.clear();
}

/** Counts a card's view once per page load; false when it was already counted. */
export function countCardView(guildId: number, deps: ViewBeaconDeps = defaultDeps): boolean {
  if (countedCards.has(guildId)) return false;
  countedCards.add(guildId);
  sendGuildView(guildId, 'card', deps);
  return true;
}

/**
 * Svelte action for a recruiting card: counts it the first time half of it is on screen, then
 * stops watching. Without IntersectionObserver nothing is counted.
 */
export function cardViewBeacon(node: Element, guildId: number): { destroy: () => void } {
  if (typeof IntersectionObserver !== 'function') return { destroy: () => undefined };
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        countCardView(guildId);
        observer.disconnect();
      }
    },
    { threshold: 0.5 },
  );
  observer.observe(node);
  return { destroy: () => observer.disconnect() };
}
