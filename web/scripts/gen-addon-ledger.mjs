// web/scripts/gen-addon-ledger.mjs
// The dark ledger's textures for the in-game addon (design/mocks/addon/dark-ledger/10-texture-plan.html):
// media/ledger/*.tga, every one drawn from the approved mocks' own sources so the addon cannot drift from
// them. The metal and enamel cells (buttons, controls, emblems, the rims) are the mocks' classes
// (vendor/ledger.css and addon.css) rendered by Chromium with a transparent page; the grain is the web's
// leather tile (web/public/art/book/leather.webp) made near white for tinting; the torn edge is the web's
// tear-h.svg on the chrome; the gilt corner is vendor/ledger-corner.svg; the seals are the brand's boost
// marks (design/assets/brand/boost-v2) and the LX seal (web/public/art/book/seal.webp).
// gen-addon-icons.mjs calls renderLedger() and lists every file and source in media/MANIFEST.json.
// Each atlas's cells are documented where the addon slices them (Theme.LEDGER in Theme.lua).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

/** Every source the ledger textures read, relative to the repository root. */
export function ledgerSources(root) {
  const mock = path.join(root, 'design/mocks/addon/dark-ledger');
  return {
    ledgerCss: path.join(mock, 'vendor/ledger.css'),
    addonCss: path.join(mock, 'addon.css'),
    corner: path.join(mock, 'vendor/ledger-corner.svg'),
    leather: path.join(root, 'web/public/art/book/leather.webp'),
    tear: path.join(root, 'web/public/art/book/tear-h.svg'),
    seal: path.join(root, 'web/public/art/book/seal.webp'),
    boosts: [1, 2, 3].map((level) => path.join(root, `design/assets/brand/boost-v2/boost-${level}-64.webp`)),
    tokens: path.join(root, 'design/tokens/tokens.json'),
  };
}

/** Texture sides in px (the plan's table). */
export const LEDGER_SIZES = {
  grain: [256, 256],
  tear: [1024, 32],
  glow: [256, 64],
  rimWindow: [64, 64],
  rimPlate: [32, 32],
  rimOrnate: [64, 64],
  giltCorner: [64, 64],
  buttons: [256, 128],
  controls: [256, 128],
  emblems: [256, 128],
  seals: [128, 32],
  sealLx: [64, 64],
};

/** The near-white grain's mean: the leather tile is scaled so its mean lands here, and the addon tints it
 *  with a surface token, so a plate reads within a few levels of its token. */
const GRAIN_MEAN = 242;

/** The ledger's token values the textures bake in (the torn edge's chrome and rim). */
function ledgerColours(tokensFile) {
  const tokens = JSON.parse(readFileSync(tokensFile, 'utf8'));
  return {
    chrome: tokens.color.ledger.surfaceChrome.$value,
    rim: tokens.book.chrome.rim.$value,
  };
}

async function rgbaOf(input) {
  const { data, info } = await input.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

function svgRgba(svg, width) {
  const image = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    background: 'rgba(0,0,0,0)',
  }).render();
  return { data: Buffer.from(image.pixels), width: image.width, height: image.height };
}

/** The web's leather tile, grey and scaled to a near-white mean, opaque, 256 px (the whole tile, so it
 *  repeats without a seam). */
async function grain(file) {
  const [side] = LEDGER_SIZES.grain;
  const { data } = await rgbaOf(sharp(file).resize(side, side, { kernel: 'lanczos3' }));
  for (let i = 0; i < data.length; i += 4)
    data[i] = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum += data[i];
  const scale = GRAIN_MEAN / (sum / (data.length / 4));
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.min(255, Math.round(data[i] * scale));
    data[i] = data[i + 1] = data[i + 2] = v;
    data[i + 3] = 255;
  }
  return data;
}

/** The torn edge under the title bar: the web's tear (its rim and its sheet) on the chrome, with the
 *  contact shadow it casts, 1024 x 32; the sheet's top rows are solid chrome. */
