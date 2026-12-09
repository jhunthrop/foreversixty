// web/src/lib/ui/hero-art.ts
// The hero card's art (book spec 2.6, 3.5): the existing dusk road camp painting, the 1200 file
// below 640 and the 2400 above. It is laid in after first paint and only once decoded, so the
// card shows its veil over the pad until then and nothing moves. One source for the files.

export const HERO_ART = {
  small: '/art/hero-1200.webp',
  large: '/art/hero-2400.webp',
  /** The width from which the large file is used. */
  largeFrom: 640,
} as const;

/** The custom property the art layer paints (components/tiers/SpecHero.astro). */
export const HERO_ART_PROPERTY = '--hero-art';

export function heroArtSrc(viewportWidth: number): string {
  return viewportWidth >= HERO_ART.largeFrom ? HERO_ART.large : HERO_ART.small;
}

/** Decodes the art for this viewport, then sets it on each layer and marks it ready to fade in. */
export async function showHeroArt(layers: readonly HTMLElement[], viewportWidth: number): Promise<void> {
  if (layers.length === 0) return;
  const src = heroArtSrc(viewportWidth);
  const image = new Image();
  image.src = src;
  await image.decode();
  for (const layer of layers) {
    layer.style.setProperty(HERO_ART_PROPERTY, `url(${src})`);
    layer.dataset.ready = 'true';
  }
}
