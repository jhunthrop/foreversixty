// web/src/lib/not-found/suggest.test.ts
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { editDistance, knownPages, suggestPage, SUGGEST_SCRIPT } from './suggest';

const PAGES = knownPages(
  [{ slug: 'hunter', name: 'Hunter' }],
  [{ classSlug: 'hunter', className: 'Hunter', specSlug: 'beast-mastery', specName: 'Beast Mastery' }],
);

describe('Did you mean', () => {
  it("knows the footer's pages and each BiS class and spec page, and no guide", () => {
    expect(PAGES).toEqual(
      expect.arrayContaining([
        ['/changelog', 'Changelog'],
        ['/privacy', 'Privacy'],
        ['/bis/hunter', 'Hunter best in slot'],
        ['/bis/hunter/beast-mastery', 'Beast Mastery Hunter best in slot'],
      ]),
    );
    expect(PAGES.some(([path]) => path.startsWith('/guides'))).toBe(false);
    expect(PAGES.some(([path]) => path.includes('#'))).toBe(false);
  });

  it('measures edits, stopping past the limit', () => {
    expect(editDistance('/bis/hunter/beastmastery', '/bis/hunter/beast-mastery')).toBe(1);
    expect(editDistance('kitten', 'sitting')).toBe(3);
    expect(editDistance('/a', '/abcdefgh')).toBe(4);
  });

  it('suggests the nearest page within 3 edits, case and a trailing slash aside', () => {
    expect(suggestPage('/bis/hunter/beastmastery', PAGES)).toEqual([
      '/bis/hunter/beast-mastery',
      'Beast Mastery Hunter best in slot',
    ]);
    expect(suggestPage('/CHANGELOG/', PAGES)?.[0]).toBe('/changelog');
    expect(suggestPage('/changelgo', PAGES)?.[0]).toBe('/changelog');
    expect(suggestPage('/bis/zzzzzzzzz', PAGES)).toBeNull();
    expect(suggestPage('/this-page-does-not-exist', PAGES)).toBeNull();
  });

  it('runs the same search inline: the failed address, the suggestion, the /character/ mark', () => {
    document.body.innerHTML = `<span id="nf-path"></span><script type="application/json" id="nf-pages">${JSON.stringify(PAGES)}</script>
      <div id="nf-suggest" hidden><p>Did you mean <a href="/"></a></p></div>`;
    window.history.replaceState(null, '', '/bis/hunter/beastmastery');
    new Function(SUGGEST_SCRIPT)();
    expect(document.getElementById('nf-path')?.textContent).toBe('/bis/hunter/beastmastery');
    expect(document.getElementById('nf-suggest')?.hidden).toBe(false);
    expect(document.querySelector('#nf-suggest a')?.getAttribute('href')).toBe(
      '/bis/hunter/beast-mastery',
    );
    expect(document.querySelector('#nf-suggest a')?.textContent).toBe('Beast Mastery Hunter best in slot ›');
    window.history.replaceState(null, '', '/character/us/normal');
    new Function(SUGGEST_SCRIPT)();
    expect(document.documentElement.hasAttribute('data-nf-character')).toBe(true);
  });
});
