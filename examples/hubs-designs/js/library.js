// Original content library: illustrations, text presets and templates.
// Everything here is drawn in code for this project; no third-party assets.

import { BUILTIN_BRANDS, styleProps } from "./brand.js";
import {
  createImage,
  createLine,
  createShape,
  createText,
  uid,
} from "./model.js";

const svgUri = (body, vb = "0 0 200 200") =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="${vb}">${body}</svg>`)}`;

/** Original vector illustrations, used as image elements. */
export const GRAPHICS = [
  {
    name: "Sunrise",
    group: "Nature",
    src: svgUri(
      `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbd59"/><stop offset="1" stop-color="#ff5757"/></linearGradient></defs><rect width="200" height="200" fill="#fff4e0"/><circle cx="100" cy="120" r="60" fill="url(#s)"/><rect y="130" width="200" height="70" fill="#5170ff"/><path d="M0 150q25-10 50 0t50 0 50 0 50 0M0 172q25-10 50 0t50 0 50 0 50 0" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/>`,
    ),
  },
  {
    name: "Mountains",
    group: "Nature",
    src: svgUri(
      `<rect width="200" height="200" fill="#d6f1ff"/><circle cx="150" cy="50" r="22" fill="#ffde59"/><path d="M0 170 60 70l40 60 30-40 70 80z" fill="#004aad"/><path d="m60 70 14 22-14-6-14 6z" fill="#fff"/><rect y="168" width="200" height="32" fill="#00bf63"/>`,
    ),
  },
  {
    name: "Leaf",
    group: "Nature",
    src: svgUri(
      `<path d="M100 185C40 150 30 80 100 15c70 65 60 135 0 170z" fill="#00bf63"/><path d="M100 185V40M100 90l-25-20M100 120l28-24M100 150l-22-18" stroke="#03652f" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    ),
  },
  {
    name: "Blob",
    group: "Abstract",
    src: svgUri(
      `<path d="M150 40c30 30 35 80 5 115s-85 40-115 10S5 80 35 45s85-35 115-5z" fill="#cb6ce6"/>`,
    ),
  },
  {
    name: "Cloud",
    group: "Nature",
    src: svgUri(
      `<path d="M55 150a35 35 0 0 1 0-70 50 50 0 0 1 95 10 30 30 0 0 1 0 60z" fill="#5ce1e6"/>`,
    ),
  },
  {
    name: "Sparkles",
    group: "Hand-drawn",
    src: svgUri(
      `<path d="M80 20l12 40 40 12-40 12-12 40-12-40-40-12 40-12zM150 110l7 22 22 7-22 7-7 22-7-22-22-7 22-7z" fill="#ffbd59"/>`,
    ),
  },
  {
    name: "Confetti",
    group: "Abstract",
    src: svgUri(
      `<g stroke-width="8" stroke-linecap="round"><path d="M30 40l20 10" stroke="#ff5757"/><path d="M120 30l-6 20" stroke="#5170ff"/><path d="M160 80l20-6" stroke="#00bf63"/><path d="M50 140l-12 16" stroke="#ffbd59"/><path d="M100 170l20 6" stroke="#cb6ce6"/><path d="M90 90l10 10" stroke="#00c2cb"/></g><g><circle cx="70" cy="80" r="7" fill="#ff66c4"/><circle cx="150" cy="150" r="7" fill="#8c52ff"/><circle cx="170" cy="30" r="6" fill="#ff914d"/></g>`,
    ),
  },
  {
    name: "Plant",
    group: "Nature",
    src: svgUri(
      `<path d="M70 130h60l-8 60H78z" fill="#ff914d"/><path d="M100 130c0-40-10-70-40-90 0 40 15 70 40 90zM100 130c0-50 15-80 45-95 5 45-15 80-45 95z" fill="#00bf63"/>`,
    ),
  },
  {
    name: "Rainbow",
    group: "Nature",
    src: svgUri(
      `<g fill="none" stroke-width="16"><path d="M30 160a70 70 0 0 1 140 0" stroke="#ff5757"/><path d="M46 160a54 54 0 0 1 108 0" stroke="#ffbd59"/><path d="M62 160a38 38 0 0 1 76 0" stroke="#00bf63"/><path d="M78 160a22 22 0 0 1 44 0" stroke="#5170ff"/></g>`,
    ),
  },
  {
    name: "Waves",
    group: "Nature",
    src: svgUri(
      `<rect width="200" height="200" fill="#004aad"/><path d="M0 60q25-20 50 0t50 0 50 0 50 0V200H0z" fill="#38b6ff"/><path d="M0 110q25-20 50 0t50 0 50 0 50 0V200H0z" fill="#5ce1e6"/><path d="M0 160q25-20 50 0t50 0 50 0 50 0V200H0z" fill="#fff" opacity=".85"/>`,
    ),
  },
  {
    name: "Gradient orb",
    group: "Abstract",
    src: svgUri(
      `<defs><radialGradient id="g" cx=".35" cy=".35"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#ff66c4"/><stop offset="1" stop-color="#5e17eb"/></radialGradient></defs><circle cx="100" cy="100" r="90" fill="url(#g)"/>`,
    ),
  },
  {
    name: "Doodle arrow",
    group: "Hand-drawn",
    src: svgUri(
      `<path d="M20 150C60 60 120 50 170 70M150 45l22 25-30 12" fill="none" stroke="#000" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
    ),
  },
  // Music
  {
    name: "Vinyl record",
    group: "Music",
    src: svgUri(
      `<circle cx="100" cy="100" r="92" fill="#111"/><g fill="none" stroke="#333" stroke-width="2"><circle cx="100" cy="100" r="80"/><circle cx="100" cy="100" r="68"/><circle cx="100" cy="100" r="56"/><circle cx="100" cy="100" r="46"/></g><path d="M40 60a75 75 0 0 1 40-30" stroke="#fff" stroke-width="5" fill="none" opacity=".25" stroke-linecap="round"/><circle cx="100" cy="100" r="34" fill="#ff3131"/><circle cx="100" cy="100" r="5" fill="#111"/>`,
    ),
  },
  {
    name: "Headphones",
    group: "Music",
    src: svgUri(
      `<path d="M34 120V100a66 66 0 0 1 132 0v20" fill="none" stroke="#1f1f1f" stroke-width="14" stroke-linecap="round"/><rect x="22" y="112" width="40" height="66" rx="16" fill="#5170ff"/><rect x="138" y="112" width="40" height="66" rx="16" fill="#5170ff"/><rect x="40" y="122" width="12" height="46" rx="6" fill="#1f1f1f"/><rect x="148" y="122" width="12" height="46" rx="6" fill="#1f1f1f"/>`,
    ),
  },
  {
    name: "Microphone",
    group: "Music",
    src: svgUri(
      `<rect x="70" y="14" width="60" height="100" rx="30" fill="#2b2b2b"/><g stroke="#555" stroke-width="3"><path d="M74 44h52M74 58h52M74 72h52M74 86h52"/></g><path d="M52 92a48 48 0 0 0 96 0" fill="none" stroke="#1f1f1f" stroke-width="10" stroke-linecap="round"/><path d="M100 140v32M70 180h60" stroke="#1f1f1f" stroke-width="10" stroke-linecap="round"/>`,
    ),
  },
  {
    name: "Cassette",
    group: "Music",
    src: svgUri(
      `<rect x="14" y="44" width="172" height="112" rx="12" fill="#ff914d"/><rect x="30" y="58" width="140" height="56" rx="8" fill="#fff4e0"/><circle cx="70" cy="86" r="16" fill="#2b2b2b"/><circle cx="130" cy="86" r="16" fill="#2b2b2b"/><circle cx="70" cy="86" r="6" fill="#fff4e0"/><circle cx="130" cy="86" r="6" fill="#fff4e0"/><rect x="86" y="80" width="28" height="12" fill="#5c3b26"/><path d="M50 156l12-26h76l12 26z" fill="#d96f2f"/>`,
    ),
  },
  {
    name: "Speaker",
    group: "Music",
    src: svgUri(
      `<rect x="40" y="10" width="120" height="180" rx="14" fill="#2b2b2b"/><circle cx="100" cy="58" r="24" fill="#444"/><circle cx="100" cy="58" r="10" fill="#111"/><circle cx="100" cy="130" r="44" fill="#444"/><circle cx="100" cy="130" r="30" fill="#333"/><circle cx="100" cy="130" r="12" fill="#111"/>`,
    ),
  },
  {
    name: "Equalizer",
    group: "Music",
    src: svgUri(
      `<g fill="#00bf63"><rect x="14" y="110" width="20" height="76" rx="4"/><rect x="44" y="60" width="20" height="126" rx="4"/><rect x="74" y="90" width="20" height="96" rx="4"/><rect x="104" y="30" width="20" height="156" rx="4"/><rect x="134" y="76" width="20" height="110" rx="4"/><rect x="164" y="120" width="20" height="66" rx="4"/></g>`,
    ),
  },
  {
    name: "Sound wave",
    group: "Music",
    src: svgUri(
      `<g stroke="#8c52ff" stroke-width="8" stroke-linecap="round"><path d="M12 92v16M28 80v40M44 60v80M60 74v52M76 40v120M92 66v68M108 28v144M124 58v84M140 46v108M156 76v48M172 64v72M188 90v20"/></g>`,
    ),
  },
  {
    name: "Piano keys",
    group: "Music",
    src: svgUri(
      `<rect x="10" y="40" width="180" height="120" rx="6" fill="#fff" stroke="#1f1f1f" stroke-width="4"/><g stroke="#1f1f1f" stroke-width="3"><path d="M36 40v120M62 40v120M88 40v120M114 40v120M140 40v120M166 40v120"/></g><g fill="#1f1f1f"><rect x="28" y="40" width="16" height="70"/><rect x="54" y="40" width="16" height="70"/><rect x="106" y="40" width="16" height="70"/><rect x="132" y="40" width="16" height="70"/><rect x="158" y="40" width="16" height="70"/></g>`,
    ),
  },
  {
    name: "Floating notes",
    group: "Music",
    src: svgUri(
      `<g fill="#ff66c4"><ellipse cx="46" cy="150" rx="20" ry="14" transform="rotate(-20 46 150)"/><rect x="58" y="60" width="8" height="90"/><path d="M58 60l64-18v20l-64 18z"/><ellipse cx="110" cy="132" rx="20" ry="14" transform="rotate(-20 110 132)"/><rect x="122" y="42" width="8" height="90"/></g><g fill="#5ce1e6"><ellipse cx="160" cy="70" rx="14" ry="10" transform="rotate(-20 160 70)"/><rect x="168" y="14" width="6" height="56"/><path d="M174 14c10 10 20 14 16 32-4-10-10-14-16-14z"/></g>`,
    ),
  },
  {
    name: "Turntable",
    group: "Music",
    src: svgUri(
      `<rect x="8" y="30" width="184" height="140" rx="12" fill="#e6e6e6"/><circle cx="86" cy="100" r="56" fill="#111"/><circle cx="86" cy="100" r="20" fill="#5170ff"/><circle cx="86" cy="100" r="3" fill="#fff"/><circle cx="164" cy="56" r="10" fill="#9a9a9a"/><path d="M164 56l-8 80-26 6" fill="none" stroke="#6b6b6b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
    ),
  },
  // Abstract
  {
    name: "Squiggle",
    group: "Abstract",
    src: svgUri(
      `<path d="M14 120c20-50 40-50 50 0s30 50 50 0 30-50 50 0 20 30 22 10" fill="none" stroke="#ff5757" stroke-width="12" stroke-linecap="round"/>`,
    ),
  },
  {
    name: "Dot grid",
    group: "Abstract",
    src: svgUri(
      `<defs><pattern id="d" width="25" height="25" patternUnits="userSpaceOnUse"><circle cx="12.5" cy="12.5" r="4" fill="#1f1f1f"/></pattern></defs><rect width="200" height="200" fill="url(#d)"/>`,
    ),
  },
  {
    name: "Halftone",
    group: "Abstract",
    src: svgUri(
      Array.from({ length: 10 }, (_, j) =>
        Array.from({ length: 10 }, (_, i) => {
          const x = 10 + i * 20;
          const y = 10 + j * 20;
          const rad = Math.max(0.6, 9 * (1 - Math.hypot(x - 60, y - 60) / 190));
          return `<circle cx="${x}" cy="${y}" r="${rad.toFixed(1)}"/>`;
        }).join(""),
      )
        .join("")
        .replace(/^/, '<g fill="#5170ff">') + "</g>",
    ),
  },
  {
    name: "Concentric rings",
    group: "Abstract",
    src: svgUri(
      `<g fill="none" stroke="#ffbd59" stroke-width="6"><circle cx="100" cy="100" r="20"/><circle cx="100" cy="100" r="40"/><circle cx="100" cy="100" r="60"/><circle cx="100" cy="100" r="80"/></g>`,
    ),
  },
  {
    name: "Zigzag",
    group: "Abstract",
    src: svgUri(
      `<path d="M10 120l22-30 22 30 22-30 22 30 22-30 22 30 22-30 22 30" fill="none" stroke="#00c2cb" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`,
    ),
  },
  {
    name: "Line grid",
    group: "Abstract",
    src: svgUri(
      `<g stroke="#8b8b8b" stroke-width="1.5">${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 20} 0V200M0 ${i * 20}H200"/>`).join("")}</g>`,
    ),
  },
  {
    name: "Stripes",
    group: "Abstract",
    src: svgUri(
      `<defs><clipPath id="c"><circle cx="100" cy="100" r="90"/></clipPath></defs><g clip-path="url(#c)" stroke="#ff66c4" stroke-width="10">${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 22 - 100} 200 ${i * 22 + 100} 0"/>`).join("")}</g>`,
    ),
  },
  {
    name: "Gradient blob",
    group: "Abstract",
    src: svgUri(
      `<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff914d"/><stop offset="1" stop-color="#ff3131"/></linearGradient></defs><path d="M140 30c40 20 50 80 20 120s-100 40-125 0S10 50 50 30s70-20 90 0z" fill="url(#b)"/>`,
    ),
  },
  {
    name: "Memphis shapes",
    group: "Abstract",
    src: svgUri(
      `<circle cx="50" cy="50" r="26" fill="#ffde59"/><path d="M120 30l40 60h-80z" fill="#5170ff"/><rect x="30" y="120" width="50" height="50" fill="#ff66c4" transform="rotate(15 55 145)"/><path d="M110 150c10-14 20-14 30 0s20 14 30 0" fill="none" stroke="#1f1f1f" stroke-width="6" stroke-linecap="round"/><g fill="#1f1f1f"><circle cx="150" cy="120" r="4"/><circle cx="166" cy="120" r="4"/><circle cx="182" cy="120" r="4"/></g>`,
    ),
  },
  // Hand-drawn
  {
    name: "Scribble circle",
    group: "Hand-drawn",
    src: svgUri(
      `<path d="M150 50C120 22 40 30 28 90s50 90 110 70 50-90-10-110C90 40 50 60 46 70" fill="none" stroke="#ff3131" stroke-width="6" stroke-linecap="round"/>`,
    ),
  },
  {
    name: "Underline swash",
    group: "Hand-drawn",
    src: svgUri(
      `<path d="M14 120c50-20 120-26 172-14M40 140c40-10 90-12 120-6" fill="none" stroke="#ffbd59" stroke-width="9" stroke-linecap="round"/>`,
    ),
  },
  {
    name: "Brush stroke",
    group: "Hand-drawn",
    src: svgUri(
      `<path d="M12 112c30-24 70-30 120-26 20 2 40 0 58-8-8 22-30 34-62 38-40 6-80 0-116-4z" fill="#1f1f1f"/><path d="M24 104c40-12 90-14 150-14" stroke="#1f1f1f" stroke-width="3" fill="none" opacity=".6"/>`,
    ),
  },
  {
    name: "Doodle stars",
    group: "Hand-drawn",
    src: svgUri(
      `<g fill="none" stroke="#1f1f1f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M60 30l10 26 28 2-22 17 8 27-24-15-24 15 8-27-22-17 28-2z"/><path d="M140 100l7 18 19 1-15 12 5 18-16-10-16 10 5-18-15-12 19-1z"/><path d="M70 150v20M60 160h20M160 40v14M153 47h14"/></g>`,
    ),
  },
  {
    name: "Doodle heart",
    group: "Hand-drawn",
    src: svgUri(
      `<path d="M100 170C40 130 20 100 26 70c6-28 44-36 64-6 6 8 6 8 10 2 22-30 64-22 72 6 8 30-20 64-72 98z" fill="none" stroke="#ff3131" stroke-width="7" stroke-linejoin="round"/><path d="M60 80c4-10 12-14 20-12" stroke="#ff3131" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    ),
  },
  {
    name: "Doodle crown",
    group: "Hand-drawn",
    src: svgUri(
      `<path d="M30 150l-10-90 46 40 34-60 34 60 46-40-10 90z" fill="#ffde59" stroke="#1f1f1f" stroke-width="6" stroke-linejoin="round"/><path d="M34 132h132" stroke="#1f1f1f" stroke-width="5"/><g fill="#1f1f1f"><circle cx="20" cy="56" r="7"/><circle cx="100" cy="36" r="7"/><circle cx="180" cy="56" r="7"/></g>`,
    ),
  },
  {
    name: "Burst lines",
    group: "Hand-drawn",
    src: svgUri(
      `<g stroke="#1f1f1f" stroke-width="7" stroke-linecap="round">${Array.from(
        { length: 12 },
        (_, i) => {
          const a = (i * Math.PI) / 6;
          const c = Math.cos(a);
          const s = Math.sin(a);
          return `<path d="M${(100 + 44 * c).toFixed(1)} ${(100 + 44 * s).toFixed(1)}L${(100 + (i % 2 ? 72 : 88) * c).toFixed(1)} ${(100 + (i % 2 ? 72 : 88) * s).toFixed(1)}"/>`;
        },
      ).join("")}</g>`,
    ),
  },
  {
    name: "Loop arrow",
    group: "Hand-drawn",
    src: svgUri(
      `<path d="M20 60c40 0 70 20 70 50s-30 40-34 14c-4-30 50-48 110 6" fill="none" stroke="#1f1f1f" stroke-width="6" stroke-linecap="round"/><path d="M150 112l18 20-26 6" fill="none" stroke="#1f1f1f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
    ),
  },
  // Nature
  {
    name: "Sun",
    group: "Nature",
    src: svgUri(
      `<g stroke="#ffbd59" stroke-width="10" stroke-linecap="round">${Array.from(
        { length: 8 },
        (_, i) => {
          const a = (i * Math.PI) / 4;
          return `<path d="M${(100 + 62 * Math.cos(a)).toFixed(1)} ${(100 + 62 * Math.sin(a)).toFixed(1)}L${(100 + 86 * Math.cos(a)).toFixed(1)} ${(100 + 86 * Math.sin(a)).toFixed(1)}"/>`;
        },
      ).join("")}</g><circle cx="100" cy="100" r="44" fill="#ffde59"/>`,
    ),
  },
  {
    name: "Moon and stars",
    group: "Nature",
    src: svgUri(
      `<rect width="200" height="200" rx="20" fill="#0b1a3a"/><path d="M118 40a62 62 0 1 0 50 96 52 52 0 0 1-50-96z" fill="#fff4cf"/><g fill="#fff"><circle cx="40" cy="40" r="3"/><circle cx="160" cy="30" r="2"/><circle cx="170" cy="170" r="3"/><circle cx="30" cy="150" r="2"/><path d="M150 72l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/></g>`,
    ),
  },
  {
    name: "Palm tree",
    group: "Nature",
    src: svgUri(
      `<path d="M100 186c4-50 0-90-10-120" fill="none" stroke="#a0673a" stroke-width="12" stroke-linecap="round"/><g fill="#00bf63"><path d="M92 64C70 40 40 40 18 56c26-4 50 4 74 8z"/><path d="M92 64c10-30 40-46 74-40-28 6-52 22-74 40z"/><path d="M92 64c-30 0-52 20-60 50 18-24 38-40 60-50z"/><path d="M92 64c30-4 56 14 68 42-20-20-42-34-68-42z"/><path d="M92 64c-6-26-26-46-50-52 18 14 34 32 50 52z"/></g><ellipse cx="100" cy="188" rx="60" ry="8" fill="#ffde59"/>`,
    ),
  },
  {
    name: "Cactus",
    group: "Nature",
    src: svgUri(
      `<path d="M86 180V50a14 14 0 0 1 28 0v130z" fill="#00bf63"/><path d="M86 120H62a12 12 0 0 1-12-12V80a8 8 0 0 1 16 0v24h20zM114 100h20V72a8 8 0 0 1 16 0v28a12 12 0 0 1-12 12h-24z" fill="#00bf63"/><path d="M66 160h68l-8 32H74z" fill="#ff914d"/>`,
    ),
  },
  {
    name: "Flower",
    group: "Nature",
    src: svgUri(
      `<path d="M100 120v74" stroke="#00bf63" stroke-width="8"/><path d="M100 170c-20-20-40-16-50-4 20 6 34 8 50 4z" fill="#00bf63"/><g fill="#ff66c4">${Array.from({ length: 6 }, (_, i) => `<ellipse cx="100" cy="58" rx="20" ry="34" transform="rotate(${i * 60} 100 92)"/>`).join("")}</g><circle cx="100" cy="92" r="18" fill="#ffde59"/>`,
    ),
  },
  {
    name: "Lightning cloud",
    group: "Nature",
    src: svgUri(
      `<path d="M50 120a32 32 0 0 1 0-64 44 44 0 0 1 84 6 28 28 0 0 1 6 58z" fill="#9aa5b8"/><path d="M104 110l-24 44h20l-10 36 34-50h-20l12-30z" fill="#ffde59"/>`,
    ),
  },
  // Badges
  {
    name: "Out now badge",
    group: "Badges",
    src: svgUri(
      `<path d="${Array.from({ length: 32 }, (_, i) => {
        const a = (i * Math.PI) / 16;
        const k = i % 2 ? 84 : 96;
        return `${i ? "L" : "M"}${(100 + k * Math.cos(a)).toFixed(1)} ${(100 + k * Math.sin(a)).toFixed(1)}`;
      }).join(
        "",
      )}Z" fill="#ff3131"/><text x="100" y="94" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="34" fill="#fff">OUT</text><text x="100" y="130" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="34" fill="#fff">NOW</text>`,
    ),
  },
  {
    name: "New badge",
    group: "Badges",
    src: svgUri(
      `<circle cx="100" cy="100" r="80" fill="#ffde59"/><circle cx="100" cy="100" r="68" fill="none" stroke="#1f1f1f" stroke-width="3" stroke-dasharray="6 6"/><text x="100" y="116" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="44" fill="#1f1f1f">NEW</text>`,
    ),
  },
  {
    name: "Sale tag",
    group: "Badges",
    src: svgUri(
      `<path d="M20 100l40-56h120v112H60z" fill="#00bf63"/><circle cx="58" cy="100" r="9" fill="#fff"/><text x="120" y="112" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="32" fill="#fff">SALE</text>`,
    ),
  },
  {
    name: "Live label",
    group: "Badges",
    src: svgUri(
      `<rect x="20" y="66" width="160" height="68" rx="34" fill="#ff3131"/><circle cx="58" cy="100" r="12" fill="#fff"/><text x="122" y="115" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="40" fill="#fff">LIVE</text>`,
    ),
  },
  {
    name: "Coming soon ribbon",
    group: "Badges",
    src: svgUri(
      `<path d="M4 80h28v50H4l12-25zM196 80h-28v50h28l-12-25z" fill="#3a1d8f"/><rect x="24" y="70" width="152" height="54" fill="#8c52ff"/><text x="100" y="105" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="18" fill="#fff">COMING SOON</text>`,
    ),
  },
  {
    name: "New single sticker",
    group: "Badges",
    src: svgUri(
      `<rect x="20" y="58" width="160" height="84" rx="10" fill="#1f1f1f" transform="rotate(-6 100 100)"/><text x="100" y="92" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="22" fill="#ffde59" transform="rotate(-6 100 100)">NEW SINGLE</text><text x="100" y="124" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="18" fill="#fff" transform="rotate(-6 100 100)">stream it now</text>`,
    ),
  },
  {
    name: "Five stars",
    group: "Badges",
    src: svgUri(
      `<g fill="#ffbd59">${[20, 60, 100, 140, 180].map((x) => `<path transform="translate(${x} 100) scale(1.2) translate(${-x} -100)" d="M${x} 82l6.5 13 14.5 2-10.5 10 2.5 14.5-13-7-13 7 2.5-14.5-10.5-10 14.5-2z"/>`).join("")}</g>`,
    ),
  },
];

