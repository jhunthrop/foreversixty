// web/src/lib/character-answer/answer-mount.test.ts
// @vitest-environment jsdom
// Paints the answer into ui/CharacterAnswer's own markup (read from the file, so a renamed field
// fails this test) and marks the header character's spec row.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CharacterAnswer as Answer, AnswerCharacter } from './answer';
import { markSpecRows, paintCharacterAnswer } from './answer-mount';

/** ui/CharacterAnswer's markup with its props filled in: this environment compiles Svelte for the
 *  client, which svelte/server cannot render (pages-primitives.test.ts pins the server render);
 *  vitest runs from web/. */
const markup = readFileSync(path.resolve('src/components/ui/CharacterAnswer.svelte'), 'utf8')
  .split('</script>')[1]!
  .split('<style>')[0]!
  .replace('{id}', 'id="nf-answer"')
  .replace('{label}', 'Your character')
  .replace('data-crest={crest}', 'data-crest="end"')
  .replace(/data-figure=\{[^}]*\}/, '')
  .replace(/\{#if figure\}[\s\S]*?\{\/if\}/g, '')
  .replace('data-testid={testid}', 'data-testid="nf-answer"')
  .replace(/data-testid=\{sub\('([a-z]+)'\)\}/g, 'data-testid="nf-answer-$1"')
  .replace('class={LINK}', '');

const BOW: AnswerCharacter = {
  name: 'Bow',
  classSlug: 'hunter',
  specSlug: 'survival',
  className: 'Hunter',
  specName: 'Survival',
  level: 34,
  faction: 'alliance',
  levelLine: 'Level 34',
  identity: 'Dwarf Survival Hunter',
};

function mountMarkup(): HTMLElement {
  document.body.innerHTML = markup;
  return document.getElementById('nf-answer')!;
}

const field = (root: HTMLElement, name: string): HTMLElement =>
  root.querySelector<HTMLElement>(`[data-field="${name}"]`)!;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('paintCharacterAnswer', () => {
  it('paints markup with every expression filled', () => {
    expect(markup).not.toMatch(/[{}]/);
  });

  it('paints a ready answer: crest, name in the class colour, the detail line and links', () => {
    const root = mountMarkup();
    const answer: Answer = {
      state: 'ready',
      character: BOW,
      links: [
        { label: 'Your best in slot ›', href: '/bis/hunter/survival' },
        { label: 'Your character ›', href: '/character/us/normal/bow' },
      ],
    };
    paintCharacterAnswer(root, answer, () => undefined);
    expect(root.dataset.state).toBe('ready');
    expect(root.hidden).toBe(false);
    expect(root.querySelector<HTMLElement>('[data-answer-skeleton]')!.hidden).toBe(true);
    expect(root.querySelector<HTMLElement>('[data-answer-body]')!.hidden).toBe(false);
    expect((field(root, 'crest') as HTMLImageElement).getAttribute('src')).toBe(
      '/icons/hd/crests/hunter.webp',
    );
    expect(field(root, 'name').textContent).toBe('Bow');
    expect(field(root, 'name').style.color).toContain('--color-class-hunter');
    expect(field(root, 'detail').textContent).toBe('34 Dwarf Survival');
    const links = [...field(root, 'links').querySelectorAll('a')];
    expect(links.map((link) => [link.textContent, link.getAttribute('href'), link.dataset.testid])).toEqual([
      ['Your best in slot ›', '/bis/hunter/survival', 'character-answer-link-0'],
      ['Your character ›', '/character/us/normal/bow', 'character-answer-link-1'],
    ]);
    expect(field(root, 'message').hidden).toBe(true);
    expect(field(root, 'action').hidden).toBe(true);
  });

  it('replaces the links on a repaint', () => {
    const root = mountMarkup();
    const links = [{ label: 'Your best in slot ›', href: '/bis/hunter/survival' }];
    paintCharacterAnswer(
      root,
      { state: 'ready', character: BOW, links: [...links, ...links] },
      () => undefined,
    );
    paintCharacterAnswer(root, { state: 'ready', character: BOW, links }, () => undefined);
    expect(field(root, 'links').querySelectorAll('a')).toHaveLength(1);
  });

  it('paints no character: the message and the setup link, no who', () => {
    const root = mountMarkup();
    paintCharacterAnswer(
      root,
      {
        state: 'none',
        message: 'No character on this account yet.',
        link: { label: 'Get set up', href: '/setup' },
      },
      () => undefined,
    );
    expect(field(root, 'who').hidden).toBe(true);
    expect(field(root, 'message').textContent).toBe('No character on this account yet.');
    expect(field(root, 'links').querySelector('a')?.getAttribute('href')).toBe('/setup');
    expect(field(root, 'links').querySelector('a')?.textContent).toBe('Get set up ›');
    expect(field(root, 'action').hidden).toBe(true);
  });

  it('paints an error as an alert whose action retries', () => {
    const root = mountMarkup();
    const retry = vi.fn();
    paintCharacterAnswer(
      root,
      { state: 'error', message: 'We could not load your character.', retry: 'Try again' },
      retry,
    );
    expect(field(root, 'message').getAttribute('role')).toBe('alert');
    expect(field(root, 'action').hidden).toBe(false);
    expect(field(root, 'action').textContent).toBe('Try again');
    field(root, 'action').click();
    expect(retry).toHaveBeenCalledOnce();
  });

  it('paints an unknown spec with the selector action, and drops the alert role', () => {
    const root = mountMarkup();
    paintCharacterAnswer(root, { state: 'error', message: 'x', retry: 'Try again' }, () => undefined);
    paintCharacterAnswer(
      root,
      { state: 'unknown', message: "Bow's spec is not known yet.", linkLabel: 'Choose a character' },
      () => undefined,
    );
    expect(field(root, 'message').hasAttribute('role')).toBe(false);
    expect(field(root, 'action').textContent).toBe('Choose a character ›');
    expect(field(root, 'links').hidden).toBe(true);
  });

  it('hides the whole answer when hidden', () => {
    const root = mountMarkup();
    paintCharacterAnswer(root, { state: 'hidden' }, () => undefined);
    expect(root.hidden).toBe(true);
    expect(root.dataset.state).toBe('hidden');
  });

  it('throws on markup missing a field, naming it', () => {
    const root = document.createElement('div');
    expect(() => paintCharacterAnswer(root, { state: 'hidden' }, () => undefined)).toThrow(
      '[data-field="who"]',
    );
  });
});

describe('markSpecRows', () => {
  function rows(): HTMLElement {
    const scope = document.createElement('div');
    scope.innerHTML = ['hunter/survival', 'hunter/marksmanship']
      .map((key) => `<a data-testid="bis-spec-row-${key}"><span data-your-spec hidden>Your spec</span></a>`)
      .join('');
    return scope;
  }
  const row = (scope: HTMLElement, key: string): HTMLElement =>
    scope.querySelector<HTMLElement>(`[data-testid="bis-spec-row-${key}"]`)!;

  it('marks the character’s spec row current with its tag shown, and no other', () => {
    const scope = rows();
    markSpecRows(scope, 'hunter/survival', 'bis-spec-row-');
    expect(row(scope, 'hunter/survival').getAttribute('aria-current')).toBe('true');
    expect(row(scope, 'hunter/survival').querySelector<HTMLElement>('[data-your-spec]')!.hidden).toBe(false);
    expect(row(scope, 'hunter/marksmanship').hasAttribute('aria-current')).toBe(false);
    expect(row(scope, 'hunter/marksmanship').querySelector<HTMLElement>('[data-your-spec]')!.hidden).toBe(
      true,
    );
  });

  it('unmarks every row when the answer names nobody', () => {
    const scope = rows();
    markSpecRows(scope, 'hunter/survival', 'bis-spec-row-');
    markSpecRows(scope, undefined, 'bis-spec-row-');
    expect(scope.querySelectorAll('[aria-current]')).toHaveLength(0);
    expect([...scope.querySelectorAll<HTMLElement>('[data-your-spec]')].every((tag) => tag.hidden)).toBe(
      true,
    );
  });
});
