// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FOLLOW_ATTRIBUTE, PENDING_FOLLOW } from './follow-hold';
import {
  BIS_CONTROLS_TESTID,
  BIS_PENDING_SCRIPT,
  PENDING_ATTRIBUTE,
  bisFollowAttributes,
  type BisFollowHint,
} from './page-pending';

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

  it('leaves the default URL alone, and an old leveling band hash with it', () => {
    expect(run('/bis/hunter/marksmanship')).toBe(false);
    expect(run('/bis/hunter/marksmanship#levels-40-49')).toBe(false);
  });

  it('marks a remembered Sources choice', () => {
    localStorage.setItem('fs.bis.sources.leveling', 'dungeon');
    expect(run('/bis/hunter/marksmanship')).toBe(true);
  });
});

describe('the BiS head script: the selected character band', () => {
  const ME_KEY = 'fs.q.me';
  /** The level 60 bar at each faction; `hordeProfile` false for a faction that publishes one preset. */
  function hintWith(hordeProfile = true): BisFollowHint {
    return {
      meStorageKey: ME_KEY,
      classSlug: 'paladin',
      band: 60,
      faction: 'alliance',
      states: {
        'alliance-60': { summary: '60 · Alliance', profile: true },
        'horde-60': { summary: '60 · Horde', profile: hordeProfile },
      },
      dataHref: '/bis/paladin/holy.json',
    };
  }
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
  function runOnSpecPage(url = '/bis/paladin/holy', hint: BisFollowHint = hintWith()): string | null {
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
    document.head.querySelectorAll('link[rel="preload"], style').forEach((node) => node.remove());
    document.body.innerHTML = '';
  });

  /** The server-rendered bar at the default (60, Alliance): the Faction and Profile groups. */
  function renderDefaultBar(): void {
    const items = (param: string, values: readonly string[], on: string): string =>
      `<div class="ui-cbar-group"><div class="ui-seg" data-param="${param}">${values
        .map(
          (value) =>
            `<a class="ui-seg-item" data-value="${value}" aria-checked="${value === on}">${value}</a>`,
        )
        .join('')}</div></div>`;
    document.body.innerHTML = `<div data-testid="${BIS_CONTROLS_TESTID}"><button class="ui-cbar-toggle"><span>60 · Alliance · Raid ready</span></button>${items('faction', ['alliance', 'horde'], 'alliance')}${items('preset', ['raid', 'bare'], 'raid')}</div>`;
  }

  function item(param: string, value: string): CSSStyleDeclaration {
    return getComputedStyle(document.querySelector(`[data-param="${param}"] [data-value="${value}"]`)!);
  }

  it("paints the bar at the character's faction from the first frame, before the island", () => {
    store({ characters: [character] });
    renderDefaultBar();
    runOnSpecPage();
    expect(item('faction', 'horde').boxShadow).toBe('var(--seg-on-mark)');
    expect(item('faction', 'horde').color).toBe('var(--seg-on)');
    expect(item('faction', 'alliance').boxShadow).toBe('none');
    // The phone line (jsdom computes no pseudo-element, so the rule itself).
    expect(document.head.querySelector('style')?.textContent).toContain(
      '::before{font-size:var(--cbar-toggle-size);content:"60 · Horde"}',
    );
    // Horde publishes the Profile group too, so it stays.
    expect(
      getComputedStyle(document.querySelector('[data-param="preset"]')!.parentElement!).display,
    ).not.toBe('none');
    // The style lives while the page is pending; once the island draws, its own marks are the truth.
    document.documentElement.removeAttribute(PENDING_ATTRIBUTE);
    expect(item('faction', 'alliance').boxShadow).not.toBe('none');
  });

  it('drops the Profile group when the character’s faction publishes one preset', () => {
    store({ characters: [character] });
    renderDefaultBar();
    runOnSpecPage(undefined, hintWith(false));
    expect(getComputedStyle(document.querySelector('[data-param="preset"]')!.parentElement!).display).toBe(
      'none',
    );
  });

  it('adds no bar style when the page paints its own default', () => {
    store({ characters: [{ ...character, level: 60, faction: 'alliance' }] });
    renderDefaultBar();
    runOnSpecPage();
    expect(document.head.querySelector('style')).toBeNull();
  });

  it('holds the page and preloads its full data when the cached account puts the character at another faction', () => {
    store({ characters: [character] });
    expect(runOnSpecPage()).toBe(PENDING_FOLLOW);
    expect(document.documentElement.hasAttribute(FOLLOW_ATTRIBUTE)).toBe(true);
    expect(document.head.querySelector('link[rel="preload"]')?.getAttribute('href')).toBe(
      '/bis/paladin/holy.json',
    );
  });

  it('finds a pasted export by its name and class', () => {
    store(
      { characters: [{ ...character, level: 60 }] },
      { ...pointer, source: 'addon', ref: 'FS1:x', label: 'Marceline · Holy Paladin' },
    );
    expect(runOnSpecPage()).toBe(PENDING_FOLLOW);
  });

  it("paints the default when the character's faction is the page's, at any level (raid first)", () => {
    store({ characters: [{ ...character, level: 60, faction: 'alliance' }] });
    expect(runOnSpecPage()).toBeNull();
    expect(document.head.querySelector('link[rel="preload"]')).toBeNull();
    store({ characters: [{ ...character, level: 35, faction: 'alliance' }] });
    expect(runOnSpecPage()).toBeNull();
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

  it('keeps a remembered Sources hold for the island even when the character moves the faction', () => {
    store({ characters: [character] });
    localStorage.setItem('fs.bis.sources.leveling', 'dungeon');
    expect(runOnSpecPage()).toBe('');
    expect(document.documentElement.hasAttribute(FOLLOW_ATTRIBUTE)).toBe(true);
  });
});
