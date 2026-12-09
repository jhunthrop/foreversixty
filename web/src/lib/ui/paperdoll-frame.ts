// web/src/lib/ui/paperdoll-frame.ts
// The paperdoll in the gilt language (ui/PaperdollFrame.svelte; dark ledger mocks 06-paperdoll and
// 02c-phone-bis): the widths its forms switch at, and its medallion. The slots and their order are
// lib/gear/slots.ts.
import { SEAL } from './seal';

/** From this frame width every socket carries its item's name and source beside it. */
export const NAMED_FRAME_PX = 860;
/** Under this frame width (a phone) the slots follow the frame as a list of rows. */
export const PHONE_FRAME_PX = 440;

/** The medallion's image: the character's Battle.net head render when there is one, else the LX
 *  seal's disc. A render that failed to load (`failed`, e.g. a 403) falls back to the seal in the
 *  same box. A page that names a spec shows that spec's crest instead of the seal (the frame's
 *  `crest`). */
export function medallionSrc(avatar: string | null | undefined, failed = false): string {
  return avatar && !failed ? avatar : SEAL.painted256;
}
