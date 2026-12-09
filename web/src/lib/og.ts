// web/src/lib/og.ts
// The link preview (round 5, design/specs/2026-11-09-directions.md "Link preview"; dark ledger,
// design/specs/2026-12-08-dark-ledger-components.md): the panel leather with the road art masked
// in from the right (the page head's ArtBleed), the framed plate's double gilt rule around the
// card, our painted seal and "Forever Sixty" in Marcellus, and the fan-made line, so a shared link
// can never read as an official promo. Home's card is the
// brand card (design/mocks/directions/png/og-home.png): the seal beside the name, the fan-made line
// under it, at the foot of the road. Every other card leads with the seal and name, then the page's
// title and its kicker on the fan-made line. Satori cannot read CSS custom properties, so the few
// colours it paints are the tokens' values, named after them (design/tokens/tokens.json).
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { BOOK_ART, FAVICON, OG_ART } from './ui/assets';

const require = createRequire(import.meta.url);
const font = (file: string) => readFile(require.resolve(file));
const marcellus = font('@fontsource/marcellus/files/marcellus-latin-400-normal.woff');
const openSans = font('@fontsource/open-sans/files/open-sans-latin-400-normal.woff');

/** The public file the site serves at `url` (/art/og-art.jpg), as a data URI. */
export async function publicDataUri(url: string, type: string): Promise<string> {
  const bytes = await readFile(path.resolve(process.cwd(), 'public', url.replace(/^\//, '')));
  return `data:${type};base64,${bytes.toString('base64')}`;
}

const art = publicDataUri(OG_ART, 'image/jpeg');
/** The panel leather tile as a PNG (the site serves WebP, which the card's renderer cannot read). */
const leather = (async () => {
  const file = path.resolve(process.cwd(), 'public', BOOK_ART.leather.replace(/^\//, ''));
  const png = await sharp(file).resize(384, 384).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
})();
/** The painted seal at 180 px (the apple-touch icon is the painted seal). */
const seal = publicDataUri(FAVICON.appleTouch, 'image/png');

/** The token values the card paints (satori reads no CSS). */
export const INK = {
  cream: '#f3eee2', // --color-cream
  cream2: '#fcedcf', // --color-cream-2
  text: '#f2e6cf', // --color-text
  muted: '#bdae96', // --color-muted
  raised: '#241a12', // --color-raised, the panel leather
  gilt: 'rgba(216, 178, 90, 0.62)', // --color-gilt, the framed plate's rule
  // The art fades in from the right over the leather, as the page head's ArtBleed does.
  bleed:
    'linear-gradient(90deg, rgba(36, 26, 18, 0.97) 0%, rgba(36, 26, 18, 0.9) 42%, rgba(36, 26, 18, 0.35) 100%)',
  glow: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(255, 196, 130, 0.12), rgba(255, 196, 130, 0))',
} as const;

/** The framed plate's double gilt rule (ui/panel.css .ui-framed), inset from the card's edge. */
export function ledgerFrame(): unknown[] {
  const rule = (inset: number) =>
    box(
      {
        position: 'absolute',
        top: inset,
        left: inset,
        right: inset,
        bottom: inset,
        border: `1px solid ${INK.gilt}`,
      },
      [],
    );
  return [rule(16), rule(22)];
}

/** The card's ground: the leather tile, the candle glow at its top, and the art bled in from the
 *  right (`withArt`), as CSS background layers satori paints. */
export async function ledgerGround(withArt: boolean): Promise<Record<string, unknown>> {
  const layers = withArt
    ? [INK.glow, INK.bleed, `url(${await art})`, `url(${await leather})`]
    : [INK.glow, `url(${await leather})`];
  const sizes = withArt
    ? ['1200px 630px', '1200px 630px', '1200px 630px', '384px 384px']
    : ['1200px 630px', '384px 384px'];
  return {
    backgroundColor: INK.raised,
    backgroundImage: layers.join(', '),
    backgroundSize: sizes.join(', '),
  };
}

/** The seal's size on a page card and on the brand card. */
const SEAL_PX = { page: 88, brand: 116 } as const;

/** Copy on every card: the fan-made line (owner rule: never mistakable for an official page). */
export const OG_FAN_LINE = 'Fan-made player tool for WoW: Forever';

/** The site's own name, which every card carries. */
export const OG_BRAND = 'Forever Sixty';

export interface OgContent {
  title: string;
  kicker: string;
}

/** A card titled with the site's own name (home's) is the brand card: the name is never drawn twice. */
export function ogLayout({ title }: OgContent): 'brand' | 'page' {
  return title === OG_BRAND ? 'brand' : 'page';
}

export const text = (
  fontSize: number,
  color: string,
  children: string,
  extra: Record<string, unknown> = {},
) => ({
  type: 'div',
  props: { style: { fontSize, color, ...extra }, children },
});

export const box = (style: Record<string, unknown>, children: unknown[]) => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});

export const sealImage = async (px: number) => ({
  type: 'img',
  props: { src: await seal, width: px, height: px },
});

async function pageCard({ title, kicker }: OgContent): Promise<unknown[]> {
  return [
    box({ alignItems: 'center', gap: 22 }, [
      await sealImage(SEAL_PX.page),
      text(40, INK.cream2, OG_BRAND, { fontFamily: 'Marcellus' }),
    ]),
    box({ flexDirection: 'column' }, [
      text(76, INK.cream, title, { fontFamily: 'Marcellus', lineHeight: 1.05, letterSpacing: -1 }),
      // No eyebrow over the title: the page's kind rides the fan-made line (ai-slop, round 5).
      text(24, INK.muted, `${kicker} · ${OG_FAN_LINE}`, { marginTop: 22 }),
    ]),
  ];
}

async function brandCard(): Promise<unknown[]> {
  return [
    box({ flexGrow: 1 }, []),
    box({ alignItems: 'center', gap: 26 }, [
      await sealImage(SEAL_PX.brand),
      box({ flexDirection: 'column' }, [
        text(64, INK.cream2, OG_BRAND, { fontFamily: 'Marcellus', lineHeight: 1.1, letterSpacing: -1 }),
        text(24, INK.muted, OG_FAN_LINE, { marginTop: 8 }),
      ]),
    ]),
  ];
}

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** A satori tree painted to the 1200 by 630 PNG every link preview is. */
export async function renderCardPng(root: unknown): Promise<Uint8Array<ArrayBuffer>> {
  const svg = await satori(root as Parameters<typeof satori>[0], {
    ...OG_SIZE,
    fonts: [
      { name: 'Marcellus', data: await marcellus, weight: 400, style: 'normal' },
      { name: 'Open Sans', data: await openSans, weight: 400, style: 'normal' },
    ],
  });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: OG_SIZE.width } }).render().asPng();
  // Buffer is typed as Uint8Array<ArrayBufferLike>, which the DOM lib's BodyInit no
  // longer accepts (it wants Uint8Array<ArrayBuffer>). Uint8Array.from copies into a
  // fresh ArrayBuffer-backed array so `new Response(png)` type-checks at the call site.
  return Uint8Array.from(png);
}

export async function renderOg(content: OgContent): Promise<Uint8Array<ArrayBuffer>> {
  return renderCardPng({
    type: 'div',
    props: {
      style: {
        ...OG_SIZE,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        padding: 64,
        ...(await ledgerGround(true)),
        fontFamily: 'Open Sans',
      },
      children: [
        ...ledgerFrame(),
        ...(ogLayout(content) === 'brand' ? await brandCard() : await pageCard(content)),
      ],
    },
  });
}
