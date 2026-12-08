// web/src/lib/sim/gear-layout.ts
// The Gear panel's grid (components/sim/SimGearSection.svelte), shared with the /sim holding state
// (components/sim/SimHolding.svelte), which draws the same empty frame in the same cell so the
// character's gear fills it in place.

/** The frame's width cap, the character page's (CharacterGear), centred in its grid cell under
 *  760 px (the site-column rule keeps auto margins to .page-column and the .measure-* classes). */
export const GEAR_DOLL_WIDTH = 'justify-self-center w-full max-w-[640px]';
/** The frame beside its column once both fit (the report's Gear at the pull). */
export const GEAR_PAIR_GRID =
  'grid gap-5 @min-[760px]:grid-cols-[minmax(0,640px)_minmax(240px,1fr)] @min-[760px]:items-start';
