// web/src/lib/ui/hero-art.ts
// The painted art (book spec 2.6, 3.5, 3.14; dark ledger spec 22): the hero card's dusk road camp
// and the tier list's golden-hour landscape band, the small file below 640 and the large above.
// The hero art is laid in after first paint and only once decoded, through its own custom property,
// so the card shows its veil over the pad until then and nothing moves; the landscape is ArtBleed's
// (ui/ArtBleed.astro). One source for the files. All of it is AI-generated (Nano Banana), never
// licensed or hand-painted art.

export interface ArtSet {
  readonly small: string;
  readonly large: string;
  /** The width from which the large file is used. */
  readonly largeFrom: number;
  /** The custom property the art layer paints. */
  readonly property: string;
}

/** The hero card's art (components/tiers/SpecHero.astro). */
export const HERO_ART = {
  small: '/art/hero-1200.webp',
  large: '/art/hero-2400.webp',
  largeFrom: 640,
  property: '--hero-art',
} as const satisfies ArtSet;

/** The tier list's head band (ui/ArtBleed.astro): the golden-hour landscape cut from the owner's
 *  dark ledger reference render (Nano Banana) by design/mocks/web/dark-ledger/cut_header_art.mjs.
 *  One 1x file, about 1200 CSS px: soft on a high-density screen until a 2x is painted. */
export const LANDSCAPE_ART = {
  small: '/art/landscape-1x.webp',
  large: '/art/landscape-1x.webp',
  largeFrom: 0,
  property: '--bleed-src',
} as const satisfies ArtSet;

/** The guild pages' head band (ui/ArtBleed.astro in components/guild/GuildRoute.astro): the cave
 *  mouth at dusk, its glow at the right where the band is opaque. AI-generated (Nano Banana). */
export const CAVE_ART = {
  small: '/art/cave-800.webp',
  large: '/art/cave-1600.webp',
  largeFrom: 640,
  property: '--bleed-src',
} as const satisfies ArtSet;

export function artSrc(art: ArtSet, viewportWidth: number): string {
  return viewportWidth >= art.largeFrom ? art.large : art.small;
}

/** Decodes the art for this viewport, then sets it on each layer and marks it ready to fade in. */
export async function showArt(
  art: ArtSet,
  layers: readonly HTMLElement[],
  viewportWidth: number,
): Promise<void> {
  if (layers.length === 0) return;
  const src = artSrc(art, viewportWidth);
  const image = new Image();
  image.src = src;
  await image.decode();
  for (const layer of layers) {
    layer.style.setProperty(art.property, `url(${src})`);
    layer.dataset.ready = 'true';
  }
}
