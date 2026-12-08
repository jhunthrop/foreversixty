// web/src/lib/styles/choice.ts
// Where a playstyle choice lives in the browser (survival playstyles spec 3.2): the URL's
// `?style=`, and the guest's choice in localStorage `fs.style.<spec>`. The signed-in character's
// stored `playstyle` is the API's (lib/styles/character-style.ts).
import { STYLE_PARAM, guestStyleKey } from './playstyle';

type Reader = Pick<Storage, 'getItem'>;
type Writer = Pick<Storage, 'setItem'>;

function browserStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined; // storage blocked: the URL alone carries the choice
  }
}

export function urlStyle(search: string): string | null {
  return new URLSearchParams(search).get(STYLE_PARAM);
}

export function readGuestStyle(spec: string, storage: Reader | undefined = browserStorage()): string | null {
  try {
    return storage?.getItem(guestStyleKey(spec)) ?? null;
  } catch {
    return null;
  }
}

/** Stores the choice, the default included (a weaver who goes back to melee stays on melee). */
export function storeGuestStyle(
  spec: string,
  style: string,
  storage: Writer | undefined = browserStorage(),
): void {
  try {
    storage?.setItem(guestStyleKey(spec), style);
  } catch {
    // storage full or blocked: the URL still carries the choice for this visit
  }
}
