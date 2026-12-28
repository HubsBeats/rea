// Shape geometry shared by the DOM renderer (SVG) and the PNG exporter
// (Path2D accepts the same SVG path strings).

const r = (n) => Math.round(n * 100) / 100;

function polygon(points) {
  return `M${points.map(([x, y]) => `${r(x)} ${r(y)}`).join(" L")} Z`;
}

function regular(w, h, sides, rotation = -Math.PI / 2) {
  const points = [];
  for (let i = 0; i < sides; i += 1) {
    const a = rotation + (i * 2 * Math.PI) / sides;
    points.push([w / 2 + (w / 2) * Math.cos(a), h / 2 + (h / 2) * Math.sin(a)]);
  }
  return polygon(points);
}

function star(w, h, spikes = 5, inner = 0.45) {
  const points = [];
  for (let i = 0; i < spikes * 2; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / spikes;
    const k = i % 2 === 0 ? 1 : inner;
    points.push([
      w / 2 + (w / 2) * k * Math.cos(a),
      h / 2 + (h / 2) * k * Math.sin(a),
    ]);
  }
  return polygon(points);
}

function roundedRect(w, h, radius) {
  const rad = Math.max(0, Math.min(radius, w / 2, h / 2));
  if (rad === 0) return `M0 0 H${r(w)} V${r(h)} H0 Z`;
  return [
    `M${r(rad)} 0 H${r(w - rad)}`,
    `A${r(rad)} ${r(rad)} 0 0 1 ${r(w)} ${r(rad)} V${r(h - rad)}`,
    `A${r(rad)} ${r(rad)} 0 0 1 ${r(w - rad)} ${r(h)} H${r(rad)}`,
    `A${r(rad)} ${r(rad)} 0 0 1 0 ${r(h - rad)} V${r(rad)}`,
    `A${r(rad)} ${r(rad)} 0 0 1 ${r(rad)} 0 Z`,
  ].join(" ");
}

function ellipse(w, h) {
  const rx = w / 2;
  const ry = h / 2;
  return `M0 ${r(ry)} A${r(rx)} ${r(ry)} 0 1 0 ${r(w)} ${r(ry)} A${r(rx)} ${r(ry)} 0 1 0 0 ${r(ry)} Z`;
}

function heart(w, h) {
  const p = (x, y) => `${r(x * w)} ${r(y * h)}`;
  return [
    `M${p(0.5, 0.95)}`,
    `C${p(0.15, 0.7)} ${p(0, 0.5)} ${p(0, 0.3)}`,
    `C${p(0, 0.12)} ${p(0.14, 0)} ${p(0.28, 0)}`,
    `C${p(0.38, 0)} ${p(0.46, 0.06)} ${p(0.5, 0.16)}`,
    `C${p(0.54, 0.06)} ${p(0.62, 0)} ${p(0.72, 0)}`,
    `C${p(0.86, 0)} ${p(1, 0.12)} ${p(1, 0.3)}`,
    `C${p(1, 0.5)} ${p(0.85, 0.7)} ${p(0.5, 0.95)} Z`,
  ].join(" ");
}

function arrow(w, h) {
  const head = Math.min(w * 0.4, h);
  return polygon([
    [0, h * 0.3],
    [w - head, h * 0.3],
    [w - head, 0],
    [w, h / 2],
    [w - head, h],
    [w - head, h * 0.7],
    [0, h * 0.7],
  ]);
}

function bubble(w, h) {
  const body = h * 0.8;
  const rad = Math.min(w, body) * 0.18;
  return [
    `M${r(rad)} 0 H${r(w - rad)} Q${r(w)} 0 ${r(w)} ${r(rad)}`,
    `V${r(body - rad)} Q${r(w)} ${r(body)} ${r(w - rad)} ${r(body)}`,
    `H${r(w * 0.4)} L${r(w * 0.2)} ${r(h)} L${r(w * 0.24)} ${r(body)}`,
    `H${r(rad)} Q0 ${r(body)} 0 ${r(body - rad)} V${r(rad)} Q0 0 ${r(rad)} 0 Z`,
  ].join(" ");
}

function cross(w, h) {
  const t = 0.32;
  return polygon([
    [w * t, 0],
    [w * (1 - t), 0],
    [w * (1 - t), h * t],
    [w, h * t],
    [w, h * (1 - t)],
    [w * (1 - t), h * (1 - t)],
    [w * (1 - t), h],
    [w * t, h],
    [w * t, h * (1 - t)],
    [0, h * (1 - t)],
    [0, h * t],
    [w * t, h * t],
  ]);
}

