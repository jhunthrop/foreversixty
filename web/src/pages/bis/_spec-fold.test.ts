// web/src/pages/bis/_spec-fold.test.ts
// Underscore-prefixed so Astro skips it; vitest still collects it.
//
// The SEO fold (2026-11-15): the leveling BiS bands (lib/bis/band-path.ts isFoldedBand) have no
// page of their own; the spec page opens on level 60 (owner 2026-11-17). Their picks are in the spec page's server HTML (components/bis/BisLeveling.astro),
// no band page is generated for them (so the sitemap, which lists built pages, never names them),
// and level 60 keeps its own page.
import type { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import SpecPage from './[class]/[spec].astro';
import { getStaticPaths as bandPaths } from './[class]/[spec]/[band].astro';
import { readSpecCatalog } from '../../lib/bis/load';
import { loadFoldedPanels } from '../../lib/bis/leveling-fold';
import { listedBisRows } from '../../lib/guides/guide-bis';
import { createPageContainer } from '../../test-support/page-container';
import activeBuild from '../../data/active-build.json';

let container: AstroContainer;

beforeAll(async () => {
  container = await createPageContainer();
});

const SPECS = [
  ['warrior', 'fury'],
  ['mage', 'frost'],
] as const;

function specEntry(classSlug: string, specSlug: string) {
  const entry = readSpecCatalog().find((s) => s.class_slug === classSlug && s.spec_slug === specSlug);
  if (entry === undefined) throw new Error(`no catalogue entry for ${classSlug}/${specSlug}`);
  return entry;
}

/** A spec page's first render loads the build's BiS and tooltip data: a few seconds alone, past
 *  vitest's 5 s default when the activation gate runs the API packages beside it. */
const SPEC_RENDER_TIMEOUT_MS = 30_000;

describe.each(SPECS)('/bis/%s/%s', (classSlug, specSlug) => {
  const entry = specEntry(classSlug, specSlug);
  const panels = loadFoldedPanels(activeBuild.build, classSlug, entry.spec);

  it('folds the 20-29 to 50-59 bands, both factions', () => {
    expect([...new Set(panels.map((panel) => panel.band))]).toEqual([20, 30, 40, 50]);
    expect(new Set(panels.map((panel) => panel.faction))).toEqual(new Set(['alliance', 'horde']));
  });

  it(
    'opens on level 60 with no band in the path, so the selected character can still move it',
    async () => {
      const html = await container.renderToString(SpecPage, { props: { spec: entry } });
      expect(html).toContain('data-bis-band="60"');
      expect(html).not.toContain('data-bis-path-band');
    },
    SPEC_RENDER_TIMEOUT_MS,
  );

  it(
    'server-renders every folded pick in the Leveling section',
    async () => {
      const html = await container.renderToString(SpecPage, { props: { spec: entry } });
      const start = html.indexOf('data-testid="bis-leveling"');
      expect(start).toBeGreaterThan(-1);
      const section = html.slice(start);
      expect(section).toContain('Leveling 20 to 59');
      for (const panel of panels) {
        expect(section).toMatch(new RegExp(`data-band="${panel.band}"[^>]*data-faction="${panel.faction}"`));
        for (const row of listedBisRows(panel)) {
          if (row.itemId !== undefined && !row.empty)
            expect(section).toContain(`data-bis-item="${row.itemId}"`);
        }
      }
      expect(html).toMatch(
        new RegExp(`rel="canonical" href="https://foreversixty\\.gg/bis/${classSlug}/${specSlug}"`),
      );
    },
    SPEC_RENDER_TIMEOUT_MS,
  );
});

/**
 * getStaticPaths builds every spec's page data: about 35 s on the test box, and past two
 * minutes in the client watcher's activation gate (tools/activation-gate.sh), where the whole
 * suite shares the runner with the site build and the API's go test leg.
 */
const ALL_SPECS_TIMEOUT_MS = 300_000;

describe('band pages', () => {
  it(
    'generate level 60 alone: the folded bands 301 to the spec page instead',
    async () => {
      const slugs = new Set((await bandPaths()).map((path) => path.params.band));
      expect(slugs).toEqual(new Set(['60']));
    },
    ALL_SPECS_TIMEOUT_MS,
  );
});
