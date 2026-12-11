// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Me } from '../account/api';
import { PENDING_ATTRIBUTE, PENDING_FOLLOW } from './follow-hold';
import { followDefault } from './follow-selector-run';
import { BIS_SHOW_EVENT, peekPendingShow } from './show-event';

/** The account the cache holds; `fresh` is what the background revalidation answers. */
let cached: Me | null = null;
let fresh: Me | null | undefined;
vi.mock('../account/api', () => ({
  fetchMeOnce: (_base: string | undefined, onFresh?: (me: Me | null) => void) => {
    if (fresh !== undefined && onFresh !== undefined) {
      const answer = fresh;
      setTimeout(() => onFresh(answer), 0);
    }
    return Promise.resolve(cached);
  },
}));

function meWith(level: number, faction: 'alliance' | 'horde'): Me {
  return {
    user: { id: 1, battletag: null, email: null, role: 'user', anonymize: false },
    guilds: [],
    characters: [
      {
        key: 'us/pvp/marceline',
        region: 'us',
        ruleset: 'pvp',
        name: 'Marceline',
        class: 'Paladin',
        spec: 'Holy',
        level,
        faction,
      },
    ],
  };
}

function specPage(): HTMLElement {
  const root = document.createElement('div');
  root.dataset.bisSpec = 'paladin-holy';
  root.dataset.bisFaction = 'alliance';
  root.dataset.bisBand = '60';
  return root;
}

describe('followDefault', () => {
  let shows: unknown[];
  beforeEach(() => {
    shows = [];
    localStorage.setItem(
      'fs.currentCharacter',
      JSON.stringify({
        source: 'armory',
        ref: 'us/pvp/marceline',
        label: 'Marceline',
        classSlug: 'paladin',
        savedAt: '',
      }),
    );
    document.documentElement.setAttribute(PENDING_ATTRIBUTE, PENDING_FOLLOW);
  });
  afterEach(() => {
    localStorage.clear();
    cached = null;
    fresh = undefined;
    document.documentElement.removeAttribute(PENDING_ATTRIBUTE);
  });

  function listen(root: HTMLElement): void {
    root.addEventListener(BIS_SHOW_EVENT, (event) => shows.push((event as CustomEvent).detail));
  }

  it("shows the cached account's faction at the level 60 band before the island mounts, keeping the hold", async () => {
    cached = meWith(35, 'horde');
    const root = specPage();
    listen(root);
    await followDefault(root);
    expect(shows).toEqual([{ faction: 'horde', band: 60 }]);
    expect(peekPendingShow(root)).toEqual({ faction: 'horde', band: 60 });
    // The island lifts the hold once it has drawn that faction.
    expect(document.documentElement.getAttribute(PENDING_ATTRIBUTE)).toBe(PENDING_FOLLOW);
  });

  it('releases the hold at once when the character keeps the default faction, at any level', async () => {
    cached = meWith(35, 'alliance');
    await followDefault(specPage());
    expect(document.documentElement.hasAttribute(PENDING_ATTRIBUTE)).toBe(false);
  });

  it('redraws only when the revalidated account answers a different faction', async () => {
    cached = meWith(35, 'horde');
    fresh = meWith(35, 'horde');
    const root = specPage();
    listen(root);
    await followDefault(root);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(shows).toHaveLength(1);

    shows.length = 0;
    fresh = meWith(47, 'alliance');
    const other = specPage();
    listen(other);
    await followDefault(other);
    await vi.waitFor(() =>
      expect(shows).toEqual([
        { faction: 'horde', band: 60 },
        { faction: 'alliance', band: 60 },
      ]),
    );
  });
});