/**
 * Scales a path drawn in a 100x100 box to w x h. Only absolute commands
 * (M L H V C S Q T A Z) are used in the drawings below.
 */
const ARGS = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
function fit(d) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g);
  return (w, h) => {
    const sx = w / 100;
    const sy = h / 100;
    const out = [];
    let cmd = "";
    let i = 0;
    while (i < tokens.length) {
      if (/[A-Za-z]/.test(tokens[i])) {
        cmd = tokens[i++];
        out.push(cmd);
        if (cmd === "Z") continue;
      }
      const n = ARGS[cmd];
      const a = tokens.slice(i, i + n).map(Number);
      i += n;
      if (cmd === "H") out.push(r(a[0] * sx));
      else if (cmd === "V") out.push(r(a[0] * sy));
      else if (cmd === "A")
        out.push(
          r(a[0] * sx),
          r(a[1] * sy),
          a[2],
          a[3],
          a[4],
          r(a[5] * sx),
          r(a[6] * sy),
        );
      else out.push(...a.map((v, k) => r(v * (k % 2 ? sy : sx))));
    }
    return out.join(" ");
  };
}

/** Polygon from points in a 100x100 box. */
const poly = (points) => (w, h) =>
  polygon(points.map(([x, y]) => [(x * w) / 100, (y * h) / 100]));

/** Circle path (clockwise) in the 100x100 box, for use inside fit(). */
const circ = (cx, cy, rad) =>
  `M${cx - rad} ${cy} A${rad} ${rad} 0 1 1 ${cx + rad} ${cy} A${rad} ${rad} 0 1 1 ${cx - rad} ${cy} Z`;

function insetEllipse(w, h, k) {
  const dx = w * k;
  const dy = h * k;
  const rx = w / 2 - dx;
  const ry = h / 2 - dy;
  return `M${r(dx)} ${r(h / 2)} A${r(rx)} ${r(ry)} 0 1 0 ${r(w - dx)} ${r(h / 2)} A${r(rx)} ${r(ry)} 0 1 0 ${r(dx)} ${r(h / 2)} Z`;
}

/** Circle with rounded bumps around the edge, like a seal or badge. */
function scallop(w, h, bumps, inner, outer) {
  const at = (a, k) =>
    `${r(w / 2 + (w / 2) * k * Math.cos(a))} ${r(h / 2 + (h / 2) * k * Math.sin(a))}`;
  const step = (2 * Math.PI) / bumps;
  const start = -Math.PI / 2;
  const parts = [`M${at(start, inner)}`];
  for (let i = 0; i < bumps; i += 1) {
    const a = start + i * step;
    parts.push(
      `C${at(a + step * 0.1, outer)} ${at(a + step * 0.9, outer)} ${at(a + step, inner)}`,
    );
  }
  return `${parts.join(" ")} Z`;
}

function gear(w, h) {
  const teeth = 8;
  const points = [];
  for (let i = 0; i < teeth * 4; i += 1) {
    const a =
      -Math.PI / 2 + (i * Math.PI) / (teeth * 2) - Math.PI / (teeth * 4);
    const k = i % 4 === 0 || i % 4 === 1 ? 1 : 0.78;
    points.push([
      w / 2 + (w / 2) * k * Math.cos(a),
      h / 2 + (h / 2) * k * Math.sin(a),
    ]);
  }
  return `${polygon(points)} ${insetEllipse(w, h, 0.32)}`;
}

function doubleArrow(w, h) {
  const head = Math.min(w * 0.3, h);
  return polygon([
    [0, h / 2],
    [head, 0],
    [head, h * 0.3],
    [w - head, h * 0.3],
    [w - head, 0],
    [w, h / 2],
    [w - head, h],
    [w - head, h * 0.7],
    [head, h * 0.7],
    [head, h],
  ]);
}

