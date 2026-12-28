// Rasterises pages to a 2D canvas for PNG/JPG download and thumbnails.

import {
  dashArray,
  lineHeadPath,
  linePath,
  shapeFillRule,
  shapePath,
} from "./shapes.js";
import {
  distressTexture,
  distressTile,
  fillGradient,
  fillGrain,
  rgba,
  textBleed,
} from "./effects.js";

const imageCache = new Map();

function loadImage(src) {
  if (!imageCache.has(src)) {
    imageCache.set(
      src,
      new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      }),
    );
  }
  return imageCache.get(src);
}

function paintBackground(ctx, bg, w, h) {
  if (bg?.gradient) {
    const a = (((bg.angle ?? 135) - 90) * Math.PI) / 180;
    const len = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a));
    const dx = (Math.cos(a) * len) / 2;
    const dy = (Math.sin(a) * len) / 2;
    const g = ctx.createLinearGradient(
      w / 2 - dx,
      h / 2 - dy,
      w / 2 + dx,
      h / 2 + dy,
    );
    g.addColorStop(0, bg.gradient[0]);
    g.addColorStop(1, bg.gradient[1]);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = bg?.color ?? "#ffffff";
  }
  ctx.fillRect(0, 0, w, h);
}

/** Wraps text into lines that fit the element width, like CSS pre-wrap. */
export function wrapText(ctx, text, maxWidth) {
  const lines = [];
  for (const para of text.split("\n")) {
    const words = para.split(/(\s+)/);
    let line = "";
    for (const word of words) {
      const next = line + word;
      if (line && ctx.measureText(next.trimEnd()).width > maxWidth) {
        lines.push(line.trimEnd());
        line = word.trimStart();
      } else {
        line = next;
      }
    }
    lines.push(line);
  }
  return lines;
}

const fontString = (el) =>
  `${el.italic ? "italic " : ""}${el.fontWeight ?? (el.bold ? 700 : 400)} ${el.fontSize}px "${el.fontFamily}", sans-serif`;

/** Makes sure web fonts used by a page are loaded before drawing text. */
async function loadFonts(page) {
  if (!document.fonts?.load) return;
  const texts = page.elements.filter((el) => el.type === "text");
  await Promise.all(
    texts.map((el) =>
      document.fonts.load(fontString(el), el.text).catch(() => null),
    ),
  );
}

function paintLines(ctx, el) {
  // Horizontal stretch: lay out in a narrower (or wider) box, then scale.
  const k = (el.stretch ?? 100) / 100;
  if (k !== 1) {
    ctx.save();
    ctx.scale(k, 1);
    paintLines(ctx, { ...el, stretch: 100, w: el.w / k });
    ctx.restore();
    return;
  }
  ctx.font = fontString(el);
  ctx.fillStyle = el.color;
  ctx.textBaseline = "middle";
  if ("letterSpacing" in ctx)
    ctx.letterSpacing = `${(el.letterSpacing / 1000) * el.fontSize}px`;
  const text = el.uppercase ? el.text.toUpperCase() : el.text;
  const lineH = el.fontSize * el.lineHeight;
  const lines = wrapText(ctx, text, el.w + 0.5);
  lines.forEach((line, i) => {
    const width = ctx.measureText(line).width;
    let x = 0;
    if (el.align === "center") x = (el.w - width) / 2;
    else if (el.align === "right") x = el.w - width;
    const y = i * lineH + lineH / 2;
    if (el.outline?.width) {
      ctx.strokeStyle = el.outline.color;
      ctx.lineWidth = el.outline.width;
      ctx.strokeText(line, x, y);
    }
    ctx.fillText(line, x, y);
    if (el.underline)
      ctx.fillRect(
        x,
        y + el.fontSize * 0.45,
        width,
        Math.max(1, el.fontSize / 14),
      );
  });
}

const layer = (w, h) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
};

/**
 * Text with effects is drawn upright on its own layer at output resolution,
 * so the shadow offset turns and scales with the element like CSS does, and
 * the distress texture can cut through glyphs and shadow together.
 */
function drawText(ctx, el) {
  if (!el.shadow && !el.outline?.width && !el.distress) {
    paintLines(ctx, el);
    return;
  }
  const t = ctx.getTransform();
  const s = Math.hypot(t.a, t.b) || 1;
  const pad = textBleed(el);
  // el.h is only kept in sync where the text is laid out in the DOM (the
  // editor); thumbnails elsewhere measure the wrapped lines instead.
  ctx.save();
  ctx.font = fontString(el);
  if ("letterSpacing" in ctx)
    ctx.letterSpacing = `${(el.letterSpacing / 1000) * el.fontSize}px`;
  const k = (el.stretch ?? 100) / 100;
  const text = el.uppercase ? el.text.toUpperCase() : el.text;
  const rows = wrapText(ctx, text, el.w / k + 0.5).length;
  ctx.restore();
  el = { ...el, h: Math.max(el.h, rows * el.fontSize * el.lineHeight) };
  const W = (el.w + pad * 2) * s;
  const H = (el.h + pad * 2) * s;
  const glyphs = layer(W, H);
  const g = glyphs.getContext("2d");
  g.scale(s, s);
  g.translate(pad, pad);
  paintLines(g, el);
  const out = layer(W, H);
  const o = out.getContext("2d");
  if (el.shadow) {
    o.shadowColor = rgba(el.shadow.color, el.shadow.opacity ?? 1);
    o.shadowOffsetX = el.shadow.x * s * ((el.stretch ?? 100) / 100);
    o.shadowOffsetY = el.shadow.y * s;
    o.shadowBlur = el.shadow.blur * s;
  }
  o.drawImage(glyphs, 0, 0);
  if (el.distress) {
    const { canvas } = distressTexture(el.distress.seed, el.distress.amount);
    const pattern = o.createPattern(canvas, "repeat");
    const k = (distressTile(el) * s) / canvas.width;
    const stretch = (el.stretch ?? 100) / 100;
    pattern.setTransform(
      new DOMMatrix().translate(pad * s, pad * s).scale(k * stretch, k),
    );
    o.shadowColor = "transparent";
    o.globalCompositeOperation = "destination-in";
    o.fillStyle = pattern;
    o.fillRect(0, 0, out.width, out.height);
  }
  ctx.drawImage(out, -pad, -pad, out.width / s, out.height / s);
}

