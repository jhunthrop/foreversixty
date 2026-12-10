// web/src/pages/_shells.test.ts
// The Worker rewrites six head values by selector. If a selector stops matching the
// layout's markup, every unfurl silently freezes at the shell's placeholder text, which no
// other test would notice.
//
// The Svelte renderer has to be handed to the container explicitly, exactly as
// _planner.test.ts and _logs.test.ts do: report-shell.astro wraps Base.astro, which now mounts
// SessionNav client:load on every page, and Astro's integrations are not loaded in a unit
// test, so without this the container throws NoMatchingRenderer rather than rendering an
// empty shell.
import { describe, expect, it } from 'vitest';
import Reports from './report-shell.astro';
import { createPageContainer } from '../test-support/page-container';

describe('the report shell', () => {
  it('carries every data-og hook src/worker.ts rewrites', async () => {
    const container = await createPageContainer();
    const html = await container.renderToString(Reports);
    for (const selector of [
      'data-og="title"',
      'data-og="description"',
      'data-og="canonical"',
      'data-og="og-title"',
      'data-og="og-description"',
      'data-og="og-url"',
      'data-og="og-image"',
    ]) {
      expect(html, selector).toContain(selector);
    }
  });

  it('carries the island’s mount element and an empty state that names where logs come from', async () => {
    const container = await createPageContainer();
    const html = await container.renderToString(Reports);
    expect(html).toContain('data-report-mount');
    expect(html).toContain('id="report"');
    expect(html).toContain('href="/logs"');
  });

  // Every /reports/<id> is this one shell: built as /reports, it marked Your reports current
  // for every visitor of anyone's report (raid log verdict r3). The island marks it for the owner.
  it('marks no Your reports door: the shell is anyone’s report', async () => {
    const container = await createPageContainer();
    const html = await container.renderToString(Reports);
    const door = html.match(
      /<a[^>]*class="[^"]*door[^"]*"[^>]*href="\/reports"[^>]*>|<a[^>]*href="\/reports"[^>]*class="[^"]*door[^"]*"[^>]*>/,
    );
    expect(door?.[0]).toBeDefined();
    expect(door?.[0]).not.toContain('aria-current');
  });
});
