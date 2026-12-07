// A directory row for the card and home tests.
import type { DirectoryGuild } from '../../../lib/guild/directory';

export function guildRow(over: Partial<DirectoryGuild> = {}): DirectoryGuild {
  return {
    guild_id: 7,
    name: 'Ember Covenant',
    faction: 'alliance',
    schedule: '',
    needs: '',
    crest_url: null,
    region: 'us',
    ruleset: 'normal',
    level: 0,
    supporters: 6,
    play_style: 'semi_hardcore',
    loot: 'loot_council',
    language: 'en',
    schedule_local: [{ day: 3, start: '20:00', end: '23:00' }],
    schedule_matched: true,
    pitch: '',
    wanted: [{ class: 'hunter', spec: null, spec_name: null, note: '' }],
    members: 84,
    path: '/guild/us/normal/ember-covenant',
    header_url: null,
    updated_at: null,
    reply_hours: null,
    bosses_raid: "Onyxia's Lair",
    bosses_down: 0,
    bosses_total: 10,
    ...over,
  };
}