/** Emoji stickers, inserted as text so they stay crisp at any size. */
export const STICKER_GROUPS = [
  ["Faces", "😀 😂 🥹 😍 😎 🤩 🥳 😭 😤 🤯 😴 🤔 🙃 😇 😈 💀"],
  ["Hands and people", "👍 👏 🙌 🤝 ✌️ 🤘 👀 💪 🙏 👑 💃 🕺"],
  ["Music and party", "🎵 🎶 🎤 🎧 🎹 🎸 🥁 🎷 💿 📻 🎉 🎊 🎈 🎁 🍾 🥂"],
  ["Nature", "🌈 🌸 🌻 🌹 🌴 🌵 🍀 🌙 ☀️ ⛅ ❄️ 🌊 🌋 🦋 🐝 🐶"],
  ["Food and drink", "☕ 🍕 🍔 🍟 🍩 🍦 🍓 🍋 🥑 🌮 🍿 🧋"],
  ["Objects and travel", "🚀 ✈️ 🚗 🏠 📸 💡 📌 📣 🔔 🔑 💎 💰 📅 ⏰ 🏆 🎯"],
  ["Symbols", "🔥 ⭐ ✨ ⚡ 💥 💯 ❤️ 🧡 💛 💚 💙 💜 🖤 🤍 ✅ ❌ ❗ ❓ ➡️ 🔴"],
].map(([name, list]) => ({ name, emoji: list.split(" ") }));

