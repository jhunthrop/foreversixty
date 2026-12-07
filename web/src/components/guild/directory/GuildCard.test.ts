import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { guildRow } from './guild-row.fixture';
import GuildCard from './GuildCard.svelte';

function card(level: number): string {
  return render(GuildCard, { props: { guild: guildRow({ level }), level } }).body;
}

describe('GuildCard', () => {
  it('is plain at levels 0 and 1, framed at II and the lead with corners at III', () => {
    expect(card(0)).not.toContain('ui-framed');
    expect(card(1)).not.toContain('ui-framed');
    expect(card(2)).toContain('ui-framed');
    expect(card(2)).not.toContain('ui-lead');
    const lead = card(3);
    expect(lead).toContain('ui-lead');
    expect(lead.match(/ui-frame-corner/g)).toHaveLength(4);
  });

  it('wears its level badge from I to III, none at 0', () => {
    expect(card(0)).not.toContain('guild-card-badge');
    for (const level of [1, 2, 3]) {
      expect(card(level)).toContain(`/art/boost/boost-${level}-64.webp`);
      expect(card(level)).toContain(`alt="Level ${level} guild"`);
    }
  });

  it('says who supports it from level I', () => {
    expect(card(2)).toContain('Supported by 6 members');
    expect(card(0)).not.toContain('Supported by');
  });

  it('reads its facts in game words with no gold name', () => {
    const body = card(3);
    expect(body).toContain('84 members · Semi-hardcore');
    expect(body).toContain('Loot council');
    expect(body).toContain('Wed at 20:00 your time');
    expect(body).not.toMatch(/text-gold[^"]*">Ember/);
  });
});
