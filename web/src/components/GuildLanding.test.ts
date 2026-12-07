// web/src/components/GuildLanding.test.ts
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { Me } from '../lib/account/api';
import { guildLandingCopy } from '../lib/guild/copy';
import GuildLanding from './GuildLanding.svelte';

describe('GuildLanding', () => {
  const { body } = render(GuildLanding, { props: {} });

  it('has the Recruiting guilds heading, no lead and a Top guilds section', () => {
    expect(body).toMatch(/<h1[^>]*>Recruiting guilds<\/h1>/);
    expect(body).not.toContain('ui-page-header-lead');
    expect(body).toMatch(/<h2[^>]*>(?:<!--.*?-->|\s)*Top guilds(?:<!--.*?-->|\s)*<\/h2>/);
    expect(body).toContain('home-top-guilds');
  });

  it('renders a labelled lookup form with region and ruleset defaulted', () => {
    expect(body).toContain('aria-label="Open a guild"');
    expect(body).toContain('data-testid="guild-lookup"');
    expect(body).toContain('Guild name');
    expect(body).toContain('Open guild');
    expect(body).toMatch(/<option[^>]*value="us"[^>]*selected/);
    expect(body).toMatch(/<option[^>]*value="normal"[^>]*selected/);
    expect(body).toContain('>Hardcore<');
  });

  it('has a live status line and the officer line', () => {
    expect(body).toContain('role="status"');
    expect(body).toContain(guildLandingCopy.officerLine(false));
  });

  it('never asks a signed-in player to sign in', () => {
    const me = { characters: [], guilds: [] } as unknown as Me;
    const signedIn = render(GuildLanding, { props: { me } }).body;
    expect(signedIn).toContain(guildLandingCopy.officerLine(true));
    expect(signedIn).not.toContain('Sign in and import');
  });

  it('puts the #claim anchor on the Run a guild? section, where the header’s Claim your guild lands', () => {
    expect(body).toMatch(/<section id="claim"[^>]*>[\s\S]*?<h2[^>]*>Run a guild\?/);
  });
});
