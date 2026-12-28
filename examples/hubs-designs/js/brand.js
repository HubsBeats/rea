// Brand kits: colors, fonts, text styles, logos, photos, templates and
// guidelines that a person reuses across designs. Kits live in this
// browser's localStorage and can be exported and imported as JSON. Built-in
// kits ship with the app; editing one saves a local copy that can be reset.

import "./migrate.js";
import { clone, uid } from "./model.js";

const KEY = "hubs-designs:brands";
const ACTIVE_KEY = "hubs-designs:brand";

/**
 * Drill Design: the reel and cover theme first used on "Never knew you like
 * that". Values come from the Drill Design design system (tokens.json and
 * its brand book). Impact and Bahnschrift are Windows fonts, so the kit uses
 * their closest free web fonts: Anton (stretched to Impact's width) and
 * Barlow.
 */
const DRILL = {
  id: "drill-design",
  builtin: true,
  name: "Drill Design",
  description:
    "Dark, street-centred drill releases. Night, rain, one sodium-orange streetlight against cold blue shadow.",
  colors: [
    {
      name: "night",
      value: "#07090d",
      usage: "Ground: sky, shadows, title band",
    },
    { name: "bone", value: "#e8e5de", usage: "First title line" },
    {
      name: "signal-orange",
      value: "#ee5411",
      usage: "Second title line, the payoff words",
    },
    { name: "smoke", value: "#cdcdcd", usage: "Artist credit" },
    {
      name: "streetlight",
      value: "#f29a3a",
      usage: "Warm light in imagery, never type",
    },
    { name: "wet-steel", value: "#1c2733", usage: "Cool shadow in imagery" },
    {
      name: "statue-red",
      value: "#c8161d",
      usage: "Split statue variant: second title line",
    },
    {
      name: "echo-blue",
      value: "#2a4fc4",
      usage: "Split statue variant: offset echo behind the red",
    },
    {
      name: "frost",
      value: "#b4c2dc",
      usage: "Split statue variant: artist credit",
    },
  ],
  fonts: { heading: "Anton", subheading: "Barlow", body: "Inter" },
  // Sizes are for a 1080px-wide page and scale with the design.
  styles: [
    {
      id: "title-1",
      name: "Title line 1",
      sample: "NEVER KNEW YOU",
      props: {
        fontFamily: "Anton",
        fontSize: 128,
        color: "#e8e5de",
        uppercase: true,
        align: "center",
        lineHeight: 1,
        letterSpacing: 0,
        stretch: 112,
        outline: { width: 3.5, color: "#e8e5de" },
        shadow: { x: 0, y: 0, blur: 14, color: "#000000", opacity: 0.7 },
        distress: { amount: 80, scale: 3.2, seed: 11 },
      },
    },
    {
      id: "title-2",
      name: "Title line 2 (payoff)",
      sample: "LIKE THAT",
      props: {
        fontFamily: "Anton",
        fontSize: 221,
        color: "#ee5411",
        uppercase: true,
        align: "center",
        lineHeight: 1,
        letterSpacing: 5,
        stretch: 112,
        outline: { width: 5, color: "#ee5411" },
        shadow: { x: 0, y: 0, blur: 14, color: "#000000", opacity: 0.7 },
        distress: { amount: 80, scale: 2.2, seed: 23 },
      },
    },
    {
      id: "title-2-echo",
      name: "Title line 2 · echo",
      sample: "LIKE THAT",
      props: {
        fontFamily: "Anton",
        fontSize: 210,
        color: "#c8161d",
        uppercase: true,
        align: "center",
        lineHeight: 1,
        letterSpacing: 10,
        stretch: 112,
        outline: { width: 5, color: "#c8161d" },
        shadow: { x: -8, y: 6, blur: 0, color: "#2a4fc4", opacity: 1 },
        distress: { amount: 80, scale: 2.2, seed: 23 },
      },
    },
    {
      id: "credit",
      name: "Artist credit",
      sample: "HUBS BEATS",
      props: {
        fontFamily: "Barlow",
        fontSize: 44,
        color: "#cdcdcd",
        uppercase: true,
        align: "center",
        lineHeight: 1,
        letterSpacing: 450,
      },
    },
    {
      id: "small",
      name: "Small print",
      sample: "PROD. HUBS BEATS · OUT NOW",
      props: {
        fontFamily: "Barlow",
        fontSize: 26,
        color: "#cdcdcd",
        uppercase: true,
        align: "center",
        lineHeight: 1.3,
        letterSpacing: 250,
      },
    },
  ],
  logos: [],
  photos: [],
  templates: [
    "Reel cover · night crew",
    "Reel cover · split statue",
    "Release cover · drill",
  ],
  guidelines: [
    {
      title: "Layout",
      text: "Artist credit HUBS BEATS widely tracked and centred near the top, in smoke. Title on two uppercase centred lines of similar length, each stretched to the same width (about 83% of the page). Line one bone, line two signal-orange. Put a soft black band behind the title (Overlays > Title band) so it reads on any photo. Keep type clear of the top and bottom 12% on reels, where Instagram and TikTok put their controls. Finish with Overlays > Film grain.",
    },
    {
      title: "Imagery",
      text: "Night, council estate, rain and mist, one sodium-orange streetlight against cold blue shadow, 35mm grain. Hooded figures in balaclavas; one stands apart in the foreground looking back over a shoulder while the others watch. Leave dark space at the top and bottom. No text, logos or weapons.",
    },
    {
      title: "Image prompt (9:16)",
      text: "Vertical cinematic photograph, gritty drill music cover art. Four young men in black hoodies, puffer jackets and balaclavas on a wet council estate courtyard at night. One man in the foreground center stands apart, back half turned, glancing over his shoulder at the camera, only his eyes visible; the others loom behind in shadow watching him. Single sodium orange streetlight, cold blue shadows, rain, mist, brutalist tower block, 35mm film grain, high contrast, desaturated, menacing. Dark empty sky in the top quarter, dark wet ground in the bottom quarter. No text, no letters, no logos, no weapons.",
    },
    {
      title: "Type",
      text: "Title: Anton, stretched 112% with a same-colour outline (stands in for Impact), distressed with scratches and specks, soft black glow behind. Credit: Barlow, tracked wide (stands in for Bahnschrift). One accent colour per cover.",
    },
  ],
};

