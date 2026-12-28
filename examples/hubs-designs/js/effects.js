// Visual effects shared by the DOM renderer and the PNG exporter: text
// shadow, outline and distress texture, gradient fills and blend modes.
// Both renderers read the same helpers so the canvas and the download match.

/** Blend modes offered for elements (CSS and canvas share these names). */
export const BLEND_MODES = [
  ["normal", "Normal"],
  ["multiply", "Multiply"],
  ["screen", "Screen"],
  ["overlay", "Overlay"],
  ["soft-light", "Soft light"],
  ["darken", "Darken"],
  ["lighten", "Lighten"],
  ["color-dodge", "Color dodge"],
];

/** "#rrggbb" plus an alpha in 0..1 to an rgba() string. */
export function rgba(hex, alpha = 1) {
  let h = String(hex ?? "#000000").replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const n = parseInt(h.slice(0, 6), 16) || 0;
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/* ---------- text effects ---------- */

/** CSS text-shadow for a text element, or "none". */
export function textShadowCss(el) {
  const s = el.shadow;
  if (!s) return "none";
  return `${s.x}px ${s.y}px ${s.blur}px ${rgba(s.color, s.opacity ?? 1)}`;
}

/** Extra room (design px) that shadow and outline paint outside the box. */
export function textBleed(el) {
  let pad = el.outline ? el.outline.width : 0;
  if (el.shadow)
    pad +=
      Math.max(Math.abs(el.shadow.x), Math.abs(el.shadow.y)) +
      el.shadow.blur * 2;
  return Math.ceil(pad + 2);
}

/** Texture tile size in design px. It follows the font size on resize. */
export function distressTile(el) {
  return Math.max(16, el.fontSize * (el.distress?.scale ?? 4));
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TEX = 1024;
const textureCache = new Map();

/**
 * Seeded, tileable grunge mask: opaque white with transparent scratches,
 * specks and worn patches. Amount 0..100 sets how much is worn away.
 */
export function distressTexture(seed = 1, amount = 50) {
  const key = `${seed}:${amount}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = TEX;
  const ctx = canvas.getContext("2d");
  const rand = mulberry32(seed * 7919 + 17);
  const k = Math.max(0, Math.min(100, amount)) / 50;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, TEX, TEX);
  ctx.globalCompositeOperation = "destination-out";
  // Draw each mark at its position and wrapped copies, so the tile repeats
  // without seams.
  const wrapped = (draw) => {
    for (const dx of [-TEX, 0, TEX])
      for (const dy of [-TEX, 0, TEX]) {
        ctx.save();
        ctx.translate(dx, dy);
        draw();
        ctx.restore();
      }
  };
  // Scratches: thin strokes, mostly along one rising diagonal.
  const base = -0.38;
  const scratches = Math.round(90 * k);
  for (let i = 0; i < scratches; i += 1) {
    const x = rand() * TEX;
    const y = rand() * TEX;
    const len = 50 + rand() * 340;
    const a = base + (rand() - 0.5) * (rand() < 0.8 ? 0.35 : 2.4);
    const width = 0.8 + rand() * rand() * 4.5;
    const bend = (rand() - 0.5) * 30;
    wrapped(() => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(
        x + (Math.cos(a) * len) / 2 - Math.sin(a) * bend,
        y + (Math.sin(a) * len) / 2 + Math.cos(a) * bend,
        x + Math.cos(a) * len,
        y + Math.sin(a) * len,
      );
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.strokeStyle = `rgba(0,0,0,${0.55 + rand() * 0.45})`;
      ctx.stroke();
    });
  }
  // Specks: small irregular blobs.
  const specks = Math.round(900 * k);
  for (let i = 0; i < specks; i += 1) {
    const x = rand() * TEX;
    const y = rand() * TEX;
    const r = 0.6 + rand() * rand() * 5;
    const sides = 5 + Math.floor(rand() * 4);
    const pts = [];
    for (let s = 0; s < sides; s += 1) {
      const a = (s / sides) * Math.PI * 2;
      const rr = r * (0.55 + rand() * 0.7);
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    const alpha = 0.6 + rand() * 0.4;
    wrapped(() => {
      ctx.beginPath();
      pts.forEach(([px, py], j) =>
        j ? ctx.lineTo(x + px, y + py) : ctx.moveTo(x + px, y + py),
      );
      ctx.closePath();
      ctx.fillStyle = `rgba(0,0,0,${alpha})`;
      ctx.fill();
    });
  }
  // Worn patches: soft clusters of fine dots.
  const patches = Math.round(10 * k);
  for (let i = 0; i < patches; i += 1) {
    const cx = rand() * TEX;
    const cy = rand() * TEX;
    const spread = 20 + rand() * 60;
    const dots = [];
    for (let d = 0; d < 120; d += 1) {
      const a = rand() * Math.PI * 2;
      const dist = spread * Math.sqrt(rand());
      dots.push([
        cx + Math.cos(a) * dist,
        cy + Math.sin(a) * dist,
        0.5 + rand() * 1.6,
      ]);
    }
    wrapped(() => {
      ctx.fillStyle = "rgba(0,0,0,0.85)";
      for (const [x, y, r] of dots) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }
  const entry = { canvas, url: null };
  textureCache.set(key, entry);
  return entry;
}

/** Data URL of a distress texture, for CSS mask-image. */
export function distressUrl(seed, amount) {
  const entry = distressTexture(seed, amount);
  if (!entry.url) entry.url = entry.canvas.toDataURL("image/png");
  return entry.url;
}

/** Applies the text effects of an element to its DOM content node. */
export function styleTextEffects(node, el) {
  node.style.textShadow = textShadowCss(el);
  if (el.outline?.width) {
    node.style.webkitTextStroke = `${el.outline.width}px ${el.outline.color}`;
    node.style.paintOrder = "stroke fill";
  } else {
    node.style.webkitTextStroke = "";
    node.style.paintOrder = "";
  }
  if (el.distress) {
    const url = `url(${distressUrl(el.distress.seed, el.distress.amount)})`;
    const size = `${distressTile(el)}px`;
    for (const prefix of ["mask", "webkitMask"]) {
      node.style[`${prefix}Image`] = url;
      node.style[`${prefix}Size`] = size;
      node.style[`${prefix}Repeat`] = "repeat";
      node.style[`${prefix}Position`] = "0 0";
      node.style[`${prefix}Clip`] = "no-clip";
    }
  }
}

/* ---------- gradients ---------- */

/** Start and end points of a CSS-style linear gradient across a w×h box. */
export function gradientLine(angle, w, h) {
  const a = ((angle - 90) * Math.PI) / 180;
  const len = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a));
  const dx = (Math.cos(a) * len) / 2;
  const dy = (Math.sin(a) * len) / 2;
  return [w / 2 - dx, h / 2 - dy, w / 2 + dx, h / 2 + dy];
}

/** Radial gradients are ellipses that reach the box corners at offset 1. */
export const RADIAL_REACH = Math.SQRT1_2;

/** Default gradient for a shape whose fill is switched to a gradient. */
export function defaultGradient(type, fill = "#000000") {
  return type === "radial"
    ? {
        type,
        angle: 180,
        cx: 0.5,
        cy: 0.5,
        stops: [
          [0.35, fill, 0],
          [1, fill, 0.9],
        ],
      }
    : {
        type,
        angle: 180,
        cx: 0.5,
        cy: 0.5,
        stops: [
          [0, fill, 0],
          [1, fill, 0.9],
        ],
      };
}

/** Builds an SVG <linearGradient>/<radialGradient> for a shape. */
export function svgGradient(id, g, w, h) {
  const NS = "http://www.w3.org/2000/svg";
  let node;
  if (g.type === "radial") {
    node = document.createElementNS(NS, "radialGradient");
    node.setAttribute("gradientUnits", "objectBoundingBox");
    node.setAttribute("cx", g.cx ?? 0.5);
    node.setAttribute("cy", g.cy ?? 0.5);
    node.setAttribute("r", RADIAL_REACH);
  } else {
    node = document.createElementNS(NS, "linearGradient");
    node.setAttribute("gradientUnits", "userSpaceOnUse");
    const [x1, y1, x2, y2] = gradientLine(g.angle ?? 180, w, h);
    Object.entries({ x1, y1, x2, y2 }).forEach(([k, v]) =>
      node.setAttribute(k, v),
    );
  }
  node.id = id;
  for (const [offset, color, alpha] of g.stops) {
    const stop = document.createElementNS(NS, "stop");
    stop.setAttribute("offset", offset);
    stop.setAttribute("stop-color", color);
    stop.setAttribute("stop-opacity", alpha ?? 1);
    node.append(stop);
  }
  return node;
}

/**
 * Fills a path with a gradient on a 2D canvas, matching svgGradient.
 * Radial gradients are drawn in a unit space stretched to the box.
 */
export function fillGradient(ctx, path, g, w, h, rule = "nonzero") {
  if (g.type === "radial") {
    const cx = (g.cx ?? 0.5) * w;
    const cy = (g.cy ?? 0.5) * h;
    const m = new DOMMatrix().translate(cx, cy).scale(w, h);
    const local = new Path2D();
    local.addPath(path, m.inverse());
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, RADIAL_REACH);
    for (const [o, c, a] of g.stops) grad.addColorStop(o, rgba(c, a ?? 1));
    ctx.save();
    ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
    ctx.fillStyle = grad;
    ctx.fill(local, rule);
    ctx.restore();
    return;
  }
  const grad = ctx.createLinearGradient(...gradientLine(g.angle ?? 180, w, h));
  for (const [o, c, a] of g.stops) grad.addColorStop(o, rgba(c, a ?? 1));
  ctx.fillStyle = grad;
  ctx.fill(path, rule);
}

/** CSS preview of a gradient, over a checkerboard unless `checker` is false. */
export function gradientCss(g, checker = true) {
  const stops = g.stops
    .map(([o, c, a]) => `${rgba(c, a ?? 1)} ${Math.round(o * 100)}%`)
    .join(", ");
  const css =
    g.type === "radial"
      ? `radial-gradient(ellipse at ${(g.cx ?? 0.5) * 100}% ${(g.cy ?? 0.5) * 100}%, ${stops})`
      : `linear-gradient(${g.angle ?? 180}deg, ${stops})`;
  return checker
    ? `${css}, repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 8px 8px`
    : css;
}

/* ---------- film grain ---------- */

const GRAIN = 256;
const grainCache = new Map();

/** Seeded, tileable monochrome noise: mid-grey speckle with random alpha. */
export function grainTexture(seed = 1) {
  if (grainCache.has(seed)) return grainCache.get(seed);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = GRAIN;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(GRAIN, GRAIN);
  const rand = mulberry32(seed * 104729 + 3);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = rand() < 0.5 ? 0 : 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = Math.round(rand() ** 1.6 * 255);
  }
  ctx.putImageData(img, 0, 0);
  const entry = { canvas, url: canvas.toDataURL("image/png") };
  grainCache.set(seed, entry);
  return entry;
}

/** Grain tile size in design px (one noise texel = `size` px). */
export const grainTile = (grain) => GRAIN * (grain.size ?? 1.5);

/** SVG <pattern> that tiles the grain texture across a shape. */
export function svgGrainPattern(id, grain) {
  const NS = "http://www.w3.org/2000/svg";
  const tile = grainTile(grain);
  const pattern = document.createElementNS(NS, "pattern");
  pattern.id = id;
  pattern.setAttribute("patternUnits", "userSpaceOnUse");
  pattern.setAttribute("width", tile);
  pattern.setAttribute("height", tile);
  const image = document.createElementNS(NS, "image");
  image.setAttribute("href", grainTexture(grain.seed ?? 1).url);
  image.setAttribute("width", tile);
  image.setAttribute("height", tile);
  image.setAttribute("preserveAspectRatio", "none");
  image.style.imageRendering = "pixelated";
  pattern.append(image);
  return pattern;
}

/** Fills a path with the grain texture on a 2D canvas. */
export function fillGrain(ctx, path, grain, rule = "nonzero") {
  const { canvas } = grainTexture(grain.seed ?? 1);
  const pattern = ctx.createPattern(canvas, "repeat");
  const k = grainTile(grain) / GRAIN;
  pattern.setTransform(new DOMMatrix().scale(k, k));
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = pattern;
  ctx.fill(path, rule);
  ctx.restore();
}
