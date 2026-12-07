// web/src/lib/guild/claim-handoff.ts
// The links a claim hands on (design/specs/2026-10-27-subscribe-and-join.md §6): a member sends
// the guild master the claim page, a claimant sends a second officer the same page to confirm.
// The link carries no account id, token or name.
import type { CharacterPath } from '../characters';
import { possessive } from '../possessive';
import { uiCopy } from '../ui/copy';

const SITE_ORIGIN = 'https://foreversixty.gg';

export const claimHandoffCopy = {
  claimPendingYours: (guild: string): string =>
    `Your claim on ${guild} waits for a second officer or the guild master. Send them this link.`,
  labelGuildMaster: (guild: string): string => `Link for ${possessive(guild)} guild master`,
  shareTitle: (guild: string): string => `Claim ${guild} on Forever Sixty`,
  copy: 'Copy link',
  copied: uiCopy.copied,
  failed: 'Could not copy. Select the link and copy it.',
} as const;

/** The guild's claim page on the site. */
export function claimLinkFor(
  path: Pick<CharacterPath, 'region' | 'ruleset' | 'slug'>,
  origin = SITE_ORIGIN,
): string {
  return `${origin}/guild/${path.region}/${path.ruleset}/${encodeURIComponent(path.slug)}/claim`;
}

/** `/setup` with `next` set to a claim page's path and query. */
export function setupHrefFor(setupPath: string, claimPath: string): string {
  return `${setupPath}?next=${encodeURIComponent(claimPath)}`;
}
