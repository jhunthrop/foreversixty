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
    slots: {
      session: '<div data-testid="slot-session"></div>',
      guild: '<div data-testid="slot-guild"></div>',
    },
  });
  return new JSDOM(html).window.document;
}

const text = (el: Element | null | undefined) => el?.textContent?.trim();

describe('SideNav', () => {
  it('leads with the painted seal and the name, linking home', async () => {
    const doc = await renderDoc('/');
    const brand = doc.querySelector('[data-testid="nav-brand"]');
    expect(brand?.getAttribute('href')).toBe('/');
    expect(brand?.querySelector('img')?.getAttribute('src')).toBe('/art/seal-88.webp');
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

  it('holds the lookup, posting to the character search route', async () => {
    const doc = await renderDoc('/');
    const form = doc.querySelector('form[data-character-search]');
    expect(form?.getAttribute('action')).toBe('/characters');
    expect(form?.querySelector('input[name="name"]')).not.toBeNull();
  });

  it('places the session slot above the doors and the guild slot in the Guilds section', async () => {
    const doc = await renderDoc('/');
    expect(doc.querySelector('[data-testid="slot-session"] ~ form')).not.toBeNull();
    expect(doc.querySelector('[data-section="guilds"] [data-testid="slot-guild"]')).not.toBeNull();
  });

  it('ends with Get set up and Account', async () => {
    const doc = await renderDoc('/');
    const foot = [...doc.querySelectorAll('.foot a.door')].map((a) => [text(a), a.getAttribute('href')]);
    expect(foot).toEqual([
      ['Get set up', '/setup'],
      ['Account', '/account'],
    ]);
  });
});
