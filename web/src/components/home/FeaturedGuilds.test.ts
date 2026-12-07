import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { guildRow } from '../guild/directory/guild-row.fixture';
import FeaturedGuilds from './FeaturedGuilds.svelte';

describe('FeaturedGuilds', () => {
  it('renders up to three framed or lead cards under its heading, the third from 1024 px', () => {
    const guilds = [2, 3, 2, 3, 2].map((level, i) =>
      guildRow({ guild_id: i + 1, level, name: `Guild ${i}` }),
    );
    const { body } = render(FeaturedGuilds, { props: { guilds } });
    expect(body).toContain('Featured guilds');
    expect(body.match(/data-testid="guild-card"/g)).toHaveLength(3);
    expect(body.match(/max-lg:hidden/g)).toHaveLength(1);
    expect(body).toContain('ui-lead');
  });

  it('renders nothing, no heading, when there are none', () => {
    const { body } = render(FeaturedGuilds, { props: { guilds: [] } });
    expect(body).not.toContain('Featured guilds');
    expect(body).not.toContain('guild-card');
  });
});
