// web/src/lib/bis/band-top.ts
// A band's own top level, in a module with no Node imports: lib/bis/rotation-view.ts reads build
// files from disk at load, so a browser island that only needs this number (sim-link, the BiS page
// model) must import it from here, never from rotation-view.

/** The band's own top level (spec §4.C.3): `band + 9` for every band but the last, which is
 *  already the top of the leveling range. */
export function bandTopLevel(band: number): number {
  return band === 60 ? 60 : band + 9;
}