export const STICKERS = STICKER_GROUPS.flatMap((g) => g.emoji);

/** Grey image with a mountain icon, shown in an empty frame. */
export const FRAME_PLACEHOLDER = svgUri(
  `<rect width="200" height="200" fill="#d9dce3"/><g fill="#a4aab6"><circle cx="128" cy="76" r="14"/><path d="M52 140l34-44 22 28 14-16 26 32z"/></g>`,
);

/** Builds the "Add a heading / subheading / body" presets. */
export function textPreset(kind, design) {
  const s = Math.min(design.width, design.height) / 1080;
  const presets = {
    heading: {
      text: "Add a heading",
      fontFamily: "Montserrat",
      fontSize: 96 * s,
      bold: true,
      w: 900 * s,
    },
    subheading: {
      text: "Add a subheading",
      fontFamily: "Montserrat",
      fontSize: 56 * s,
      bold: true,
      w: 800 * s,
    },
    body: {
      text: "Add a little bit of body text",
      fontFamily: "Inter",
      fontSize: 32 * s,
      w: 700 * s,
    },
  };
  return createText(presets[kind]);
}

/** Multi-element font combinations from the Text panel. */
export const FONT_COMBOS = [
  {
    name: "Big sale",
    build: (s) => [
      createText({
        text: "SUMMER\nSALE",
        fontFamily: "Bebas Neue",
        fontSize: 200 * s,
        lineHeight: 0.95,
        color: "#ff3131",
        w: 700 * s,
      }),
      createText({
        text: "Up to 50% off everything",
        fontFamily: "Montserrat",
        fontSize: 40 * s,
        bold: true,
        y: 400 * s,
        w: 700 * s,
      }),
    ],
  },
  {
    name: "Elegant",
    build: (s) => [
      createText({
        text: "Save the date",
        fontFamily: "Pacifico",
        fontSize: 110 * s,
        color: "#5e17eb",
        w: 800 * s,
      }),
      createText({
        text: "JUNE 14 · THE OLD MILL",
        fontFamily: "Lora",
        fontSize: 36 * s,
        letterSpacing: 200,
        y: 260 * s,
        w: 800 * s,
      }),
    ],
  },
  {
    name: "Editorial",
    build: (s) => [
      createText({
        text: "The quiet issue",
        fontFamily: "Playfair Display",
        fontSize: 120 * s,
        italic: true,
        w: 800 * s,
        lineHeight: 1.05,
      }),
      createText({
        text: "Stories about slowing down",
        fontFamily: "Inter",
        fontSize: 34 * s,
        color: "#545454",
        y: 300 * s,
        w: 800 * s,
      }),
    ],
  },
  {
    name: "Handwritten",
    build: (s) => [
      createText({
        text: "you've got this!",
        fontFamily: "Caveat",
        fontSize: 140 * s,
        color: "#00bf63",
        w: 800 * s,
      }),
    ],
  },
];

