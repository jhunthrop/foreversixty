// web/src/lib/og-tier.ts
// The tier list's link preview (owner 2026-11-13: a shared /tiers link shows the list itself, not
// the generic page card). The panel leather in the framed plate's double gilt rule (dark ledger),
// not the road art: the page's title and role with the seal and the name across the top, the page's
// meta line, then the list on its tray as the page draws it, each tier a strip led by its letter in
// its metal (S gilt, A silver, B bronze, C umber), each spec its ringed crest and its full name in
// its class colour.
// The meta line and the Updated stamp are the page's own. Colours are read from the generated
// tokens (src/styles/tokens.css), since satori reads no CSS.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import type { TierCardGroup, TierCardModel, TierCardSpec } from './tiers/tier-card';
import type { TierLetter } from './tiers/tier-rules';
import { crestImage as classCrest } from './class-crest';
import { FACTION_BAR_COLOR, factionLogoSrc } from './faction-mark';
import { INK, OG_BRAND, OG_SIZE, box, ledgerFrame, ledgerGround, renderCardPng, sealImage, text } from './og';

const TOKENS_CSS = readFileSync(path.resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');

/** A generated token's value (`--color-class-mage` -> `#3fc7eb`); a missing one fails the build. */
export function tokenValue(name: string): string {
  const match = new RegExp(`${name}:\\s*([^;]+);`).exec(TOKENS_CSS);
  if (match === null) throw new Error(`og-tier: no token ${name} in src/styles/tokens.css`);
  return match[1]!.trim();
}

/** Each letter's metal, the page's tier plates (ui/tier-plate.css): S gilt, A silver, B bronze, C
 *  and D umber. */
const LETTER_TOKEN: Readonly<Record<TierLetter, string>> = {
  S: '--color-tier-s',
  A: '--color-tier-a',
  B: '--color-tier-b',
  C: '--color-tier-c',
  D: '--color-tier-c',
};

const PANEL = {
  bg: tokenValue('--color-bg'),
  tray: tokenValue('--color-pressed'),
  line: tokenValue('--rule-gilt'),
  muted: tokenValue('--color-muted'),
  text: tokenValue('--color-text'),
} as const;

/** The card's grid: the head (title, role, faction, seal and name) and the meta line over the list. */
const PAD = 44;
const TOP_PAD = 40;
const HEAD_GAP = 22;
/** The head's height as drawn (the 56 px title line, its gap, the 22 px meta line). */
const HEAD_PX = 106;
const LETTER_WIDTH = 56;
const CELL_GAP = 8;
const NAME_PX = 18;
/** A strip line's height: the crest plus its breathing room, held between these so a long list
 *  shrinks to fit the card and a short one never balloons. */
const LINE_PX = { max: 48, min: 34 } as const;
const CREST_INSET = 10;
/** The faction crest beside the role, the page's faction label (book spec 3.5). */
const FACTION_CREST_PX = 34;
/** A ranked list (tanks, healers: a handful of rows, no letters) draws one spec a row, larger. */
const RANKED = { crest: 52, name: 30, rankWidth: 64 } as const;
/** Specs per strip line: four keep the longest name ("Beast Mastery Hunter") on one line and the
 *  whole damage list inside the card. */
const PER_LINE = 4;
const LIST_WIDTH = OG_SIZE.width - PAD * 2;
/** The list's inner padding beside the cells, and the tray's own top and foot. */
const CELLS_PAD = 12;
const TRAY_PAD = 4;
const CELL_WIDTH = Math.floor((LIST_WIDTH - LETTER_WIDTH - 2 * CELLS_PAD) / PER_LINE);
/** The tray's height: the card less its padding and the head. */
const TRAY_PX = OG_SIZE.height - TOP_PAD - PAD - HEAD_PX - HEAD_GAP;

function classColour(slug: string): string {
  return tokenValue(`--color-class-${slug}`);
}

/** A public WebP as a PNG data URI at twice its drawn size: the card's renderer reads no WebP. */
async function pngUri(src: string, px: number): Promise<string> {
  const file = path.resolve(process.cwd(), 'public', src.replace(/^\//, ''));
  const png = await sharp(file)
    .resize(px * 2, px * 2)
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

/** The class's HD crest as a PNG data URI. */
async function crestUri(slug: string, px: number): Promise<string> {
  const crest = classCrest(slug, px);
  if (!crest.known) throw new Error(`og-tier: no crest for class ${slug}`);
  return pngUri(crest.src, px);
}

function crestImage(slug: string, uri: string, px: number): unknown {
  return {
    type: 'img',
    props: {
      src: uri,
      width: px,
      height: px,
      style: { borderRadius: 999, border: `2px solid ${classColour(slug)}`, backgroundColor: PANEL.bg },
    },
  };
}

async function specCell(spec: TierCardSpec, linePx: number): Promise<unknown> {
  const crestPx = linePx - CREST_INSET;
  return box({ alignItems: 'center', gap: CELL_GAP, width: CELL_WIDTH, height: linePx }, [
    crestImage(spec.classSlug, await crestUri(spec.classSlug, crestPx), crestPx),
    text(NAME_PX, classColour(spec.classSlug), spec.name, { whiteSpace: 'nowrap' }),
  ]);
}

/** The strip lines a lettered list takes, and the line height that fits them in the tray. */
export function stripLinePx(groups: readonly TierCardGroup[]): number {
  const lines = groups.reduce((sum, group) => sum + Math.ceil(group.specs.length / PER_LINE), 0);
  const fit = Math.floor((TRAY_PX - 2 * TRAY_PAD - groups.length) / Math.max(lines, 1));
  return Math.max(LINE_PX.min, Math.min(LINE_PX.max, fit));
}

function rule(last: boolean): string {
  return last ? 'none' : `1px solid ${PANEL.line}`;
}

/** One letter's strip on the damage list: the letter, then its specs four to a line. */
async function letterStrip(
  letter: TierLetter,
  specs: readonly TierCardSpec[],
  last: boolean,
  linePx: number,
): Promise<unknown> {
  const cells = await Promise.all(specs.map((spec) => specCell(spec, linePx)));
  return box({ alignItems: 'stretch', borderBottom: rule(last), flexGrow: specs.length }, [
    box({ width: LETTER_WIDTH, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }, [
      text(40, tokenValue(LETTER_TOKEN[letter]), letter, { fontFamily: 'Marcellus' }),
    ]),
    box({ flexWrap: 'wrap', alignContent: 'center', padding: `2px ${CELLS_PAD}px`, flexGrow: 1 }, cells),
  ]);
}

/** One spec's row on a ranked list: its rank as the page prints it, its crest, its name and the
 *  figure the list is sorted on. */
async function rankedRow(spec: TierCardSpec, last: boolean): Promise<unknown> {
  return box(
    { alignItems: 'center', gap: 18, borderBottom: rule(last), flexGrow: 1, padding: `0 ${CELLS_PAD}px` },
    [
      text(RANKED.name - 4, PANEL.muted, spec.rank, {
        width: RANKED.rankWidth,
        justifyContent: 'center',
      }),
      crestImage(spec.classSlug, await crestUri(spec.classSlug, RANKED.crest), RANKED.crest),
      text(RANKED.name, classColour(spec.classSlug), spec.name, { flexGrow: 1 }),
      text(RANKED.name - 4, PANEL.text, spec.figure ?? '', { paddingRight: CELLS_PAD }),
    ],
  );
}

/** The list's rows: a strip per letter, or a row per spec on a list without letters. */
async function listRows(groups: readonly TierCardGroup[]): Promise<unknown[]> {
  const linePx = stripLinePx(groups);
  const nested = await Promise.all(
    groups.map(async (group, index) => {
      const lastGroup = index === groups.length - 1;
      if (group.letter !== null) return [await letterStrip(group.letter, group.specs, lastGroup, linePx)];
      return Promise.all(
        group.specs.map((spec, at) => rankedRow(spec, lastGroup && at === group.specs.length - 1)),
      );
    }),
  );
  return nested.flat();
}

/** The faction label as the site draws it: the ringed crest, then the name. */
async function factionLabel(model: TierCardModel): Promise<unknown> {
  const ring = FACTION_BAR_COLOR[model.faction];
  return box({ alignItems: 'center', gap: 8 }, [
    {
      type: 'img',
      props: {
        src: await pngUri(factionLogoSrc(model.faction), FACTION_CREST_PX),
        width: FACTION_CREST_PX,
        height: FACTION_CREST_PX,
        style: { borderRadius: 999, border: `2px solid ${ring}`, backgroundColor: PANEL.bg },
      },
    },
    text(32, INK.cream2, model.factionName, { fontFamily: 'Marcellus' }),
  ]);
}

async function head(model: TierCardModel): Promise<unknown> {
  return box({ flexDirection: 'column', gap: 10, height: HEAD_PX, flexShrink: 0 }, [
    box({ alignItems: 'center', justifyContent: 'space-between' }, [
      box({ alignItems: 'center', gap: 20 }, [
        text(56, INK.cream, model.title, { fontFamily: 'Marcellus', letterSpacing: -1 }),
        text(32, INK.cream2, `${model.role} ·`, { fontFamily: 'Marcellus' }),
        await factionLabel(model),
      ]),
      box({ alignItems: 'center', gap: 14 }, [
        await sealImage(56),
        text(28, INK.cream2, OG_BRAND, { fontFamily: 'Marcellus' }),
      ]),
    ]),
    text(22, PANEL.text, model.meta),
  ]);
}

export async function renderTierOg(model: TierCardModel): Promise<Uint8Array<ArrayBuffer>> {
  const strips = await listRows(model.groups);
  return renderCardPng({
    type: 'div',
    props: {
      style: {
        ...OG_SIZE,
        display: 'flex',
        flexDirection: 'column',
        gap: HEAD_GAP,
        position: 'relative',
        padding: `${TOP_PAD}px ${PAD}px ${PAD}px`,
        ...(await ledgerGround(false)),
        fontFamily: 'Open Sans',
      },
      children: [
        ...ledgerFrame(),
        await head(model),
        box(
          {
            flexDirection: 'column',
            flexGrow: 1,
            backgroundColor: PANEL.tray,
            border: `1px solid ${PANEL.line}`,
            borderRadius: 6,
            padding: `${TRAY_PAD}px 0`,
            height: TRAY_PX,
            overflow: 'hidden',
          },
          strips,
        ),
      ],
    },
  });
}
