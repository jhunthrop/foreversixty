// web/src/lib/ui/seal.ts
// The oxblood LX seal's files (design/specs/2026-12-08-book-redesign.md sections 0 and 2.6), apart
// from the asset manifest so a light island (the crest's fallback in the select list) never pulls in
// the manifest's data loader. design/mocks/web/torn-nav/export_book.py writes them.
const DIR = '/art/book';

/** The flat trace (lx-seal-flat-v5) at 24 px and below and as the favicon; the painted seal
 *  (lx-seal-v5) above, its 176 px file up to 88 CSS px and the 256 px file beyond. */
export const SEAL = {
  flat: `${DIR}/seal-flat.svg`,
  painted: `${DIR}/seal.webp`,
  painted256: `${DIR}/seal-256.webp`,
} as const;

/** The flat seal up to 24 CSS px. */
const FLAT_MAX_PX = 24;
/** The 176 px file covers up to 88 CSS px at 2x; above it the 256. */
const PAINTED_MAX_PX = 88;

/** The seal file for a rendered size in CSS px. */
export function sealFor(size: number): string {
  if (size <= FLAT_MAX_PX) return SEAL.flat;
  return size <= PAINTED_MAX_PX ? SEAL.painted : SEAL.painted256;
}
