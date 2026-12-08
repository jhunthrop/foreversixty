// web/src/components/shell/SideNav.test.ts
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { NAV_SECTIONS } from '../../lib/nav';
import SideNav from './SideNav.astro';

async function renderDoc(path: string): Promise<Document> {
  const container = await AstroContainer.create();
  const html = await container.renderToString(SideNav, {
    props: { path },
    slots: { guild: '<div data-testid="slot-guild"></div>' },
  });
  return new JSDOM(html).window.document;
}

const text = (el: Element | null | undefined) => el?.textContent?.trim();

describe('SideNav', () => {
  it('leads with the painted seal and the name, linking home', async () => {
    const doc = await renderDoc('/');
    const brand = doc.querySelector('[data-testid="nav-brand"]');
    expect(brand?.getAttribute('href')).toBe('/');
    const seal = brand?.querySelector('img');
    expect(seal?.getAttribute('src')).toBe('/art/book/seal.webp');
    expect(seal?.getAttribute('width')).toBe('36');
    expect(seal?.getAttribute('height')).toBe('36');
    expect(text(brand)).toBe('Forever Sixty');
  });

  it('renders the sections in model order with their labels', async () => {
    const doc = await renderDoc('/');
    const groups = [...doc.querySelectorAll('#primary-nav .grp')];
    expect(groups.map((g) => g.getAttribute('data-section'))).toEqual(NAV_SECTIONS.map((s) => s.id));
    expect(groups.map((g) => text(g.querySelector('.grp-h')))).toEqual([undefined, 'Logs', 'Guilds']);
    const doors = [...doc.querySelectorAll('#primary-nav a.door')].map((a) => [
      text(a),
      a.getAttribute('href'),
    ]);
    expect(doors).toEqual(NAV_SECTIONS.flatMap((s) => s.doors.map((d) => [d.label, d.href])));
  });

  it('marks the current door with aria-current', async () => {
    const doc = await renderDoc('/guides/mage/fire');
    const current = [...doc.querySelectorAll('[aria-current="page"]')].map((a) => text(a));
    expect(current).toEqual(['Guides']);
  });

  it('leaves the lookup, the account control and the footer to the top bar (spec 2026-12-07 2)', async () => {
    const doc = await renderDoc('/');
    expect(doc.querySelector('form[data-character-search]')).toBeNull();
    expect(doc.querySelector('.foot')).toBeNull();
    expect([...doc.querySelectorAll('a.door')].map((a) => a.getAttribute('href'))).not.toContain('/account');
  });

  it('writes on the book\'s paper: group heads are .grp-h, nothing paints an inline ground', async () => {
    const doc = await renderDoc('/guides');
    expect([...doc.querySelectorAll('h2')].every((h) => h.classList.contains('grp-h'))).toBe(true);
    const inline = [...doc.querySelectorAll('[style]')].filter((el) =>
      /background/i.test(el.getAttribute('style') ?? ''),
    );
    expect(inline).toEqual([]);
  });

  it('places the guild slot in the Guilds section', async () => {
    const doc = await renderDoc('/');
    expect(doc.querySelector('[data-section="guilds"] [data-testid="slot-guild"]')).not.toBeNull();
  });
});
