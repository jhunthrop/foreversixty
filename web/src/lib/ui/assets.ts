// web/src/lib/ui/assets.ts
// The one module that names the site's design assets (owner 2026-11-09: one texture set, one art
// set, one seal set, referenced through one manifest). The files live in web/public/art and are
// written by tools/art/build_art.py from the owner's sources in design/assets; a page or
// component imports a constant from here and never hard-codes a path.
// Generated art is the owner's explicit choice (2026-11-09): background only, never captioned as
// a screenshot (design/specs/2026-11-09-directions.md, round 5).

import { isRealIcon } from '../icons/placeholder';
import { dataUrl } from '../planner/load';

const DIR = '/art';

/**
 * The one url of a game icon: the build's HD icon file (data/builds/<build>/icons/<stem>.webp),
 * or null when there is none to draw (no stem, an empty one, or the client's red question mark
 * placeholder), so every surface draws its socket or nothing instead (2026-11-04: the "?" leaked
 * wherever a caller skipped the check). No page or component builds an icon path by hand
 * (icon-guard.test.ts).
 */
export function iconUrl(build: string, stem: string | null | undefined): string | null {
  return isRealIcon(stem) ? dataUrl(build, `icons/${stem}.webp`) : null;
}

/** iconUrl for a stem a generated catalogue guarantees (a spec's tab icon, a role's icon): it
 *  throws on a missing or placeholder stem, so a broken catalogue fails the build, never a page. */
export function catalogueIconUrl(build: string, stem: string): string {
  const url = iconUrl(build, stem);
  if (url === null) throw new Error(`catalogue icon "${stem}" is not a real icon`);
  return url;
}

/** One art file at the widths the build writes: the phone width, then the desktop width. */
export interface ResponsiveArt {
  readonly phone: string;
  readonly desktop: string;
  /** The width below which the phone file is enough (CSS px). */
  readonly breakpoint: number;
}

const art = (name: string, phone: number, desktop: number): ResponsiveArt => ({
  phone: `${DIR}/${name}-${phone}.webp`,
  desktop: `${DIR}/${name}-${desktop}.webp`,
  breakpoint: 768,
});

/** The book's textures (spec 2026-12-08-book-redesign.md 2.6), written by
 *  design/mocks/web/torn-nav/export_book.py, and the chrome leather by
 *  design/mocks/web/dark-ledger/make_leather.mjs (from panel.webp, its source); styles/book.css paints
 *  them. The leather is the chrome's and every panel's; it is preloaded, and Base.astro decodes the
 *  desk and the leather before the desk's tiles fade in. The paper is the nav's Boost card's alone. */
export const BOOK_ART = {
  leather: `${DIR}/book/leather.webp`,
  paper: `${DIR}/book/paper.webp`,
  desk: `${DIR}/book/desk.webp`,
} as const;

/** A paperdoll slot's traced glyph (book spec 4.3, `art/book/slot-glyphs/<slot>.svg`): an empty
 *  slot shows it at 35% parchment. One file per slot of lib/ui/paperdoll-slots.json. */
export function slotGlyphUrl(slot: string): string {
  return `${DIR}/book/slot-glyphs/${slot}.svg`;
}

/** The home hero, the camp road at dusk. */
export const HERO_ART = art('hero', 1200, 2400);
/** Behind the raid plaque: the cave mouth and its lava glow. */
export const CAVE_ART = art('cave', 800, 1600);
/** The link preview's background, 1200 x 630 (lib/og.ts). */
export const OG_ART = `${DIR}/og-art.jpg`;

/** The paperdoll frame (paperdoll_asset.py: real alpha, the owner's band in the centre). */
export const PAPERDOLL_FRAME = {
  x1: `${DIR}/paperdoll-frame@1x.webp`,
  x2: `${DIR}/paperdoll-frame@2x.webp`,
  /** The frame's intrinsic size at 2x, for the aspect ratio. */
  width: 1774,
  height: 2222,
} as const;

/** The favicons, at the site root where browsers look for them. */
export const FAVICON = {
  /** The tiny bold flat seal, the tab's icon wherever SVG favicons work. */
  svg: '/favicon.svg',
  /** The flat seal rendered at 16, 32 and 48 px, for the rest. */
  ico: '/favicon.ico',
  appleTouch: '/apple-touch-icon.png',
} as const;

/** The guild support levels a painted badge exists for (design/assets/brand/boost). */
export type BoostLevel = 1 | 2 | 3;
