// web/src/lib/planner/send-build.test.ts
import { describe, expect, it, vi } from 'vitest';
import { AccountError, type MeCharacter } from '../account/api';
import { sendActionFor, sendBuildToAddon, type SendDeps } from './send-build';
import { plannerCharacterCardCopy } from './copy';
import { characterPointsSpent } from './send-state';
import type { BuildDraft } from '../game/types';
import { ctaCopy } from '../addon/cta-copy';

const DRAFT = { class_id: 1, race_id: 1, tree_version: 'b', point_order: [1], gear: {} } as BuildDraft;
const KEY = 'us/hardcore/obnoxious-yell';
const ME = { key: KEY, region: 'us', ruleset: 'hardcore', name: 'Obnoxious Yell' } as MeCharacter;

function deps(over: Partial<SendDeps> = {}): SendDeps {
  return {
    devices: vi.fn().mockResolvedValue([{ id: 'd1' }]),
    save: vi.fn().mockResolvedValue({ ok: true, build: { id: 'k7x2qm4a', url: 'u' } }),
    queue: vi.fn().mockResolvedValue(undefined),
    ...over,
  } as SendDeps;
}

describe('sendBuildToAddon', () => {
  it('saves the build, then queues its id for the character', async () => {
    const d = deps();
    await expect(sendBuildToAddon(DRAFT, KEY, null, d)).resolves.toEqual({
      kind: 'sent',
      buildId: 'k7x2qm4a',
    });
    expect(d.save).toHaveBeenCalledWith(DRAFT);
    expect(d.queue).toHaveBeenCalledWith('k7x2qm4a', KEY);
  });

  it('reuses a build id it already has instead of saving again', async () => {
    const d = deps();
    await sendBuildToAddon(DRAFT, KEY, 'known123', d);
    expect(d.save).not.toHaveBeenCalled();
    expect(d.queue).toHaveBeenCalledWith('known123', KEY);
  });

  it('reports no device before saving or queueing anything', async () => {
    const d = deps({ devices: vi.fn().mockResolvedValue([]) });
    await expect(sendBuildToAddon(DRAFT, KEY, null, d)).resolves.toEqual({ kind: 'no-device' });
    expect(d.save).not.toHaveBeenCalled();
    expect(d.queue).not.toHaveBeenCalled();
  });

  it('maps a 401 from either call to sign-in', async () => {
    const unauth = new AccountError('x', 401);
    await expect(
      sendBuildToAddon(DRAFT, KEY, null, deps({ queue: vi.fn().mockRejectedValue(unauth) })),
    ).resolves.toEqual({ kind: 'sign-in' });
    await expect(
      sendBuildToAddon(DRAFT, KEY, null, deps({ devices: vi.fn().mockRejectedValue(unauth) })),
    ).resolves.toEqual({ kind: 'sign-in' });
  });

  it('carries the first field message the API gave when it refuses the save', async () => {
    const save = vi.fn().mockResolvedValue({
      ok: false,
      message: 'this build breaks the talent rules',
      fields: { 'gear.finger1': 'Item 264908 is not available to Hunter' },
    });
    await expect(sendBuildToAddon(DRAFT, KEY, null, deps({ save }))).resolves.toEqual({
      kind: 'failed',
      reason: 'Item 264908 is not available to Hunter',
    });
  });

  it('maps a refused save, a 400, or a network failure to failed', async () => {
    await expect(
      sendBuildToAddon(
        DRAFT,
        KEY,
        null,
        deps({ save: vi.fn().mockResolvedValue({ ok: false, message: 'no', fields: {} }) }),
      ),
    ).resolves.toEqual({ kind: 'failed' });
    await expect(
      sendBuildToAddon(
        DRAFT,
        KEY,
        null,
        deps({ queue: vi.fn().mockRejectedValue(new AccountError('x', 400)) }),
      ),
    ).resolves.toEqual({ kind: 'failed' });
    await expect(
      sendBuildToAddon(
        DRAFT,
        KEY,
        null,
        deps({ queue: vi.fn().mockRejectedValue(new AccountError('x', 0)) }),
      ),
    ).resolves.toEqual({ kind: 'failed' });
  });
});

