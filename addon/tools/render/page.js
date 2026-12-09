// addon/tools/render/page.js
// Runs in Chromium for render.mjs: lays a dump's frames out as the client does and paints them on a
// canvas. window.renderBoard({ dump, assets, items, scale }) answers { png, warnings }.
//
// Layout follows the client: an anchor puts one of a region's nine points on a point of another region
// (the parent when none is named), offsets in the region's own scale with y up; two anchors on opposite
// sides fix the size between them, else the region's own size counts, and a font string with no size of
// its own takes its text's. Paint order is strata, frame level, the frame, then its regions by layer
// (BACKGROUND, BORDER, ARTWORK, OVERLAY; HIGHLIGHT only under the cursor, so never here), sublevel and the
// order they were made.
(() => {
  const STRATA = ['BACKGROUND', 'LOW', 'MEDIUM', 'HIGH', 'DIALOG', 'FULLSCREEN', 'FULLSCREEN_DIALOG', 'TOOLTIP'];
  const LAYERS = ['BACKGROUND', 'BORDER', 'ARTWORK', 'OVERLAY', 'HIGHLIGHT'];
  /** The client font objects whose text is gold unless coloured. */
  const GOLD_OBJECTS = new Set(['GameFontNormal', 'GameFontNormalSmall', 'GameFontNormalLarge']);
  const DEFAULT_FACE = 'OpenSans-Regular.ttf';
  const LINE = 1.2;
  /** The client's own tooltip, drawn as a stand-in: its navy ground, grey rim and serif face. */
  const TOOLTIP = { ground: 'rgba(9,10,24,0.92)', rim: '#9a9a9a', face: 'Georgia, serif', size: 12, pad: 8 };
  const QUALITY = ['#9d9d9d', '#ffffff', '#1eff00', '#0070dd', '#a335ee', '#ff8000', '#e6cc80'];

  const isRegion = (e) => e.kind === 'Texture' || e.kind === 'FontString';

  function rgbaCss(c, alpha = 1) {
    const [r, g, b, a] = c ?? [1, 1, 1, 1];
    return `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${(a ?? 1) * alpha})`;
  }

  /** Splits text with the client's escapes into atoms: { text, color } and { icon, size }. */
  function atomsOf(text, baseColor) {
    const atoms = [];
    const stack = [baseColor];
    const re = /\|c([0-9a-fA-F]{8})|\|r|\|T([^|]*)\|t|\|H[^|]*\|h|\|h|\|\||\|n|([^|]+)|\|/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const [all, colour, tex, plain] = m;
      if (colour) {
        const hex = colour.slice(2);
        stack.push(`#${hex}`);
      } else if (all === '|r') {
        if (stack.length > 1) stack.pop();
      } else if (tex !== undefined) {
        const parts = tex.split(':');
        const h = Number(parts[1]) || 0;
        const w = Number(parts[2]) || h;
        atoms.push({ icon: parts[0], h, w, coords: parts.length >= 10 ? parts.slice(5, 11).map(Number) : null });
      } else if (all === '||') {
        atoms.push({ text: '|', color: stack[stack.length - 1] });
      } else if (all === '|n') {
        atoms.push({ text: '\n', color: stack[stack.length - 1] });
      } else if (plain !== undefined) {
        atoms.push({ text: plain, color: stack[stack.length - 1] });
      }
    }
    return atoms;
  }

  /** Lays atoms out in lines no wider than `width` (Infinity: only hard breaks): each line a list of pieces. */
  function linesOf(ctx, atoms, size, width) {
    const lines = [[]];
    let x = 0;
    const push = (piece) => {
      lines[lines.length - 1].push({ ...piece, x });
      x += piece.w;
    };
    for (const atom of atoms) {
      if (atom.icon !== undefined) {
        const w = atom.w || size;
        if (x + w > width && x > 0) {
          lines.push([]);
          x = 0;
        }
        push({ icon: atom.icon, w, h: atom.h || size, coords: atom.coords });
        continue;
      }
      const parts = atom.text.split(/(\n| )/);
      for (const part of parts) {
        if (part === '') continue;
        if (part === '\n') {
          lines.push([]);
          x = 0;
          continue;
        }
        const w = ctx.measureText(part).width;
        if (part !== ' ' && x + w > width + 0.5 && x > 0) {
          lines.push([]);
          x = 0;
        }
        if (part === ' ' && x === 0 && lines.length > 1) continue;
        push({ text: part, color: atom.color, w });
      }
    }
    return lines.map((line) => {
      while (line.length && line[line.length - 1].text === ' ') line.pop();
      const w = line.reduce((max, p) => Math.max(max, p.x + p.w), 0);
      return { pieces: line, w };
    });
  }

  function fontCss(text) {
    const size = text.size ?? 12;
    return { css: `${size}px "${text.face ?? DEFAULT_FACE}"`, size };
  }

  /** Positions in device pixels: every UI unit is the region's effective scale times the device scale. */
  function layout(entries, screen, measureCtx, device) {
    const byId = new Map(entries.map((e) => [e.id, e]));
    const rects = new Map();
    const visiting = new Set();

    const scaleOf = (e) => (e ? (e.root ? device : (e.scale ?? 1) * scaleOf(byId.get(e.parent))) : device);

    /** A font string's own size when nothing fixes it: its text, wrapped at its width if it has one. */
    function textSize(e, fixedWidth) {
      const t = e.text;
      const { css, size } = fontCss(t);
      measureCtx.font = css;
      const base = rgbaCss(t.color);
      const wrapAt = fixedWidth ?? (e.width > 0 ? e.width : Infinity);
      const wrap = t.wrap !== false ? wrapAt : Infinity;
      const lines = linesOf(measureCtx, atomsOf(t.text ?? '', base), size, wrap);
      const w = lines.reduce((max, l) => Math.max(max, l.w), 0);
      return { w, h: (t.text ?? '') === '' ? 0 : lines.length * size * LINE };
    }

    function pointOf(rect, point) {
      const x = point.includes('LEFT') ? rect.x : point.includes('RIGHT') ? rect.x + rect.w : rect.x + rect.w / 2;
      const y = point.startsWith('TOP') ? rect.y : point.startsWith('BOTTOM') ? rect.y + rect.h : rect.y + rect.h / 2;
      return { x, y };
    }

    function rectOf(e) {
      if (!e) return null;
      if (rects.has(e.id)) return rects.get(e.id);
      if (e.root) {
        const r = { x: 0, y: 0, w: screen.w, h: screen.h };
        rects.set(e.id, r);
        return r;
      }
      if (visiting.has(e.id)) return null;
      visiting.add(e.id);
      const s = scaleOf(e);
      const h = {};
      const v = {};
      for (const [point, rel, relPoint, ox, oy] of e.points ?? []) {
        const target = rel === false ? byId.get(e.parent) : byId.get(rel);
        const r = rectOf(target);
        if (!r) continue;
        const at = pointOf(r, relPoint ?? point);
        const x = at.x + (ox ?? 0) * s;
        const y = at.y - (oy ?? 0) * s;
        if (point.includes('LEFT')) h.left = x;
        else if (point.includes('RIGHT')) h.right = x;
        else h.center = x;
        if (point.startsWith('TOP')) v.top = y;
        else if (point.startsWith('BOTTOM')) v.bottom = y;
        else v.middle = y;
      }
      visiting.delete(e.id);
      const anchored = Object.keys(h).length > 0 && Object.keys(v).length > 0;
      if (!anchored) {
        rects.set(e.id, null);
        return null;
      }
      let w = h.left !== undefined && h.right !== undefined ? h.right - h.left : (e.width ?? 0) * s;
      let hh = v.top !== undefined && v.bottom !== undefined ? v.bottom - v.top : (e.height ?? 0) * s;
      if (e.text && e.kind === 'FontString') {
        const fixed = h.left !== undefined && h.right !== undefined ? w / s : undefined;
        const natural = textSize(e, fixed);
        if (!(w > 0)) w = natural.w * s;
        if (!(hh > 0)) hh = natural.h * s;
      }
      const x = h.left ?? (h.right !== undefined ? h.right - w : h.center - w / 2);
      const y = v.top ?? (v.bottom !== undefined ? v.bottom - hh : v.middle - hh / 2);
      const r = { x, y, w, h: hh };
      rects.set(e.id, r);
      return r;
    }
    return { byId, rectOf, scaleOf, pointOf };
  }

  function visibleOf(byId) {
    const memo = new Map();
    const visible = (e) => {
      if (!e) return true;
      if (memo.has(e.id)) return memo.get(e.id);
      const value = e.shown !== false && (e.parent === undefined || e.parent === null || visible(byId.get(e.parent)));
      memo.set(e.id, value);
      return value;
    };
    return visible;
  }

  function alphaOf(byId) {
    const memo = new Map();
    const alpha = (e) => {
      if (!e) return 1;
      if (memo.has(e.id)) return memo.get(e.id);
      const value = (e.alpha ?? 1) * alpha(byId.get(e.parent));
      memo.set(e.id, value);
      return value;
    };
    return alpha;
  }

  /** The strata a frame draws in: its own, else its parent's. */
  function strataOf(byId, e) {
    let at = e;
    while (at) {
      if (at.strata) return at.strata;
      at = byId.get(at.parent);
    }
    return 'MEDIUM';
  }

  /** The affine map from image pixels to the destination rect for the client's texture coordinates. */
  function coordMatrix(coords, iw, ih, r) {
    let ul;
    let ll;
    let ur;
    if (!coords || coords.length < 4) {
      ul = [0, 0];
      ll = [0, 1];
      ur = [1, 0];
    } else if (coords.length < 8) {
      const [l, rr, t, b] = coords;
      ul = [l, t];
      ll = [l, b];
      ur = [rr, t];
    } else {
      ul = [coords[0], coords[1]];
      ll = [coords[2], coords[3]];
      ur = [coords[4], coords[5]];
    }
    // dest = M * (u, v) + t, with UL -> (x, y), UR -> (x + w, y), LL -> (x, y + h); u, v in image pixels.
    const u0 = ul[0] * iw;
    const v0 = ul[1] * ih;
    const du1 = (ur[0] - ul[0]) * iw;
    const dv1 = (ur[1] - ul[1]) * ih;
    const du2 = (ll[0] - ul[0]) * iw;
    const dv2 = (ll[1] - ul[1]) * ih;
    const det = du1 * dv2 - du2 * dv1;
    if (Math.abs(det) < 1e-9) return null;
    // Solve [a c; b d] * [du1 du2; dv1 dv2] = [w 0; 0 h].
    const inv = [dv2 / det, -du2 / det, -dv1 / det, du1 / det];
    const a = r.w * inv[0];
    const c = r.w * inv[2];
    const b = r.h * inv[1];
    const d = r.h * inv[3];
    const e = r.x - (a * u0 + c * v0);
    const f = r.y - (b * u0 + d * v0);
    return [a, b, c, d, e, f];
  }

  /** `img` tinted by `color` (or a gradient filler) with its own alpha kept, as a canvas. */
  function tinted(img, fill) {
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'multiply';
    fill(x, c.width, c.height);
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(img, 0, 0);
    return c;
  }

  function gradientFill(ctx, g, x, y, w, h) {
    const horizontal = g.orientation === 'HORIZONTAL';
    // The client's VERTICAL gradient runs from its first colour at the bottom to the second at the top.
    const grad = horizontal ? ctx.createLinearGradient(x, 0, x + w, 0) : ctx.createLinearGradient(0, y + h, 0, y);
    grad.addColorStop(0, rgbaCss(g.from));
    grad.addColorStop(1, rgbaCss(g.to));
    return grad;
  }

  function paintTexture(ctx, e, r, alpha, images, warnings) {
    const t = e.texture;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (t.blend === 'ADD') ctx.globalCompositeOperation = 'lighter';
    if (t.mask) {
      ctx.beginPath();
      ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, 0, 0, Math.PI * 2);
      ctx.clip();
    }
    const vertex = t.vertex ?? [1, 1, 1, 1];
    if (t.color || images[t.path] === 'white') {
      const base = t.color ?? [1, 1, 1, 1];
      const mul = [base[0] * vertex[0], base[1] * vertex[1], base[2] * vertex[2], (base[3] ?? 1) * (vertex[3] ?? 1)];
      if (t.gradient) {
        const g = t.gradient;
        const tint = (c) => [c[0] * mul[0], c[1] * mul[1], c[2] * mul[2], (c[3] ?? 1) * mul[3]];
        ctx.fillStyle = gradientFill(ctx, { ...g, from: tint(g.from), to: tint(g.to) }, r.x, r.y, r.w, r.h);
      } else {
        ctx.fillStyle = rgbaCss(mul);
      }
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.restore();
      return;
    }
    const img = images[t.path];
    if (!img) {
      if (t.path || t.atlas) {
        warnings.push(`no art for ${t.path ?? `atlas ${t.atlas}`}`);
        ctx.fillStyle = 'rgba(40,40,40,0.9)';
        ctx.fillRect(r.x, r.y, r.w, r.h);
      }
      ctx.restore();
      return;
    }
    let source = img;
    if (t.gradient) {
      source = tinted(img, (x, w, h) => {
        x.fillStyle = gradientFill(x, t.gradient, 0, 0, w, h);
        x.fillRect(0, 0, w, h);
      });
    }
    if (vertex.some((v, i) => i < 3 && v !== 1)) {
      const prior = source;
      source = tinted(prior, (x, w, h) => {
        x.fillStyle = rgbaCss([vertex[0], vertex[1], vertex[2], 1]);
        x.fillRect(0, 0, w, h);
      });
    }
    ctx.globalAlpha = alpha * (vertex[3] ?? 1);
    if (t.desaturated) ctx.filter = 'grayscale(1)';
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    if (t.htile || t.vtile) {
      const pattern = ctx.createPattern(source, t.htile && t.vtile ? 'repeat' : t.htile ? 'repeat-x' : 'repeat-y');
      const s = e.unitScale;
      pattern.setTransform(new DOMMatrix([s, 0, 0, s, r.x, r.y]));
      ctx.fillStyle = pattern;
      ctx.fillRect(r.x, r.y, r.w, r.h);
    } else {
      const m = coordMatrix(t.coords, source.width, source.height, r);
      if (m) {
        ctx.transform(...m);
        const outside = t.coords && t.coords.some((v) => v < 0 || v > 1);
        if (outside) {
          ctx.fillStyle = ctx.createPattern(source, 'repeat');
          ctx.fillRect(-source.width * 8, -source.height * 8, source.width * 32, source.height * 32);
        } else {
          ctx.drawImage(source, 0, 0);
        }
      }
    }
    ctx.restore();
  }

  function paintText(ctx, e, r, alpha, images, s) {
    const t = e.text;
    const text = t.text ?? '';
    if (text === '' || r.w <= 0) return;
    const { size } = fontCss(t);
    const px = size * s;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `${px}px "${t.face ?? DEFAULT_FACE}"`;
    ctx.textBaseline = 'alphabetic';
    const gold = typeof t.inherits === 'string' && GOLD_OBJECTS.has(t.inherits);
    const base = t.color ? rgbaCss(t.color) : gold ? 'rgb(255,209,0)' : '#ffffff';
    const insets = e.kind === 'EditBox' ? t.insets ?? [0, 0, 0, 0] : [0, 0, 0, 0];
    const box = { x: r.x + insets[0] * s, y: r.y + insets[2] * s, w: r.w - (insets[0] + insets[1]) * s,
      h: r.h - (insets[2] + insets[3]) * s };
    const wraps = t.wrap !== false && (e.kind !== 'EditBox' || t.multiLine);
    const lines = linesOf(ctx, atomsOf(text, base), px, wraps ? box.w : Infinity);
    const lineH = px * LINE;
    const total = lines.length * lineH;
    const justifyV = t.justifyV ?? (e.kind === 'EditBox' ? (t.multiLine ? 'TOP' : 'MIDDLE') : 'MIDDLE');
    let y = justifyV === 'TOP' ? box.y : justifyV === 'BOTTOM' ? box.y + box.h - total : box.y + (box.h - total) / 2;
    const justifyH = t.justifyH ?? (e.kind === 'EditBox' ? 'LEFT' : 'CENTER');
    const shadow = t.shadowOffset ?? (t.inherits ? [1, -1] : null);
    // A font string's glyphs may overhang its box a little; an edit box shows nothing past its own rect.
    ctx.beginPath();
    if (e.kind === 'EditBox') ctx.rect(r.x, r.y, r.w, r.h);
    else ctx.rect(box.x - 2 * s, r.y - lineH, box.w + 4 * s, r.h + lineH * 2);
    ctx.clip();
    for (const line of lines) {
      const x0 = justifyH === 'LEFT' ? box.x : justifyH === 'RIGHT' ? box.x + box.w - line.w : box.x + (box.w - line.w) / 2;
      const baseline = y + lineH / 2 + px * 0.35;
      for (const piece of line.pieces) {
        if (piece.icon !== undefined) {
          const img = images[piece.icon];
          if (img && img !== 'white') {
            const ih = piece.h;
            ctx.drawImage(img, x0 + piece.x, baseline - px * 0.35 - ih / 2 - lineH * 0.05, piece.w, ih);
          }
          continue;
        }
        if (shadow && (shadow[0] || shadow[1])) {
          ctx.fillStyle = rgbaCss(t.shadowColor ?? [0, 0, 0, 1]);
          ctx.fillText(piece.text, x0 + piece.x + shadow[0] * s, baseline - shadow[1] * s);
        }
        if (String(t.flags ?? '').includes('OUTLINE')) {
          ctx.strokeStyle = 'black';
          ctx.lineWidth = s;
          ctx.strokeText(piece.text, x0 + piece.x, baseline);
        }
        ctx.fillStyle = piece.color;
        ctx.fillText(piece.text, x0 + piece.x, baseline);
      }
      y += lineH;
    }
    ctx.restore();
  }

  /** The client's tooltip as a stand-in box: its lines, placed by its anchor beside its owner. */
  function paintTooltip(ctx, e, ownerRect, s, items, images, place) {
    const tip = e.tooltip;
    const lines = [];
    const id = /item:(\d+)/.exec(String(tip.hyperlink ?? ''))?.[1];
    const item = id ? items[id] : null;
    if (item) {
      lines.push({ left: item.name, color: QUALITY[item.quality ?? 1] });
      if (item.bind === 'pickup') lines.push({ left: 'Binds when picked up' });
      if (item.bind === 'equip') lines.push({ left: 'Binds when equipped' });
      if (item.armor) lines.push({ left: `${item.armor} Armor` });
      if (item.minLevel) lines.push({ left: `Requires Level ${item.minLevel}` });
    }
    for (const line of tip.lines) {
      lines.push({ left: line.left, right: line.right, color: rgbaCss(line.color), rightColor: line.rightColor ? rgbaCss(line.rightColor) : null });
    }
    if (lines.length === 0) return null;
    const px = TOOLTIP.size * s;
    ctx.font = `${px}px ${TOOLTIP.face}`;
    const pad = TOOLTIP.pad * s;
    const maxW = 300 * s;
    const laid = lines.map((line) => {
      const left = linesOf(ctx, atomsOf(line.left ?? '', line.color ?? '#ffffff'), px, line.right ? Infinity : maxW);
      const right = line.right ? linesOf(ctx, atomsOf(line.right, line.rightColor ?? '#ffffff'), px, Infinity) : null;
      const w = left.reduce((m, l) => Math.max(m, l.w), 0) + (right ? right[0].w + 20 * s : 0);
      return { left, right, w };
    });
    const w = Math.min(maxW, Math.max(...laid.map((l) => l.w))) + pad * 2;
    const lineH = px * 1.25;
    const h = laid.reduce((sum, l) => sum + l.left.length * lineH, 0) + pad * 2;
    const o = ownerRect ?? { x: 100 * s, y: 100 * s, w: 0, h: 0 };
    const anchor = tip.anchor ?? 'ANCHOR_RIGHT';
    let x = o.x + o.w;
    let y = o.y + o.h - h;
    if (anchor === 'ANCHOR_LEFT') x = o.x - w;
    if (anchor === 'ANCHOR_TOP' || anchor === 'ANCHOR_TOPLEFT') {
      x = anchor === 'ANCHOR_TOP' ? o.x + o.w / 2 - w / 2 : o.x;
      y = o.y - h;
    }
    if (anchor === 'ANCHOR_BOTTOM' || anchor === 'ANCHOR_BOTTOMRIGHT' || anchor === 'ANCHOR_BOTTOMLEFT') {
      x = anchor === 'ANCHOR_BOTTOMLEFT' ? o.x + o.w - w : anchor === 'ANCHOR_BOTTOM' ? o.x + o.w / 2 - w / 2 : o.x;
      y = o.y + o.h;
    }
    if (anchor === 'ANCHOR_RIGHT') y = o.y;
    x += (tip.offset?.[0] ?? 0) * s;
    y -= (tip.offset?.[1] ?? 0) * s;
    // ANCHOR_NONE: the tooltip's own anchor places it, as the client does once its size is known.
    const own = anchor === 'ANCHOR_NONE' && place ? place(w, h) : null;
    if (own) ({ x, y } = own);
    ctx.save();
    ctx.fillStyle = TOOLTIP.ground;
    ctx.strokeStyle = TOOLTIP.rim;
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 4 * s);
    ctx.fill();
    ctx.stroke();
    let at = y + pad;
    ctx.textBaseline = 'alphabetic';
    for (const line of laid) {
      for (const row of line.left) {
        for (const piece of row.pieces) {
          if (piece.icon !== undefined) {
            const img = images[piece.icon];
            if (img && img !== 'white') ctx.drawImage(img, x + pad + piece.x, at + (lineH - piece.h) / 2, piece.w, piece.h);
            continue;
          }
          ctx.fillStyle = piece.color;
          ctx.fillText(piece.text, x + pad + piece.x, at + lineH * 0.78);
        }
        if (line.right && row === line.left[0]) {
          for (const piece of line.right[0].pieces) {
            if (piece.text === undefined) continue;
            ctx.fillStyle = piece.color;
            ctx.fillText(piece.text, x + w - pad - line.right[0].w + piece.x, at + lineH * 0.78);
          }
        }
        at += lineH;
      }
    }
    ctx.restore();
    return { x, y, w, h };
  }

  async function loadImages(assets) {
    const images = {};
    await Promise.all(
      Object.entries(assets).map(async ([path, url]) => {
        if (url === null) return;
        if (url === 'white') {
          images[path] = 'white';
          return;
        }
        const img = new Image();
        img.src = url;
        await img.decode();
        images[path] = img;
      }),
    );
    return images;
  }

  /** The button state textures: a path becomes a texture filling the button; a region keeps its anchors. */
  function expandButtons(entries) {
    const extra = [];
    let next = Math.max(0, ...entries.map((e) => e.id)) + 1;
    const byId = new Map(entries.map((e) => [e.id, e]));
    for (const e of entries) {
      if (!e.buttonTextures) continue;
      const disabled = e.enabled === false && e.buttonTextures.disabled;
      for (const [state, value] of Object.entries(e.buttonTextures)) {
        const shown = state === 'disabled' ? disabled : state === 'normal' ? !disabled : false;
        if (value.region !== undefined) {
          const region = byId.get(value.region);
          if (!region) continue;
          if (!region.points?.length) region.points = [['TOPLEFT', e.id, 'TOPLEFT', 0, 0], ['BOTTOMRIGHT', e.id, 'BOTTOMRIGHT', 0, 0]];
          if (!shown) region.shown = false;
        } else if (value.path && shown) {
          extra.push({ id: next++, kind: 'Texture', parent: e.id, shown: true, layer: 'ARTWORK',
            points: [['TOPLEFT', false, 'TOPLEFT', 0, 0], ['BOTTOMRIGHT', false, 'BOTTOMRIGHT', 0, 0]],
            texture: { path: value.path } });
        }
      }
    }
    return entries.concat(extra);
  }

  /** The client's backdrop: the ground tiled inside the insets, then the edge's eight cells round it. */
  function paintBackdrop(ctx, e, r, alpha, images, s) {
    const { spec, color, border } = e.backdrop;
    const inset = (spec.insets?.left ?? 0) * s;
    ctx.save();
    ctx.globalAlpha = alpha;
    const bg = images[spec.bgFile];
    const inner = { x: r.x + inset, y: r.y + inset, w: r.w - inset * 2, h: r.h - inset * 2 };
    if (bg) {
      paintTexture(ctx, { texture: { path: spec.bgFile, vertex: color, htile: spec.tile, vtile: spec.tile }, unitScale: s * (spec.tileSize ? spec.tileSize / bg.width : 1) }, inner, alpha, images, []);
    } else if (color) {
      ctx.fillStyle = rgbaCss(color);
      ctx.fillRect(inner.x, inner.y, inner.w, inner.h);
    }
    const edge = images[spec.edgeFile];
    const size = (spec.edgeSize ?? 16) * s;
    if (edge && edge !== 'white') {
      const cell = edge.width / 8;
      const piece = (index, x, y, w, h) => {
        paintTexture(ctx, { texture: { path: spec.edgeFile, vertex: border,
          coords: [index * cell / edge.width, (index + 1) * cell / edge.width, 0, 1] }, unitScale: s }, { x, y, w, h }, alpha, images, []);
      };
      piece(0, r.x, r.y + size, size, r.h - size * 2);
      piece(1, r.x + r.w - size, r.y + size, size, r.h - size * 2);
      // Top and bottom cells are the side cells turned; the client rotates them.
      ctx.save();
      for (const [index, y] of [[2, r.y], [3, r.y + r.h - size]]) {
        const m = coordMatrix([index * cell / edge.width, 1, index * cell / edge.width, 0, (index + 1) * cell / edge.width, 1,
          (index + 1) * cell / edge.width, 0], edge.width, edge.height, { x: r.x + size, y, w: r.w - size * 2, h: size });
        if (m) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(r.x + size, y, r.w - size * 2, size);
          ctx.clip();
          ctx.transform(...m);
          ctx.drawImage(edge, 0, 0);
          ctx.restore();
        }
      }
      ctx.restore();
      piece(4, r.x, r.y, size, size);
      piece(5, r.x + r.w - size, r.y, size, size);
      piece(6, r.x, r.y + r.h - size, size, size);
      piece(7, r.x + r.w - size, r.y + r.h - size, size, size);
    }
    ctx.restore();
  }

  async function renderShot(shot, images, items, scale, warnings) {
    const entries = expandButtons(shot.entries);
    const root = entries.find((e) => e.root);
    const screen = { w: (root?.width ?? 1600) * scale, h: (root?.height ?? 1000) * scale };
    const measure = document.createElement('canvas').getContext('2d');
    const { byId, rectOf, scaleOf: unit, pointOf } = layout(entries, screen, measure, scale);
    const visible = visibleOf(byId);
    const alpha = alphaOf(byId);
    const canvas = document.createElement('canvas');
    canvas.width = screen.w;
    canvas.height = screen.h;
    const ctx = canvas.getContext('2d');
    const frameOf = (e) => (isRegion(e) ? byId.get(e.parent) : e);
    const order = entries
      .filter((e) => e.kind !== 'GameTooltip' && !e.root && visible(e))
      .map((e) => {
        const frame = frameOf(e) ?? e;
        return {
          e,
          key: [STRATA.indexOf(strataOf(byId, frame)), frame.level ?? 0, frame.id, isRegion(e) ? 1 : 0,
            isRegion(e) ? LAYERS.indexOf(e.layer ?? 'ARTWORK') : 0, e.sublevel ?? 0, e.id],
        };
      })
      .filter(({ e }) => !isRegion(e) || e.layer !== 'HIGHLIGHT')
      .sort((a, b) => {
        for (let i = 0; i < a.key.length; i += 1) if (a.key[i] !== b.key[i]) return a.key[i] - b.key[i];
        return 0;
      });
    // A frame that clips its children (SetClipsChildren) cuts everything under it to its own rect.
    const clipsOf = (e) => {
      const out = [];
      for (let at = byId.get(e.parent); at; at = byId.get(at.parent)) if (at.clips) out.push(rectOf(at));
      return out.filter(Boolean);
    };
    for (const { e } of order) {
      const r = rectOf(e);
      if (!r || r.w <= 0 || r.h <= 0) continue;
      const a = alpha(e);
      if (a <= 0) continue;
      e.unitScale = unit(e);
      ctx.save();
      for (const c of clipsOf(e)) {
        ctx.beginPath();
        ctx.rect(c.x, c.y, c.w, c.h);
        ctx.clip();
      }
      if (e.backdrop) paintBackdrop(ctx, e, r, a, images, unit(e));
      if (e.kind === 'Texture' && e.texture) paintTexture(ctx, e, r, a, images, warnings);
      if (e.text) paintText(ctx, e, r, a, images, unit(e));
      ctx.restore();
    }
    let bounds = null;
    const grow = (r) => {
      if (!r) return;
      bounds = bounds
        ? { x: Math.min(bounds.x, r.x), y: Math.min(bounds.y, r.y), x2: Math.max(bounds.x2, r.x + r.w), y2: Math.max(bounds.y2, r.y + r.h) }
        : { x: r.x, y: r.y, x2: r.x + r.w, y2: r.y + r.h };
    };
    for (const id of shot.crop ?? []) grow(rectOf(byId.get(id)));
    const tooltip = entries.find((e) => e.kind === 'GameTooltip' && e.shown !== false && e.tooltip);
    if (tooltip) {
      const owner = tooltip.tooltip.owner !== undefined ? rectOf(byId.get(tooltip.tooltip.owner)) : null;
      const place = (w, h) => {
        const [point, rel, relPoint, ox, oy] = tooltip.points?.[0] ?? [];
        const target = point ? rectOf(byId.get(rel === false ? tooltip.parent : rel)) : null;
        if (!target) return null;
        const at = pointOf(target, relPoint ?? point);
        const box = { x: 0, y: 0, w, h };
        const mine = pointOf(box, point);
        return { x: at.x + (ox ?? 0) * scale - mine.x, y: at.y - (oy ?? 0) * scale - mine.y };
      };
      grow(paintTooltip(ctx, tooltip, owner, scale, items, images, place));
    }
    if (!bounds) {
      warnings.push(`shot ${shot.name}: nothing to cut to`);
      bounds = { x: 0, y: 0, x2: screen.w, y2: screen.h };
    }
    const pad = (shot.pad ?? 12) * scale;
    const cut = document.createElement('canvas');
    cut.width = Math.ceil(bounds.x2 - bounds.x + pad * 2);
    cut.height = Math.ceil(bounds.y2 - bounds.y + pad * 2);
    const cx = cut.getContext('2d');
    cx.drawImage(canvas, -(bounds.x - pad), -(bounds.y - pad));
    return cut;
  }

  window.renderBoard = async ({ dump, assets, items, scale }) => {
    const warnings = [];
    const images = await loadImages(assets);
    const cuts = [];
    for (const shot of dump.shots) cuts.push({ shot, canvas: await renderShot(shot, images, items, scale, warnings) });
    const labelled = cuts.length > 1 || cuts.some((c) => c.shot.label);
    const gap = 24 * scale;
    const labelH = labelled ? 22 * scale : 0;
    const maxRow = 2400 * scale;
    // Shots flow left to right, wrapping at maxRow; one shot alone is the picture itself.
    const placed = [];
    let x = 0;
    let y = 0;
    let rowH = 0;
    let width = 0;
    for (const { shot, canvas } of cuts) {
      if (x > 0 && x + canvas.width > maxRow) {
        x = 0;
        y += rowH + gap;
        rowH = 0;
      }
      placed.push({ shot, canvas, x, y });
      x += canvas.width + gap;
      rowH = Math.max(rowH, canvas.height + labelH);
      width = Math.max(width, x - gap);
    }
    const board = document.createElement('canvas');
    board.width = Math.max(1, width);
    board.height = Math.max(1, y + rowH);
    const bx = board.getContext('2d');
    bx.fillStyle = '#100b08';
    bx.fillRect(0, 0, board.width, board.height);
    for (const { shot, canvas, x: px, y: py } of placed) {
      if (labelled) {
        bx.fillStyle = '#bdae96';
        bx.font = `${12 * scale}px "${DEFAULT_FACE}"`;
        bx.fillText(shot.label ?? shot.name, px + 4 * scale, py + 15 * scale);
      }
      bx.drawImage(canvas, px, py + labelH);
    }
    return { png: board.toDataURL('image/png'), warnings };
  };
})();