/** Each shape: path generator, panel group, default aspect (h / w), tags. */
const SHAPES = {
  // Basic
  rect: {
    group: "basic",
    gen: (w, h, el) => roundedRect(w, h, el.radius ?? 0),
    tags: "square rectangle box",
  },
  rounded: {
    group: "basic",
    gen: (w, h, el) => roundedRect(w, h, el.radius ?? Math.min(w, h) * 0.2),
    tags: "rounded square",
  },
  pill: {
    group: "basic",
    gen: (w, h) => roundedRect(w, h, Math.min(w, h) / 2),
    aspect: 0.45,
    tags: "capsule button",
  },
  circle: {
    group: "basic",
    gen: (w, h) => ellipse(w, h),
    tags: "round ellipse oval dot",
  },
  ring: {
    group: "basic",
    gen: (w, h) => `${ellipse(w, h)} ${insetEllipse(w, h, 0.14)}`,
    evenodd: true,
    tags: "donut circle outline",
  },
  semicircle: {
    group: "basic",
    gen: fit("M0 100 A50 100 0 0 1 100 100 Z"),
    aspect: 0.5,
    tags: "half circle",
  },
  quarter: {
    group: "basic",
    gen: fit("M0 0 A100 100 0 0 1 100 100 L0 100 Z"),
    tags: "quarter circle pie",
  },
  arch: {
    group: "basic",
    gen: fit("M0 100 V50 A50 50 0 0 1 100 50 V100 Z"),
    aspect: 1.3,
    tags: "door window",
  },
  squircle: {
    group: "basic",
    gen: fit(
      "M50 0 C88 0 100 12 100 50 C100 88 88 100 50 100 C12 100 0 88 0 50 C0 12 12 0 50 0 Z",
    ),
    tags: "rounded app icon",
  },
  squareOutline: {
    group: "basic",
    gen: (w, h) => {
      const t = Math.min(w, h) * 0.12;
      return `${roundedRect(w, h, 0)} M${r(t)} ${r(t)} V${r(h - t)} H${r(w - t)} V${r(t)} Z`;
    },
    evenodd: true,
    tags: "frame border outline square",
  },
  blob: {
    group: "basic",
    gen: fit(
      "M75 20 C90 35 92.5 60 77.5 77.5 C62.5 95 35 97.5 20 82.5 C5 67.5 2.5 40 17.5 22.5 C32.5 5 60 5 75 20 Z",
    ),
    tags: "organic",
  },
  triangle: {
    group: "basic",
    gen: poly([
      [50, 0],
      [100, 100],
      [0, 100],
    ]),
    tags: "",
  },
  rightTriangle: {
    group: "basic",
    gen: poly([
      [0, 0],
      [100, 100],
      [0, 100],
    ]),
    tags: "triangle corner",
  },
  diamond: {
    group: "basic",
    gen: poly([
      [50, 0],
      [100, 50],
      [50, 100],
      [0, 50],
    ]),
    tags: "rhombus",
  },
  parallelogram: {
    group: "basic",
    gen: poly([
      [25, 0],
      [100, 0],
      [75, 100],
      [0, 100],
    ]),
    aspect: 0.6,
    tags: "slant",
  },
  trapezoid: {
    group: "basic",
    gen: poly([
      [20, 0],
      [80, 0],
      [100, 100],
      [0, 100],
    ]),
    aspect: 0.6,
    tags: "",
  },
  leaf: {
    group: "basic",
    gen: fit("M0 100 C0 40 40 0 100 0 C100 60 60 100 0 100 Z"),
    tags: "petal nature",
  },
  // Polygons and stars
  pentagon: {
    group: "stars",
    gen: (w, h) => regular(w, h, 5),
    tags: "polygon",
  },
  hexagon: {
    group: "stars",
    gen: (w, h) => regular(w, h, 6, 0),
    tags: "polygon honeycomb",
  },
  heptagon: {
    group: "stars",
    gen: (w, h) => regular(w, h, 7),
    tags: "polygon",
  },
  octagon: {
    group: "stars",
    gen: (w, h) => regular(w, h, 8, Math.PI / 8),
    tags: "polygon stop",
  },
  decagon: {
    group: "stars",
    gen: (w, h) => regular(w, h, 10),
    tags: "polygon",
  },
  star4: {
    group: "stars",
    gen: (w, h) => star(w, h, 4, 0.38),
    tags: "star four point",
  },
  sparkle: {
    group: "stars",
    gen: fit("M50 0 Q56 44 100 50 Q56 56 50 100 Q44 56 0 50 Q44 44 50 0 Z"),
    tags: "twinkle shine star glint",
  },
  star: {
    group: "stars",
    gen: (w, h) => star(w, h),
    tags: "five point favourite",
  },
  star6: {
    group: "stars",
    gen: (w, h) => star(w, h, 6, 0.55),
    tags: "star six point",
  },
  star8: {
    group: "stars",
    gen: (w, h) => star(w, h, 8, 0.6),
    tags: "star eight point",
  },
  burst: {
    group: "stars",
    gen: (w, h) => star(w, h, 12, 0.72),
    tags: "starburst sale badge",
  },
  sunburst: {
    group: "stars",
    gen: (w, h) => star(w, h, 24, 0.82),
    tags: "starburst badge sticker",
  },
  seal: {
    group: "stars",
    gen: (w, h) => scallop(w, h, 16, 0.9, 1.04),
    tags: "badge stamp scalloped",
  },
  flower: {
    group: "stars",
    gen: (w, h) => scallop(w, h, 6, 0.35, 1.3),
    tags: "petal blossom nature",
  },
  gear: { group: "stars", gen: gear, evenodd: true, tags: "cog settings" },
  // Arrows
  arrow: { group: "arrows", gen: arrow, aspect: 0.53, tags: "right" },
  doubleArrow: {
    group: "arrows",
    gen: doubleArrow,
    aspect: 0.53,
    tags: "left right both",
  },
  chevron: {
    group: "arrows",
    gen: poly([
      [0, 0],
      [70, 0],
      [100, 50],
      [70, 100],
      [0, 100],
      [30, 50],
    ]),
    aspect: 0.8,
    tags: "step process",
  },
  pointer: {
    group: "arrows",
    gen: poly([
      [0, 0],
      [75, 0],
      [100, 50],
      [75, 100],
      [0, 100],
    ]),
    aspect: 0.5,
    tags: "pentagon label tab step",
  },
  curvedArrow: {
    group: "arrows",
    gen: fit(
      "M8 92 C8 46 38 26 68 26 V6 L100 40 L68 72 V52 C48 52 32 64 30 92 Z",
    ),
    tags: "curve turn",
  },
  thinArrow: {
    group: "arrows",
    gen: poly([
      [0, 44],
      [78, 44],
      [62, 14],
      [70, 10],
      [100, 50],
      [70, 90],
      [62, 86],
      [78, 56],
      [0, 56],
    ]),
    aspect: 0.6,
    tags: "thin right",
  },
  // Callouts and labels
  bubble: { group: "callouts", gen: bubble, tags: "speech chat message" },
  roundBubble: {
    group: "callouts",
    gen: fit(
      "M50 0 C80 0 100 18 100 42 C100 66 80 84 50 84 C44 84 38 83 33 82 L12 100 L18 76 C6 68 0 56 0 42 C0 18 20 0 50 0 Z",
    ),
    tags: "speech chat oval",
  },
  thought: {
    group: "callouts",
    gen: fit(
      `M25 70 A20 20 0 0 1 20 30 A28 28 0 0 1 72 22 A22 22 0 0 1 80 70 Z ${circ(22, 82, 7)} ${circ(9, 95, 4)}`,
    ),
    tags: "think cloud dream",
  },
  callout: {
    group: "callouts",
    gen: fit("M0 0 H100 V76 H62 L50 100 L38 76 H0 Z"),
    tags: "speech label box",
  },
  ribbon: {
    group: "callouts",
    gen: poly([
      [0, 0],
      [100, 0],
      [88, 50],
      [100, 100],
      [0, 100],
      [12, 50],
    ]),
    aspect: 0.3,
    tags: "banner title",
  },
  tag: {
    group: "callouts",
    gen: fit(`M0 50 L28 0 H100 V100 H28 Z ${circ(30, 50, 8)}`),
    evenodd: true,
    aspect: 0.55,
    tags: "price label sale",
  },
  ticket: {
    group: "callouts",
    gen: fit(
      "M0 0 H100 V38 A12 12 0 0 0 100 62 V100 H0 V62 A12 12 0 0 0 0 38 Z",
    ),
    aspect: 0.5,
    tags: "coupon event gig pass",
  },
  shield: {
    group: "callouts",
    gen: fit("M50 0 L100 15 V45 C100 75 78 92 50 100 C22 92 0 75 0 45 V15 Z"),
    tags: "badge crest security",
  },
  // Symbols and icons
  heart: { group: "symbols", gen: heart, tags: "love like" },
  cross: { group: "symbols", gen: cross, tags: "plus add" },
  xMark: {
    group: "symbols",
    gen: poly([
      [20, 0],
      [50, 30],
      [80, 0],
      [100, 20],
      [70, 50],
      [100, 80],
      [80, 100],
      [50, 70],
      [20, 100],
      [0, 80],
      [30, 50],
      [0, 20],
    ]),
    tags: "x close times cross",
  },
  check: {
    group: "symbols",
    gen: poly([
      [0, 55],
      [15, 40],
      [38, 62],
      [85, 10],
      [100, 25],
      [38, 92],
    ]),
    tags: "tick done yes",
  },
  lightning: {
    group: "symbols",
    gen: poly([
      [62, 0],
      [12, 58],
      [46, 58],
      [34, 100],
      [88, 40],
      [54, 40],
      [70, 0],
    ]),
    aspect: 1.3,
    tags: "bolt flash energy",
  },
  drop: {
    group: "symbols",
    gen: fit("M50 0 C62 18 90 46 90 68 A40 32 0 0 1 10 68 C10 46 38 18 50 0 Z"),
    aspect: 1.25,
    tags: "water rain liquid",
  },
  moon: {
    group: "symbols",
    gen: fit("M70 4 A48 48 0 1 0 96 70 A38 38 0 0 1 70 4 Z"),
    tags: "crescent night",
  },
  cloud: {
    group: "symbols",
    gen: fit(
      "M25 85 A22 22 0 0 1 22 42 A30 30 0 0 1 78 36 A24 24 0 0 1 78 85 Z",
    ),
    aspect: 0.75,
    tags: "weather sky",
  },
  fire: {
    group: "symbols",
    gen: fit(
      "M50 0 C60 25 85 40 85 65 A35 35 0 0 1 15 65 C15 48 28 38 32 22 C40 34 42 42 46 48 C52 36 54 20 50 0 Z",
    ),
    aspect: 1.2,
    tags: "flame hot lit",
  },
  crown: {
    group: "symbols",
    gen: poly([
      [0, 30],
      [25, 55],
      [50, 12],
      [75, 55],
      [100, 30],
      [90, 90],
      [10, 90],
    ]),
    aspect: 0.8,
    tags: "king queen royal",
  },
  musicNote: {
    group: "symbols",
    gen: fit(
      `M6 80 A22 16 0 1 1 50 80 A22 16 0 1 1 6 80 Z M40 80 V8 H50 V80 Z M50 8 C58 26 90 30 86 60 C80 42 70 36 50 34 Z`,
    ),
    tags: "music song audio",
  },
  beamedNotes: {
    group: "symbols",
    gen: fit(
      `M4 82 A18 13 0 1 1 40 82 A18 13 0 1 1 4 82 Z M56 72 A18 13 0 1 1 92 72 A18 13 0 1 1 56 72 Z M32 82 V18 H40 V82 Z M84 72 V6 H92 V72 Z M32 18 L92 6 L92 22 L32 34 Z`,
    ),
    tags: "music notes song beat",
  },
  play: {
    group: "symbols",
    gen: fit(`${circ(50, 50, 50)} M38 28 L74 50 L38 72 Z`),
    evenodd: true,
    tags: "video button media",
  },
  vinyl: {
    group: "symbols",
    gen: fit(
      `${circ(50, 50, 50)} ${circ(50, 50, 36)} ${circ(50, 50, 33)} ${circ(50, 50, 5)}`,
    ),
    evenodd: true,
    tags: "record music disc album",
  },
  pin: {
    group: "symbols",
    gen: fit(
      `M50 100 C40 88 10 60 10 38 A40 38 0 0 1 90 38 C90 60 60 88 50 100 Z ${circ(50, 38, 14)}`,
    ),
    evenodd: true,
    aspect: 1.25,
    tags: "location map place marker",
  },
  home: {
    group: "symbols",
    gen: poly([
      [50, 0],
      [100, 45],
      [86, 45],
      [86, 100],
      [60, 100],
      [60, 68],
      [40, 68],
      [40, 100],
      [14, 100],
      [14, 45],
      [0, 45],
    ]),
    tags: "house",
  },
  user: {
    group: "symbols",
    gen: fit(
      `${circ(50, 26, 24)} M8 100 C8 72 28 58 50 58 C72 58 92 72 92 100 Z`,
    ),
    tags: "person profile account people",
  },
  mail: {
    group: "symbols",
    gen: fit("M0 14 H100 V86 H0 Z M8 20 L50 52 L92 20 L92 30 L50 62 L8 30 Z"),
    evenodd: true,
    aspect: 0.75,
    tags: "email envelope letter message",
  },
  bell: {
    group: "symbols",
    gen: fit(
      `M50 4 C30 4 18 20 18 42 V64 L6 80 H94 L82 64 V42 C82 20 70 4 50 4 Z ${circ(50, 90, 9)}`,
    ),
    tags: "notification alert",
  },
  clock: {
    group: "symbols",
    gen: fit(
      `${circ(50, 50, 50)} ${circ(50, 50, 40)} M45 18 H55 V45 H76 V55 H45 Z`,
    ),
    evenodd: true,
    tags: "time watch hour",
  },
  search: {
    group: "symbols",
    gen: fit(
      `${circ(40, 40, 37)} ${circ(40, 40, 25)} M63 72 L72 63 L100 91 L91 100 Z`,
    ),
    evenodd: true,
    tags: "magnifier find zoom",
  },
  calendar: {
    group: "symbols",
    gen: fit(
      "M0 12 H100 V100 H0 Z M10 34 V90 H90 V34 Z M22 44 H36 V56 H22 Z M43 44 H57 V56 H43 Z M64 44 H78 V56 H64 Z M22 66 H36 V78 H22 Z M43 66 H57 V78 H43 Z M24 0 H34 V12 H24 Z M66 0 H76 V12 H66 Z",
    ),
    evenodd: true,
    tags: "date event schedule",
  },
  camera: {
    group: "symbols",
    gen: fit(
      `M0 24 H100 V92 H0 Z M30 10 H70 L78 24 H22 Z ${circ(50, 58, 24)} ${circ(50, 58, 14)}`,
    ),
    evenodd: true,
    aspect: 0.85,
    tags: "photo picture",
  },
};

