// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import type { CurrentCharacter } from '../current-character';
import {
  HOLD_ATTRIBUTE,
  HOLD_DOLL_TESTID,
  HOLD_SPEC_TOKEN,
  SHELL_HOLD_CLASS,
  SIM_HOLD_SCRIPT,
  holdScriptAttributes,
  holdsForPointer,
  readShellHold,
} from './hold';

const ARMORY: CurrentCharacter = {
  source: 'armory',
  ref: 'us/pvp/marceline-lightgrave',
  label: 'Marceline Lightgrave · Holy Paladin',
  classSlug: 'paladin',
  savedAt: '',
};
const PASTED: CurrentCharacter = {
  source: 'code',
  ref: 'FS1:x',
  label: 'Paladin',
  classSlug: 'paladin',
  savedAt: '',
};

/** Runs the shell's head script over a /sim URL and a stored pointer; whether it held. */
function runShell(search: string, pointer: CurrentCharacter | null): boolean {
  window.history.replaceState(null, '', `/sim${search}`);
  document.documentElement.removeAttribute(HOLD_ATTRIBUTE);
  document.body.innerHTML = `<div id="sim"><div class="${SHELL_HOLD_CLASS}"><div data-testid="sim-hold"><h1></h1><div data-testid="${HOLD_DOLL_TESTID}"><h2></h2><div role="heading"></div></div><span data-testid="sim-error">${HOLD_SPEC_TOKEN} is not simulated yet.</span></div></div></div>`;
  if (pointer === null) localStorage.removeItem('fs.currentCharacter');
  else localStorage.setItem('fs.currentCharacter', JSON.stringify(pointer));
  const tag = document.createElement('script');
  for (const [name, value] of Object.entries(holdScriptAttributes('https://api.test', '1.60.1.71309')))
    tag.setAttribute(name, value);
  Object.defineProperty(document, 'currentScript', { value: tag, configurable: true });
  new Function(SIM_HOLD_SCRIPT)();
  return document.documentElement.hasAttribute(HOLD_ATTRIBUTE);
}

describe('the /sim hold', () => {
  afterEach(() => {
    localStorage.clear();
    document.head.querySelectorAll('link[rel="preload"]').forEach((link) => link.remove());
  });

  it.each([
    ['', ARMORY, true],
    ['', PASTED, true],
    ['', null, false],
    ['?code=FS1:abc', ARMORY, false],
    ['?req=xyz', ARMORY, false],
    ['?source=fight&ref=abc:1', ARMORY, false],
    // A shared-build link is no source any more (raid first): the pointer restores.
    ['?source=build&ref=42', ARMORY, true],
    // A source with no ref loads nothing of its own: the pointer still restores.
    ['?source=fight', ARMORY, true],
    ['?source=armory&ref=us/pvp/other&mode=compare', ARMORY, false],
    ['?run=1', ARMORY, true],
  ])('the shell script and the island agree for %s', (search, pointer, holds) => {
    expect(holdsForPointer(search, pointer)).toBe(holds);
    expect(runShell(search, pointer)).toBe(holds);
  });

  it("titles the hold with the pointer's name and its gear frame with the spec, else the class", () => {
    const titles = (): (string | null | undefined)[] =>
      ['h1', 'h2', '[role="heading"]'].map((selector) => document.querySelector(selector)?.textContent);
    runShell('', ARMORY);
    expect(titles()).toEqual(['Marceline Lightgrave', 'Holy Paladin', 'Holy Paladin']);
    runShell('', PASTED);
    expect(titles()).toEqual(['Paladin', 'Paladin', 'Paladin']);
  });

  it("holds the answer the pointer's spec gets before a run", () => {
    runShell('', ARMORY);
    expect(document.documentElement.getAttribute(HOLD_ATTRIBUTE)).toBe('unsimulated');
    expect(document.querySelector('[data-testid="sim-error"]')?.textContent).toBe(
      'Holy Paladin is not simulated yet.',
    );
    runShell('', { ...ARMORY, label: 'Marceline Lightgrave · Retribution Paladin' });
    expect(document.documentElement.getAttribute(HOLD_ATTRIBUTE)).toBe('');
  });

  it('hands the island the shell hold as filled, so it draws the same markup once', () => {
    runShell('', ARMORY);
    const html = readShellHold(document.getElementById('sim')!);
    expect(html).toContain('Marceline Lightgrave');
    expect(html).toContain('data-testid="sim-hold"');
    runShell('', null);
    expect(readShellHold(document.getElementById('sim')!)).toBe('');
  });

  it("starts an armory character's sim-input and item file before the island loads", () => {
    runShell('', ARMORY);
    const links = [...document.head.querySelectorAll<HTMLLinkElement>('link[rel="preload"]')];
    expect(links.map((link) => [link.getAttribute('href'), link.crossOrigin])).toEqual([
      ['https://api.test/v1/characters/us/pvp/marceline-lightgrave/sim-input', 'use-credentials'],
      ['/data/1.60.1.71309/items/paladin.json', 'anonymous'],
    ]);
  });

  it('preloads nothing for a pasted export, which has no stored character to fetch', () => {
    runShell('', PASTED);
    expect(document.head.querySelector('link[rel="preload"]')).toBeNull();
  });
});
