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
});