const GENERATORS = Object.fromEntries(
  Object.entries(SHAPES).map(([k, v]) => [k, v.gen]),
);

/** Shape kinds shown in the Elements panel, in display order. */
export const SHAPE_KINDS = Object.keys(SHAPES);

/** Panel groups for shapes, in display order. */
export const SHAPE_GROUPS = [
  ["basic", "Shapes"],
  ["stars", "Polygons and stars"],
  ["arrows", "Arrows"],
  ["callouts", "Callouts and labels"],
  ["symbols", "Symbols and icons"],
].map(([id, label]) => ({
  id,
  label,
  kinds: SHAPE_KINDS.filter((k) => SHAPES[k].group === id),
}));

/** Height-to-width ratio a shape is inserted with. */
export function shapeAspect(kind) {
  return SHAPES[kind]?.aspect ?? 1;
}

/** Words the Elements search matches for a shape. */
export function shapeTags(kind) {
  const words = kind.replace(/([A-Z])/g, " $1").toLowerCase();
  return `${words} ${SHAPES[kind]?.tags ?? ""} shape`;
}

/** Display name for a shape kind ("doubleArrow" -> "Double arrow"). */
export function shapeLabel(kind) {
  const words = kind
    .replace(/([A-Z])/g, " $1")
    .replace(/(\d)/, " $1")
    .toLowerCase();
  return words[0].toUpperCase() + words.slice(1);
}

