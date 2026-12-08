// web/src/lib/bis/follow-selector-run.ts
// Carries out `decideBisFollow` on a BiS spec page: reads the page's own state from the DOM,
// resolves the selected character, then either updates faction and band the way the band tabs
// do (the faction radio and the `#band-<faction>-<band>` hash) or moves to the character's page.
// Loaded by follow-selector-client.ts on the first pointer change, or at load when the head
// script's follow hint fired (page-pending.ts), not with the page: it pulls in the account API,
// the hero-character lookup and the upgrades loader.
import { heroCharacter } from '../account/hero-character';
import { fetchMeOnce, type Me } from '../account/api';
import { specKeyForCharacter } from '../home/upgrades-loader';
import { readCurrent, type CurrentCharacter } from '../current-character';
import { classSlugFromName } from '../report/tree-sizes';
import { decideBisDefault, decideBisFollow, type BisPageState, type SelectedTarget } from './follow-selector';
import { MIN_BAND } from './hover';
import { peekPendingShow, sendBisShow } from './show-event';
import { releaseFollowHold } from './follow-hold';
import type { Faction } from './types';

/** The page's island publishes the shown faction and band on its root (`data-bis-faction`,
 *  `data-bis-band`) and listens for `bis:show`, so this module never reaches into its markup. */

/** What the page shows, or is about to: a show sent before the island mounted counts as shown. */
function readPageState(root: HTMLElement): BisPageState {
  const pending = peekPendingShow(root);
  if (pending !== undefined) return { specKey: root.dataset.bisSpec ?? '', ...pending };
  const faction: Faction = root.dataset.bisFaction === 'horde' ? 'horde' : 'alliance';
  const band = Number(root.dataset.bisBand);
  return {
    specKey: root.dataset.bisSpec ?? '',
    faction,
    band: Number.isFinite(band) && band > 0 ? band : MIN_BAND,
  };
}

function targetOf(current: CurrentCharacter, me: Me | null): SelectedTarget {
  const character = me === null ? null : heroCharacter(current, me.characters);
  if (character === null) return { classSlug: current.classSlug };
  return {
    classSlug: classSlugFromName(character.class ?? ''),
    specKey: specKeyForCharacter(character),
    level: character.level,
    faction: character.faction,
  };
}

async function selectedTarget(onFresh?: (target: SelectedTarget) => void): Promise<SelectedTarget | null> {
  const current = readCurrent();
  if (current === null) return null;
  const me = await fetchMeOnce(undefined, onFresh && ((fresh) => onFresh(targetOf(current, fresh))));
  return targetOf(current, me);
}

function showBand(root: HTMLElement, faction: Faction, band: number): void {
  sendBisShow(root, { faction, band });
}

export async function follow(root: HTMLElement): Promise<void> {
  const target = await selectedTarget();
  if (target === null) return;
  const action = decideBisFollow(readPageState(root), target);
  if (action.kind === 'navigate') window.location.assign(action.href);
  else if (action.kind === 'update') showBand(root, action.faction, action.band);
}

function applyDefault(root: HTMLElement, target: SelectedTarget): void {
  const action = decideBisDefault(readPageState(root), target);
  if (action.kind === 'update') showBand(root, action.faction, action.band);
  // A show the island has yet to draw keeps the hold; the island lifts it once drawn.
  else if (peekPendingShow(root) === undefined) releaseFollowHold();
}

/**
 * At load with no band in the URL: the selected character's band and faction, never another page.
 * Read from the cached account first (the head script's hint used the same cache), then once more
 * when the background revalidation answers something different: only a changed answer redraws.
 */
export async function followDefault(root: HTMLElement): Promise<void> {
  const target = await selectedTarget((fresh) => applyDefault(root, fresh));
  if (target === null) {
    releaseFollowHold();
    return;
  }
  applyDefault(root, target);
}