describe('sendActionFor', () => {
  it('is a link to the addon setup, never a promise of sending, without a current character', () => {
    expect(sendActionFor(null, { kind: 'idle' })).toEqual({
      label: `${ctaCopy.getAddonAndCompanion} to use this build in game`,
      href: '/setup#addon',
    });
  });

  it('is the send button when a character is current', () => {
    expect(sendActionFor(ME, { kind: 'idle' })).toMatchObject({
      kind: 'picker',
      label: 'Send this build to Obnoxious Yell',
    });
  });

  it('reads Sent, disabled, with the delivery line once sent', () => {
    const action = sendActionFor(ME, { kind: 'sent' });
    expect(action).toMatchObject({ kind: 'picker', label: 'Sent', disabled: true });
    expect('note' in action && action.note?.text).toBe(
      'Sent to Obnoxious Yell. Log out to the character screen and back in to see it. /reload will not show it.',
    );
    expect('note' in action && action.note?.detail).toBe(
      'The companion checks every 10 minutes, and again when you log out.',
    );
  });

  it('is disabled with a muted hint at zero points, and never a promise of sending', () => {
    const action = sendActionFor(ME, { kind: 'idle' }, 0);
    expect(action).toMatchObject({
      kind: 'picker',
      label: 'Send this build to Obnoxious Yell',
      disabled: true,
    });
    expect('note' in action && action.note).toEqual({
      tone: 'muted',
      text: "Spend some points first, or load the level range's build.",
    });
  });

  it('sends a partial build as-is: one point is enough', () => {
    const action = sendActionFor(ME, { kind: 'idle' }, 1);
    expect('disabled' in action && action.disabled).toBeFalsy();
    expect('note' in action && action.note).toBeFalsy();
  });

  it('words each failure', () => {
    const note = (kind: 'sign-in' | 'no-device' | 'failed') => {
      const a = sendActionFor(ME, { kind });
      return 'note' in a ? a.note : undefined;
    };
    expect(note('sign-in')).toMatchObject({
      text: 'Sign in to send builds to your addon.',
      link: { href: '/login' },
    });
    expect(note('no-device')).toMatchObject({
      text: 'Run the companion once so builds can reach your addon.',
      link: { href: '/setup#companion' },
    });
    expect(note('failed')).toMatchObject({ text: 'Could not send just now. Try again.' });
  });

  it('says why the site refused a build when the API gave a reason', () => {
    const a = sendActionFor(ME, { kind: 'failed', reason: 'Item 264908 is not available to Hunter' });
    expect('note' in a && a.note).toMatchObject({
      tone: 'error',
      text: 'The site refused this build: Item 264908 is not available to Hunter.',
    });
  });

  it('words what the planner left out by slot, never a bare id', () => {
    expect(plannerCharacterCardCopy.leftOut(['finger1'])).toBe(
      'Left out: the ring in your first ring slot (not a planner item).',
    );
    expect(plannerCharacterCardCopy.leftOut(['finger1'], { finger1: 'Ancient Heirloom' })).toBe(
      'Left out: Ancient Heirloom (not a planner item).',
    );
    expect(plannerCharacterCardCopy.leftOut(['finger1', 'trinket2'])).toBe(
      'Left out: the ring in your first ring slot and the trinket in your second trinket slot (not planner items).',
    );
  });
});

describe('sendActionFor when the build is shorter than the character’s spend', () => {
  const JACKZON = { ...ME, name: 'Bow Jackzon' } as MeCharacter;

  it('says so under the button and still sends', () => {
    const action = sendActionFor(JACKZON, { kind: 'idle' }, 11, 15);
    expect(action).toMatchObject({ kind: 'picker', label: 'Send this build to Bow Jackzon' });
    expect('disabled' in action && action.disabled).toBeFalsy();
    expect('note' in action && action.note).toEqual({
      tone: 'muted',
      text: 'This build has 11 points; Bow Jackzon has 15.',
    });
  });

  it('is quiet when the build matches or passes the spend, or the spend is unknown', () => {
    for (const [built, spent] of [
      [15, 15],
      [20, 15],
      [11, null],
    ] as const) {
      const action = sendActionFor(JACKZON, { kind: 'idle' }, built, spent);
      expect('note' in action && action.note).toBeFalsy();
    }
  });

  it('says "1 point" for a one-point build', () => {
    const action = sendActionFor(JACKZON, { kind: 'idle' }, 1, 15);
    expect('note' in action && action.note?.text).toContain('This build has 1 point; ');
  });

  it('reads the spend from the synced talents', () => {
    const synced = {
      ...JACKZON,
      build: { talents: { trees: [], points: [5, 10, 0] } },
    } as unknown as MeCharacter;
    expect(characterPointsSpent(synced)).toBe(15);
    expect(characterPointsSpent(JACKZON)).toBeNull();
    expect(characterPointsSpent(null)).toBeNull();
  });
});
