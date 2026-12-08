// web/src/lib/bis/follow-selector-client.test.ts
// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CURRENT_CHARACTER_CHANGED,
  announcePageLoadedCharacter,
  announceSessionHeal,
} from '../current-character-events';
import { FOLLOW_ATTRIBUTE } from './follow-hold';
import { applyBisDefaultBand, mountBisFollow } from './follow-selector-client';

const follow = vi.fn<(root: HTMLElement) => Promise<void>>(() => Promise.resolve());
const followDefault = vi.fn<(root: HTMLElement) => Promise<void>>(() => Promise.resolve());
// The run module is the heavy half; a mock factory is only evaluated when something imports it,
// so `loaded` records whether the page's own listener pulled it in.
let loaded = false;
vi.mock('./follow-selector-run', () => {
  loaded = true;
  return {
    follow: (root: HTMLElement) => follow(root),
    followDefault: (root: HTMLElement) => followDefault(root),
  };
});

describe('mountBisFollow', () => {
  let stop: (() => void) | undefined;
  afterEach(() => {
    stop?.();
    follow.mockClear();
  });

  it('loads nothing until the pointer changes, so the page pays no fetch for it at load', () => {
    stop = mountBisFollow(document.createElement('div'));
    expect(loaded).toBe(false);
  });

  it('ignores the change the page itself announced after loading a character', async () => {
    stop = mountBisFollow(document.createElement('div'));
    announcePageLoadedCharacter();
    await Promise.resolve();
    expect(follow).not.toHaveBeenCalled();
  });

  it('follows a pointer change by loading the run module and calling it with the page root', async () => {
    const root = document.createElement('div');
    stop = mountBisFollow(root);
    window.dispatchEvent(new Event(CURRENT_CHARACTER_CHANGED));
    await vi.waitFor(() => expect(follow).toHaveBeenCalledWith(root));
    expect(loaded).toBe(true);
  });

  it("follows the session's pointer heal: a fresh session lands on the main", async () => {
    const root = document.createElement('div');
    stop = mountBisFollow(root);
    announceSessionHeal();
    await vi.waitFor(() => expect(follow).toHaveBeenCalledWith(root));
  });
});

describe('applyBisDefaultBand', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('leaves ?band=60 to the page and never looks up the character', () => {
    window.history.replaceState(null, '', '/bis/hunter/beast-mastery?band=60');
    const getItem = vi.spyOn(Storage.prototype, 'getItem');
    applyBisDefaultBand(document.createElement('div'));
    expect(window.location.hash).toBe('');
    expect(getItem).not.toHaveBeenCalled();
    getItem.mockRestore();
  });

  it('leaves a band already in the URL alone', () => {
    window.history.replaceState(null, '', '/bis/hunter/beast-mastery?band=60#band-alliance-30');
    applyBisDefaultBand(document.createElement('div'));
    expect(window.location.hash).toBe('#band-alliance-30');
  });

  it('leaves a folded band hash (#levels-40-49) to the page and never looks up the character', () => {
    window.history.replaceState(null, '', '/bis/hunter/beast-mastery#levels-40-49');
    const getItem = vi.spyOn(Storage.prototype, 'getItem');
    applyBisDefaultBand(document.createElement('div'));
    expect(getItem).not.toHaveBeenCalled();
    getItem.mockRestore();
  });

  it("reads the character at once, before the load event, when the head script's hint fired", async () => {
    window.history.replaceState(null, '', '/bis/paladin/holy');
    localStorage.setItem('fs.currentCharacter', '{}');
    document.documentElement.setAttribute(FOLLOW_ATTRIBUTE, '');
    const root = document.createElement('div');
    const idle = vi.fn();
    vi.stubGlobal('requestIdleCallback', idle);
    applyBisDefaultBand(root);
    await vi.waitFor(() => expect(followDefault).toHaveBeenCalledWith(root));
    expect(idle).not.toHaveBeenCalled();
    document.documentElement.removeAttribute(FOLLOW_ATTRIBUTE);
    localStorage.clear();
    vi.unstubAllGlobals();
  });
});