/** Templates are written in fractions of the page so they fit any size. */
export const TEMPLATES = [
  {
    name: "Bold launch",
    build(W, H) {
      const s = Math.min(W, H) / 1080;
      return {
        background: { gradient: ["#8c52ff", "#5ce1e6"], angle: 135 },
        elements: [
          createShape("circle", {
            x: W * 0.62,
            y: -H * 0.1,
            w: W * 0.55,
            h: W * 0.55,
            fill: "#ffffff",
            opacity: 0.15,
          }),
          createText({
            text: "NEW\nCOLLECTION",
            fontFamily: "Archivo Black",
            fontSize: 112 * s,
            color: "#ffffff",
            align: "left",
            lineHeight: 1,
            x: W * 0.08,
            y: H * 0.3,
            w: W * 0.84,
          }),
          createText({
            text: "Available from Friday",
            fontFamily: "Inter",
            fontSize: 40 * s,
            color: "#ffffff",
            align: "left",
            x: W * 0.08,
            y: H * 0.62,
            w: W * 0.8,
          }),
          createShape("rounded", {
            x: W * 0.08,
            y: H * 0.76,
            w: 360 * s,
            h: 96 * s,
            fill: "#ffffff",
            radius: 48 * s,
          }),
          createText({
            text: "Shop now",
            fontFamily: "Montserrat",
            bold: true,
            fontSize: 38 * s,
            color: "#5e17eb",
            x: W * 0.08,
            y: H * 0.76 + 22 * s,
            w: 360 * s,
          }),
        ],
      };
    },
  },
  {
    name: "Minimal quote",
    build(W, H) {
      const s = Math.min(W, H) / 1080;
      return {
        background: { color: "#fff7ec" },
        elements: [
          createText({
            text: "“",
            fontFamily: "Playfair Display",
            fontSize: 300 * s,
            color: "#ff914d",
            x: W * 0.1,
            y: H * 0.12,
            w: W * 0.8,
          }),
          createText({
            text: "Simplicity is the ultimate sophistication.",
            fontFamily: "Playfair Display",
            italic: true,
            fontSize: 80 * s,
            lineHeight: 1.2,
            x: W * 0.1,
            y: H * 0.38,
            w: W * 0.8,
          }),
          createLine({
            x: W * 0.42,
            y: H * 0.72,
            w: W * 0.16,
            h: 20 * s,
            strokeWidth: 4 * s,
            stroke: "#ff914d",
          }),
          createText({
            text: "A FAVOURITE SAYING",
            fontFamily: "Inter",
            fontSize: 28 * s,
            letterSpacing: 250,
            color: "#545454",
            x: W * 0.1,
            y: H * 0.77,
            w: W * 0.8,
          }),
        ],
      };
    },
  },
  {
    name: "Event night",
    build(W, H) {
      const s = Math.min(W, H) / 1080;
      return {
        background: { color: "#0b0b2b" },
        elements: [
          createImage(GRAPHICS[6].src, {
            x: W * 0.05,
            y: H * 0.05,
            w: W * 0.9,
            h: W * 0.9,
            opacity: 0.55,
          }),
          createText({
            text: "Rooftop",
            fontFamily: "Pacifico",
            fontSize: 150 * s,
            color: "#ff66c4",
            x: W * 0.05,
            y: H * 0.3,
            w: W * 0.9,
          }),
          createText({
            text: "PARTY",
            fontFamily: "Bebas Neue",
            fontSize: 220 * s,
            color: "#ffffff",
            letterSpacing: 100,
            x: W * 0.05,
            y: H * 0.45,
            w: W * 0.9,
          }),
          createText({
            text: "SAT 9PM · BRING A FRIEND",
            fontFamily: "Space Grotesk",
            fontSize: 36 * s,
            color: "#5ce1e6",
            letterSpacing: 150,
            x: W * 0.05,
            y: H * 0.75,
            w: W * 0.9,
          }),
        ],
      };
    },
  },
  {
    name: "Nature notes",
    build(W, H) {
      const s = Math.min(W, H) / 1080;
      return {
        background: { color: "#e9f7ef" },
        elements: [
          createImage(GRAPHICS[1].src, {
            x: W * 0.1,
            y: H * 0.08,
            w: W * 0.8,
            h: H * 0.5,
          }),
          createText({
            text: "Weekend hike",
            fontFamily: "DM Serif Display",
            fontSize: 110 * s,
            color: "#03652f",
            x: W * 0.1,
            y: H * 0.63,
            w: W * 0.8,
          }),
          createText({
            text: "Meet at the trailhead at 8am. Pack water, snacks and good shoes.",
            fontFamily: "Inter",
            fontSize: 34 * s,
            color: "#2c4a37",
            x: W * 0.15,
            y: H * 0.78,
            w: W * 0.7,
          }),
        ],
      };
    },
  },
  {
    name: "Product card",
    build(W, H) {
      const s = Math.min(W, H) / 1080;
      return {
        background: { color: "#ffffff" },
        elements: [
          createShape("rect", {
            x: 0,
            y: 0,
            w: W,
            h: H * 0.55,
            fill: "#ffde59",
          }),
          createImage(GRAPHICS[7].src, {
            x: W * 0.3,
            y: H * 0.08,
            w: W * 0.4,
            h: W * 0.4,
          }),
          createShape("burst", {
            x: W * 0.72,
            y: H * 0.06,
            w: 220 * s,
            h: 220 * s,
            fill: "#ff3131",
          }),
          createText({
            text: "-30%",
            fontFamily: "Archivo Black",
            fontSize: 54 * s,
            color: "#ffffff",
            x: W * 0.72,
            y: H * 0.06 + 78 * s,
            w: 220 * s,
          }),
          createText({
            text: "Desk plant",
            fontFamily: "Poppins",
            bold: true,
            fontSize: 90 * s,
            x: W * 0.08,
            y: H * 0.62,
            w: W * 0.84,
            align: "left",
          }),
          createText({
            text: "Low maintenance. High happiness.",
            fontFamily: "Poppins",
            fontSize: 38 * s,
            color: "#545454",
            x: W * 0.08,
            y: H * 0.75,
            w: W * 0.84,
            align: "left",
          }),
        ],
      };
    },
  },
  {
    name: "Pitch title",
    build(W, H) {
      const s = Math.min(W, H) / 1080;
      return {
        background: { color: "#111111" },
        elements: [
          createShape("rect", {
            x: 0,
            y: H * 0.88,
            w: W,
            h: H * 0.12,
            fill: "#8c52ff",
          }),
          createText({
            text: "Quarterly review",
            fontFamily: "Space Grotesk",
            bold: true,
            fontSize: 120 * s,
            color: "#ffffff",
            align: "left",
            x: W * 0.08,
            y: H * 0.32,
            w: W * 0.84,
          }),
          createText({
            text: "Team update · Q3",
            fontFamily: "Inter",
            fontSize: 44 * s,
            color: "#a6a6a6",
            align: "left",
            x: W * 0.08,
            y: H * 0.52,
            w: W * 0.84,
          }),
        ],
      };
    },
  },
];

