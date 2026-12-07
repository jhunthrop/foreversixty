// web/src/components/shell/NavGuild.test.ts
// The viewer's guild in the side nav: nothing without a session, the member's six pages, the
// officer's Settings, the address's row current, and the guild read from `/v1/me`.
import { JSDOM } from 'jsdom';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { Me } from '../../lib/account/api';
import { navGuildOf, type NavGuildView } from '../../lib/shell/nav-guild';
import NavGuild from './NavGuild.svelte';
import NavGuildPages from './NavGuildPages.svelte';

const GUILD = '/guild/us/normal/censored';
const MEMBER: NavGuildView = { id: 7, name: 'Censored', href: GUILD, crestUrl: null, officer: false };
const OFFICER: NavGuildView = { ...MEMBER, officer: true };

function pages(view: NavGuildView, pathname = '/', hash = ''): Document {
  const { body } = render(NavGuildPages, { props: { view, pathname, hash } });
  return new JSDOM(body).window.document;
}

const labels = (doc: Document) =>
  [...doc.querySelectorAll('[data-guild-page]')].map((a) => a.textContent?.trim());

function me(can: string[]): Me {
  return {
    user: { id: 1, battletag: 'Owner#1', email: null, role: 'user', anonymize: false },
    characters: [
      {
        key: 'us/normal/frickin',
        region: 'us',
        ruleset: 'normal',
        name: 'Frickin',
        guild: { id: 7, name: 'Censored', verified: true },
      },
    ],
    main_character_key: 'us/normal/frickin',
    guilds: [
      {
        id: 7,
        region: 'us',
        ruleset: 'normal',
        name: 'Censored',
        verified: true,
        verified_count: 1,
        crest_url: '/crest.webp',
        can,
      },
    ],
  } as unknown as Me;
}

describe('NavGuild', () => {
  it('renders nothing with no session', () => {
    expect(render(NavGuild, { props: {} }).body).not.toContain('nav-guild');
    expect(navGuildOf(null, null)).toBeNull();
  });

  it('shows a member six pages without Settings, the guild door first', () => {
    const doc = pages(MEMBER);
    expect(doc.querySelector('[data-testid="nav-guild-door"]')?.getAttribute('href')).toBe(GUILD);
    expect(labels(doc)).toEqual([
      'Overview',
      'Raid nights',
      'Roster',
      'Applications',
      'Loot council',
      'Readiness',
    ]);
    expect(doc.querySelector('[data-guild-page="raids"]')?.getAttribute('href')).toBe(`${GUILD}#raids`);
  });

  it('adds Support before Settings only where the deployment offers support', () => {
    const { body } = render(NavGuildPages, {
      props: { view: OFFICER, pathname: '/', hash: '', supportOn: true },
    });
    const doc = new JSDOM(body).window.document;
    expect(labels(doc).slice(-2)).toEqual(['Support', 'Settings']);
    expect(doc.querySelector('[data-guild-page="support"]')?.getAttribute('href')).toBe(`${GUILD}#support`);
    expect(labels(pages(OFFICER))).not.toContain('Support');
  });

  it('shows an officer Settings', () => {
    expect(labels(pages(OFFICER)).at(-1)).toBe('Settings');
  });

  it('marks the row the current hash names', () => {
    const doc = pages(MEMBER, GUILD, '#loot');
    const current = [...doc.querySelectorAll('[aria-current="page"]')].map((a) => a.textContent?.trim());
    expect(current).toEqual(['Loot council']);
    const overview = pages(MEMBER, GUILD, '');
    expect(overview.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('Overview');
  });

  it("reads the current character's guild, its crest and the officer capability", () => {
    expect(navGuildOf(me([]), null)).toEqual({ ...MEMBER, crestUrl: '/crest.webp' });
    expect(navGuildOf(me(['settings']), null)?.officer).toBe(true);
  });
});
