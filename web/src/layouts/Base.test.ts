// The Svelte renderer has to be handed to the container explicitly, exactly as
// _planner.test.ts and _logs.test.ts do: Base.astro mounts the character selector (client:idle) on
// every page, and Astro's integrations are not loaded in a unit test, so without this the
// container throws NoMatchingRenderer rather than rendering an empty shell.
import { createPageContainer } from '../test-support/page-container';
import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import Base from './Base.astro';

describe('Base layout', () => {
  it('sets title, canonical, and og image from props', async () => {
    const container = await createPageContainer();
    const html = await container.renderToString(Base, {
      props: { title: 'Dungeons', description: 'All nine.', path: '/dungeons' },
      slots: { default: '<main>body</main>' },
    });
    expect(html).toContain('<title data-og="title">Dungeons · Forever Sixty · WoW Forever</title>');
    expect(html).toContain('href="https://foreversixty.gg/dungeons"');
    expect(html).toContain('content="https://foreversixty.gg/og/dungeons.png"');
    expect(html).toContain('<main>body</main>');
  });

  it('versions a data-drawn card so a new card is a new URL', async () => {
    const container = await createPageContainer();
    const html = await container.renderToString(Base, {
      props: { title: 'Tier list', description: 'x', path: '/tiers', ogVersion: 'abc123' },
    });
    expect(html).toContain('content="https://foreversixty.gg/og/tiers.png?v=abc123"');
  });

  it('keeps og:title in step with the title and names the site', async () => {
    const container = await createPageContainer();
    const html = await container.renderToString(Base, {
      props: { title: 'Tier list', description: 'x', path: '/tiers' },
    });
    expect(html).toContain('property="og:title" content="Tier list · Forever Sixty · WoW Forever"');
    expect(html).toContain('property="og:site_name" content="Forever Sixty"');
  });

  it('inlines only the small ?golink= capture, loading no third-party script itself', async () => {
    const container = await createPageContainer();
    const html = await container.renderToString(Base, {
      props: { title: 'Guides', description: 'x', path: '/guides' },
    });
    expect(html).toContain('localStorage.setItem("fs.arrival.next"');
    // The beacon is added after paint by lib/golinks/later.ts on the production host, never as markup.
    expect(html).not.toContain('cloudflareinsights');
  });

  it('gives the homepage the game name and the WebSite node', async () => {
    const container = await createPageContainer();
    const html = await container.renderToString(Base, {
      props: { title: 'Forever Sixty', description: 'x', path: '/' },
    });
    expect(html).toContain(
      '<title data-og="title">Forever Sixty · Best in slot, talents, sims and logs for World of Warcraft: Forever</title>',
    );
    expect(html).toContain('"alternateName":"foreversixty.gg"');
  });

  it('renders the side nav once, the top bar once above the page body, and the body in the page column', async () => {
    const container = await createPageContainer();
    const html = await container.renderToString(Base, {
      props: { title: 'Sim', description: 'x', path: '/sim' },
      slots: { default: '<main id="main" tabindex="-1">body</main>' },
    });
    const doc = new JSDOM(html).window.document;
    expect(doc.querySelectorAll('aside.side')).toHaveLength(1);
    // The top bar (spec 2026-12-07-top-bar.md) is the one header: it replaced the phone bar.
    expect(doc.querySelectorAll('header')).toHaveLength(1);
    expect(doc.querySelector('.shell-page > header[data-top-bar]')).not.toBeNull();
    expect(doc.querySelector('.shell-page [data-page-body] > main#main')).not.toBeNull();
    expect(doc.querySelector('[data-testid="phone-bar"]')).toBeNull();
    const skip = [...doc.querySelectorAll('a')].find((a) => a.textContent?.trim() === 'Skip to content');
    expect(skip?.getAttribute('href')).toBe('#main');
    expect(doc.querySelector('#primary-nav [aria-current="page"]')?.textContent?.trim()).toBe('Sim');
  });
  it('lays the book under the page: the desk first, the paper and its static tear, paper preloaded', async () => {
    const container = await createPageContainer();
    const html = await container.renderToString(Base, {
      props: { title: 'Tier list', description: 'x', path: '/tiers' },
      slots: { default: '<main id="main">body</main>' },
    });
    const doc = new JSDOM(html).window.document;
    const preloads = doc.querySelectorAll('link[rel="preload"][as="image"]');
    expect(preloads).toHaveLength(1);
    expect(preloads[0]?.getAttribute('href')).toBe('/art/book/leather.webp');
    const first = doc.body.firstElementChild;
    expect(first?.tagName).toBe('DIV');
    expect(first?.classList.contains('desk')).toBe(true);
    expect(first?.getAttribute('aria-hidden')).toBe('true');
    expect(doc.documentElement.getAttribute('data-tex')).toBe('pending');
    expect(doc.querySelector('[style*="--art-"]')).toBeNull();
    const paper = doc.querySelector('.paper');
    expect(paper?.getAttribute('aria-hidden')).toBe('true');
    for (const part of ['paper-v', 'paper-h', 'tear-v', 'tear-h', 'tear-gutter']) {
      expect(paper?.querySelector(`.${part}`), part).not.toBeNull();
    }
    expect(doc.querySelector('.site-top')).toBeNull();
    // The fixed paper is one viewport tall, so the nav column also carries its sheet and tear
    // for the whole page (raid leader r4: the panel ended ~900 px down a full-page capture).
    const column = doc.querySelector('.app > .paper-column');
    expect(column?.getAttribute('aria-hidden')).toBe('true');
    for (const part of ['paper-v', 'tear-v']) {
      expect(column?.querySelector(`.${part}`), part).not.toBeNull();
    }
  });
});