/**
 * "Never knew you like that" reel covers, laid out on a 1536×2720 grid and
 * scaled to the page. Text effects: letter-spaced brand line, distressed
 * heavy condensed title, offset echo shadow (version B). Drop a photo on the
 * page and use "Fill page" to put it behind everything.
 */
function reelText(W, H, { brand, line1, line2, echo }) {
  const s = W / 1536;
  const y = (v) => (v / 2720) * H;
  const title = {
    fontFamily: "Anton",
    align: "center",
    lineHeight: 1,
    x: 0,
    w: W,
    stretch: 112,
    distress: { amount: 80, scale: 3.2, seed: 11 },
  };
  return [
    createText({
      text: "HUBS BEATS",
      fontFamily: "Barlow",
      fontSize: 62 * s,
      color: brand,
      letterSpacing: 400,
      lineHeight: 1,
      x: 0,
      y: y(echo ? 406 : 349),
      w: W,
    }),
    createText({
      ...title,
      text: "NEVER KNEW YOU",
      fontSize: (echo ? 170 : 182) * s,
      letterSpacing: echo ? 5 : 0,
      color: line1,
      outline: { width: 5 * s, color: line1 },
      y: y(echo ? 1711 : 1683),
    }),
    createText({
      ...title,
      text: "LIKE THAT",
      fontSize: (echo ? 298 : 314) * s,
      letterSpacing: echo ? 10 : 5,
      color: line2,
      outline: { width: 7 * s, color: line2 },
      y: y(echo ? 1895 : 1873),
      distress: { amount: 80, scale: 2.2, seed: 23 },
      shadow: echo
        ? { x: -12 * s, y: 8 * s, blur: 0, color: "#2a4fc4", opacity: 1 }
        : null,
    }),
  ];
}

