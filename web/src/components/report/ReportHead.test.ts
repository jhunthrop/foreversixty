// web/src/components/report/ReportHead.test.ts
// The title band's credit slot: an imported night carries the Warcraft Logs mark, linked to its
// source report, where an uploaded one says who logged it or that no one is credited.
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { reportCredit } from '../../lib/report/credit';
import ReportHead from './ReportHead.svelte';

const tabs = createRawSnippet(() => ({ render: () => '<span></span>' }));
const base = {
  title: "Onyxia's Lair",
  line: 'Onyxia · Kill',
  sample: false,
  credit: reportCredit(null),
  live: null,
  figure: null,
  tabs,
};

describe('ReportHead credit slot', () => {
  it('marks an imported report and links the source report in a new tab', () => {
    const url = 'https://forever.warcraftlogs.com/reports/aBcDeFgH12345678';
    const { body } = render(ReportHead, {
      props: { ...base, imported: { label: 'Imported from Warcraft Logs', href: url } },
    });
    expect(body).toContain('data-testid="report-imported"');
    expect(body).toContain(`href="${url}"`);
    expect(body).toContain('Imported from Warcraft Logs');
    expect(body).toContain('rel="noopener noreferrer"');
    expect(body).not.toContain('report-not-credited');
  });

  it('keeps the Not credited tag on an uploaded report no one is credited for', () => {
    const { body } = render(ReportHead, { props: base });
    expect(body).toContain('report-not-credited');
    expect(body).not.toContain('report-imported');
  });
});
