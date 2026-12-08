import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { MeCharacter } from '../../lib/account/me-types';
import LfgEditor from './LfgEditor.svelte';

const characters: MeCharacter[] = [
  { key: 'us/normal/solenne', region: 'us', ruleset: 'normal', name: 'Solenne', class: 'priest' },
];

function editor(emailVerified: boolean): string {
  return render(LfgEditor, {
    props: { characters, mine: { listings: [], email_verified: emailVerified }, tz: 'America/Chicago' },
  }).body;
}

describe('LfgEditor', () => {
  it('disables match emails without a verified email and says why', () => {
    const body = editor(false);
    expect(body).toMatch(
      /data-testid="lfg-edit-email-switch"[^>]*disabled|disabled[^>]*data-testid="lfg-edit-email-switch"/,
    );
    expect(body).toContain('Match emails need an email on your account');
  });

  it('lets an account with an email switch them on', () => {
    const body = editor(true);
    expect(body).not.toContain('lfg-edit-email-why');
    expect(body).not.toMatch(/disabled[^>]*data-testid="lfg-edit-email-switch"/);
  });

  it('draws the form for an unlisted character', () => {
    const body = editor(true);
    for (const label of ['Character', 'Role', 'Spec', 'Play style', 'Language', 'Can raid on', 'Note'])
      expect(body).toContain(label);
    expect(body).toContain('Not listed');
    expect(body).toContain('Start looking');
    expect(body).toContain('Holy');
  });

  it('gives a listed character one primary, Keep listed and a Stop looking text button', () => {
    const body = render(LfgEditor, {
      props: {
        characters,
        tz: 'America/Chicago',
        mine: {
          email_verified: true,
          listings: [
            {
              character_key: 'us/normal/solenne',
              role: 'healer',
              spec: 'priest-holy',
              availability: [{ day: 2, start: '19:30', end: '23:00' }],
              timezone: 'America/Chicago',
              note: '',
              language: 'en',
              play_style: null,
              email_matches: false,
              updated_at: '2026-12-05T18:00:00Z',
              expires_at: '2027-01-04T18:00:00Z',
            },
          ],
        },
      },
    }).body;
    expect(body).toContain('Listed until 4 Jan');
    expect(body).toContain('Keep listed 30 more days');
    expect(body).not.toContain('>Refresh<');
    expect(body.match(/bg-primary /g)?.length).toBe(1);
    expect(body).toMatch(/text-gold[^"]*"[^>]*data-testid="lfg-edit-remove"/);
  });
});