export const BUILTIN_BRANDS = [DRILL];

function readStored() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeStored(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

/** Every kit: built-ins (or their edited copies) first, then the person's. */
export function listBrands() {
  const stored = readStored();
  const byId = new Map(stored.map((k) => [k.id, k]));
  const builtins = BUILTIN_BRANDS.map((b) =>
    byId.has(b.id) ? { ...byId.get(b.id), builtin: true } : clone(b),
  );
  const own = stored.filter((k) => !BUILTIN_BRANDS.some((b) => b.id === k.id));
  return [...builtins, ...own];
}

export function getBrand(id) {
  return listBrands().find((k) => k.id === id) ?? null;
}

/** The kit the editor shows; defaults to the first built-in. */
export function activeBrand() {
  let id = null;
  try {
    id = localStorage.getItem(ACTIVE_KEY);
  } catch {
    // Storage blocked: fall back to the default kit.
  }
  return getBrand(id) ?? listBrands()[0];
}

export function setActiveBrand(id) {
  try {
    localStorage.setItem(ACTIVE_KEY, id);
  } catch {
    // Not remembered across reloads; still applies now.
  }
}

/** Saves a kit. Returns false when browser storage is full. */
export function saveBrand(kit) {
  const stored = readStored().filter((k) => k.id !== kit.id);
  const copy = clone(kit);
  delete copy.builtin;
  return writeStored([...stored, copy]);
}

/** Deletes a kit, or resets an edited built-in to its shipped version. */
export function deleteBrand(id) {
  writeStored(readStored().filter((k) => k.id !== id));
}

export function isEditedBuiltin(id) {
  return (
    BUILTIN_BRANDS.some((b) => b.id === id) &&
    readStored().some((k) => k.id === id)
  );
}

/** A new empty kit. */
export function createBrand(name = "New brand kit") {
  return {
    id: uid("brand"),
    name,
    description: "",
    colors: [],
    fonts: { heading: "Montserrat", subheading: "Inter", body: "Inter" },
    styles: [],
    logos: [],
    photos: [],
    templates: [],
    guidelines: [],
  };
}

/** Parses an exported kit file, giving it a fresh id if one clashes. */
export function importBrand(text) {
  const kit = JSON.parse(text);
  if (!kit || typeof kit !== "object" || !Array.isArray(kit.colors))
    throw new Error("Not a Hubs Designs brand kit file.");
  const base = createBrand(kit.name || "Imported kit");
  const merged = { ...base, ...kit };
  if (!merged.id || listBrands().some((k) => k.id === merged.id)) {
    merged.id = uid("brand");
    merged.name = `${merged.name} (imported)`;
  }
  delete merged.builtin;
  return merged;
}

/** Text element properties for a brand text style at a page scale. */
export function styleProps(style, scale = 1) {
  const p = clone(style.props);
  p.fontSize = Math.round(p.fontSize * scale * 10) / 10;
  if (p.outline)
    p.outline.width = Math.round(p.outline.width * scale * 10) / 10;
  if (p.shadow) {
    p.shadow.x *= scale;
    p.shadow.y *= scale;
    p.shadow.blur *= scale;
  }
  return p;
}

const STYLE_KEYS = [
  "fontFamily",
  "fontSize",
  "fontWeight",
  "color",
  "bold",
  "italic",
  "underline",
  "uppercase",
  "align",
  "lineHeight",
  "letterSpacing",
  "stretch",
  "outline",
  "shadow",
  "distress",
];

/** Captures a text element's look as a style for a 1080px-wide page. */
export function styleFromText(el, scale, name) {
  const props = {};
  for (const key of STYLE_KEYS)
    if (el[key] != null) props[key] = clone(el[key]);
  const style = {
    id: uid("style"),
    name,
    sample: el.text.split("\n")[0],
    props,
  };
  const back = styleProps(style, 1 / scale);
  return { ...style, props: back };
}

function rgb(hex) {
  const n = parseInt(String(hex).replace("#", "").slice(0, 6), 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Closest kit color to a hex value. */
export function nearestColor(kit, hex) {
  const [r, g, b] = rgb(hex);
  let best = null;
  let bestD = Infinity;
  for (const c of kit.colors) {
    const [r2, g2, b2] = rgb(c.value);
    const d = (r - r2) ** 2 * 0.3 + (g - g2) ** 2 * 0.59 + (b - b2) ** 2 * 0.11;
    if (d < bestD) {
      bestD = d;
      best = c.value;
    }
  }
  return best ?? hex;
}
