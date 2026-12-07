// web/src/lib/character-selector/account-panel.ts
// What the account control's panel adds to the character list (spec 2026-10-28-polish 1.3): the
// head's identity and the Your profile link. Pure: the caller passes `/v1/me` and the current
// account character, and everything here is
// read from what the selector already holds (no request).
import type { Me, MeCharacter } from '../account/api';
import { characterHref } from '../characters';
import { creatorStatsCopy, requestsCopy } from '../creators/copy';

export interface AccountHead {
  /** The BattleTag, or the whole email address of an email account. */
  name: string;
  via: 'bnet' | 'email';
}

export interface ProfileRow {
  href: string;
}

/** A row the creator program adds: the creator's stats, or the owner's waiting requests. */
export interface CreatorRow {
  href: string;
  title: string;
  /** The owner's badge: how many requests wait; null on the creator's own row. */
  badge: number | null;
}

export interface AccountPanel {
  head: AccountHead;
  /** Null when the current character is not saved to the account. */
  profile: ProfileRow | null;
  /** The creator program's rows, in order; empty for everyone else. */
  creator: CreatorRow[];
}

/** The creator program's menu rows: Creator stats for a creator, the requests badge for the owner. */
export function creatorRowsOf(me: Me): CreatorRow[] {
  const rows: CreatorRow[] = [];
  if (me.creator === true)
    rows.push({ href: '/creators/stats', title: creatorStatsCopy.menuItem, badge: null });
  const waiting = me.creator_requests ?? 0;
  if (waiting > 0) rows.push({ href: '/admin/creators', title: requestsCopy.badge(waiting), badge: waiting });
  return rows;
}

function headOf(me: Me): AccountHead {
  const battletag = me.user.battletag?.trim() ?? '';
  if (battletag !== '') return { name: battletag, via: 'bnet' };
  const email = me.user.email?.trim() ?? '';
  return { name: email === '' ? 'Signed in' : email, via: 'email' };
}

export function accountPanelOf(me: Me, current: MeCharacter | null): AccountPanel {
  return {
    head: headOf(me),
    profile: current === null ? null : { href: characterHref(current.region, current.ruleset, current.name) },
    creator: creatorRowsOf(me),
  };
}