/** Fill rule for a shape: "evenodd" for shapes with holes. */
export function shapeFillRule(shape) {
  return SHAPES[shape]?.evenodd ? "evenodd" : "nonzero";
}

/** Returns the SVG path for a shape element in its own 0..w, 0..h box. */
export function shapePath(el) {
  const gen = GENERATORS[el.shape] ?? GENERATORS.rect;
  return gen(el.w, el.h, el);
}

/** Returns the SVG path for a line element, centred vertically in its box. */
export function linePath(el) {
  const y = r(el.h / 2);
  const start = el.arrowStart ? el.strokeWidth * 2 : 0;
  const end = el.arrowEnd ? el.w - el.strokeWidth * 2 : el.w;
  return `M${r(start)} ${y} H${r(end)}`;
}

/** Returns the arrow-head polygon(s) for a line element, or null. */
export function lineHeadPath(el) {
  if (!el.arrowEnd && !el.arrowStart) return null;
  const s = el.strokeWidth * 3;
  const y = el.h / 2;
  const heads = [];
  if (el.arrowEnd)
    heads.push(
      polygon([
        [el.w - s, y - s],
        [el.w, y],
        [el.w - s, y + s],
      ]),
    );
  if (el.arrowStart)
    heads.push(
      polygon([
        [s, y - s],
        [0, y],
        [s, y + s],
      ]),
    );
  return heads.join(" ");
}

/** Dash pattern for a line style, scaled by stroke width. */
export function dashArray(el) {
  if (el.dash === "dashed") return [el.strokeWidth * 3, el.strokeWidth * 2];
  if (el.dash === "dotted") return [0.1, el.strokeWidth * 2];
  return [];
}
