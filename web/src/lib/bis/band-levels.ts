// web/src/lib/bis/band-levels.ts
// The BiS level bands' one definition. Raid first (ruling 4): BiS is level 60 only, so the one band
// is 60; an older file's leveling bands stay off the page (page-server.ts). No imports, so every
// BiS module (hover.ts, page-state.ts, band-path.ts) can read it without an import cycle.
export const MIN_BAND = 60;
export const MAX_BAND = 60;
export const BAND_STEP = 10;
/** The level cap: a character at it reads the level-60 band. */
export const MAX_LEVEL = 60;
