import { describe, expect, it } from 'vitest';
import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  TITLE_MAX_LENGTH,
  articleLd,
  breadcrumbLd,
  pageTitle,
  toJsonLd,
  websiteLd,
} from './seo';

describe('structured data', () => {
  it('describes the site by name and url, with no search action', () => {
    const ld = websiteLd();
    expect(ld['@type']).toBe('WebSite');
    expect(ld.name).toBe('Forever Sixty');
    expect(ld.alternateName).toBe('foreversixty.gg');
    expect(ld.url).toBe('https://foreversixty.gg');
    expect(ld).not.toHaveProperty('potentialAction');
  });

  it('names Commish LLC as the publisher behind the Forever Sixty brand', () => {
    const ld = websiteLd();
    expect(ld.publisher['@type']).toBe('Organization');
    expect(ld.publisher.name).toBe('Forever Sixty');
    expect(ld.publisher.legalName).toBe('Commish LLC');
  });

  it('describes a reference page with its modified date and og image', () => {
    const ld = articleLd({
      title: 'Paladin in Forever',
      description: 'What is known.',
      path: '/guides/paladin',
      updated: new Date('2026-09-14T00:00:00Z'),
    });
    expect(ld.dateModified).toBe('2026-09-14T00:00:00.000Z');
    expect(ld.datePublished).toBe(ld.dateModified);
    expect(ld.image).toBe('https://foreversixty.gg/og/guides/paladin.png');
    expect(ld.publisher.name).toBe('Forever Sixty');
  });

  it('builds breadcrumbs from the path with a named section', () => {
    const ld = breadcrumbLd('/dungeons/stratholme', 'Stratholme');
    expect(ld.itemListElement.map((x) => x.name)).toEqual(['Home', 'Dungeons', 'Stratholme']);
    expect(ld.itemListElement[1]?.item).toBe('https://foreversixty.gg/dungeons');
    expect(breadcrumbLd('/skyborne', 'Skyborne').itemListElement).toHaveLength(2);
  });

  it('serialises without a closing-script hazard', () => {
    expect(toJsonLd([{ a: '</script>' }])).toBe('{"a":"\\u003c/script>"}');
    expect(toJsonLd([{ a: 1 }, { b: 2 }])).toBe('[{"a":1},{"b":2}]');
  });
});

describe('pageTitle', () => {
  it('gives the home page its own line', () => {
    expect(pageTitle('/', 'ignored')).toBe(HOME_TITLE);
  });

  it('brands a short title and tags the game', () => {
    expect(pageTitle('/tiers', 'DPS tier list')).toBe('DPS tier list · Forever Sixty · WoW Forever');
  });

  it('drops the brand, never the game tag, when the title would run long', () => {
    const title = pageTitle('/bis/hunter/beast-mastery', 'Hunter Beast Mastery leveling BiS');
    expect(title).toBe('Hunter Beast Mastery leveling BiS · WoW Forever');
    expect(title.length).toBeLessThanOrEqual(TITLE_MAX_LENGTH);
  });

  it('never repeats the brand a title already names', () => {
    expect(pageTitle('/about', 'About Forever Sixty')).toBe('About Forever Sixty · WoW Forever');
  });
});

describe('the home title and description (no slogan, tenet 14)', () => {
  it('home title and description name no talents or builds', () => {
    for (const line of [HOME_TITLE, HOME_DESCRIPTION]) {
      expect(line).not.toMatch(/talent|build|guide|planner/i);
    }
  });

  it('names what the site holds', () => {
    expect(HOME_TITLE).toBe(
      'Forever Sixty · Raid BiS, sims, logs and raid tools for World of Warcraft: Forever',
    );
  });
});
