// web/src/lib/bis/follow-hold.ts
// The BiS page's pending mark (html[data-bis-pending]) and its follow value, in a module with no
// imports: the page's eagerly loaded script (follow-selector-client.ts) reads it, and must stay a
// few hundred bytes. page-pending.ts's head script writes it.

export const PENDING_ATTRIBUTE = 'data-bis-pending';
/** The pending mark's value when only the selected character's band holds the page. */
export const PENDING_FOLLOW = 'follow';

/** html[data-bis-follow]: the head script found the selected character at another band. */
export const FOLLOW_ATTRIBUTE = 'data-bis-follow';

/** True when the head script's follow hint fired for this page load. */
export function followHinted(doc: Document = document): boolean {
  return doc.documentElement.hasAttribute(FOLLOW_ATTRIBUTE);
}

/** Releases the page when only the follow hint held it (the character keeps the default band);
 *  a hold for a URL state or a remembered Sources choice stays for the island to lift. */
export function releaseFollowHold(doc: Document = document): void {
  if (doc.documentElement.getAttribute(PENDING_ATTRIBUTE) === PENDING_FOLLOW)
    doc.documentElement.removeAttribute(PENDING_ATTRIBUTE);
}