function tear(file, colours) {
  const [width, height] = LEDGER_SIZES.tear;
  const source = readFileSync(file, 'utf8');
  const paths = [...source.matchAll(/<path fill="([^"]+)" d="([^"]+)"/g)];
  if (paths.length !== 2) throw new Error('tear-h.svg: expected the rim and the sheet paths');
  const [rim, sheet] = paths.map((match) => match[2]);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
<defs><filter id="s" x="-5%" y="-50%" width="110%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
<path d="${rim}" fill="#000" fill-opacity=".8" transform="translate(0 3)" filter="url(#s)"/>
<path d="${rim}" fill="${colours.rim}"/><path d="${sheet}" fill="${colours.chrome}"/></svg>`;
  return svgRgba(svg, width).data;
}

/** The candle glow: white, brightest at the top centre, nothing at the edges; drawn additive and tinted. */
function glow() {
  const [width, height] = LEDGER_SIZES.glow;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
<defs><radialGradient id="g" cx=".5" cy="0" r=".5" gradientTransform="translate(.5 0) scale(1 2) translate(-.5 0)">
<stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".45" stop-color="#fff" stop-opacity=".45"/>
<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="${width}" height="${height}" fill="url(#g)"/></svg>`;
  return svgRgba(svg, width).data;
}

/** The gilt corner, its own gilt, top left. */
function giltCorner(file) {
  const [side] = LEDGER_SIZES.giltCorner;
  return svgRgba(readFileSync(file, 'utf8'), side).data;
}

/** A square of `side` px from a webp, resized. */
async function picture(file, side) {
  return (await rgbaOf(sharp(file).resize(side, side, { kernel: 'lanczos3' }))).data;
}

/** The three boost seals side by side in 32 px cells, the fourth cell empty. */
async function seals(files) {
  const [width, height] = LEDGER_SIZES.seals;
  const out = Buffer.alloc(width * height * 4);
  for (const [index, file] of files.entries()) {
    const cell = await picture(file, height);
    for (let y = 0; y < height; y += 1) {
      cell.copy(out, (y * width + index * height) * 4, y * height * 4, (y + 1) * height * 4);
    }
  }
  return out;
}

// The Chromium-drawn cells (the sheets are inlined: a page set from a string cannot load file: URLs) -----------------------------------------------------------------------------

/** A cell: `x`, `y`, `w`, `h` in the atlas, the markup at its own CSS size, and the zoom that brings it
 *  to the cell (the addon draws a 24 px button from a 32 px cell). */
const cell = (x, y, w, h, html, zoom = 1, inset = 0) => ({ x, y, w, h, html, zoom, inset });
const STATES = ['', 'is-hover', 'is-active', 'is-disabled'];
const button = (kind, state, extra = '') =>
  `<span class="btn ${kind} xs ${state}" style="width:48px${extra}"><span class="face"></span></span>`;