async function drawImage(ctx, el) {
  const img = await loadImage(el.src);
  if (!img) return;
  const scale = Math.max(el.w / img.naturalWidth, el.h / img.naturalHeight);
  const sw = el.w / scale;
  const sh = el.h / scale;
  if (el.mask) {
    const d = shapePath({ ...el, shape: el.mask, radius: undefined });
    ctx.clip(new Path2D(d), shapeFillRule(el.mask));
  }
  ctx.filter = `brightness(${el.brightness ?? 100}%) contrast(${el.contrast ?? 100}%) saturate(${el.saturation ?? 100}%) blur(${el.blur ?? 0}px)`;
  ctx.drawImage(
    img,
    (img.naturalWidth - sw) / 2,
    (img.naturalHeight - sh) / 2,
    sw,
    sh,
    0,
    0,
    el.w,
    el.h,
  );
  ctx.filter = "none";
}

function drawVector(ctx, el) {
  if (el.type === "shape") {
    const path = new Path2D(shapePath(el));
    const rule = shapeFillRule(el.shape);
    if (el.grain) fillGrain(ctx, path, el.grain, rule);
    else if (el.gradient)
      fillGradient(ctx, path, el.gradient, el.w, el.h, rule);
    else {
      ctx.fillStyle = el.fill;
      ctx.fill(path, rule);
    }
    if (el.strokeWidth) {
      ctx.strokeStyle = el.stroke;
      ctx.lineWidth = el.strokeWidth;
      ctx.stroke(path);
    }
    return;
  }
  ctx.strokeStyle = el.stroke;
  ctx.lineWidth = el.strokeWidth;
  if (el.type === "line") {
    ctx.setLineDash(dashArray(el));
    ctx.lineCap = el.dash === "dotted" ? "round" : "butt";
    ctx.stroke(new Path2D(linePath(el)));
    ctx.setLineDash([]);
    const head = lineHeadPath(el);
    if (head) {
      ctx.fillStyle = el.stroke;
      ctx.fill(new Path2D(head));
    }
    return;
  }
  const path = new Path2D();
  path.addPath(
    new Path2D(el.d),
    new DOMMatrix().scale(el.w / el.ow, el.h / el.oh),
  );
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (el.highlighter) ctx.globalAlpha *= 0.45;
  ctx.stroke(path);
}

async function drawElement(ctx, el) {
  ctx.save();
  ctx.globalAlpha = el.opacity;
  if (el.blend && el.blend !== "normal")
    ctx.globalCompositeOperation = el.blend;
  ctx.translate(el.x + el.w / 2, el.y + el.h / 2);
  ctx.rotate((el.rotation * Math.PI) / 180);
  if (el.type !== "text") ctx.scale(el.flipX ? -1 : 1, el.flipY ? -1 : 1);
  ctx.translate(-el.w / 2, -el.h / 2);
  if (el.type === "text") drawText(ctx, el);
  else if (el.type === "image") await drawImage(ctx, el);
  else drawVector(ctx, el);
  ctx.restore();
}

/** Renders one page to a new canvas at the given scale. */
export async function renderPage(design, page, scale = 1) {
  await loadFonts(page);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(design.width * scale));
  canvas.height = Math.max(1, Math.round(design.height * scale));
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  paintBackground(ctx, page.background, design.width, design.height);
  for (const el of page.elements) await drawElement(ctx, el);
  return canvas;
}

/** Small JPEG thumbnail of the first page for the home screen. */
export async function thumbnail(design) {
  const scale = 320 / Math.max(design.width, design.height);
  const canvas = await renderPage(design, design.pages[0], scale);
  try {
    return canvas.toDataURL("image/jpeg", 0.8);
  } catch {
    return null;
  }
}

function slug(text) {
  return (
    (text || "design")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "design"
  );
}

/**
 * Saves a file. Inside a claude.ai artifact the host's download prompt is
 * used (sandboxed pages cannot start downloads); elsewhere a plain link.
 */
export async function saveFile(blob, filename) {
  const host = await window.claude?.use?.("downloads").catch(() => null);
  if (host) {
    try {
      await host.save({ filename, data: blob });
      return true;
    } catch (error) {
      if (error?.code === "declined") return false;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}

const toBlob = (canvas, mime) =>
  new Promise((resolve) => canvas.toBlob(resolve, mime, 0.92));

/** Downloads pages as PNG/JPG images, or the design as JSON. */
export async function exportDesign(
  design,
  { format = "png", pages, scale = 1 },
) {
  const name = slug(design.title);
  if (format === "json") {
    const blob = new Blob([JSON.stringify(design, null, 2)], {
      type: "application/json",
    });
    await saveFile(blob, `${name}.hubs-designs.json`);
    return;
  }
  const mime = format === "jpg" ? "image/jpeg" : "image/png";
  for (const page of pages) {
    const index = design.pages.indexOf(page) + 1;
    const canvas = await renderPage(design, page, scale);
    const suffix =
      design.pages.length > 1
        ? `-${page.title ? slug(page.title) : index}`
        : "";
    const saved = await saveFile(
      await toBlob(canvas, mime),
      `${name}${suffix}.${format}`,
    );
    if (!saved) return;
  }
}