const fade = (W, H, from, to, stops) =>
  createShape("rect", {
    x: 0,
    y: from * H,
    w: W,
    h: (to - from) * H,
    fill: "#000000",
    gradient: { type: "linear", angle: 180, stops },
  });

const grain = (W, H) =>
  createShape("rect", {
    x: 0,
    y: 0,
    w: W,
    h: H,
    fill: "#808080",
    grain: { seed: 5, size: Math.max(1, Math.round(W / 1080)) },
    blend: "overlay",
    opacity: 0.3,
    locked: true,
  });

const glow = (x, y, w, h, color, alpha, blend = "screen") =>
  createShape("rect", {
    x,
    y,
    w,
    h,
    fill: color,
    blend,
    gradient: {
      type: "radial",
      cx: 0.5,
      cy: 0.5,
      stops: [
        [0, color, alpha],
        [0.7, color, 0],
      ],
    },
  });

TEMPLATES.push(
  {
    name: "Reel cover · night crew",
    preset: "reel",
    build(W, H) {
      return {
        background: { gradient: ["#0b0e14", "#1b130c"], angle: 180 },
        elements: [
          glow(-W * 0.25, H * 0.05, W * 0.9, W * 0.9, "#ff8a1f", 0.55),
          glow(W * 0.1, H * 0.12, W * 0.12, W * 0.12, "#ffd28a", 0.9),
          fade(W, H, 0.55, 1, [
            [0, "#000000", 0],
            [1, "#000000", 0.85],
          ]),
          createShape("rect", {
            x: 0,
            y: 0,
            w: W,
            h: H,
            fill: "#000000",
            gradient: {
              type: "radial",
              cx: 0.5,
              cy: 0.45,
              stops: [
                [0.5, "#000000", 0],
                [1, "#000000", 0.75],
              ],
            },
          }),
          ...reelText(W, H, {
            brand: "#cdcdcd",
            line1: "#e8e5de",
            line2: "#ee5411",
          }),
          grain(W, H),
        ],
      };
    },
  },
  {
    name: "Reel cover · split statue",
    preset: "reel",
    build(W, H) {
      return {
        background: { color: "#030303" },
        elements: [
          glow(-W * 0.35, H * 0.22, W * 0.9, W * 1.1, "#d01a22", 0.55),
          glow(W * 0.45, H * 0.18, W * 0.9, W * 1.1, "#1d4fd0", 0.55),
          glow(W * 0.1, H * 0.12, W * 0.8, W * 0.6, "#8a95a8", 0.18),
          fade(W, H, 0.6, 1, [
            [0, "#000000", 0],
            [0.6, "#000000", 0.9],
            [1, "#000000", 1],
          ]),
          ...reelText(W, H, {
            brand: "#b4c2dc",
            line1: "#ebebeb",
            line2: "#c8161d",
            echo: true,
          }),
          grain(W, H),
        ],
      };
    },
  },
);