/** The atlases as cells. Their maps live in Theme.LEDGER; the two must agree. */
export const ATLASES = {
  // 64 x 32 cells: rows primary, secondary, danger; columns rest, hover, pressed, disabled.
  buttons: ['primary', 'secondary', 'danger'].flatMap((kind, row) =>
    STATES.map((state, col) => cell(col * 64, row * 32, 64, 32, button(kind, state), 32 / 24)),
  ),
  controls: [
    // Row 0: the close square (rest, hover, pressed, disabled); the check off, on, disabled-on; spare.
    ...STATES.map((state, col) =>
      cell(
        col * 32,
        0,
        32,
        32,
        `<span class="btn secondary sq ${state}" style="margin:0"><span class="face"></span></span>`,
        32 / 22,
      ),
    ),
    cell(128, 0, 32, 32, '<span class="check" style="margin:0"></span>', 32 / 20),
    cell(160, 0, 32, 32, '<span class="check is-on" style="margin:0"></span>', 32 / 20),
    cell(192, 0, 32, 32, '<span class="check is-on is-disabled" style="margin:0"></span>', 32 / 20),
    // Row 1: the switch off and on (64 x 32 each); the field, the segmented tray and the raised segment
    // (nine-slices of 32, corners 8); the focus ring (a nine-slice of 32, corners 8).
    cell(0, 32, 64, 32, '<span class="switch" style="width:46px"></span>', 64 / 48, 1),
    cell(64, 32, 64, 32, '<span class="switch is-on" style="width:46px"></span>', 64 / 48, 1),
    cell(
      128,
      32,
      32,
      32,
      '<span class="input" style="width:32px;height:32px;padding:0;box-sizing:border-box"></span>',
    ),
    cell(
      160,
      32,
      32,
      32,
      '<span class="seg" style="width:32px;height:32px;padding:0;box-sizing:border-box"></span>',
    ),
    cell(
      192,
      32,
      32,
      32,
      '<span class="seg" style="width:32px;height:32px;padding:0;box-sizing:border-box;background:none;border:0;box-shadow:none"><span class="opt is-on" style="width:32px;height:32px;padding:0;box-sizing:border-box"></span></span>',
    ),
    cell(
      224,
      32,
      32,
      32,
      '<span style="display:block;width:28px;height:28px;margin:2px;box-sizing:border-box;border:2px solid var(--focus);border-radius:5px"></span>',
    ),
    // Row 2: the meter's track and its white fill (64 x 16 three-slices), the tab underline (64 x 8).
    cell(
      0,
      64,
      64,
      16,
      '<span class="meter" style="width:64px;height:16px;box-sizing:border-box;display:block"></span>',
    ),
    cell(
      64,
      64,
      64,
      16,
      '<span style="display:block;width:64px;height:16px;border-radius:3px;background:linear-gradient(180deg,#fff,#d9d9d9);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -1px 0 rgba(0,0,0,.25)"></span>',
    ),
    cell(
      128,
      64,
      64,
      8,
      '<span style="display:block;width:64px;height:8px;border-radius:2px;background:linear-gradient(180deg,#f7ce8a 0 6px,#7c5c25 6px)"></span>',
    ),
  ],
  emblems: [
    // Row 0: the tier emblems S, A, B, C, D at 48 (letterless: the addon writes the digit or letter).
    ...['s', 'a', 'b', 'c', 'd'].map((metal, col) =>
      cell(
        col * 48,
        0,
        48,
        48,
        `<span class="boss metal-${metal}" style="--b:44px;margin:2px"><b></b></span>`,
      ),
    ),
    // Row 1: the column metals S, A, B, C (32 x 64), then the item socket (a nine-slice of 48, corners 8).
    ...['s', 'a', 'b', 'c'].map((metal, col) =>
      cell(
        col * 32,
        64,
        32,
        64,
        `<span class="tiercell metal-${metal}" style="display:block;width:32px;height:64px;padding:0;box-sizing:border-box"></span>`,
      ),
    ),
    cell(
      128,
      64,
      48,
      48,
      '<span class="ic" style="--s:42px;margin:3px;box-sizing:border-box;display:block;width:42px;height:42px"></span>',
    ),
  ],
  // The rims as nine-slices, centre transparent (the addon fills it with the tinted grain).
  rimWindow: [
    cell(
      0,
      0,
      64,
      64,
      '<span style="display:block;width:58px;height:58px;margin:3px;box-shadow:0 0 0 1px var(--rim-edge),0 0 0 2px #5a4632,0 0 0 3px var(--rim-edge)"></span>',
    ),
  ],
  rimPlate: [
    cell(
      0,
      0,
      32,
      32,
      '<span class="pl" style="display:block;width:28px;height:28px;margin:2px;padding:0;box-sizing:border-box;background:none;box-shadow:0 0 0 1px var(--plate-outline),inset 0 1px 0 rgba(255,222,170,.08),inset 0 -1px 0 rgba(0,0,0,.45)"></span>',
    ),
  ],
  rimOrnate: [
    cell(
      0,
      0,
      64,
      64,
      '<span class="pl lead" style="display:block;width:60px;height:60px;margin:2px;padding:0;box-sizing:border-box;background:var(--rim-ornate) border-box;-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);box-shadow:none"></span><span style="position:absolute;left:2px;top:2px;width:60px;height:60px;box-sizing:border-box;box-shadow:0 0 0 1px var(--plate-outline),inset 0 1px 0 rgba(255,226,170,.14)"></span><span style="position:absolute;left:6px;top:6px;width:52px;height:52px;box-sizing:border-box;border:1px solid rgba(216,178,90,.42);border-radius:2px"></span>',
    ),
  ],
};

