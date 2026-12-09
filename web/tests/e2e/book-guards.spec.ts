// web/tests/e2e/book-guards.spec.ts
// The book redesign's rendered guards (design/specs/2026-12-08-book-redesign.md section 12 Guards),
// on one page of every type at 1440: (2) every faction name carries its crest (FactionLabel);
// (5) a boost seal is never drawn below 24 CSS px; (7) at most one fleuron per page. The static
// guards are src/lib/site/book-guards.test.ts and src/styles/retired-tokens.test.ts.
import { expect, test } from './support/test';
import { BOOK_PAGES } from './support/book-capture';
import { openFramePage } from './support/frame-pages';

const WIDTH = 1440;
const HEIGHT = 900;
const SEAL_FLOOR = 24;

test.describe('book guards', () => {
  test.skip(({ isMobile }) => isMobile, 'the guards read the page at 1440');
  test.use({ viewport: { width: WIDTH, height: HEIGHT } });

  for (const bookPage of BOOK_PAGES) {
    test(`${bookPage.id}: faction crests, seal sizes, one fleuron`, async ({ page }) => {
      test.slow();
      await openFramePage(page, bookPage);
      const found = await page.evaluate(() => {
        const ownText = (el: Element): string =>
          Array.from(el.childNodes)
            .filter((node) => node.nodeType === Node.TEXT_NODE)
            .map((node) => node.textContent ?? '')
            .join('')
            .trim();
        const bareFactions = Array.from(document.body.querySelectorAll('*'))
          .filter((el) => /^(Alliance|Horde)$/.test(ownText(el)))
          .filter((el) => el.closest('.ui-faction-label') === null)
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}: ${ownText(el)}`);
        const seals = Array.from(document.querySelectorAll<HTMLImageElement>('img[src*="/art/boost/"]'))
          .map((img) => ({ src: img.getAttribute('src') ?? '', width: img.getBoundingClientRect().width }))
          .filter((seal) => seal.width > 0);
        return { bareFactions, seals, fleurons: document.querySelectorAll('.ui-fleuron').length };
      });
      expect(found.bareFactions, '(2) a faction name without its crest').toEqual([]);
      expect(
        found.seals.filter((seal) => seal.width < SEAL_FLOOR),
        '(5) a boost seal under 24 CSS px',
      ).toEqual([]);
      expect(found.fleurons, '(7) a second fleuron').toBeLessThanOrEqual(1);
    });
  }
});
