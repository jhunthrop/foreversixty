// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FOLLOW_ATTRIBUTE, PENDING_FOLLOW } from './follow-hold';
import { BIS_PENDING_SCRIPT, PENDING_ATTRIBUTE, bisFollowAttributes } from './page-pending';

function run(url: string): boolean {
  window.history.replaceState(null, '', url);
  document.documentElement.removeAttribute(PENDING_ATTRIBUTE);
  new Function(BIS_PENDING_SCRIPT)();
  return document.documentElement.hasAttribute(PENDING_ATTRIBUTE);
}

describe('the BiS head script', () => {
  afterEach(() => localStorage.clear());

  it('marks a deep link with state params or the legacy hash', () => {
    expect(run('/bis/hunter/marksmanship?band=60')).toBe(true);
    expect(run('/bis/hunter/marksmanship#band-horde-40')).toBe(true);
  });

  it('leaves the default URL alone', () => {
    expect(run('/bis/hunter/marksmanship')).toBe(false);
  });

  it('marks a remembered Sources choice', () => {
    localStorage.setItem('fs.bis.sources.leveling', 'dungeon');
    expect(run('/bis/hunter/marksmanship')).toBe(true);
  });
});

describe('the BiS head script: the selected character band', () => {
  const ME_KEY = 'fs.q.me';
  const hint = {
    meStorageKey: ME_KEY,
    classSlug: 'paladin',
    band: 60,
    faction: 'alliance',
    bands: [20, 30, 40, 50, 60],
    dataHref: '/bis/paladin/holy.json',
  };
  const pointer = {
    source: 'armory',
    ref: 'us/pvp/marceline',
    label: 'Marceline',
    classSlug: 'paladin',
    savedAt: '',
  };
  const character = {
    key: 'us/pvp/marceline',
    name: 'Marceline',
    class: 'Paladin',
    level: 35,
    faction: 'horde',
  };
  const SIGNED_OUT = 'fs_csrf=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';

  function store(me: unknown, current: unknown = pointer): void {
    localStorage.setItem('fs.currentCharacter', JSON.stringify(current));
    localStorage.setItem(ME_KEY, JSON.stringify({ key: 'me', scope: 'private', v: 0, savedAt: 0, data: me }));
  }

  /** Runs the script as the spec page's tag does, its attributes in place; the pending mark's value. */
  function runOnSpecPage(url = '/bis/paladin/holy'): string | null {
    window.history.replaceState(null, '', url);
    document.documentElement.removeAttribute(PENDING_ATTRIBUTE);
    const tag = document.createElement('script');
    for (const [name, value] of Object.entries(bisFollowAttributes(hint))) tag.setAttribute(name, value);
    Object.defineProperty(document, 'currentScript', { value: tag, configurable: true });
    new Function(BIS_PENDING_SCRIPT)();
    return document.documentElement.getAttribute(PENDING_ATTRIBUTE);
  }

  beforeEach(() => {
    document.cookie = 'fs_csrf=x; path=/';
  });
  afterEach(() => {
    document.cookie = SIGNED_OUT;
    localStorage.clear();
    document.documentElement.removeAttribute(PENDING_ATTRIBUTE);
    document.documentElement.removeAttribute(FOLLOW_ATTRIBUTE);
    document.head.querySelectorAll('link[rel="preload"]').forEach((link) => link.remove());
  });

  it('holds the page and preloads its full data when the cached account puts the character at another band', () => {
    store({ characters: [character] });
    expect(runOnSpecPage()).toBe(PENDING_FOLLOW);
    expect(document.documentElement.hasAttribute(FOLLOW_ATTRIBUTE)).toBe(true);
    expect(document.head.querySelector('link[rel="preload"]')?.getAttribute('href')).toBe(
      '/bis/paladin/holy.json',
    );
  });

  it('holds for a faction alone, and finds a pasted export by its name and class', () => {
    store(
      { characters: [{ ...character, level: 60 }] },
      { ...pointer, source: 'addon', ref: 'FS1:x', label: 'Marceline · Holy Paladin' },
    );
    expect(runOnSpecPage()).toBe(PENDING_FOLLOW);
  });

  it("paints the default when the character's band and faction are the page's", () => {
    store({ characters: [{ ...character, level: 60, faction: 'alliance' }] });
    expect(runOnSpecPage()).toBeNull();
    expect(document.head.querySelector('link[rel="preload"]')).toBeNull();
  });

  it('paints the default for another class, a signed-out visit, or no cached account', () => {
    store({ characters: [{ ...character, class: 'Mage' }] });
    expect(runOnSpecPage()).toBeNull();
    store({ characters: [character] });
    document.cookie = SIGNED_OUT;
    expect(runOnSpecPage()).toBeNull();
    document.cookie = 'fs_csrf=x; path=/';
    localStorage.removeItem(ME_KEY);
    expect(runOnSpecPage()).toBeNull();
  });

  it('leaves a band in the URL to the page', () => {
    store({ characters: [character] });
    expect(runOnSpecPage('/bis/paladin/holy?band=60')).toBe('');
    expect(document.documentElement.hasAttribute(FOLLOW_ATTRIBUTE)).toBe(false);
  });

  it('keeps a remembered Sources hold for the island even when the character moves the band', () => {
    store({ characters: [character] });
    localStorage.setItem('fs.bis.sources.leveling', 'dungeon');
    expect(runOnSpecPage()).toBe('');
    expect(document.documentElement.hasAttribute(FOLLOW_ATTRIBUTE)).toBe(true);
  });
});
