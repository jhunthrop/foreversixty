// Every hand-off link into the simulator, in one place (docs/superpowers/specs/
// 2026-09-21-one-product-design.md section 2): a BiS set, an addon export, a fight-sourced character (whole
// fight or one combatant) and a stored character. No other module composes one of these paths
// by hand.
import { defaultSimState, simSearch, withSimState } from './sim/url';

/** A BiS set (the raid build in the band's gear), opened in the simulator as a bare code. */
export function simCodeHref(code: string): string {
  return `/sim?code=${encodeURIComponent(code)}`;
}

/** An addon export, opened in the simulator as what it is: an addon export (its badge says
 *  so), not a code somebody typed. Carries the export in `code` because it is far longer than a
 *  `ref` may be. */
export function simExportHref(code: string): string {
  return `/sim?source=addon&code=${encodeURIComponent(code)}`;
}

/**
 * `<report>:<fight>` when `guid` is omitted (the existing whole-fight "Sim this fight"
 * link's own ref shape), extended to `<report>:<fight>:<guid>` when it is given — the
 * combatant GUID exactly as the report's roster carries it. Lane B's `fromLoggedFight`
 * reads the optional third part and falls back to today's first-dps rule when absent.
 */
export function simFightHref(reportId: string, fightIndex: number, guid?: string): string {
  const ref = guid === undefined ? `${reportId}:${fightIndex}` : `${reportId}:${fightIndex}:${guid}`;
  return `/sim?source=fight&ref=${encodeURIComponent(ref)}`;
}

/** A stored character, by key (spec 2026-09-22 §3.4): loads through the sim's own
 *  `?source=armory&ref=` bootstrap (`store.svelte.ts`'s `bootstrapSource`), which resolves
 *  whichever source the API actually holds -- `'addon'` or `'blizzard'` -- with no extra
 *  fetch needed to build this href, unlike `simExportHref`, which needs the FS1 string
 *  itself. Used where a whole list of characters needs a working "Open in
 *  simulator" link without one `sim-input` fetch per row (`CharacterRowLink.svelte`,
 *  `LandingState.svelte`'s own row link already builds the identical URL by hand). */
export function simArmoryHref(characterKey: string): string {
  return `/sim${simSearch(withSimState(defaultSimState(), { source: 'armory', ref: characterKey }))}`;
}

/** A character the reader is viewing (another player's character page), in the simulator: its
 *  stored gear, talents, race, level and spec through the `?source=armory` bootstrap, with
 *  `keep=1` so the load leaves the reader's own header character alone. */
export function simViewedCharacterHref(characterKey: string): string {
  return `/sim${simSearch(withSimState(defaultSimState(), { source: 'armory', ref: characterKey, keep: true }))}`;
}

/** A report's "Sim this fight": the fight in compare mode, scoped to the player on screen when
 *  there is one (`guid`), else the fight's own first-DPS rule; `keep=1` as above. */
export function simCompareFightHref(reportId: string, fightIndex: number, guid?: string): string {
  const ref = guid === undefined ? `${reportId}:${fightIndex}` : `${reportId}:${fightIndex}:${guid}`;
  return `/sim${simSearch(withSimState(defaultSimState(), { source: 'fight', ref, mode: 'compare', keep: true }))}`;
}