/** One HTML page holding every atlas, each in its own box. */
function atlasPage(sources) {
  const boxes = Object.entries(ATLASES)
    .map(([name, cells]) => {
      const [width, height] = LEDGER_SIZES[name];
      const inner = cells
        .map(
          (c) =>
            `<div style="position:absolute;left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px;overflow:hidden">` +
            `<div style="position:absolute;left:0;top:0;zoom:${c.zoom};padding:${c.inset}px">${c.html}</div></div>`,
        )
        .join('');
      return `<div id="atlas-${name}" style="position:relative;width:${width}px;height:${height}px;margin:0 0 8px">${inner}</div>`;
    })
    .join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>${readFileSync(sources.ledgerCss, 'utf8')}</style><style>${readFileSync(sources.addonCss, 'utf8')}</style>
<style>html,body{background:transparent!important;margin:0;padding:0}.btn,.btn>.face{filter:none}</style></head><body>${boxes}</body></html>`;
}

/** The Chromium-drawn atlases as RGBA buffers by name. */
async function renderAtlases(sources) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1, viewport: { width: 400, height: 1200 } });
    await page.setContent(atlasPage(sources), { waitUntil: 'load' });
    const out = {};
    for (const name of Object.keys(ATLASES)) {
      const png = await page.locator(`#atlas-${name}`).screenshot({ omitBackground: true });
      const { data, width, height } = await rgbaOf(sharp(png));
      const [w, h] = LEDGER_SIZES[name];
      if (width !== w || height !== h)
        throw new Error(`${name}: rendered ${width}x${height}, wanted ${w}x${h}`);
      out[name] = data;
    }
    return out;
  } finally {
    await browser.close();
  }
}

/** Every ledger texture by its path under media/, as RGBA with its size: { file: [width, height, rgba] }. */
export async function renderLedger(root) {
  const sources = ledgerSources(root);
  const colours = ledgerColours(sources.tokens);
  const atlases = await renderAtlases(sources);
  const files = {
    'ledger/grain.tga': ['grain', await grain(sources.leather)],
    'ledger/tear-h.tga': ['tear', tear(sources.tear, colours)],
    'ledger/glow.tga': ['glow', glow()],
    'ledger/rim-window.tga': ['rimWindow', atlases.rimWindow],
    'ledger/rim-plate.tga': ['rimPlate', atlases.rimPlate],
    'ledger/rim-ornate.tga': ['rimOrnate', atlases.rimOrnate],
    'ledger/gilt-corner.tga': ['giltCorner', giltCorner(sources.corner)],
    'ledger/buttons.tga': ['buttons', atlases.buttons],
    'ledger/controls.tga': ['controls', atlases.controls],
    'ledger/emblems.tga': ['emblems', atlases.emblems],
    'ledger/seals.tga': ['seals', await seals(sources.boosts)],
    'ledger/seal-lx.tga': ['sealLx', await picture(sources.seal, LEDGER_SIZES.sealLx[0])],
  };
  return Object.fromEntries(
    Object.entries(files).map(([file, [size, rgba]]) => [file, [...LEDGER_SIZES[size], rgba]]),
  );
}

/** The ledger's source files, for the manifest. */
export function ledgerSourceFiles(root) {
  const sources = ledgerSources(root);
  // tokens.json is read for the two baked colours but not hashed: any token edit would mark the media stale.
  return [
    sources.ledgerCss,
    sources.addonCss,
    sources.corner,
    sources.leather,
    sources.tear,
    sources.seal,
    ...sources.boosts,
  ];
}
