// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import type { CurrentCharacter } from '../current-character';
import { HOLD_ATTRIBUTE, SIM_HOLD_SCRIPT, holdName, holdScriptAttributes, holdsForPointer } from './hold';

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
  document.body.innerHTML = '<div data-testid="sim-hold"><h1></h1></div>';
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
    ['?source=build&ref=42', ARMORY, false],
    // A source with no ref loads nothing of its own: the pointer still restores.
    ['?source=build', ARMORY, true],
    ['?source=armory&ref=us/pvp/other&mode=compare', ARMORY, false],
    ['?run=1', ARMORY, true],
  ])('the shell script and the island agree for %s', (search, pointer, holds) => {
    expect(holdsForPointer(search, pointer)).toBe(holds);
    expect(runShell(search, pointer)).toBe(holds);
  });

  it("titles the hold with the pointer's name, or its class for an export that names nobody", () => {
    runShell('', ARMORY);
    expect(document.querySelector('h1')?.textContent).toBe(holdName(ARMORY));
    expect(holdName(ARMORY)).toBe('Marceline Lightgrave');
    runShell('', PASTED);
    expect(document.querySelector('h1')?.textContent).toBe(holdName(PASTED));
    expect(holdName(PASTED)).toBe('Paladin');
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
