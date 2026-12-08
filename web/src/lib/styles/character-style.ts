// web/src/lib/styles/character-style.ts
// The signed-in character's side of a playstyle (survival playstyles spec 3.2 step 2 and 9.4):
// GET /v1/me carries each character's resolved `playstyle` and `playstyle_source`; only a
// `saved` choice is step 2, the talent points feed step 4's inference. A choice is written with
// PATCH /v1/characters/{region}/{ruleset}/{name} { playstyle }.
import { API_BASE_URL } from '../planner/config';
import { requestEnvelope } from '../account/api';
import type { Me, MeCharacter } from '../account/me-types';
import type { CurrentCharacter } from '../current-character';
import { readGuestStyle, storeGuestStyle, urlStyle } from './choice';
import { resolveStyle, type ResolvedStyle, type StyleInputs } from './playstyle';

/** The account's character the header selector points at (an `armory` pointer's ref is its key). */
export function selectedCharacter(
  me: Pick<Me, 'characters'> | null,
  current: Pick<CurrentCharacter, 'source' | 'ref'> | null,
): MeCharacter | undefined {
  if (me === null || current === null || current.source !== 'armory') return undefined;
  return me.characters.find((character) => character.key === current.ref);
}

/** What the character adds to the resolution: its saved choice and its talent points. */
export function characterStyleInputs(character: MeCharacter | undefined): {
  saved: string | null;
  points?: readonly number[];
} {
  if (character === undefined) return { saved: null };
  const saved = character.playstyle_source === 'saved' ? (character.playstyle ?? null) : null;
  const points = character.build?.talents?.points;
  return points === undefined ? { saved } : { saved, points };
}

export function characterPath(character: Pick<MeCharacter, 'region' | 'ruleset' | 'name'>): string {
  return `/v1/characters/${[character.region, character.ruleset, character.name].map(encodeURIComponent).join('/')}`;
}

type Request = typeof requestEnvelope;

/** Stores the choice on the character; false when the API refuses it (the guest key and the URL
 *  still carry it, so the press never fails). */
export async function saveCharacterStyle(
  character: Pick<MeCharacter, 'region' | 'ruleset' | 'name'>,
  style: string,
  request: Request = requestEnvelope,
  apiBase: string = API_BASE_URL,
): Promise<boolean> {
  try {
    await request(characterPath(character), apiBase, { method: 'PATCH', body: { playstyle: style } });
    return true;
  } catch {
    return false;
  }
}

/** The style a page shows once the signed-in character is known (section 3.2, all five steps). */
export async function resolvePageStyle(
  spec: string,
  input: Omit<StyleInputs, 'url' | 'saved' | 'guest' | 'points'>,
): Promise<{ resolved: ResolvedStyle; character?: MeCharacter }> {
  const [{ fetchMeOnce }, { readCurrent }] = await Promise.all([
    import('../account/api'),
    import('../current-character'),
  ]);
  const me = await fetchMeOnce().catch(() => null);
  const character = selectedCharacter(me, readCurrent());
  const resolved = resolveStyle({
    ...input,
    url: urlStyle(window.location.search),
    guest: readGuestStyle(spec),
    ...characterStyleInputs(character),
  });
  return character === undefined ? { resolved } : { resolved, character };
}

/** A press: the guest key always, and the character's stored choice when one is selected. */
export function rememberStyle(spec: string, style: string, character: MeCharacter | undefined): void {
  storeGuestStyle(spec, style);
  if (character !== undefined) void saveCharacterStyle(character, style);
}