/**
 * Square release artwork in the Drill Design kit (3000×3000 for streaming
 * stores). Sizes follow the kit's text styles, scaled from a 1080px page.
 */
TEMPLATES.push({
  name: "Release cover · drill",
  preset: "album",
  build(W, H) {
    const kit = BUILTIN_BRANDS[0];
    const s = Math.min(W, H) / 1080;
    const style = (id) =>
      styleProps(
        kit.styles.find((x) => x.id === id),
        s,
      );
    const t1 = style("title-1");
    const t2 = style("title-2");
    const y1 = H * 0.55;
    const y2 = y1 + t1.fontSize * 0.925 + 30 * s - t2.fontSize * 0.065;
    return {
      background: { gradient: ["#0b0e14", "#07090d"], angle: 180 },
      elements: [
        glow(-W * 0.2, -H * 0.15, W * 1.0, H * 1.0, "#f29a3a", 0.5),
        glow(W * 0.45, H * 0.1, W * 0.8, H * 0.8, "#1c2733", 0.9),
        fade(W, H, 0.45, 1, [
          [0, "#07090d", 0],
          [0.45, "#07090d", 0.72],
          [1, "#07090d", 0.9],
        ]),
        createText({
          ...style("credit"),
          text: "HUBS BEATS",
          x: 0,
          y: H * 0.085,
          w: W,
        }),
        createText({ ...t1, text: "NEVER KNEW YOU", x: 0, y: y1, w: W }),
        createText({ ...t2, text: "LIKE THAT", x: 0, y: y2, w: W }),
        grain(W, H),
      ],
    };
  },
});

/** Builds a template page's contents with fresh ids. */
export function buildTemplate(template, design) {
  const page = template.build(design.width, design.height);
  page.elements = page.elements
    .filter(Boolean)
    .map((el) => ({ ...el, id: uid() }));
  return page;
}
