// web/src/lib/ui/hero-art.ts
// The painted art (book spec 2.6, 3.5, 3.14): the hero card's dusk road camp and the raid plaque's
// cave, the small file below 640 and the large above. Each is laid in after first paint and only
// once decoded, through its own custom property, so the card shows its veil over the pad until
// then and nothing moves. One source for the files.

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

/** The raid plaque's cave (ui/Frame.svelte `art="cave"`). */
export const RAID_ART = {
  small: '/art/cave-800.webp',
  large: '/art/cave-1600.webp',
  largeFrom: 640,
  property: '--raid-art',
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
